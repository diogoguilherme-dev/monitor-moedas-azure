const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");
const axios = require("axios");

const ENDPOINT = process.env.COSMOS_ENDPOINT || "";
const KEY = process.env.COSMOS_KEY || "";
const client = new CosmosClient({ endpoint: ENDPOINT, key: KEY });

app.http("monitorarMoedas", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(
      `[Função Iniciada] PRocessando requisições para: "${request.url}"`,
    );

    if (request.method === "POST") {
      try {
        context.log("Buscando cotações atuas na API AwesomeAPI...");
        const urlAPI =
          "https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL,GBP-BRL,BTC-BRL";
        const resposta = await axios.get(urlAPI);
        const dados = resposta.data;

        const dataHora = new Date().toLocaleString("pt-BR", {
          timeZone: "America/Sao_Paulo",
        });

        const registroMoedas = {
          id: String(Date.now()),
          dataHora: dataHora,
          dados: {
            USD: parseFloat(dados.USDBRL.bid),
            EUR: parseFloat(dados.EURBRL.bid),
            GBP: parseFloat(dados.GBPBRL.bid),
            BTC: parseFloat(dados.BTCBRL.bid),
          },
        };

        const database = client.database("MonitorMoedasDB");
        const container = database.container("HistoricoCotacoes");
        await container.items.create(registroMoedas);

        context.log("Cotações salvas com sucesso no Cosmos DB!");

        return {
          status: 201,
          jsonBody: {
            mensagem: "Cotações coletadas e salvas com sucesso!",
            dados: registroMoedas,
          },
        };
      } catch (error) {
        context.log(`[Erro no POST]: ${error.message}`);
        return {
          status: 500,
          jsonBody: {
            erro: "Falha ao coletar ou salvar cotações.",
            detalhes: error.message,
          },
        };
      }
    }

    if (request.method === "GET") {
      try {
        context.log("Buscando histórico de cotações no Cosmos DB...");

        const database = client.database("MonitorMoedasDB");
        const container = database.container("HistoricoCotacoes");

        const querySpec = {
          query: "SELECT TOP 50 * FROM c ORDER BY c._ts DESC",
        };
        const { resources: historico } = await container.items
          .query(querySpec)
          .fetchAll();

        return {
          status: 200,
          json: historico,
        };
      } catch (error) {
        context.log(`[Erro no GET]: ${error.message}`);
        return {
          status: 500,
          jsonBody: {
            erro: "Falha ao buscar histórico do banco de dados.",
            detalhes: error.message,
          },
        };
      }
    }
  },
});
