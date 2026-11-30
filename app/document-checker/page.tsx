"use client";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
export default function DocumentChecker(){
 const [file,setFile]=useState<File|null>(null);const [result,setResult]=useState("");const [busy,setBusy]=useState(false);
 async function analyze(){
  if(!file)return;setBusy(true);setResult("");
  const body=new FormData();body.append("file",file);
  try{const r=await fetch("/api/analyze",{method:"POST",body});const d=await r.json();setResult(d.analysis||d.error||"No analysis returned.");}
  catch{setResult("Unable to analyze this file. Please try again.");}finally{setBusy(false);}
 }
 return <><SiteHeader/><main className="shell"><div className="page-title"><span className="pill">GEMINI VISION + DOCUMENT AI</span><h1>Smart document checker</h1><p>Upload a sample government form to identify visible blank fields, unclear text and possible inconsistencies.</p></div>
 <section className="panel" style={{maxWidth:820}}><h2>Upload your document</h2><p className="muted">Supported formats: PDF, JPG, PNG and WEBP. Maximum file size: 8 MB.</p>
 <label className="upload">Choose a document<input style={{display:"block",marginTop:12}} type="file" accept=".pdf,image/png,image/jpeg,image/webp" onChange={e=>{setFile(e.target.files?.[0]||null);setResult("");}}/></label>
 {file&&<p className="muted">Selected: {file.name} · {(file.size/1024/1024).toFixed(2)} MB</p>}
 <button className="primary" disabled={!file||busy} onClick={analyze}>{busy?"Analyzing document…":"Analyze with Gemini"}</button>
 {result&&<div style={{marginTop:20,background:"#f7f9fc",border:"1px solid #e6ebf2",borderRadius:12,padding:16}}><h3>Analysis result</h3><div style={{whiteSpace:"pre-wrap",fontSize:13,lineHeight:1.65}}>{result}</div></div>}
 <div className="notice">Privacy and safety: use fabricated sample forms for the hackathon. Do not upload real passports, NICs, birth certificates or other sensitive personal documents. This prototype does not store the uploaded file, but it is transmitted to the configured Gemini API for analysis. AI results are not official validation.</div>
 </section><SiteFooter/></main></>;
}