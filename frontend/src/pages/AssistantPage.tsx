import { useState } from 'react'
import { Bot, Mic, Send, Volume2 } from 'lucide-react'
import { Button, Card, PageHeader } from '../components/ui'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'

interface ChatMsg {
  role: 'user' | 'assistant'
  text: string
  sources?: { id: string; title: string }[]
  disclaimer?: string
}

const QUICK_PROMPTS = [
  'Which crop should I grow this Kharif season?',
  'How much water does Paddy need and what if rain is delayed?',
  'Which nearby mandi gives the highest net profit?',
  'How can I prevent blight or blast disease safely?',
  'How can I improve my crop yield and soil health?',
]

export default function AssistantPage() {
  const { user } = useAuth()
  const { lang: language, setLang: setLanguage } = useLanguage()
  const { toast } = useToast()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text:
        user?.preferredLanguage === 'te'
          ? 'నమస్కారం! నేను AgriVision AI వ్యవసాయ సహాయకుడిని. పంటలు, నీటిపారుదల, నేల ఆరోగ్యం, తెగుళ్లు లేదా మార్కెట్లపై అడగండి.'
          : 'Hello! I am the AgriVision AI assistant. Ask me about crops, soil health, irrigation, disease prevention, or market net-return strategy.',
    },
  ])

  const sendMessage = async (textToSend?: string) => {
    const message = (textToSend ?? input).trim()
    if (!message || loading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: message }])
    setLoading(true)
    try {
      const res = await api.post('/assistant/chat', { message, language })
      const d = res.data as { reply?: string; sources?: { id: string; title: string }[]; disclaimer?: string }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: d?.reply || 'No response generated.',
          sources: d?.sources,
          disclaimer: d?.disclaimer,
        },
      ])
    } catch {
      toast('AgriVision AI Assistant service is unavailable.', 'error')
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Assistant service is temporarily offline. Please try again shortly.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) {
      toast('Text-to-speech is not supported in this browser.', 'error')
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = language === 'te' ? 'te-IN' : 'en-IN'
    window.speechSynthesis.speak(utter)
  }

  const startVoiceInput = () => {
    const SR = (window as unknown as { SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void }; webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void } }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void } }).webkitSpeechRecognition
    if (!SR) {
      toast('Voice input is not supported in this browser.', 'error')
      return
    }
    const recognition = new SR()
    recognition.lang = language === 'te' ? 'te-IN' : 'en-IN'
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript
      if (transcript) setInput(transcript)
    }
    recognition.start()
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title="AI Agricultural Assistant"
          subtitle="Context-aware RAG assistant with English & Telugu support, voice input, and speech playback"
        />
        <div className="flex items-center gap-2">
          <DataSourceBadge source="MODEL_INFERENCE" label="RAG GROUNDED" />
          <div className="inline-flex overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 text-xs font-semibold ${language === 'en' ? 'bg-brand-700 text-white' : 'bg-white text-gray-600 dark:bg-gray-900 dark:text-gray-300'}`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-3 py-1.5 text-xs font-semibold ${language === 'te' ? 'bg-brand-700 text-white' : 'bg-white text-gray-600 dark:bg-gray-900 dark:text-gray-300'}`}
            >
              తెలుగు
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-800 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-200"
          >
            {q}
          </button>
        ))}
      </div>

      <Card className="flex flex-col gap-4">
        <div className="max-h-[460px] space-y-4 overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-brand-700 text-white'
                    : 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
                    <span className="inline-flex items-center gap-1"><Bot className="h-3.5 w-3.5" /> AgriVision AI</span>
                    <button type="button" onClick={() => speak(m.text)} className="inline-flex items-center gap-1 hover:underline">
                      <Volume2 className="h-3.5 w-3.5" /> Listen
                    </button>
                  </div>
                )}
                <p className="whitespace-pre-line">{m.text}</p>
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.sources.map((s) => (
                      <span key={s.id} className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-gray-900/60 dark:text-gray-300">
                        Source: {s.title}
                      </span>
                    ))}
                  </div>
                )}
                {m.disclaimer && (
                  <p className="mt-2 text-[10px] text-gray-500">{m.disclaimer}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage()
          }}
          className="flex items-center gap-2 border-t border-gray-100 pt-3 dark:border-gray-800"
        >
          <button
            type="button"
            onClick={startVoiceInput}
            title="Voice input"
            className="rounded-xl border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
          >
            <Mic className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={language === 'te' ? 'మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి...' : 'Ask about crops, soil, water, disease, or markets...'}
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900"
          />
          <Button type="submit" loading={loading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  )
}
