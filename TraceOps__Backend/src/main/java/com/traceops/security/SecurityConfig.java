
package com.traceops.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            .authorizeHttpRequests(auth -> auth

                // Public authentication APIs
                .requestMatchers("/api/auth/**").permitAll()

                // Public health endpoint
                .requestMatchers("/actuator/health").permitAll()

                // Service registration - ADMIN only
                .requestMatchers(HttpMethod.POST, "/api/services")
                .hasRole("ADMIN")

                // Update service threshold - ADMIN only
                .requestMatchers(HttpMethod.PUT, "/api/services/*/threshold")
                .hasRole("ADMIN")
                
                .requestMatchers(HttpMethod.PUT, "/api/services/*/pause").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/services/*/resume").hasRole("ADMIN")

                // Update service details - ADMIN only
                .requestMatchers(HttpMethod.PUT, "/api/services/*")
                .hasRole("ADMIN")

                // Delete service - ADMIN only
                .requestMatchers(HttpMethod.DELETE, "/api/services/*")
                .hasRole("ADMIN")

                // Read service APIs
                .requestMatchers(HttpMethod.GET,
                        "/api/services", "/api/services/**")
                .hasAnyRole("ADMIN", "USER")

                // Update incidents - ADMIN only
                .requestMatchers(HttpMethod.PUT, "/api/incidents/**")
                .hasRole("ADMIN")

                // Read incidents
                .requestMatchers(HttpMethod.GET, "/api/incidents/**")
                .hasAnyRole("ADMIN", "USER")

                // Everything else requires authentication
                .anyRequest().authenticated()
            )

            .exceptionHandling(exception -> exception
                .authenticationEntryPoint(
                    new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)
                )
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
