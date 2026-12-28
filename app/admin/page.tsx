"use client";
import {useState} from "react";
import {useStored} from "@/lib/store";
const names=["Asha Rao","Ben Cole","Chen Li","Dev Shah","Eva Ruiz","Farid Khan","Gita Nair"];
export default function Admin(){
  const [users,setUsers]=useStored("users",names.map((name,i)=>({name,role:["Admin","Compliance Officer","Advisor","Auditor"][i%4],status:["Active","Pending","Suspended"][i%3],perms:["Read"]})));
  const [rules,setRules]=useStored("rules",["FINRA-2210","SEC-17a-4","DISC-09"].map(id=>({id,severity:"High",on:true})));
  const [flags,setFlags]=useStored<Record<string,boolean>>("flags",{"AI substring validation":true,"Presidio PII masking":false,"Precedent lookup":true});
  const [log,setLog]=useStored<string[]>("log",["System started"]);
  const [q,setQ]=useState(""),[page,setPage]=useState(0),[asc,setAsc]=useState(true),[edit,setEdit]=useState<string>(),[lq,setLq]=useState("");
  const note=(s:string)=>setLog(l=>[`${new Date().toLocaleTimeString()} ${s}`,...l]);
  const found=users.filter(u=>u.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>(asc?1:-1)*a.name.localeCompare(b.name));
  const u=users.find(x=>x.name===edit);
  const update=(name:string,p:object)=>{setUsers(us=>us.map(x=>x.name===name?{...x,...p}:x));note(`Updated ${name}`)};
  return <div className="grid gap-4 lg:grid-cols-2">
    <section className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-4">{[["Documents reviewed","1,284"],["Violations flagged","37"],["Pass rate","97.1%"],["Average review time","14 min"]].map(([l,v])=><div key={l} className="card">{l}<h2 className="text-3xl text-gold">{v}</h2></div>)}</section>
    {([["Reviews per month",[["Sep",260],["Oct",310],["Nov",340],["Dec",374]]],["Violations by rule",[["FINRA-2210",21],["SEC-17a-4",9],["DISC-09",7]]]] as [string,[string,number][]][]).map(([title,data])=><section key={title} className="card"><h2>{title}</h2><div className="flex h-40 items-end gap-3">{data.map(([l,v])=><div key={l} className="flex h-full flex-1 flex-col justify-end text-center text-xs">{v}<div className="pop bg-gold" style={{height:`${v/Math.max(...data.map(d=>d[1]))*75}%`}}/>{l}</div>)}</div></section>)}
    <section className="card space-y-2 text-sm"><h2 className="text-xl">Users</h2><input className="inp" placeholder="Search users" value={q} onChange={e=>{setQ(e.target.value);setPage(0)}}/> <button className="btn" onClick={()=>setAsc(!asc)}>Sort {asc?"A to Z":"Z to A"}</button>
      {found.slice(page*4,page*4+4).map(x=><div key={x.name} className="flex gap-2"><span className="flex-1">{x.name}</span><span>{x.role}</span><span className="text-gold">{x.status}</span><button className="btn" onClick={()=>setEdit(x.name)}>Edit role</button></div>)}
      <button className="btn" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button> <button className="btn" disabled={(page+1)*4>=found.length} onClick={()=>setPage(page+1)}>Next</button>
      {u&&<div className="card pop space-y-2"><b>{u.name}</b><select className="inp ml-2" value={u.role} onChange={e=>update(u.name,{role:e.target.value})}>{["Admin","Compliance Officer","Advisor","Auditor"].map(r=><option key={r}>{r}</option>)}</select>
        <div>{["Read","Write","Approve","Admin"].map(p=><label key={p} className="mr-3"><input type="checkbox" checked={u.perms.includes(p)} onChange={()=>update(u.name,{perms:u.perms.includes(p)?u.perms.filter(x=>x!==p):[...u.perms,p]})}/> {p}</label>)}</div><button className="btn" onClick={()=>setEdit(undefined)}>Done</button></div>}</section>
    <section className="card space-y-2 text-sm"><h2 className="text-xl">Rules</h2>{rules.map(r=><div key={r.id} className="flex gap-2"><span className="flex-1">{r.id}</span><select className="inp" value={r.severity} onChange={e=>{setRules(rules.map(x=>x.id===r.id?{...x,severity:e.target.value}:x));note(`${r.id} severity changed`)}}>{["Low","Medium","High","Critical"].map(s=><option key={s}>{s}</option>)}</select><label><input type="checkbox" checked={r.on} onChange={()=>{setRules(rules.map(x=>x.id===r.id?{...x,on:!x.on}:x));note(`${r.id} toggled`)}}/> Active</label></div>)}
      <button className="btn" onClick={()=>{const id=prompt("Rule ID");if(id&&!rules.some(r=>r.id===id))setRules([...rules,{id,severity:"Low",on:true}])}}>Add rule</button>
      <h2 className="pt-3 text-xl">Feature flags</h2>{Object.entries(flags).map(([k,v])=><button key={k} className="btn flex w-full justify-between" onClick={()=>{setFlags({...flags,[k]:!v});note(`${k} ${v?"off":"on"}`)}}><span>{k}</span><b className={v?"text-gold":""}>{v?"On":"Off"}</b></button>)}</section>
    <section className="card text-sm lg:col-span-2"><h2 className="text-xl">System health (mock)</h2><p>API latency 82 ms. Database connected. Error rate 0.2%.</p><input className="inp my-2" placeholder="Filter audit log" value={lq} onChange={e=>setLq(e.target.value)}/>{log.filter(l=>l.toLowerCase().includes(lq.toLowerCase())).slice(0,10).map((l,i)=><p key={i}>{l}</p>)}</section>
  </div>;
}
