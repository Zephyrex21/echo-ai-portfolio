import {useState} from "react";
import {BriefcaseBusiness,AudioLines,FileDown,ArrowUpRight,GraduationCap} from "lucide-react";
import type {Requirement} from "./Report";
import type {Project} from "./Project";

const roles:Record<string,string> = {
  "AI engineer":"Required Python\nRAG and reranking\nFastAPI\nPreferred PyTorch\nModel evaluation",
  "Data analyst":"Required SQL\nPython\nData visualization\nPreferred GeoPandas\nStatistics",
  "Full stack":"Required React and TypeScript\nNode.js\nPostgreSQL\nPreferred WebSockets\nAPI design"
};
export function Heading({studio=false}:{studio?:boolean}){
  const Icon=studio?AudioLines:BriefcaseBusiness;
  return <div className="workspaceHeading">
    <span><Icon size={24}/></span>
    <div><small>{studio?"02   /   PRACTISE":"01   /   EXPLORE"}</small>
    <h2>{studio?"Interview Studio":"Job Intelligence"}</h2>
    <p>{studio?"Pick a project, rehearse a clear answer and review your three rounds.":"See where Saurabh’s work matches a role and what still needs evidence."}</p></div>
  </div>
}
export function Templates({set,disabled}:{set:(v:string)=>void;disabled:boolean}){
  return <div className="chips templates">{Object.entries(roles).map(([name,text])=>
    <button key={name} disabled={disabled} onClick={()=>set(text)}>{name}</button>
  )}</div>
}
export function requirementLines(text: string) {
  return text.split(/[\n;,•]+/).map(s=>s.replace(/^[\s•*-]+|[\s•*-]+$/g,"")).filter(Boolean);
}
export function Lines({text}:{text:string}){
  const all = requirementLines(text);
  const n=new Set(all).size;
  return <small className="lineCount">{n} / 60 requirements {all.length>n?"· Duplicates grouped":""} {n>60?"· Split into smaller batches":""}</small>
}
export function download(name:string,text:string){
  const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;link.download=name+".txt";link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export type Drill={skill:string;project:string;question:string};
export function Matches({rows,cards,practice}:{rows:Requirement[];cards:Project[];practice:(item:Drill)=>void}){
  const [view,filter]=useState("All"),[required,only]=useState(false);
  const must=(r:Requirement)=>/\b(must|required|essential)\b/i.test(r.requirement);
  const optional=(r:Requirement)=>/preferred|nice to have|bonus/i.test(r.requirement);
  const group=rows.filter(r=>!required||must(r));
  const visible=group.filter(r=>view==="All"||view===r.status);
  function exportRows(){
    download("ECHO-role-review",["Role evidence · "+view+(required?" · Required only":""),...visible.map(r=>[
      r.requirement,r.status,...r.evidence.map(e=>e.name+" · "+e.terms.join(", ")+" — "+e.link.url),
      r.unresolved?"Check separately — "+r.unresolved:"",r.discussion].filter(Boolean).join("\n"))].join("\n\n"));
  }
  return <div className="matchList">
    <div className="bar"><h3>Review matches</h3><button disabled={!visible.length} onClick={exportRows}><FileDown size={15}/>Export view</button></div>
    <div className="chips">{["All","Documented","Partial","Not documented"].map(s=><button key={s} aria-pressed={view===s} onClick={()=>filter(s)}>{s} · {s==="All"?group.length:group.filter(r=>r.status===s).length}</button>)}</div>
    <label><input type="checkbox" checked={required} onChange={e=>only(e.target.checked)}/>Required only</label>
    {!visible.length&&<p>No lines match these filters.</p>}
    {visible.map(r=>{
      const project=cards.find(c=>c.name===r.evidence.find(e=>cards.some(p=>p.name===e.name))?.name);
      const skill=project?.skills.find(s=>r.evidence.some(e=>e.name===project.name&&e.terms.includes(s)));
      return <section key={r.requirement} data-result={r.status}>
        <strong>{r.status}</strong><small>{must(r)?"Required":optional(r)?"Preferred":"Priority unspecified"}</small>
        <h3>{r.requirement}</h3>
        {r.evidence.map(e=><a key={e.name} href={e.link.url} target="_blank" rel="noreferrer">{e.name} · {e.terms.join(", ")} <ArrowUpRight size={15}/></a>)}
        {r.unresolved&&<p className="checkGap">Check separately — {r.unresolved}</p>}
        <p>{r.discussion}</p>
        {project&&skill&&<button className="drill" onClick={()=>practice({project:project.id,skill,question:"How did you use "+skill+" in "+project.name+", and how would you verify the result?"})}><GraduationCap size={16}/>Practise in Studio</button>}
      </section>
    })}
  </div>
}
