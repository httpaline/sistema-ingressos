package com.ingressos.sistemaingressos.config;

import com.ingressos.sistemaingressos.model.Usuario;
import com.ingressos.sistemaingressos.model.enums.Perfil;
import com.ingressos.sistemaingressos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class UsuarioSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        criarSeNaoExistir("admin@ingressos.com", "admin1234", Perfil.ADMIN);
        criarSeNaoExistir("portaria@ingressos.com", "portaria1234", Perfil.PORTARIA);
    }

    private void criarSeNaoExistir(String email, String senha, Perfil perfil) {
        if (usuarioRepository.existsByEmail(email)) {
            return;
        }
        Usuario usuario = new Usuario();
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(senha));
        usuario.setPerfil(perfil);
        usuario.setAtivo(true);
        usuario.setDataCriacao(LocalDateTime.now());
        usuarioRepository.save(usuario);
    }
}