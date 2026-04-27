'use client'

import { useState, useRef, useEffect } from 'react'
import { useTheme } from './themeProvider'

interface SearchBarProps {
  onSearch: (query: string) => void
  isLoading: boolean
  sourceLang: string
  onChangeSourceLang: (lang: string) => void
}

// Idiomas disponíveis como fonte
const sourceLanguages = [
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
]

// Ícones SVG
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </svg>
)

const ThemeIcon = ({ theme }: { theme: string }) => (
  theme === 'dark' ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  )
)

export default function SearchBar({ onSearch, isLoading, sourceLang, onChangeSourceLang }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [showLangPicker, setShowLangPicker] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { theme, toggleTheme } = useTheme()

  // Foca o input ao montar
  useEffect(() => { inputRef.current?.focus() }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    onSearch(query.trim())
  }

  const currentSource = sourceLanguages.find(l => l.code === sourceLang) ?? sourceLanguages[0]

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      padding: '16px 20px',
    }}>
      <div className="glass" style={{
        maxWidth: 720,
        margin: '0 auto',
        borderRadius: 'var(--radius-lg)',
        padding: '6px',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        alignItems: 'center',
        gap: 4,
      }}>
        {/* Seletor de idioma de origem */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowLangPicker(!showLangPicker)}
            id="source-lang-toggle"
            aria-label="Selecionar idioma de origem"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-full)',
              padding: '8px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 500,
              color: 'var(--text-secondary)',
              transition: 'all var(--transition-fast)',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-sans)',
            }}
          >
            <span style={{ fontSize: 18 }}>{currentSource.flag}</span>
            <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {currentSource.code}
            </span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" style={{
              transform: showLangPicker ? 'rotate(180deg)' : 'none',
              transition: 'transform var(--transition-fast)',
            }}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {/* Dropdown de idiomas de origem */}
          {showLangPicker && (
            <>
              <div onClick={() => setShowLangPicker(false)} style={{ position: 'fixed', inset: 0, zIndex: 98 }} />
              <div
                className="animate-slide-down"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  zIndex: 99,
                  width: 200,
                  maxHeight: 300,
                  overflowY: 'auto',
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-lg)',
                  padding: 6,
                }}
              >
                {sourceLanguages.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => { onChangeSourceLang(lang.code); setShowLangPicker(false) }}
                    id={`source-lang-${lang.code}`}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 10px',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      background: sourceLang === lang.code ? 'hsla(var(--primary-h), var(--primary-s), 58%, 0.12)' : 'transparent',
                      color: sourceLang === lang.code ? 'var(--primary)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: sourceLang === lang.code ? 600 : 400,
                      textAlign: 'left',
                      transition: 'all var(--transition-fast)',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{lang.flag}</span>
                    <span style={{ flex: 1 }}>{lang.name}</span>
                    {sourceLang === lang.code && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Campo de pesquisa */}
        <form onSubmit={handleSubmit} style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <input
            ref={inputRef}
            id="search-input"
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Pesquisar palavra, frase ou expressão..."
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: 16,
              padding: '12px 8px',
              fontFamily: 'var(--font-sans)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); inputRef.current?.focus() }}
              aria-label="Limpar pesquisa"
              id="clear-button"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '8px',
                fontSize: 18,
                lineHeight: 1,
                transition: 'color var(--transition-fast)',
              }}
            >
              ✕
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            aria-label="Pesquisar"
            id="search-button"
            style={{
              background: isLoading ? 'var(--text-muted)' : 'var(--primary)',
              border: 'none',
              color: '#fff',
              padding: '10px 14px',
              cursor: isLoading ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              borderRadius: 'var(--radius-full)',
              transition: 'all var(--transition-fast)',
              opacity: !query.trim() ? 0.5 : 1,
            }}
          >
            <SearchIcon />
          </button>
        </form>

        {/* Botão tema */}
        <button
          onClick={toggleTheme}
          aria-label="Alternar tema"
          id="theme-toggle"
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-full)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all var(--transition-fast)',
            flexShrink: 0,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'var(--primary)'
            e.currentTarget.style.color = '#fff'
            e.currentTarget.style.borderColor = 'var(--primary)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'var(--bg-elevated)'
            e.currentTarget.style.color = 'var(--text-secondary)'
            e.currentTarget.style.borderColor = 'var(--border-subtle)'
          }}
        >
          <ThemeIcon theme={theme} />
        </button>
      </div>
    </header>
  )
}
