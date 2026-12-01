"use client";
import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
const items=[
 {text:"Current or previous passport and photocopy of biodata page",conditional:"If you have a passport"},
 {text:"Original birth certificate and photocopy",conditional:"Generally listed"},
 {text:"Original National Identity Card and photocopy",conditional:"Generally listed"},
 {text:"Photo studio acknowledgement",conditional:"Generally listed"},
 {text:"Marriage certificate and photocopy",conditional:"If needed to confirm name after marriage"},
 {text:"Relevant professional / educational documents",conditional:"Where applicable"}
];
export default function ChecklistPage(){
 const [checked,setChecked]=useState<boolean[]>(items.map(()=>false));
 const [loaded,setLoaded]=useState(false);
 const done=useMemo(()=>checked.filter(Boolean).length,[checked]);
 useEffect(()=>{
  try {
   const saved=window.localStorage.getItem("civiclens.passport-checklist");
   if(saved){const parsed:unknown=JSON.parse(saved);if(Array.isArray(parsed)&&parsed.length===items.length&&parsed.every(value=>typeof value==="boolean"))setChecked(parsed);}
  } catch { /* Browser storage can be disabled; the checklist still works for this visit. */ }
  setLoaded(true);
 },[]);
 useEffect(()=>{if(loaded){try{window.localStorage.setItem("civiclens.passport-checklist",JSON.stringify(checked));}catch{/* Keep checkbox interactions available without browser storage. */}}},[checked,loaded]);
 return <><SiteHeader/><main className="shell"><div className="page-title"><span className="pill">PASSPORT PREPARATION</span><h1>My document checklist</h1><p>Track the documents you have prepared. Progress is saved on this device and is not linked to an account.</p></div>
 <section className="panel" style={{maxWidth:820}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:9}}><strong aria-live="polite">{done} of {items.length} prepared</strong><span className="muted">{Math.round(done/items.length*100)}%</span></div><div role="progressbar" aria-label="Checklist progress" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done} style={{height:8,background:"#e8eee2",borderRadius:8,overflow:"hidden"}}><div style={{height:"100%",width:`${done/items.length*100}%`,background:"#477451",transition:"width .2s"}}/></div>
 {items.map((item,i)=><label className="checkitem" key={item.text}><input type="checkbox" checked={checked[i]} onChange={e=>setChecked(old=>old.map((v,j)=>i===j?e.target.checked:v))}/><span style={{flex:1}}>{item.text}<small style={{display:"block",color:"#7b8798",marginTop:3}}>{item.conditional}</small></span></label>)}
 <div className="notice">The checklist is a planning aid. It does not confirm that an application is complete or accepted. Check the latest official instructions and any requirements that apply to your circumstances.</div>
 <a className="source" href="https://www.immigration.gov.lk/pages_e.php?id=8" target="_blank" rel="noreferrer">Verify against official passport requirements ↗</a>
 <button className="primary" style={{display:"block",marginTop:18}} disabled={done===0} onClick={()=>{if(window.confirm("Clear all checklist progress saved in this browser?"))setChecked(items.map(()=>false));}}>Clear checklist</button>
 </section><SiteFooter/></main></>;
}
