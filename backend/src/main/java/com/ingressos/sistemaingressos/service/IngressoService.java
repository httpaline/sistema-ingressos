package com.ingressos.sistemaingressos.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.ingressos.sistemaingressos.dto.IngressoResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.IngressoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class IngressoService {

    private final IngressoRepository ingressoRepository;
    private final UsuarioLogadoService usuarioLogadoService;

    @Transactional(readOnly = true)
    public List<IngressoResponse> doCliente(Long clienteId) {
        return ingressoRepository.findDoClienteComStatus(clienteId, StatusPedido.PAGO)
                .stream().map(this::paraResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<IngressoResponse> meus() {
        return doCliente(usuarioLogadoService.clienteAtual().getId());
    }

    @Transactional(readOnly = true)
    public byte[] gerarQrCode(String codigoTexto) {
        UUID codigo;
        try {
            codigo = UUID.fromString(codigoTexto);
        } catch (IllegalArgumentException e) {
            throw new NegocioException("Ingresso não encontrado", HttpStatus.NOT_FOUND);
        }

        Ingresso ing = ingressoRepository.findByCodigo(codigo)
                .orElseThrow(() -> new NegocioException("Ingresso não encontrado", HttpStatus.NOT_FOUND));

        Long clienteId = usuarioLogadoService.clienteAtual().getId();
        if (!ing.getPedido().getCliente().getId().equals(clienteId)) {
            throw new NegocioException("Sem permissão", HttpStatus.FORBIDDEN);
        }

        try {
            BitMatrix matriz = new QRCodeWriter()
                    .encode(ing.getCodigo().toString(), BarcodeFormat.QR_CODE, 300, 300);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matriz, "PNG", out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("Erro ao gerar QR code", e);
        }
    }

    private IngressoResponse paraResponse(Ingresso i) {
        Evento ev = i.getSetor().getEvento();
        String aviso = ev.getClassificacaoEtaria() == ClassificacaoEtaria.LIVRE
                ? null : "Documento obrigatório na entrada";
        return new IngressoResponse(
                i.getCodigo(),
                new IngressoResponse.EventoInfo(ev.getId(), ev.getNome(), ev.getDataHora(),
                        ev.getLocal(), ev.getClassificacaoEtaria()),
                i.getSetor().getNome(), i.getValorPago(),
                i.getDataUso() != null, i.getDataUso(), aviso,
                "/ingressos/" + i.getCodigo() + "/qrcode");
    }
}
