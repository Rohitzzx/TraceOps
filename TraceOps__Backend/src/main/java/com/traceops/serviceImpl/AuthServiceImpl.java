
package com.traceops.serviceImpl;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.traceops.dto.AuthResponse;
import com.traceops.dto.LoginRequest;
import com.traceops.dto.RegisterRequest;
import com.traceops.entity.User;
import com.traceops.repository.UserRepository;
import com.traceops.security.JwtService;
import com.traceops.service.AuthService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Every public registration gets USER role.
        user.setRole("USER");

        userRepository.save(user);

        String token = jwtService.generateToken(
                user.getEmail(), user.getRole());

        log.info("New user registered: {}", user.getEmail());

        return new AuthResponse(token, user.getEmail(), user.getRole());
    }

    @Override
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtService.generateToken(
                user.getEmail(), user.getRole());

        log.info("User logged in: {}", user.getEmail());

        return new AuthResponse(token, user.getEmail(), user.getRole());
    }
}
