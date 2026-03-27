package com.frauddetect.config;

import com.frauddetect.model.FraudRule;
import com.frauddetect.repository.FraudRuleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataSeeder implements CommandLineRunner {

    private final FraudRuleRepository ruleRepo;

    public DataSeeder(FraudRuleRepository ruleRepo) {
        this.ruleRepo = ruleRepo;
    }

    @Override
    public void run(String... args) {
        // don't re-seed if rules already exist (e.g. persistent DB between restarts)
        if (ruleRepo.count() > 0) return;

        seed("High Amount", "Transactions over $5,000", FraudRule.RuleType.HIGH_AMOUNT, "5000", "0.25");
        seed("Velocity Check", "More than 5 transactions per hour", FraudRule.RuleType.VELOCITY, "5", "0.30");
        seed("Rapid Succession", "Multiple transactions within 30s", FraudRule.RuleType.RAPID_SUCCESSION, "30", "0.25");
        seed("Geographic Anomaly", "Different country within 2 hours", FraudRule.RuleType.GEOGRAPHIC_ANOMALY, "2", "0.35");  // highest weight — this one catches the most actual fraud
        seed("Category Risk", "High-risk merchant categories", FraudRule.RuleType.CATEGORY_RISK, "0", "0.15");
        seed("Time Anomaly", "Transactions between 2-5 AM UTC", FraudRule.RuleType.TIME_ANOMALY, "0", "0.10");
        seed("Country Risk", "Transactions from high-risk countries", FraudRule.RuleType.COUNTRY_RISK, "0", "0.20");

        System.out.println("Seeded " + ruleRepo.count() + " fraud detection rules.");
    }

    // helper to keep the seeding code above readable
    private void seed(String name, String desc, FraudRule.RuleType type, String threshold, String weight) {
        FraudRule rule = new FraudRule();
        rule.setName(name);
        rule.setDescription(desc);
        rule.setType(type);
        rule.setThreshold(new BigDecimal(threshold));
        rule.setWeight(new BigDecimal(weight));
        rule.setEnabled(true);
        ruleRepo.save(rule);
    }
}
