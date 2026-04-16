# Gerador de Pedidos Comerciais via WhatsApp

Um sistema *full-stack* prático e de alta performance desenvolvido para digitalizar catálogos de produtos e agilizar o fechamento de pedidos comerciais, integrando diretamente com o WhatsApp do vendedor.

## 🎯 Arquitetura do Projeto

O repositório está estruturado no formato **Monorepo**, separando claramente as responsabilidades entre a interface de usuário e a API de processamento e persistência de dados.

### 💻 Frontend (`/frontend`)
Interface dinâmica e responsiva focada na experiência do cliente final.
* **React + Vite:** Para uma renderização rápida e um ambiente de desenvolvimento otimizado.
* **Gerenciamento de Estado:** Utiliza *Hooks* do React (`useState`, `useEffect`) para controle em tempo real do carrinho e variação de quantidades (pesagem em *kg* ou *unidades*).
* **Integração Assíncrona:** Consumo da API RESTful via `fetch`.

### ⚙️ Backend (`/backend`)
API robusta e tipada, responsável pela regra de negócios, processamento de pedidos e comunicação com o banco de dados.
* **Python 3.12+**
* **FastAPI:** Framework web assíncrono de altíssimo desempenho.
* **SQLModel:** ORM moderno que combina as validações do Pydantic com o poder do SQLAlchemy.
* **PostgreSQL:** Banco de dados relacional escolhido pela sua confiabilidade e integridade referencial.
* **UV:** Gerenciador de dependências e ambientes virtuais em Rust, garantindo resoluções de pacotes na velocidade da luz e total reprodutibilidade.

## 🗄️ Modelagem de Dados

O banco de dados relacional foi modelado para garantir o histórico de vendas, utilizando as seguintes entidades principais:
* **Produto:** Armazena catálogo, preços, unidade de medida (kg/unidade) e disponibilidade.
* **Pedido:** Registra os dados do cliente, data, status e valor total consolidado.
* **ItemPedido:** Tabela associativa que vincula o Produto ao Pedido, congelando o preço no momento da compra.

## 🚀 Funcionalidades

- [x] **Catálogo Dinâmico:** Listagem de produtos disponíveis filtrados em tempo real.
- [x] **Carrinho Inteligente:** Cálculo de subtotais e totais, suportando incrementos decimais para produtos pesáveis (ex: 0.1 kg).
- [x] **Geração de Pedidos:** Consolidação dos itens e fechamento do pedido no banco de dados.
- [x] **Integração WhatsApp:** Geração automática de uma URI codificada (`wa.me`) contendo o resumo formatado do pedido para envio instantâneo ao vendedor.
- [x] **Gestão de Arquivos:** Upload local de imagens para os produtos do catálogo.

---

## 🛠️ Como Executar o Projeto Localmente

### Pré-requisitos
* Node.js instalado.
* Python 3.12+ instalado.
* PostgreSQL rodando localmente (na porta `5432`).
* `uv` instalado globalmente (`pip install uv`).

### 1. Configurando o Banco de Dados
Certifique-se de ter um banco de dados PostgreSQL criado com o nome `gerador_pedidos`. Caso a senha ou usuário do seu Postgres seja diferente, altere a string de conexão no arquivo `backend/main.py`:
```python
DATABASE_URL = "postgresql://SEU_USUARIO:SUA_SENHA@localhost:5432/gerador_pedidos"
