package com.sgu.backend.dto.response;

import com.sgu.backend.entity.Grade;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record GradeResponse(
        Long id,
        Long studentId,
        String studentCode,
        String studentName,
        Long courseId,
        String courseCode,
        String courseName,
        String academicTerm,
        BigDecimal score,
        boolean passed,
        String observations,
        String recordedByName,
        OffsetDateTime updatedAt) {

    private static final BigDecimal PASSING_SCORE = new BigDecimal("11.00");

    public static GradeResponse fromEntity(Grade grade) {
        String teacherName =
                grade.getRecordedBy() != null
                        ? grade.getRecordedBy().getFirstName()
                                + " "
                                + grade.getRecordedBy().getLastName()
                        : null;
        return new GradeResponse(
                grade.getId(),
                grade.getStudent().getId(),
                grade.getStudent().getStudentCode(),
                grade.getStudent().getFirstName() + " " + grade.getStudent().getLastName(),
                grade.getCourse().getId(),
                grade.getCourse().getCourseCode(),
                grade.getCourse().getName(),
                grade.getAcademicTerm(),
                grade.getScore(),
                grade.getScore().compareTo(PASSING_SCORE) >= 0,
                grade.getObservations(),
                teacherName,
                grade.getUpdatedAt());
    }
}
