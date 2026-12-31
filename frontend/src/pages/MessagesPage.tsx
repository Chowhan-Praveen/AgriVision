import { useMemo, useState } from 'react'
import { useLanguage } from '../context/LanguageContext'
import { MessageSquare, Search, Send } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
} from '../components/ui'

interface Conversation {
  id: number
  name: string
  role: string
  preview: string
  time: string
  unread: number
  messages: { id: number; fromMe: boolean; text: string; time: string }[]
}

const demoConversations: Conversation[] = [
  {
    id: 1,
    name: 'Agri Extension Officer',
    role: 'Advisor',
    preview: 'Try a copper spray before the Thursday rain…',
    time: '09:12',
    unread: 2,
    messages: [
      {
        id: 1,
        fromMe: false,
        text: 'Saw your chili field alert. Any leaf spots yet?',
        time: '08:50',
      },
      {
        id: 2,
        fromMe: true,
        text: 'A few yellowing leaves on the lower canopy. Uploaded to disease detection.',
        time: '09:01',
      },
      {
        id: 3,
        fromMe: false,
        text: 'Try a copper spray before the Thursday rain. Keep drip irrigation early morning only.',
        time: '09:12',
      },
    ],
  },
  {
    id: 2,
    name: 'Niroshan (Neighbor Farm)',
    role: 'Farmer',
    preview: 'Maize seed batch from last week looks good.',
    time: 'Yesterday',
    unread: 0,
    messages: [
      {
        id: 1,
        fromMe: true,
        text: 'Did you get the Pacific 984 seeds delivered?',
        time: 'Yesterday',
      },
      {
        id: 2,
        fromMe: false,
        text: 'Yes — maize seed batch from last week looks good. Germination is strong.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 3,
    name: 'AgriSense Support',
    role: 'Support',
    preview: 'Sensor battery replacement guide attached.',
    time: 'Mon',
    unread: 0,
    messages: [
      {
        id: 1,
        fromMe: false,
        text: 'We noticed Field 2 probe battery is low. Sensor battery replacement guide attached.',
        time: 'Mon',
      },
      {
        id: 2,
        fromMe: true,
        text: 'Thanks — ordering replacements today.',
        time: 'Mon',
      },
    ],
  },
]

export default function MessagesPage() {
  const { t } = useLanguage()
  const [conversations] = useState(demoConversations)
  const [activeId, setActiveId] = useState(demoConversations[0].id)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [localMessages, setLocalMessages] = useState(demoConversations[0].messages)

  const filtered = useMemo(
    () =>
      conversations.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.preview.toLowerCase().includes(query.toLowerCase())
      ),
    [conversations, query]
  )

  const active = conversations.find((c) => c.id === activeId)

  const selectConversation = (id: number) => {
    setActiveId(id)
    const conv = conversations.find((c) => c.id === id)
    setLocalMessages(conv?.messages || [])
    setDraft('')
  }

  const send = () => {
    if (!draft.trim()) return
    setLocalMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        fromMe: true,
        text: draft.trim(),
        time: 'Now',
      },
    ])
    setDraft('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('Messages', 'సందేశాలు')}
        subtitle={t('Inbox for advisor and peer conversations', 'వ్యవసాయ సలహాదారులు & రైతులతో సంభాషణలు')}
      />

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2 !p-0 overflow-hidden">
          <div className="border-b border-gray-100 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search conversations"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>
          <div className="max-h-[520px] overflow-y-auto">
            {filtered.length === 0 ? (
              <EmptyState title="No conversations" description="Try a different search." />
            ) : (
              filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectConversation(c.id)}
                  className={`flex w-full gap-3 border-b border-gray-50 px-4 py-3 text-left transition hover:bg-brand-50/50 ${
                    activeId === c.id ? 'bg-brand-50' : ''
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">
                    {c.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-gray-900">{c.name}</p>
                      <span className="shrink-0 text-[11px] text-gray-400">{c.time}</span>
                    </div>
                    <p className="truncate text-xs text-gray-500">{c.preview}</p>
                  </div>
                  {c.unread > 0 && <Badge tone="info">{c.unread}</Badge>}
                </button>
              ))
            )}
          </div>
        </Card>

        <Card className="flex min-h-[520px] flex-col lg:col-span-3 !p-0 overflow-hidden">
          {!active ? (
            <EmptyState
              title="Select a conversation"
              description="Messaging backend will connect here later."
            />
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-800">
                  {active.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{active.name}</p>
                  <p className="text-xs text-gray-500">{active.role} · Demo thread</p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50/60 px-5 py-4">
                {localMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm ${
                        m.fromMe
                          ? 'bg-brand-600 text-white'
                          : 'border border-gray-100 bg-white text-gray-800'
                      }`}
                    >
                      <p>{m.text}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          m.fromMe ? 'text-brand-100' : 'text-gray-400'
                        }`}
                      >
                        {m.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 border-t border-gray-100 p-4">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message…"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') send()
                  }}
                />
                <Button onClick={send}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>

      <p className="flex items-center gap-2 text-xs text-gray-400">
        <MessageSquare className="h-3.5 w-3.5" />
        Demo inbox only — real messaging integration coming later.
      </p>
    </div>
  )
}
