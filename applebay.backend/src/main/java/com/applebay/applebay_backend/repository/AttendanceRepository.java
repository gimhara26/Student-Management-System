package com.applebay.applebay_backend.repository;

import com.applebay.applebay_backend.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface AttendanceRepository
        extends JpaRepository<Attendance, Long> {

    // Check for duplicate attendance on the same date
    boolean existsByEnrolment_IdAndAttendanceDate(
            Long enrolmentId,
            LocalDate attendanceDate
    );

    // Count all attendance records for an enrolment
    long countByEnrolment_Id(Long enrolmentId);

    // Count Present records for an enrolment
    long countByEnrolment_IdAndStatus(
            Long enrolmentId,
            String status
    );

    // Used when an enrolment is deleted (call inside a transaction)
    void deleteByEnrolment_Id(Long enrolmentId);
}
