package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.model.Room;
import com.nhom.cinema.service.RoomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@Tag(name = "3. Phòng chiếu", description = "Tra cứu phòng chiếu (sơ đồ ghế làm ở Tuần 3)")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    @Operation(summary = "Danh sách phòng chiếu")
    public ApiResponse<List<Room>> getAll() {
        return ApiResponse.ok(roomService.getAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Chi tiết phòng chiếu")
    public ApiResponse<Room> getById(@PathVariable int id) {
        return ApiResponse.ok(roomService.getById(id));
    }
}
