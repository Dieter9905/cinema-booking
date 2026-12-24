package com.nhom.cinema.service;

import com.nhom.cinema.dto.CustomerRequest;
import com.nhom.cinema.exception.ResourceNotFoundException;
import com.nhom.cinema.model.Customer;
import com.nhom.cinema.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAll() {
        return customerRepository.findAll();
    }

    public Customer getById(int id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("khách hàng", id));
    }

    public Customer create(CustomerRequest req) {
        Customer c = new Customer();
        c.setFullName(req.fullName().trim());
        c.setEmail(req.email().trim().toLowerCase());
        c.setPhone(req.phone().trim());
        return getById(customerRepository.insert(c));
    }
}
