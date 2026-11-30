package com.applebay.applebay_backend.service;

import com.applebay.applebay_backend.entity.AppUser;
import com.applebay.applebay_backend.repository.AppUserRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final String INVALID = "Invalid email or password.";

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    // Checked when the email is unknown, so every failure takes similar time.
    private final String dummyHash;

    public AuthService(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.dummyHash = passwordEncoder.encode("dummy-password-for-timing");
    }

    public AppUser authenticate(String email, String password) {
        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            throw new BadCredentialsException(INVALID);
        }

        AppUser user = appUserRepository
                .findByEmailIgnoreCase(email.trim())
                .orElse(null);

        String hashToCheck =
                (user != null && user.getPasswordHash() != null)
                        ? user.getPasswordHash()
                        : dummyHash;

        boolean matches = passwordEncoder.matches(password, hashToCheck);

        if (user == null || !user.isEnabled() || !matches) {
            throw new BadCredentialsException(INVALID);
        }

        return user;
    }
}