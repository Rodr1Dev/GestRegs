package com.sgu.backend;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sgu.backend.dto.request.StudentRequest;
import com.sgu.backend.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentControllerTest {

    @Autowired private MockMvc mockMvc;

    @Autowired private ObjectMapper objectMapper;

    @Autowired private StudentRepository studentRepository;

    @BeforeEach
    void cleanUp() {
        studentRepository.deleteAll();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void fullCrudLifecycleWorks() throws Exception {
        StudentRequest createRequest =
                new StudentRequest(
                        "STU-2026-101",
                        "Camila",
                        "Mendoza",
                        "camila.mendoza@unmsm.edu.pe",
                        "Ingeniería de Sistemas",
                        "987654321",
                        true);

        MvcResult created =
                mockMvc.perform(
                                post("/api/students")
                                        .with(csrf())
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(objectMapper.writeValueAsString(createRequest)))
                        .andExpect(status().isCreated())
                        .andExpect(jsonPath("$.studentCode").value("STU-2026-101"))
                        .andExpect(jsonPath("$.fullName").value("Camila Mendoza"))
                        .andReturn();

        Long id =
                objectMapper
                        .readTree(created.getResponse().getContentAsString())
                        .get("id")
                        .asLong();

        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/students/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("camila.mendoza@unmsm.edu.pe"));

        StudentRequest updateRequest =
                new StudentRequest(
                        "STU-2026-101",
                        "Camila",
                        "Mendoza Quispe",
                        "camila.mendoza@unmsm.edu.pe",
                        "Ciencia de la Computación",
                        "999888777",
                        true);

        mockMvc.perform(
                        put("/api/students/" + id)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.career").value("Ciencia de la Computación"));

        mockMvc.perform(delete("/api/students/" + id).with(csrf()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/students/" + id)).andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void validationAndDuplicateConstraintsReturnExpectedStatusCodes() throws Exception {
        StudentRequest invalidRequest =
                new StudentRequest("", "", "", "not-an-email", "", null, true);

        mockMvc.perform(
                        post("/api/students")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.email").exists());

        StudentRequest validRequest =
                new StudentRequest(
                        "STU-2026-202",
                        "Diego",
                        "Rojas",
                        "diego.rojas@unmsm.edu.pe",
                        "Ingeniería Industrial",
                        null,
                        true);

        mockMvc.perform(
                        post("/api/students")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(validRequest)))
                .andExpect(status().isCreated());

        mockMvc.perform(
                        post("/api/students")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(validRequest)))
                .andExpect(status().isConflict());
    }
}
