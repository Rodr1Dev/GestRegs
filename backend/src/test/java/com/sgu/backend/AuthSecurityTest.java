package com.sgu.backend;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sgu.backend.dto.request.LoginRequest;
import com.sgu.backend.entity.AppUser;
import com.sgu.backend.entity.Role;
import com.sgu.backend.repository.AppUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthSecurityTest {

    @Autowired private MockMvc mockMvc;

    @Autowired private ObjectMapper objectMapper;

    @Autowired private AppUserRepository userRepository;

    @Autowired private PasswordEncoder passwordEncoder;

    @BeforeEach
    void seedUsers() {
        userRepository.deleteAll();
        createUser("admin@unmsm.edu.pe", "Admin123!", "Admin Test", Role.ADMIN);
        createUser("teacher@unmsm.edu.pe", "Docente123!", "Teacher Test", Role.TEACHER);
        createUser("student@unmsm.edu.pe", "Estudiante123!", "Student Test", Role.STUDENT);
    }

    private void createUser(String email, String rawPassword, String fullName, Role role) {
        AppUser user = new AppUser();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setFullName(fullName);
        user.setRole(role);
        user.setActive(true);
        userRepository.save(user);
    }

    @Test
    void anonymousRequestsReturn401() throws Exception {
        mockMvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/students")).andExpect(status().isUnauthorized());
    }

    @Test
    void invalidCredentialsReturn401() throws Exception {
        LoginRequest bad = new LoginRequest("admin@unmsm.edu.pe", "WrongPass!");
        mockMvc.perform(
                        post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(bad)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginSessionLogoutAndRoleRestrictionsWork() throws Exception {
        LoginRequest adminLogin = new LoginRequest("admin@unmsm.edu.pe", "Admin123!");
        MockHttpSession previousSession = new MockHttpSession();
        String previousSessionId = previousSession.getId();
        MvcResult loginResult =
                mockMvc.perform(
                                post("/api/auth/login")
                                        .session(previousSession)
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(objectMapper.writeValueAsString(adminLogin)))
                        .andExpect(status().isOk())
                        .andExpect(jsonPath("$.role").value("ADMIN"))
                        .andReturn();

        MockHttpSession adminSession = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotEquals(previousSessionId, adminSession.getId());

        mockMvc.perform(get("/api/auth/me").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin@unmsm.edu.pe"));

        mockMvc.perform(get("/api/students").session(adminSession)).andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/logout").session(adminSession))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/auth/logout").session(adminSession).with(csrf()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/auth/me").session(adminSession))
                .andExpect(status().isUnauthorized());

        // Student role must receive 403 on /api/students
        LoginRequest studentLogin = new LoginRequest("student@unmsm.edu.pe", "Estudiante123!");
        MvcResult studentResult =
                mockMvc.perform(
                                post("/api/auth/login")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(objectMapper.writeValueAsString(studentLogin)))
                        .andExpect(status().isOk())
                        .andReturn();

        MockHttpSession studentSession =
                (MockHttpSession) studentResult.getRequest().getSession(false);

        mockMvc.perform(get("/api/students").session(studentSession))
                .andExpect(status().isForbidden());
    }
}
