# Monitor de Moedas — Azure Functions API

API *serverless* desenvolvida em **Node.js** utilizando **Azure Functions (v4)** e **Azure Cosmos DB** para consulta, registro histórico e monitoramento de cotações de moedas em tempo real (`USD`, `EUR`, `GBP` e `BTC` em relação ao `BRL`).

> **Contexto do projeto:** Projeto desenvolvido para estudo prático de **Computação em Nuvem (Cloud Computing)**, explorando funções *serverless* orientadas a eventos HTTP e persistência de dados NoSQL na Microsoft Azure.

## ☁️ Arquitetura e Tecnologias

- **Computação Serverless:** Azure Functions (`@azure/functions` v4) com HTTP Trigger (`GET` e `POST`)
- **Banco de Dados NoSQL:** Azure Cosmos DB (`@azure/cosmos`) — banco `MonitorMoedasDB` e container `HistoricoCotacoes`
- **Integração Externa:** Consumo da AwesomeAPI (`https://economia.awesomeapi.com.br/`) via `Axios`
- **Runtime:** Node.js (CommonJS)

## 📁 Estrutura do Projeto

- `src/index.js` — Inicialização do runtime do Azure Functions (`enableHttpStream: true`)
- `src/functions/monitorarMoedas.js` — Função HTTP responsável por buscar as cotações na AwesomeAPI (`POST`), gravar o histórico com fuso horário `America/Sao_Paulo` no Cosmos DB e consultar os registros armazenados (`GET`)
- `host.json` — Configurações globais do host do Azure Functions e Application Insights
- `local.settings.json` — Variáveis de ambiente locais (ignorado pelo Git por segurança)

## ⚙️ Configuração Local

1. **Pré-requisitos:**
   - Node.js instalado
   - Azure Functions Core Tools (`https://learn.microsoft.com/pt-br/azure/azure-functions/functions-run-local`)
   - Uma instância do **Azure Cosmos DB** (ou emulador local)

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**
   Crie um arquivo `local.settings.json` na raiz do projeto (baseado no `local.settings.example.json`) com o endpoint e a chave do seu Cosmos DB:
   ```json
   {
     "IsEncrypted": false,
     "Values": {
       "AzureWebJobsStorage": "UseDevelopmentStorage=true",
       "FUNCTIONS_WORKER_RUNTIME": "node",
       "COSMOS_ENDPOINT": "https://seu-banco.documents.azure.com:443/",
       "COSMOS_KEY": "sua-chave-do-cosmos-db"
     },
     "Host": {
       "CORS": "*"
     }
   }
   ```

4. **Execute a função localmente:**
   ```bash
   func start
   ```

## 🔌 Endpoints

- **`POST /api/monitorarMoedas`** — Consulta as cotações atuais (`USD-BRL`, `EUR-BRL`, `GBP-BRL`, `BTC-BRL`) na AwesomeAPI, registra o snapshot com data/hora no Cosmos DB (`MonitorMoedasDB` / `HistoricoCotacoes`) e retorna status `201`.
- **`GET /api/monitorarMoedas`** — Retorna o histórico de cotações armazenadas no Cosmos DB.