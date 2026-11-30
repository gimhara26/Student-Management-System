package com.applebay.applebay_backend.service;

import com.applebay.applebay_backend.entity.Student;
import com.applebay.applebay_backend.repository.EnrolmentRepository;
import com.applebay.applebay_backend.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final EnrolmentRepository enrolmentRepository;

    public StudentService(
            StudentRepository studentRepository,
            EnrolmentRepository enrolmentRepository) {
        this.studentRepository = studentRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found: " + id
                ));
    }

    public List<Student> searchStudents(String name) {
        return studentRepository
                .findByNameContainingIgnoreCase(name);
    }

    public Student createStudent(Student student) {
        if (studentRepository.existsByNic(student.getNic())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "NIC already exists");
        }

        if (studentRepository.existsByEmail(student.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        return studentRepository.save(student);
    }

    public Student updateStudent(Long id, Student updatedStudent) {
        Student student = getStudentById(id);

        if (studentRepository.existsByNicAndIdNot(
                updatedStudent.getNic(), id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "NIC already exists");
        }

        if (studentRepository.existsByEmailAndIdNot(
                updatedStudent.getEmail(), id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        student.setName(updatedStudent.getName());
        student.setNic(updatedStudent.getNic());
        student.setEmail(updatedStudent.getEmail());
        student.setPhone(updatedStudent.getPhone());
        student.setAddress(updatedStudent.getAddress());

        return studentRepository.save(student);
    }

    public void deleteStudent(Long id) {
        Student student = getStudentById(id);

        if (enrolmentRepository.existsByStudent_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This student has enrolments. Delete those first.");
        }

        studentRepository.delete(student);
    }
}
