package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Usuario;
import com.ingressos.sistemaingressos.repository.ClienteRepository;
import com.ingressos.sistemaingressos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UsuarioLogadoService {

    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;

    // O usuario logado, de qualquer perfil
    public Usuario usuarioAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new AuthenticationCredentialsNotFoundException("Token ausente ou inválido");
        }

        return usuarioRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new AuthenticationCredentialsNotFoundException("Token ausente ou inválido"));
    }

    // A cliente logada, se houver. Visitante, ADMIN e PORTARIA recebem vazio (sem erro)
    public Optional<Cliente> clienteLogadoOpcional() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return Optional.empty();
        }
        return clienteRepository.findByUsuarioEmail(auth.getName());
    }

    // A cliente logada. ADMIN e PORTARIA não têm Cliente, então recebem 403
    public Cliente clienteAtual() {
        return clienteRepository.findByUsuario(usuarioAtual())
                .orElseThrow(() -> new AccessDeniedException("Sem permissão"));
    }
}