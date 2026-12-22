import { Bath, BedDouble, Building2, Car, ExternalLink, MapPin } from 'lucide-react'
import type { Empreendimento, GrupoEmpreendimento } from '../types'
import { desvioPercentual, faixaPorDesvio, rotuloDesvio } from '../utils/posicionamento'
import { NIVEL_INFO, SeloLancamento } from './EmpreendimentoCard'
import { FotoCarrossel } from './FotoCarrossel'
import { VariacaoRefBadge } from './VariacaoRefBadge'

interface Props {
  empreendimento: Empreendimento
  precoM2Medio: number
  /** Posição no grid — usada só para escalonar a entrada (stagger). */
  indice?: number
  /** Empreendimento do anúncio, quando ele foi agrupado com outros. */
  grupo?: GrupoEmpreendimento
  onAbrirGrupo?: (grupo: GrupoEmpreendimento) => void
}

// Acima disso, todo card entra junto — sem isso, um resultado grande (30+)
// faria o último card só aparecer segundos depois do primeiro.
const STAGGER_MAX_INDICE = 10
const STAGGER_STEP_MS = 25

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

/** Cor e label do desvio em relação à média. As faixas moram em
 *  `utils/posicionamento` porque o mapa pinta os pinos com as mesmas. */
function calcularPosicionamento(preco_m2: number, media: number) {
  const pct = desvioPercentual(preco_m2, media)
  return { pct, label: rotuloDesvio(pct), ...faixaPorDesvio(pct) }
}

// Torre x bloco. "Sem info" é ausência de DADO, não de elevador — nenhum
// portal declara "sem elevador", então o rótulo precisa dizer isso.
const EDIFICACAO_MAP: Record<string, { label: string; color: string; titulo: string }> = {
  torre: {
    label: 'Torre',
    color: 'bg-sky-900/50 text-sky-300 border border-sky-700/40',
    titulo: 'Elevador declarado no anúncio ou unidade acima do 5º andar',
  },
  provavel_bloco: {
    label: 'Provável bloco',
    color: 'bg-brand-surface-2 text-brand-text-muted border border-brand-border',
    titulo: 'Inferido: unidade até o 4º andar e sem elevador declarado',
  },
  indefinido: {
    label: 'Sem info',
    color: 'bg-brand-surface-2/60 text-brand-text-dim border border-brand-border/60',
    titulo: 'O anúncio não informa elevador nem andar — não dá para afirmar torre ou bloco',
  },
}

const PORTAL_MAP: Record<string, { label: string; color: string }> = {
  vivareal:     { label: 'VivaReal',      color: 'bg-emerald-900/60 text-emerald-300' },
  zapimoveis:   { label: 'ZAP',           color: 'bg-amber-900/60 text-amber-300' },
  chavesnamao:  { label: 'ChavesNaMão',   color: 'bg-rose-900/60 text-rose-300' },
  imovelweb:    { label: 'ImovelWeb',     color: 'bg-sky-900/60 text-sky-300' },
  olx:          { label: 'OLX',           color: 'bg-indigo-900/60 text-indigo-300' },
  quintoandar:  { label: 'QuintoAndar',   color: 'bg-teal-900/60 text-teal-300' },
  netimoveis:   { label: 'NetImóveis',    color: 'bg-violet-900/60 text-violet-300' },
  mercadolivre: { label: 'Mercado Livre', color: 'bg-yellow-900/60 text-yellow-300' },
}

function dataCurta(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** "Novo" ou "▼ 5,0% desde 12/09" — comparação com a última busca igual.
 *  Símbolo + texto, não só cor. */
function SeloMudanca({ empreendimento: e }: { empreendimento: Empreendimento }) {
  if (e.novo) {
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-900/60 text-sky-200 border border-sky-700/50"
            title="Não aparecia na última busca igual">
        Novo
      </span>
    )
  }
  if (e.preco_anterior && e.data_preco_anterior) {
    const pct = ((e.preco - e.preco_anterior) / e.preco_anterior) * 100
    const caiu = pct < 0
    return (
      <span
        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${caiu
          ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700/40'
          : 'bg-orange-900/50 text-orange-300 border-orange-700/40'}`}
        title={`Antes: ${formatarMoeda(e.preco_anterior)} em ${dataCurta(e.data_preco_anterior)}`}
      >
        {caiu ? '▼' : '▲'} {Math.abs(pct).toFixed(1).replace('.', ',')}% desde {dataCurta(e.data_preco_anterior)}
      </span>
    )
  }
  return null
}

/** Indicador visual do rf_score (0-1): barra + rótulo de confiabilidade */
function RfScoreIndicator({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  const barColor =
    score >= 0.75 ? 'bg-emerald-500' :
    score >= 0.5  ? 'bg-amber-500'   :
                    'bg-red-500'
  const label =
    score >= 0.75 ? 'Alta confiança' :
    score >= 0.5  ? 'Média confiança' :
                    'Baixa confiança'
  const textColor =
    score >= 0.75 ? 'text-emerald-400' :
    score >= 0.5  ? 'text-amber-400'   :
                    'text-red-400'

  return (
    <div className="flex items-center gap-2" title={`RF Score: ${score.toFixed(2)} — ${label}`}>
      {/* Barra de progresso */}
      <div className="w-14 h-1.5 bg-brand-surface-2 rounded-full overflow-hidden flex-shrink-0">
        <div
          className={`h-full rounded-full ${barColor} transition-all`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-[10px] font-semibold ${textColor}`}>{pct}%</span>
    </div>
  )
}

export function ResultCard({ empreendimento: e, precoM2Medio, indice = 0, grupo, onAbrirGrupo }: Props) {
  const pos = calcularPosicionamento(e.preco_m2, precoM2Medio)
  const portalCfg = PORTAL_MAP[e.portal] ?? { label: e.portal, color: 'bg-brand-surface-2 text-brand-text-muted' }
  const atrasoStagger = Math.min(indice, STAGGER_MAX_INDICE) * STAGGER_STEP_MS

  const nomePrincipal =
    e.nome_empreendimento && e.nome_empreendimento !== e.nome_anuncio
      ? e.nome_empreendimento
      : e.nome_anuncio
  const nomeSecundario =
    e.nome_empreendimento && e.nome_empreendimento !== e.nome_anuncio
      ? e.nome_anuncio
      : null

  return (
    <div
      className="bg-brand-surface border border-brand-border rounded-card shadow-card hover:shadow-card-hover hover:border-brand-surface-2 transition-all duration-200 overflow-hidden flex group motion-safe:animate-fade-up"
      style={{ animationDelay: `${atrasoStagger}ms` }}
    >

      {/* Barra lateral de posicionamento — encode a informação de preço relativo */}
      <div className={`w-1 flex-shrink-0 ${pos.barColor} opacity-80 group-hover:opacity-100 transition-opacity`} />

      <div className="flex-1 flex flex-col min-w-0">

        <FotoCarrossel fotos={e.fotos} titulo={nomePrincipal} />

        <div className="flex-1 p-4 flex flex-col min-w-0">

          {/* Header: nome + preço total */}
          <div className="flex justify-between items-start gap-2 mb-2.5">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-brand-text text-sm leading-snug line-clamp-1 tracking-tight">
                {nomePrincipal}
              </h3>
              {nomeSecundario && (
                <p className="text-[11px] text-brand-text-muted line-clamp-1 mt-0.5 leading-snug">
                  {nomeSecundario}
                </p>
              )}
            </div>
            <span className="font-data font-bold text-brand-text text-sm whitespace-nowrap ml-1 flex-shrink-0">
              {formatarMoeda(e.preco)}
            </span>
          </div>

          {/* Meta: portal + construtora + bairro */}
          <div className="flex items-center flex-wrap gap-1.5 mb-3">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${portalCfg.color}`}>
              {portalCfg.label}
            </span>
            <SeloMudanca empreendimento={e} />
            <SeloLancamento valor={e.eh_lancamento} />
            {e.construtora && (
              <span className="text-[10px] font-medium text-brand-text-muted bg-brand-surface-2/60 px-2 py-0.5 rounded-full">
                {e.construtora}
              </span>
            )}
            {e.tipo_edificacao && EDIFICACAO_MAP[e.tipo_edificacao] && (
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${EDIFICACAO_MAP[e.tipo_edificacao].color}`}
                title={EDIFICACAO_MAP[e.tipo_edificacao].titulo}
              >
                {EDIFICACAO_MAP[e.tipo_edificacao].label}
              </span>
            )}
            {e.bairro && (
              <span className="text-[10px] font-medium text-brand-text-muted flex items-center gap-0.5">
                <MapPin size={9} />
                {e.bairro}
              </span>
            )}
            <span className="text-[10px] text-brand-text-dim ml-auto flex-shrink-0">{e.area_m2} m²</span>
          </div>

          {/* Mesmo prédio: compara o anúncio com a mediana do próprio prédio,
              que diz mais que a média da cidade ("está barato para ESTE prédio"). */}
          {grupo && (
            <button
              type="button"
              onClick={() => onAbrirGrupo?.(grupo)}
              className="-mt-1 mb-3 w-full flex items-center gap-1.5 text-left text-[10px] text-brand-text-muted bg-brand-surface-2/50 border border-brand-border rounded-card px-2 py-1.5 hover:border-brand-primary hover:text-brand-text transition-colors"
              title="Abrir o dossiê do prédio"
            >
              <Building2 size={11} className="text-brand-text-dim flex-shrink-0" />
              <span className="truncate">
                {e.vinculo_grupo === 'provavel'
                  ? 'Provável do prédio (sem número): '
                  : `${(NIVEL_INFO[grupo.nivel] ?? NIVEL_INFO.mesmo_nome).rotulo}: `}
                <strong className="text-brand-text">{grupo.n_anuncios} anúncios</strong>
                {' · mediana '}{formatarMoeda(grupo.preco_m2_mediana)}/m²
              </span>
              {grupo.preco_m2_mediana > 0 && (() => {
                const vs = ((e.preco_m2 - grupo.preco_m2_mediana) / grupo.preco_m2_mediana) * 100
                if (Math.abs(vs) < 0.5) return null
                return (
                  <span className={`ml-auto font-semibold whitespace-nowrap ${vs < 0 ? 'text-brand-price-low' : 'text-brand-price-high'}`}>
                    {vs > 0 ? '+' : ''}{vs.toFixed(0)}% vs prédio
                  </span>
                )
              })()}
            </button>
          )}

          {/* Logradouro em linha própria: é dado de rua, não de bairro, e
              misturar os dois foi o que quebrou o filtro por bairro. */}
          {e.endereco && (
            <p className="text-[10px] text-brand-text-dim -mt-2 mb-3 truncate" title={e.endereco}>
              {e.endereco}
            </p>
          )}

          {/* Detalhes: quartos, banheiros, vagas */}
          <div className="flex items-center gap-3.5 text-[11px] text-brand-text-muted py-2.5 border-t border-b border-brand-border/50 mb-3">
            {e.quartos != null && (
              <span className="flex items-center gap-1">
                <BedDouble size={11} className="text-brand-text-dim" />
                {e.quartos} qto{e.quartos !== 1 ? 's' : ''}
              </span>
            )}
            {e.banheiros != null && (
              <span className="flex items-center gap-1">
                <Bath size={11} className="text-brand-text-dim" />
                {e.banheiros} bnh
              </span>
            )}
            {e.vagas != null && (
              <span className="flex items-center gap-1">
                <Car size={11} className="text-brand-text-dim" />
                {e.vagas} vaga{e.vagas !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Rodapé: preço/m² + rf_score + link */}
          <div className="mt-auto">
            {/* Linha 1: preço/m² e variação */}
            <div className="flex items-end justify-between gap-2 mb-2">
              <div>
                <p className="text-[10px] text-brand-text-dim mb-1 tracking-wide">Preço/m²</p>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-data font-bold text-brand-text text-[1.2rem] leading-none" style={{ letterSpacing: '-0.02em' }}>
                    {formatarMoeda(e.preco_m2)}
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${pos.pctBg} ${pos.pctColor}`}>
                    {pos.label}
                  </span>
                </div>
                {/* Badge variação vs. referência */}
                {e.variacao_ref_pct != null && (
                  <div className="mt-1.5">
                    <VariacaoRefBadge variacao={e.variacao_ref_pct} />
                  </div>
                )}
              </div>

              <a
                href={e.url_anuncio}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[11px] font-semibold text-brand-text-muted border border-brand-border px-2.5 py-1.5 rounded-card hover:border-brand-primary hover:text-brand-text transition-colors whitespace-nowrap flex-shrink-0"
              >
                Ver <ExternalLink size={10} />
              </a>
            </div>

            {/* Linha 2: rf_score (se disponível) */}
            {e.rf_score != null && (
              <div className="flex items-center gap-2 pt-2 border-t border-brand-border/40">
                <span className="text-[10px] text-brand-text-dim tracking-wide">Confiabilidade RF</span>
                <RfScoreIndicator score={e.rf_score} />
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
