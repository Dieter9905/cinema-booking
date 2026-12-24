package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.AdminInfo;
import com.nhom.cinema.dto.LoginRequest;
import com.nhom.cinema.model.AdminAccount;
import com.nhom.cinema.repository.AdminAccountRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "0. Đăng nhập quản trị", description = "Đăng nhập / đăng xuất / kiểm tra phiên quản trị viên")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final AdminAccountRepository adminAccountRepository;
    private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public AuthController(AuthenticationManager authenticationManager, AdminAccountRepository adminAccountRepository) {
        this.authenticationManager = authenticationManager;
        this.adminAccountRepository = adminAccountRepository;
    }

    @PostMapping("/login")
    @Operation(summary = "Đăng nhập quản trị (username/password), tạo phiên đăng nhập (session cookie)")
    public ApiResponse<AdminInfo> login(@Valid @RequestBody LoginRequest req,
                                         HttpServletRequest request, HttpServletResponse response) {
        Authentication authRequest = new UsernamePasswordAuthenticationToken(req.username(), req.password());
        Authentication authResult = authenticationManager.authenticate(authRequest);

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authResult);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);

        AdminAccount acc = adminAccountRepository.findByUsername(authResult.getName()).orElseThrow();
        return ApiResponse.ok("Đăng nhập thành công", new AdminInfo(acc.getUsername(), acc.getFullName()));
    }

    @PostMapping("/logout")
    @Operation(summary = "Đăng xuất, hủy phiên đăng nhập hiện tại")
    public ApiResponse<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
        SecurityContextHolder.clearContext();
        return ApiResponse.ok("Đã đăng xuất", null);
    }

    @GetMapping("/me")
    @Operation(summary = "Kiểm tra phiên hiện tại có phải quản trị viên đã đăng nhập không")
    public ApiResponse<AdminInfo> me(Authentication authentication) {
        if (authentication == null || authentication instanceof AnonymousAuthenticationToken || !authentication.isAuthenticated()) {
            return ApiResponse.ok(null);
        }
        return adminAccountRepository.findByUsername(authentication.getName())
                .map(acc -> ApiResponse.ok(new AdminInfo(acc.getUsername(), acc.getFullName())))
                .orElseGet(() -> ApiResponse.ok(null));
    }
}
