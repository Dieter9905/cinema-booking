package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.CustomerRequest;
import com.nhom.cinema.model.Customer;
import com.nhom.cinema.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@Tag(name = "6. Khách hàng", description = "Khách hàng đặt vé")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    @Operation(summary = "Danh sách khách hàng")
    public ApiResponse<List<Customer>> getAll() {
        return ApiResponse.ok(customerService.getAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Chi tiết khách hàng")
    public ApiResponse<Customer> getById(@PathVariable int id) {
        return ApiResponse.ok(customerService.getById(id));
    }

    @PostMapping
    @Operation(summary = "Đăng ký khách hàng mới")
    public ResponseEntity<ApiResponse<Customer>> create(@Valid @RequestBody CustomerRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Đăng ký khách hàng thành công", customerService.create(req)));
    }
}
