'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import SearchBar from './components/searchBar'
import LanguageCard from './components/languageCard'
import LanguageSettings from './components/languageSettings'
import WordList from './components/wordList'

const descriptions = [
  { text: 'Pesquise qualquer palavra, frase ou expressão e veja a tradução em múltiplos idiomas simultaneamente.', lang: 'Português' },
  { text: 'Search any word, phrase or expression and see translations in multiple languages simultaneously.', lang: 'English' },
  { text: 'Busca cualquier palabra, frase o expresión y ve traducciones en múltiples idiomas simultáneamente.', lang: 'Español' },
  { text: 'Recherchez un mot, une phrase ou une expression et voyez les traductions dans plusieurs langues simultanément.', lang: 'Français' },
  { text: 'Suchen Sie nach einem Wort, einer Phrase oder einem Ausdruck und sehen Sie Übersetzungen in mehreren Sprachen gleichzeitig.', lang: 'Deutsch' },
  { text: 'Cerca qualsiasi parola, frase o espressione e vedi le traduzioni in più lingue contemporaneamente.', lang: 'Italiano' },
  { text: '任意の単語、フレーズ、または表現を検索して、複数の言語の翻訳を同時に確認できます。', lang: '日本語' },
  { text: 'Найдите любое слово, фразу или выражение и смотрите переводы на нескольких языках одновременно.', lang: 'Русский' },
  { text: '어떤 단어, 구문 또는 표현이든 검색하여 여러 언어로 동시에 번역을 확인하세요.', lang: '한국어' },
]

function RotatingDescription() {
  const [displayIndex, setDisplayIndex] = useState(0)
  // phase: 'idle' | 'exit' | 'enter'
  const [phase, setPhase] = useState<'idle' | 'exit' | 'enter'>('idle')

  useEffect(() => {
    const interval = setInterval(() => {
      // Phase 1: slide current text up and fade out
      setPhase('exit')

      // Phase 2: after exit animation, swap text and start enter
      setTimeout(() => {
        setDisplayIndex(prev => (prev + 1) % descriptions.length)
        setPhase('enter')
      }, 420)

      // Phase 3: after a tiny frame for the browser to apply 'enter' position, go to idle to animate in
      setTimeout(() => {
        setPhase('idle')
      }, 460)
    }, 3500)

    return () => clearInterval(interval)
  }, [])

  const getTransform = () => {
    switch (phase) {
      case 'exit': return 'translateY(-30px)'
      case 'enter': return 'translateY(30px)'
      case 'idle': return 'translateY(0)'
    }
  }

  const getOpacity = () => {
    return phase === 'idle' ? 1 : 0
  }

  const getTransition = () => {
    if (phase === 'enter') return 'none'
    return 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease'
  }

  return (
    <div style={{
      overflow: 'hidden',
      minHeight: 100,
      position: 'relative',
      maxWidth: 420,
      margin: '0 auto',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div
        style={{
          transition: getTransition(),
          transform: getTransform(),
          opacity: getOpacity(),
          width: '100%',
        }}
      >
        <p style={{
          fontSize: 16,
          color: 'var(--text-secondary)',
          maxWidth: 400,
          margin: '0 auto',
          lineHeight: 1.6,
          textAlign: 'center',
        }}>
          {descriptions[displayIndex].text}
        </p>
        <span style={{
          display: 'block',
          marginTop: 8,
          fontSize: 12,
          color: 'var(--primary)',
          fontWeight: 600,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          textAlign: 'center',
          opacity: 0.8,
        }}>
          {descriptions[displayIndex].lang}
        </span>
      </div>
    </div>
  )
}

interface TranslationResult {
  lang: string
  langName: string
  translation: string
  definition: string | null
  synonyms: string[]
  example: string | null
  error?: string
}

// Idiomas padrão iniciais
const defaultLangs = ['en', 'es', 'fr', 'de', 'it', 'ja']

export default function HomePage() {
  const [results, setResults] = useState<TranslationResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [lastQuery, setLastQuery] = useState('')
  const [selectedLangs, setSelectedLangs] = useState<string[]>(defaultLangs)
  const [sourceLang, setSourceLang] = useState('pt')
  const [hasSearched, setHasSearched] = useState(false)
  const [heartMode, setHeartMode] = useState(false)

  // Restaura idiomas e idioma de origem salvos
  useEffect(() => {
    const saved = localStorage.getItem('mw-langs')
    if (saved) {
      try { setSelectedLangs(JSON.parse(saved)) } catch { /* ignora */ }
    }
    const savedSource = localStorage.getItem('mw-source-lang')
    if (savedSource) setSourceLang(savedSource)
  }, [])

  // Persiste idiomas e idioma de origem
  useEffect(() => {
    localStorage.setItem('mw-langs', JSON.stringify(selectedLangs))
  }, [selectedLangs])

  useEffect(() => {
    localStorage.setItem('mw-source-lang', sourceLang)
  }, [sourceLang])

  const handleSearch = useCallback(async (query: string) => {
    if (!selectedLangs.length) return

    // 🥚 Easter egg
    const q = query.trim().toLowerCase()
    if (q === 'elly' || q === 'boboca') {
      setHeartMode(true)
    } else {
      setHeartMode(false)
    }

    setIsLoading(true)
    setLastQuery(query)
    setHasSearched(true)
    setResults([])

    try {
      // Filtra o idioma de origem da lista de destinos
      const targetLangs = selectedLangs.filter(l => l !== sourceLang)
      if (!targetLangs.length) return

      const params = new URLSearchParams({
        q: query,
        from: sourceLang,
        langs: targetLangs.join(','),
      })
      const res = await fetch(`/api/translate?${params}`)
      const data = await res.json()

      if (data.error) {
        console.error('API error:', data.error)
        return
      }

      setResults(data.results ?? [])
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [selectedLangs, sourceLang])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SearchBar onSearch={handleSearch} isLoading={isLoading} sourceLang={sourceLang} onChangeSourceLang={setSourceLang} />
      <WordList onSearchWord={handleSearch} sourceLang={sourceLang} selectedLangs={selectedLangs} />

      <main style={{
        flex: 1,
        maxWidth: 960,
        width: '100%',
        margin: '0 auto',
        padding: '8px 20px 40px',
      }}>
        {/* Toolbar: seletor de idiomas */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div>
            {lastQuery && (
              <p className="animate-fade-in" style={{
                margin: 0,
                fontSize: 14,
                color: 'var(--text-muted)',
              }}>
                {heartMode ? '💕 ' : ''}Resultados para <strong style={{ color: heartMode ? '#e84393' : 'var(--primary)' }}>"{lastQuery}"{heartMode ? ' 💕' : ''}</strong>
              </p>
            )}
          </div>
          <LanguageSettings selectedLangs={selectedLangs} onChangeLangs={setSelectedLangs} />
        </div>

        {/* Estado vazio */}
        {!hasSearched && !isLoading && (
          <div className="animate-fade-in" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '80px 20px',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: 64,
              marginBottom: 20,
              filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))',
              animation: 'pulse-ring 3s ease-in-out infinite',
            }}>{heartMode ? '💖' : '🌍'}</div>
            <h1 style={{
              fontSize: 28,
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: '0 0 10px',
              letterSpacing: '-0.02em',
            }}>{heartMode ? '💕 MultiWords 💕' : 'MultiWords'}</h1>
            <RotatingDescription />
          </div>
        )}

        {/* Loading skeletons */}
        {isLoading && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
          }}>
            {selectedLangs.map((_, i) => (
              <div key={i} className="animate-fade-in-up" style={{
                animationDelay: `${i * 0.06}s`,
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                padding: 24,
              }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                  <div className="skeleton" style={{ width: 36, height: 36, borderRadius: '50%' }} />
                  <div>
                    <div className="skeleton" style={{ width: 80, height: 14, marginBottom: 6 }} />
                    <div className="skeleton" style={{ width: 30, height: 10 }} />
                  </div>
                </div>
                <div className="skeleton" style={{ width: '80%', height: 24, marginBottom: 12 }} />
                <div className="skeleton" style={{ width: '100%', height: 50 }} />
              </div>
            ))}
          </div>
        )}

        {/* Grid de cards */}
        {!isLoading && results.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
          }}>
            {results.map((result, i) => (
              <LanguageCard key={result.lang} result={result} index={i} heartMode={heartMode} />
            ))}
          </div>
        )}

        {/* Sem resultados */}
        {!isLoading && hasSearched && results.length === 0 && !lastQuery && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: 60 }}>
            Nenhum resultado encontrado.
          </p>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '20px',
        color: 'var(--text-muted)',
        fontSize: 12,
        borderTop: '1px solid var(--border-subtle)',
      }}>
        {heartMode ? '💖 MultiWords · Feito com muito amor 💖' : 'MultiWords · Traduções via MyMemory API'}
      </footer>
    </div>
  )
}
