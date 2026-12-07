"""
API do antifraude. Rodar dentro de ml/:
    .\\.venv\\Scripts\\python.exe -m uvicorn api:app --port 8000
"""

import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field

pacote = joblib.load("modelo_antifraude.joblib")
app = FastAPI(title="Antifraude de ingressos")


class Pedido(BaseModel):
    idade_cliente: int = Field(ge=0)
    idade_conta_horas: float = Field(ge=0)
    primeira_compra: int = Field(ge=0, le=1)
    quantidade: int = Field(ge=1, le=4)
    valor_total: float = Field(ge=0)
    razao_valor: float = Field(ge=0)
    pedidos_24h: int = Field(ge=0)
    recusados_ou_expirados_antes: int = Field(ge=0)
    horas_ate_evento: float
    hora_compra: int = Field(ge=0, le=23)


class Resultado(BaseModel):
    probabilidade: float
    altoRisco: bool


@app.get("/saude")
def saude():
    return {"status": "ok", "limiar": pacote["limiar"]}


@app.post("/avaliar", response_model=Resultado)
def avaliar(pedido: Pedido):
    linha = pd.DataFrame([pedido.model_dump()])[pacote["colunas"]]
    probabilidade = float(pacote["modelo"].predict_proba(linha)[0, 1])
    return Resultado(probabilidade=round(probabilidade, 4), altoRisco=probabilidade >= pacote["limiar"])
