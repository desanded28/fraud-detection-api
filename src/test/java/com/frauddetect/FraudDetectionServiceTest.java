package com.frauddetect;

import com.frauddetect.model.*;
import com.frauddetect.repository.*;
import com.frauddetect.service.FraudDetectionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class FraudDetectionServiceTest {

    @Autowired
    private FraudDetectionService fraudService;

    @Autowired
    private TransactionRepository txRepo;

    @Test
    void normalTransactionShouldBeApproved() {
        Transaction tx = createTx("4111111111111111", "50.00", "retail", "US");
        var result = fraudService.analyze(tx);

        assertEquals(TransactionStatus.APPROVED, result.status());
        assertTrue(result.score().compareTo(new BigDecimal("0.4")) < 0);
    }

    @Test
    void highAmountShouldIncreaseFraudScore() {
        Transaction tx = createTx("4111111111111111", "8000.00", "retail", "US");
        var result = fraudService.analyze(tx);

        assertTrue(result.score().compareTo(BigDecimal.ZERO) > 0);
        assertTrue(result.reasons().stream().anyMatch(r -> r.contains("HIGH_AMOUNT")));
    }

    @Test
    void highRiskCategoryShouldIncreaseFraudScore() {
        Transaction tx = createTx("4111111111111111", "100.00", "gambling", "US");
        var result = fraudService.analyze(tx);

        assertTrue(result.reasons().stream().anyMatch(r -> r.contains("CATEGORY_RISK")));
    }

    @Test
    void highRiskCountryShouldIncreaseFraudScore() {
        Transaction tx = createTx("4111111111111111", "100.00", "retail", "NG");
        var result = fraudService.analyze(tx);

        assertTrue(result.reasons().stream().anyMatch(r -> r.contains("COUNTRY_RISK")));
    }

    @Test
    void combinedRiskFactorsShouldBlockTransaction() {
        // High amount + high risk category + high risk country = should be blocked
        Transaction tx = createTx("5222222222222222", "12000.00", "crypto", "RU");
        var result = fraudService.analyze(tx);

        assertTrue(result.score().compareTo(new BigDecimal("0.5")) > 0,
            "Combined risk factors should produce high fraud score");
    }

    @Test
    void geographicAnomalyShouldBeDetected() {
        // First, save a transaction from US
        Transaction usTx = createTx("6011111111111111", "50.00", "retail", "US");
        usTx.setTimestamp(Instant.now());
        usTx.setStatus(TransactionStatus.APPROVED);
        usTx.setFraudScore(BigDecimal.ZERO);
        txRepo.save(usTx);

        // Then analyze a transaction from Nigeria for the same card
        Transaction ngTx = createTx("6011111111111111", "500.00", "retail", "NG");
        var result = fraudService.analyze(ngTx);

        assertTrue(result.reasons().stream().anyMatch(r -> r.contains("GEO_ANOMALY")),
            "Should detect geographic anomaly (US -> NG in minutes)");
    }

    private Transaction createTx(String card, String amount, String category, String country) {
        Transaction tx = new Transaction();
        tx.setCardNumber(card);
        tx.setMerchantName("Test Merchant");
        tx.setMerchantCategory(category);
        tx.setAmount(new BigDecimal(amount));
        tx.setCurrency("USD");
        tx.setCountry(country);
        tx.setTimestamp(Instant.now());
        return tx;
    }
}
