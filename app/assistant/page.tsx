"use client";
import { useState } from "react";
import { SiteFooter } from "@/components/site-footer";

type Message={role:"user"|"ai";text:string};
export default function AssistantPage(){
  const [language,setLanguage]=useState("English");
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [messages,setMessages]=useState<Message[]>([{role:"ai",text:"Ayubowan! I'm CivicLens. I can guide you through Sri Lankan passport requirements using Department of Immigration information. What would you like to know?"}]);
  async function send(value=input){
    if(!value.trim()||busy)return;
    setMessages(m=>[...m,{role:"user",text:value}]);setInput("");setBusy(true);
    try{
      const r=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:value,language})});
      const d=await r.json();setMessages(m=>[...m,{role:"ai",text:d.answer||d.error||"Please try again."}]);
    }catch{setMessages(m=>[...m,{role:"ai",text:"Unable to connect. Please try again."}]);}
    finally{setBusy(false);}
  }
  return <main className="shell">
    <div className="page-title"><span className="pill">GEMINI AI ASSISTANT</span><h1>Ask CivicLens</h1><p>Ask questions about Sri Lankan passport requirements. Answers are grounded in the official-source knowledge currently configured in this prototype.</p></div>
    <section className="panel" style={{maxWidth:850}}>
      <div className="formrow"><div><label className="label">Response language</label><select className="field" value={language} onChange={e=>setLanguage(e.target.value)}><option>English</option><option>Sinhala</option><option>Tamil</option></select></div><div><label className="label">Try an example</label><select className="field" defaultValue="" onChange={e=>e.target.value&&send(e.target.value)}><option value="">Choose a question</option><option>What documents do I need to renew my passport?</option><option>My name changed after marriage. What should I check?</option><option>Where can I download the passport application form?</option></select></div></div>
      <div className="chatbox" style={{height:390}} aria-live="polite">{messages.map((m,i)=><div key={i} className={`msg ${m.role}`}>{m.text}</div>)}{busy&&<div className="msg ai">Checking the available official guidance…</div>}</div>
      <div className="chatinput"><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type your question..." /><button className="primary" disabled={busy} onClick={()=>send()}>Send</button></div>
      <p className="muted">Do not enter NIC numbers, passport numbers, passwords or other sensitive personal data into the demo.</p>
      <a className="source" href="https://www.immigration.gov.lk/pages_e.php?id=8" target="_blank" rel="noreferrer">Department of Immigration – passport information ↗</a>
    </section>
    <SiteFooter/>
  </main>;
}