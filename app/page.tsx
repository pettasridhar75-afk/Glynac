import Link from "next/link";

const modules=[
 {href:"/vdr",name:"Data room",text:"Keep client agreements in one place, control who sees them and check every action.",points:["Folders, search and upload","Highlighted risky clauses","Permissions and audit log"],demo:["Investment_Agreement_2026.pdf","SEC_Disclosure.txt","audit.json"]},
 {href:"/chat",name:"Assistant",text:"Ask a compliance question and follow the answer back to its rule.",points:["Streaming replies","Clickable citations","File attachments and threads"],demo:["Does Section 4 break FINRA 2210?","Likely yes. Remove the guarantee.","FINRA Rule 2210"]},
 {href:"/tree",name:"Policy tree",text:"Draw your rules as connected nodes and catch gaps before an audit does.",points:["Drag, link and edit","Auto-layout and mini-map","Validation and JSON export"],demo:["Root policy","Rule: DISC-09","Action: Add disclosure"]},
 {href:"/admin",name:"Admin",text:"Manage people, rules and feature flags from one screen.",points:["Review charts","Roles and permissions","Rules, flags and logs"],demo:["Pass rate 97.1%","Violations flagged 37","Precedent lookup: On"]},
];
const steps=[["Open the agreement","Pick the file in the data room and see the flagged clause.","/vdr"],["Ask the assistant","Check the clause and open the cited rule.","/chat"],["Update the policy","Add a rule node and link it into the tree.","/tree"],["Confirm access","Review activity, set roles and switch on features.","/admin"]];
const roles=[["Compliance officers","Find flagged language and prove who did what."],["Wealth managers","Get a clear answer before a document reaches a client."],["Risk directors","See violation trends and which rules drive them."],["Administrators","Change roles and flags without a code release."]];
const cta="rounded-full bg-gold px-6 py-3 font-bold text-ink transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/30";
const wrap="mx-auto max-w-6xl px-5 py-20";

export default function Home(){
 return <div className="-m-4">
  <section className="bg-ink text-white">
   <div className={`${wrap} grid items-center gap-12 lg:grid-cols-2`}>
    <div>
     <h2 className="text-5xl leading-tight md:text-6xl">Catch the risky sentence before the regulator does.</h2>
     <p className="mt-5 max-w-md text-lg text-slate-300">Documents, AI guidance, policy rules and admin controls in one compliance workspace.</p>
     <div className="mt-8 flex flex-wrap items-center gap-5"><Link href="/vdr" className={cta}>Open the data room</Link><a href="#modules" className="underline underline-offset-4">See all modules</a></div>
    </div>
    <div className="float rounded-lg bg-white p-8 text-ink shadow-2xl" aria-label="Sample flagged agreement">
     <h3 className="border-b pb-3 font-bold">Investment agreement, section 4</h3>
     <p className="mt-4 text-xl leading-loose">The adviser <span className="sweep">promises guaranteed returns of 12%</span> each year. Fees are billed quarterly.</p>
     <p className="note mt-5 border-l-4 border-gold pl-3 text-sm">Flagged under FINRA 2210: performance must not be promised.</p>
    </div>
   </div>
  </section>

  <section id="modules" className="bg-slate-100 text-ink">
   <div className={wrap}>
    <h2 className="text-4xl">Four tools that work together</h2>
    <div className="mt-10 space-y-6">{modules.map((m,i)=><article key={m.href} className="grid gap-8 rounded-2xl border border-slate-300 bg-white p-8 md:grid-cols-2">
      <div className={i%2?"md:order-2":""}><h3 className="text-2xl font-bold">{m.name}</h3><p className="mt-2 text-slate-600">{m.text}</p>
       <ul className="mt-4 list-disc pl-5">{m.points.map(p=><li key={p}>{p}</li>)}</ul>
       <Link href={m.href} className="mt-6 inline-block rounded-full border-2 border-ink px-5 py-2 font-bold transition hover:bg-ink hover:text-white">Open {m.name.toLowerCase()}</Link></div>
      <div className="space-y-3 rounded-xl bg-ink p-6 text-sm text-white">{m.demo.map((d,j)=><div key={d} className="rounded-md border border-white/20 p-3 transition hover:translate-x-2 hover:border-gold" style={{marginLeft:m.href==="/tree"?j*28:0}}>{d}</div>)}</div>
    </article>)}</div>
   </div>
  </section>

  <section className="bg-gold text-ink">
   <div className={wrap}>
    <h2 className="text-4xl">One policy review, start to finish</h2>
    <ol className="mt-10 grid gap-6 md:grid-cols-4">{steps.map(([t,d,h],i)=><li key={t} className="border-t-4 border-ink pt-4"><span className="text-3xl font-bold">{i+1}</span><h3 className="mt-2 text-lg font-bold"><Link href={h} className="hover:underline">{t}</Link></h3><p className="mt-1">{d}</p></li>)}</ol>
   </div>
  </section>

  <section className="bg-white text-ink">
   <div className={wrap}>
    <h2 className="text-4xl">Who it is for</h2>
    <dl className="mt-8 divide-y divide-slate-300">{roles.map(([r,d])=><div key={r} className="grid gap-2 py-5 md:grid-cols-[1fr_2fr]"><dt className="text-xl font-bold">{r}</dt><dd className="text-slate-600">{d}</dd></div>)}</dl>
   </div>
  </section>

  <footer className="bg-ink text-center text-white">
   <div className={wrap}><h2 className="text-4xl">Start with a real file</h2><p className="mb-8 mt-3 text-slate-300">The workspace runs on sample data, so you can try everything.</p><Link href="/vdr" className={cta}>Open the data room</Link></div>
  </footer>
 </div>;
}
