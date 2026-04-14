// src/pages/Login.jsx
import { useState } from 'react';

export default function Login() {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const fazerLogin = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      // Endpoint de autenticação do servidor
      const resposta = await fetch('http://localhost:8000/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, senha })
      });

      if (resposta.ok) {
        const dados = await resposta.json();
        
        // Persistência do Token JWT/Sessão no armazenamento local
        localStorage.setItem('tokenAratuba', dados.token);
        
        // Redirecionamento para a área administrativa após sucesso
        window.location.href = '/admin';
      } else {
        setErro('Usuário ou senha incorretos.');
      }
    } catch (err) {
      console.error("Falha na autenticação:", err);
      setErro('Falha de conexão com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' }}>
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', width: '100%', maxWidth: '350px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Acesso Restrito 🚜</h2>
        
        <form onSubmit={fazerLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Usuário:</label>
            <input 
              type="text" 
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Senha:</label>
            <input 
              type="password" 
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
          </div>

          {erro && <p style={{ color: 'red', fontSize: '14px', margin: 0 }}>{erro}</p>}

          <button 
            type="submit" 
            disabled={carregando}
            style={{ 
              backgroundColor: '#007bff', color: 'white', border: 'none', padding: '12px', 
              borderRadius: '4px', fontWeight: 'bold', cursor: carregando ? 'not-allowed' : 'pointer'
            }}
          >
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <a href="/" style={{ color: '#666', textDecoration: 'none', fontSize: '14px' }}>← Voltar para a loja</a>
        </div>
      </div>
    </div>
  );
}