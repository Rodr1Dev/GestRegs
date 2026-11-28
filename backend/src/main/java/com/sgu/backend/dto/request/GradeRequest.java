package com.sgu.backend.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record GradeRequest(
        @NotNull(message = "El estudiante es obligatorio") Long studentId,
        @NotNull(message = "El curso es obligatorio") Long courseId,
        @NotBlank(message = "El periodo académico es obligatorio")
                @Size(max = 20, message = "El periodo no puede exceder 20 caracteres")
                String academicTerm,
        @NotNull(message = "La calificación es obligatoria")
                @DecimalMin(value = "0.00", message = "La calificación mínima es 0.00")
                @DecimalMax(value = "20.00", message = "La calificación máxima es 20.00")
                BigDecimal score,
        @Size(max = 300, message = "Las observaciones no pueden exceder 300 caracteres")
                String observations) {}
