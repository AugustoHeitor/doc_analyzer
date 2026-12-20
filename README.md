# doc_analyzer

API back-end em Node.js para **ingestão e busca semântica em documentos PDF**. O sistema extrai o texto de PDFs (com OCR quando a página não possui texto), divide o conteúdo em trechos, gera embeddings com um modelo local via Ollama e armazena os vetores no Qdrant. As consultas são feitas em linguagem natural e retornam os trechos mais semanticamente próximos. A mesma busca também é exposta como ferramenta de um servidor MCP (Model Context Protocol).

---

## Sobre o projeto

O projeto implementa o pipeline de recuperação (retrieval) de uma aplicação de consulta a documentos: receber um PDF, processá-lo, indexá-lo e permitir buscas por similaridade semântica. A geração de respostas por um modelo de linguagem **não** faz parte do escopo atual; a API devolve os trechos encontrados e o respectivo score de similaridade.

**Fluxo de ingestão (upload):**

```
PDF enviado → validação (tipo/tamanho) → extração de texto (pdfjs-dist; OCR com Tesseract
quando a página não tem texto) → normalização → divisão em chunks → embeddings (Ollama)
→ chunks gravados no MySQL → vetores gravados no Qdrant → documento marcado como COMPLETED
```

**Fluxo de busca:**

```
pergunta → embedding da pergunta → busca vetorial no Qdrant (filtro opcional por documento)
→ recuperação do texto dos chunks no MySQL → retorno dos trechos com score
```

---

## Funcionalidades implementadas

- **Upload de PDF** com validação de MIME type e extensão, limite de 10 MB por arquivo, um arquivo por requisição (campo `document`) e nome de arquivo gerado com UUID.
- **Extração de texto** de PDFs com `pdfjs-dist`, com **fallback para OCR** (Tesseract, idioma `por`) em páginas sem texto extraível, renderizando a página em imagem antes do reconhecimento.
- **Normalização do texto** extraído: normalização Unicode (NFC), remoção de caracteres de controle, junção de palavras hifenizadas na quebra de linha e limpeza de espaços e quebras excessivas.
- **Divisão em chunks** com `RecursiveCharacterTextSplitter` (1000 caracteres, sobreposição de 150).
- **Geração de embeddings em lote** com o modelo configurável por variável de ambiente (padrão: `bge-m3`), via Ollama.
- **Persistência híbrida:** texto e metadados dos documentos e chunks no MySQL; vetores e payload de referência no Qdrant.
- **Controle de status do processamento** do documento (`PROCESSING`, `COMPLETED`, `FAILED`), com registro da mensagem de erro em caso de falha.
- **Busca semântica** por pergunta em linguagem natural, com limite de resultados (padrão 5) e filtro opcional por `documentId`.
- **Autenticação por token Bearer:** tokens de API gerados aleatoriamente, armazenados apenas como hash SHA-256 e verificados contra a flag `is_active`.
- **Criação de tokens de API** por endpoint (o token em texto puro é retornado apenas no momento da criação).
- **Rate limiting** de 5 requisições por minuto, por token (ou por IP quando não há token identificado).
- **Servidor MCP** (transporte stdio) com a ferramenta `search_documents`, que reutiliza o serviço de busca.

---

## Tecnologias utilizadas

| Área | Tecnologia |
|---|---|
| Runtime / linguagem | Node.js, JavaScript (ES Modules) |
| API HTTP | Express 5 |
| Upload | Multer |
| Rate limiting | express-rate-limit |
| Leitura de PDF | pdfjs-dist |
| OCR | tesseract.js, @napi-rs/canvas (renderização das páginas) |
| Divisão de texto | @langchain/textsplitters |
| Embeddings | Ollama (modelo padrão: `bge-m3`, vetores de 1024 dimensões) |
| Banco relacional | MySQL (mysql2) |
| Banco vetorial | Qdrant (@qdrant/js-client-rest) |
| Integração MCP | @modelcontextprotocol/server |
| Validação de schema (MCP) | Zod |
| Configuração | dotenv |
| Desenvolvimento | nodemon |

---

## Como executar

### Pré-requisitos

- Node.js [PREENCHER: versão utilizada]
- MySQL em execução, com o schema do projeto criado ([PREENCHER: caminho do script SQL ou instruções])
- Qdrant em execução, com a collection utilizada pelo projeto criada ([PREENCHER: nome da collection, métrica de distância e instruções; os vetores têm 1024 dimensões])
- Ollama em execução, com o modelo de embeddings disponível. O padrão do código é `bge-m3`:

```bash
ollama pull bge-m3
```

### Instalação

```bash
git clone [PREENCHER: URL do repositório]
cd doc_analyzer
npm install
```

### Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto. Variáveis identificadas no código:

| Variável | Descrição | Padrão |
|---|---|---|
| `PORT` | Porta da API | `3000` |
| `MODEL_EMBEDDING_NAME` | Modelo de embeddings no Ollama | `bge-m3` |

[PREENCHER: demais variáveis de conexão com MySQL e Qdrant, conforme definido em `src/config/databases/`. Use valores de exemplo, nunca credenciais reais.]

### Execução

```bash
# API em modo de desenvolvimento (nodemon)
npm run dev

# API
npm start

# Servidor MCP (stdio)
npm run mcp
```

Por padrão a API sobe em `http://localhost:3000`.

### Endpoints

A API registra os prefixos `/documents` e `/tokens`. Todas as rotas de documentos esperam o header `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| [PREENCHER] | [PREENCHER: rota de criação de token, sob `/tokens`] | Cria um token de API (body: `{ "name": "..." }`) |
| [PREENCHER] | [PREENCHER: rota de upload, sob `/documents`] | Envia um PDF (multipart, campo `document`) |
| [PREENCHER] | [PREENCHER: rota de busca, sob `/documents`] | Busca semântica (body: `{ "question", "documentId?", "limit?" }`) |

---

## Organização do código

Estrutura inferida dos imports dos arquivos analisados. [CONFIRMAR e ajustar com a árvore real do repositório]

```
src/
├── server.js                 # inicialização do servidor HTTP
├── app.js                    # configuração do Express e registro das rotas
├── routes/                   # documentRouter, tokenRouter
├── controllers/              # [CONFIRMAR] upload, search, createToken
├── middlewares/              # [CONFIRMAR] autenticação, rate limit, upload de PDF
├── services/
│   └── searchService.js      # busca semântica (Qdrant + MySQL)
├── repositories/             # acesso a dados: documentos, chunks, embeddings, tokens
├── utils/                    # pdf, normalizeText, chunk, embedding, token
├── config/databases/         # conexões MySQL e Qdrant
└── mcp/
    ├── server.js             # servidor MCP (stdio)
    └── tools/documentTools.js
storage/documents/            # PDFs enviados (criado automaticamente)
```

Separação adotada: rotas e controllers lidam com HTTP; `services` concentram a lógica de busca; `repositories` isolam o acesso a MySQL e Qdrant; `utils` reúne funções de processamento de texto e tokens.

---

## Decisões técnicas e conhecimentos aplicados

- **Pipeline de processamento de documentos:** extração, normalização, chunking e vetorização em etapas separadas, cada uma em seu módulo.
- **OCR como fallback:** o OCR só é acionado em páginas sem camada de texto, e o worker do Tesseract é criado sob demanda e encerrado no `finally`, junto com o `loadingTask` do pdfjs.
- **Separação entre vetor e conteúdo:** o Qdrant guarda o vetor e referências (`document_id`, `api_token_id`, `chunk_id`, `chunk_index`); o texto fica no MySQL e é recuperado por `JOIN` com a tabela de documentos após a busca vetorial.
- **Transação no MySQL:** a gravação dos chunks de um documento ocorre dentro de uma transação, com `rollback` em caso de erro.
- **Validação de dimensão dos embeddings** (1024) antes do `upsert` no Qdrant, com `wait: true` na gravação.
- **Rastreabilidade do processamento:** status do documento e mensagem de erro persistidos no banco.
- **Segurança dos tokens:** geração com `crypto.randomBytes`, armazenamento somente do hash SHA-256 e consulta com *prepared statements* (placeholders `?`).
- **Upload restrito:** validação de MIME type e extensão, limite de tamanho e nome gerado no servidor (o nome original não é usado no caminho do arquivo).
- **Rate limiting por identidade:** chave por token autenticado, com fallback para IP (usando `ipKeyGenerator` para IPv6).
- **Reuso da busca em dois canais:** a mesma função de busca atende a API REST e a ferramenta MCP, com schema de entrada validado por Zod.
- **Configuração por ambiente:** porta e modelo de embeddings via variáveis de ambiente.

