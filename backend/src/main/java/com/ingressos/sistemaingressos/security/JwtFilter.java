package com.ingressos.sistemaingressos.security;

import com.ingressos.sistemaingressos.model.Usuario;
import com.ingressos.sistemaingressos.repository.UsuarioRepository;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain chain) throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            try {
                String email = jwtService.extrairEmail(header.substring(7));

                usuarioRepository.findByEmail(email)
                        .filter(Usuario::isAtivo)
                        .ifPresent(usuario -> {
                            var permissoes = List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getPerfil().name()));
                            var autenticacao = new UsernamePasswordAuthenticationToken(email, null, permissoes);
                            SecurityContextHolder.getContext().setAuthentication(autenticacao);
                        });

            } catch (JwtException | IllegalArgumentException e) {
                // Token inválido ou vencido: segue sem autenticar.
                // Se a rota exigir login, o ErroSegurançaHandler devolve 401.
            }
        }

        chain.doFilter(request, response);
    }
}