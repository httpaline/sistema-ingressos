package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findByClienteId(Long clienteId);

    List<Pedido> findByClienteIdOrderByDataCriacaoDesc(Long clienteId);

    List<Pedido> findByStatusOrderByScoreRiscoDescDataCriacaoAsc(StatusPedido status);

    List<Pedido> findByStatusAndDataExpiracaoBefore(StatusPedido status, LocalDateTime limite);

    List<Pedido> findByClienteIdAndStatus(Long clienteId, StatusPedido status);

    long countByClienteIdAndStatusIn(Long clienteId, Collection<StatusPedido> status);

    List<Pedido> findByClienteUsuarioEmailOrderByDataCriacaoDesc(String email);

    long countByClienteIdAndDataCriacaoAfterAndIdNot(Long clienteId, LocalDateTime desde, Long pedidoId);
}
