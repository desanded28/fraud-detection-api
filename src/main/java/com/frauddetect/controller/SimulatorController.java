package com.frauddetect.controller;

import com.frauddetect.model.Transaction;
import com.frauddetect.service.TransactionService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.*;

/**
 * Transaction simulator — generates realistic test data including fraudulent patterns.
 * Useful for demos and testing the fraud detection engine.
 */
@RestController
@RequestMapping("/api/simulator")
@CrossOrigin(origins = "*")
public class SimulatorController {

    private final TransactionService service;
    private final Random random = new Random();

    private static final String[] CARDS = {
        "4111111111111111", "4222222222222222", "5111111111111111",
        "5222222222222222", "6011111111111111"
    };

    private static final String[] MERCHANTS = {
        "Amazon", "Walmart", "Starbucks", "Shell Gas", "Netflix",
        "Uber", "Target", "McDonald's", "Apple Store", "Steam"
    };

    private static final String[] CATEGORIES = {
        "retail", "food", "entertainment", "travel", "fuel",
        "electronics", "subscription", "transport"
    };

    private static final String[] COUNTRIES = {
        "US", "US", "US", "GB", "DE", "FR", "JP"  // weighted toward US
    };

    private static final String[] FRAUD_COUNTRIES = {"NG", "RU", "CN"};

    private static final String[] FRAUD_CATEGORIES = {"gambling", "crypto", "wire_transfer"};

    public SimulatorController(TransactionService service) {
        this.service = service;
    }

    /**
     * Generate N random legitimate transactions.
     */
    @PostMapping("/generate/{count}")
    public Map<String, Object> generateLegitimate(@PathVariable int count) {
        count = Math.min(count, 100); // cap at 100
        List<Transaction> results = new ArrayList<>();

        for (int i = 0; i < count; i++) {
            Transaction tx = new Transaction();
            tx.setCardNumber(CARDS[random.nextInt(CARDS.length)]);
            tx.setMerchantName(MERCHANTS[random.nextInt(MERCHANTS.length)]);
            tx.setMerchantCategory(CATEGORIES[random.nextInt(CATEGORIES.length)]);
            tx.setAmount(BigDecimal.valueOf(5 + random.nextDouble() * 495).setScale(2, java.math.RoundingMode.HALF_UP));
            tx.setCurrency("USD");
            tx.setCountry(COUNTRIES[random.nextInt(COUNTRIES.length)]);
            results.add(service.processTransaction(tx));
        }

        long approved = results.stream().filter(t -> t.getStatus().name().equals("APPROVED")).count();
        long flagged = results.stream().filter(t -> t.getStatus().name().equals("FLAGGED")).count();
        long blocked = results.stream().filter(t -> t.getStatus().name().equals("BLOCKED")).count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("generated", count);
        summary.put("approved", approved);
        summary.put("flagged", flagged);
        summary.put("blocked", blocked);
        summary.put("transactions", results);
        return summary;
    }

    /**
     * Simulate a fraud attack — rapid high-value transactions from suspicious locations.
     */
    @PostMapping("/attack")
    public Map<String, Object> simulateFraudAttack() {
        String card = CARDS[0]; // attack a specific card
        List<Transaction> results = new ArrayList<>();

        // Step 1: Normal transaction from US
        Transaction normal = new Transaction();
        normal.setCardNumber(card);
        normal.setMerchantName("Walmart");
        normal.setMerchantCategory("retail");
        normal.setAmount(new BigDecimal("45.99"));
        normal.setCurrency("USD");
        normal.setCountry("US");
        results.add(service.processTransaction(normal));

        // Step 2: Suspicious — high value from different country seconds later
        Transaction suspicious1 = new Transaction();
        suspicious1.setCardNumber(card);
        suspicious1.setMerchantName("Unknown Crypto Exchange");
        suspicious1.setMerchantCategory("crypto");
        suspicious1.setAmount(new BigDecimal("8500.00"));
        suspicious1.setCurrency("USD");
        suspicious1.setCountry("NG");
        results.add(service.processTransaction(suspicious1));

        // Step 3: Rapid follow-up — another high value
        Transaction suspicious2 = new Transaction();
        suspicious2.setCardNumber(card);
        suspicious2.setMerchantName("Wire Transfer Service");
        suspicious2.setMerchantCategory("wire_transfer");
        suspicious2.setAmount(new BigDecimal("12000.00"));
        suspicious2.setCurrency("USD");
        suspicious2.setCountry("RU");
        results.add(service.processTransaction(suspicious2));

        // Step 4: Gambling
        Transaction suspicious3 = new Transaction();
        suspicious3.setCardNumber(card);
        suspicious3.setMerchantName("Lucky Casino Online");
        suspicious3.setMerchantCategory("gambling");
        suspicious3.setAmount(new BigDecimal("3000.00"));
        suspicious3.setCurrency("USD");
        suspicious3.setCountry("RU");
        results.add(service.processTransaction(suspicious3));

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("scenario", "Fraud attack simulation — card stolen and used for rapid high-value suspicious transactions");
        summary.put("card", card);
        summary.put("transactions", results);
        return summary;
    }
}
