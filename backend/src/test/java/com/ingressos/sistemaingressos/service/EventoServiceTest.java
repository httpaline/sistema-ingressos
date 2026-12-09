package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.EventoDetalheResponse;
import com.ingressos.sistemaingressos.dto.EventoRequest;
import com.ingressos.sistemaingressos.dto.EventoResumoResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import com.ingressos.sistemaingressos.repository.EventoRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EventoServiceTest {

    @Mock
    private EventoRepository eventoRepository;

    @InjectMocks
    private EventoService eventoService;

    @Test
    @DisplayName("Deve listar eventos calculando menorPreco, esgotado e vendasAbertas (RN03)")
    void deveListarDisponiveisComCalculosCorretos() {
        Evento aberto = criarEvento(1L, "Show Aurora", LocalDateTime.now().plusDays(5), StatusEvento.ATIVO);
        aberto.setSetores(List.of(
                criarSetor(1L, aberto, "Pista", 100, 50, new BigDecimal("150.00")),
                criarSetor(2L, aberto, "VIP", 20, 0, new BigDecimal("400.00"))
        ));

        // Falta 1h30 -> vendasAbertas deve ser false (RN03) e todos setores zerados -> esgotado = true
        Evento fechando = criarEvento(2L, "Stand-up", LocalDateTime.now().plusMinutes(90), StatusEvento.ATIVO);
        fechando.setSetores(List.of(
                criarSetor(3L, fechando, "Salão", 50, 0, new BigDecimal("60.00"))
        ));

        when(eventoRepository.findByStatusAndDataHoraAfterOrderByDataHoraAsc(eq(StatusEvento.ATIVO), any(LocalDateTime.class)))
                .thenReturn(List.of(aberto, fechando));

        List<EventoResumoResponse> resultado = eventoService.listarDisponiveis();

        assertEquals(2, resultado.size());

        EventoResumoResponse primeiro = resultado.get(0);
        assertEquals(new BigDecimal("150.00"), primeiro.menorPreco());
        assertFalse(primeiro.esgotado());
        assertTrue(primeiro.vendasAbertas());

        EventoResumoResponse segundo = resultado.get(1);
        assertEquals(new BigDecimal("60.00"), segundo.menorPreco());
        assertTrue(segundo.esgotado());
        assertFalse(segundo.vendasAbertas());
    }

    @Test
    @DisplayName("Deve esconder eventos acima da idade da cliente, considerando a data do evento (RN13)")
    void deveFiltrarEventosPelaIdade() {
        Evento adulto = criarEvento(1L, "Festa +18", LocalDateTime.now().plusDays(5), StatusEvento.ATIVO);
        Evento livre = criarEvento(2L, "Teatro infantil", LocalDateTime.now().plusDays(6), StatusEvento.ATIVO);
        livre.setClassificacaoEtaria(ClassificacaoEtaria.LIVRE);
        when(eventoRepository.findByStatusAndDataHoraAfterOrderByDataHoraAsc(eq(StatusEvento.ATIVO), any(LocalDateTime.class)))
                .thenReturn(List.of(adulto, livre));

        LocalDate trezeAnos = LocalDate.now().minusYears(13);
        List<EventoResumoResponse> paraAdolescente = eventoService.listarDisponiveis(trezeAnos);
        assertEquals(1, paraAdolescente.size());
        assertEquals("Teatro infantil", paraAdolescente.get(0).nome());

        LocalDate trintaAnos = LocalDate.now().minusYears(30);
        assertEquals(2, eventoService.listarDisponiveis(trintaAnos).size());

        // Sem data de nascimento (visitante), mostra tudo
        assertEquals(2, eventoService.listarDisponiveis(null).size());
    }

    @Test
    @DisplayName("Deve retornar detalhe do evento quando ID existir")
    void deveBuscarPorIdComSucesso() {
        Evento evento = criarEvento(1L, "Festival Indie", LocalDateTime.now().plusDays(10), StatusEvento.ATIVO);
        when(eventoRepository.findById(1L)).thenReturn(Optional.of(evento));

        EventoDetalheResponse response = eventoService.buscarPorId(1L);

        assertEquals(1L, response.id());
        assertEquals("Festival Indie", response.nome());
        assertEquals(18, response.idadeMinima());
        assertTrue(response.vendasAbertas());
    }

    @Test
    @DisplayName("Deve lançar 404 ao buscar evento inexistente")
    void deveLancar404QuandoEventoNaoExistir() {
        when(eventoRepository.findById(99L)).thenReturn(Optional.empty());

        NegocioException ex = assertThrows(NegocioException.class, () -> eventoService.buscarPorId(99L));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    @DisplayName("Deve criar evento com status ATIVO")
    void deveCriarEventoComStatusAtivo() {
        EventoRequest request = new EventoRequest(
                "Peça Auto da Lua",
                "Espetáculo teatral",
                LocalDateTime.now().plusDays(12),
                "Teatro Santa Isabel",
                ClassificacaoEtaria.LIVRE
        );

        when(eventoRepository.save(any(Evento.class))).thenAnswer(inv -> {
            Evento salvo = inv.getArgument(0);
            salvo.setId(10L);
            return salvo;
        });

        EventoDetalheResponse response = eventoService.criar(request);

        assertEquals(10L, response.id());
        assertEquals(StatusEvento.ATIVO, response.status());
        assertEquals(0, response.idadeMinima());
    }

    @Test
    @DisplayName("Deve cancelar evento ativo com sucesso")
    void deveCancelarEventoAtivo() {
        Evento evento = criarEvento(1L, "Show", LocalDateTime.now().plusDays(5), StatusEvento.ATIVO);
        when(eventoRepository.findById(1L)).thenReturn(Optional.of(evento));
        when(eventoRepository.save(any(Evento.class))).thenAnswer(inv -> inv.getArgument(0));

        EventoDetalheResponse response = eventoService.cancelar(1L);

        assertEquals(StatusEvento.CANCELADO, response.status());
        assertFalse(response.vendasAbertas());
    }

    @Test
    @DisplayName("Deve lançar 422 ao tentar cancelar evento já cancelado")
    void deveLancar422AoCancelarEventoJaCancelado() {
        Evento evento = criarEvento(1L, "Show", LocalDateTime.now().plusDays(5), StatusEvento.CANCELADO);
        when(eventoRepository.findById(1L)).thenReturn(Optional.of(evento));

        NegocioException ex = assertThrows(NegocioException.class, () -> eventoService.cancelar(1L));

        assertEquals(HttpStatus.UNPROCESSABLE_ENTITY, ex.getStatus());
        verify(eventoRepository, never()).save(any());
    }

    private Evento criarEvento(Long id, String nome, LocalDateTime dataHora, StatusEvento status) {
        Evento e = new Evento();
        e.setId(id);
        e.setNome(nome);
        e.setDescricao("Descrição");
        e.setDataHora(dataHora);
        e.setLocal("Arena");
        e.setClassificacaoEtaria(ClassificacaoEtaria.DEZOITO);
        e.setStatus(status);
        return e;
    }

    private Setor criarSetor(Long id, Evento evento, String nome, int cap, int disp, BigDecimal preco) {
        Setor s = new Setor();
        s.setId(id);
        s.setEvento(evento);
        s.setNome(nome);
        s.setCapacidade(cap);
        s.setDisponivel(disp);
        s.setPreco(preco);
        return s;
    }
}