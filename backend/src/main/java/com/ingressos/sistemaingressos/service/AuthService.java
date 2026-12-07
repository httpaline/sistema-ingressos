package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.AuthResponse;
import com.ingressos.sistemaingressos.dto.RegistroRequest;
import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Usuario;
import com.ingressos.sistemaingressos.model.enums.Perfil;
import com.ingressos.sistemaingressos.repository.ClienteRepository;
import com.ingressos.sistemaingressos.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuthService {
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UsuarioRepository usuarioRepository, ClienteRepository clienteRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.clienteRepository = clienteRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponse registrar(RegistroRequest registroRequest){
        String email = registroRequest.email().trim().toLowerCase();

        if (usuarioRepository.existsByEmail(email)) {
            throw new IllegalStateException("E-mail já cadastrado");
            // criar na pasta exception depois
        }
        if (clienteRepository.existsByCpf(registroRequest.cpf())) {
            throw new IllegalStateException("CPF já cadastrado");
        }

        Usuario usuario = new Usuario();
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(registroRequest.senha()));
        usuario.setPerfil(Perfil.CLIENTE);
        usuario.setAtivo(true);
        usuario.setDataCriacao(LocalDateTime.now());
        usuarioRepository.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setUsuario(usuario);
        cliente.setNome(registroRequest.nome().trim());
        cliente.setCpf(registroRequest.cpf());
        cliente.setDataNascimento(registroRequest.dataNascimento());
        clienteRepository.save(cliente);

        // gerar o token com o JwtService depois
        return new AuthResponse(null, cliente.getNome(), usuario.getPerfil());
    }
}
