package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.ResultadoRisco;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.enums.OrigemRisco;
import org.springframework.stereotype.Service;

@Service
public class AntifraudeService {

    // Provisório: sempre baixo risco. Depois vai chamar a API Python (ml/api.py).
    public ResultadoRisco avaliar(Pedido pedido) {
        return new ResultadoRisco(0, OrigemRisco.REGRAS, false);
    }
}
