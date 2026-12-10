package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.ChatRequest;
import com.ingressos.sistemaingressos.dto.ChatResponse;
import com.ingressos.sistemaingressos.service.AssistenteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final AssistenteService assistenteService;

    @PostMapping
    // Visitante, cliente e admin podem conversar. A portaria não.
    @PreAuthorize("isAnonymous() or hasAnyRole('CLIENTE', 'ADMIN')")
    public ResponseEntity<ChatResponse> conversar(@Valid @RequestBody ChatRequest request,
                                                  Authentication autenticacao) {

        boolean logada = autenticacao != null && !(autenticacao instanceof AnonymousAuthenticationToken);
        String email = logada ? autenticacao.getName() : null;
        return ResponseEntity.ok(new ChatResponse(assistenteService.conversar(email, request.conversaId(), request.mensagem())));
    }
}
