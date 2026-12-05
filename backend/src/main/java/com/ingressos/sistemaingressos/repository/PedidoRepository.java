package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
}
