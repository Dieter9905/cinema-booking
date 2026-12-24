package com.nhom.cinema.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Ticket {
    private Integer id;
    private Integer bookingId;
    private String customerName;
    private Integer seatId;
    private String seatCode;
    private String seatType;
    private BigDecimal price;
    private String status;   // HOLDING | BOOKED
    private LocalDateTime checkedInAt;   // NULL = chưa soát vé

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    // bookingId / customerName chỉ được điền khi lấy qua danh sách soát vé cửa (door list)
    public Integer getBookingId() { return bookingId; }
    public void setBookingId(Integer bookingId) { this.bookingId = bookingId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public Integer getSeatId() { return seatId; }
    public void setSeatId(Integer seatId) { this.seatId = seatId; }
    public String getSeatCode() { return seatCode; }
    public void setSeatCode(String seatCode) { this.seatCode = seatCode; }
    public String getSeatType() { return seatType; }
    public void setSeatType(String seatType) { this.seatType = seatType; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCheckedInAt() { return checkedInAt; }
    public void setCheckedInAt(LocalDateTime checkedInAt) { this.checkedInAt = checkedInAt; }
}
