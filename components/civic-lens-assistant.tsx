'use client'

import { useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Info,
  Landmark,
  Paperclip,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Attachment,
  AttachmentAction,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import {
  Marker,
  MarkerContent,
} from '@/components/ui/marker'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerButton,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'

type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
  time: string
}

type QueuedDocument = {
  id: string
  file: File
}

const acceptedExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.doc', '.docx']
const maxDocumentBytes = 10 * 1024 * 1024
const quickQuestions = ['Renew my passport', 'Replace my NIC', 'Find a service']

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function CivicLensAssistant() {
  const [draft, setDraft] = useState('')
  const [language, setLanguage] = useState('English')
  const [sending, setSending] = useState(false)
  const [documents, setDocuments] = useState<QueuedDocument[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I can help you get oriented and prepare questions for the right public service. What are you trying to do today?',
      time: 'Just now',
    },
  ])
  const [uploadError, setUploadError] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function sendMessage(text = draft) {
    const question = text.trim()
    if (!question || sending) return

    setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'user', text: question, time: 'Just now' }])
    setDraft('')
    setSending(true)
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, language }),
      })
      const data = await response.json()
      const reply = response.ok
        ? data.answer || 'The assistant could not prepare an answer. Please try again.'
        : data.error || 'The assistant returned an error. Please try again.'
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', text: reply, time: 'Just now' }])
    } catch (error) {
      console.error('Assistant request failed', error)
      setMessages((current) => [...current, {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: 'Unable to connect to the assistant. Please try again.',
        time: 'Just now',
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

  function queueDocuments(files: File[]) {
    setUploadError('')
    const accepted: QueuedDocument[] = []
    const rejected: string[] = []

    files.forEach((file) => {
      const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`
      if (!acceptedExtensions.includes(extension)) {
        rejected.push(`${file.name}: unsupported file type`)
      } else if (file.size > maxDocumentBytes) {
        rejected.push(`${file.name}: larger than 10 MB`)
      } else {
        accepted.push({ id: crypto.randomUUID(), file })
      }
    })

    if (accepted.length) setDocuments((current) => [...current, ...accepted])
    if (rejected.length) setUploadError(rejected.join('. '))
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    queueDocuments(Array.from(event.dataTransfer.files))
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(true)
  }

  return (
    <main className="assistant-page">
      <header className="assistant-topbar">
        <Link className="assistant-back-link" href="/dashboard"><ArrowLeft size={16} /> Dashboard</Link>
        <Link className="assistant-brand" href="/" aria-label="CivicLens home"><span><Landmark size={17} /></span>civic<strong>lens</strong></Link>
        <span className="assistant-top-status"><span /> Guided assistant preview</span>
      </header>

      <div className="assistant-page-content">
        <section className="assistant-intro">
          <div>
            <div className="assistant-eyebrow"><span /> YOUR PERSONAL SERVICE GUIDE</div>
            <h1>Let&apos;s figure out your next step.</h1>
            <p>Ask a question, or gather the documents you&apos;ll want to review.</p>
          </div>
          <Link className="assistant-intro-link" href="/">How CivicLens works <ArrowRight size={14} /></Link>
        </section>

        <div className="assistant-workspace-grid">
          <section className="assistant-chat-panel" aria-label="CivicLens guided conversation">
            <div className="assistant-chat-heading">
              <div className="assistant-chat-mark"><Sparkles size={17} /></div>
              <div><strong>CivicLens guide</strong><span><span /> {sending ? 'Preparing guidance…' : 'Ready to help you get organized'}</span></div>
              <label className="assistant-language-control"><span>Language</span><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Response language"><option>English</option><option>Sinhala</option><option>Tamil</option></select></label>
              <span className="assistant-demo-badge">PREVIEW</span>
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
                                  <BubbleContent className="assistant-bubble-content">{message.text}</BubbleContent>
                                </Bubble>
                                <MessageFooter className="assistant-message-footer">{message.time}</MessageFooter>
                              </MessageContent>
                            </Message>
                          </MessageGroup>
                        </MessageScrollerItem>
                      ))}
                    </MessageScrollerContent>
                  </MessageScrollerViewport>
                  <MessageScrollerButton className="assistant-scroll-button" />
                </MessageScroller>
              </MessageScrollerProvider>
            </div>

            <div className="assistant-chat-bottom">
              {documents.length > 0 && (
                <AttachmentGroup className="assistant-inline-attachments" aria-label="Documents added to this session">
                  {documents.map(({ id, file }) => (
                    <Attachment key={id} state="idle" size="sm" className="assistant-inline-attachment">
                      <AttachmentMedia variant="icon"><FileText /></AttachmentMedia>
                      <AttachmentContent><AttachmentTitle>{file.name}</AttachmentTitle><AttachmentDescription>{formatFileSize(file.size)} · on this device</AttachmentDescription></AttachmentContent>
                      <AttachmentAction aria-label={`Remove ${file.name}`} onClick={() => setDocuments((current) => current.filter((document) => document.id !== id))}><X /></AttachmentAction>
                    </Attachment>
                  ))}
                </AttachmentGroup>
              )}
              <form className="assistant-composer" onSubmit={handleSubmit}>
                <button className="assistant-attach-button" type="button" aria-label="Choose a document" onClick={() => fileInputRef.current?.click()}><Paperclip size={17} /></button>
                <textarea
                  aria-label="Ask CivicLens a question"
                  placeholder="Ask a question about a public service..."
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  rows={1}
                />
                <Button className="assistant-send-button" size="icon-lg" type="submit" disabled={!draft.trim() || sending} aria-label="Send question"><Send data-icon="inline-start" /></Button>
              </form>
              <p className="assistant-composer-hint">Enter to send · Shift + Enter for a new line</p>
            </div>
          </section>

          <aside className="assistant-document-panel" aria-labelledby="assistant-documents-title">
            <div className="assistant-doc-heading">
              <span className="assistant-doc-heading-icon"><FileText size={18} /></span>
              <div><h2 id="assistant-documents-title">Your documents</h2><p>Keep helpful files together as you prepare.</p></div>
            </div>

            <div
              className={`assistant-dropzone ${dragging ? 'is-dragging' : ''}`}
              onDrop={handleDrop}
              onDragEnter={handleDragOver}
              onDragOver={handleDragOver}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }}
            >
              <input
                ref={fileInputRef}
                className="assistant-file-input"
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                aria-label="Select documents to add to this conversation"
                onChange={(event) => { if (event.target.files) queueDocuments(Array.from(event.target.files)); event.target.value = '' }}
              />
              <span className="assistant-upload-icon"><Upload size={19} /></span>
              <strong>Drop files here</strong>
              <span>or choose from your device</span>
              <Button className="assistant-choose-button" variant="outline" type="button" onClick={() => fileInputRef.current?.click()}><Paperclip data-icon="inline-start" /> Choose documents</Button>
              <small>PDF, JPG, PNG, DOC or DOCX · up to 10 MB each</small>
            </div>

            {uploadError && <p className="assistant-upload-error" role="alert">{uploadError}</p>}

            <div className="assistant-document-list">
              <div className="assistant-document-list-heading"><span>Added to this session</span><span>{documents.length}</span></div>
              {documents.length === 0 ? (
                <div className="assistant-doc-empty"><FileText size={17} /><span>No documents added yet</span></div>
              ) : (
                <div className="assistant-doc-items" aria-live="polite">
                  {documents.map(({ id, file }) => (
                    <Attachment key={id} state="idle" size="sm" className="assistant-document-item">
                      <AttachmentMedia variant="icon"><FileText /></AttachmentMedia>
                      <AttachmentContent><AttachmentTitle>{file.name}</AttachmentTitle><AttachmentDescription>{formatFileSize(file.size)} · on this device</AttachmentDescription></AttachmentContent>
                      <AttachmentAction aria-label={`Remove ${file.name}`} onClick={() => setDocuments((current) => current.filter((document) => document.id !== id))}><Trash2 /></AttachmentAction>
                    </Attachment>
                  ))}
                </div>
              )}
            </div>

            <div className="assistant-privacy-note"><ShieldCheck size={17} /><div><strong>Private by design</strong><p>This demo keeps file names in this session only; files are never sent or saved.</p></div></div>
            <div className="assistant-preview-note"><Info size={15} /><p>Sample chat only. Confirm current requirements with the official department.</p></div>
          </aside>
        </div>

        <section className="assistant-quick-questions" aria-label="Suggested questions">
          <span>TRY ASKING</span>
          {quickQuestions.map((question) => <button key={question} disabled={sending} onClick={() => sendMessage(question)}>{question}<ArrowRight size={13} /></button>)}
          {documents.length > 0 && <span className="assistant-document-count"><Check size={13} /> {documents.length} document{documents.length === 1 ? '' : 's'} in this session</span>}
        </section>
        <footer className="assistant-footer"><span>© 2026 CivicLens</span><span>Guidance preview · Not an official government service</span><Link href="/dashboard">Back to dashboard</Link></footer>
      </div>
    </main>
  )
}
