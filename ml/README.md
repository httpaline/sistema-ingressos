# ml/ — Antifraude de pedidos

| Arquivo | O que é |
|---|---|
| `gerar_dados.py` | Gera `pedidos_antifraude.csv` com ~5 mil pedidos fictícios (cambista e cartão clonado) |
| `antifraude.ipynb` | Análise do golpe, Árvore × Random Forest, validação cruzada, limiar e `prever()` |
| `modelo_antifraude.joblib` | Modelo treinado + lista de colunas + limiar (gerado pelo notebook) |
| `api.py` | API (FastAPI) que usa o modelo |
| `requirements.txt` | Bibliotecas Python |

## Como rodar

```powershell
cd ml
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m jupyter nbconvert --to notebook --execute --inplace antifraude.ipynb
```

Ou abra o notebook no VS Code / Jupyter com o Python da `.venv`. O notebook gera o CSV e o `.joblib` de novo, sempre com o mesmo resultado (semente fixa).

## API do antifraude

```powershell
cd ml
.\.venv\Scripts\python.exe -m uvicorn api:app --port 8000
```

- `GET /saude`: confere se está no ar.
- `POST /avaliar`: recebe as colunas do pedido e devolve `{probabilidade, altoRisco}`.
- Documentação: http://localhost:8000/docs

O `AntifraudeService` do Java chama essa API no pagamento. Se ela estiver fora do ar, o Java usa as regras por pontos.
