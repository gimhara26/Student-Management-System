package com.applebay.applebay_backend.repository;

import com.applebay.applebay_backend.entity.Enrolment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrolmentRepository
        extends JpaRepository<Enrolment, Long> {

    boolean existsByStudent_IdAndCourse_Id(
            Long studentId, Long courseId);

    boolean existsByStudent_Id(Long studentId);

    boolean existsByCourse_Id(Long courseId);
}
