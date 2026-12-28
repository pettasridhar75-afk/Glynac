"use client";
import {useState} from "react";
import {useStored} from "@/lib/store";
type Tag="Public"|"Internal Only"|"Confidential"|"Restricted";
type Doc={id:number;name:string;folder:string;date:string;tag:Tag;text:string;flag?:string;perms:Record<string,string[]>;log:string[]};
const mk=(id:number,name:string,folder:string,tag:Tag,text:string,flag?:string):Doc=>({id,name,folder,tag,text,flag,date:`2026-12-${10+id}`,perms:{Admin:["View","Edit","Share"]},log:[`Uploaded by A. Rao, 2026-12-${10+id}`]});
const seed=[mk(1,"Investment_Agreement_2026.pdf","Agreements","Confidential","Section 4. The adviser promises guaranteed returns of 12% each year. Fees are billed quarterly.","guaranteed returns of 12%"),
mk(2,"SEC_Disclosure.txt","Disclosures","Public","Past performance does not predict future results."),mk(3,"audit.json","Audits","Restricted",'{"year":2026,"findings":2}')];
export default function Vdr(){
  const [docs,setDocs]=useStored<Doc[]>("docs",seed);
  const [folder,setFolder]=useState("All"),[q,setQ]=useState(""),[sort,setSort]=useState<"name"|"date"|"tag">("name");
  const [open,setOpen]=useState<number>(),[sel,setSel]=useState<number[]>([]),[extra,setExtra]=useState<string[]>([]);
  const folders=["All",...new Set([...docs.map(d=>d.folder),...extra])];
  const list=docs.filter(d=>(folder==="All"||d.folder===folder)&&d.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a[sort].localeCompare(b[sort]));
  const doc=docs.find(d=>d.id===open);
  const patch=(id:number,p:Partial<Doc>,event:string)=>setDocs(ds=>ds.map(d=>d.id===id?{...d,...p,log:[`${event}, ${new Date().toLocaleString()}`,...d.log]}:d));
  const upload=async(files:FileList|null)=>{for(const f of Array.from(files??[])){const text=/\.(txt|md|json)$/.test(f.name)?await f.text():"Mock preview for this file.";setDocs(ds=>[...ds,{...mk(Date.now()+Math.random(),f.name,folder==="All"?"Uploads":folder,"Internal Only",text),date:new Date().toISOString().slice(0,10),log:["Uploaded just now"]}])}};
  return <div className="grid gap-4 lg:grid-cols-[180px_1fr_1fr]">
    <aside className="card space-y-1">{folders.map(f=><button key={f} className={`btn block w-full text-left ${f===folder?"bg-gold/20":""}`} onClick={()=>setFolder(f)}>{f}</button>)}
      <button className="btn" onClick={()=>{const n=prompt("Folder name");if(n)setExtra([...extra,n])}}>New folder</button></aside>
    <section className="card space-y-2" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files)}}>
      <p className="text-sm">Data room / {folder}{sel.length>0&&` (${sel.length} selected)`}</p>
      <div className="flex gap-2"><input className="inp flex-1" placeholder="Search files" value={q} onChange={e=>setQ(e.target.value)}/>
        <select className="inp" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="name">Name</option><option value="date">Date</option><option value="tag">Sensitivity</option></select></div>
      {list.map(d=><div key={d.id} className="flex items-center gap-2 border-b border-slate-500/30 py-2 text-sm">
        <input type="checkbox" checked={sel.includes(d.id)} onChange={()=>setSel(sel.includes(d.id)?sel.filter(i=>i!==d.id):[...sel,d.id])}/>
        <button className="flex-1 text-left hover:text-gold" onClick={()=>{setOpen(d.id);patch(d.id,{},"Viewed")}}>{d.name}</button><span className="rounded bg-gold/20 px-2">{d.tag}</span></div>)}
      {!list.length&&<p>No files match. Clear the search or drop a file here.</p>}
      <label className="block cursor-pointer rounded border-2 border-dashed border-gold/60 p-4 text-center text-sm">Drop files here or click to upload<input type="file" multiple hidden onChange={e=>upload(e.target.files)}/></label>
    </section>
    {doc?<section key={doc.id} className="card pop space-y-3">
      <h2 className="break-all text-xl">{doc.name}</h2>
      <pre className="whitespace-pre-wrap text-sm">{doc.flag?doc.text.split(doc.flag).map((p,i)=><span key={i}>{i>0&&<mark className="bg-gold">{doc.flag}</mark>}{p}</span>):doc.text}</pre>
      <div className="flex flex-wrap gap-2"><button className="btn" onClick={()=>{const n=prompt("New name",doc.name);if(n)patch(doc.id,{name:n},"Renamed")}}>Rename</button>
        <select className="inp" value={doc.tag} onChange={e=>patch(doc.id,{tag:e.target.value as Tag},"Permission changed")}>{["Public","Internal Only","Confidential","Restricted"].map(t=><option key={t}>{t}</option>)}</select></div>
      <table className="text-sm"><tbody>{["Admin","Compliance Officer","Advisor","Auditor"].map(r=><tr key={r}><td className="pr-3">{r}</td>{["View","Edit","Share"].map(p=>{const has=doc.perms[r]??[];return <td key={p} className="pr-3"><label><input type="checkbox" checked={has.includes(p)} onChange={()=>patch(doc.id,{perms:{...doc.perms,[r]:has.includes(p)?has.filter(x=>x!==p):[...has,p]}},"Permission changed")}/> {p}</label></td>})}</tr>)}</tbody></table>
      <details><summary>Audit log</summary><ul className="border-l-2 border-gold pl-3 text-sm">{doc.log.map((l,i)=><li key={i}>{l}</li>)}</ul></details>
    </section>:<section className="card">Select a file to preview it.</section>}
  </div>;
}
