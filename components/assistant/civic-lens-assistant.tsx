'use client'

import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, FileCheck2, Send, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SiteHeader } from '@/components/layout/site-header'
import { useCivicLanguage } from '@/components/providers/civic-language-provider'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Message, MessageAvatar, MessageContent, MessageGroup, MessageHeader } from '@/components/ui/message'
import { MessageScroller, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'
import { createClient } from '@/lib/supabase/client'

type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
  sources?: { title: string; url: string }[]
}

const quickQuestions = ['I need to renew my passport', 'What if I do not have a previous passport?', 'Where can I confirm the requirements?']

export function CivicLensAssistant() {
  const [draft, setDraft] = useState('')
  const { language } = useCivicLanguage()
  const [sending, setSending] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! Tell me which public service you need help with. I can help with passport preparation and point you to official sources.',
    },
  ])

  useEffect(() => {
    let active = true
    async function restoreConversation() {
      const supabase = createClient()
      if (!supabase) return
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: session } = await supabase.from('chat_sessions').select('id').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(1).maybeSingle()
      if (!session || !active) return
      const { data: savedMessages } = await supabase.from('chat_messages').select('id,role,content,sources').eq('session_id', session.id).order('created_at', { ascending: true }).limit(40)
      if (!active || !savedMessages?.length) return
      setSessionId(session.id)
      setMessages(savedMessages.filter((item) => item.role === 'assistant' || item.role === 'user').map((item) => ({
        id: String(item.id), role: item.role as 'assistant' | 'user', text: item.content,
        sources: Array.isArray(item.sources) ? item.sources as { title: string; url: string }[] : [],
      })))
    }
    void restoreConversation()
    return () => { active = false }
  }, [])

  async function sendMessage(text = draft) {
    const question = text.trim()
    if (!question || sending) return

    setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'user', text: question }])
    setDraft('')
    setSending(true)
    try {
      const supabase = createClient()
      let activeSessionId = sessionId
      if (supabase && !activeSessionId) {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data } = await supabase.from('chat_sessions').insert({ user_id: user.id, title: question.slice(0, 80), language }).select('id').single()
          if (data) { activeSessionId = data.id; setSessionId(data.id) }
        }
      }
      if (supabase && activeSessionId) {
        await supabase.from('chat_messages').insert({ session_id: activeSessionId, role: 'user', content: question })
      }
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, language, sessionId: activeSessionId }),
      })
      const data = await response.json()
      const reply = response.ok
        ? data.answer || 'I could not prepare an answer. Please try again.'
        : data.error || 'The assistant is unavailable. Please try again.'
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', text: reply, sources: data.sources }])
    } catch {
      setMessages((current) => [...current, {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: 'Unable to connect. Check your connection and try again.',
      }])
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendMessage()
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="assistant-page">
      <div className="assistant-page-content">
        <section className="assistant-intro">
          <div>
            <div className="assistant-eyebrow"><span /> ASK ABOUT A PUBLIC SERVICE</div>
            <h1>Let&apos;s find your next step.</h1>
            <p>Ask a question in English, Sinhala, or Tamil. Passport guidance is currently available.</p>
          </div>
          <Link className="assistant-intro-link" href="/services">Browse services <ArrowRight size={14} /></Link>
        </section>

        <div className="assistant-workspace-grid">
          <section className="assistant-chat-panel" aria-label="CivicLens guided conversation">
            <div className="assistant-chat-heading">
              <div className="assistant-chat-mark"><Sparkles size={17} /></div>
              <div><strong>CivicLens guide</strong><span><span /> {sending ? 'Preparing guidance…' : 'Ready for your question'}</span></div>
            </div>

            <div className="assistant-thread">
              <MessageScrollerProvider autoScroll>
                <MessageScroller className="assistant-thread-scroller">
                  <MessageScrollerViewport className="assistant-thread-viewport">
                    <MessageScrollerContent className="assistant-thread-content">
                      <MessageScrollerItem messageId="today-marker">
                        <Marker variant="separator" className="assistant-date-marker"><MarkerContent>Today</MarkerContent></Marker>
                      </MessageScrollerItem>
                      {messages.map((message) => (
                        <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === 'user'}>
                          <MessageGroup className="assistant-message-group">
                            <Message align={message.role === 'user' ? 'end' : 'start'} className={`assistant-message-row ${message.role}`}>
                              <MessageAvatar className="assistant-message-avatar">
                                {message.role === 'assistant' ? <Sparkles size={15} /> : <UserRound size={15} />}
                              </MessageAvatar>
                              <MessageContent className="assistant-message-content">
                                <MessageHeader className="assistant-message-header">{message.role === 'assistant' ? 'CivicLens guide' : 'You'}</MessageHeader>
                                <Bubble align={message.role === 'user' ? 'end' : 'start'} variant={message.role === 'user' ? 'default' : 'muted'} className="assistant-bubble">
                                  <BubbleContent className="assistant-bubble-content">{message.text}{message.sources?.length ? <span className="assistant-message-sources">{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}</span> : null}</BubbleContent>
                                </Bubble>
                              </MessageContent>
                            </Message>
                          </MessageGroup>
                        </MessageScrollerItem>
                      ))}
                    </MessageScrollerContent>
                  </MessageScrollerViewport>
                </MessageScroller>
              </MessageScrollerProvider>
            </div>

            <div className="assistant-chat-bottom">
              <form className="assistant-composer" onSubmit={handleSubmit}>
                <textarea
                  aria-label="Ask CivicLens a question"
                  placeholder="For example, what documents do I need for a passport?"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  rows={1}
                />
                <Button className="assistant-send-button" size="icon-lg" type="submit" disabled={!draft.trim() || sending} aria-label="Send question" aria-busy={sending}><Send data-icon="inline-start" /></Button>
              </form>
              <p className="assistant-composer-hint">Enter to send · Shift + Enter for a new line</p>
            </div>
          </section>

          <aside className="assistant-next-steps" aria-labelledby="assistant-next-steps-title">
            <div className="assistant-doc-heading">
              <span className="assistant-doc-heading-icon"><FileCheck2 size={18} /></span>
              <div><h2 id="assistant-next-steps-title">Continue preparing</h2><p>Move from a question to an action.</p></div>
            </div>
            <Link className="assistant-next-link" href="/services/passport"><span>1</span><div><strong>Read the passport guide</strong><small>See the listed documents and conditions.</small></div><ArrowRight size={16} /></Link>
            <Link className="assistant-next-link" href="/checklist"><span>2</span><div><strong>Track your documents</strong><small>Save your checklist on this device.</small></div><ArrowRight size={16} /></Link>
            <Link className="assistant-next-link" href="/document-checker"><span>3</span><div><strong>Review a sample form</strong><small>Use a fabricated form only.</small></div><ArrowRight size={16} /></Link>
            <div className="assistant-privacy-note"><ShieldCheck size={17} /><div><strong>Use the assistant safely</strong><p>Questions are sent to the configured AI service. Don&apos;t share ID numbers or other sensitive personal information.</p></div></div>
            <div className="assistant-preview-note"><span>Always confirm current requirements with the official department.</span><Link href="/sources">View official sources <ArrowRight size={13} /></Link></div>
          </aside>
        </div>

        <section className="assistant-quick-questions" aria-label="Suggested questions">
          <span>TRY ASKING</span>
          {quickQuestions.map((question) => <button key={question} disabled={sending} onClick={() => sendMessage(question)}>{question}<ArrowRight size={13} /></button>)}
        </section>
        <footer className="assistant-footer"><span>CivicLens · Service guidance for Sri Lanka</span><span>AI guidance is not official government advice</span><Link href="/">Back to overview</Link></footer>
      </div>
      </main>
    </>
  )
}
