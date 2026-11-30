package com.applebay.applebay_backend.controller;

import com.applebay.applebay_backend.entity.Enrolment;
import com.applebay.applebay_backend.service.EnrolmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrolments")
public class EnrolmentController {

    private final EnrolmentService enrolmentService;

    public EnrolmentController(EnrolmentService enrolmentService) {
        this.enrolmentService = enrolmentService;
    }

    @GetMapping
    public List<Enrolment> getAllEnrolments() {
        return enrolmentService.getAllEnrolments();
    }

    @PostMapping
    public Enrolment createEnrolment(
            @RequestParam Long studentId,
            @RequestParam Long courseId) {
        return enrolmentService.createEnrolment(
                studentId, courseId);
    }

    // The Enrolments page calls this, but it did not exist before.
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEnrolment(@PathVariable Long id) {
        enrolmentService.deleteEnrolment(id);
        return ResponseEntity.noContent().build();
    }
}