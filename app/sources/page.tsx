import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
const links=[
 {name:"Department of Immigration and Emigration – Passport information",url:"https://www.immigration.gov.lk/pages_e.php?id=8",desc:"Primary reference for the passport supporting-document list."},
 {name:"Department of Immigration and Emigration – Application forms",url:"https://www.immigration.gov.lk/pages_e.php?id=24",desc:"Official forms and application documents."},
 {name:"Department of Immigration and Emigration – General instructions",url:"https://www.immigration.gov.lk/pages_e.php?id=7",desc:"General instructions published by the Department."},
 {name:"Department for Registration of Persons",url:"https://drp.gov.lk/",desc:"Official authority for National Identity Card services."},
 {name:"Department of Motor Traffic",url:"https://dmt.gov.lk/",desc:"Official authority for driving licence services."},
 {name:"Registrar General's Department",url:"https://www.rgd.gov.lk/",desc:"Official authority for civil registration information."}
];
export default function SourcesPage(){return <><SiteHeader/><main className="shell"><div className="page-title"><h1>Official information sources</h1><p>CivicLens should always direct citizens to the responsible government authority for current requirements.</p></div><div style={{display:"grid",gap:12,maxWidth:850}}>{links.map(l=><article className="panel" key={l.url}><h3>{l.name}</h3><p className="muted">{l.desc}</p><a className="source" href={l.url} target="_blank" rel="noreferrer">Open official website ↗</a></article>)}</div><div className="notice" style={{maxWidth:850}}>The service cards and links do not mean all listed services have been researched or implemented in this MVP. Passport content is a starter snapshot and must be rechecked against the live Department website before public use.</div><SiteFooter/></main></>}