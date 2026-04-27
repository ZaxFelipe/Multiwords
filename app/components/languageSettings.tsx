'use client'

import { useState } from 'react'

interface LanguageOption {
  code: string
  name: string
  flag: string
}

const allLanguages: LanguageOption[] = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'sv', name: 'Svenska', flag: '🇸🇪' },
  { code: 'pl', name: 'Polski', flag: '🇵🇱' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'da', name: 'Dansk', flag: '🇩🇰' },
  { code: 'no', name: 'Norsk', flag: '🇳🇴' },
  { code: 'fi', name: 'Suomi', flag: '🇫🇮' },
  { code: 'el', name: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'he', name: 'עברית', flag: '🇮🇱' },
  { code: 'th', name: 'ไทย', flag: '🇹🇭' },
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'uk', name: 'Українська', flag: '🇺🇦' },
  { code: 'cs', name: 'Čeština', flag: '🇨🇿' },
  { code: 'ro', name: 'Română', flag: '🇷🇴' },
  { code: 'hu', name: 'Magyar', flag: '🇭🇺' },
  { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' },
]

interface Props {
  selectedLangs: string[]
  onChangeLangs: (langs: string[]) => void
}

export default function LanguageSettings({ selectedLangs, onChangeLangs }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [filter, setFilter] = useState('')

  const toggleLang = (code: string) => {
    const updated = selectedLangs.includes(code)
      ? selectedLangs.filter(l => l !== code)
      : [...selectedLangs, code]
    onChangeLangs(updated)
  }

  const filtered = allLanguages.filter(l =>
    l.name.toLowerCase().includes(filter.toLowerCase()) ||
    l.code.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      {/* Botão toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        id="language-settings-toggle"
        aria-label="Configurar idiomas"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-full)',
          padding: '10px 18px',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 14,
          fontWeight: 500,
          transition: 'all var(--transition-fast)',
          boxShadow: 'var(--shadow-sm)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--primary)'
          e.currentTarget.style.color = 'var(--primary)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--border-subtle)'
          e.currentTarget.style.color = 'var(--text-secondary)'
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10A15.3 15.3 0 0112 2z" />
        </svg>
        {selectedLangs.length} idioma{selectedLangs.length !== 1 ? 's' : ''}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" style={{
          transform: isOpen ? 'rotate(180deg)' : 'none',
          transition: 'transform var(--transition-fast)',
        }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Overlay para fechar */}
          <div
            onClick={() => setIsOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 98,
            }}
          />
          <div
            className="animate-slide-down"
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              zIndex: 99,
              width: 320,
              maxHeight: 420,
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Filtro */}
            <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
              <input
                type="text"
                placeholder="Filtrar idiomas..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
                id="language-filter-input"
                style={{
                  width: '100%',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  color: 'var(--text-primary)',
                  fontSize: 13,
                  outline: 'none',
                  fontFamily: 'var(--font-sans)',
                }}
              />
            </div>

            {/* Lista */}
            <div style={{ overflowY: 'auto', padding: '8px' }}>
              {filtered.map(lang => {
                const active = selectedLangs.includes(lang.code)
                return (
                  <button
                    key={lang.code}
                    onClick={() => toggleLang(lang.code)}
                    id={`lang-option-${lang.code}`}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      background: active ? 'hsla(var(--primary-h), var(--primary-s), 58%, 0.1)' : 'transparent',
                      color: active ? 'var(--primary)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: active ? 600 : 400,
                      textAlign: 'left',
                      transition: 'all var(--transition-fast)',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{lang.flag}</span>
                    <span style={{ flex: 1 }}>{lang.name}</span>
                    <span style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                    }}>{lang.code}</span>
                    {active && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
