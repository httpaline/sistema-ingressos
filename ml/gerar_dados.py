"""
Gera pedidos fictícios de ingresso para treinar o antifraude.
Dois golpes: cambista e cartão clonado. Cria o arquivo pedidos_antifraude.csv.
"""

import numpy as np
import pandas as pd

SEMENTE = 42
TOTAL_PEDIDOS = 5000
TAXA_FRAUDE = 0.06

PRECOS_SETORES = [35.0, 45.0, 60.0, 89.9, 120.0, 180.0, 250.0]
PESOS_HONESTA = [0.18, 0.20, 0.18, 0.20, 0.12, 0.08, 0.04]
PESOS_CAMBISTA = [0.03, 0.05, 0.07, 0.15, 0.20, 0.25, 0.25]

rng = np.random.default_rng(SEMENTE)


def talvez(probabilidade):
    return rng.random() < probabilidade


def idade_conta_honesta():
    if talvez(0.08):
        return rng.uniform(0.1, 24)
    if talvez(0.10):
        return rng.uniform(24, 24 * 7)
    return float(np.clip(rng.lognormal(np.log(24 * 120), 1.2), 1.0, 24 * 1500))


def hora_compra_honesta():
    return int(np.clip(round(rng.normal(19, 3.5)), 7, 23)) if not talvez(0.04) else int(rng.integers(0, 7))


def horas_ate_evento_honesta():
    if talvez(0.06):
        return rng.uniform(0.5, 6)
    return float(np.clip(rng.exponential(24 * 15), 6, 24 * 120))


def pedido_honesto():
    idade_conta = idade_conta_honesta()
    anteriores = rng.poisson(min(idade_conta / (24 * 40), 8))
    quantidade = int(rng.choice([1, 2, 3, 4], p=[0.33, 0.42, 0.12, 0.13]))
    preco = float(rng.choice(PRECOS_SETORES, p=PESOS_HONESTA))
    return {
        "idade_cliente": int(np.clip(rng.normal(31, 10), 16, 75)),
        "idade_conta_horas": idade_conta,
        "pedidos_pagos_antes": anteriores,
        "quantidade": quantidade,
        "preco_unitario": preco,
        "razao_valor": float(rng.lognormal(0, 0.35)) if anteriores > 0 else 1.0,
        "pedidos_24h": int(rng.integers(2, 6)) if talvez(0.03) else int(rng.poisson(0.2)),
        "recusados_ou_expirados_antes": int(rng.poisson(0.15)),
        "horas_ate_evento": horas_ate_evento_honesta(),
        "hora_compra": hora_compra_honesta(),
        "tipo_fraude": "nenhuma",
    }


def pedido_cambista():
    p = pedido_honesto()
    if talvez(0.80):
        p["idade_conta_horas"] = float(rng.uniform(0.05, 3))
        p["pedidos_pagos_antes"] = 0
        p["razao_valor"] = 1.0
    if talvez(0.85):
        p["quantidade"] = 4
    if talvez(0.80):
        p["pedidos_24h"] = int(rng.poisson(3)) + 1
    if talvez(0.60):
        p["preco_unitario"] = float(rng.choice(PRECOS_SETORES, p=PESOS_CAMBISTA))
    p["tipo_fraude"] = "cambista"
    return p


def pedido_cartao_clonado():
    p = pedido_honesto()
    # Metade conta nova, metade conta antiga invadida.
    if talvez(0.5):
        p["idade_conta_horas"] = float(rng.uniform(0.05, 6))
        p["pedidos_pagos_antes"] = 0
        p["razao_valor"] = 1.0
    elif p["pedidos_pagos_antes"] > 0 and talvez(0.80):
        p["razao_valor"] = float(rng.uniform(2.5, 8))
    if talvez(0.65):
        p["quantidade"] = int(rng.choice([3, 4]))
    if talvez(0.70):
        p["horas_ate_evento"] = float(rng.uniform(0.3, 12))
    if talvez(0.55):
        p["hora_compra"] = int(rng.integers(0, 6))
    if talvez(0.70):
        p["recusados_ou_expirados_antes"] = int(rng.poisson(2)) + 1
    p["tipo_fraude"] = "cartao_clonado"
    return p


def gerar():
    linhas = []
    for _ in range(TOTAL_PEDIDOS):
        if talvez(TAXA_FRAUDE):
            linhas.append(pedido_cambista() if talvez(0.6) else pedido_cartao_clonado())
        else:
            linhas.append(pedido_honesto())

    df = pd.DataFrame(linhas)
    df.insert(0, "id_pedido", range(1, len(df) + 1))
    df["valor_total"] = (df["quantidade"] * df["preco_unitario"]).round(2)
    df["primeira_compra"] = (df["pedidos_pagos_antes"] == 0).astype(int)
    df["idade_conta_horas"] = df["idade_conta_horas"].round(2)
    df["horas_ate_evento"] = df["horas_ate_evento"].round(2)
    df["razao_valor"] = df["razao_valor"].round(2)
    df["fraude"] = (df["tipo_fraude"] != "nenhuma").astype(int)

    # tipo_fraude é só para análise, não entra no modelo.
    colunas = [
        "id_pedido",
        "idade_cliente",
        "idade_conta_horas",
        "primeira_compra",
        "pedidos_pagos_antes",
        "quantidade",
        "preco_unitario",
        "valor_total",
        "razao_valor",
        "pedidos_24h",
        "recusados_ou_expirados_antes",
        "horas_ate_evento",
        "hora_compra",
        "tipo_fraude",
        "fraude",
    ]
    return df[colunas]


if __name__ == "__main__":
    dados = gerar()
    dados.to_csv("pedidos_antifraude.csv", index=False)
    print(f"{len(dados)} pedidos gerados, {dados['fraude'].sum()} fraudes "
          f"({dados['fraude'].mean():.1%}) -> pedidos_antifraude.csv")
