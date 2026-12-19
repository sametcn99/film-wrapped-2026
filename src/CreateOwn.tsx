import { useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useStory } from './context'

const skillUrl = 'https://github.com/sametcn99/film-wrapped-2026/tree/main/skills/film-wrapped'

export function CreateOwn() {
  const { t } = useStory()
  const field = useRef<HTMLTextAreaElement>(null)
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const prompt =
    t(
      'Bağlantıdaki SKILL.md dosyasını kullan. Önce yılı sor ve Letterboxd ya da başka bir platformdan izleme geçmişimi iste. Bana özel, etkileşimli bir Film Wrapped hazırla.',
      'Use SKILL.md at the link below. Ask for the year and my viewing history from Letterboxd or another platform. Then build my own interactive Film Wrapped.',
    ) +
    '\n\n' +
    skillUrl

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt)
      setStatus('copied')
    } catch {
      // The file preview or a restrictive browser may only allow a native selection.
      if (!field.current) return
      field.current.focus()
      field.current.select()
      try {
        if (document.execCommand('copy')) {
          setStatus('copied')
          return
        }
      } catch {
        /* Keep the text selected for manual copying. */
      }
      setStatus('manual')
    }
  }

  return (
    <div className="create-own">
      <label htmlFor="skill-prompt">
        {t('Bu prompt’u kopyalayıp kodlama ajanına yapıştır.', 'Copy this prompt into your coding agent.')}
      </label>
      <textarea
        id="skill-prompt"
        ref={field}
        spellCheck={false}
        readOnly
        value={prompt}
        onFocus={(e) => e.currentTarget.select()}
      />
      <div className="create-actions">
        <button className="copy-prompt" type="button" onClick={copy} aria-live="polite">
          {status === 'copied' ? <Check size={17} /> : <Copy size={17} />}
          {status === 'copied' ? t('Kopyalandı', 'Copied') : t('Prompt’u kopyala', 'Copy prompt')}
        </button>
        <a href={skillUrl} rel="noopener noreferrer" target="_blank">
          skills/film-wrapped <ArrowUpRight size={15} />
        </a>
      </div>
      {status === 'manual' && (
        <p role="status">
          {t(
            'Metin seçildi. Kopyalamak için Ctrl+C, ⌘C veya cihazının Kopyala seçeneğini kullan.',
            'Text selected. Press Ctrl+C or ⌘C, or choose Copy on your device.',
          )}
        </p>
      )}
    </div>
  )
}
