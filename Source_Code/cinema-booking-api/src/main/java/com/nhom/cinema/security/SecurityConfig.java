package com.nhom.cinema.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.repository.AdminAccountRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Chỉ các thao tác THÊM/SỬA/XÓA phim & suất chiếu mới cần đăng nhập quản trị (ROLE_ADMIN).
 * Toàn bộ API xem (GET) và API đặt vé của khách hàng vẫn công khai như trước (không ảnh hưởng
 * đến bộ Postman collection đã kiểm thử ở Tuần 2/3, chỉ cần gọi thêm 1 request đăng nhập đầu tiên).
 */
@Configuration
public class SecurityConfig {

    private final ObjectMapper objectMapper;

    public SecurityConfig(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(AdminAccountRepository adminAccountRepository) {
        return username -> adminAccountRepository.findByUsername(username)
                .map(acc -> org.springframework.security.core.userdetails.User
                        .withUsername(acc.getUsername())
                        .password(acc.getPasswordHash())
                        .roles("ADMIN")
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("Sai tên đăng nhập hoặc mật khẩu"));
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)
            .logout(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.POST, "/api/movies", "/api/showtimes").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/movies/**", "/api/showtimes/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/movies/**", "/api/showtimes/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/movies/**", "/api/showtimes/**").hasRole("ADMIN")
                .anyRequest().permitAll()
            )
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) -> writeError(res, HttpStatus.UNAUTHORIZED,
                        "Vui lòng đăng nhập quản trị để thực hiện thao tác này"))
                .accessDeniedHandler((req, res, ex) -> writeError(res, HttpStatus.FORBIDDEN,
                        "Tài khoản hiện tại không có quyền thực hiện thao tác này"))
            );
        return http.build();
    }

    private void writeError(HttpServletResponse response, HttpStatus status, String message) throws java.io.IOException {
        response.setStatus(status.value());
        response.setContentType("application/json;charset=UTF-8");
        objectMapper.writeValue(response.getWriter(), ApiResponse.error(status.value(), message, null));
    }
}
