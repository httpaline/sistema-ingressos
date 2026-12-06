package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.DadosRisco;
import com.ingressos.sistemaingressos.dto.RespostaModelo;
import com.ingressos.sistemaingressos.dto.ResultadoRisco;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.enums.OrigemRisco;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;
import java.util.Objects;

@Slf4j
@Service
@RequiredArgsConstructor
public class AntifraudeService {

    private static final int ALTO_RISCO_REGRAS = 50;

    private final PedidoRepository pedidoRepository;
    private final ModeloAntifraudeClient modeloClient;

    // Tenta o modelo de ML; se a API Python estiver fora do ar, usa as regras por pontos.
    public ResultadoRisco avaliar(Pedido pedido) {
        DadosRisco dados = montarDados(pedido, LocalDateTime.now());
        try {
            RespostaModelo resposta = Objects.requireNonNull(modeloClient.avaliar(dados));
            int score = (int) Math.round(resposta.probabilidade() * 100);
            return new ResultadoRisco(score, OrigemRisco.MODELO, resposta.altoRisco());
        } catch (RuntimeException e) {
            log.warn("API do antifraude indisponível, usando regras: {}", e.getMessage());
            return avaliarPorRegras(dados);
        }
    }

    ResultadoRisco avaliarPorRegras(DadosRisco dados) {
        int pontos = 0;
        if (dados.idadeContaHoras() < 1) pontos += 30;
        if (dados.quantidade() == 4) pontos += 20;
        if (dados.pedidos24h() > 3) pontos += 25;
        if (dados.recusadosOuExpiradosAntes() > 0) pontos += 15;
        if (dados.horasAteEvento() < 6) pontos += 10;
        return new ResultadoRisco(pontos, OrigemRisco.REGRAS, pontos >= ALTO_RISCO_REGRAS);
    }

    DadosRisco montarDados(Pedido pedido, LocalDateTime agora) {
        Long clienteId = pedido.getCliente().getId();
        Long pedidoId = pedido.getId() != null ? pedido.getId() : -1L;
        double valor = pedido.getValorTotal().doubleValue();

        List<Double> pagosAntes = pedidoRepository.findByClienteIdAndStatus(clienteId, StatusPedido.PAGO)
                .stream()
                .filter(p -> !p.getId().equals(pedidoId))
                .map(p -> p.getValorTotal().doubleValue())
                .toList();
        boolean primeiraCompra = pagosAntes.isEmpty();
        double razaoValor = primeiraCompra ? 1.0 : valor / mediana(pagosAntes);

        LocalDateTime dataEvento = pedido.getIngressos().isEmpty()
                ? agora.plusDays(30)
                : pedido.getIngressos().getFirst().getSetor().getEvento().getDataHora();

        int idadeCliente = Period.between(pedido.getCliente().getDataNascimento(), agora.toLocalDate()).getYears();
        double idadeContaHoras = Math.max(0, horasEntre(pedido.getCliente().getUsuario().getDataCriacao(), agora));
        int quantidade = pedido.getIngressos().size();
        double horasAteEvento = horasEntre(agora, dataEvento);
        int horaCompra = agora.getHour();

        long pedidos24h = pedidoRepository.countByClienteIdAndDataCriacaoAfterAndIdNot(
                clienteId, agora.minusHours(24), pedidoId);
        long recusadosOuExpirados = pedidoRepository.countByClienteIdAndStatusIn(
                clienteId, List.of(StatusPedido.RECUSADO, StatusPedido.EXPIRADO));

        return new DadosRisco(
                idadeCliente,
                idadeContaHoras,
                primeiraCompra ? 1 : 0,
                quantidade,
                valor,
                razaoValor,
                pedidos24h,
                recusadosOuExpirados,
                horasAteEvento,
                horaCompra
        );
    }

    private static double horasEntre(LocalDateTime inicio, LocalDateTime fim) {
        return Duration.between(inicio, fim).toMinutes() / 60.0;
    }

    private static double mediana(List<Double> valores) {
        List<Double> ordenados = valores.stream().sorted().toList();
        int meio = ordenados.size() / 2;
        return ordenados.size() % 2 == 1
                ? ordenados.get(meio)
                : (ordenados.get(meio - 1) + ordenados.get(meio)) / 2;
    }
}
