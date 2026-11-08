package com.aileads.assistant.gmail;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "gmail_tokens")
public class GmailTokenRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String userEmail;

    @Column(nullable = false, length = 2000)
    private String accessToken;

    @Column(nullable = false, length = 2000)
    private String refreshToken;

    @Column(nullable = false)
    private Instant expiryDate;

    @Column(nullable = false)
    private boolean connected = true;

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public GmailTokenRecord() {}

    public GmailTokenRecord(String userEmail, String accessToken, String refreshToken, Instant expiryDate) {
        this.userEmail = userEmail;
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.expiryDate = expiryDate;
        this.connected = true;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
    public Instant getExpiryDate() { return expiryDate; }
    public void setExpiryDate(Instant expiryDate) { this.expiryDate = expiryDate; }
    public boolean isConnected() { return connected; }
    public void setConnected(boolean connected) { this.connected = connected; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

