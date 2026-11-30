"use client";
import Link from "next/link";
import { useState } from "react";
import { services } from "@/lib/services";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  const [search, setSearch] = useState("");
  const filtered = services.filter(s => `${s.title} ${s.short}`.toLowerCase().includes(search.toLowerCase()));
  return <main className="shell">
    <section className="hero">
      <div className="hero-main">
        <div className="eyebrow">YOUR SRI LANKAN GOVERNMENT GUIDE</div>
        <h1>Government services, made simple.</h1>
        <p>Understand what you need, prepare your documents and take the next step — in the language you're comfortable with.</p>
        <div className="searchbox">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search passport, NIC, driving licence..." aria-label="Search services"/>
          <Link className="primary" href="/assistant">Ask CivicLens ↗</Link>
        </div>
      </div>
      <aside className="hero-side">
        <div><span className="pill">FEATURED GUIDE</span><h3>Renew your Sri Lankan passport</h3><p>Get a clear list of documents and understand the steps before visiting the Department.</p></div>
        <Link className="primary" href="/services/passport">Start passport guide →</Link>
        <div className="statrow"><div className="stat"><strong>3</strong><span>Languages supported by AI</span></div><div className="stat"><strong>1</strong><span>Verified service guide in MVP</span></div></div>
      </aside>
    </section>

    <div className="sectionhead" id="services"><div><h2>Explore government services</h2><p>Choose a service to get started.</p></div></div>
    <div className="grid">
      {filtered.map(s=><Link className="service" href={s.status==="Available now"?`/services/${s.slug}`:"/services"} key={s.slug}>
        <div className="service-icon">{s.icon}</div><strong>{s.title}</strong><small>{s.short}</small>
        <div style={{marginTop:14}}><span className="pill">{s.status}</span></div>
      </Link>)}
      {filtered.length===0 && <p className="muted">No matching services. Try another search.</p>}
    </div>

    <div className="sectionhead"><div><h2>What CivicLens can do</h2><p>One place to understand, prepare and check.</p></div></div>
    <div className="grid">
      <Link className="feature-card" href="/assistant"><div className="service-icon">✦</div><h3>Multilingual AI guide</h3><p className="muted">Ask questions in English, Sinhala or Tamil and receive source-linked guidance.</p></Link>
      <Link className="feature-card" href="/document-checker"><div className="service-icon">📄</div><h3>Document checker</h3><p className="muted">Find visible blank fields and unclear sections in uploaded forms.</p></Link>
      <Link className="feature-card" href="/checklist"><div className="service-icon">☑</div><h3>Personal checklist</h3><p className="muted">Track the documents you have prepared for a passport application.</p></Link>
      <Link className="feature-card" href="/sources"><div className="service-icon">🔗</div><h3>Official sources</h3><p className="muted">Open the government pages behind the guidance.</p></Link>
    </div>
    <SiteFooter/>
  </main>;
}