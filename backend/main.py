from fastapi import FastAPI, Depends, HTTPException, Header, File, UploadFile, Form
from fastapi.staticfiles import StaticFiles
from sqlmodel import Session, select, create_engine, SQLModel, Field
from datetime import datetime, timezone
from pydantic import BaseModel
import shutil
import os
from fastapi.middleware.cors import CORSMiddleware
import urllib.parse

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/gerador_pedidos"
engine = create_engine(DATABASE_URL)

def get_session():
    with Session(engine) as session:
        yield session

class Produto(SQLModel, table=True):
    __tablename__ = "produtos"
    id: int | None = Field(default=None, primary_key=True)
    nome: str
    descricao: str | None = None
    preco: float
    unidade_medida: str
    imagem_url: str | None = None
    disponivel: bool = Field(default=True)

class Pedido(SQLModel, table=True):
    __tablename__ = "pedidos"
    id: int | None = Field(default=None, primary_key=True)
    cliente_nome: str
    cliente_telefone: str
    valor_total: float = 0.0
    status: str = Field(default="pendente")
    data_criacao: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ItemPedido(SQLModel, table=True):
    __tablename__ = "itens_pedido"
    id: int | None = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedidos.id")
    produto_id: int = Field(foreign_key="produtos.id")
    quantidade: float 
    preco_unitario: float

class ItemCarrinho(BaseModel):
    produto_id: int
    quantidade: float

class NovoPedido(BaseModel):
    cliente_nome: str
    cliente_telefone: str
    cliente_endereco: str
    itens: list[ItemCarrinho]

class DadosLogin(BaseModel):
    usuario: str
    senha: str

app = FastAPI()
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/login/")
def login(dados: DadosLogin):
    if dados.usuario == "admin" and dados.senha == "aratuba2026":
        return {"token": "chave_mestra_secreta_123"}
    raise HTTPException(status_code=401)

def validar_token(authorization: str = Header(default=None)):
    if authorization != "Bearer chave_mestra_secreta_123":
        raise HTTPException(status_code=401)

@app.get("/produtos/")
def listar_produtos(session: Session = Depends(get_session)):
    return session.exec(select(Produto)).all()

@app.post("/produtos/")
async def criar_produto(
    nome: str = Form(...),
    preco: float = Form(...),
    unidade_medida: str = Form(...),
    arquivo: UploadFile = File(None),
    session: Session = Depends(get_session),
    token: None = Depends(validar_token)
):
    path = None
    if arquivo:
        path = f"{UPLOAD_DIR}/{datetime.now().timestamp()}_{arquivo.filename}"
        with open(path, "wb") as buffer:
            shutil.copyfileobj(arquivo.file, buffer)
    prod = Produto(nome=nome, preco=preco, unidade_medida=unidade_medida, imagem_url=path)
    session.add(prod)
    session.commit()
    session.refresh(prod)
    return prod

@app.put("/produtos/{produto_id}")
async def atualizar_produto(
    produto_id: int,
    nome: str = Form(...),
    preco: float = Form(...),
    unidade_medida: str = Form(...),
    disponivel: bool = Form(...),
    arquivo: UploadFile = File(None),
    session: Session = Depends(get_session),
    token: None = Depends(validar_token)
):
    p = session.get(Produto, produto_id)
    if arquivo:
        path = f"{UPLOAD_DIR}/{datetime.now().timestamp()}_{arquivo.filename}"
        with open(path, "wb") as buffer:
            shutil.copyfileobj(arquivo.file, buffer)
        p.imagem_url = path
    p.nome, p.preco, p.unidade_medida, p.disponivel = nome, preco, unidade_medida, disponivel
    session.add(p); session.commit(); session.refresh(p)
    return p

@app.patch("/produtos/{produto_id}/disponibilidade")
def patch_disp(produto_id: int, disponivel: bool, session: Session = Depends(get_session), token: None = Depends(validar_token)):
    p = session.get(Produto, produto_id)
    p.disponivel = disponivel
    session.add(p); session.commit(); return p

@app.delete("/produtos/{produto_id}")
def deletar(produto_id: int, session: Session = Depends(get_session), token: None = Depends(validar_token)):
    p = session.get(Produto, produto_id)
    session.delete(p); session.commit(); return {"ok": True}

@app.post("/pedidos/")
def fechar_pedido(novo: NovoPedido, session: Session = Depends(get_session)):
    # Cria o registro do pedido no banco
    pedido = Pedido(
        cliente_nome=novo.cliente_nome,
        cliente_telefone=novo.cliente_telefone,
        valor_total=0.0
    )
    session.add(pedido)
    session.commit()
    session.refresh(pedido)

    # Processa os itens e monta a mensagem
    total = 0.0
    mensagem = f"🛒 *Novo Pedido*\n\n*Cliente:* {novo.cliente_nome}\n*Endereço:* {novo.cliente_endereco}\n\n*Itens:*\n"

    for item_carrinho in novo.itens:
        produto = session.get(Produto, item_carrinho.produto_id)
        if not produto:
            continue
            
        subtotal = produto.preco * item_carrinho.quantidade
        total += subtotal
        
        # Salva o item vinculado ao pedido no banco
        item_db = ItemPedido(
            pedido_id=pedido.id,
            produto_id=produto.id,
            quantidade=item_carrinho.quantidade,
            preco_unitario=produto.preco
        )
        session.add(item_db)
        
        medida = "kg" if produto.unidade_medida == "kg" else "x"
        mensagem += f"- {item_carrinho.quantidade}{medida} {produto.nome} (R$ {subtotal:.2f})\n"

    pedido.valor_total = total
    session.add(pedido)
    session.commit()

    mensagem += f"\n*Total Estimado:* R$ {total:.2f}"

    #. Gera o link do WhatsApp
    telefone_vendedor = "5588999999999" 
    
    texto_codificado = urllib.parse.quote(mensagem)
    link = f"https://wa.me/{telefone_vendedor}?text={texto_codificado}"

    return {"status": "sucesso", "link_whatsapp": link}