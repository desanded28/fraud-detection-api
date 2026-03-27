package com.frauddetect.service;

import com.frauddetect.model.*;
import com.frauddetect.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class TransactionService {

    private final TransactionRepository repo;
    private final FraudDetectionService fraudService;

    public TransactionService(TransactionRepository repo, FraudDetectionService fraudService) {
        this.repo = repo;
        this.fraudService = fraudService;
    }

    /**
     * Process a new transaction: run fraud analysis, persist, and return result.
     */
    @Transactional
    public Transaction processTransaction(Transaction tx) {
        tx.setTimestamp(Instant.now());
        tx.setStatus(TransactionStatus.PENDING);

        // Run fraud detection
        FraudDetectionService.FraudResult result = fraudService.analyze(tx);

        tx.setFraudScore(result.score());
        tx.setStatus(result.status());
        tx.setFraudReason(result.reasons().isEmpty() ? null : String.join("; ", result.reasons()));

        return repo.save(tx);
    }

    public Optional<Transaction> findById(Long id) {
        return repo.findById(id);
    }

    public List<Transaction> findAll() {
        return repo.findAll();
    }

    public List<Transaction> findByCard(String cardNumber) {
        return repo.findByCardNumberOrderByTimestampDesc(cardNumber);
    }

    public List<Transaction> findByStatus(TransactionStatus status) {
        return repo.findByStatus(status);
    }

    /**
     * Dashboard analytics: summary stats for a time window.
     */
    public Map<String, Object> getAnalytics(int hours) {
        Instant since = Instant.now().minus(hours, ChronoUnit.HOURS);
        List<Transaction> all = repo.findAll();

        List<Transaction> recent = all.stream()
            .filter(t -> t.getTimestamp().isAfter(since))
            .toList();

        long total = recent.size();
        long approved = recent.stream().filter(t -> t.getStatus() == TransactionStatus.APPROVED).count();
        long flagged = recent.stream().filter(t -> t.getStatus() == TransactionStatus.FLAGGED).count();
        long blocked = recent.stream().filter(t -> t.getStatus() == TransactionStatus.BLOCKED).count();

        BigDecimal totalVolume = recent.stream()
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal avgFraudScore = recent.isEmpty() ? BigDecimal.ZERO :
            recent.stream()
                .map(t -> t.getFraudScore() != null ? t.getFraudScore() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(total), 4, java.math.RoundingMode.HALF_UP);

        double approvedPct = total > 0 ? approved * 100.0 / total : 0;
        double flaggedPct = total > 0 ? flagged * 100.0 / total : 0;
        double blockedPct = total > 0 ? blocked * 100.0 / total : 0;
        double fraudRate = total > 0 ? (flagged + blocked) * 100.0 / total : 0;

        Map<String, Object> analytics = new LinkedHashMap<>();
        analytics.put("timeWindowHours", hours);
        analytics.put("totalTransactions", total);
        analytics.put("approvedCount", approved);
        analytics.put("flaggedCount", flagged);
        analytics.put("blockedCount", blocked);
        analytics.put("approvedPercentage", Math.round(approvedPct * 10.0) / 10.0);
        analytics.put("flaggedPercentage", Math.round(flaggedPct * 10.0) / 10.0);
        analytics.put("blockedPercentage", Math.round(blockedPct * 10.0) / 10.0);
        analytics.put("overallFraudRate", Math.round(fraudRate * 100.0) / 100.0);
        analytics.put("totalVolume", totalVolume);
        analytics.put("avgFraudScore", avgFraudScore);

        // Rule breakdown: count how often each rule was triggered
        Map<String, Long> ruleBreakdown = new LinkedHashMap<>();
        for (Transaction t : recent) {
            if (t.getFraudReason() != null && !t.getFraudReason().isBlank()) {
                for (String part : t.getFraudReason().split("; ")) {
                    String ruleName = part.contains(":") ? part.substring(0, part.indexOf(":")).trim() : part.trim();
                    ruleBreakdown.merge(ruleName, 1L, Long::sum);
                }
            }
        }
        analytics.put("ruleBreakdown", ruleBreakdown);

        return analytics;
    }
}
