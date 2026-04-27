'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import StatsPanel from './statsPanel'
import FlashcardMode from './flashcardMode'

interface SavedWord {
  id: string
  word: string
  source: string
  createdAt: number
  reviewed: boolean
}

interface WordListProps {
  onSearchWord: (word: string) => void
  sourceLang: string
  selectedLangs: string[]
}

// Gera id curto
const uid = () => Math.random().toString(36).slice(2, 9)

// Formata timestamp relativo
const timeAgo = (ts: number): string => {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora'
  if (mins < 60) return `${mins}min`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  return `${days}d`
}

// Ícones SVG
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
  </svg>
)

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const ListIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  </svg>
)

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

const SearchSmall = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </svg>
)

export default function WordList({ onSearchWord, sourceLang, selectedLangs }: WordListProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [words, setWords] = useState<SavedWord[]>([])
  const [newWord, setNewWord] = useState('')
  const [source, setSource] = useState('')
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('all')
  const [showStats, setShowStats] = useState(false)
  const [showFlashcard, setShowFlashcard] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Modo Assistindo
  const [watching, setWatching] = useState(false)
  const [watchingName, setWatchingName] = useState('')
  const [watchingStart, setWatchingStart] = useState(0)
  const [watchingElapsed, setWatchingElapsed] = useState('')
  const [showSummary, setShowSummary] = useState(false)
  const [summaryWords, setSummaryWords] = useState<SavedWord[]>([])
  const [summaryName, setSummaryName] = useState('')

  // Carrega do localStorage
  useEffect(() => {
    const saved = localStorage.getItem('mw-wordlist')
    if (saved) {
      try { setWords(JSON.parse(saved)) } catch { /* ignora */ }
    }
    const savedSource = localStorage.getItem('mw-wordlist-source')
    if (savedSource) setSource(savedSource)
  }, [])

  // Persiste
  useEffect(() => {
    localStorage.setItem('mw-wordlist', JSON.stringify(words))
  }, [words])

  useEffect(() => {
    localStorage.setItem('mw-wordlist-source', source)
  }, [source])

  // Foca input ao abrir
  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  // Timer do modo Assistindo
  useEffect(() => {
    if (!watching) return
    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - watchingStart) / 1000)
      const m = Math.floor(diff / 60)
      const s = diff % 60
      setWatchingElapsed(`${m}:${s.toString().padStart(2, '0')}`)
    }, 1000)
    return () => clearInterval(interval)
  }, [watching, watchingStart])

  // Inicia modo Assistindo
  const startWatching = useCallback(() => {
    if (!watchingName.trim()) return
    setSource(watchingName.trim())
    setWatchingStart(Date.now())
    setWatching(true)
  }, [watchingName])

  // Para modo Assistindo e mostra resumo
  const stopWatching = useCallback(() => {
    const sessionWords = words.filter(w => w.createdAt >= watchingStart && w.source === source)
    setSummaryWords(sessionWords)
    setSummaryName(source)
    setWatching(false)
    setShowSummary(true)
  }, [words, watchingStart, source])

  const addWord = useCallback(() => {
    const trimmed = newWord.trim()
    if (!trimmed) return
    setWords(prev => [{
      id: uid(),
      word: trimmed,
      source: source.trim(),
      createdAt: Date.now(),
      reviewed: false,
    }, ...prev])
    setNewWord('')
    inputRef.current?.focus()
  }, [newWord, source])

  const removeWord = useCallback((id: string) => {
    setWords(prev => prev.filter(w => w.id !== id))
  }, [])

  const toggleReviewed = useCallback((id: string) => {
    setWords(prev => prev.map(w => w.id === id ? { ...w, reviewed: !w.reviewed } : w))
  }, [])

  const handleSearch = useCallback((word: string) => {
    onSearchWord(word)
    // Em telas menores, fecha a sidebar ao pesquisar
    if (window.innerWidth < 768) setIsOpen(false)
  }, [onSearchWord])

  const clearReviewed = useCallback(() => {
    setWords(prev => prev.filter(w => !w.reviewed))
  }, [])

  const filtered = words.filter(w => {
    if (filter === 'pending') return !w.reviewed
    if (filter === 'reviewed') return w.reviewed
    return true
  })

  const pendingCount = words.filter(w => !w.reviewed).length
  const reviewedCount = words.filter(w => w.reviewed).length

  return (
    <>
      {/* Botão flutuante para abrir/fechar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        id="wordlist-toggle"
        aria-label="Lista de vocabulário"
        style={{
          position: 'fixed',
          right: isOpen ? 360 : 0,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 60,
          background: 'var(--primary)',
          color: '#fff',
          border: 'none',
          borderRadius: '12px 0 0 12px',
          padding: '14px 10px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          boxShadow: 'var(--shadow-md)',
          transition: 'right var(--transition-normal)',
          writingMode: isOpen ? undefined : 'vertical-rl',
        }}
      >
        {isOpen ? (
          <ChevronRight />
        ) : (
          <>
            <ListIcon />
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.05em' }}>
              VOCAB
            </span>
            {pendingCount > 0 && (
              <span style={{
                background: 'var(--accent)',
                color: '#fff',
                borderRadius: 'var(--radius-full)',
                padding: '2px 7px',
                fontSize: 11,
                fontWeight: 700,
                minWidth: 20,
                textAlign: 'center',
                writingMode: 'horizontal-tb',
              }}>{pendingCount}</span>
            )}
          </>
        )}
      </button>

      {/* Overlay para mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.3)',
            zIndex: 54,
            display: 'none',
          }}
          className="sidebar-overlay"
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          right: isOpen ? 0 : -360,
          top: 0,
          bottom: 0,
          width: 360,
          zIndex: 55,
          background: 'var(--bg-surface)',
          borderLeft: '1px solid var(--border-subtle)',
          boxShadow: isOpen ? '-8px 0 30px rgba(0,0,0,0.1)' : 'none',
          transition: 'right var(--transition-normal)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 20px 16px',
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 700,
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              📝 Vocabulário
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
                {words.length} palavra{words.length !== 1 ? 's' : ''}
              </span>
              <button
                onClick={() => setShowStats(!showStats)}
                id="stats-toggle"
                title="Estatísticas"
                style={{
                  background: showStats ? 'var(--primary)' : 'var(--bg-elevated)',
                  border: `1px solid ${showStats ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  borderRadius: 8,
                  padding: '5px 8px',
                  cursor: 'pointer',
                  color: showStats ? '#fff' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: 14,
                  transition: 'all var(--transition-fast)',
                }}
              >
                📊
              </button>
            </div>
          </div>

          {/* Modo Assistindo */}
          {watching ? (
            <div style={{
              marginBottom: 10,
              background: 'hsla(var(--primary-h), var(--primary-s), 58%, 0.08)',
              border: '1px solid hsla(var(--primary-h), var(--primary-s), 58%, 0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              animation: 'pulse-ring 3s ease-in-out infinite',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'hsl(0, 80%, 55%)', display: 'inline-block' }} />
                  Assistindo
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{watchingElapsed}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>📺 {source}</span>
                <button
                  onClick={stopWatching}
                  id="stop-watching"
                  style={{
                    background: 'var(--accent)', border: 'none',
                    borderRadius: 'var(--radius-full)', padding: '4px 12px',
                    color: '#fff', fontSize: 11, fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'var(--font-sans)',
                  }}
                >Parar</button>
              </div>
            </div>
          ) : (
            <div style={{ marginBottom: 10, display: 'flex', gap: 6 }}>
              <input
                type="text"
                placeholder="📺 Nome da série ou filme..."
                value={watchingName}
                onChange={e => setWatchingName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') startWatching() }}
                id="watching-name-input"
                style={{
                  flex: 1,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  color: 'var(--text-primary)',
                  fontSize: 12,
                  outline: 'none',
                  fontFamily: 'var(--font-sans)',
                  transition: 'border-color var(--transition-fast)',
                }}
                onFocus={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
              />
              <button
                onClick={startWatching}
                disabled={!watchingName.trim()}
                id="start-watching"
                title="Iniciar modo Assistindo"
                style={{
                  background: watchingName.trim() ? 'var(--primary)' : 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  color: watchingName.trim() ? '#fff' : 'var(--text-muted)',
                  fontSize: 12, fontWeight: 600,
                  cursor: watchingName.trim() ? 'pointer' : 'default',
                  fontFamily: 'var(--font-sans)',
                  transition: 'all var(--transition-fast)',
                  whiteSpace: 'nowrap',
                }}
              >▶ Assistir</button>
            </div>
          )}

          {/* Input rápido */}
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              ref={inputRef}
              type="text"
              placeholder="Adicionar palavra rápido..."
              value={newWord}
              onChange={e => setNewWord(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addWord() }}
              id="quick-add-input"
              style={{
                flex: 1,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 12px',
                color: 'var(--text-primary)',
                fontSize: 14,
                outline: 'none',
                fontFamily: 'var(--font-sans)',
                transition: 'border-color var(--transition-fast)',
              }}
              onFocus={e => e.currentTarget.style.borderColor = 'var(--primary)'}
              onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
            />
            <button
              onClick={addWord}
              disabled={!newWord.trim()}
              id="quick-add-button"
              aria-label="Adicionar palavra"
              style={{
                background: 'var(--primary)',
                border: 'none',
                color: '#fff',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 14px',
                cursor: newWord.trim() ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                opacity: newWord.trim() ? 1 : 0.4,
                transition: 'all var(--transition-fast)',
              }}
            >
              <PlusIcon />
            </button>
          </div>
        </div>

        {/* Conteúdo condicional: Stats ou Lista */}
        {showStats ? (
          <StatsPanel
            words={words}
            onClose={() => setShowStats(false)}
            onImportWords={(imported) => setWords(prev => [...imported, ...prev])}
          />
        ) : (
          <>
            {/* Filtros + Flashcard */}
            <div style={{
              display: 'flex',
              gap: 4,
              padding: '10px 20px',
              borderBottom: '1px solid var(--border-subtle)',
              alignItems: 'center',
            }}>
              <button
                onClick={() => setShowFlashcard(true)}
                disabled={words.filter(w => !w.reviewed).length === 0}
                id="flashcard-trigger"
                title="Modo Flashcard"
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '6px 10px',
                  cursor: words.filter(w => !w.reviewed).length > 0 ? 'pointer' : 'default',
                  color: 'var(--text-muted)',
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  transition: 'all var(--transition-fast)',
                  opacity: words.filter(w => !w.reviewed).length > 0 ? 1 : 0.4,
                  fontFamily: 'var(--font-sans)',
                  flexShrink: 0,
                }}
              >
                🃏
              </button>
              {[
                { key: 'all' as const, label: 'Todas', count: words.length },
                { key: 'pending' as const, label: 'Pendentes', count: pendingCount },
                { key: 'reviewed' as const, label: 'Revisadas', count: reviewedCount },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  style={{
                    flex: 1,
                    background: filter === f.key ? 'hsla(var(--primary-h), var(--primary-s), 58%, 0.1)' : 'transparent',
                    color: filter === f.key ? 'var(--primary)' : 'var(--text-muted)',
                    border: filter === f.key ? '1px solid hsla(var(--primary-h), var(--primary-s), 58%, 0.2)' : '1px solid transparent',
                    borderRadius: 'var(--radius-sm)',
                    padding: '6px 8px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {f.label} ({f.count})
                </button>
              ))}
            </div>

            {/* Lista de palavras */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '8px 12px',
            }}>
              {filtered.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: 'var(--text-muted)',
                }}>
                  <p style={{ fontSize: 32, margin: '0 0 8px' }}>📚</p>
                  <p style={{ fontSize: 13, margin: 0, lineHeight: 1.5 }}>
                    {filter === 'all'
                      ? 'Nenhuma palavra salva.\nAdicione palavras enquanto assiste!'
                      : filter === 'pending'
                        ? 'Nenhuma palavra pendente!'
                        : 'Nenhuma palavra revisada ainda.'}
                  </p>
                </div>
              )}

              {filtered.map(word => (
                <div
                  key={word.id}
                  className="animate-fade-in"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 10px',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: 4,
                    background: word.reviewed ? 'hsla(140, 50%, 45%, 0.06)' : 'transparent',
                    transition: 'background var(--transition-fast)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  {/* Checkbox revisão */}
                  <button
                    onClick={() => toggleReviewed(word.id)}
                    aria-label={word.reviewed ? 'Marcar como não revisada' : 'Marcar como revisada'}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      border: word.reviewed
                        ? '2px solid hsl(140, 55%, 45%)'
                        : '2px solid var(--border-strong)',
                      background: word.reviewed ? 'hsl(140, 55%, 45%)' : 'transparent',
                      color: '#fff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'all var(--transition-fast)',
                      padding: 0,
                    }}
                  >
                    {word.reviewed && <CheckIcon />}
                  </button>

                  {/* Conteúdo */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: word.reviewed ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: word.reviewed ? 'line-through' : 'none',
                      display: 'block',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>{word.word}</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 }}>
                      {word.source && (
                        <span style={{
                          fontSize: 10,
                          color: 'var(--primary)',
                          background: 'hsla(var(--primary-h), var(--primary-s), 58%, 0.08)',
                          padding: '1px 6px',
                          borderRadius: 'var(--radius-full)',
                          fontWeight: 500,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 120,
                        }}>📺 {word.source}</span>
                      )}
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                        {timeAgo(word.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Ações */}
                  <button
                    onClick={() => handleSearch(word.word)}
                    aria-label={`Pesquisar ${word.word}`}
                    title="Pesquisar"
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 8,
                      padding: '6px 8px',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'all var(--transition-fast)',
                      flexShrink: 0,
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.color = 'var(--primary)'
                      e.currentTarget.style.borderColor = 'var(--primary)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.color = 'var(--text-muted)'
                      e.currentTarget.style.borderColor = 'var(--border-subtle)'
                    }}
                  >
                    <SearchSmall />
                  </button>

                  <button
                    onClick={() => removeWord(word.id)}
                    aria-label={`Remover ${word.word}`}
                    title="Remover"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '6px',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'color var(--transition-fast)',
                      flexShrink: 0,
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>

            {/* Footer com ação de limpar revisadas */}
            {reviewedCount > 0 && (
              <div style={{
                padding: '12px 20px',
                borderTop: '1px solid var(--border-subtle)',
              }}>
                <button
                  onClick={clearReviewed}
                  id="clear-reviewed-button"
                  style={{
                    width: '100%',
                    background: 'hsla(var(--accent-h), 82%, 56%, 0.08)',
                    border: '1px solid hsla(var(--accent-h), 82%, 56%, 0.15)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '10px',
                    color: 'var(--accent)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  🗑 Limpar {reviewedCount} revisada{reviewedCount !== 1 ? 's' : ''}
                </button>
              </div>
            )}
          </>
        )}
      </aside>

      {/* Flashcard overlay */}
      {showFlashcard && (
        <FlashcardMode
          words={words}
          sourceLang={sourceLang}
          selectedLangs={selectedLangs}
          onClose={() => setShowFlashcard(false)}
          onMarkReviewed={toggleReviewed}
        />
      )}

      {/* Resumo da sessão Assistindo */}
      {showSummary && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 24,
          animation: 'fadeIn 0.3s ease',
        }}>
          <div className="animate-fade-in-up" style={{
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-lg)',
            padding: '32px',
            maxWidth: 420,
            width: '100%',
            maxHeight: '80vh',
            overflowY: 'auto',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>
              {summaryWords.length >= 10 ? '🏆' : summaryWords.length >= 5 ? '🎬' : summaryWords.length > 0 ? '📺' : '😴'}
            </div>

            <h2 style={{
              margin: '0 0 6px', fontSize: 22, fontWeight: 700,
              color: 'var(--text-primary)',
            }}>
              Sessão encerrada!
            </h2>

            <p style={{ margin: '0 0 20px', fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {summaryWords.length > 0 ? (
                <>Você aprendeu <strong style={{ color: 'var(--primary)' }}>{summaryWords.length}</strong> palavra{summaryWords.length !== 1 ? 's' : ''} assistindo <strong style={{ color: 'var(--primary)' }}>{summaryName}</strong></>
              ) : (
                <>Nenhuma palavra adicionada durante <strong style={{ color: 'var(--primary)' }}>{summaryName}</strong>.<br />Tente novamente na próxima sessão!</>
              )}
            </p>

            {/* Lista de palavras da sessão */}
            {summaryWords.length > 0 && (
              <div style={{
                background: 'var(--bg-elevated)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                padding: '12px 16px',
                marginBottom: 20,
                textAlign: 'left',
              }}>
                <p style={{
                  margin: '0 0 8px', fontSize: 10, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  color: 'var(--text-muted)',
                }}>Palavras desta sessão</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {summaryWords.map(w => (
                    <span key={w.id} style={{
                      background: 'hsla(var(--primary-h), var(--primary-s), 58%, 0.1)',
                      color: 'var(--primary)',
                      border: '1px solid hsla(var(--primary-h), var(--primary-s), 58%, 0.15)',
                      borderRadius: 'var(--radius-full)',
                      padding: '4px 12px',
                      fontSize: 13,
                      fontWeight: 500,
                    }}>{w.word}</span>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setShowSummary(false)}
              id="close-summary"
              style={{
                background: 'var(--primary)', color: '#fff', border: 'none',
                borderRadius: 'var(--radius-full)', padding: '12px 28px',
                fontSize: 14, fontWeight: 600, cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
              }}
            >Fechar</button>
          </div>
        </div>
      )}
    </>
  )
}
