import { useState, useEffect } from 'react';
import './App.css';
import ProdutoCard from './components/ProdutoCard';
import Carrinho from './components/Carrinho';

function App() {
  const [produtos, setProdutos] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [clienteNome, setClienteNome] = useState('');
  const [clienteEndereco, setClienteEndereco] = useState('');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    const buscarProdutos = async () => {
      try {
        const resposta = await fetch('http://localhost:8000/produtos/');
        const dados = await resposta.json();
        setProdutos(dados); 
      } catch (erro) {
        console.error("Erro API:", erro);
      }
    };
    buscarProdutos();
  }, []);

  const mudarQuantidade = (produtoId, novaQuantidade) => {
    if (isNaN(novaQuantidade) || novaQuantidade < 0) return;
    setCarrinho(prev => prev.map(item => 
      item.produto_id === produtoId ? { ...item, quantidade: novaQuantidade } : item
    ));
  };

  const adicionarAoCarrinho = (produto) => {
    const passo = produto.unidade_medida === 'kg' ? 0.1 : 1;
    setCarrinho(prev => {
      const existe = prev.find(i => i.produto_id === (produto.id || produto.produto_id));
      if (existe) {
        return prev.map(i => i.produto_id === (produto.id || produto.produto_id) 
          ? { ...i, quantidade: Number((i.quantidade + passo).toFixed(2)) } : i
        );
      }
      return [...prev, { 
        produto_id: produto.id, 
        nome: produto.nome, 
        preco: produto.preco, 
        unidade_medida: produto.unidade_medida, 
        quantidade: passo 
      }];
    });
  };

  const removerDoCarrinho = (produto_id) => {
    setCarrinho(prev => {
      const item = prev.find(i => i.produto_id === produto_id);
      if (!item) return prev;
      const passo = item.unidade_medida === 'kg' ? 0.1 : 1;
      if (item.quantidade <= passo) return prev.filter(i => i.produto_id !== produto_id);
      return prev.map(i => i.produto_id === produto_id 
        ? { ...i, quantidade: Number((i.quantidade - passo).toFixed(2)) } : i
      );
    });
  };

  const valorTotalCarrinho = carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);

  const finalizarPedido = async () => {
    if (!clienteNome || !clienteEndereco) {
      alert("Identificação necessária.");
      return;
    }
    setCarregando(true);
    try {
      const resposta = await fetch('http://localhost:8000/pedidos/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          cliente_nome: clienteNome, 
          cliente_telefone: "WhatsApp", 
          cliente_endereco: clienteEndereco, 
          itens: carrinho 
        })
      });
      if (resposta.ok) {
        const dados = await resposta.json();
        setCarrinho([]); setClienteNome(''); setClienteEndereco('');
        window.open(dados.link_whatsapp, '_blank');
      }
    } catch (e) { alert("Erro de rede."); } finally { setCarregando(false); }
  };

  return (
    <div className="container">
      <header>
        <h1 style={{ color: 'var(--primary)', margin: '0' }}>Criador de pedidos</h1>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Via WhatsApp</p>
      </header>

      <main className="main-layout">
        <section className="vitrine-section">
          <h2>Produtos Disponíveis</h2>
          <div className="vitrine">
            {produtos.length === 0 ? (
              <p>Carregando catálogo...</p>
            ) : (
              produtos
                .filter(p => p.disponivel)
                .map(p => (
                  <ProdutoCard 
                    key={p.id} 
                    produto={p} 
                    adicionarAoCarrinho={() => adicionarAoCarrinho(p)} 
                  />
                ))
            )}
          </div>
        </section>

        <aside className="carrinho-aside">
          <Carrinho 
            carrinho={carrinho} 
            adicionarAoCarrinho={adicionarAoCarrinho} 
            removerDoCarrinho={removerDoCarrinho}
            mudarQuantidade={mudarQuantidade}
            valorTotalCarrinho={valorTotalCarrinho}
            clienteNome={clienteNome} setClienteNome={setClienteNome}
            clienteEndereco={clienteEndereco} setClienteEndereco={setClienteEndereco}
            finalizarPedido={finalizarPedido} carregando={carregando}
          />
        </aside>
      </main>

      <footer>
        <p>&copy; 2026 - Gerador de Pedidos - Desenvolvido com foco em assertividade | Paulo G. Development.</p>
      </footer>
    </div>
  );
}

export default App;