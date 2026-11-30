package com.applebay.applebay_backend.controller;

import com.applebay.applebay_backend.entity.Attendance;
import com.applebay.applebay_backend.service.AttendanceService;
import com.applebay.applebay_backend.service.AttendanceService.BulkEntry;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    public record BulkAttendanceRequest(
            LocalDate attendanceDate,
            List<BulkEntry> entries) {
    }

    private final AttendanceService attendanceService;

    public AttendanceController(
            AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    // GET all attendance records
    @GetMapping
    public List<Attendance> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    // POST: mark attendance for one enrolment
    @PostMapping
    public Attendance markAttendance(
            @RequestParam Long enrolmentId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate attendanceDate,
            @RequestParam String status) {

        return attendanceService.markAttendance(
                enrolmentId,
                attendanceDate,
                status
        );
    }

    // POST: mark attendance for a whole class, all-or-nothing
    @PostMapping("/bulk")
    public List<Attendance> markAttendanceBulk(
            @RequestBody BulkAttendanceRequest request) {

        return attendanceService.markAttendanceBulk(
                request.attendanceDate(),
                request.entries()
        );
    }

    // GET: attendance percentage for one enrolment
    @GetMapping("/percentage/{enrolmentId}")
    public double getAttendancePercentage(
            @PathVariable Long enrolmentId) {

        return attendanceService
                .getAttendancePercentage(enrolmentId);
    }
}
