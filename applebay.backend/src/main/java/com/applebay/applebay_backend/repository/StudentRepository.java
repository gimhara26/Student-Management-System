package com.applebay.applebay_backend.repository;

import com.applebay.applebay_backend.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentRepository
        extends JpaRepository<Student, Long> {

    boolean existsByNic(String nic);

    boolean existsByEmail(String email);

    boolean existsByNicAndIdNot(String nic, Long id);

    boolean existsByEmailAndIdNot(String email, Long id);

    List<Student> findByNameContainingIgnoreCase(String name);
}
