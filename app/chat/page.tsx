"use client";
import {useRef,useState} from "react";
import {useStored} from "@/lib/store";
type Msg={role:"user"|"ai";text:string;files?:string[];cite?:boolean};
type Thread={id:number;title:string;pinned?:boolean;msgs:Msg[]};
const reply="**Yes, this is a likely problem.** Promising guaranteed returns conflicts with fair and balanced communication rules.\n- Remove the guarantee\n- Add a risk disclosure\n```\nReturns are not guaranteed and you may lose money.\n```";
const rich=(t:string)=>t.split("```").map((block,i)=>i%2?<div key={i} className="my-2 rounded bg-black/30 p-2"><button className="btn float-right" onClick={()=>navigator.clipboard.writeText(block.trim())}>Copy code</button><pre className="whitespace-pre-wrap">{block.trim()}</pre></div>:<div key={i}>{block.split("\n").map((l,j)=><p key={j}>{l.split("**").map((s,k)=>k%2?<b key={k}>{s}</b>:s)}</p>)}</div>);
export default function Chat(){
  const [threads,setThreads]=useStored<Thread[]>("threads",[{id:1,title:"Agreement review",msgs:[]}]);
  const [active,setActive]=useState(1),[input,setInput]=useState(""),[files,setFiles]=useState<string[]>([]),[q,setQ]=useState(""),[cite,setCite]=useState(false),[busy,setBusy]=useState(false);
  const timer=useRef<ReturnType<typeof setInterval>>(undefined);
  const t=threads.find(x=>x.id===active)??threads[0];
  const edit=(id:number,f:(t:Thread)=>Thread)=>setThreads(ts=>ts.map(x=>x.id===id?f(x):x));
  const add=()=>{const id=Date.now();setThreads(ts=>[{id,title:"New thread",msgs:[]},...ts]);setActive(id)};
  const stream=(base:Msg[])=>{const id=t.id;let n=0;setBusy(true);clearInterval(timer.current);
    timer.current=setInterval(()=>{n+=4;edit(id,x=>({...x,msgs:[...base,{role:"ai",text:reply.slice(0,n),cite:n>=reply.length}]}));if(n>=reply.length){clearInterval(timer.current);setBusy(false)}},25)};
  const send=(text=input)=>{if(!text.trim()||busy||!t)return;const msgs:Msg[]=[...t.msgs,{role:"user",text,files}];edit(t.id,x=>({...x,msgs}));setInput("");setFiles([]);stream(msgs)};
  return <div className="grid gap-4 md:grid-cols-[230px_1fr]">
    <aside className="card space-y-2"><button className="btn w-full" onClick={add}>New thread</button>
      {[...threads].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)).map(x=><div key={x.id} className={`rounded p-2 text-sm ${x.id===t?.id?"bg-gold/20":""}`}>
        <button disabled={busy} className="block w-full text-left font-bold" onClick={()=>setActive(x.id)}>{x.title}</button>
        <button className="mr-2" onClick={()=>edit(x.id,v=>({...v,pinned:!v.pinned}))}>{x.pinned?"Unpin":"Pin"}</button>
        <button className="mr-2" onClick={()=>{const n=prompt("Thread name",x.title);if(n)edit(x.id,v=>({...v,title:n}))}}>Rename</button>
        <button disabled={busy} onClick={()=>setThreads(ts=>ts.filter(v=>v.id!==x.id))}>Delete</button></div>)}</aside>
    <section className="card space-y-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();setFiles(Array.from(e.dataTransfer.files,f=>f.name))}}>
      <input className="inp w-full" placeholder="Search messages" value={q} onChange={e=>setQ(e.target.value)}/>
      {t?.msgs.map((m,i)=>(!q||m.text.toLowerCase().includes(q.toLowerCase()))&&<div key={i} className={`pop max-w-xl rounded-lg p-3 text-sm ${m.role==="user"?"ml-auto bg-gold/20":"border border-slate-500/40"}`}>
        {rich(m.text)}{m.files?.map(f=><span key={f} className="btn">{f}</span>)}
        {m.cite&&<button className="btn mt-2 rounded-full" onClick={()=>setCite(!cite)}>FINRA Rule 2210</button>}
        {m.cite&&cite&&<div className="card pop mt-2">Summary: member communications must be fair and balanced, and may not predict or promise performance. <a className="underline" target="_blank" href="https://www.finra.org/rules-guidance/rulebooks/finra-rules/2210">Read the rule</a></div>}
        <div className="mt-2 flex gap-2 opacity-70"><button onClick={()=>navigator.clipboard.writeText(m.text)}>Copy</button>
          {m.role==="user"?<button onClick={()=>setInput(m.text)}>Edit prompt</button>:<><button disabled={busy} onClick={()=>stream(t.msgs.slice(0,i))}>Regenerate</button><button onClick={e=>e.currentTarget.textContent="Liked"}>👍</button><button onClick={e=>e.currentTarget.textContent="Disliked"}>👎</button></>}</div></div>)}
      {!t&&<p>Create a thread to start.</p>}
      <button className="btn" onClick={()=>send("Check the investment agreement for guaranteed return clauses")}>Check agreement for guaranteed return clauses</button>
      <div>{files.map(f=><button key={f} className="btn mr-1" onClick={()=>setFiles(files.filter(x=>x!==f))}>{f} ×</button>)}</div>
      <div className="flex gap-2"><label className="btn cursor-pointer">Attach<input type="file" multiple hidden onChange={e=>setFiles(Array.from(e.target.files??[],f=>f.name))}/></label>
        <input className="inp flex-1" placeholder="Ask about a rule" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}/><button className="btn" onClick={()=>send()}>Send</button></div>
    </section></div>;
}
