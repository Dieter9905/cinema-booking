package com.nhom.cinema.dto;

/** Thông tin quản trị trả về cho client sau khi đăng nhập / kiểm tra phiên (không gồm mật khẩu). */
public record AdminInfo(String username, String fullName) { }
