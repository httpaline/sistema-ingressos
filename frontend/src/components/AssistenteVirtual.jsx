
import { useState } from 'react'
import './AssistenteVirtual.css'

function AssistenteVirtual() {
  const [aberto, setAberto] = useState(false)
  const [pergunta, setPergunta] = useState('')

  const [mensagens, setMensagens] = useState([
    {
      id: 1,
      texto: 'Olá! Sou o assistente virtual da plataforma. Como posso ajudar?',
      tipo: 'assistente',
    },
  ])

  function gerarResposta(texto) {
    const perguntaNormalizada = texto.toLowerCase()

    if (
      perguntaNormalizada.includes('comprar') ||
      perguntaNormalizada.includes('compra')
    ) {
      return 'Para comprar um ingresso, acesse a página de eventos, escolha o evento desejado, selecione a quantidade de ingressos e siga para a etapa de pagamento.'
    }

    if (
      perguntaNormalizada.includes('pedido') ||
      perguntaNormalizada.includes('pedidos')
    ) {
      return 'Para consultar seus pedidos, entre na sua conta e acesse a opção "Meus pedidos". Lá você poderá acompanhar suas compras.'
    }

    if (
      perguntaNormalizada.includes('ingresso') ||
      perguntaNormalizada.includes('ingressos')
    ) {
      return 'Você pode consultar seus ingressos na opção "Meus ingressos". Nessa página, poderá visualizar os detalhes e os QR Codes disponíveis.'
    }

    if (
      perguntaNormalizada.includes('pagamento') ||
      perguntaNormalizada.includes('pagar')
    ) {
      return 'Na etapa de compra, siga as instruções de pagamento apresentadas na plataforma. A confirmação depende do processamento do pagamento.'
    }

    if (
      perguntaNormalizada.includes('evento') ||
      perguntaNormalizada.includes('eventos')
    ) {
      return 'Na página inicial você encontra os eventos disponíveis. Clique em um evento para consultar os detalhes.'
    }

    if (
      perguntaNormalizada.includes('olá') ||
      perguntaNormalizada.includes('ola') ||
      perguntaNormalizada.includes('oi')
    ) {
      return 'Olá! Que bom falar com você! Como posso ajudar?'
    }

    return 'Desculpe, ainda não tenho uma resposta para essa pergunta. Tente perguntar sobre eventos, compras, pedidos, ingressos ou pagamentos.'
  }

  function enviarMensagem(event) {
    event.preventDefault()

    const texto = pergunta.trim()

    if (!texto) return

    const mensagemUsuario = {
      id: Date.now(),
      texto,
      tipo: 'usuario',
    }

    const mensagemAssistente = {
      id: Date.now() + 1,
      texto: gerarResposta(texto),
      tipo: 'assistente',
    }

    setMensagens((mensagensAtuais) => [
      ...mensagensAtuais,
      mensagemUsuario,
      mensagemAssistente,
    ])

    setPergunta('')
  }

  return (
    <div className="assistente-container">
      <button
        className="assistente-botao"
        onClick={() => setAberto(!aberto)}
        aria-label={aberto ? 'Fechar assistente' : 'Abrir assistente'}
      >
        {aberto ? '✕' : '💬'}
      </button>

      {aberto && (
        <div className="assistente-janela">
          <header className="assistente-header">
            <div>
              <h3>Assistente virtual</h3>
              <p>Estamos aqui para ajudar!</p>
            </div>

            <button
              onClick={() => setAberto(false)}
              aria-label="Fechar conversa"
            >
              ✕
            </button>
          </header>

          <div className="assistente-mensagens">
            {mensagens.map((mensagem) => (
              <div
                key={mensagem.id}
                className={`mensagem mensagem-${mensagem.tipo}`}
              >
                {mensagem.texto}
              </div>
            ))}
          </div>

          <form className="assistente-form" onSubmit={enviarMensagem}>
            <input
              type="text"
              placeholder="Digite sua pergunta..."
              value={pergunta}
              onChange={(event) => setPergunta(event.target.value)}
            />

            <button type="submit">
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default AssistenteVirtual
