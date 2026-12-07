package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IngressoRepository extends JpaRepository<Ingresso, Long> {

    List<Ingresso> findByPedidoClienteUsuarioEmailAndPedidoStatus(String email, StatusPedido status);
}
