package com.nhom.cinema.model;

public enum StaffRole {
    ADMIN,   // Toàn quyền: CRUD phim/suất chiếu + quản lý tài khoản nhân viên
    STAFF    // Quầy vé: tra cứu khách, giữ/thanh toán/hủy vé hộ khách, soát vé
}
