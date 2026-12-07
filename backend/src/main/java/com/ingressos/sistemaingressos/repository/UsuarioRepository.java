package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    boolean existsByEmail(String email);

}