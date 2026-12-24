package com.nhom.cinema.dto;

/** Thông tin phiên đăng nhập trả về cho client (không gồm mật khẩu). role = "ADMIN" | "STAFF" | "CUSTOMER". */
public record AuthInfo(String username, String fullName, String role) { }
