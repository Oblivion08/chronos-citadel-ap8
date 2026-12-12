import {useEffect,useRef,useState} from 'react'
import type {Level} from './gameData'
import './arcade.css'

export const arcadeNames=['Chronos Subway Dash','Escape Through Time','History Block Blast']
type Props={level:Level;onBack:()=>void;onComplete:()=>void;role?:string}
type Hazard={lane:number;y:number;kind:'coin'|'wall'|'low'|'high'}
type Run={lane:number;items:Hazard[];hp:number;coins:number;distance:number;spawn:number;jump:number;slide:number;phase:'ready'|'run'|'clue'|'lost'|'won';clues:number}
const initial=():Run=>({lane:1,items:[],hp:3,coins:0,distance:0,spawn:0,jump:0,slide:0,phase:'ready',clues:0})
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
export default function ArcadeMission(p:Props){return p.level.week===3?<Blocks {...p}/>:<Runner {...p}/>}
function Checkpoint({level,index,onPass}:{level:Level;index:number;onPass:()=>void}){
 const q=level.questions[index%level.questions.length], [choice,setChoice]=useState<number|null>(null)
 return <section className="arcade-clue"><p className="eyebrow">HISTORICAL CHECKPOINT</p><h3>{q.prompt}</h3><div className="arcade-choices">{q.choices.map((c,i)=><button key={i} disabled={choice===q.answer} onClick={()=>setChoice(i)}>{c}</button>)}</div>{choice!==null&&<p role="status">{choice===q.answer?q.explanation:'Balikan ang aralin at subukan muli.'}</p>}{choice===q.answer&&<button className="primary" onClick={onPass}>CONTINUE →</button>}</section>
}
function Runner({level,onBack,onComplete,role}:Props){
 const temple=level.week===2
 const game=useRef<Run>(initial()),[view,setView]=useState<Run>(initial())
 const touch=useRef<{x:number;y:number}|null>(null)
 const [paused,setPaused]=useState(false)
 const publish=()=>setView({...game.current,items:[...game.current.items]})
 const command=(key:string)=>{const g=game.current;if(g.phase!=='run'||paused)return;if(key==='left')g.lane=clamp(g.lane-1,0,2);if(key==='right')g.lane=clamp(g.lane+1,0,2);if(key==='jump'){g.jump=.8;g.slide=0}if(key==='slide'){g.slide=.8;g.jump=0}publish()}
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{const key=({ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'jump',w:'jump',' ':'jump',ArrowDown:'slide',s:'slide'} as Record<string,string>)[e.key];if(key&&game.current.phase==='run'&&!paused){e.preventDefault();command(key)}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[paused])
 useEffect(()=>{if(view.phase!=='run'||paused)return;let raf=0,last=0;const tick=(now:number)=>{const g=game.current;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(g.phase!=='run')return;g.distance+=dt*12;g.jump=Math.max(0,g.jump-dt);g.slide=Math.max(0,g.slide-dt);g.spawn-=dt;
 if(g.spawn<=0){g.spawn=temple?1.05:1.25;const lane=Math.floor(Math.random()*3);const safe=(lane+1+Math.floor(Math.random()*2))%3;g.items.push({lane:safe,y:0,kind:'coin'},{lane,y:0,kind:temple?(Math.random()<.5?'low':'high'):'wall'})}
 const remaining:Hazard[]=[];for(const item of g.items){const old=item.y;item.y+=dt*(temple?37:32);if(old<84&&item.y>=84&&item.lane===g.lane){if(item.kind==='coin')g.coins++;else if(!(item.kind==='low'&&g.jump>0)&&!(item.kind==='high'&&g.slide>0)&&!(item.kind==='wall'&&g.jump>0))g.hp--;continue}if(item.y<102)remaining.push(item)}g.items=remaining;
 if(g.hp<=0)g.phase='lost';else if(g.coins>=(g.clues+1)*3){g.phase='clue';g.items=[];g.spawn=1}
 publish();if(g.phase==='run')raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[view.phase,paused,temple])
 useEffect(()=>{const pause=()=>{if(document.hidden)setPaused(true)};document.addEventListener('visibilitychange',pause);return()=>document.removeEventListener('visibilitychange',pause)},[])
 const reset=()=>{game.current={...initial(),phase:'run'};setPaused(false);publish()}
 const pass=()=>{const g=game.current;g.clues++;g.phase=g.clues>=2?'won':'run';publish()}
 const px=(lane:number,y:number)=>180+(lane-1)*(22+y*.94)
 const title=arcadeNames[level.week-1]
 return <section className="challenge-page arcade"><button className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">TERM 3 • ARCADE MISSION</p><h2>{title}</h2><p>{temple?'Tumalon sa mababang harang at dumulas sa mataas na arko.':'Lumipat ng lane o tumalon para makaiwas sa mga harang.'} Kolektahin ang 6 na artifact at sagutin ang 2 historical checkpoints.</p>
 <div className="arcade-hud"><span>❤️ {view.hp}/3</span><span>◆ {view.coins}/6</span><span>📜 {view.clues}/2</span><span>{Math.floor(view.distance)} m</span></div>
 <div className="arcade-stage" onPointerDown={e=>{touch.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerCancel={()=>{touch.current=null}} onPointerUp={e=>{const p=touch.current;touch.current=null;if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;command(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy<0?'jump':'slide')}}>
 <svg viewBox="0 0 360 380" aria-label="Animated three-lane adventure"><defs><linearGradient id="roadsky" x2="0" y2="1"><stop stopColor={temple?'#dcb56a':'#162b5a'}/><stop offset="1" stopColor={temple?'#285b4d':'#497b97'}/></linearGradient></defs><rect width="360" height="380" fill="url(#roadsky)"/>{Array.from({length:8},(_,i)=><rect key={i} x={i*52-10} y={48+(i%3)*17} width="38" height="130" rx="3" fill={temple?'#375e4d':'#172940'} stroke="#82969a"/>)}<path d="M144 105 L216 105 L360 380 L0 380 Z" fill={temple?'#82694b':'#303b50'} stroke="#d7ae62" strokeWidth="3"/>{[-1,1].map(i=><path key={i} d={'M'+(180+i*12)+' 105 L'+(180+i*60)+' 380'} stroke="#dfd8ae" strokeDasharray="15 12" strokeWidth="2"/>)}{Array.from({length:8},(_,i)=>{const y=(i*14+view.distance*.7)%112;return <path key={i} d={'M'+px(-.5,y)+' '+(105+y*2.45)+'H'+px(2.5,y)} stroke="#9daab644" strokeWidth="2"/>})}
 {view.items.map((it,i)=>{const x=px(it.lane,it.y),y=105+it.y*2.45,z=8+it.y*.19;return it.kind==='coin'?<g key={i}><circle cx={x} cy={y} r={z*.65} fill="#f8ce59" stroke="#fff2ba" strokeWidth="2"/><text x={x} y={y+z*.28} textAnchor="middle" fontSize={z*.8} fill="#77511a">◆</text></g>:<g key={i}><rect x={x-z} y={y-z*(it.kind==='high'?2.2:1)} width={z*2} height={it.kind==='high'?z*.6:z*1.2} rx="4" fill={it.kind==='high'?'#a77842':'#b35650'} stroke="#f3d39a"/><text x={x} y={y-z*.25} textAnchor="middle" fontSize={Math.max(8,z*.5)} fill="#fff">{it.kind==='high'?'↓':it.kind==='low'?'↑':'!'}</text></g>})}
 <ellipse cx={px(view.lane,84)} cy="338" rx="22" ry="7" fill="#0006"/><g transform={'translate('+px(view.lane,84)+' '+(view.jump>0?275-Math.sin(view.jump/.8*Math.PI)*45: view.slide>0?317:295)+')'}>{role&&['historian','strategist','explorer','guardian'].includes(role)?<image href={'/characters/'+role+'.webp'} x="-20" y="-20" width="40" height={view.slide>0?27:48}/>:<><circle cy="-8" r="11" fill="#d9a575"/><path d="M-12 -10Q0 -29 12 -10" fill="#282638"/><rect x="-11" y="3" width="22" height="25" rx="6" fill="#65b8ae"/><path d={'M-5 26 l'+(Math.sin(view.distance)*9)+' 15 M5 26 l'+(-Math.sin(view.distance)*9)+' 15'} stroke="#e4c38e" strokeWidth="6" strokeLinecap="round"/></>}</g></svg>
 {view.phase==='ready'&&<div className="arcade-overlay"><button className="primary" onClick={reset}>START MISSION</button></div>}{view.phase==='run'&&paused&&<div className="arcade-overlay"><button className="primary" onClick={()=>setPaused(false)}>RESUME</button></div>}
 </div>
 {view.phase==='run'&&<><div className="arcade-controls">{[['←','left'],['↑ Jump','jump'],['↓ Slide','slide'],['→','right']].map(([label,k])=><button key={k} onClick={()=>command(k)} aria-label={k} disabled={paused}>{label}</button>)}</div><button onClick={()=>setPaused(v=>!v)}>{paused?'Resume':'Pause'}</button><p className="hint">Swipe sa play area o pindutin ang buttons. Keyboard: arrows / WASD.</p></>}
 {view.phase==='clue'&&<Checkpoint key={view.clues} level={level} index={view.clues} onPass={pass}/>}
 {view.phase==='lost'&&<div className="arcade-clue"><h3>Subukan muli!</h3><p>Walang bawas sa existing stars o coins.</p><button className="primary" onClick={reset}>RETRY</button></div>}
 {view.phase==='won'&&<div className="arcade-clue"><h3>Mission complete!</h3><button className="primary" onClick={onComplete}>BOSS BATTLE →</button></div>}</section>
}
type Cell=number
type Shape=number[][]
const shapes:Shape[]=[[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[1,0]],[[0,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[1,1]]]
const colors=['#0e192e','#68b5eb','#e0b769','#77c6a6','#bd9be9','#e28e83','#8fadd7']
const fresh=():Cell[]=>Array.from({length:36},(_,i)=>i>=30&&i<34?1:i>=24&&i<26?2:0)
function fits(board:Cell[],shape:Shape,idx:number){const row=Math.floor(idx/6),col=idx%6;return shape.every(([r,c])=>row+r<6&&col+c<6&&!board[(row+r)*6+col+c])}
function Blocks({level,onBack,onComplete}:Props){
 const [board,setBoard]=useState(fresh),[pieces,setPieces]=useState([0,1,3]),[selected,setSelected]=useState<number|null>(null),[lines,setLines]=useState(0),[clues,setClues]=useState(0),[message,setMessage]=useState('Pumili ng block sa ibaba.'),[hover,setHover]=useState<number|null>(null)
 const boardRef=useRef<HTMLDivElement>(null),drag=useRef<{slot:number;x:number;y:number}|null>(null)
 const checkpoint=lines>clues&&clues<3,won=clues>=3
 const place=(idx:number,slot=selected)=>{if(slot===null||checkpoint||won)return;const kind=pieces[slot];if(kind<0||!fits(board,shapes[kind],idx)){setMessage('Hindi kasya rito. Subukan ang ibang puwesto.');return}const next=[...board];for(const [r,c] of shapes[kind])next[(Math.floor(idx/6)+r)*6+idx%6+c]=kind+1;const clear=new Set<number>();let count=0;for(let i=0;i<6;i++){const row=Array.from({length:6},(_,c)=>i*6+c),col=Array.from({length:6},(_,r)=>r*6+i);for(const group of [row,col])if(group.every(n=>next[n])){count++;group.forEach(n=>clear.add(n))}}clear.forEach(n=>next[n]=0);setBoard(next);setLines(v=>v+count);setPieces(old=>{const n=[...old];n[slot]=-1;return n.every(v=>v<0)?[Math.floor(Math.random()*shapes.length),Math.floor(Math.random()*shapes.length),3]:n});setSelected(null);setHover(null);setMessage(count?'Line cleared! Historical checkpoint unlocked.':'Block placed. Kumpletuhin ang row o column.')}
 const noMoves=!pieces.some(k=>k>=0&&board.some((_,idx)=>fits(board,shapes[k],idx)))
 const reset=()=>{setBoard(fresh());setPieces([0,1,3]);setSelected(null);setLines(0);setClues(0);setMessage('Pumili ng block sa ibaba.')}
 const preview=new Set<number>();if(selected!==null&&hover!==null&&pieces[selected]>=0&&fits(board,shapes[pieces[selected]],hover))for(const [r,c] of shapes[pieces[selected]])preview.add((Math.floor(hover/6)+r)*6+hover%6+c)
 return <section className="challenge-page arcade"><button className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">TERM 3 • ARCADE MISSION</p><h2>History Block Blast</h2><p>Buuin ang 3 linya at buksan ang historical checkpoints tungkol sa daigdig matapos ang Cold War. Walang timer.</p><div className="arcade-hud"><span>Lines: {Math.min(lines,3)}/3</span><span>📜 {clues}/3</span></div><div ref={boardRef} className="arcade-board">{board.map((v,i)=><button key={i} aria-label={'Row '+(Math.floor(i/6)+1)+' column '+(i%6+1)+(v?', occupied':', empty')} disabled={checkpoint||won} onPointerEnter={()=>setHover(i)} onPointerLeave={()=>setHover(null)} onClick={()=>place(i)} style={{background:preview.has(i)?'#d7ae62':colors[v]}}/>)}</div>
 <div className="arcade-pieces">{pieces.map((k,i)=><button key={i} aria-label={'Select block '+(i+1)} aria-pressed={selected===i} disabled={k<0||checkpoint||won} onClick={()=>setSelected(i)} onPointerDown={e=>{drag.current={slot:i,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);setSelected(i)}} onPointerCancel={()=>{drag.current=null}} onPointerUp={e=>{const p=drag.current;drag.current=null;const rect=boardRef.current?.getBoundingClientRect();if(!p||!rect||Math.hypot(e.clientX-p.x,e.clientY-p.y)<12)return;if(e.clientX>=rect.left&&e.clientX<rect.right&&e.clientY>=rect.top&&e.clientY<rect.bottom)place(Math.floor((e.clientY-rect.top)/rect.height*6)*6+Math.floor((e.clientX-rect.left)/rect.width*6),i)}}>{k>=0?<span className="arcade-shape">{Array.from({length:9},(_,j)=><i key={j} style={{background:shapes[k].some(([r,c])=>r===Math.floor(j/3)&&c===j%3)?colors[k+1]:'transparent'}}/>)}</span>:'✓'}</button>)}</div><p role="status">{message}</p><p className="hint">I-drag ang block papunta sa grid, o i-tap ang block at i-tap ang puwesto. Puwede ring gamitin ang keyboard Tab at Enter.</p>
 {checkpoint&&<Checkpoint key={clues} level={level} index={clues} onPass={()=>setClues(v=>v+1)}/>}
 {won?<div className="arcade-clue"><h3>Mission complete!</h3><button className="primary" onClick={onComplete}>BOSS BATTLE →</button></div>:!checkpoint&&noMoves?<div className="arcade-clue"><p>Wala nang kasya. Subukan muli.</p><button onClick={reset}>RETRY</button></div>:!checkpoint&&<button onClick={reset}>Restart puzzle</button>}</section>
}
