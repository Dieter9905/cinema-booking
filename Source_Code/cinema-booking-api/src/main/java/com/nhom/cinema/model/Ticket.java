package com.nhom.cinema.model;

import java.math.BigDecimal;

public class Ticket {
    private Integer id;
    private Integer seatId;
    private String seatCode;
    private String seatType;
    private BigDecimal price;
    private String status;   // HOLDING | BOOKED

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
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
}
