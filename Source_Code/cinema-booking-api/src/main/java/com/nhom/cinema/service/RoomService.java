package com.nhom.cinema.service;

import com.nhom.cinema.exception.ResourceNotFoundException;
import com.nhom.cinema.model.Room;
import com.nhom.cinema.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public List<Room> getAll() {
        return roomRepository.findAll();
    }

    public Room getById(int id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("phòng chiếu", id));
    }
}
