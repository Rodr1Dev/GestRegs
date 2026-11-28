package com.sgu.backend.dto.response;

import com.sgu.backend.entity.Role;

public record AuthUserResponse(
        Long id, String email, String fullName, Role role, int sessionTimeoutMinutes) {}
