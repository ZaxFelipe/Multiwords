import { NextRequest } from 'next/server'

interface TranslationResult {
  lang: string
  langName: string
  translation: string
  definition: string | null
  synonyms: string[]
  example: string | null
  error?: string
}

// Mapa de códigos → nomes legíveis
const langNames: Record<string, string> = {
  en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch',
  it: 'Italiano', pt: 'Português', ja: '日本語', ko: '한국어',
  zh: '中文', ru: 'Русский', ar: 'العربية', hi: 'हिन्दी',
  nl: 'Nederlands', sv: 'Svenska', pl: 'Polski', tr: 'Türkçe',
  da: 'Dansk', no: 'Norsk', fi: 'Suomi', el: 'Ελληνικά',
  he: 'עברית', th: 'ไทย', vi: 'Tiếng Việt', uk: 'Українська',
  cs: 'Čeština', ro: 'Română', hu: 'Magyar', id: 'Bahasa Indonesia',
}

// Dados extraídos do dicionário inglês
interface DictData {
  definition: string | null
  synonyms: string[]
  example: string | null
}

// Traduz via MyMemory
const translate = async (text: string, from: string, to: string): Promise<string> => {
  if (!text.trim() || from === to) return text
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`)
  const data = await res.json()
  return data.responseData?.translatedText ?? ''
}

// Busca dados ricos do dicionário inglês (definição, sinônimos, exemplo)
const fetchDictData = async (word: string): Promise<DictData> => {
  const empty: DictData = { definition: null, synonyms: [], example: null }
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
      { signal: AbortSignal.timeout(5000) }
    )
    if (!res.ok) return empty
    const data = await res.json()
    const meanings = data[0]?.meanings ?? []

    // Coleta sinônimos de todos os meanings (até 3)
    const allSynonyms: string[] = []
    for (const meaning of meanings) {
      // Sinônimos no nível do meaning
      if (meaning.synonyms?.length) {
        allSynonyms.push(...meaning.synonyms)
      }
      // Sinônimos dentro de cada definição
      for (const def of meaning.definitions ?? []) {
        if (def.synonyms?.length) {
          allSynonyms.push(...def.synonyms)
        }
      }
      if (allSynonyms.length >= 3) break
    }
    // Remove duplicatas e limita a 3
    const uniqueSynonyms = [...new Set(allSynonyms)].slice(0, 3)

    // Primeira definição
    const firstDef = meanings[0]?.definitions?.[0]

    // Busca exemplo — tenta em todas as definições
    let example: string | null = null
    for (const meaning of meanings) {
      for (const def of meaning.definitions ?? []) {
        if (def.example) { example = def.example; break }
      }
      if (example) break
    }

    return {
      definition: firstDef?.definition ?? null,
      synonyms: uniqueSynonyms,
      example,
    }
  } catch {
    return empty
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const text = searchParams.get('q')?.trim()
  const from = searchParams.get('from') ?? 'pt'
  const langs = searchParams.get('langs')?.split(',').filter(Boolean) ?? []

  if (!text) return Response.json({ error: 'Parâmetro "q" é obrigatório' }, { status: 400 })
  if (!langs.length) return Response.json({ error: 'Parâmetro "langs" é obrigatório' }, { status: 400 })

  // 1. Traduz o texto para inglês (para buscar no dicionário)
  const englishWord = from === 'en' ? text : await translate(text, from, 'en').catch(() => text)

  // 2. Busca dados do dicionário inglês
  const dict = await fetchDictData(englishWord.toLowerCase().split(' ')[0])

  // 3. Traduz cada idioma em paralelo (tradução + sinônimos + exemplo)
  const results = await Promise.allSettled(
    langs.map(async (lang): Promise<TranslationResult> => {
      try {
        // Tradução principal
        const translation = await translate(text, from, lang)

        // Traduz sinônimos para o idioma alvo
        let translatedSynonyms: string[] = []
        if (dict.synonyms.length) {
          const synonymBatch = dict.synonyms.join(' | ')
          const translated = lang === 'en' ? synonymBatch : await translate(synonymBatch, 'en', lang)
          translatedSynonyms = translated.split('|').map(s => s.trim()).filter(Boolean)
        }

        // Traduz definição
        let translatedDef: string | null = null
        if (dict.definition) {
          translatedDef = lang === 'en' ? dict.definition : await translate(dict.definition, 'en', lang)
        }

        // Traduz exemplo
        let translatedExample: string | null = null
        if (dict.example) {
          translatedExample = lang === 'en' ? dict.example : await translate(dict.example, 'en', lang)
        }

        return {
          lang,
          langName: langNames[lang] ?? lang,
          translation,
          definition: translatedDef,
          synonyms: translatedSynonyms,
          example: translatedExample,
        }
      } catch (err) {
        return {
          lang,
          langName: langNames[lang] ?? lang,
          translation: '',
          definition: null,
          synonyms: [],
          example: null,
          error: err instanceof Error ? err.message : 'Erro desconhecido',
        }
      }
    })
  )

  const data = results.map(r => (r.status === 'fulfilled' ? r.value : {
    lang: 'unknown',
    langName: 'Unknown',
    translation: '',
    definition: null,
    synonyms: [],
    example: null,
    error: r.reason?.message ?? 'Falha na requisição',
  }))

  return Response.json({ query: text, from, results: data })
}
