package com.ingressos.sistemaingressos.model;

import com.ingressos.sistemaingressos.model.enums.OrigemRisco;
import com.ingressos.sistemaingressos.model.enums.ResultadoAnalise;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusPedido status;

    @Column(nullable = false)
    private LocalDateTime dataCriacao;

    @Column(nullable = false)
    private LocalDateTime dataExpiracao;

    private LocalDateTime dataPagamento;
    private LocalDateTime dataCancelamento;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTotal;

    @Column(precision = 10, scale = 2)
    private BigDecimal valorReembolsado;

    private LocalDateTime dataReembolso;
    private Integer scoreRisco;

    @Enumerated(EnumType.STRING)
    private OrigemRisco origemRisco;

    @Embedded
    private SinaisRisco sinaisRisco;

    // Decisão da admin sobre um pedido em análise
    @Column(length = 300)
    private String motivoDecisao;
    private String decididoPor;
    private LocalDateTime dataDecisao;

    @Enumerated(EnumType.STRING)
    private ResultadoAnalise resultadoAnalise;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<Ingresso> ingressos = new ArrayList<>();
}
