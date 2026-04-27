'use client'

import { useMemo, useRef, useState, useCallback } from 'react'

interface SavedWord {
  id: string
  word: string
  source: string
  createdAt: number
  reviewed: boolean
}

interface StatsPanelProps {
  words: SavedWord[]
  onClose: () => void
  onImportWords: (imported: SavedWord[]) => void
}

// Retorna a data (yyyy-mm-dd) de um timestamp
const dayKey = (ts: number) => new Date(ts).toISOString().slice(0, 10)

// Nomes curtos dos dias da semana
const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function StatsPanel({ words, onClose, onImportWords }: StatsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importMsg, setImportMsg] = useState('')
  const stats = useMemo(() => {
    const now = Date.now()
    const today = dayKey(now)
    const msPerDay = 86400000

    // Palavras por dia (últimos 7 dias)
    const last7: Record<string, number> = {}
    for (let i = 6; i >= 0; i--) {
      const d = dayKey(now - i * msPerDay)
      last7[d] = 0
    }
    words.forEach(w => {
      const d = dayKey(w.createdAt)
      if (d in last7) last7[d]++
    })
    const chartData = Object.entries(last7).map(([date, count]) => ({
      date,
      count,
      dayName: dayNames[new Date(date).getUTCDay()],
    }))
    const maxCount = Math.max(...chartData.map(d => d.count), 1)

    // Hoje
    const todayCount = words.filter(w => dayKey(w.createdAt) === today).length

    // Streak
    let streak = 0
    for (let i = 0; i < 365; i++) {
      const d = dayKey(now - i * msPerDay)
      const hasWord = words.some(w => dayKey(w.createdAt) === d)
      if (hasWord) streak++
      else if (i === 0) continue // hoje pode não ter ainda
      else break
    }

    // Fontes únicas (séries/filmes)
    const sources = [...new Set(words.map(w => w.source).filter(Boolean))]

    return {
      total: words.length,
      reviewed: words.filter(w => w.reviewed).length,
      pending: words.filter(w => !w.reviewed).length,
      todayCount,
      streak,
      chartData,
      maxCount,
      sources,
    }
  }, [words])

  // Card de estatística individual
  const StatCard = ({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) => (
    <div style={{
      background: 'var(--bg-elevated)',
      borderRadius: 'var(--radius-sm)',
      padding: '14px 16px',
      border: '1px solid var(--border-subtle)',
      textAlign: 'center',
    }}>
      <span style={{ fontSize: 20 }}>{icon}</span>
      <p style={{ margin: '6px 0 2px', fontSize: 24, fontWeight: 700, color }}>{value}</p>
      <p style={{ margin: 0, fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
    </div>
  )

  return (
    <div className="animate-fade-in" style={{
      padding: '20px',
      overflowY: 'auto',
      flex: 1,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
          📊 Estatísticas
        </h3>
        <button
          onClick={onClose}
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-full)',
            padding: '6px 12px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 500,
            fontFamily: 'var(--font-sans)',
          }}
        >
          ← Voltar
        </button>
      </div>

      {/* Grid de cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 8,
        marginBottom: 20,
      }}>
        <StatCard icon="📚" label="Total" value={stats.total} color="var(--primary)" />
        <StatCard icon="✅" label="Revisadas" value={stats.reviewed} color="hsl(140, 55%, 45%)" />
        <StatCard icon="📝" label="Pendentes" value={stats.pending} color="var(--accent)" />
        <StatCard icon="🔥" label="Streak" value={stats.streak} color="hsl(30, 90%, 50%)" />
      </div>

      {/* Hoje */}
      <div style={{
        background: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-sm)',
        padding: '14px 16px',
        border: '1px solid var(--border-subtle)',
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Hoje</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
          +{stats.todayCount} palavra{stats.todayCount !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Gráfico últimos 7 dias */}
      <div style={{
        background: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-sm)',
        padding: '16px',
        border: '1px solid var(--border-subtle)',
        marginBottom: 20,
      }}>
        <p style={{
          margin: '0 0 14px',
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--text-muted)',
        }}>Últimos 7 dias</p>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 100 }}>
          {stats.chartData.map(d => {
            const height = stats.maxCount > 0 ? (d.count / stats.maxCount) * 80 : 0
            const isToday = d.date === dayKey(Date.now())
            return (
              <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                {/* Valor */}
                <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)' }}>
                  {d.count > 0 ? d.count : ''}
                </span>
                {/* Barra */}
                <div style={{
                  width: '100%',
                  height: Math.max(height, 4),
                  borderRadius: 4,
                  background: isToday
                    ? 'var(--primary)'
                    : d.count > 0
                      ? 'hsla(var(--primary-h), var(--primary-s), 58%, 0.3)'
                      : 'var(--border-subtle)',
                  transition: 'height 0.5s var(--ease-spring)',
                }} />
                {/* Label dia */}
                <span style={{
                  fontSize: 9,
                  fontWeight: isToday ? 700 : 500,
                  color: isToday ? 'var(--primary)' : 'var(--text-muted)',
                }}>{d.dayName}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Fontes (séries/filmes) */}
      {stats.sources.length > 0 && (
        <div style={{
          background: 'var(--bg-elevated)',
          borderRadius: 'var(--radius-sm)',
          padding: '14px 16px',
          border: '1px solid var(--border-subtle)',
        }}>
          <p style={{
            margin: '0 0 10px',
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--text-muted)',
          }}>Fontes ({stats.sources.length})</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {stats.sources.map(s => (
              <span key={s} style={{
                fontSize: 11,
                color: 'var(--primary)',
                background: 'hsla(var(--primary-h), var(--primary-s), 58%, 0.08)',
                padding: '3px 10px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 500,
              }}>📺 {s}</span>
            ))}
          </div>
        </div>
      )}

      {/* Backup: Exportar / Importar */}
      <div style={{
        background: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-sm)',
        padding: '14px 16px',
        border: '1px solid var(--border-subtle)',
        marginTop: 20,
      }}>
        <p style={{
          margin: '0 0 10px', fontSize: 11, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.08em',
          color: 'var(--text-muted)',
        }}>Backup</p>

        <div style={{ display: 'flex', gap: 8 }}>
          {/* Exportar */}
          <button
            onClick={() => {
              const data = {
                version: 1,
                exportedAt: new Date().toISOString(),
                words,
                settings: {
                  sourceLang: localStorage.getItem('mw-source-lang') ?? 'pt',
                  selectedLangs: JSON.parse(localStorage.getItem('mw-langs') ?? '[]'),
                },
              }
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `multiwords-backup-${new Date().toISOString().slice(0, 10)}.json`
              a.click()
              URL.revokeObjectURL(url)
            }}
            id="export-button"
            style={{
              flex: 1,
              background: 'var(--primary)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: '10px',
              color: '#fff',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            ↓ Exportar
          </button>

          {/* Importar */}
          <button
            onClick={() => fileInputRef.current?.click()}
            id="import-button"
            style={{
              flex: 1,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px',
              color: 'var(--text-secondary)',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            ↑ Importar
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const reader = new FileReader()
              reader.onload = (ev) => {
                try {
                  const data = JSON.parse(ev.target?.result as string)
                  const imported: SavedWord[] = data.words ?? []
                  if (!imported.length) {
                    setImportMsg('Nenhuma palavra encontrada no arquivo.')
                    return
                  }
                  // Mescla evitando duplicatas por id
                  const existingIds = new Set(words.map(w => w.id))
                  const newWords = imported.filter(w => !existingIds.has(w.id))
                  onImportWords(newWords)

                  // Restaura configurações se existirem
                  if (data.settings?.sourceLang) {
                    localStorage.setItem('mw-source-lang', data.settings.sourceLang)
                  }
                  if (data.settings?.selectedLangs?.length) {
                    localStorage.setItem('mw-langs', JSON.stringify(data.settings.selectedLangs))
                  }

                  setImportMsg(`✓ ${newWords.length} palavra${newWords.length !== 1 ? 's' : ''} importada${newWords.length !== 1 ? 's' : ''}${newWords.length < imported.length ? ` (${imported.length - newWords.length} já existente${imported.length - newWords.length !== 1 ? 's' : ''})` : ''}`)
                } catch {
                  setImportMsg('Erro: arquivo inválido.')
                }
              }
              reader.readAsText(file)
              // Reset input para permitir reimportar o mesmo arquivo
              e.target.value = ''
            }}
          />
        </div>

        {/* Mensagem de feedback */}
        {importMsg && (
          <p style={{
            margin: '8px 0 0', fontSize: 11, fontWeight: 500,
            color: importMsg.startsWith('✓') ? 'hsl(140, 55%, 45%)' : 'var(--accent)',
            textAlign: 'center',
          }}>{importMsg}</p>
        )}
      </div>
    </div>
  )
}
