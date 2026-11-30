package com.applebay.applebay_backend.config;

import com.applebay.applebay_backend.entity.AppUser;
import com.applebay.applebay_backend.repository.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInitializer {

    private static final Logger log =
            LoggerFactory.getLogger(AdminInitializer.class);

    @Bean
    public CommandLineRunner createAdmin(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email:}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword) {

        return args -> {
            String email = adminEmail.trim();

            if (email.isBlank() || adminPassword.isBlank()) {
                log.warn(
                        "Admin account not initialized. Configure app.admin.email and app.admin.password."
                );
                return;
            }

            if (appUserRepository.existsByEmailIgnoreCase(email)) {
                log.info("Configured admin account already exists.");
                return;
            }

            AppUser admin = new AppUser();
            admin.setEmail(email);
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRole("ADMIN");
            admin.setEnabled(true);

            appUserRepository.save(admin);

            log.info("Initial administrator account created.");
        };
    }
}