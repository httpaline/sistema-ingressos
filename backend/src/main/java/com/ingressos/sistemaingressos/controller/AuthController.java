package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.AuthResponse;
import com.ingressos.sistemaingressos.dto.RegistroRequest;
import com.ingressos.sistemaingressos.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/registrar")
    public AuthResponse cadastrar(@RequestBody @Valid RegistroRequest registroRequest){
        return authService.registrar(registroRequest);
    }

}
