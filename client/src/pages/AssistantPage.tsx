import { lazy, Suspense, useState } from 'react';
import { Bot, Check, Copy, Send, Trash2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { ChatMessage } from '../types';
import { Button, Card } from '../components/ui/primitives';
import type { OrbState } from '../components/three/AssistantOrb';

const AssistantOrb = lazy(() =>
  import('../components/three/AssistantOrb').then((m) => ({
    default: m.AssistantOrb,
  }))
);

const SUGGESTED_QUESTIONS = [
  'Is it a suitable time for my morning walk?',
  'Should my children play outside today?',
  'How can I reduce indoor pollution without an air purifier?',
  'When should I open my windows?',
  'How can I reduce pollution during my office commute?',
  'What precautions should my elderly parents take?',
  'How can our community reduce local emissions?',
];

function formatInlineMarkdown(text: string) {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <div key={lineIdx} className={line.trim() === '' ? 'h-2' : undefined}>
        {parts.map((part, partIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={partIdx} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={partIdx}>{part}</span>
          )
        )}
      </div>
    );
  });
}

export function AssistantPage() {
  const { report, language, setLanguage, familyProfiles } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !report || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await api.chat({
        message: trimmed,
        language,
        report,
        familyProfiles,
        history: nextHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          timestamp: new Date().toISOString(),
          provider: res.provider,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const orbState: OrbState = loading
    ? 'processing'
    : error
    ? 'error'
    : input.trim().length > 0
    ? 'typing'
    : messages.length > 0
    ? 'done'
    : 'idle';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Suspense fallback={<div className="h-12 w-12 rounded-full bg-emerald-950/10" />}>
            <AssistantOrb state={orbState} />
          </Suspense>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">VAYURA AI Clean-Air Assistant</h1>
          <p className="mt-1 text-xs opacity-70">
            Context-aware guidance using {report?.location.name || 'your city'}’s{' '}
            {report ? `US AQI ${report.current.usAqi} (${report.classification.categoryLabel})` : 'air quality'}{' '}
            and {familyProfiles.length} family profile(s).
          </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Assistant language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'hinglish')}
            className="h-9 rounded-xl border border-[#E2E8E5] bg-white px-3 text-xs font-medium dark:border-emerald-900/60 dark:bg-[#111C16]"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="hinglish">Hinglish</option>
          </select>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setMessages([])}
            disabled={messages.length === 0}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </Button>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => void sendMessage(q)}
            disabled={loading || !report}
            className="rounded-full border border-[#E2E8E5] bg-white px-3 py-1.5 text-xs font-medium transition hover:border-[#10B981] hover:bg-emerald-50 disabled:opacity-50 dark:border-emerald-900/60 dark:bg-[#111C16] dark:hover:bg-emerald-950/40"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <Card className="flex min-h-[420px] flex-col justify-between p-4 sm:p-6">
        <div className="space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#166534] dark:bg-emerald-950/60 dark:text-[#10B981]">
                <Bot className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-bold">Ask anything about today’s air quality</h2>
              <p className="mt-1 max-w-md text-xs opacity-70">
                Every answer explains what to do, why it helps, whether it reduces exposure or
                emissions, and any uncertainties. Not a substitute for medical care.
              </p>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#166534] text-white">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#166534] text-white'
                    : 'border border-[#E2E8E5] bg-[#F8FAF9] dark:border-emerald-950/60 dark:bg-emerald-950/30'
                }`}
              >
                <div>{formatInlineMarkdown(m.content)}</div>
                {m.role === 'assistant' && (
                  <div className="mt-2 flex items-center justify-between border-t border-black/5 pt-2 text-[11px] opacity-65 dark:border-white/10">
                    <span>
                      {m.provider === 'gemini' ? 'Gemini AI' : 'Deterministic Fallback'}
                    </span>
                    <button
                      onClick={() => void handleCopy(m.id, m.content)}
                      className="inline-flex items-center gap-1 hover:opacity-100"
                    >
                      {copiedId === m.id ? (
                        <>
                          <Check className="h-3 w-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {m.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-950/10 dark:bg-white/10">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs opacity-70">
              <Bot className="h-4 w-4 animate-pulse text-[#10B981]" />
              <span>Analyzing local air quality context...</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="mt-4 flex gap-2 border-t border-[#E2E8E5] pt-4 dark:border-emerald-950/60"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about outdoor walks, kids, masks, ventilation, or commute..."
            className="flex-1 rounded-xl border border-[#E2E8E5] bg-[#F8FAF9] px-3.5 py-2.5 text-sm outline-none focus:border-[#10B981] dark:border-emerald-900/60 dark:bg-[#0B120E]"
          />
          <Button type="submit" disabled={loading || !input.trim() || !report}>
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
