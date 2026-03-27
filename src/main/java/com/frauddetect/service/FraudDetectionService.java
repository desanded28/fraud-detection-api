package com.frauddetect.service;

import com.frauddetect.model.*;
import com.frauddetect.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;

/**
 * Core fraud detection engine.
 * Evaluates transactions against configurable rules and computes a composite fraud score.
 * Score >= 0.7 -> BLOCKED, >= 0.4 -> FLAGGED, else APPROVED.
 */
@Service
public class FraudDetectionService {

    private final TransactionRepository txRepo;
    private final FraudRuleRepository ruleRepo;

    // these categories get flagged most often in real chargebacks
    private static final Set<String> HIGH_RISK_CATEGORIES = Set.of(
        "gambling", "crypto", "wire_transfer", "adult", "pawnshop"
    );

    private static final Set<String> HIGH_RISK_COUNTRIES = Set.of(
        "NG", "RU", "CN", "KP", "IR", "VE"
    );

    public FraudDetectionService(TransactionRepository txRepo, FraudRuleRepository ruleRepo) {
        this.txRepo = txRepo;
        this.ruleRepo = ruleRepo;
    }

    /**
     * Analyze a transaction and return fraud assessment.
     */
    public FraudResult analyze(Transaction tx) {
        List<String> reasons = new ArrayList<>();
        BigDecimal totalScore = BigDecimal.ZERO;

        // Rule 1: High amount
        if (tx.getAmount().compareTo(new BigDecimal("5000")) > 0) {
            totalScore = totalScore.add(new BigDecimal("0.25"));
            reasons.add("HIGH_AMOUNT: Transaction of " + tx.getAmount() + " exceeds $5,000 threshold");
        }
        if (tx.getAmount().compareTo(new BigDecimal("10000")) > 0) {
            totalScore = totalScore.add(new BigDecimal("0.20"));
            reasons.add("VERY_HIGH_AMOUNT: Transaction exceeds $10,000");
        }

        // Rule 2: Velocity — more than 5 transactions in 1 hour
        Instant oneHourAgo = Instant.now().minus(1, ChronoUnit.HOURS);
        long recentCount = txRepo.countRecentByCard(tx.getCardNumber(), oneHourAgo);
        if (recentCount > 5) {
            totalScore = totalScore.add(new BigDecimal("0.30"));
            reasons.add("VELOCITY: " + recentCount + " transactions in the last hour (threshold: 5)");
        } else if (recentCount > 3) {
            totalScore = totalScore.add(new BigDecimal("0.10"));
            reasons.add("MODERATE_VELOCITY: " + recentCount + " transactions in the last hour");
        }

        // Rule 3: Rapid succession — another transaction within 30 seconds
        // bots usually fire multiple requests in <5s, but 30s catches manual retries too
        Instant thirtySecondsAgo = Instant.now().minus(30, ChronoUnit.SECONDS);
        long rapidCount = txRepo.countRecentByCard(tx.getCardNumber(), thirtySecondsAgo);
        if (rapidCount > 0) {
            totalScore = totalScore.add(new BigDecimal("0.25"));
            reasons.add("RAPID_SUCCESSION: Another transaction within 30 seconds");
        }

        // Rule 4: Geographic anomaly — different country in last 2 hours
        // 2hr window is tight enough to catch "impossible travel" but won't false-positive on layovers
        Instant twoHoursAgo = Instant.now().minus(2, ChronoUnit.HOURS);
        var diffCountry = txRepo.findDifferentCountryTransactions(
            tx.getCardNumber(), twoHoursAgo, tx.getCountry()
        );
        if (!diffCountry.isEmpty()) {
            totalScore = totalScore.add(new BigDecimal("0.35"));
            String prevCountry = diffCountry.get(0).getCountry();
            reasons.add("GEO_ANOMALY: Transaction from " + tx.getCountry() +
                " but recent transaction from " + prevCountry + " (impossible travel)");
        }

        // Rule 5: High-risk merchant category
        if (HIGH_RISK_CATEGORIES.contains(tx.getMerchantCategory().toLowerCase())) {
            totalScore = totalScore.add(new BigDecimal("0.15"));
            reasons.add("CATEGORY_RISK: High-risk merchant category: " + tx.getMerchantCategory());
        }

        // Rule 6: High-risk country
        if (HIGH_RISK_COUNTRIES.contains(tx.getCountry().toUpperCase())) {
            totalScore = totalScore.add(new BigDecimal("0.20"));
            reasons.add("COUNTRY_RISK: Transaction from high-risk country: " + tx.getCountry());
        }

        // Rule 7: Time anomaly — transaction between 2 AM and 5 AM local
        // TODO: should use the cardholder's local tz, not UTC — this is a rough approximation
        int hour = tx.getTimestamp().atZone(ZoneOffset.UTC).getHour();
        if (hour >= 2 && hour <= 5) {
            totalScore = totalScore.add(new BigDecimal("0.10"));
            reasons.add("TIME_ANOMALY: Transaction at " + hour + ":00 UTC (unusual hours)");
        }

        // cap at 1.0 so the score stays a nice percentage-like value
        totalScore = totalScore.min(BigDecimal.ONE).setScale(4, RoundingMode.HALF_UP);

        // Determine status
        TransactionStatus status;
        if (totalScore.compareTo(new BigDecimal("0.7")) >= 0) {
            status = TransactionStatus.BLOCKED;
        } else if (totalScore.compareTo(new BigDecimal("0.4")) >= 0) {
            status = TransactionStatus.FLAGGED;
        } else {
            status = TransactionStatus.APPROVED;
        }

        return new FraudResult(totalScore, status, reasons);
    }

    public record FraudResult(
        BigDecimal score,
        TransactionStatus status,
        List<String> reasons
    ) {}
}
