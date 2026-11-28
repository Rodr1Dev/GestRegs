package com.sgu.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record StudentRequest(
        @NotBlank(message = "El código de estudiante es obligatorio")
                @Size(max = 30, message = "El código no puede exceder 30 caracteres")
                String studentCode,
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
        @NotBlank(message = "La carrera es obligatoria")
                @Size(max = 120, message = "La carrera no puede exceder 120 caracteres")
                String career,
        @Size(max = 30, message = "El teléfono no puede exceder 30 caracteres") String phone,
        Boolean active) {}
