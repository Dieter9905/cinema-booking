package com.nhom.cinema.service;

import com.nhom.cinema.dto.StaffAccountRequest;
import com.nhom.cinema.model.StaffAccount;
import com.nhom.cinema.repository.StaffAccountRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StaffAccountService {

    private final StaffAccountRepository staffAccountRepository;
    private final PasswordEncoder passwordEncoder;

    public StaffAccountService(StaffAccountRepository staffAccountRepository, PasswordEncoder passwordEncoder) {
        this.staffAccountRepository = staffAccountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<StaffAccount> getAll() {
        return staffAccountRepository.findAll();
    }

    public StaffAccount create(StaffAccountRequest req) {
        StaffAccount acc = new StaffAccount();
        acc.setUsername(req.username().trim());
        acc.setFullName(req.fullName().trim());
        acc.setRole(req.role());
        int id = staffAccountRepository.insert(acc, passwordEncoder.encode(req.password()));
        acc.setId(id);
        return acc;
    }

    public void delete(int id) {
        staffAccountRepository.deleteById(id);
    }
}
