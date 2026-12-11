import {useEffect,useState} from 'react'
type Row={uid:string;studentId:string;player:string;section:string;active:boolean}
type NewRow={studentId:string;player:string;section:string}
type Result=NewRow&{password?:string;status?:string}
const groups={'8-ABRAHAM':'AB','8-ISAAC':'IS','8-MOSES':'MO','8-EZEKIEL':'EZ','8-ISAIAH':'IA','8-JEREMIAH':'JE','DEMO':'DEMO'}
export default function ManageStudents({request}:{request:(body:unknown)=>Promise<any>}){
 const [section,setSection]=useState<keyof typeof groups>('8-ABRAHAM')
 const [names,setNames]=useState('')
 const [start,setStart]=useState(1)
 const [rows,setRows]=useState<Row[]>([])
 const [results,setResults]=useState<Result[]>([])
 const [busy,setBusy]=useState(false)
 const [status,setStatus]=useState('')
 const [loaded,setLoaded]=useState(false)
 const [search,setSearch]=useState('')
 const [filter,setFilter]=useState('')
 const [exported,setExported]=useState(false)
 useEffect(()=>{void refresh()},[])
 useEffect(()=>{if(busy||(!exported&&results.some(r=>r.password))){const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)}},[busy,results,exported])
 const roster=names.split(/\r?\n/).map(n=>n.trim()).filter(Boolean)
 const preview:NewRow[]=roster.map((player,i)=>({player,section,studentId:groups[section]+'-'+String(start+i).padStart(3,'0')}))
 const duplicates=preview.some(r=>rows.some(x=>x.studentId===r.studentId))
 const invalid=preview.length>190||start<1||!Number.isInteger(start)||start+preview.length-1>999||roster.some(n=>n.length>100)||new Set(roster.map(n=>n.toLowerCase())).size!==roster.length
 async function refresh(){setBusy(true);try{const r=await request({action:'list'});setRows(r.rows);setLoaded(true);setStatus('Roster loaded.')}catch(e){setStatus(String(e))}finally{setBusy(false)}}
 async function create(){
  if(!loaded||invalid||duplicates||!preview.length||busy)return
  if(results.some(r=>r.password)&&!window.confirm('May credentials na hindi pa nawawala sa screen. Na-export mo na ba?'))return
  if(!window.confirm('Create '+preview.length+' accounts for '+section+'?'))return
  setBusy(true);setExported(false);let all:Result[]=[...results];const previousCount=all.length
  try{for(let i=0;i<preview.length;i+=10){setStatus('Processing '+i+' / '+preview.length);const r=await request({action:'create',rows:preview.slice(i,i+10)});all=[...all,...r.results];setResults([...all])}setStatus(all.slice(previousCount).filter(r=>r.status==='created').length+' created; '+all.slice(previousCount).filter(r=>r.status!=='created').length+' not created. Export credentials now.')}
  catch(e){setStatus('Stopped: '+String(e)+' — previous successful batches retained. Refresh before retrying.')}
  finally{try{const r=await request({action:'list'});setRows(r.rows)}catch{setLoaded(false)}setBusy(false)}
 }
 function exportCredentials(){
  const good=results.filter(r=>r.password);if(!good.length)return
  const cell=(v:unknown)=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,m=>"'"+m).replaceAll('"','""')+'"'
  const csv=[['Student ID','Name','Section','Password'],...good.map(r=>[r.studentId,r.player,r.section,r.password])].map(r=>r.map(cell).join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='chronos-private-credentials-'+new Date().toISOString().slice(0,10)+'.csv';a.click();URL.revokeObjectURL(url);setExported(true)
 }
 async function action(row:Row,action:string){
  if(!window.confirm(action+' '+row.studentId+'?'))return
  setBusy(true);try{const r=await request({action,uid:row.uid});if(r.password){setExported(false);setResults(old=>[...old.filter(x=>x.studentId!==r.studentId),r])};const list=await request({action:'list'});setRows(list.rows);setStatus('Account updated. '+(r.password?'Export new password privately.':''))}catch(e){setStatus(String(e))}finally{setBusy(false)}
 }
 return <section className="map-page rpg-admin"><div className="hero-panel"><div><p className="eyebrow">CHRONOS ACADEMY • TEACHER ADMIN</p><h2>Manage Student Accounts</h2><p>Register learners from any of the six Grade 8 sections. Paste one full name per line from Excel.</p></div></div>
 <div className="rpg-admin-stats">{[[rows.filter(r=>!r.studentId.startsWith("DEMO-")).length,"Registered learners"],[rows.filter(r=>r.active&&!r.studentId.startsWith("DEMO-")).length,"Active learners"],[rows.filter(r=>!r.active&&!r.studentId.startsWith("DEMO-")).length,"Inactive learners"],[rows.filter(r=>r.studentId.startsWith("DEMO-")).length,"Test accounts"]].map(([n,label])=><article key={label}><b>{n}</b><small>{label}</small></article>)}</div><button disabled={busy} onClick={refresh}>Load / Refresh Roster</button><p role="status" className="rpg-admin-status">{status}</p>
 <fieldset className="rpg-admin-panel" disabled={busy||!loaded}><legend>Bulk registration</legend><label>Section<select value={section} onChange={e=>{const next=e.target.value as keyof typeof groups;setSection(next);setStart(Math.max(0,...rows.filter(r=>r.studentId.startsWith(groups[next]+"-")).map(r=>Number(r.studentId.split("-")[1])||0))+1)}}>{Object.keys(groups).map(g=><option key={g}>{g}</option>)}</select></label>
 <label>First ID number<input type="number" min={1} max={999} value={start} onChange={e=>setStart(Number(e.target.value))}/></label>
 <label>Masterlist (one name per line)<textarea rows={8} value={names} onChange={e=>setNames(e.target.value)} placeholder="Paste the names from one Excel column"/></label>
 <p>{preview.length} accounts • {preview[0]?.studentId||'—'} to {preview.at(-1)?.studentId||'—'}</p>{duplicates&&<p>Some IDs already exist. Choose unused starting numbers.</p>}{invalid&&<p>Check duplicate names, length and ID range.</p>}
 <div className="rpg-admin-scroll">{preview.map(r=><p key={r.studentId}>{r.studentId} — {r.player}</p>)}</div>
 <button className="primary" disabled={invalid||duplicates||!preview.length} onClick={create}>Generate Student Accounts</button></fieldset>
 {results.length>0&&<section className="rpg-admin-panel"><h3>Registration results</h3><p>Generated passwords are available only in this session’s private CSV export. Do not share the full credential file with learners.</p><button disabled={busy||!results.some(r=>r.password)} onClick={exportCredentials}>Export private credentials CSV</button> <button disabled={busy} onClick={()=>{if(window.confirm('Clear credentials from this screen?'))setResults([])}}>Clear results</button><div style={{maxHeight:240,overflow:'auto'}}>{results.map((r,i)=><p key={r.studentId+'-'+i}>{r.studentId} — {r.status||'password reset'}</p>)}</div></section>}
 <section className="rpg-admin-panel"><h3>Registered students ({rows.length})</h3><div className="rpg-admin-toolbar"><select aria-label="Filter section" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All sections</option>{Object.keys(groups).map(g=><option key={g}>{g}</option>)}</select><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search ID or name"/></div><div style={{overflowX:'auto'}}><table><thead><tr><th>ID</th><th>Name</th><th>Section</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.filter(r=>(!filter||(filter==='DEMO'?r.studentId.startsWith('DEMO-'):r.section===filter&&!r.studentId.startsWith('DEMO-')))&&(r.studentId+' '+r.player).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>a.studentId.localeCompare(b.studentId)).map(r=><tr key={r.uid}><td>{r.studentId}</td><td>{r.player}</td><td>{r.section}</td><td>{r.active?'Active':'Inactive'}</td><td><button disabled={busy} onClick={()=>action(r,'reset')}>Reset password</button> <button disabled={busy} onClick={()=>action(r,r.active?'deactivate':'activate')}>{r.active?'Deactivate':'Activate'}</button></td></tr>)}</tbody></table></div></section></section>
}
