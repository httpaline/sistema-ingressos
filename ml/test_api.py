"""Testes rápidos da API do antifraude. Rodar dentro de ml/:
    .\\.venv\\Scripts\\python.exe -m pytest test_api.py
"""

from fastapi.testclient import TestClient

from api import app

cliente = TestClient(app)

PEDIDO_NORMAL = {
    "idade_cliente": 34, "idade_conta_horas": 24 * 300, "primeira_compra": 0, "quantidade": 2,
    "valor_total": 180.0, "razao_valor": 1.0, "pedidos_24h": 0, "recusados_ou_expirados_antes": 0,
    "horas_ate_evento": 24 * 20, "hora_compra": 15,
}

# Cambista: conta nova, compra o máximo várias vezes no mesmo dia
PEDIDO_CAMBISTA = {
    "idade_cliente": 22, "idade_conta_horas": 0.2, "primeira_compra": 1, "quantidade": 4,
    "valor_total": 720.0, "razao_valor": 1.0, "pedidos_24h": 6, "recusados_ou_expirados_antes": 2,
    "horas_ate_evento": 24 * 3, "hora_compra": 10,
}


def avaliar(pedido):
    resposta = cliente.post("/avaliar", json=pedido)
    assert resposta.status_code == 200
    return resposta.json()


def test_saude_mostra_o_limiar():
    resposta = cliente.get("/saude")
    assert resposta.status_code == 200
    assert 0 < resposta.json()["limiar"] < 1


def test_pedido_normal_tem_baixo_risco():
    resultado = avaliar(PEDIDO_NORMAL)
    assert 0 <= resultado["probabilidade"] <= 1
    assert resultado["altoRisco"] is False


def test_cambista_tem_alto_risco():
    resultado = avaliar(PEDIDO_CAMBISTA)
    assert resultado["altoRisco"] is True
    assert resultado["probabilidade"] > avaliar(PEDIDO_NORMAL)["probabilidade"]


def test_recusa_dados_invalidos():
    invalido = dict(PEDIDO_NORMAL, quantidade=9)
    assert cliente.post("/avaliar", json=invalido).status_code == 422
