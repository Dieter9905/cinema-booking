package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.AuthInfo;
import com.nhom.cinema.dto.LoginRequest;
import com.nhom.cinema.repository.CustomerRepository;
import com.nhom.cinema.repository.StaffAccountRepository;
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
import org.springframework.security.core.GrantedAuthority;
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
@Tag(name = "0. Đăng nhập", description = "Đăng nhập / đăng xuất / kiểm tra phiên (ADMIN, STAFF hoặc CUSTOMER)")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final StaffAccountRepository staffAccountRepository;
    private final CustomerRepository customerRepository;
    private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public AuthController(AuthenticationManager authenticationManager,
                           StaffAccountRepository staffAccountRepository,
                           CustomerRepository customerRepository) {
        this.authenticationManager = authenticationManager;
        this.staffAccountRepository = staffAccountRepository;
        this.customerRepository = customerRepository;
    }

    @PostMapping("/login")
    @Operation(summary = "Đăng nhập (username quản trị/nhân viên, hoặc email khách hàng) + mật khẩu, tạo phiên (session cookie)")
    public ApiResponse<AuthInfo> login(@Valid @RequestBody LoginRequest req,
                                         HttpServletRequest request, HttpServletResponse response) {
        Authentication authRequest = new UsernamePasswordAuthenticationToken(req.username(), req.password());
        Authentication authResult = authenticationManager.authenticate(authRequest);

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authResult);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);

        return ApiResponse.ok("Đăng nhập thành công", resolveAuthInfo(authResult));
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
    @Operation(summary = "Kiểm tra phiên hiện tại đang đăng nhập là ai (ADMIN/STAFF/CUSTOMER hay chưa đăng nhập)")
    public ApiResponse<AuthInfo> me(Authentication authentication) {
        if (authentication == null || authentication instanceof AnonymousAuthenticationToken || !authentication.isAuthenticated()) {
            return ApiResponse.ok(null);
        }
        return ApiResponse.ok(resolveAuthInfo(authentication));
    }

    /** Suy ra role ("ADMIN"/"STAFF"/"CUSTOMER") từ granted authority rồi tra tên hiển thị tương ứng. */
    private AuthInfo resolveAuthInfo(Authentication authentication) {
        String role = authentication.getAuthorities().stream()
                .findFirst()
                .map(GrantedAuthority::getAuthority)
                .map(a -> a.startsWith("ROLE_") ? a.substring(5) : a)
                .orElseThrow();
        String username = authentication.getName();
        String fullName = switch (role) {
            case "ADMIN", "STAFF" -> staffAccountRepository.findByUsername(username)
                    .map(acc -> acc.getFullName()).orElse(username);
            default -> customerRepository.findByEmail(username)
                    .map(cus -> cus.getFullName()).orElse(username);
        };
        return new AuthInfo(username, fullName, role);
    }
}
