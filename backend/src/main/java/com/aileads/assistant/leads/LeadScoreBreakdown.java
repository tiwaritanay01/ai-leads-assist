package com.aileads.assistant.leads;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lead_score_breakdown")
public class LeadScoreBreakdown {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id", nullable = false)
    @JsonIgnore
    private Lead lead;

    @Column(nullable = false)
    private String criterion;

    @Column(nullable = false)
    private int weight;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false)
    private double weightedScore;

    @Column(nullable = false, length = 1000)
    private String rationale;

    public LeadScoreBreakdown() {}

    public LeadScoreBreakdown(Lead lead, String criterion, int weight, int score, double weightedScore, String rationale) {
        this.lead = lead;
        this.criterion = criterion;
        this.weight = weight;
        this.score = score;
        this.weightedScore = weightedScore;
        this.rationale = rationale;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Lead getLead() { return lead; }
    public void setLead(Lead lead) { this.lead = lead; }
    public String getCriterion() { return criterion; }
    public void setCriterion(String criterion) { this.criterion = criterion; }
    public int getWeight() { return weight; }
    public void setWeight(int weight) { this.weight = weight; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public double getWeightedScore() { return weightedScore; }
    public void setWeightedScore(double weightedScore) { this.weightedScore = weightedScore; }
    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }
}

