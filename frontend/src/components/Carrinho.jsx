export default function Carrinho({ 
  carrinho, adicionarAoCarrinho, removerDoCarrinho, mudarQuantidade,
  valorTotalCarrinho, clienteNome, setClienteNome, clienteEndereco, setClienteEndereco,
  finalizarPedido, carregando 
}) {
  return (
    <div style={{ marginTop: '50px', padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '8px', maxWidth: '400px' }}>
      <h2>Resumo do Pedido</h2>
      {carrinho.length === 0 ? <p>Nenhum item.</p> : (
        <div>
          <ul style={{ listStyleType: 'none', padding: 0 }}>
            {carrinho.map((item) => (
              <li key={item.produto_id} style={{ marginBottom: '15px', borderBottom: '1px solid #ddd', paddingBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {item.unidade_medida === 'kg' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <input 
                          type="number" 
                          step="0.1" 
                          value={item.quantidade} 
                          onChange={(e) => mudarQuantidade(item.produto_id, e.target.value === "" ? 0 : parseFloat(e.target.value))}
                          style={{ width: '65px', padding: '4px' }}
                        />
                        <strong style={{ fontSize: '14px' }}>kg</strong>
                      </div>
                    ) : (
                      <strong style={{ whiteSpace: 'nowrap' }}>{item.quantidade}x</strong>
                    )}
                    <span style={{ marginLeft: '5px' }}>{item.nome}</span>
                  </div>
                  <small style={{ display: 'block', marginTop: '4px', color: '#555' }}>
                    Subtotal: R$ {(item.preco * item.quantidade).toFixed(2)}
                  </small>
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button 
                    onClick={() => removerDoCarrinho(item.produto_id)}
                    style={{ cursor: 'pointer', padding: '2px 8px' }}
                  >
                    -
                  </button>
                  <button 
                    onClick={() => adicionarAoCarrinho({ produto_id: item.produto_id, unidade_medida: item.unidade_medida })}
                    style={{ cursor: 'pointer', padding: '2px 8px' }}
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <h3 style={{ color: 'green', marginBottom: '5px' }}>Total Estimado: R$ {valorTotalCarrinho.toFixed(2)}</h3>
          <p style={{ fontSize: '11px', color: '#666', marginTop: 0, marginBottom: '20px' }}>
            *Valor sujeito a variação após pesagem.*
          </p>
          
          <input 
            type="text" 
            placeholder="Seu Nome" 
            value={clienteNome} 
            onChange={e => setClienteNome(e.target.value)} 
            style={{ width: '95%', marginBottom: '10px', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} 
          />
          <input 
            type="text" 
            placeholder="Endereço" 
            value={clienteEndereco} 
            onChange={e => setClienteEndereco(e.target.value)} 
            style={{ width: '95%', marginBottom: '10px', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} 
          />
          
          <button 
            onClick={finalizarPedido} 
            disabled={carregando} 
            style={{ 
              width: '100%', 
              padding: '12px', 
              backgroundColor: '#25D366', 
              color: 'white', 
              fontWeight: 'bold', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: carregando ? 'not-allowed' : 'pointer' 
            }}
          >
            {carregando ? 'Enviando...' : 'Pedir via WhatsApp'}
          </button>
        </div>
      )}
    </div>
  );
}