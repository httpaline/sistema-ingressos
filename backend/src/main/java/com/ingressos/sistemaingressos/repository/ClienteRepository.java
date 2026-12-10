package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    boolean existsByCpf(String cpf);
    Optional<Cliente> findByUsuario(Usuario usuario);
    Optional<Cliente> findByUsuarioEmail(String email);
}
