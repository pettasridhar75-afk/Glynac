"use client";
import {useState} from "react";
import {ReactFlow,Background,Controls,MiniMap,addEdge,useNodesState,useEdgesState,type Node,type Edge} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
type Data={label:string;kind:string;ruleId:string;description:string;severity:string;tags:string};
type N=Node<Data>;
const colors:Record<string,string>={Root:"#c99a2e",Rule:"#3b82f6",Condition:"#8b5cf6",Action:"#10b981"};
const mk=(id:string,kind:string,x:number,y:number):N=>({id,position:{x,y},data:{label:`${kind} ${id}`,kind,ruleId:"",description:"",severity:"Low",tags:""},style:{border:`3px solid ${colors[kind]}`,color:"#0e1b33"}});
function problems(nodes:N[],edges:Edge[]){
  const out:string[]=[];
  nodes.forEach(n=>{if(n.data.kind!=="Root"&&!edges.some(e=>e.target===n.id))out.push(`${n.data.label} has no parent`)});
  const loop=(id:string,seen:string[]):boolean=>seen.includes(id)||edges.filter(e=>e.source===id).some(e=>loop(e.target,[...seen,id]));
  if(nodes.some(n=>loop(n.id,[])))out.push("The tree has a circular link");
  return out;
}
export default function Tree(){
  const [nodes,setNodes,onNodes]=useNodesState<N>([mk("1","Root",200,0),mk("2","Rule",200,120)]);
  const [edges,setEdges,onEdges]=useEdgesState<Edge>([{id:"1-2",source:"1",target:"2"}]);
  const [sel,setSel]=useState<string>(),[q,setQ]=useState(""),[json,setJson]=useState<string>(),[msg,setMsg]=useState(""),[grid,setGrid]=useState(true);
  const node=nodes.find(n=>n.id===sel);
  const newId=()=>String(Date.now());
  const layout=()=>{const depth=(id:string,s=0):number=>{const e=edges.find(x=>x.target===id);return e&&s<nodes.length?depth(e.source,s+1):s};const count:number[]=[];setNodes(ns=>{count.length=0;return ns.map(n=>{const d=depth(n.id);count[d]=(count[d]??0)+1;return {...n,position:{x:(count[d]-1)*200,y:d*120}}})})};
  const load=()=>{try{const v=JSON.parse(json!);if(!Array.isArray(v.nodes)||!Array.isArray(v.edges))throw 0;setNodes(v.nodes);setEdges(v.edges);setJson(undefined)}catch{setMsg("Import failed: the JSON needs nodes and edges arrays.")}};
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">{Object.keys(colors).map(k=><button key={k} draggable className="btn" style={{borderColor:colors[k]}} onDragStart={e=>e.dataTransfer.setData("kind",k)} onClick={()=>setNodes(n=>[...n,mk(newId(),k,0,0)])}>{k}</button>)}
      <input className="inp" placeholder="Search nodes" value={q} onChange={e=>setQ(e.target.value)}/>
      <button className="btn" onClick={layout}>Auto-layout tree</button><button className="btn" onClick={()=>setGrid(!grid)}>Toggle grid</button>
      <button className="btn" onClick={()=>setMsg(problems(nodes,edges).join(". ")||"Tree is valid.")}>Validate</button>
      <button className="btn" onClick={()=>setJson(JSON.stringify({nodes,edges},null,2))}>Import or export JSON</button></div>
    <p role="status" className="text-sm text-gold">{msg}</p>
    {json!==undefined&&<div className="card pop"><textarea className="inp h-48 w-full font-mono" value={json} onChange={e=>setJson(e.target.value)}/><button className="btn" onClick={load}>Import</button> <button className="btn" onClick={()=>navigator.clipboard.writeText(json)}>Copy</button> <button className="btn" onClick={()=>setJson(undefined)}>Close</button></div>}
    <div className="grid gap-2 md:grid-cols-[1fr_260px]">
      <div className="h-[65vh] rounded-lg bg-slate-50" onDragOver={e=>e.preventDefault()}>
        <ReactFlow nodes={nodes.map(n=>({...n,data:{...n.data},style:{...n.style,boxShadow:q&&n.data.label.toLowerCase().includes(q.toLowerCase())?"0 0 0 6px #c99a2e":undefined}}))} edges={edges}
          onNodesChange={onNodes} onEdgesChange={onEdges} onConnect={c=>setEdges(e=>addEdge(c,e.filter(x=>x.target!==c.target)))} onNodeClick={(_,n)=>setSel(n.id)} fitView
          onInit={flow=>{const el=document.querySelector<HTMLElement>(".react-flow");if(el)el.ondrop=e=>{const k=e.dataTransfer?.getData("kind");if(k){const p=flow.screenToFlowPosition({x:e.clientX,y:e.clientY});setNodes(n=>[...n,mk(newId(),k,p.x,p.y)])}}}}>
          {grid&&<Background/>}<Controls/><MiniMap/></ReactFlow></div>
      <aside className="card space-y-2">{node?<>
        {(["label","ruleId","description","severity","tags"] as const).map(f=><label key={f} className="block text-sm capitalize">{f==="ruleId"?"Rule ID":f}<input className="inp w-full" value={node.data[f]} onChange={e=>setNodes(ns=>ns.map(n=>n.id===sel?{...n,data:{...n.data,[f]:e.target.value}}:n))}/></label>)}
        <button className="btn" onClick={()=>{const id=newId();setNodes(n=>[...n,mk(id,"Rule",node.position.x,node.position.y+120)]);setEdges(e=>[...e,{id:`${node.id}-${id}`,source:node.id,target:id}])}}>Add child</button>
        <button className="btn" onClick={()=>setNodes(n=>[...n,{...node,id:newId(),selected:false,position:{x:node.position.x+40,y:node.position.y+60}}])}>Duplicate</button>
        <button className="btn" onClick={()=>{setNodes(n=>n.filter(x=>x.id!==sel));setEdges(e=>e.filter(x=>x.source!==sel&&x.target!==sel));setSel(undefined)}}>Delete</button></>:<p>Select a node to edit it. Drag between node handles to link or re-parent.</p>}</aside>
    </div></div>;
}
