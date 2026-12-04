// 'use client'

// import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
// import Link from 'next/link'
// import { ArrowRight, FileCheck2, Send, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { SiteHeader } from '@/components/layout/site-header'
// import { useCivicLanguage } from '@/components/providers/civic-language-provider'
// import { Bubble, BubbleContent } from '@/components/ui/bubble'
// import { Marker, MarkerContent } from '@/components/ui/marker'
// import { Message, MessageAvatar, MessageContent, MessageGroup, MessageHeader } from '@/components/ui/message'
// import { MessageScroller, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'
// import { LocalizedText } from '@/components/ui/localized-text'
// import { translate } from '@/lib/translations'
// import { createClient } from '@/lib/supabase/client'

// type ChatMessage = {
//   id: string
//   role: 'assistant' | 'user'
//   text: string
//   sources?: { title: string; url: string }[]
// }

// const quickQuestions = ['I need to renew my passport', 'What if I do not have a previous passport?', 'Where can I confirm the requirements?']

// export function CivicLensAssistant() {
//   const [draft, setDraft] = useState('')
//   const { language } = useCivicLanguage()
//   const [sending, setSending] = useState(false)
//   const [sessionId, setSessionId] = useState<string | null>(null)
//   const [messages, setMessages] = useState<ChatMessage[]>([
//     {
//       id: 'welcome',
//       role: 'assistant',
//       text: 'Hello! Tell me which public service you need help with. I can help with passport preparation and point you to official sources.',
//     },
//   ])

//   useEffect(() => {
//   const supabase = createClient()

//   if (!supabase) return

//   const {
//     data: { subscription },
//   } = supabase.auth.onAuthStateChange((event) => {
//     if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
//       // Clear previous messages from the screen
//       setMessages([
//         {
//           id: 'welcome',
//           role: 'assistant',
//           text: 'Hello! Tell me which public service you need help with. I can help with passport preparation and point you to official sources.',
//         },
//       ])

//       // Start a new conversation
//       setSessionId(null)

//       // Clear the message input
//       setDraft('')
//     }
//   })

//   return () => {
//     subscription.unsubscribe()
//   }
// }, [])

//   async function sendMessage(text = draft) {
//     const question = text.trim()
//     if (!question || sending) return

//     setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'user', text: question }])
//     setDraft('')
//     setSending(true)
//     try {
//       const supabase = createClient()
//       let activeSessionId = sessionId
//       if (supabase && !activeSessionId) {
//         const { data: { user } } = await supabase.auth.getUser()
//         if (user) {
//           const { data } = await supabase.from('chat_sessions').insert({ user_id: user.id, title: question.slice(0, 80), language }).select('id').single()
//           if (data) { activeSessionId = data.id; setSessionId(data.id) }
//         }
//       }
//       if (supabase && activeSessionId) {
//         await supabase.from('chat_messages').insert({ session_id: activeSessionId, role: 'user', content: question })
//       }
//       const response = await fetch('/api/assistant', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ message: question, language, sessionId: activeSessionId }),
//       })
//       const data = await response.json()
//       const reply = response.ok
//         ? data.answer || translate('I could not prepare an answer. Please try again.', language)
//         : data.error || translate('The assistant is unavailable. Please try again.', language)
//       setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', text: reply, sources: data.sources }])
//     } catch {
//       setMessages((current) => [...current, {
//         id: crypto.randomUUID(),
//         role: 'assistant',
//         text: translate('Unable to connect. Check your connection and try again.', language),
//       }])
//     } finally {
//       setSending(false)
//     }
//   }

//   function handleSubmit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault()
//     sendMessage()
//   }

//   function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
//     if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
//       event.preventDefault()
//       sendMessage()
//     }
//   }

//   return (
//     <>
//       <SiteHeader />
//       <main className="assistant-page">
//       <div className="assistant-page-content">
//         <section className="assistant-intro">
//           <div>
//             <div className="assistant-eyebrow"><span /> <LocalizedText text="ASK ABOUT A PUBLIC SERVICE" /></div>
//               <h1><LocalizedText text="Let's find your next step." /></h1>
//               <p><LocalizedText text="Ask a question in English, Sinhala, or Tamil. Passport guidance is currently available." /></p>
//           </div>
//             <Link className="assistant-intro-link" href="/services"><LocalizedText text="Browse services" /> <ArrowRight size={14} /></Link>
//         </section>

//         <div className="assistant-workspace-grid">
//           <section className="assistant-chat-panel" aria-label={translate('CivicLens guided conversation', language)}>
//             <div className="assistant-chat-heading">
//               <div className="assistant-chat-mark"><Sparkles size={17} /></div>
//               <div><strong><LocalizedText text="CivicLens guide" /></strong><span><span /> <LocalizedText text={sending ? 'Preparing guidance…' : 'Ready for your question'} /></span></div>
//             </div>

//             <div className="assistant-thread">
//               <MessageScrollerProvider autoScroll>
//                 <MessageScroller className="assistant-thread-scroller">
//                   <MessageScrollerViewport className="assistant-thread-viewport">
//                     <MessageScrollerContent className="assistant-thread-content">
//                       <MessageScrollerItem messageId="today-marker">
//                         <Marker variant="separator" className="assistant-date-marker"><MarkerContent><LocalizedText text="Today" /></MarkerContent></Marker>
//                       </MessageScrollerItem>
//                       {messages.map((message) => (
//                         <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === 'user'}>
//                           <MessageGroup className="assistant-message-group">
//                             <Message align={message.role === 'user' ? 'end' : 'start'} className={`assistant-message-row ${message.role}`}>
//                               <MessageAvatar className="assistant-message-avatar">
//                                 {message.role === 'assistant' ? <Sparkles size={15} /> : <UserRound size={15} />}
//                               </MessageAvatar>
//                               <MessageContent className="assistant-message-content">
//                                 <MessageHeader className="assistant-message-header"><LocalizedText text={message.role === 'assistant' ? 'CivicLens guide' : 'You'} /></MessageHeader>
//                                 <Bubble align={message.role === 'user' ? 'end' : 'start'} variant={message.role === 'user' ? 'default' : 'muted'} className="assistant-bubble">
//                                   <BubbleContent className="assistant-bubble-content">{message.id === 'welcome' ? <LocalizedText text={message.text} /> : message.text}{message.sources?.length ? <span className="assistant-message-sources">{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><LocalizedText text={source.title} /></a>)}</span> : null}</BubbleContent>
//                                 </Bubble>
//                               </MessageContent>
//                             </Message>
//                           </MessageGroup>
//                         </MessageScrollerItem>
//                       ))}
//                     </MessageScrollerContent>
//                   </MessageScrollerViewport>
//                 </MessageScroller>
//               </MessageScrollerProvider>
//             </div>

//             <div className="assistant-chat-bottom">
//               <form className="assistant-composer" onSubmit={handleSubmit}>
//                 <textarea
//                   aria-label={translate('Ask CivicLens a question', language)}
//                   placeholder={translate('For example, what documents do I need for a passport?', language)}
//                   value={draft}
//                   onChange={(event) => setDraft(event.target.value)}
//                   onKeyDown={handleComposerKeyDown}
//                   rows={1}
//                 />
//                 <Button className="assistant-send-button" size="icon-lg" type="submit" disabled={!draft.trim() || sending} aria-label={translate('Send question', language)} aria-busy={sending}><Send data-icon="inline-start" /></Button>
//               </form>
//               <p className="assistant-composer-hint"><LocalizedText text="Enter to send · Shift + Enter for a new line" /></p>
//             </div>
//           </section>

//           <aside className="assistant-next-steps" aria-labelledby="assistant-next-steps-title">
//             <div className="assistant-doc-heading">
//               <span className="assistant-doc-heading-icon"><FileCheck2 size={18} /></span>
//               <div><h2 id="assistant-next-steps-title"><LocalizedText text="Continue preparing" /></h2><p><LocalizedText text="Move from a question to an action." /></p></div>
//             </div>
//             <Link className="assistant-next-link" href="/services/passport"><span>1</span><div><strong><LocalizedText text="Read the passport guide" /></strong><small><LocalizedText text="See the listed documents and conditions." /></small></div><ArrowRight size={16} /></Link>
//             <Link className="assistant-next-link" href="/checklist"><span>2</span><div><strong><LocalizedText text="Track your documents" /></strong><small><LocalizedText text="Save your checklist on this device." /></small></div><ArrowRight size={16} /></Link>
//             <Link className="assistant-next-link" href="/document-checker"><span>3</span><div><strong><LocalizedText text="Review a sample form" /></strong><small><LocalizedText text="Use a fabricated form only." /></small></div><ArrowRight size={16} /></Link>
//             <div className="assistant-privacy-note"><ShieldCheck size={17} /><div><strong><LocalizedText text="Use the assistant safely" /></strong><p><LocalizedText text="Questions are sent to the configured AI service. Don't share ID numbers or other sensitive personal information." /></p></div></div>
//             <div className="assistant-preview-note"><span><LocalizedText text="Always confirm current requirements with the official department." /></span><Link href="/sources"><LocalizedText text="View official sources" /> <ArrowRight size={13} /></Link></div>
//           </aside>
//         </div>

//         <section className="assistant-quick-questions" aria-label="Suggested questions">
//           <span><LocalizedText text="TRY ASKING" /></span>
//           {quickQuestions.map((question) => <button key={question} disabled={sending} onClick={() => sendMessage(question)}><LocalizedText text={question} /><ArrowRight size={13} /></button>)}
//         </section>
//         <footer className="assistant-footer"><span><LocalizedText text="CivicLens · Service guidance for Sri Lanka" /></span><span><LocalizedText text="AI guidance is not official government advice" /></span><Link href="/"><LocalizedText text="Back to overview" /></Link></footer>
//       </div>
//       </main>
//     </>
//   )
// }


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
import { LocalizedText } from '@/components/ui/localized-text'
import { translate } from '@/lib/translations'
import { createClient } from '@/lib/supabase/client'

type ChatLanguage = 'English' | 'Sinhala' | 'Tamil'

type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
  sources?: { title: string; url: string }[]
}

const quickQuestions = [
  'I need to renew my passport',
  'What if I do not have a previous passport?',
  'Where can I confirm the requirements?',
]

const languageOptions: { label: string; value: ChatLanguage }[] = [
  { label: 'English', value: 'English' },
  { label: 'සිංහල', value: 'Sinhala' },
  { label: 'தமிழ்', value: 'Tamil' },
]

const languageWelcome: Record<ChatLanguage, string> = {
  English: 'Hello! I am your CivicLens guide. I will help you understand Sri Lankan public services. You can now ask me your question.',
  Sinhala: 'ආයුබෝවන්! මම ඔබගේ CivicLens සහායකයායි. ශ්‍රී ලංකාවේ රාජ්‍ය සේවා පිළිබඳ තොරතුරු ලබා ගැනීමට මට ඔබට සහාය විය හැකියි. දැන් ඔබගේ ප්‍රශ්නය අසන්න.',
  Tamil: 'வணக்கம்! நான் உங்கள் CivicLens உதவியாளர். இலங்கையின் அரச சேவைகள் பற்றிய தகவல்களைப் புரிந்துகொள்ள நான் உங்களுக்கு உதவுவேன். இப்போது உங்கள் கேள்வியைக் கேட்கலாம்.',
}

export function CivicLensAssistant() {
  const [draft, setDraft] = useState('')
  const { language } = useCivicLanguage()
  const [selectedLanguage, setSelectedLanguage] = useState<ChatLanguage | null>(null)
  const [sending, setSending] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'language-prompt',
      role: 'assistant',
      text: 'Hello! Welcome to CivicLens. Which language would you prefer to continue our conversation in?',
    },
  ])

  useEffect(() => {
    const supabase = createClient()

    if (!supabase) return

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        setSelectedLanguage(null)

        setMessages([
          {
            id: 'language-prompt',
            role: 'assistant',
            text: 'Hello! Welcome to CivicLens. Which language would you prefer to continue our conversation in?',
          },
        ])

        setSessionId(null)
        setDraft('')
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  function chooseLanguage(chosenLanguage: ChatLanguage) {
    if (selectedLanguage) return

    setSelectedLanguage(chosenLanguage)

    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: 'user',
        text: chosenLanguage,
      },
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: languageWelcome[chosenLanguage],
      },
    ])
  }

  async function sendMessage(text = draft) {
    const question = text.trim()

    if (!question || sending || !selectedLanguage) return

    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: 'user',
        text: question,
      },
    ])

    setDraft('')
    setSending(true)

    try {
      const supabase = createClient()
      let activeSessionId = sessionId

      if (supabase && !activeSessionId) {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user) {
          const { data } = await supabase
            .from('chat_sessions')
            .insert({
              user_id: user.id,
              title: question.slice(0, 80),
              language: selectedLanguage,
            })
            .select('id')
            .single()

          if (data) {
            activeSessionId = data.id
            setSessionId(data.id)
          }
        }
      }

      if (supabase && activeSessionId) {
        await supabase.from('chat_messages').insert({
          session_id: activeSessionId,
          role: 'user',
          content: question,
        })
      }

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          language: selectedLanguage,
          sessionId: activeSessionId,
        }),
      })

      const data = await response.json()

      const reply = response.ok
        ? data.answer || translate('I could not prepare an answer. Please try again.', language)
        : data.error || translate('The assistant is unavailable. Please try again.', language)

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: reply,
          sources: data.sources,
        },
      ])
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: translate('Unable to connect. Check your connection and try again.', language),
        },
      ])
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendMessage()
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      event.keyCode !== 229
    ) {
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
              <div className="assistant-eyebrow">
                <span /> <LocalizedText text="ASK ABOUT A PUBLIC SERVICE" />
              </div>
              <h1><LocalizedText text="Let's find your next step." /></h1>
              <p>
                <LocalizedText text="Ask a question in English, Sinhala, or Tamil. Passport guidance is currently available." />
              </p>
            </div>

            <Link className="assistant-intro-link" href="/services">
              <LocalizedText text="Browse services" /> <ArrowRight size={14} />
            </Link>
          </section>

          <div className="assistant-workspace-grid">

            <section
              className="assistant-chat-panel"
              aria-label={translate('CivicLens guided conversation', language)}
            >
              <div className="assistant-chat-heading">
                <div className="assistant-chat-mark">
                  <Sparkles size={17} />
                </div>
                <div>
                  <strong><LocalizedText text="CivicLens guide" /></strong>
                  <span>
                    <span />
                    <LocalizedText text={sending ? 'Preparing guidance…' : 'Ready for your question'} />
                  </span>
                </div>
              </div>

              <div className="assistant-thread">
                <MessageScrollerProvider autoScroll>
                  <MessageScroller className="assistant-thread-scroller">
                    <MessageScrollerViewport className="assistant-thread-viewport">
                      <MessageScrollerContent className="assistant-thread-content">

                        <MessageScrollerItem messageId="today-marker">
                          <Marker variant="separator" className="assistant-date-marker">
                            <MarkerContent>
                              <LocalizedText text="Today" />
                            </MarkerContent>
                          </Marker>
                        </MessageScrollerItem>

                        {messages.map((message) => (
                          <MessageScrollerItem
                            key={message.id}
                            messageId={message.id}
                            scrollAnchor={message.role === 'user'}
                          >
                            <MessageGroup className="assistant-message-group">
                              <Message
                                align={message.role === 'user' ? 'end' : 'start'}
                                className={`assistant-message-row ${message.role}`}
                              >
                                <MessageAvatar className="assistant-message-avatar">
                                  {message.role === 'assistant'
                                    ? <Sparkles size={15} />
                                    : <UserRound size={15} />}
                                </MessageAvatar>

                                <MessageContent className="assistant-message-content">
                                  <MessageHeader className="assistant-message-header">
                                    <LocalizedText
                                      text={message.role === 'assistant' ? 'CivicLens guide' : 'You'}
                                    />
                                  </MessageHeader>

                                  <Bubble
                                    align={message.role === 'user' ? 'end' : 'start'}
                                    variant={message.role === 'user' ? 'default' : 'muted'}
                                    className="assistant-bubble"
                                  >
                                    <BubbleContent className="assistant-bubble-content">

                                      {message.text}

                                      {message.id === 'language-prompt' && !selectedLanguage && (
                                        <div className="assistant-language-options">
                                          {languageOptions.map((option) => (
                                            <button
                                              key={option.value}
                                              type="button"
                                              className="assistant-language-button"
                                              onClick={() => chooseLanguage(option.value)}
                                            >
                                              {option.label}
                                              <ArrowRight size={14} />
                                            </button>
                                          ))}
                                        </div>
                                      )}

                                      {message.sources?.length ? (
                                        <span className="assistant-message-sources">
                                          {message.sources.map((source) => (
                                            <a
                                              key={source.url}
                                              href={source.url}
                                              target="_blank"
                                              rel="noreferrer"
                                            >
                                              <LocalizedText text={source.title} />
                                            </a>
                                          ))}
                                        </span>
                                      ) : null}

                                    </BubbleContent>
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
                    aria-label={translate('Ask CivicLens a question', language)}
                    placeholder={
                      selectedLanguage
                        ? translate('For example, what documents do I need for a passport?', language)
                        : 'Please select your preferred language first.'
                    }
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    rows={1}
                    disabled={!selectedLanguage || sending}
                  />

                  <Button
                    className="assistant-send-button"
                    size="icon-lg"
                    type="submit"
                    disabled={!draft.trim() || !selectedLanguage || sending}
                    aria-label={translate('Send question', language)}
                    aria-busy={sending}
                  >
                    <Send data-icon="inline-start" />
                  </Button>
                </form>

                <p className="assistant-composer-hint">
                  <LocalizedText text="Enter to send · Shift + Enter for a new line" />
                </p>
              </div>
            </section>

            <aside className="assistant-next-steps" aria-labelledby="assistant-next-steps-title">
              <div className="assistant-doc-heading">
                <span className="assistant-doc-heading-icon">
                  <FileCheck2 size={18} />
                </span>
                <div>
                  <h2 id="assistant-next-steps-title">
                    <LocalizedText text="Continue preparing" />
                  </h2>
                  <p><LocalizedText text="Move from a question to an action." /></p>
                </div>
              </div>

              <Link className="assistant-next-link" href="/services/passport">
                <span>1</span>
                <div>
                  <strong><LocalizedText text="Read the passport guide" /></strong>
                  <small><LocalizedText text="See the listed documents and conditions." /></small>
                </div>
                <ArrowRight size={16} />
              </Link>

              <Link className="assistant-next-link" href="/checklist">
                <span>2</span>
                <div>
                  <strong><LocalizedText text="Track your documents" /></strong>
                  <small><LocalizedText text="Save your checklist on this device." /></small>
                </div>
                <ArrowRight size={16} />
              </Link>

              <Link className="assistant-next-link" href="/document-checker">
                <span>3</span>
                <div>
                  <strong><LocalizedText text="Review a sample form" /></strong>
                  <small><LocalizedText text="Use a fabricated form only." /></small>
                </div>
                <ArrowRight size={16} />
              </Link>

              <div className="assistant-privacy-note">
                <ShieldCheck size={17} />
                <div>
                  <strong><LocalizedText text="Use the assistant safely" /></strong>
                  <p>
                    <LocalizedText text="Questions are sent to the configured AI service. Don't share ID numbers or other sensitive personal information." />
                  </p>
                </div>
              </div>

              <div className="assistant-preview-note">
                <span>
                  <LocalizedText text="Always confirm current requirements with the official department." />
                </span>
                <Link href="/sources">
                  <LocalizedText text="View official sources" /> <ArrowRight size={13} />
                </Link>
              </div>
            </aside>

          </div>

          <section className="assistant-quick-questions" aria-label="Suggested questions">
            <span><LocalizedText text="TRY ASKING" /></span>

            {quickQuestions.map((question) => (
              <button
                key={question}
                disabled={sending || !selectedLanguage}
                onClick={() => sendMessage(question)}
              >
                <LocalizedText text={question} />
                <ArrowRight size={13} />
              </button>
            ))}
          </section>

          <footer className="assistant-footer">
            <span><LocalizedText text="CivicLens · Service guidance for Sri Lanka" /></span>
            <span><LocalizedText text="AI guidance is not official government advice" /></span>
            <Link href="/">
              <LocalizedText text="Back to overview" />
            </Link>
          </footer>

        </div>
      </main>
    </>
  )
}
