package com.applebay.applebay_backend.service;

import com.applebay.applebay_backend.entity.Attendance;
import com.applebay.applebay_backend.entity.Enrolment;
import com.applebay.applebay_backend.repository.AttendanceRepository;
import com.applebay.applebay_backend.repository.EnrolmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class AttendanceService {

    public record BulkEntry(Long enrolmentId, String status) {
    }

    private final AttendanceRepository attendanceRepository;
    private final EnrolmentRepository enrolmentRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            EnrolmentRepository enrolmentRepository) {
        this.attendanceRepository = attendanceRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    // Get all attendance records
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    // Mark attendance for one enrolment
    @Transactional
    public Attendance markAttendance(
            Long enrolmentId,
            LocalDate attendanceDate,
            String status) {

        validate(attendanceDate, status);

        Enrolment enrolment = enrolmentRepository.findById(enrolmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Enrolment not found: " + enrolmentId
                ));

        if (attendanceRepository
                .existsByEnrolment_IdAndAttendanceDate(
                        enrolmentId, attendanceDate)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Attendance already exists for this enrolment and date"
            );
        }

        return attendanceRepository.save(
                build(enrolment, attendanceDate, status));
    }

    // Mark attendance for many enrolments in ONE transaction.
    // If any entry fails, nothing is saved.
    @Transactional
    public List<Attendance> markAttendanceBulk(
            LocalDate attendanceDate,
            List<BulkEntry> entries) {

        if (attendanceDate == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Attendance date is required");
        }

        if (entries == null || entries.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "At least one attendance entry is required");
        }

        Set<Long> seen = new HashSet<>();
        List<Attendance> toSave = new ArrayList<>();

        for (BulkEntry entry : entries) {
            if (entry == null || entry.enrolmentId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Every entry needs an enrolmentId");
            }

            validate(attendanceDate, entry.status());

            if (!seen.add(entry.enrolmentId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Duplicate enrolment in request: "
                                + entry.enrolmentId());
            }

            Enrolment enrolment = enrolmentRepository
                    .findById(entry.enrolmentId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Enrolment not found: "
                                    + entry.enrolmentId()));

            if (attendanceRepository
                    .existsByEnrolment_IdAndAttendanceDate(
                            entry.enrolmentId(), attendanceDate)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Attendance already exists for "
                                + enrolment.getStudent().getName()
                                + " on " + attendanceDate);
            }

            toSave.add(build(enrolment, attendanceDate, entry.status()));
        }

        return attendanceRepository.saveAll(toSave);
    }

    // Calculate attendance percentage
    public double getAttendancePercentage(Long enrolmentId) {

        if (!enrolmentRepository.existsById(enrolmentId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Enrolment not found: " + enrolmentId
            );
        }

        long total = attendanceRepository
                .countByEnrolment_Id(enrolmentId);

        if (total == 0) {
            return 0.0;
        }

        long present = attendanceRepository
                .countByEnrolment_IdAndStatus(
                        enrolmentId, "Present"
                );

        return Math.round((present * 10000.0) / total) / 100.0;
    }

    private void validate(LocalDate attendanceDate, String status) {
        if (attendanceDate == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Attendance date is required"
            );
        }

        if (!"Present".equals(status) && !"Absent".equals(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be Present or Absent"
            );
        }
    }

    private Attendance build(
            Enrolment enrolment,
            LocalDate attendanceDate,
            String status) {
        Attendance attendance = new Attendance();
        attendance.setEnrolment(enrolment);
        attendance.setAttendanceDate(attendanceDate);
        attendance.setStatus(status);
        return attendance;
    }
}
