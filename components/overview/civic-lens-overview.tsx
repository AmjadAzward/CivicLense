'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { services as serviceCatalog } from '@/lib/services'
import { SiteHeader } from '@/components/layout/site-header'
import { useCivicLanguage } from '@/components/providers/civic-language-provider'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpenCheck, Check,
  CircleHelp, FileCheck2, FileText, Landmark,
  Plus, Search, Send, ShieldCheck, Sparkles, UserRound, X,
} from 'lucide-react'

const serviceIcons = [FileText, UserRound, Landmark, FileCheck2]
const services = serviceCatalog.map((service, index) => ({
  ...service,
  name: service.title,
  category: service.slug === 'driving-licence' ? 'TRANSPORT' : 'IDENTITY & TRAVEL',
  description: service.short,
  icon: serviceIcons[index % serviceIcons.length],
  tone: ['mint', 'lilac', 'peach', 'mint'][index % 4],
}))

const starterPrompts = ['I need to renew my passport', 'What if I do not have a previous passport?', 'Where can I confirm the requirements?']
export function CivicLensOverview() {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const { language } = useCivicLanguage()
  const [assistantBusy, setAssistantBusy] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([])
  const filteredServices = useMemo(() => services.filter((service) => `${service.name} ${service.category} ${service.description}`.toLowerCase().includes(search.toLowerCase())), [search])

  async function sendMessage(text = query) {
    const clean = text.trim()
    if (!clean || assistantBusy) return
    setMessages((current) => [...current, { role: 'user', text: clean }])
    setQuery('')
    setAssistantBusy(true)
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean, language }),
      })
      const data = await response.json()
      if (!response.ok) {
        setMessages((current) => [...current, { role: 'assistant', text: data.error || 'The assistant returned an error. Please try again.' }])
        return
      }
      setMessages((current) => [...current, { role: 'assistant', text: data.answer || 'The assistant could not prepare an answer. Please try again.' }])
    } catch (error) {
      console.error('Assistant request failed', error)
      setMessages((current) => [...current, { role: 'assistant', text: 'Unable to connect to the assistant. Please try again.' }])
    } finally {
      setAssistantBusy(false)
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="civic-app civic-overview" id="top">
      <div className="main-area">
        <div className="page-content">
          <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot" />YOUR PUBLIC SERVICE OVERVIEW</div><h1>Welcome to CivicLens <Sparkles className="wave" size={17} aria-hidden="true" /></h1><p className="welcome-subtitle">Choose a service, prepare your documents, and check details with official sources.</p></div><Link className="help-top" href="#how-it-works"><CircleHelp size={16} /> How it works</Link></div>

          <section className="hero-card" aria-labelledby="assistant-title">
            <div className="hero-decoration hero-decoration-one" /><div className="hero-decoration hero-decoration-two" />
            <div className="hero-copy"><div className="assistant-label"><span className="sparkle-chip"><Sparkles size={13} /></span> YOUR CIVIC ASSISTANT <span className="online-dot" /> READY TO HELP</div><h2 id="assistant-title">What can we help<br />you <em>figure out</em> today?</h2><p>Ask in your own words. We&apos;ll guide you through the next steps, one at a time.</p>
              <div className="chat-composer"><textarea aria-label="Ask CivicLens a question" placeholder="e.g. I need to apply for my first passport..." value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.preventDefault(); sendMessage() } }} rows={1} /><div className="composer-bottom"><span className="composer-hint"><span>↵</span> {assistantBusy ? 'Getting guidance…' : 'Enter to send'}</span><div className="composer-actions"><button className="send-button" disabled={assistantBusy || !query.trim()} onClick={() => sendMessage()} aria-label="Send message"><Send size={16} /><span>Ask CivicLens</span></button></div></div></div>
              <div className="prompt-chips">{starterPrompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}<ArrowUpRight size={13} /></button>)}</div>
            </div>
            <div className="hero-art" aria-hidden="true"><div className="orbit orbit-outer" /><div className="orbit orbit-inner" /><div className="art-glow" /><div className="art-building"><div className="building-roof" /><div className="building-top" /><div className="building-body"><span /><span /><span /><span /><span /><span /></div><div className="building-base" /></div><div className="art-spark art-spark-a"><Sparkles size={22} /></div><div className="art-spark art-spark-b"><Plus size={15} /></div><div className="art-pill pill-trusted"><ShieldCheck size={14} /> Here to guide you</div><div className="art-pill pill-steps"><span>01</span> A clearer next step</div></div>
          </section>

          {messages.length > 0 && <section className="conversation-card" aria-live="polite"><div className="conversation-heading"><div className="conversation-icon"><Sparkles size={16} /></div><div><strong>Your conversation</strong><span>Personalized guidance, one step at a time</span></div><button aria-label="Clear conversation" onClick={() => setMessages([])}><X size={16} /></button></div><div className="conversation-messages">{messages.slice(-4).map((message, index) => <div className={`conversation-message ${message.role}`} key={`${message.role}-${index}-${message.text}`}><div className="message-avatar">{message.role === 'assistant' ? <Sparkles size={14} /> : <UserRound size={14} />}</div><p>{message.text}</p></div>)}</div><div className="source-note"><ShieldCheck size={15} /> Before you apply, confirm current requirements with the relevant official department.</div></section>}

          <section className="services-section" aria-labelledby="services-heading"><div className="section-heading"><div><div className="section-kicker">A GOOD PLACE TO START</div><h2 id="services-heading">Explore services</h2><p>Start with the service you need. Each guide shows its current availability.</p></div><Link className="text-link" href="/services">View all services <ArrowRight size={15} /></Link></div>
            <label className="service-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a service or life event..." aria-label="Search government services" /><kbd>/</kbd></label>
            <div className="service-grid">{filteredServices.map((service) => { const Icon = service.icon; return <Link className="service-card" key={service.slug} href={`/services/${service.slug}`}><div className={`service-icon ${service.tone}`}><Icon size={20} strokeWidth={1.8} /></div><span className="service-category">{service.category}</span><h3>{service.name}</h3><p>{service.description}</p><div className="service-footer"><span>{service.status === 'Available now' ? 'Guide available' : 'Official links and status'}</span><span className="service-arrow"><ArrowUpRight size={17} /></span></div></Link> })}{filteredServices.length === 0 && <div className="no-results">No services match “{search}”. Try passport, identity or driving.</div>}</div>
          </section>

          <section className="bottom-grid" id="how-it-works"><div className="progress-card"><div className="card-topline"><div><div className="section-kicker">YOUR NEXT STEPS</div><h2>A simple way to prepare</h2></div></div><div className="application-row"><div className="application-icon"><BookOpenCheck size={18} /></div><div className="application-info"><strong>1. Choose a service</strong><span>See which guides are available and where to verify details.</span></div><Link className="continue-button" href="/services">Browse <ArrowRight size={14} /></Link></div><div className="application-row second-row"><div className="application-icon icon-secondary"><Check size={18} /></div><div className="application-info"><strong>2. Make a checklist</strong><span>Keep track of the documents you have prepared.</span></div><Link className="continue-button" href="/checklist">Open <ArrowRight size={14} /></Link></div><div className="application-row"><div className="application-icon"><ShieldCheck size={18} /></div><div className="application-info"><strong>3. Confirm with the department</strong><span>Check current requirements before you apply.</span></div><Link className="continue-button" href="/sources">Sources <ArrowRight size={14} /></Link></div></div>
            <div className="trust-card"><div className="trust-icon"><BadgeCheck size={21} /></div><div className="section-kicker">GUIDANCE YOU CAN VERIFY</div><h2>Clarity, not guesswork.</h2><p>CivicLens helps explain the process and points you to the responsible government authority.</p><div className="trust-points"><span><Check size={14} />Plain-language guidance</span><span><Check size={14} />Official links included</span><span><Check size={14} />You stay in control</span></div><Link className="trust-link" href="/sources">View official sources <ArrowRight size={14} /></Link></div></section>
          <footer className="page-footer"><span>CivicLens · Service guidance for Sri Lanka</span><div><Link href="/sources">Official sources</Link><Link href="/assistant">Ask a question</Link></div></footer>
        </div>
      </div>
      </main>
    </>
  )
}
