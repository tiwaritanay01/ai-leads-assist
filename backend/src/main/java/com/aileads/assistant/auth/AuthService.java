package com.aileads.assistant.auth;

import com.aileads.assistant.common.Exceptions;
import com.aileads.assistant.config.JwtTokenProvider;
import jakarta.annotation.PostConstruct;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @PostConstruct
    public void initDefaultAdmin() {
        if (userRepository.count() == 0) {
            User admin = new User(
                    "admin@studio-tiwari.dev",
                    passwordEncoder.encode("Admin@123456"),
                    "Tanay Tiwari",
                    User.Role.ADMIN
            );
            userRepository.save(admin);
        }
    }

    @Transactional
    public AuthDTOs.AuthResponse register(AuthDTOs.RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new Exceptions.PolicyViolationException("User with email " + req.getEmail() + " already exists");
        }

        User user = new User(
                req.getEmail(),
                passwordEncoder.encode(req.getPassword()),
                req.getFullName(),
                User.Role.ADMIN // Personal assistant uses ADMIN by default
        );
        user = userRepository.save(user);

        String accessToken = tokenProvider.generateAccessToken(user.getEmail(), user.getRole().name());
        RefreshToken refreshToken = createRefreshToken(user);

        return new AuthDTOs.AuthResponse(accessToken, refreshToken.getToken(), new AuthDTOs.UserDto(user));
    }

    @Transactional
    public AuthDTOs.AuthResponse login(AuthDTOs.LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new Exceptions.UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new Exceptions.UnauthorizedException("Invalid email or password");
        }

        String accessToken = tokenProvider.generateAccessToken(user.getEmail(), user.getRole().name());
        RefreshToken refreshToken = createRefreshToken(user);

        return new AuthDTOs.AuthResponse(accessToken, refreshToken.getToken(), new AuthDTOs.UserDto(user));
    }

    @Transactional
    public AuthDTOs.AuthResponse refreshToken(AuthDTOs.TokenRefreshRequest req) {
        RefreshToken token = refreshTokenRepository.findByToken(req.getRefreshToken())
                .orElseThrow(() -> new Exceptions.UnauthorizedException("Invalid refresh token"));

        if (token.isRevoked() || token.getExpiryDate().isBefore(Instant.now())) {
            refreshTokenRepository.delete(token);
            throw new Exceptions.UnauthorizedException("Refresh token is expired or revoked. Please log in again.");
        }

        User user = token.getUser();
        
        // Rotate token
        token.setRevoked(true);
        refreshTokenRepository.save(token);

        RefreshToken newRefreshToken = createRefreshToken(user);
        String newAccessToken = tokenProvider.generateAccessToken(user.getEmail(), user.getRole().name());

        return new AuthDTOs.AuthResponse(newAccessToken, newRefreshToken.getToken(), new AuthDTOs.UserDto(user));
    }

    public AuthDTOs.UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exceptions.ResourceNotFoundException("User not found: " + email));
        return new AuthDTOs.UserDto(user);
    }

    private RefreshToken createRefreshToken(User user) {
        String tokenStr = UUID.randomUUID().toString();
        Instant expiryDate = Instant.now().plusMillis(tokenProvider.getRefreshTokenExpirationMs());
        RefreshToken refreshToken = new RefreshToken(user, tokenStr, expiryDate);
        return refreshTokenRepository.save(refreshToken);
    }
}

