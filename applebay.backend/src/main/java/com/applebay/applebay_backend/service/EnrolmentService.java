package com.applebay.applebay_backend.service;

import com.applebay.applebay_backend.entity.Course;
import com.applebay.applebay_backend.entity.Enrolment;
import com.applebay.applebay_backend.entity.Student;
import com.applebay.applebay_backend.repository.AttendanceRepository;
import com.applebay.applebay_backend.repository.CourseRepository;
import com.applebay.applebay_backend.repository.EnrolmentRepository;
import com.applebay.applebay_backend.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EnrolmentService {

    private final EnrolmentRepository enrolmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final AttendanceRepository attendanceRepository;

    public EnrolmentService(
            EnrolmentRepository enrolmentRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            AttendanceRepository attendanceRepository) {
        this.enrolmentRepository = enrolmentRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.attendanceRepository = attendanceRepository;
    }

    public List<Enrolment> getAllEnrolments() {
        return enrolmentRepository.findAll();
    }

    @Transactional
    public void deleteEnrolment(Long id, boolean force) {
        Enrolment enrolment = enrolmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Enrolment not found: " + id));

        if (attendanceRepository.countByEnrolment_Id(id) > 0) {
            if (!force) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "ATTENDANCE_EXISTS");
            }
            attendanceRepository.deleteByEnrolment_Id(id);
        }
        enrolmentRepository.delete(enrolment);
    }

    @Transactional
    public Enrolment createEnrolment(
            Long studentId, Long courseId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found: " + studentId));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found: " + courseId));

        if (enrolmentRepository.existsByStudent_IdAndCourse_Id(
                studentId, courseId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student is already enrolled in this course");
        }

        Enrolment enrolment = new Enrolment();
        enrolment.setStudent(student);
        enrolment.setCourse(course);

        return enrolmentRepository.save(enrolment);
    }

    @Transactional
    public void deleteEnrolment(Long id) {
        Enrolment enrolment = enrolmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Enrolment not found: " + id));

        // Avoid a database foreign-key error (500) when attendance exists.
        if (attendanceRepository.countByEnrolment_Id(id) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete an enrolment that has attendance records");
        }

        enrolmentRepository.delete(enrolment);
    }
}