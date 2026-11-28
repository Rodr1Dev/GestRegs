package com.sgu.backend.dto.response;

import java.math.BigDecimal;

public record DashboardSummaryResponse(
        long totalStudents,
        long totalTeachers,
        long totalCourses,
        long totalGrades,
        BigDecimal averageScore) {}
