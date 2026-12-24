package com.nhom.cinema.model;

import java.math.BigDecimal;

/** 1 ô trong sơ đồ ghế của 1 suất chiếu (đã kèm giá và trạng thái). */
public class SeatInfo {
    private int seatId;
    private String code;          // "C7" = hàng C, ghế số 7
    private char row;
    private int number;
    private String seatType;      // NORMAL | VIP | COUPLE
    private String seatTypeName;
    private BigDecimal price;     // giá gốc suất chiếu + phụ thu loại ghế
    private SeatStatus status;

    public int getSeatId() { return seatId; }
    public void setSeatId(int seatId) { this.seatId = seatId; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public char getRow() { return row; }
    public void setRow(char row) { this.row = row; }
    public int getNumber() { return number; }
    public void setNumber(int number) { this.number = number; }
    public String getSeatType() { return seatType; }
    public void setSeatType(String seatType) { this.seatType = seatType; }
    public String getSeatTypeName() { return seatTypeName; }
    public void setSeatTypeName(String seatTypeName) { this.seatTypeName = seatTypeName; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public SeatStatus getStatus() { return status; }
    public void setStatus(SeatStatus status) { this.status = status; }
}
