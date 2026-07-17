# Track Topic

App que cadastra números de WhatsApp e envia, a cada 12h, um boletim com
notícias de veículos verificados (G1, Folha, UOL, Agência Brasil, CNN Brasil),
filtradas por palavras-chave definidas no código.

- **Backend:** Node.js + Express + SQL Server (mssql) + Twilio (WhatsApp) + node-cron
- **Frontend:** HTML/CSS/JS puro (sem build, abre direto no navegador)
- **Banco:** SQL Server (testado com Azure SQL Database, funciona com qualquer instância)

```
Track Topic/
├── backend/
│   ├── src/
│   │   ├── config/     -> conexão com o banco, palavras-chave, fontes RSS
│   │   ├── models/     -> queries SQL
│   │   ├── controllers/-> regras de negócio das rotas
│   │   ├── routes/     -> rotas da API
│   │   ├── services/   -> RSS, WhatsApp (Twilio), agendador (cron)
│   │   └── server.js   -> ponto de entrada
│   ├── sql/schema.sql  -> script de criação do banco
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js
```

---

## 1. Passo a passo no VS Code

### 1.1. Backend

```bash
cd tracktopic-backend
npm install
cp .env.example .env
```

Abra o `.env` e preencha:
- `DB_SERVER`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE` → dados do seu SQL Server
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` → veja a seção 3
- `FRONTEND_ORIGIN` → a URL onde o frontend vai ficar hospedado

Crie as tabelas no banco (duas opções):

```bash
# Opção A: automático (lê backend/sql/schema.sql e roda contra o banco do .env)
npm run init-db

# Opção B: manual — abra sql/schema.sql no SSMS/Azure Data Studio e execute
```

Rode localmente para testar antes de subir:

```bash
npm run dev
# servidor em http://localhost:3000/health
```

### 1.2. Frontend

Abra `frontend/index.html` com a extensão **Live Server** do VS Code, ou
qualquer servidor estático. Antes disso, edite `frontend/app.js` e troque:

```js
const API_BASE_URL = 'https://SEU-BACKEND-AQUI.exemplo.com';
```

pela URL real do backend (depois do deploy, seção 2).

---

## 2. Deploy (para mostrar pra chefe — nada de localhost)

A ideia é: **banco** no Azure SQL (tem camada gratuita), **backend** no
Render (grátis, fácil, dá pra ligar no GitHub), **frontend** no Netlify
ou Vercel (grátis, um drag-and-drop já publica).

### 2.1. Banco — Azure SQL Database (free tier)
1. Crie uma conta em https://portal.azure.com
2. "Criar recurso" → **SQL Database** → escolha o tier gratuito (Free Offer / Serverless com 32GB grátis)
3. Configure um usuário admin (login/senha) e libere o firewall para "Allow Azure services" + seu IP
4. Pegue o **nome do servidor** (algo como `tracktopic-server.database.windows.net`) e use no `.env`
5. Rode `npm run init-db` (da sua máquina, ou depois de configurar o backend na nuvem)

### 2.2. Backend — Render.com
1. Suba a pasta `backend/` num repositório no GitHub
2. Em https://render.com → **New Web Service** → conecte o repositório
3. Configurações:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Adicione todas as variáveis do `.env` em **Environment**
4. Depois do deploy, você recebe uma URL tipo `https://tracktopic-api.onrender.com`
5. Teste em `https://tracktopic-api.onrender.com/health`

### 2.3. Frontend — Netlify
1. Edite `app.js` com a URL do passo anterior (`API_BASE_URL`)
2. Em https://app.netlify.com → arraste a pasta `frontend/` na área de deploy manual
   (ou conecte o repositório do GitHub apontando a pasta `frontend`)
3. Você recebe uma URL tipo `https://tracktopic.netlify.app` — essa é a que você
   manda pra sua chefe
4. Atualize `FRONTEND_ORIGIN` no `.env` do backend (no Render) com essa URL, e reinicie o serviço

---

## 3. Configurando o Twilio (WhatsApp)

1. Crie uma conta em https://www.twilio.com/try-twilio
2. No painel, ative o **WhatsApp Sandbox** (Messaging → Try it out → Send a WhatsApp message)
3. Copie `Account SID` e `Auth Token` para o `.env`
4. O número do sandbox (`whatsapp:+14155238886`) vai para `TWILIO_WHATSAPP_FROM`
5. Cada número que for receber mensagens (inclusive o seu, pra testar) precisa
   mandar a palavra-código (ex: `join alguma-coisa`) uma vez para o número do
   sandbox — é assim que a Twilio libera o envio em modo de teste
6. Para produção de verdade (sem essa etapa de "join"), é preciso solicitar
   um número WhatsApp Business aprovado dentro do próprio painel da Twilio

---

## 4. Como funciona o envio

- `backend/src/config/keywords.js` — lista de palavras-chave que **você, dev**, controla
- `backend/src/config/rssSources.js` — lista de veículos de notícia (RSS)
- A cada ciclo (padrão: 08h e 20h, configurável em `CRON_SCHEDULE` no `.env`),
  o `schedulerService.js`:
  1. Lê os RSS e filtra itens que batem com alguma palavra-chave
  2. Ignora notícias já enviadas antes (tabela `SentNews`)
  3. Envia a lista para todos os usuários ativos via WhatsApp
  4. Registra tudo em `SentNews` e `SendLog`

Quer testar sem esperar o horário? Chame manualmente:

```bash
curl -X POST https://SEU-BACKEND/api/users/trigger-now
```

---

## 5. Endpoints da API

| Método | Rota                         | Descrição                              |
|--------|------------------------------|-----------------------------------------|
| POST   | `/api/users/register`        | Cadastra/reativa um número              |
| GET    | `/api/users`                 | Lista todos os usuários cadastrados     |
| POST   | `/api/users/unsubscribe`     | Desativa um número (para de receber)    |
| POST   | `/api/users/trigger-now`     | Dispara um ciclo de envio manualmente   |
| GET    | `/health`                    | Verifica se o backend está no ar        |

---

## 6. Próximos passos sugeridos

- Trocar o Twilio Sandbox pelo WhatsApp Business API oficial antes de ir pra produção real
- Adicionar autenticação no endpoint `/api/users` (hoje está aberto)
- Adicionar uma tela de administração para editar palavras-chave sem redeploy
