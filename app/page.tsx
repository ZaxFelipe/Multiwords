'use client'

import { useState, useCallback, useEffect } from 'react'
import SearchBar from './components/searchBar'
import LanguageCard from './components/languageCard'
import LanguageSettings from './components/languageSettings'
import WordList from './components/wordList'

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
                Resultados para <strong style={{ color: 'var(--primary)' }}>"{lastQuery}"</strong>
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
            }}>🌍</div>
            <h1 style={{
              fontSize: 28,
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: '0 0 10px',
              letterSpacing: '-0.02em',
            }}>MultiWords</h1>
            <p style={{
              fontSize: 16,
              color: 'var(--text-secondary)',
              maxWidth: 400,
              margin: 0,
              lineHeight: 1.6,
            }}>
              Pesquise qualquer palavra, frase ou expressão e veja a tradução em múltiplos idiomas simultaneamente.
            </p>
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
              <LanguageCard key={result.lang} result={result} index={i} />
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
        MultiWords · Traduções via MyMemory API
      </footer>
    </div>
  )
}
