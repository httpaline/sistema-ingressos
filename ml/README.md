# ml/ — Antifraude de pedidos

| Arquivo | O que é |
|---|---|
| `gerar_dados.py` | Gera `pedidos_antifraude.csv` com ~5 mil pedidos fictícios (cambista e cartão clonado) |
| `antifraude.ipynb` | Análise do golpe, Árvore × Random Forest, validação cruzada, limiar e `prever()` |
| `modelo_antifraude.joblib` | Modelo treinado + lista de colunas + limiar (gerado pelo notebook) |
| `requirements.txt` | Bibliotecas Python |

## Como rodar

```powershell
cd ml
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m jupyter nbconvert --to notebook --execute --inplace antifraude.ipynb
```

Ou abra o notebook no VS Code / Jupyter com o Python da `.venv`. O notebook gera o CSV e o `.joblib` de novo, sempre com o mesmo resultado (semente fixa).

## Próximo passo

`api.py` (FastAPI) carrega `modelo_antifraude.joblib` e responde `POST /avaliar` com `{probabilidade, altoRisco}`; o `AntifraudeService` do Java chama esse endpoint no pagamento.
