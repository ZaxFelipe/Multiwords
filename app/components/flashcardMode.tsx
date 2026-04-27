'use client'

import { useState, useEffect, useCallback } from 'react'

interface SavedWord {
  id: string
  word: string
  source: string
  createdAt: number
  reviewed: boolean
}

interface LangResult {
  lang: string
  langName: string
  translation: string
}

interface FlashcardModeProps {
  words: SavedWord[]
  sourceLang: string
  selectedLangs: string[]
  onClose: () => void
  onMarkReviewed: (id: string) => void
}

// Bandeiras por idioma
const flags: Record<string, string> = {
  en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', de: '🇩🇪', it: '🇮🇹', pt: '🇧🇷',
  ja: '🇯🇵', ko: '🇰🇷', zh: '🇨🇳', ru: '🇷🇺', ar: '🇸🇦', hi: '🇮🇳',
  nl: '🇳🇱', sv: '🇸🇪', pl: '🇵🇱', tr: '🇹🇷', da: '🇩🇰', no: '🇳🇴',
  fi: '🇫🇮', el: '🇬🇷', he: '🇮🇱', th: '🇹🇭', vi: '🇻🇳', uk: '🇺🇦',
  cs: '🇨🇿', ro: '🇷🇴', hu: '🇭🇺', id: '🇮🇩',
}

// Hues por idioma
const hues: Record<string, number> = {
  en: 220, es: 35, fr: 240, de: 50, it: 140, pt: 120,
  ja: 350, ko: 280, zh: 10, ru: 200, ar: 160, hi: 30,
  nl: 25, sv: 55, pl: 340, tr: 5, da: 0, no: 210,
  fi: 190, el: 170, he: 270, th: 300, vi: 45, uk: 60,
  cs: 230, ro: 250, hu: 130, id: 150,
}

// Embaralha array
const shuffle = <T,>(arr: T[]): T[] => {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function FlashcardMode({
  words, sourceLang, selectedLangs, onClose, onMarkReviewed,
}: FlashcardModeProps) {
  const [deck, setDeck] = useState<SavedWord[]>([])
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [translations, setTranslations] = useState<LangResult[]>([])
  const [loading, setLoading] = useState(false)
  const [score, setScore] = useState({ ok: 0, fail: 0 })
  const [done, setDone] = useState(false)
  const [cache, setCache] = useState<Record<string, LangResult[]>>({})

  // Monta deck embaralhado (pendentes)
  useEffect(() => {
    const pending = words.filter(w => !w.reviewed)
    if (!pending.length) { setDone(true); return }
    setDeck(shuffle(pending))
  }, [words])

  const current = deck[idx]
  const progress = deck.length > 0 ? (idx / deck.length) * 100 : 0
  const total = score.ok + score.fail
  const pct = total > 0 ? Math.round((score.ok / total) * 100) : 0

  // Filtra idiomas alvo (remove idioma de origem)
  const targetLangs = selectedLangs.filter(l => l !== sourceLang)

  // Busca traduções em todos os idiomas
  const reveal = useCallback(async () => {
    if (flipped || !current) return
    setFlipped(true)

    if (cache[current.word]) {
      setTranslations(cache[current.word])
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams({
        q: current.word,
        from: sourceLang,
        langs: targetLangs.join(','),
      })
      const res = await fetch(`/api/translate?${params}`)
      const data = await res.json()
      const results: LangResult[] = (data.results ?? []).map(
        (r: { lang: string; langName: string; translation: string }) => ({
          lang: r.lang,
          langName: r.langName,
          translation: r.translation,
        })
      )
      setTranslations(results)
      setCache(prev => ({ ...prev, [current.word]: results }))
    } catch {
      setTranslations([])
    } finally {
      setLoading(false)
    }
  }, [flipped, current, sourceLang, targetLangs, cache])

  // Responde e avança
  const answer = useCallback((knew: boolean) => {
    if (!current) return
    setScore(p => knew ? { ...p, ok: p.ok + 1 } : { ...p, fail: p.fail + 1 })
    if (knew) onMarkReviewed(current.id)

    if (idx + 1 >= deck.length) {
      setDone(true)
    } else {
      setIdx(p => p + 1)
      setFlipped(false)
      setTranslations([])
    }
  }, [current, idx, deck.length, onMarkReviewed])

  // Atalhos de teclado
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if ((e.key === ' ' || e.key === 'Enter') && !flipped) {
        e.preventDefault(); reveal()
      }
      if (flipped && !loading && e.key === 'ArrowRight') answer(true)
      if (flipped && !loading && e.key === 'ArrowLeft') answer(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, flipped, loading, reveal, answer])

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'var(--bg-base)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      animation: 'fadeIn 0.3s ease',
      overflowY: 'auto',
    }}>
      {/* Top bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 101,
        padding: '16px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: 'var(--bg-base)',
      }}>
        <button onClick={onClose} id="flashcard-close" style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-full)',
          padding: '8px 16px',
          color: 'var(--text-secondary)', cursor: 'pointer',
          fontSize: 13, fontWeight: 500, fontFamily: 'var(--font-sans)',
        }}>← Voltar</button>
        <div style={{ display: 'flex', gap: 16, fontSize: 14, fontWeight: 600 }}>
          <span style={{ color: 'hsl(140, 55%, 45%)' }}>✓ {score.ok}</span>
          <span style={{ color: 'var(--accent)' }}>✗ {score.fail}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        position: 'fixed', top: 60, left: 24, right: 24, zIndex: 101,
        height: 4, background: 'var(--border-subtle)',
        borderRadius: 'var(--radius-full)', overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${progress}%`,
          background: 'var(--primary)',
          borderRadius: 'var(--radius-full)',
          transition: 'width 0.4s var(--ease-spring)',
        }} />
      </div>

      {done ? (
        <div className="animate-fade-in-up" style={{
          textAlign: 'center', padding: 40,
        }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>
            {deck.length === 0 ? '🎯' : pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'}
          </div>
          <h2 style={{
            fontSize: 28, fontWeight: 700,
            color: 'var(--text-primary)', margin: '0 0 8px',
          }}>
            {deck.length === 0 ? 'Tudo revisado!' : 'Sessão concluída!'}
          </h2>
          {total > 0 && (
            <>
              <p style={{
                fontSize: 48, fontWeight: 800,
                color: 'var(--primary)', margin: '16px 0 4px',
              }}>{pct}%</p>
              <p style={{
                fontSize: 15, color: 'var(--text-secondary)',
                margin: '0 0 32px',
              }}>{score.ok} de {total} corretas</p>
            </>
          )}
          <button onClick={onClose} style={{
            background: 'var(--primary)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius-full)', padding: '14px 32px',
            fontSize: 15, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
          }}>Fechar</button>
        </div>
      ) : current ? (
        <div style={{
          width: '100%', maxWidth: 560,
          padding: '80px 24px 40px',
        }}>
          <p style={{
            textAlign: 'center', fontSize: 12,
            color: 'var(--text-muted)', marginBottom: 16,
          }}>{idx + 1} de {deck.length}</p>

          {/* Card principal */}
          <div
            onClick={reveal}
            style={{
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-lg)',
              padding: '40px 32px', textAlign: 'center',
              cursor: flipped ? 'default' : 'pointer',
              minHeight: 180,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              transition: 'all var(--transition-normal)',
            }}
          >
            <p style={{
              fontSize: 32, fontWeight: 700,
              color: 'var(--text-primary)', margin: '0 0 8px',
              wordBreak: 'break-word',
            }}>{current.word}</p>

            {current.source && (
              <span style={{
                fontSize: 11, color: 'var(--primary)',
                background: 'hsla(var(--primary-h), var(--primary-s), 58%, 0.08)',
                padding: '2px 10px',
                borderRadius: 'var(--radius-full)',
              }}>📺 {current.source}</span>
            )}

            {!flipped && (
              <p style={{
                fontSize: 12, color: 'var(--text-muted)', marginTop: 24,
              }}>Clique ou pressione Espaço para revelar</p>
            )}
          </div>

          {/* Traduções em todos os idiomas */}
          {flipped && (
            <div className="animate-fade-in-up" style={{ marginTop: 16 }}>
              {loading ? (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                  gap: 8,
                }}>
                  {targetLangs.map((_, i) => (
                    <div key={i} className="skeleton" style={{
                      height: 56, borderRadius: 'var(--radius-sm)',
                    }} />
                  ))}
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                  gap: 8,
                }}>
                  {translations.map((t, i) => {
                    const hue = hues[t.lang] ?? 200
                    return (
                      <div key={t.lang} className="animate-fade-in-up" style={{
                        animationDelay: `${i * 0.05}s`,
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '12px 14px',
                        borderTop: `3px solid hsl(${hue}, 70%, 55%)`,
                      }}>
                        <div style={{
                          display: 'flex', alignItems: 'center',
                          gap: 6, marginBottom: 6,
                        }}>
                          <span style={{ fontSize: 16 }}>
                            {flags[t.lang] ?? '🌐'}
                          </span>
                          <span style={{
                            fontSize: 10, fontWeight: 600,
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                          }}>{t.langName}</span>
                        </div>
                        <p style={{
                          margin: 0, fontSize: 16, fontWeight: 600,
                          color: `hsl(${hue}, 70%, 55%)`,
                          wordBreak: 'break-word',
                          lineHeight: 1.3,
                        }}>{t.translation}</p>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Botões de resposta */}
              {!loading && (
                <div style={{
                  display: 'flex', gap: 12,
                  marginTop: 16, justifyContent: 'center',
                }}>
                  <button onClick={() => answer(false)} id="flashcard-fail" style={{
                    flex: 1, maxWidth: 180,
                    background: 'hsla(var(--accent-h), 82%, 56%, 0.08)',
                    border: '1px solid hsla(var(--accent-h), 82%, 56%, 0.2)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 20px', color: 'var(--accent)',
                    fontSize: 14, fontWeight: 600, cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                  }}>✗ Não sabia</button>
                  <button onClick={() => answer(true)} id="flashcard-ok" style={{
                    flex: 1, maxWidth: 180,
                    background: 'hsla(140, 55%, 45%, 0.08)',
                    border: '1px solid hsla(140, 55%, 45%, 0.2)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 20px',
                    color: 'hsl(140, 55%, 45%)',
                    fontSize: 14, fontWeight: 600, cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                  }}>✓ Sabia</button>
                </div>
              )}
            </div>
          )}

          <p style={{
            textAlign: 'center', fontSize: 11,
            color: 'var(--text-muted)', marginTop: 16,
          }}>← Não sabia · Espaço revela · Sabia →</p>
        </div>
      ) : null}
    </div>
  )
}
