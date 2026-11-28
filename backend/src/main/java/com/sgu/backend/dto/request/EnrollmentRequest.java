package com.sgu.backend.dto.request;

import jakarta.validation.constraints.NotNull;

public record EnrollmentRequest(
        @NotNull(message = "El estudiante es obligatorio") Long studentId) {}
