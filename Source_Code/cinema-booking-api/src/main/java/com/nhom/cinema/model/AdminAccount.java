package com.nhom.cinema.model;

import java.time.LocalDateTime;

/** Tài khoản quản trị (nhân viên rạp) — được phép thêm/sửa/xóa phim & suất chiếu. */
public class AdminAccount {
    private Integer id;
    private String username;
    private String passwordHash;
    private String fullName;
    private LocalDateTime createdAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
