import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { services } from "@/lib/services";
import { SiteFooter } from "@/components/site-footer";
export function generateStaticParams(){return services.map(s=>({slug:s.slug}));}
export default async function ServiceDetail({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const service=services.find(s=>s.slug===slug);if(!service)notFound();
 if(service.slug!=="passport")return <><SiteHeader/><main className="shell"><div className="page-title"><h1>{service.title}</h1><p>This guide is planned but not yet activated. We will publish it only after checking current information from {service.authority}.</p></div><a className="source" href={service.source} target="_blank" rel="noreferrer">Visit official authority ↗</a><p><Link href="/services">← All services</Link></p><SiteFooter/></main></>;
 return <><SiteHeader/><main className="shell">
  <div className="page-title"><span className="pill">AVAILABLE GUIDE</span><h1>Passport application and renewal</h1><p>Prepare the supporting documents and review the official instructions before applying.</p></div>
  <div className="contentgrid">
   <section className="panel"><h2>Documents to prepare</h2><p className="muted">The Department&apos;s passport guidance lists these supporting documents. Some are conditional.</p>
    <div className="steps">
     {["Current/previous passport and a photocopy of the biodata page, if you have one","Original birth certificate and a photocopy","Original National Identity Card and a photocopy","Photo studio acknowledgement","Marriage certificate and photocopy, where needed to confirm a name after marriage","Relevant professional/educational documents, where applicable"].map((v,i)=><div className="step" key={v}><span className="stepnum">{i+1}</span><div style={{fontSize:13,lineHeight:1.5}}>{v}</div></div>)}
    </div>
    <div className="notice">This is a general preparation list, not a personalized eligibility decision. Check the Department&apos;s current instructions before applying.</div>
   </section>
   <section className="panel"><h2>Next steps</h2><div className="steps" style={{marginTop:16}}>
    {["Review the official passport requirements page.","Download and read the current application form (Form K-35A).","Gather original documents and required photocopies.","Confirm your specific circumstances and any additional requirements with the Department."].map((v,i)=><div className="step" key={v}><span className="stepnum">{i+1}</span><div style={{fontSize:13,lineHeight:1.5}}>{v}</div></div>)}
   </div>
   <a className="source" href={service.source} target="_blank" rel="noreferrer">Official passport requirements ↗</a><br/>
   <a className="source" href={service.formSource} target="_blank" rel="noreferrer">Official application forms ↗</a>
   <p style={{marginTop:25}}><Link className="primary" href="/checklist">Open my checklist →</Link></p>
   </section>
  </div>
  <SiteFooter/>
 </main></>;
}