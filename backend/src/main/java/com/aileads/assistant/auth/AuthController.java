package com.aileads.assistant.auth;

import com.aileads.assistant.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthDTOs.AuthResponse>> register(@Valid @RequestBody AuthDTOs.RegisterRequest req) {
        AuthDTOs.AuthResponse res = authService.register(req);
        return ResponseEntity.ok(ApiResponse.ok("Registration successful", res));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthDTOs.AuthResponse>> login(@Valid @RequestBody AuthDTOs.LoginRequest req) {
        AuthDTOs.AuthResponse res = authService.login(req);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", res));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthDTOs.AuthResponse>> refresh(@Valid @RequestBody AuthDTOs.TokenRefreshRequest req) {
        AuthDTOs.AuthResponse res = authService.refreshToken(req);
        return ResponseEntity.ok(ApiResponse.ok("Token refreshed successfully", res));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthDTOs.UserDto>> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(ApiResponse.error("Not authenticated"));
        }
        AuthDTOs.UserDto user = authService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(ApiResponse.ok(user));
    }
}

