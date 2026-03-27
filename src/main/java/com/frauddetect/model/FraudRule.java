package com.frauddetect.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "fraud_rules")
public class FraudRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RuleType type;

    /** Threshold value — meaning depends on rule type */
    @Column(precision = 12, scale = 2)
    private BigDecimal threshold;

    /** Score weight added to fraud score when rule triggers (0.0 - 1.0) */
    @Column(precision = 5, scale = 4)
    private BigDecimal weight;

    @Column(nullable = false)
    private boolean enabled = true;

    public enum RuleType {
        HIGH_AMOUNT,           // Single transaction exceeds threshold
        VELOCITY,              // Too many transactions in time window
        GEOGRAPHIC_ANOMALY,    // Transaction from unusual country
        CATEGORY_RISK,         // High-risk merchant category
        TIME_ANOMALY,          // Transaction at unusual hour
        RAPID_SUCCESSION,      // Multiple transactions within seconds
        COUNTRY_RISK           // Transaction from high-risk country
    }

    // --- Getters & Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public RuleType getType() { return type; }
    public void setType(RuleType type) { this.type = type; }

    public BigDecimal getThreshold() { return threshold; }
    public void setThreshold(BigDecimal threshold) { this.threshold = threshold; }

    public BigDecimal getWeight() { return weight; }
    public void setWeight(BigDecimal weight) { this.weight = weight; }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
}
