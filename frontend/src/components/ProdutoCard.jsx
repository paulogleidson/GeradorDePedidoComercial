export default function ProdutoCard({ produto, adicionarAoCarrinho }) {
  // Constrói a URL completa para a imagem servida pelo FastAPI
  // Se não houver imagem, usa o placeholder
  const urlImagem = produto.imagem_url 
    ? `http://localhost:8000/${produto.imagem_url}` 
    : `https://placehold.co/400x300?text=${encodeURIComponent(produto.nome)}`;

  return (
    <div className="produto-card">
      <div className="produto-imagem-moldura">
        <img 
          src={urlImagem} 
          alt={produto.nome} 
          className="produto-imagem" 
        />
      </div>
      
      <div className="produto-info">
        <h3>{produto.nome}</h3>
        
        <span className="produto-preco">
          R$ {produto.preco.toFixed(2)} 
          <small> / {produto.unidade_medida}</small>
        </span>
        
        <p className={`status-badge ${produto.disponivel ? 'disponivel' : 'esgotado'}`}>
          {produto.disponivel ? 'Disponível' : 'Esgotado'}
        </p>
        
        <button 
          className="btn-adicionar"
          disabled={!produto.disponivel}
          onClick={() => adicionarAoCarrinho(produto)} 
        >
          {produto.disponivel ? 'Adicionar' : 'Esgotado'}
        </button>
      </div>
    </div>
  );
}