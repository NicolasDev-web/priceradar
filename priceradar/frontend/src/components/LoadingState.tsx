import corredorWebp from '../assets/sprites/corredor.webp'
import { LABEL_PORTAL } from '../data/portais'
import { useBuscaProgress } from '../hooks/useBuscaProgress'

// WebP animado do bonequinho correndo (8 quadros, ~0,7s por ciclo). O browser
// anima sozinho — não passa por prefers-reduced-motion, mas aqui ele é o
// indicador de progresso da busca, não enfeite, então roda sempre.
const CORREDOR_W = 131
const CORREDOR_H = 192

interface Props {
  /** Id da busca em andamento — liga o polling de progresso por portal. */
  jobId?: string | null
}

export function LoadingState({ jobId = null }: Props) {
  const progresso = useBuscaProgress(jobId)
  const portais = progresso ? Object.entries(progresso.portais) : []

  return (
    <div className="w-full space-y-5 mt-4">

      {/* Status de varredura */}
      <div className="flex flex-col items-center gap-2 justify-center py-3">
        <div className="flex items-center gap-3">
          {/* Bonequinho correndo — símbolo de progresso enquanto os portais respondem */}
          <img
            src={corredorWebp}
            alt="Bonequinho correndo, indicando que a busca está em andamento"
            width={CORREDOR_W}
            height={CORREDOR_H}
            className="corredor-sprite shrink-0 h-[68px] w-auto"
            style={{ imageRendering: 'pixelated' }}
          />
          <span className="text-sm font-medium text-brand-text-muted tracking-wide">
            Varrendo portais imobiliários
            <span className="progresso-pontos inline-flex gap-0.5 ml-1">
              <span className="animate-bounce [animation-delay:0ms]">.</span>
              <span className="animate-bounce [animation-delay:150ms]">.</span>
              <span className="animate-bounce [animation-delay:300ms]">.</span>
            </span>
          </span>
        </div>

        {/* Progresso real por portal, via polling — some enquanto o job
            ainda não existe no backend (primeiro instante da busca). */}
        {portais.length > 0 && (
          <p className="text-xs text-brand-text-dim font-data tracking-wide text-center max-w-md">
            {portais.map(([portal, status], i) => (
              <span key={portal}>
                {i > 0 && ' · '}
                {LABEL_PORTAL(portal)}{' '}
                {status.erro
                  ? <span className="text-red-400">falhou</span>
                  : status.concluidas >= status.esperadas
                    ? <span className="text-brand-primary-light">✓ {status.itens}</span>
                    : '…'}
              </span>
            ))}
          </p>
        )}
      </div>

      {/* KPI skeletons */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`rounded-card p-5 border border-brand-border animate-pulse ${
              i === 0 ? 'bg-brand-primary/20' : 'bg-brand-surface'
            }`}
          >
            <div className="h-2 bg-brand-surface-2/80 rounded w-3/4 mb-4" />
            <div className="h-8 bg-brand-surface-2/60 rounded w-2/3 mb-2" />
            <div className="h-2 bg-brand-surface-2/40 rounded w-1/2" />
          </div>
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="bg-brand-surface border border-brand-border rounded-panel p-6 animate-pulse">
        <div className="h-3 bg-brand-surface-2/80 rounded w-1/4 mb-6" />
        <div className="flex items-end gap-1.5 h-40">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 bg-brand-surface-2/60 rounded-t"
              style={{ height: `${30 + Math.sin(i * 0.8) * 25 + (i % 3) * 15}%` }}
            />
          ))}
        </div>
      </div>

      {/* Card skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-brand-surface border border-brand-border rounded-card overflow-hidden animate-pulse flex">
            {/* Barra lateral skeleton */}
            <div className="w-1 bg-brand-surface-2/80 flex-shrink-0" />
            <div className="flex-1 p-4">
              <div className="h-3.5 bg-brand-surface-2/80 rounded w-4/5 mb-2" />
              <div className="h-2.5 bg-brand-surface-2/50 rounded w-1/2 mb-4" />
              <div className="flex gap-2 mb-4">
                <div className="h-4 bg-brand-surface-2/60 rounded-full w-16" />
                <div className="h-4 bg-brand-surface-2/40 rounded-full w-20" />
              </div>
              <div className="h-px bg-brand-border/50 mb-3" />
              <div className="flex gap-4 mb-4">
                <div className="h-2.5 bg-brand-surface-2/50 rounded w-14" />
                <div className="h-2.5 bg-brand-surface-2/40 rounded w-14" />
              </div>
              <div className="h-px bg-brand-border/50 mb-3" />
              <div className="h-6 bg-brand-surface-2/60 rounded w-2/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
