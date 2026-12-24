package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.StaffAccountRequest;
import com.nhom.cinema.model.StaffAccount;
import com.nhom.cinema.service.StaffAccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/staff")
@Tag(name = "7. Nhân viên", description = "Quản lý tài khoản nhân viên/quản trị (chỉ ADMIN)")
public class StaffController {

    private final StaffAccountService staffAccountService;

    public StaffController(StaffAccountService staffAccountService) {
        this.staffAccountService = staffAccountService;
    }

    @GetMapping
    @Operation(summary = "Danh sách tài khoản nhân viên/quản trị")
    public ApiResponse<List<StaffAccount>> getAll() {
        return ApiResponse.ok(staffAccountService.getAll());
    }

    @PostMapping
    @Operation(summary = "Tạo tài khoản nhân viên/quản trị mới")
    public ResponseEntity<ApiResponse<StaffAccount>> create(@Valid @RequestBody StaffAccountRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Tạo tài khoản thành công", staffAccountService.create(req)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa tài khoản nhân viên/quản trị")
    public ApiResponse<Void> delete(@PathVariable int id) {
        staffAccountService.delete(id);
        return ApiResponse.ok("Đã xóa tài khoản", null);
    }
}
