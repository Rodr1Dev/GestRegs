package com.sgu.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TeacherRequest(
        @NotBlank(message = "El código de docente es obligatorio")
                @Size(max = 30, message = "El código no puede exceder 30 caracteres")
                String teacherCode,
        @NotBlank(message = "El nombre es obligatorio")
                @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
                String firstName,
        @NotBlank(message = "El apellido es obligatorio")
                @Size(max = 100, message = "El apellido no puede exceder 100 caracteres")
                String lastName,
        @NotBlank(message = "El correo electrónico es obligatorio")
                @Email(message = "El correo electrónico no tiene un formato válido")
                @Size(max = 150, message = "El correo no puede exceder 150 caracteres")
                String email,
        @NotBlank(message = "El departamento es obligatorio")
                @Size(max = 120, message = "El departamento no puede exceder 120 caracteres")
                String department,
        @Size(max = 120, message = "La especialidad no puede exceder 120 caracteres")
                String specialty,
        Boolean active) {}
