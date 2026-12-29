/**
 * Teste de fumaça do caminho principal.
 *
 * Não valida regra (isso é feito no domínio): valida que as camadas estão
 * ligadas — baralho carrega, sorteio acontece, a carta vira e o segredo só
 * aparece depois da confirmação.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'
import { BARALHO_BASE } from './dados/baralhoBase'
import { ROTULO_DIFICULDADE } from './dominio/tipos'

function comecarPartida() {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /Começar/i }))
}

/** A carta sorteada, achada pelo título — que o gate do baralho garante único. */
function historiaNaTela() {
  const titulo = screen.getByRole('heading', { level: 1 }).textContent
  const historia = BARALHO_BASE.find((candidata) => candidata.titulo === titulo)
  if (!historia) throw new Error(`carta sorteada não encontrada no baralho: ${titulo}`)
  return historia
}

/*
 * Conforme a versão do Node, o `localStorage` do teste é real (e o progresso de
 * um caso vazaria para o seguinte) ou incompleto, sem `clear`. No segundo caso
 * `depositoDoNavegador()` já usa um depósito em memória novo a cada montagem.
 */
beforeEach(() => window.localStorage.clear?.())

describe('fluxo principal', () => {
  it('abre na tela inicial mostrando o tamanho do baralho', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Histórias/i)
    expect(screen.getByText(new RegExp(`de ${BARALHO_BASE.length} inéditas`))).toBeInTheDocument()
  })

  it('sorteia uma carta e mostra a frente, nunca o verso', () => {
    comecarPartida()

    expect(screen.getByText('Para todos')).toBeInTheDocument()
    expect(screen.queryByText('Só o mestre')).not.toBeInTheDocument()
    // O painel de respostas do mestre só existe na frente da carta.
    expect(screen.getByRole('button', { name: /^Irrelevante/ })).toBeInTheDocument()
  })

  it('exige confirmação antes de revelar o verso', () => {
    comecarPartida()

    fireEvent.click(screen.getByRole('button', { name: /Ver a solução/i }))
    expect(screen.getByText(/O outro lado tem a solução/i)).toBeInTheDocument()
    expect(screen.queryByText('Só o mestre')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Sou o mestre/i }))
    expect(screen.getByText('Só o mestre')).toBeInTheDocument()
    expect(screen.getByText(/O que o grupo já descobriu/i)).toBeInTheDocument()
  })

  it('o texto da solução só aparece depois da confirmação do mestre', () => {
    comecarPartida()
    const historia = historiaNaTela()

    // Os selos podem estar certos e o texto errado: é o texto que vaza o segredo.
    expect(screen.getByText(historia.situacao)).toBeInTheDocument()
    expect(screen.queryByText(historia.solucao)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Ver a solução/i }))
    expect(screen.queryByText(historia.solucao)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Sou o mestre/i }))
    expect(screen.getByText(historia.solucao)).toBeInTheDocument()
    expect(screen.queryByText(historia.situacao)).not.toBeInTheDocument()
  })

  it('na frente não existe atalho para o verso que pule a confirmação', () => {
    comecarPartida()
    const historia = historiaNaTela()

    // "Ler a solução em voz alta" também leva ao verso: na frente, um toque
    // sem querer ao passar o aparelho entregaria o segredo.
    expect(screen.queryByRole('button', { name: /Ler a solução em voz alta/i })).not.toBeInTheDocument()
    expect(screen.queryByText(historia.solucao)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Ver a solução/i }))
    fireEvent.click(screen.getByRole('button', { name: /Sou o mestre/i }))
    fireEvent.click(screen.getByRole('button', { name: /Ler a solução em voz alta/i }))

    expect(screen.getByText('Solução revelada')).toBeInTheDocument()
    expect(screen.getByText(historia.solucao)).toBeInTheDocument()
  })

  it('mostra quando o checklist inteiro foi descoberto', () => {
    comecarPartida()

    fireEvent.click(screen.getByRole('button', { name: /Ver a solução/i }))
    fireEvent.click(screen.getByRole('button', { name: /Sou o mestre/i }))

    const fatos = screen.getAllByRole('button', { pressed: false })
    expect(fatos.length).toBeGreaterThanOrEqual(3)
    for (const fato of fatos) fireEvent.click(fato)

    expect(screen.getByRole('status')).toHaveTextContent(/História resolvida/i)
  })

  it('mostra respostas e selos da carta com acentuação correta', () => {
    comecarPartida()
    const historia = historiaNaTela()

    expect(screen.getByRole('button', { name: /^Não/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Quase lá/ })).toBeInTheDocument()
    expect(screen.getByText(ROTULO_DIFICULDADE[historia.dificuldade])).toBeInTheDocument()
  })

  it('conta as respostas dadas pelo mestre', () => {
    comecarPartida()

    const botaoSim = screen.getByRole('button', { name: /^Sim/ })
    fireEvent.click(botaoSim)
    fireEvent.click(botaoSim)

    expect(screen.getByText('2 perguntas')).toBeInTheDocument()
  })

  it('guarda o histórico do sorteio entre partidas', () => {
    comecarPartida()
    fireEvent.click(screen.getByRole('button', { name: /Início/i }))

    expect(screen.getByText(new RegExp(`de ${BARALHO_BASE.length} inéditas`))).toBeInTheDocument()
    const restantes = screen.getByText(String(BARALHO_BASE.length - 1))
    expect(restantes).toBeInTheDocument()
  })

  it('abre a biblioteca com o baralho inteiro', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /Biblioteca/i }))

    const cabecalho = screen.getByText(`${BARALHO_BASE.length} histórias`)
    expect(cabecalho).toBeInTheDocument()
    expect(within(screen.getByRole('heading', { level: 1 })).getByText('Biblioteca')).toBeInTheDocument()
  })

  it('importar um pacote mostra qual aviso de conteúdo foi ignorado', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Biblioteca/i }))
    fireEvent.click(screen.getByRole('button', { name: /Importar/i }))

    const painel = within(screen.getByRole('dialog'))
    const pacote = [{ titulo: 'Minha', situacao: 'Frente.', solucao: 'Verso.', avisosConteudo: ['sangue'] }]
    fireEvent.change(painel.getByRole('textbox'), { target: { value: JSON.stringify(pacote) } })
    fireEvent.click(painel.getByRole('button', { name: 'Importar' }))

    expect(painel.getByText(/1 história\(s\) adicionada\(s\).*fora da lista foram ignorados: sangue\./)).toBeInTheDocument()
  })
})
