package com.sgu.backend.dto.response;

import com.sgu.backend.entity.Course;
import com.sgu.backend.entity.Teacher;

public record CourseResponse(
        Long id,
        String courseCode,
        String name,
        Integer credits,
        String academicTerm,
        Long teacherId,
        String teacherName,
        long enrolledCount) {

    public static CourseResponse fromEntity(Course course, long enrolledCount) {
        Teacher teacher = course.getTeacher();
        return new CourseResponse(
                course.getId(),
                course.getCourseCode(),
                course.getName(),
                course.getCredits(),
                course.getAcademicTerm(),
                teacher != null ? teacher.getId() : null,
                teacher != null ? teacher.getFirstName() + " " + teacher.getLastName() : null,
                enrolledCount);
    }
}
