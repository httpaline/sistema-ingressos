package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.Perfil;

public record AuthResponse(
        String token,
        String nome,
        Perfil perfil
){}
