# Gerador de Pedidos Comerciais (Monorepo) 🛒

Este projeto é um sistema full-stack para gestão de catálogos e geração de pedidos via WhatsApp. Ele foi estruturado seguindo boas práticas de separação de responsabilidades e utilizando ferramentas modernas de alta performance.

---

## Estrutura do Projeto

O projeto utiliza uma arquitetura de **Monorepo**, dividida da seguinte forma:

* **`/backend`**: API construída com **FastAPI** e **SQLModel** (PostgreSQL). Gerenciado pelo **UV** (Rust-based Python tool).
* **`/frontend`**: Interface SPA (Single Page Application) construída com **React** e **Vite**, estilizada com CSS moderno.

---

## Pré-requisitos e Instalação

### 1. Banco de Dados (PostgreSQL)
Antes de rodar o código, você deve preparar o ambiente do banco de dados:
1. Abra o **pgAdmin** ou seu terminal do Postgres.
2. Crie um banco de dados chamado `gerador_pedidos`.
3. Certifique-se de que o Postgres está rodando na porta `5432`.
4. No arquivo `backend/main.py`, valide a string de conexão:
   ```python
   DATABASE_URL = "postgresql://seu_usuario:sua_senha@localhost:5432/gerador_pedidos"
   ```

### 2. Configuração do Backend
O backend utiliza o gerenciador de pacotes **UV** para garantir velocidade e isolamento.
1. Navegue até a pasta: `cd backend`
2. Instale as dependências: `uv sync`
3. **Importante:** Verifique se a pasta `uploads/` existe na raiz do backend para evitar erros no upload de imagens.
4. No arquivo `main.py`, localize a variável `telefone_vendedor` e insira seu número no formato internacional:
   ```python
   telefone_vendedor = "5588999999999"
   ```

### 3. Configuração do Frontend
1. Navegue até a pasta: `cd frontend`
2. Instale os pacotes do Node: `npm install`

---

## Como Executar

### Rodando o Backend
Dentro da pasta `/backend`, execute:
```bash
uv run uvicorn main:app --reload
```
*A documentação automática da API ficará disponível em `http://localhost:8000/docs`.*

### Rodando o Frontend
Dentro da pasta `/frontend`, execute:
```bash
npm run dev
```
*O sistema estará acessível em `http://localhost:5173`.*

---

## Funcionalidades Detalhadas

1. **Persistência de Dados:** Todos os produtos e pedidos são salvos em tabelas relacionais no PostgreSQL.
2. **Upload de Imagens:** Suporte para imagens de produtos salvas localmente no servidor.
3. **Lógica de Carrinho:**
   * Soma automática de subtotais.
   * Suporte a produtos por **Unidade** ou **Quilograma (0.1kg)**.
4. **Fechamento de Pedido:**
   * O backend processa os itens e gera um resumo formatado.
   * Retorna um link dinâmico via `urllib.parse` para o WhatsApp.
   * Abre automaticamente a aba do WhatsApp Web/Desktop com a mensagem pronta.

---

## Possíveis melhorias:

* **Frontend Mobile:** Desenvolvimento de um aplicativo nativo para Android/iOS para facilitar o uso por vendedores em campo.
* **Autenticação e JWT:** Implementação de login seguro para múltiplos vendedores usarem o sistema simultaneamente.

## Autor
**Paulo G. Sampaio**
