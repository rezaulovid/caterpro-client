"use client"

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import {
  AlertCircle,
  ChefHat,
  RefreshCw,
  SendHorizontal,
  Trash2,
  X,
} from "lucide-react"

import { assistantConfig } from "@/constants/assistant"
import {
  askCaterProAssistant,
  AssistantApiError,
  type AssistantChatMessage,
} from "@/lib/assistant-api"
import { cn } from "@/lib/utils"

function AssistantAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-green/10 text-brand-terracotta",
        className
      )}
    >
      <ChefHat className="size-4" />
    </span>
  )
}

function MessageBubble({ message }: { message: AssistantChatMessage }) {
  const isUser = message.role === "user"

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-green px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-white [overflow-wrap:anywhere]">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2.5">
      <AssistantAvatar className="mt-0.5" />
      <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-brand-border bg-white px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-brand-ink shadow-[0_2px_8px_-6px_rgba(23,63,53,0.3)] [overflow-wrap:anywhere]">
        {message.content}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" role="status" aria-live="polite">
      <AssistantAvatar className="mt-0.5" />
      <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-brand-border bg-white px-3.5 py-3 text-xs text-brand-muted shadow-[0_2px_8px_-6px_rgba(23,63,53,0.3)]">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="size-1.5 animate-pulse rounded-full bg-brand-terracotta" />
          <span className="size-1.5 animate-pulse rounded-full bg-brand-terracotta [animation-delay:150ms]" />
          <span className="size-1.5 animate-pulse rounded-full bg-brand-terracotta [animation-delay:300ms]" />
        </span>
        <span>{assistantConfig.name} is thinking…</span>
      </div>
    </div>
  )
}

/**
 * Floating CaterPro Assistant widget.
 *
 * Conversation state lives in the browser; every answer is produced by the
 * backend Gemini service grounded in live MongoDB package data. No package
 * catalogue, price, or AI key is embedded in client code.
 */
export function CaterProAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<AssistantChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    inputRef.current?.focus()

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const container = scrollRef.current
    if (container) {
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight
      })
    }
  }, [isOpen, messages, isSending, error])

  async function deliver(conversation: AssistantChatMessage[]) {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setIsSending(true)
    setError(null)

    try {
      const result = await askCaterProAssistant(conversation, {
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      setMessages([
        ...conversation,
        { role: "assistant", content: result.reply },
      ])
    } catch (caught) {
      if (controller.signal.aborted) return
      const message =
        caught instanceof AssistantApiError && caught.code !== "REQUEST_CANCELLED"
          ? caught.message
          : "CaterPro Assistant could not respond right now. Please try again."
      setError(message)
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
        setIsSending(false)
      }
    }
  }

  function sendMessage(text?: string) {
    if (isSending) return
    const content = (text ?? input).trim()
    if (!content) {
      setError("Please enter a message before sending.")
      return
    }
    if (content.length > assistantConfig.maxMessageLength) {
      setError(
        `Please keep your message under ${assistantConfig.maxMessageLength} characters.`
      )
      return
    }

    const conversation: AssistantChatMessage[] = [
      ...messages,
      { role: "user", content },
    ]
    setMessages(conversation)
    setInput("")
    setError(null)
    void deliver(conversation)
  }

  function handleRetry() {
    if (isSending || messages[messages.length - 1]?.role !== "user") return
    void deliver(messages)
  }

  function handleClear() {
    abortRef.current?.abort()
    abortRef.current = null
    setIsSending(false)
    setMessages([])
    setInput("")
    setError(null)
    inputRef.current?.focus()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendMessage()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={assistantConfig.launcherLabel}
          aria-expanded={false}
          aria-controls="caterpro-assistant-panel"
          className="fixed right-4 bottom-4 z-[45] inline-flex items-center gap-2.5 rounded-full bg-brand-green px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-8px_rgba(23,63,53,0.55)] transition-colors hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-terracotta sm:right-6 sm:bottom-6 sm:px-5"
        >
          <ChefHat
            aria-hidden="true"
            className="size-5 text-brand-terracotta-light"
          />
          <span className="hidden sm:inline">{assistantConfig.name}</span>
        </button>
      )}

      {isOpen && (
        <section
          id="caterpro-assistant-panel"
          role="dialog"
          aria-label={assistantConfig.name}
          className="fixed inset-x-0 bottom-0 z-[45] flex h-[85dvh] flex-col overflow-hidden rounded-t-2xl border border-brand-border bg-brand-cream shadow-[0_24px_60px_-20px_rgba(23,63,53,0.45)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[min(38rem,calc(100dvh-7rem))] sm:w-[400px] sm:rounded-2xl"
        >
          <header className="flex items-center gap-3 bg-brand-green px-4 py-3.5 text-brand-cream">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-cream/15 text-brand-terracotta-light"
            >
              <ChefHat className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base leading-tight font-semibold text-white">
                {assistantConfig.name}
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-brand-cream/80">
                <span className="size-1.5 rounded-full bg-brand-success-light" />
                {assistantConfig.tagline}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClear}
              disabled={messages.length === 0 && !error && !input}
              aria-label={assistantConfig.clearLabel}
              title={assistantConfig.clearLabel}
              className="inline-flex size-9 items-center justify-center rounded-full text-brand-cream/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream disabled:opacity-40"
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={assistantConfig.closeLabel}
              title={assistantConfig.closeLabel}
              className="inline-flex size-9 items-center justify-center rounded-full text-brand-cream/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </header>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-label={`${assistantConfig.name} conversation`}
            className="admin-scroll flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
          >
            {messages.length === 0 ? (
              <div className="space-y-3">
                <MessageBubble
                  message={{ role: "assistant", content: assistantConfig.greeting }}
                />
                <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-muted">
                  Suggested questions
                </p>
                <div className="flex flex-col gap-2">
                  {assistantConfig.suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      disabled={isSending}
                      onClick={() => sendMessage(question)}
                      className="rounded-xl border border-brand-border bg-white px-3 py-2.5 text-left text-sm leading-snug text-brand-ink transition-colors hover:border-brand-terracotta/60 hover:bg-brand-cream/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-terracotta disabled:opacity-50"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <MessageBubble key={index} message={message} />
              ))
            )}

            {isSending && <TypingIndicator />}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-brand-danger-light bg-white px-3 py-2.5 text-sm text-brand-ink"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-brand-terracotta-dark"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="leading-relaxed [overflow-wrap:anywhere]">{error}</p>
                  {messages[messages.length - 1]?.role === "user" && !isSending && (
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="inline-flex items-center gap-1 rounded-md text-xs font-semibold text-brand-terracotta-dark underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-terracotta"
                    >
                      <RefreshCw aria-hidden="true" className="size-3" />
                      Try again
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  aria-label="Dismiss error"
                  className="rounded-md p-0.5 text-brand-muted hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-terracotta"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-brand-border bg-white px-3 py-3 sm:px-4"
          >
            <div className="flex items-end gap-2">
              <label htmlFor="caterpro-assistant-input" className="sr-only">
                {assistantConfig.inputLabel}
              </label>
              <textarea
                id="caterpro-assistant-input"
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={assistantConfig.maxMessageLength}
                disabled={isSending}
                onChange={(event) => {
                  setInput(event.target.value)
                  if (error) setError(null)
                }}
                onKeyDown={handleKeyDown}
                placeholder={assistantConfig.inputPlaceholder}
                className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-brand-border bg-brand-cream/40 px-3 py-2.5 text-sm leading-snug text-brand-ink placeholder:text-brand-muted focus:border-brand-terracotta focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracotta/25 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isSending || input.trim().length === 0}
                aria-label={assistantConfig.sendLabel}
                title={assistantConfig.sendLabel}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-green text-white transition-colors hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-terracotta disabled:cursor-not-allowed disabled:opacity-45"
              >
                <SendHorizontal aria-hidden="true" className="size-4" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-brand-muted">
              <span>Answers grounded in live CaterPro packages</span>
              {input.length > assistantConfig.maxMessageLength - 500 && (
                <span className="shrink-0">
                  {assistantConfig.maxMessageLength - input.length} characters left
                </span>
              )}
            </div>
          </form>
        </section>
      )}
    </>
  )
}
