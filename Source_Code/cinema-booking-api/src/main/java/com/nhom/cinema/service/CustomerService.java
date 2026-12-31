package com.nhom.cinema.service;

import com.nhom.cinema.dto.CustomerRequest;
import com.nhom.cinema.dto.CustomerUpdateRequest;
import com.nhom.cinema.exception.ResourceNotFoundException;
import com.nhom.cinema.model.Customer;
import com.nhom.cinema.repository.CustomerRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(CustomerRepository customerRepository, PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Customer> getAll() {
        return customerRepository.findAll();
    }

    public Customer getById(int id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("khách hàng", id));
    }

    public Customer findByEmail(String email) {
        return customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("khách hàng", email));
    }

    public Customer create(CustomerRequest req) {
        Customer c = new Customer();
        c.setFullName(req.fullName().trim());
        c.setEmail(req.email().trim().toLowerCase());
        c.setPhone(req.phone().trim());
        return getById(customerRepository.insert(c, passwordEncoder.encode(req.password())));
    }

    public Customer update(int id, CustomerUpdateRequest req) {
        getById(id); // ném 404 nếu không tồn tại
        Customer c = new Customer();
        c.setId(id);
        c.setFullName(req.fullName().trim());
        c.setEmail(req.email().trim().toLowerCase());
        c.setPhone(req.phone().trim());
        customerRepository.update(c);
        return getById(id);
    }

    public void delete(int id) {
        getById(id); // ném 404 nếu không tồn tại
        customerRepository.deleteById(id);
    }
}
