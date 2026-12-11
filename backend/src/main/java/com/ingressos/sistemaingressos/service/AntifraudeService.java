package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.DadosRisco;
import com.ingressos.sistemaingressos.dto.RespostaModelo;
import com.ingressos.sistemaingressos.dto.ResultadoRisco;
import com.ingressos.sistemaingressos.dto.SinalRisco;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.SinaisRisco;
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
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Slf4j
@Service
@RequiredArgsConstructor
public class AntifraudeService {

    private static final int ALTO_RISCO_REGRAS = 50;

    // Regras por pontos (usadas quando a API Python está fora do ar)
    private static final int PONTOS_CONTA_NOVA = 30;
    private static final int PONTOS_QUANTIDADE_MAXIMA = 20;
    private static final int PONTOS_MUITOS_PEDIDOS = 25;
    private static final int PONTOS_RECUSADOS_ANTES = 15;
    private static final int PONTOS_PERTO_DO_EVENTO = 10;

    // Limites só para destacar sinais na tela de análise
    private static final double RAZAO_VALOR_ALTA = 3.0;
    private static final int MADRUGADA_ATE = 5;

    private final PedidoRepository pedidoRepository;
    private final ModeloAntifraudeClient modeloClient;

    // Tenta o modelo de ML; se a API Python estiver fora do ar, usa as regras por pontos.
    public ResultadoRisco avaliar(Pedido pedido) {
        DadosRisco dados = montarDados(pedido, LocalDateTime.now());
        try {
            RespostaModelo resposta = Objects.requireNonNull(modeloClient.avaliar(dados));
            int score = (int) Math.round(resposta.probabilidade() * 100);
            return new ResultadoRisco(score, OrigemRisco.MODELO, resposta.altoRisco(), dados);
        } catch (RuntimeException e) {
            log.warn("API do antifraude indisponível, usando regras: {}", e.getMessage());
            return avaliarPorRegras(dados);
        }
    }

    ResultadoRisco avaliarPorRegras(DadosRisco dados) {
        int pontos = 0;
        if (contaNova(dados.idadeContaHoras())) pontos += PONTOS_CONTA_NOVA;
        if (quantidadeMaxima(dados.quantidade())) pontos += PONTOS_QUANTIDADE_MAXIMA;
        if (muitosPedidos(dados.pedidos24h())) pontos += PONTOS_MUITOS_PEDIDOS;
        if (dados.recusadosOuExpiradosAntes() > 0) pontos += PONTOS_RECUSADOS_ANTES;
        if (pertoDoEvento(dados.horasAteEvento())) pontos += PONTOS_PERTO_DO_EVENTO;
        return new ResultadoRisco(pontos, OrigemRisco.REGRAS, pontos >= ALTO_RISCO_REGRAS, dados);
    }

    private static boolean contaNova(double horas) { return horas < 1; }
    private static boolean quantidadeMaxima(int quantidade) { return quantidade == 4; }
    private static boolean muitosPedidos(long pedidos24h) { return pedidos24h > 3; }
    private static boolean pertoDoEvento(double horas) { return horas < 6; }

    // Transforma os dados salvos em frases para a admin. Os sinais de alerta vêm primeiro.
    // Pontos só aparecem quando a nota veio das regras (o modelo não dá pontos por item).
    public List<SinalRisco> explicar(SinaisRisco s, OrigemRisco origem) {
        boolean regras = origem == OrigemRisco.REGRAS;
        List<SinalRisco> sinais = new ArrayList<>();

        double horasConta = s.getIdadeContaHoras();
        if (contaNova(horasConta)) {
            int minutos = minutos(horasConta);
            String texto = minutos < 1 ? "Conta criada há menos de 1 minuto" : "Conta criada há " + minutos + " minutos";
            sinais.add(new SinalRisco(texto, true, regras ? PONTOS_CONTA_NOVA : null));
        } else if (horasConta < 24) {
            sinais.add(new SinalRisco("Conta criada há " + (int) horasConta + " hora(s)", true, null));
        } else {
            sinais.add(new SinalRisco("Conta criada há " + (int) (horasConta / 24) + " dia(s)", false, null));
        }

        int quantidade = s.getQuantidade();
        if (quantidadeMaxima(quantidade)) {
            sinais.add(new SinalRisco("Comprou o máximo permitido: 4 ingressos", true,
                    regras ? PONTOS_QUANTIDADE_MAXIMA : null));
        } else {
            sinais.add(new SinalRisco(quantidade + " ingresso(s) no pedido", false, null));
        }

        long pedidos24h = s.getPedidos24h();
        String textoPedidos = pedidos24h == 0 ? "Nenhum outro pedido nas últimas 24 horas"
                : pedidos24h + " outro(s) pedido(s) nas últimas 24 horas";
        sinais.add(new SinalRisco(textoPedidos, muitosPedidos(pedidos24h),
                regras && muitosPedidos(pedidos24h) ? PONTOS_MUITOS_PEDIDOS : null));

        long recusados = s.getRecusadosOuExpiradosAntes();
        if (recusados > 0) {
            sinais.add(new SinalRisco("Já teve " + recusados + " pedido(s) recusado(s) ou expirado(s)", true,
                    regras ? PONTOS_RECUSADOS_ANTES : null));
        } else {
            sinais.add(new SinalRisco("Nenhum pedido recusado ou expirado antes", false, null));
        }

        double horasEvento = s.getHorasAteEvento();
        if (pertoDoEvento(horasEvento)) {
            sinais.add(new SinalRisco("Compra feita a " + Math.max(0, (int) horasEvento) + " hora(s) do evento", true,
                    regras ? PONTOS_PERTO_DO_EVENTO : null));
        } else {
            sinais.add(new SinalRisco("Faltavam " + (int) (horasEvento / 24) + " dia(s) para o evento", false, null));
        }

        if (Boolean.TRUE.equals(s.getPrimeiraCompra())) {
            sinais.add(new SinalRisco("Primeira compra da conta: sem histórico para comparar o valor", false, null));
        } else if (s.getRazaoValor() >= RAZAO_VALOR_ALTA) {
            sinais.add(new SinalRisco(String.format("Valor %.1f vezes maior que o habitual da cliente", s.getRazaoValor()),
                    true, null));
        } else {
            sinais.add(new SinalRisco("Valor dentro do habitual da cliente", false, null));
        }

        int hora = s.getHoraCompra();
        boolean madrugada = hora <= MADRUGADA_ATE;
        sinais.add(new SinalRisco((madrugada ? "Compra de madrugada, às " : "Compra às ") + hora + "h", madrugada, null));

        sinais.sort(Comparator.comparing(SinalRisco::alerta).reversed());
        return sinais;
    }

    private static int minutos(double horas) {
        return (int) Math.round(horas * 60);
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
