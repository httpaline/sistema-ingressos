package com.ingressos.sistemaingressos.config;

import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Usuario;
import com.ingressos.sistemaingressos.model.enums.Perfil;
import com.ingressos.sistemaingressos.repository.ClienteRepository;
import com.ingressos.sistemaingressos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class UsuarioSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        criarSeNaoExistir("admin@ingressos.com", "admin1234", Perfil.ADMIN);
        criarSeNaoExistir("portaria@ingressos.com", "portaria1234", Perfil.PORTARIA);
        Usuario cliente = criarSeNaoExistir("cliente@ingressos.com", "cliente1234", Perfil.CLIENTE);
        // Cliente precisa da ficha (nome, CPF, nascimento) para comprar e aparecer com o nome certo
        criarFichaSeNaoExistir(cliente, "Cliente Teste", "11144477735", LocalDate.of(1995, 5, 10));
    }

    private Usuario criarSeNaoExistir(String email, String senha, Perfil perfil) {
        Usuario existente = usuarioRepository.findByEmail(email).orElse(null);
        if (existente != null) {
            return existente;
        }
        Usuario usuario = new Usuario();
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(senha));
        usuario.setPerfil(perfil);
        usuario.setAtivo(true);
        usuario.setDataCriacao(LocalDateTime.now());
        return usuarioRepository.save(usuario);
    }

    private void criarFichaSeNaoExistir(Usuario usuario, String nome, String cpf, LocalDate nascimento) {
        if (clienteRepository.findByUsuario(usuario).isPresent() || clienteRepository.existsByCpf(cpf)) {
            return;
        }
        Cliente cliente = new Cliente();
        cliente.setUsuario(usuario);
        cliente.setNome(nome);
        cliente.setCpf(cpf);
        cliente.setDataNascimento(nascimento);
        clienteRepository.save(cliente);
    }
}