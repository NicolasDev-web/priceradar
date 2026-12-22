import { Edit3, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { BuscaResponse } from '../types'

interface Props {
  dados: BuscaResponse
  onEditarRef?: () => void
}

const FLASH_MS = 600

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

function calcularDelta(precoRef: number, media: number): { pct: number; texto: string; positivo: boolean } {
  const pct = ((precoRef - media) / media) * 100
  return {
    pct,
    texto: `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`,
    positivo: pct <= 0, // referência abaixo da média é positivo (mais competitivo)
  }
}

export function KpiBar({ dados, onEditarRef }: Props) {
  const empMin = dados.empreendimentos.find(e => e.preco_m2 === dados.preco_m2_min)
  const empMax = dados.empreendimentos.find(e => e.preco_m2 === dados.preco_m2_max)
  // Buscas antigas do cache não têm mediana gravada — cai para a média.
  const precoReferencia = dados.preco_m2_mediana || dados.preco_m2_medio
  const delta = dados.preco_m2_ref ? calcularDelta(dados.preco_m2_ref, precoReferencia) : null

  // Pisca os cards quando `dados` muda de verdade (reabrir busca, salvar
  // referencial) — nunca na primeira renderização, pra não piscar ao entrar.
  const primeiraRenderizacao = useRef(true)
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false
      return
    }
    setFlash(true)
    const timer = setTimeout(() => setFlash(false), FLASH_MS)
    return () => clearTimeout(timer)
  }, [dados])
  const flashCls = flash ? 'motion-safe:animate-kpi-flash' : ''

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">

      {/* Total de Concorrentes — destaque primário */}
      <div className={`bg-brand-primary border border-brand-primary-light rounded-card shadow-kpi p-5 flex flex-col justify-between relative overflow-hidden ${flashCls}`}>
        {/* Detalhe de fundo sutil */}
        <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/5" />
        <div className="absolute -right-2 -top-2 w-10 h-10 rounded-full bg-white/5" />
        <div>
          <p className="text-[10px] font-semibold text-white/60 uppercase tracking-[0.12em] mb-3">
            Concorrentes
          </p>
          <p className="font-data font-bold text-white leading-none" style={{ fontSize: '2.75rem', letterSpacing: '-0.03em' }}>
            {dados.total}
          </p>
        </div>
        <p className="text-[10px] text-white/50 mt-3 tracking-wide">
          {dados.tempo_coleta_segundos}s · varredura completa
        </p>
      </div>

      {/* Preço/m² mediano — número de referência.
          Mediana e não média: um único anúncio com área agregada ou erro de
          parsing desloca a média, mas não a mediana. */}
      <div className={`bg-brand-surface border border-brand-border rounded-card shadow-kpi p-5 flex flex-col justify-between ${flashCls}`}>
        <div>
          <p className="text-[10px] font-semibold text-brand-text-dim uppercase tracking-[0.12em] mb-3">
            Preço/m² mediano
          </p>
          <p className="font-data font-bold text-brand-text leading-none text-[1.65rem]" style={{ letterSpacing: '-0.02em' }}>
            {formatarMoeda(precoReferencia)}
          </p>
        </div>
        <p className="text-[10px] text-brand-text-muted mt-3 flex items-center gap-1">
          <Minus size={10} className="text-brand-text-dim" />
          média {formatarMoeda(dados.preco_m2_medio)}
        </p>
        {/* Cada prédio pesa uma vez: um condomínio com 20 anúncios não
            decide sozinho o número da praça. Só aparece quando difere. */}
        {dados.preco_m2_mediana_por_empreendimento != null &&
          Math.round(dados.preco_m2_mediana_por_empreendimento) !== Math.round(precoReferencia) && (
          <p
            className="text-[10px] text-brand-text-muted mt-0.5 flex items-center gap-1"
            title="Mediana em que cada prédio conta uma vez (pela mediana dele), e cada anúncio sem prédio identificado conta uma vez"
          >
            <Minus size={10} className="text-brand-text-dim" />
            por prédio {formatarMoeda(dados.preco_m2_mediana_por_empreendimento)}
          </p>
        )}
      </div>

      {/* Menor preço/m² */}
      <div className={`bg-brand-surface border border-brand-border rounded-card shadow-kpi p-5 flex flex-col justify-between ${flashCls}`}>
        <div>
          <p className="text-[10px] font-semibold text-brand-text-dim uppercase tracking-[0.12em] mb-3">
            Menor preço/m²
          </p>
          <p className="font-data font-bold text-brand-price-low leading-none text-[1.65rem]" style={{ letterSpacing: '-0.02em' }}>
            {formatarMoeda(dados.preco_m2_min)}
          </p>
        </div>
        <p className="text-[10px] text-brand-text-muted mt-3 flex items-center gap-1 truncate">
          <TrendingDown size={10} className="text-brand-price-low flex-shrink-0" />
          <span className="truncate">{empMin?.nome_anuncio?.slice(0, 20) ?? '—'}</span>
        </p>
      </div>

      {/* Maior preço/m² */}
      <div className={`bg-brand-surface border border-brand-border rounded-card shadow-kpi p-5 flex flex-col justify-between ${flashCls}`}>
        <div>
          <p className="text-[10px] font-semibold text-brand-text-dim uppercase tracking-[0.12em] mb-3">
            Maior preço/m²
          </p>
          <p className="font-data font-bold text-brand-price-high leading-none text-[1.65rem]" style={{ letterSpacing: '-0.02em' }}>
            {formatarMoeda(dados.preco_m2_max)}
          </p>
        </div>
        <p className="text-[10px] text-brand-text-muted mt-3 flex items-center gap-1 truncate">
          <TrendingUp size={10} className="text-brand-price-high flex-shrink-0" />
          <span className="truncate">{empMax?.nome_anuncio?.slice(0, 20) ?? '—'}</span>
        </p>
      </div>

      {/* Preço de referência */}
      <div className={`bg-brand-surface border border-brand-accent/30 rounded-card shadow-kpi p-5 flex flex-col justify-between relative ${flashCls}`}>
        <div>
          <div className="flex items-start justify-between mb-3">
            <p className="text-[10px] font-semibold text-brand-text-dim uppercase tracking-[0.12em]">
              Referência
            </p>
            {onEditarRef && (
              <button
                type="button"
                onClick={onEditarRef}
                className="text-brand-text-dim hover:text-brand-accent transition-colors -mt-0.5"
                title="Editar preço de referência"
              >
                <Edit3 size={12} />
              </button>
            )}
          </div>
          {dados.preco_m2_ref ? (
            <p className="font-data font-bold text-brand-accent leading-none text-[1.65rem]" style={{ letterSpacing: '-0.02em' }}>
              {formatarMoeda(dados.preco_m2_ref)}
            </p>
          ) : (
            <div>
              <p className="text-brand-text-muted text-sm font-medium">Não cadastrado</p>
              {onEditarRef && (
                <button
                  type="button"
                  onClick={onEditarRef}
                  className="text-[11px] text-brand-accent font-semibold mt-2 hover:underline"
                >
                  + Cadastrar referencial
                </button>
              )}
            </div>
          )}
        </div>
        {delta && (
          <div className={`mt-3 flex items-center gap-1.5 text-[10px] font-semibold ${delta.positivo ? 'text-brand-price-low' : 'text-brand-price-high'}`}>
            {delta.positivo
              ? <TrendingDown size={10} />
              : <TrendingUp size={10} />
            }
            <span>{delta.texto} vs. mediana</span>
          </div>
        )}
        {dados.preco_m2_ref && !delta && (
          <p className="text-[10px] text-brand-text-muted mt-3">preço/m² de referência</p>
        )}
        {/* Acento laranja no topo */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-brand-accent rounded-t-card" />
      </div>

    </div>
  )
}
