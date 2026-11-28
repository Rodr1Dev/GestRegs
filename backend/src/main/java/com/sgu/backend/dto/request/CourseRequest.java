package com.sgu.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CourseRequest(
        @NotBlank(message = "El código de curso es obligatorio")
                @Size(max = 30, message = "El código no puede exceder 30 caracteres")
                String courseCode,
        @NotBlank(message = "El nombre del curso es obligatorio")
                @Size(max = 150, message = "El nombre no puede exceder 150 caracteres")
                String name,
        @NotNull(message = "Los créditos son obligatorios")
                @Min(value = 1, message = "El curso debe tener al menos 1 crédito")
                @Max(value = 10, message = "El curso no puede exceder 10 créditos")
                Integer credits,
        @NotBlank(message = "El periodo académico es obligatorio")
                @Size(max = 20, message = "El periodo no puede exceder 20 caracteres")
                String academicTerm,
        Long teacherId) {}
