package com.ingressos.sistemaingressos.model;

import com.ingressos.sistemaingressos.dto.DadosRisco;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

// Os dados que o antifraude viu no pagamento. Ficam salvos para a admin entender a nota depois.
@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class SinaisRisco {

    @Column(name = "risco_idade_cliente")
    private Integer idadeCliente;

    @Column(name = "risco_idade_conta_horas")
    private Double idadeContaHoras;

    @Column(name = "risco_primeira_compra")
    private Boolean primeiraCompra;

    @Column(name = "risco_quantidade")
    private Integer quantidade;

    @Column(name = "risco_razao_valor")
    private Double razaoValor;

    @Column(name = "risco_pedidos_24h")
    private Long pedidos24h;

    @Column(name = "risco_recusados_antes")
    private Long recusadosOuExpiradosAntes;

    @Column(name = "risco_horas_ate_evento")
    private Double horasAteEvento;

    @Column(name = "risco_hora_compra")
    private Integer horaCompra;

    public static SinaisRisco de(DadosRisco dados) {
        return new SinaisRisco(
                dados.idadeCliente(),
                dados.idadeContaHoras(),
                dados.primeiraCompra() == 1,
                dados.quantidade(),
                dados.razaoValor(),
                dados.pedidos24h(),
                dados.recusadosOuExpiradosAntes(),
                dados.horasAteEvento(),
                dados.horaCompra());
    }
}
