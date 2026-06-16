# Layout do Salão de Dança

Planta interativa de um salão de dança para marcar quem comprou cada mesa.
Funciona no celular (arrastar + zoom) e sincroniza as mesas entre vários
aparelhos através de uma função serverless da Netlify + Netlify Blobs.

## Como funciona

- **`index.html`** — toda a interface (mapa navegável, modal de compra, backup).
  Renderiza na hora a partir de um cache local (`localStorage`) e sincroniza
  com o servidor a cada ~8 s (pausa quando a aba fica em segundo plano).
- **`netlify/functions/mesas.js`** — API em `/api/mesas`:
  - `GET /api/mesas` → `{ version, mesas }` (leitura livre, sem PIN).
  - `POST /api/mesas` → grava/libera uma mesa ou restaura um backup.
    Exige o header `x-edit-pin` com o PIN.
- **Netlify Blobs** — guarda o estado (`{ version, mesas }`) sob uma única chave.

## PIN de edição

Ver o salão é livre; para **marcar/liberar** mesas é preciso o PIN.

- Padrão: **`0123`** (definido em `netlify/functions/mesas.js`).
- Para trocar sem mexer no código, crie a variável de ambiente
  `EDIT_PIN` em **Site settings → Environment variables** na Netlify.

## Publicar na Netlify

1. Suba este repositório para o GitHub
   (`git@github.com:f-neves/layout-salao.git`).
2. Na Netlify: **Add new site → Import an existing project** → escolha o
   repositório. O `netlify.toml` já configura tudo (build não é necessário).
3. (Opcional) Defina a variável `EDIT_PIN` para usar um PIN próprio.
4. Pronto: o site fica numa URL `*.netlify.app` e o Blobs é ativado
   automaticamente.

## Rodar localmente

Abrir o `index.html` direto no navegador funciona para **ver** o layout, mas a
API só existe rodando a Netlify localmente:

```bash
npm install
npx netlify dev
```

Isso sobe o site + a função em `http://localhost:8888`.

## Backup manual

Os botões **Exportar/Importar backup** geram e restauram um arquivo `.json`.
Ao importar, o conteúdo também é enviado ao servidor (exige o PIN).
