import { useState, useEffect } from 'react';

export default function Admin() {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState(''); // Adicionado para bater com o main.py
  const [preco, setPreco] = useState('');
  const [unidade, setUnidade] = useState('unidade');
  const [disponivel, setDisponivel] = useState(true);
  const [arquivo, setArquivo] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarTudo, setMostrarTudo] = useState(false);

  const token = localStorage.getItem('tokenAratuba');

  useEffect(() => {
    if (!token) {
      window.location.href = '/login';
    } else {
      buscarProdutos();
    }
  }, [token]);

  const sair = () => {
    localStorage.removeItem('tokenAratuba');
    window.location.href = '/login';
  };

  const buscarProdutos = async () => {
    try {
      const resposta = await fetch('http://localhost:8000/produtos/');
      const dados = await resposta.json();
      setProdutos(dados);
    } catch (erro) {
      console.error("Erro ao buscar produtos:", erro);
    }
  };

  const prepararEdicao = (produto) => {
    setEditandoId(produto.id);
    setNome(produto.nome);
    setDescricao(produto.descricao || '');
    setPreco(produto.preco);
    setUnidade(produto.unidade_medida);
    setDisponivel(produto.disponivel);
    setArquivo(null); 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setNome('');
    setDescricao('');
    setPreco('');
    setUnidade('unidade');
    setDisponivel(true);
    setArquivo(null);
  };

  const salvarProduto = async (e) => {
    e.preventDefault();
    setCarregando(true);
    setMensagem('');

    const formData = new FormData();
    formData.append('nome', nome);
    formData.append('preco', preco);
    formData.append('unidade_medida', unidade);
    formData.append('descricao', descricao);
    
    // No PUT, precisamos enviar o estado de disponibilidade
    if (editandoId) {
      formData.append('disponivel', disponivel);
    }
    
    if (arquivo) formData.append('arquivo', arquivo);

    try {
      const url = editandoId 
        ? `http://localhost:8000/produtos/${editandoId}` 
        : 'http://localhost:8000/produtos/';
      const metodo = editandoId ? 'PUT' : 'POST';

      const resposta = await fetch(url, {
        method: metodo,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (resposta.ok) {
        setMensagem(editandoId ? '✅ Atualizado com sucesso!' : '✅ Cadastrado com sucesso!');
        cancelarEdicao();
        buscarProdutos();
      } else {
        const erro = await resposta.json();
        setMensagem(`❌ Erro: ${erro.detail || 'Falha na operação'}`);
      }
    } catch (erro) {
      setMensagem('❌ Erro de conexão com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  const deletarProduto = async (id) => {
    if (!window.confirm("Deseja apagar este produto permanentemente?")) return;
    try {
      const resposta = await fetch(`http://localhost:8000/produtos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resposta.ok) {
        buscarProdutos();
        setMensagem("✅ Removido com sucesso.");
      } else {
        const erroBody = await resposta.json();
        alert(erroBody.detail || "Erro ao deletar.");
      }
    } catch (erro) {
      alert("Erro de conexão.");
    }
  };

  const alternarDisponibilidade = async (produto) => {
    const novaDisponibilidade = !produto.disponivel;
    try {
      const resposta = await fetch(`http://localhost:8000/produtos/${produto.id}/disponibilidade?disponivel=${novaDisponibilidade}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resposta.ok) buscarProdutos();
    } catch (erro) {
      console.error(erro);
    }
  };

  if (!token) return <p>Verificando credenciais...</p>;

  const produtosFiltrados = produtos.filter(p => mostrarTudo || p.disponivel);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ textDecoration: 'none', color: '#007bff', fontWeight: 'bold' }}>← Loja</a>
        <button onClick={sair} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}>Sair</button>
      </div>

      <h1>{editandoId ? 'Editar Produto ✏️' : 'Novo Produto 🚜'}</h1>
      
      <form onSubmit={salvarProduto} style={{ display: 'flex', flexDirection: 'column', gap: '15px', background: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
        <input type="text" placeholder="Nome do Produto" value={nome} onChange={(e) => setNome(e.target.value)} required style={{ padding: '10px' }} />
        
        <input type="text" placeholder="Descrição (opcional)" value={descricao} onChange={(e) => setDescricao(e.target.value)} style={{ padding: '10px' }} />

        <div style={{ display: 'flex', gap: '10px' }}>
          <input type="number" step="0.01" placeholder="Preço" value={preco} onChange={(e) => setPreco(e.target.value)} required style={{ flex: 1, padding: '10px' }} />
          <select value={unidade} onChange={(e) => setUnidade(e.target.value)} style={{ flex: 1, padding: '10px' }}>
            <option value="unidade">Unidade</option>
            <option value="kg">Quilo (kg)</option>
          </select>
        </div>

        <label style={{ fontSize: '14px', color: '#666', marginBottom: '-10px' }}>Foto do Produto:</label>
        <input 
          type="file" 
          accept="image/*" 
          onChange={(e) => setArquivo(e.target.files[0])} 
          style={{ padding: '10px', background: '#fff', borderRadius: '4px', border: '1px solid #ddd' }} 
        />

        <button type="submit" disabled={carregando} style={{ backgroundColor: editandoId ? '#007bff' : '#4CAF50', color: 'white', padding: '12px', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>
          {carregando ? 'Salvando...' : editandoId ? 'Salvar Alterações' : 'Cadastrar Produto'}
        </button>
        {editandoId && <button type="button" onClick={cancelarEdicao} style={{ backgroundColor: '#666', color: 'white', padding: '8px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>}
        {mensagem && <p style={{ textAlign: 'center' }}>{mensagem}</p>}
      </form>

      <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Seu Estoque</h2>
        <button onClick={() => setMostrarTudo(!mostrarTudo)} style={{ padding: '5px 10px', fontSize: '12px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #ccc' }}>
          {mostrarTudo ? "Esconder Arquivados" : "Ver Todos"}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
        {produtosFiltrados.map((produto) => (
          <div key={produto.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', border: '1px solid #ddd', borderRadius: '8px', background: produto.disponivel ? '#fff' : '#f0f0f0', opacity: produto.disponivel ? 1 : 0.7 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
               {/* Miniatura para facilitar a gestão no Admin */}
               <img 
                src={produto.imagem_url ? `http://localhost:8000/${produto.imagem_url}` : 'https://placehold.co/50'} 
                alt="" 
                style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} 
               />
               <div>
                  <strong>{produto.nome}</strong> - R$ {produto.preco.toFixed(2)} / {produto.unidade_medida}
                  {!produto.disponivel && <span style={{color: '#999', marginLeft: '10px', fontSize: '12px'}}>(Arquivado)</span>}
               </div>
            </div>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button onClick={() => prepararEdicao(produto)} style={{ backgroundColor: '#ffc107', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>✏️</button>
              <button onClick={() => deletarProduto(produto.id)} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>🗑️</button>
              <button onClick={() => alternarDisponibilidade(produto)} style={{ backgroundColor: produto.disponivel ? '#343a40' : '#28a745', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>
                {produto.disponivel ? 'Ocultar' : 'Ativar'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}