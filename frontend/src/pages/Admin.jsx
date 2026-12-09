
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import './Admin.css'

function Admin() {
  return (
    <main className="admin-container">
      <Header />

      <section className="admin-card">
        <h1>Painel Administrativo</h1>

        <p>
          Bem-vindo ao painel de administração da plataforma.
        </p>

        <div className="admin-opcoes">
          <Link to="/admin/eventos" className="admin-opcao">
            <h2>Gerenciar eventos</h2>
            <p>
              Cadastrar, editar, visualizar e cancelar eventos.
            </p>
            <span>Acessar gerenciamento →</span>
          </Link>

          <Link to="/admin/pedidos" className="admin-opcao">
            <h2>Todos os pedidos</h2>
            <p>
              Consultar todas as compras realizadas e seus respectivos status.
            </p>
            <span>Visualizar pedidos →</span>
          </Link>

          <Link to="/admin/pedidos/analise" className="admin-opcao">
            <h2>Pedidos em análise</h2>
            <p>
              Analisar compras sinalizadas e aprovar ou recusar pedidos.
            </p>
            <span>Analisar pedidos →</span>
          </Link>
        </div>
      </section>
    </main>
  )
}

export default Admin
