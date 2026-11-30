"use client";
import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const [language, setLanguage] = useState("English");
  return <header className="service-topbar">
    <Link href="/" className="service-brand"><span className="service-brandmark">C</span><span>CivicLens</span></Link>
    <nav className="service-nav">
      <Link href="/services">Services</Link>
      <Link href="/assistant">AI Assistant</Link>
      <Link href="/checklist">My checklist</Link>
      <Link href="/document-checker">Document checker</Link>
      <Link href="/sources">Sources</Link>
      <Link href="/auth">Account</Link>
    </nav>
    <select className="service-lang" value={language} onChange={e => setLanguage(e.target.value)} aria-label="Preferred language">
      <option>English</option><option>Sinhala</option><option>Tamil</option>
    </select>
  </header>;
}