package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.MeResponse;
import com.ingressos.sistemaingressos.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class MeController {

    private final AuthService authService;

    @GetMapping("/me")
    public MeResponse me() {
        return authService.me();
    }
}