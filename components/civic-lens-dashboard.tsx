'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Bell, BookOpenCheck,
  Check, ChevronDown, CircleHelp, Clock3, FileCheck2, FileText, Globe2,
  Landmark, Languages, Menu, MessageCircle, Mic, Plus, Search, Send,
  ShieldCheck, Sparkles, Upload, UserRound, X,
} from 'lucide-react'

type Service = {
  name: string
  category: string
  description: string
  time: string
  icon: typeof FileText
  tone: string
}

const services: Service[] = [
  { name: 'Passport application', category: 'IDENTITY & TRAVEL', description: 'Prepare for a new passport or renewal with a clear, step-by-step guide.', time: 'About 20 min to prepare', icon: FileText, tone: 'mint' },
  { name: 'National Identity Card', category: 'IDENTITY & TRAVEL', description: 'Understand first-time, replacement and amendment requirements.', time: 'About 15 min to prepare', icon: UserRound, tone: 'lilac' },
  { name: 'Driving licence', category: 'TRANSPORT', description: 'Find out what to bring for a learner permit or licence renewal.', time: 'About 15 min to prepare', icon: Landmark, tone: 'peach' },
]

const starterPrompts = ['I need to renew my passport', 'How do I replace my NIC?', 'What do I need for a learner permit?']
const languages = [
  { label: 'English', value: 'English' },
  { label: 'සිංහල', value: 'Sinhala' },
  { label: 'தமிழ்', value: 'Tamil' },
]

export function CivicLensDashboard() {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [language, setLanguage] = useState('English')
  const [showLanguage, setShowLanguage] = useState(false)
  const [assistantBusy, setAssistantBusy] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([])
  const [activeNav, setActiveNav] = useState('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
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
    <div className="civic-app">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <Link className="brand" href="/" aria-label="CivicLens home">
          <span className="brand-mark"><Landmark size={20} strokeWidth={2.1} /></span>
          <span className="brand-name">civic<span>lens</span><small>YOUR GUIDE TO PUBLIC SERVICES</small></span>
        </Link>
        <button className="mobile-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={18} /></button>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <Link className="nav-link nav-route" href="/dashboard"><span className="nav-symbol">⌂</span>Overview</Link>
          <Link className="nav-link nav-route" href="/assistant"><span className="nav-symbol"><MessageCircle size={16} /></span>Ask CivicLens</Link>
          <Link className="nav-link nav-route" href="/services"><span className="nav-symbol"><BookOpenCheck size={16} /></span>Service catalogue</Link>
          <Link className="nav-link nav-route" href="/checklist"><span className="nav-symbol"><Check size={16} /></span>My checklist</Link>
          <Link className="nav-link nav-route" href="/document-checker"><span className="nav-symbol"><Upload size={16} /></span>Document checker</Link>
          <Link className="nav-link nav-route" href="/sources"><span className="nav-symbol"><BookOpenCheck size={16} /></span>Official sources</Link>
          <Link className="nav-link nav-route" href="/auth"><span className="nav-symbol"><UserRound size={16} /></span>Account</Link>
          {['My applications', 'Saved services'].map((label) => (
            <button key={label} className={`nav-link ${activeNav === label ? 'nav-active' : ''}`} onClick={() => { setActiveNav(label); setMenuOpen(false) }}><span className="nav-symbol">{label === 'My applications' ? '▤' : '☆'}</span>{label}{label === 'My applications' && <span className="nav-count">2</span>}</button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="workspace-label">YOUR RECENT</div>
        <button className="recent-link" onClick={() => sendMessage('I want to renew my passport')}><span className="recent-dot" />Passport renewal <span>2h</span></button>
        <button className="recent-link" onClick={() => sendMessage('How do I replace my NIC?')}><span className="recent-dot dot-lilac" />Replace NIC <span>Yesterday</span></button>
        <div className="sidebar-spacer" />
        <div className="sidebar-help"><div className="help-icon"><CircleHelp size={18} /></div><strong>Need a hand?</strong><p>We&apos;re here to make things simpler.</p><button onClick={() => sendMessage('I need help getting started')}>Visit help centre <ArrowRight size={14} /></button></div>
        <button className="profile-link"><div className="avatar">AS</div><span><strong>Amaya Silva</strong><small>Personal account</small></span><ChevronDown size={15} /></button>
      </aside>

      {menuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="main-area" id="top">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeNav}</strong></div>
          <div className="top-actions">
            <div className="language-wrap"><button className="language-button" onClick={() => setShowLanguage(!showLanguage)} aria-expanded={showLanguage}><Globe2 size={16} /><span>{languages.find((item) => item.value === language)?.label}</span><ChevronDown size={14} /></button>{showLanguage && <div className="language-menu">{languages.map((item) => <button key={item.value} onClick={() => { setLanguage(item.value); setShowLanguage(false) }}><Languages size={15} />{item.label}{language === item.value && <Check size={14} />}</button>)}</div>}</div>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="top-avatar">AS</div>
          </div>
        </header>

        <div className="page-content">
          <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot" />YOUR PERSONAL SERVICE GUIDE</div><h1>Good morning, Amaya <Sparkles className="wave" size={17} aria-hidden="true" /></h1><p className="welcome-subtitle">Let&apos;s make your next step with government services a little simpler.</p></div><button className="help-top" onClick={() => sendMessage('How does CivicLens work?')}><CircleHelp size={16} /> How it works</button></div>

          <section className="hero-card" aria-labelledby="assistant-title">
            <div className="hero-decoration hero-decoration-one" /><div className="hero-decoration hero-decoration-two" />
            <div className="hero-copy"><div className="assistant-label"><span className="sparkle-chip"><Sparkles size={13} /></span> YOUR CIVIC ASSISTANT <span className="online-dot" /> READY TO HELP</div><h2 id="assistant-title">What can we help<br />you <em>figure out</em> today?</h2><p>Ask in your own words. We&apos;ll guide you through the next steps, one at a time.</p>
              <div className="chat-composer"><textarea aria-label="Ask CivicLens a question" placeholder="e.g. I need to apply for my first passport..." value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.preventDefault(); sendMessage() } }} rows={1} /><div className="composer-bottom"><span className="composer-hint"><span>↵</span> {assistantBusy ? 'Getting guidance…' : 'Enter to send'}</span><div className="composer-actions"><button className="mic-button" aria-label="Voice input" title="Voice input"><Mic size={17} /></button><button className="send-button" disabled={assistantBusy || !query.trim()} onClick={() => sendMessage()} aria-label="Send message"><Send size={16} /><span>Ask CivicLens</span></button></div></div></div>
              <div className="prompt-chips">{starterPrompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}<ArrowUpRight size={13} /></button>)}</div>
            </div>
            <div className="hero-art" aria-hidden="true"><div className="orbit orbit-outer" /><div className="orbit orbit-inner" /><div className="art-glow" /><div className="art-building"><div className="building-roof" /><div className="building-top" /><div className="building-body"><span /><span /><span /><span /><span /><span /></div><div className="building-base" /></div><div className="art-spark art-spark-a"><Sparkles size={22} /></div><div className="art-spark art-spark-b"><Plus size={15} /></div><div className="art-pill pill-trusted"><ShieldCheck size={14} /> Here to guide you</div><div className="art-pill pill-steps"><span>01</span> A clearer next step</div></div>
          </section>

          {messages.length > 0 && <section className="conversation-card" aria-live="polite"><div className="conversation-heading"><div className="conversation-icon"><Sparkles size={16} /></div><div><strong>Your conversation</strong><span>Personalized guidance, one step at a time</span></div><button aria-label="Clear conversation" onClick={() => setMessages([])}><X size={16} /></button></div><div className="conversation-messages">{messages.slice(-4).map((message, index) => <div className={`conversation-message ${message.role}`} key={`${message.role}-${index}-${message.text}`}><div className="message-avatar">{message.role === 'assistant' ? <Sparkles size={14} /> : 'AS'}</div><p>{message.text}</p></div>)}</div><div className="source-note"><ShieldCheck size={15} /> Before you apply, confirm current requirements with the relevant official department.</div></section>}

          <section className="services-section" aria-labelledby="services-heading"><div className="section-heading"><div><div className="section-kicker">A GOOD PLACE TO START</div><h2 id="services-heading">Popular services</h2><p>Clear, practical guidance for life&apos;s important paperwork.</p></div><button className="text-link" onClick={() => setActiveNav('All services')}>Explore all services <ArrowRight size={15} /></button></div>
            <label className="service-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a service or life event..." aria-label="Search government services" /><kbd>/</kbd></label>
            <div className="service-grid">{filteredServices.map((service) => { const Icon = service.icon; return <button className="service-card" key={service.name} onClick={() => sendMessage(`Help me with ${service.name.toLowerCase()}`)}><div className={`service-icon ${service.tone}`}><Icon size={20} strokeWidth={1.8} /></div><span className="service-category">{service.category}</span><h3>{service.name}</h3><p>{service.description}</p><div className="service-footer"><span><Clock3 size={14} />{service.time}</span><span className="service-arrow"><ArrowUpRight size={17} /></span></div></button> })}{filteredServices.length === 0 && <div className="no-results">No services match “{search}”. Try passport, identity or driving.</div>}</div>
          </section>

          <section className="bottom-grid"><div className="progress-card"><div className="card-topline"><div><div className="section-kicker">PICK UP WHERE YOU LEFT OFF</div><h2>Your preparation</h2></div><button className="subtle-button">View all <ArrowRight size={14} /></button></div><div className="application-row"><div className="application-icon"><FileCheck2 size={18} /></div><div className="application-info"><strong>Passport renewal</strong><span>Last updated today · 2 of 5 steps</span><div className="progress-track"><span /></div></div><div className="progress-percent">40%</div><button className="continue-button" onClick={() => sendMessage('Continue my passport renewal checklist')}>Continue <ArrowRight size={14} /></button></div><div className="application-row second-row"><div className="application-icon icon-secondary"><FileText size={18} /></div><div className="application-info"><strong>NIC replacement</strong><span>Started yesterday · 1 of 4 steps</span><div className="progress-track"><span className="progress-lilac" /></div></div><div className="progress-percent">25%</div><button className="continue-button" onClick={() => sendMessage('Continue my NIC replacement checklist')}>Continue <ArrowRight size={14} /></button></div></div>
            <div className="trust-card"><div className="trust-icon"><BadgeCheck size={21} /></div><div className="section-kicker">GUIDANCE YOU CAN TRUST</div><h2>Clarity, not guesswork.</h2><p>We help you understand the process and point you toward official information along the way.</p><div className="trust-points"><span><Check size={14} />Plain-language guidance</span><span><Check size={14} />Official sources, clearly shown</span><span><Check size={14} />You stay in control</span></div><button className="trust-link" onClick={() => sendMessage('Where does CivicLens get its information?')}>How we verify information <ArrowRight size={14} /></button></div></section>
          <footer className="page-footer"><span>© 2026 CivicLens</span><span className="footer-dot">·</span><span>Built to make public services more human.</span><div><button onClick={() => sendMessage('Privacy and data protection')}>Privacy</button><button onClick={() => sendMessage('Contact support')}>Get support <ArrowDown size={12} /></button></div></footer>
        </div>
      </main>
    </div>
  )
}
