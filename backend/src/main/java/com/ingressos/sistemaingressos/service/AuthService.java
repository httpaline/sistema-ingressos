package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.AuthResponse;
import com.ingressos.sistemaingressos.dto.LoginRequest;
import com.ingressos.sistemaingressos.dto.MeResponse;
import com.ingressos.sistemaingressos.dto.RegistroRequest;
import com.ingressos.sistemaingressos.exception.CadastroDuplicadoException;
import com.ingressos.sistemaingressos.exception.CredenciaisInvalidasException;
import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Usuario;
import com.ingressos.sistemaingressos.model.enums.Perfil;
import com.ingressos.sistemaingressos.repository.ClienteRepository;
import com.ingressos.sistemaingressos.repository.UsuarioRepository;
import com.ingressos.sistemaingressos.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@RequiredArgsConstructor
@Service
public class AuthService {
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UsuarioLogadoService usuarioLogadoService;

    @Transactional
    public AuthResponse registrar(RegistroRequest registroRequest){
        String email = registroRequest.email().trim().toLowerCase();

        if (usuarioRepository.existsByEmail(email)) {
            throw new CadastroDuplicadoException("E-mail já cadastrado");
        }
        if (clienteRepository.existsByCpf(registroRequest.cpf())) {
            throw new CadastroDuplicadoException("CPF já cadastrado");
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

        return new AuthResponse(jwtService.gerarToken(usuario), cliente.getNome(), usuario.getPerfil());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        Usuario usuario = usuarioRepository.findByEmail(req.email().trim().toLowerCase())
                .filter(Usuario::isAtivo)
                .filter(u -> passwordEncoder.matches(req.senha(), u.getSenha()))
                .orElseThrow(CredenciaisInvalidasException::new);

        return new AuthResponse(jwtService.gerarToken(usuario), nomeDe(usuario), usuario.getPerfil());
    }

    //procura o cliente desse usuario, se achou pega o nome, se não usa fallback
    private String nomeDe(Usuario usuario) {
        return clienteRepository.findByUsuario(usuario)
                .map(Cliente::getNome)
                .orElse(switch (usuario.getPerfil()) {
                    case ADMIN -> "Administrador";
                    case PORTARIA -> "Portaria";
                    default -> "Cliente";
                });
    }

    @Transactional(readOnly = true)
    public MeResponse me() {
        Usuario usuario = usuarioLogadoService.usuarioAtual();
        Optional<Cliente> cliente = clienteRepository.findByUsuario(usuario);

        return new MeResponse(
                usuario.getId(),
                nomeDe(usuario),
                usuario.getEmail(),
                usuario.getPerfil(),
                cliente.map(Cliente::getCpf).orElse(null),
                cliente.map(Cliente::getDataNascimento).orElse(null)
        );
    }

}
