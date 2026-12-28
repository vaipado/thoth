# Game Deal Tracker

Buscador e comparador de preços de jogos em tempo real. Mostra as melhores ofertas de dezenas de lojas, compara preços por jogo, destaca quando um jogo está no **menor preço histórico** e permite salvar **favoritos**. Os dados vêm da [API da CheapShark](https://apidocs.cheapshark.com/).

> ⚠️ Os preços são em **dólar (US$)** de lojas internacionais e não refletem preços regionais do Brasil.

## Funcionalidades

- Lista de ofertas com filtros por loja, preço máximo, "apenas AAA" e 7 formas de ordenação
- Busca por título
- Busca, filtros e página ficam na **URL** (dá para compartilhar o link e usar o botão voltar)
- Paginação com total de páginas
- Página do jogo com ofertas ordenadas do menor ao maior preço, melhor preço em destaque, menor preço histórico e link para a Steam
- **Favoritos** salvos no navegador (`localStorage`), com o melhor preço atual de cada um
- Visual de **ingresso/etiqueta**: canhoto amarelo destacável com picote e recortes (máscara CSS), tema **claro e escuro** (respeita o sistema e lembra a escolha), ingresso em destaque com inclinação 3D, brilho que segue o ponteiro e animações respeitando `prefers-reduced-motion`
- Estados de carregamento (skeleton), erro com "tentar novamente" e página 404
- Acessibilidade: rótulos, navegação por teclado, "pular para o conteúdo", `prefers-reduced-motion`

## Stack

| Camada   | Tecnologias |
|----------|-------------|
| Frontend | React 19, React Router 7, Vite, Axios |
| Backend  | Node.js (≥ 20), Express 5, Axios, Helmet, express-rate-limit |

O backend funciona como **proxy com cache** da CheapShark: valida os parâmetros, guarda respostas em memória (ofertas e jogos por 5 min, lojas por 24 h), limita requisições por IP e traduz falhas da API externa em erros HTTP claros (429, 502, 504).


## API do backend

| Rota | Descrição |
|------|-----------|
| `GET /api/health` | Verificação de saúde |
| `GET /api/deals` | Ofertas. Aceita `storeID`, `pageNumber`, `pageSize`, `sortBy`, `desc`, `lowerPrice`, `upperPrice`, `metacritic`, `steamRating`, `title`, `exact`, `AAA`, `steamworks`, `onSale`. O total de páginas vem no header `X-Total-Pages` |
| `GET /api/games?title=` | Busca jogos por título (também `steamAppID`) |
| `GET /api/games?ids=1,2,3` | Vários jogos de uma vez (máx. 25) |
| `GET /api/games/:id` | Detalhes de um jogo (`404` se não existir) |
| `GET /api/deals/redirect?dealID=` | Redireciona (302) direto para a página da oferta na loja. Resolve o redirect da CheapShark no servidor e guarda o resultado por 1 h; se não conseguir, usa o link de redirecionamento da CheapShark |
| `GET /api/stores` | Lojas |

Parâmetros desconhecidos são ignorados e valores inválidos retornam `400`.

## Estrutura

```
backend/
  src/  app.js · server.js · config.js
        controllers/ routes/ services/ middleware/ utils/
frontend/
  src/  pages/ components/ hooks/ services/ utils/
        styles/  (tokens · base · controls · layout · tickets · details · states)
```

## Como rodar localmente

Pré-requisito: **Node.js ≥ 22**.

1. **Backend:** entre em `backend/`, instale as dependências com `npm install`, copie `.env.example` para `.env` (preenchendo um contato em `USER_AGENT`) e rode `npm run dev` (porta `5000`).
2. **Frontend:** em outro terminal, entre em `frontend/`, rode `npm install` e depois `npm run dev` (porta `5173`). Em desenvolvimento, o Vite faz proxy de `/api` para `http://localhost:5000`.

Para deploy em produção, configure `VITE_API_URL` (veja `frontend/.env.example`) e preencha `CORS_ORIGINS` no backend com o domínio do frontend.