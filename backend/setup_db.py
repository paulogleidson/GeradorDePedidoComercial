from sqlmodel import Field, SQLModel, create_engine
from datetime import datetime

# URL de conexão com o banco de dados PostgreSQL
DATABASE_URL = "postgresql://postgres:1234@localhost:5432/ecommerce_aratuba"

# Inicialização do Engine com log de comandos ativado
engine = create_engine(DATABASE_URL, echo=True)

# --- DEFINIÇÃO DO SCHEMA (DDL) ---

class Produto(SQLModel, table=True):
    __tablename__ = "produtos"
    id: int | None = Field(default=None, primary_key=True)
    nome: str
    descricao: str | None = None
    preco: float
    unidade_medida: str 
    disponivel: bool = True

class Pedido(SQLModel, table=True):
    __tablename__ = "pedidos"
    id: int | None = Field(default=None, primary_key=True)
    cliente_nome: str
    cliente_telefone: str
    valor_total: float = 0.0
    status: str = Field(default="pendente") 
    data_criacao: datetime = Field(default_factory=datetime.utcnow)

class ItemPedido(SQLModel, table=True):
    """Tabela associativa. Quantidade em float para permitir vendas fracionadas (peso)."""
    __tablename__ = "itens_pedido"
    id: int | None = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedidos.id")
    produto_id: int = Field(foreign_key="produtos.id")
    quantidade: float
    preco_unitario: float

def criar_tabelas():
    """Executa a sincronização do schema físico no banco de dados."""
    print("Sincronizando schema com o PostgreSQL...")
    SQLModel.metadata.create_all(engine)
    print("Schema sincronizado com sucesso!")

if __name__ == "__main__":
    criar_tabelas()