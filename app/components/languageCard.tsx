'use client'

import { useState } from 'react'

interface TranslationResult {
  lang: string
  langName: string
  translation: string
  definition: string | null
  synonyms: string[]
  example: string | null
  error?: string
}

// Bandeiras emoji por código de idioma
const langFlags: Record<string, string> = {
  en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', de: '🇩🇪', it: '🇮🇹', pt: '🇧🇷',
  ja: '🇯🇵', ko: '🇰🇷', zh: '🇨🇳', ru: '🇷🇺', ar: '🇸🇦', hi: '🇮🇳',
  nl: '🇳🇱', sv: '🇸🇪', pl: '🇵🇱', tr: '🇹🇷', da: '🇩🇰', no: '🇳🇴',
  fi: '🇫🇮', el: '🇬🇷', he: '🇮🇱', th: '🇹🇭', vi: '🇻🇳', uk: '🇺🇦',
  cs: '🇨🇿', ro: '🇷🇴', hu: '🇭🇺', id: '🇮🇩',
}

// Cores únicas por idioma (hue)
const langHues: Record<string, number> = {
  en: 220, es: 35, fr: 240, de: 50, it: 140, pt: 120,
  ja: 350, ko: 280, zh: 10, ru: 200, ar: 160, hi: 30,
  nl: 25, sv: 55, pl: 340, tr: 5, da: 0, no: 210,
  fi: 190, el: 170, he: 270, th: 300, vi: 45, uk: 60,
  cs: 230, ro: 250, hu: 130, id: 150,
}

// Label de seção reutilizável
const SectionLabel = ({ children }: { children: string }) => (
  <span style={{
    fontSize: 10,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: 'var(--text-muted)',
    display: 'block',
    marginBottom: 6,
  }}>{children}</span>
)

export default function LanguageCard({ result, index, heartMode = false }: { result: TranslationResult; index: number; heartMode?: boolean }) {
  const heartEmojis = ['❤️', '💖', '💕', '💗', '💘', '💝', '🩷', '💓', '💞', '🥰']
  const flag = heartMode ? heartEmojis[index % heartEmojis.length] : (langFlags[result.lang] ?? '🌐')
  const hue = heartMode ? 340 : (langHues[result.lang] ?? 200)
  const delay = index * 0.08
  const [copied, setCopied] = useState(false)

  // Copia tradução para clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(result.translation)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // Card de erro
  if (result.error) {
    return (
      <div className="animate-fade-in-up" style={{
        animationDelay: `${delay}s`,
        background: 'var(--bg-surface)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)',
        padding: 24,
        opacity: 0.6,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span style={{ fontSize: 28 }}>{flag}</span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 15 }}>{result.langName}</span>
        </div>
        <p style={{ color: 'var(--accent)', fontSize: 13, margin: 0 }}>⚠ {result.error}</p>
      </div>
    )
  }

  return (
    <div
      className="animate-fade-in-up"
      style={{
        animationDelay: `${delay}s`,
        background: 'var(--bg-surface)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)',
        padding: 0,
        overflow: 'hidden',
        transition: 'all var(--transition-fast)',
        cursor: 'default',
        boxShadow: 'var(--shadow-sm)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)'
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)'
        e.currentTarget.style.borderColor = `hsla(${hue}, 70%, 55%, 0.3)`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
        e.currentTarget.style.borderColor = 'var(--border-subtle)'
      }}
    >
      {/* Barra de cor superior */}
      <div style={{
        height: 4,
        background: `linear-gradient(90deg, hsl(${hue}, 70%, 55%), hsl(${hue + 40}, 65%, 60%))`,
      }} />

      <div style={{ padding: '20px 24px' }}>
        {/* Header: bandeira + nome + copiar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <span style={{
            fontSize: 32,
            lineHeight: 1,
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
          }}>{flag}</span>
          <div style={{ flex: 1 }}>
            <h3 style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--text-primary)',
              letterSpacing: '-0.01em',
            }}>{result.langName}</h3>
            <span style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontWeight: 500,
            }}>{result.lang}</span>
          </div>
          {/* Botão copiar */}
          <button
            onClick={handleCopy}
            aria-label="Copiar tradução"
            title={copied ? 'Copiado!' : 'Copiar tradução'}
            style={{
              background: copied ? 'hsl(140, 55%, 45%)' : 'var(--bg-elevated)',
              border: `1px solid ${copied ? 'hsl(140, 55%, 45%)' : 'var(--border-subtle)'}`,
              borderRadius: 8,
              padding: '6px 8px',
              cursor: 'pointer',
              color: copied ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 500,
              transition: 'all var(--transition-fast)',
              flexShrink: 0,
              fontFamily: 'var(--font-sans)',
            }}
          >
            {copied ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>
            )}
            {copied ? 'Copiado!' : ''}
          </button>
        </div>

        {/* Tradução principal */}
        <p style={{
          margin: '0 0 4px',
          fontSize: 22,
          fontWeight: 600,
          lineHeight: 1.3,
          wordBreak: 'break-word',
        }}>
          <span style={{ color: `hsl(${hue}, 70%, 55%)` }}>{result.translation}</span>
        </p>

        {/* Sinônimos */}
        {result.synonyms.length > 0 && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 6,
            marginTop: 10,
            marginBottom: 4,
          }}>
            <SectionLabel>Sinônimos</SectionLabel>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, width: '100%' }}>
              {result.synonyms.map((syn, i) => (
                <span key={i} style={{
                  display: 'inline-block',
                  background: `hsla(${hue}, 60%, 55%, 0.1)`,
                  color: `hsl(${hue}, 60%, 50%)`,
                  border: `1px solid hsla(${hue}, 60%, 55%, 0.15)`,
                  borderRadius: 'var(--radius-full)',
                  padding: '3px 12px',
                  fontSize: 12,
                  fontWeight: 500,
                  letterSpacing: '0.01em',
                }}>{syn}</span>
              ))}
            </div>
          </div>
        )}

        {/* Definição */}
        {result.definition && (
          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 14px',
            marginTop: 12,
            border: '1px solid var(--border-subtle)',
          }}>
            <SectionLabel>Definição</SectionLabel>
            <p style={{
              margin: 0,
              fontSize: 13,
              lineHeight: 1.6,
              color: 'var(--text-secondary)',
            }}>{result.definition}</p>
          </div>
        )}

        {/* Exemplo */}
        {result.example && (
          <div style={{
            marginTop: 12,
            padding: '10px 14px',
            borderLeft: `3px solid hsl(${hue}, 65%, 55%)`,
            background: `hsla(${hue}, 50%, 55%, 0.04)`,
            borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
          }}>
            <SectionLabel>Exemplo</SectionLabel>
            <p style={{
              margin: 0,
              fontSize: 13,
              fontStyle: 'italic',
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
            }}>"{result.example}"</p>
          </div>
        )}
      </div>
    </div>
  )
}
