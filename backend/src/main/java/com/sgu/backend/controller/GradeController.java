package com.sgu.backend.controller;

import com.sgu.backend.dto.request.GradeRequest;
import com.sgu.backend.dto.response.GradeResponse;
import com.sgu.backend.security.UserPrincipal;
import com.sgu.backend.service.GradeService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/grades")
public class GradeController {

    private final GradeService service;

    public GradeController(GradeService service) {
        this.service = service;
    }

    @GetMapping
    public List<GradeResponse> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Long courseId) {
        return service.findForUser(principal, courseId);
    }

    @GetMapping("/student/{studentId}")
    public List<GradeResponse> listByStudent(
            @PathVariable Long studentId, @AuthenticationPrincipal UserPrincipal principal) {
        return service.findByStudentId(studentId, principal);
    }

    @PostMapping
    @PreAuthorize("hasRole('TEACHER')")
    @ResponseStatus(HttpStatus.CREATED)
    public GradeResponse record(
            @Valid @RequestBody GradeRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return service.recordGrade(request, principal);
    }
}
