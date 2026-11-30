package com.applebay.applebay_backend.service;

import com.applebay.applebay_backend.entity.Course;
import com.applebay.applebay_backend.repository.CourseRepository;
import com.applebay.applebay_backend.repository.EnrolmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final EnrolmentRepository enrolmentRepository;

    public CourseService(
            CourseRepository courseRepository,
            EnrolmentRepository enrolmentRepository) {
        this.courseRepository = courseRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found: " + id
                ));
    }

    public Course createCourse(Course course) {
        if (courseRepository.existsByCode(course.getCode())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Course code already exists"
            );
        }

        return courseRepository.save(course);
    }

    public Course updateCourse(Long id, Course updatedCourse) {
        Course course = getCourseById(id);

        if (courseRepository.existsByCodeAndIdNot(
                updatedCourse.getCode(), id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Course code already exists"
            );
        }

        course.setCode(updatedCourse.getCode());
        course.setName(updatedCourse.getName());
        course.setLevel(updatedCourse.getLevel());
        course.setDurationMonths(updatedCourse.getDurationMonths());

        return courseRepository.save(course);
    }

    public void deleteCourse(Long id) {

        // Check whether course exists
        Course course = getCourseById(id);

        // Check whether students are enrolled
        if (enrolmentRepository.existsByCourse_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this course because students are enrolled in it."
            );
        }

        // Delete course only if no enrolments exist
        courseRepository.delete(course);
    }
}
