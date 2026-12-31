package com.nhom.cinema.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.repository.CustomerRepository;
import com.nhom.cinema.repository.StaffAccountRepository;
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
 * Phân quyền 3 vai trò: ADMIN (toàn quyền + quản lý tài khoản nhân viên), STAFF (bán vé tại quầy
 * hộ khách hàng, check-in vé tại cửa), CUSTOMER (tự đặt/hủy/xem vé của chính mình).
 * Toàn bộ API xem (GET phim/suất chiếu/phòng/thể loại) và đăng ký khách hàng vẫn công khai.
 * Các API đặt vé (hold/pay/cancel/xem đơn) yêu cầu đăng nhập (bất kỳ vai trò nào) — quyền sở hữu
 * trên từng đơn cụ thể được kiểm tra ở tầng controller (xem BookingController).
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
    public UserDetailsService userDetailsService(StaffAccountRepository staffAccountRepository,
                                                   CustomerRepository customerRepository) {
        return username -> staffAccountRepository.findByUsername(username)
                .map(acc -> org.springframework.security.core.userdetails.User
                        .withUsername(acc.getUsername())
                        .password(acc.getPasswordHash())
                        .roles(acc.getRole().name())
                        .build())
                .or(() -> customerRepository.findByEmailForAuth(username)
                        .map(cus -> org.springframework.security.core.userdetails.User
                                .withUsername(cus.getEmail())
                                .password(cus.getPasswordHash())
                                .roles("CUSTOMER")
                                .build()))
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
                .requestMatchers(HttpMethod.POST, "/api/staff/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/staff/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/staff/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/tickets/**").hasAnyRole("ADMIN", "STAFF")
                .requestMatchers(HttpMethod.GET, "/api/showtimes/*/tickets").hasAnyRole("ADMIN", "STAFF")
                .requestMatchers(HttpMethod.POST, "/api/showtimes/*/hold").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/bookings/*/pay").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/bookings/*/cancel").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/bookings/*").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/bookings").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/customers", "/api/customers/*").hasAnyRole("ADMIN", "STAFF")
                .requestMatchers(HttpMethod.PUT, "/api/customers/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/customers/**").hasRole("ADMIN")
                .anyRequest().permitAll()
            )
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) -> writeError(res, HttpStatus.UNAUTHORIZED,
                        "Vui lòng đăng nhập để thực hiện thao tác này"))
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
