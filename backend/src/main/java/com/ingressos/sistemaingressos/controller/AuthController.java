package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.AuthResponse;
import com.ingressos.sistemaingressos.dto.LoginRequest;
import com.ingressos.sistemaingressos.dto.RegistroRequest;
import com.ingressos.sistemaingressos.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/registrar")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse cadastrar(@RequestBody @Valid RegistroRequest registroRequest){
        return authService.registrar(registroRequest);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody @Valid LoginRequest loginRequest) {
        return authService.login(loginRequest);
    }



}
