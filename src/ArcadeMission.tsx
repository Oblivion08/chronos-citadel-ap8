import {useRef,useState} from 'react'
import type {Level} from './gameData'
import './arcade.css'
import Survival from './Survival'
import ActionMission from './ActionMission'
export const arcadeNames=['Chrono Bubble Shooter','Chronos Survival Arena','History Block Blast','Freedom Rush','UN Rescue Pilot','Health Defense','Peace Rescue','Eco Shield','Global Cargo Dash']
type Props={level:Level;onBack:()=>void;onComplete:()=>void;role?:string}
export default function ArcadeMission(p:Props){return p.level.week>=4?<ActionMission {...p}/>:p.level.week===3?<Blocks {...p}/>:p.level.week===2?<Survival {...p}/>:<Bubble {...p}/>}
function Checkpoint({level,index,onPass}:{level:Level;index:number;onPass:()=>void}){
 const q=level.questions[index%level.questions.length], [choice,setChoice]=useState<number|null>(null)
 return <section className="arcade-clue"><p className="eyebrow">HISTORICAL CHECKPOINT</p><h3>{q.prompt}</h3><div className="arcade-choices">{q.choices.map((c,i)=><button type="button" key={i} disabled={choice===q.answer} onClick={()=>setChoice(i)}>{c}</button>)}</div>{choice!==null&&<p role="status">{choice===q.answer?q.explanation:'Subukan muli.'}</p>}{choice===q.answer&&<button type="button" className="primary" onClick={onPass}>CONTINUE →</button>}</section>
}
const orbColors=['#ef6b77','#57a9ef','#f2c65b','#61d5a1']
const orbSymbols=['✦','◆','☀','●']
const newBoard=()=>Array.from({length:48},(_,i)=>i<24?Math.floor(i/2)%4:-1)
function Bubble({level,onBack,onComplete}:Props){
 const [board,setBoard]=useState(newBoard),[ammo,setAmmo]=useState(0),[next,setNext]=useState(1),[score,setScore]=useState(0),[combo,setCombo]=useState(0),[clues,setClues]=useState(0),[shots,setShots]=useState(0),[effect,setEffect]=useState<{col:number;row:number;color:number;id:number}|null>(null),[message,setMessage]=useState('Tap ang column upang magpaputok ng bubble.')
 const checkpoint=score>=(clues+1)*60&&clues<2,won=clues===2
 const locked=useRef(false)
 const neighbors=(i:number)=>[i>=6?i-6:-1,i<42?i+6:-1,i%6?i-1:-1,i%6<5?i+1:-1].filter(n=>n>=0)
 function shoot(col:number){
  if(checkpoint||won||locked.current)return
  const b=[...board];let row=7;while(row>=0&&b[row*6+col]===-1)row--;row++
  if(row>=8){setMessage('Puno ang column. Pumili ng iba.');return}
  locked.current=true;const idx=row*6+col;b[idx]=ammo
  const group=new Set<number>([idx]),queue=[idx];while(queue.length){for(const n of neighbors(queue.shift()!))if(b[n]===ammo&&!group.has(n)){group.add(n);queue.push(n)}}
  const popped=group.size>=3?group.size:0
  if(popped){group.forEach(i=>b[i]=-1);const attached=new Set<number>(),q:number[]=[];for(let i=0;i<6;i++)if(b[i]>=0){attached.add(i);q.push(i)}while(q.length){for(const n of neighbors(q.shift()!))if(b[n]>=0&&!attached.has(n)){attached.add(n);q.push(n)}}let dropped=0;b.forEach((v,i)=>{if(v>=0&&!attached.has(i)){b[i]=-1;dropped++}});setScore(s=>s+(popped+dropped)*10);setCombo(c=>c+1);setMessage('POP! '+(popped+dropped)+' bubbles cleared!')}
  else{setCombo(0);setMessage('Bumuo ng 3 magkakaparehong bubbles.')}
  setEffect({col,row,color:ammo,id:shots+1});setShots(s=>s+1);setBoard(b);setAmmo(next);const available=[...new Set(b.filter(v=>v>=0))];setNext(available.length?available[Math.floor(Math.random()*available.length)]:0);locked.current=false
 }
 function reset(){setBoard(newBoard());setAmmo(0);setNext(1);setScore(0);setCombo(0);setClues(0);setShots(0);setEffect(null);setMessage('Tap ang column upang magpaputok ng bubble.')}
 const empty=board.every(v=>v<0),full=Array.from({length:6},(_,i)=>board[42+i]>=0).every(Boolean)
 function pass(){setClues(c=>c+1);if(empty&&clues===0)setBoard(newBoard())}
 return <section className="challenge-page arcade"><style>{'@keyframes chrono-shot{from{transform:translateY(200px);opacity:1}to{transform:translateY(0);opacity:0}} @keyframes chrono-pop{from{transform:scale(.6)}to{transform:scale(1)}}'}</style><button type="button" className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">TERM 3 • ARCADE TRIAL</p><h2>Chrono Bubble Shooter</h2><p>Magpaputok sa column. Pagdikitin ang 3 o higit pang magkakulay na bubbles para sumabog. Makakuha ng 120 points at sagutin ang 2 Cold War checkpoints.</p><div className="arcade-hud"><span>⭐ {score}/120</span><span>🔥 Combo {combo}</span><span>📜 {clues}/2</span></div>
 <div style={{maxWidth:390,margin:'auto',background:'radial-gradient(ellipse at top,#344b78,#0b1429)',border:'2px solid #b69a61',borderRadius:18,padding:8}}>
 <div style={{display:'grid',gridTemplateColumns:'repeat(6,minmax(0,1fr))',gap:3}}>{board.map((v,i)=><button type="button" key={i} aria-label={'Shoot column '+(i%6+1)} disabled={checkpoint||won||full||empty} onClick={()=>shoot(i%6)} style={{position:'relative',aspectRatio:'1',minHeight:0,padding:0,border:'1px solid #6c83ab22',borderRadius:8,background:'transparent',opacity:1}}>{v>=0&&<span style={{display:'grid',placeItems:'center',width:'92%',height:'92%',margin:'auto',borderRadius:'50%',background:'radial-gradient(circle at 30% 25%,#ffffffbb,'+orbColors[v]+' 38%,#111827 140%)',color:'#17233a',fontWeight:900,fontSize:'clamp(12px,4vw,24px)',boxShadow:'0 3px 6px #0006'}}>{orbSymbols[v]}</span>}{effect&&effect.col===i%6&&effect.row===Math.floor(i/6)&&<span key={effect.id} style={{position:'absolute',inset:'5%',borderRadius:'50%',background:orbColors[effect.color],pointerEvents:'none',animation:'chrono-shot .28s ease-out both'}}/>}</button>)}</div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:4,marginTop:8}}>{Array.from({length:6},(_,i)=><button type="button" key={i} disabled={checkpoint||won||full||empty} onClick={()=>shoot(i)} style={{padding:4,minHeight:44,touchAction:'manipulation'}}>↑</button>)}</div>
 <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:14,padding:12}}><span>SHOOT</span><span style={{display:'grid',placeItems:'center',width:42,height:42,borderRadius:'50%',background:orbColors[ammo],color:'#101827',fontSize:24}}>{orbSymbols[ammo]}</span><button type="button" disabled={checkpoint||won||full||empty} onClick={()=>{setAmmo(next);setNext(ammo)}}>⇄ Swap</button><span style={{color:orbColors[next],fontSize:24}}>{orbSymbols[next]}</span></div></div><p role="status">{message}</p>
 {checkpoint&&<Checkpoint key={clues} level={level} index={clues} onPass={pass}/>}
 {won?<button type="button" className="primary" onClick={onComplete}>MISSION COMPLETE • BOSS BATTLE →</button>:!checkpoint&&full?<><p>Napuno ang board. Subukan muli!</p><button type="button" onClick={reset}>RETRY</button></>:!checkpoint&&empty?<button type="button" onClick={()=>setBoard(newBoard())}>NEXT WAVE →</button>:null}
 {!won&&<button type="button" onClick={reset} style={{marginTop:10}}>Restart trial</button>}</section>
}
const map=['.......','.##.##.','...A...','.##.##.','B.....C','.##.##.','.......']
function Maze({level,onBack,onComplete}:Props){
 const [pos,setPos]=useState(0),[found,setFound]=useState<string[]>([]),[clues,setClues]=useState(0),[message,setMessage]=useState('Dalhin ang explorer sa tatlong rescue stations A, B at C.')
 const checkpoint=found.length>clues&&clues<2,won=found.length===3&&clues===2
 function move(n:number){if(checkpoint||won||n<0||n>=49||Math.abs(Math.floor(n/7)-Math.floor(pos/7))+Math.abs(n%7-pos%7)!==1)return;const c=map[Math.floor(n/7)][n%7];if(c==='#'){setMessage('May harang. Humanap ng ibang daan.');return}setPos(n);if('ABC'.includes(c)&&!found.includes(c)){setFound(v=>[...v,c]);setMessage('Rescue station reached!')}}
 return <section className="challenge-page arcade"><button type="button" className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">TERM 3 • SPECIAL MISSION</p><h2>Crisis Rescue Maze</h2><p>Maglakbay sa maze at abutin ang tatlong rescue stations. I-tap ang katabing tile o direction buttons. Walang timer.</p><div className="arcade-hud"><span>🏁 {found.length}/3</span><span>📜 {clues}/2</span></div><div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,maxWidth:420,margin:'16px auto'}}>{map.join('').split('').map((c,i)=><button type="button" key={i} aria-label={'Tile '+(i+1)} disabled={c==='#'||checkpoint||won} style={{aspectRatio:'1',minHeight:0,padding:0,fontSize:'clamp(14px,4vw,25px)',background:c==='#'?'#101827':i===pos?'#397e9b':found.includes(c)?'#38775e':'#324764'}} onClick={()=>move(i)}>{i===pos?'🧭':c==='#'?'':c==='.'?'':found.includes(c)?'✓':c}</button>)}</div><div className="arcade-controls">{[['←',-1],['↑',-7],['↓',7],['→',1]].map(([label,d])=><button type="button" key={label} disabled={checkpoint||won} onClick={()=>move(pos+Number(d))}>{label}</button>)}</div><p role="status">{message}</p>{checkpoint&&<Checkpoint key={clues} level={level} index={clues} onPass={()=>setClues(v=>v+1)}/ >}{won&&<button type="button" className="primary" onClick={onComplete}>BOSS BATTLE →</button>}</section>
}
type Cell=number
type Shape=number[][]
const shapes:Shape[]=[[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[1,0]],[[0,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[1,1]]]
const colors=['#0e192e','#68b5eb','#e0b769','#77c6a6','#bd9be9','#e28e83','#8fadd7']
const fresh=():Cell[]=>Array.from({length:36},(_,i)=>i>=30&&i<34?1:i>=24&&i<26?2:0)
function fits(board:Cell[],shape:Shape,idx:number){const row=Math.floor(idx/6),col=idx%6;return shape.every(([r,c])=>row+r<6&&col+c<6&&!board[(row+r)*6+col+c])}
function Blocks({level,onBack,onComplete}:Props){
 const [board,setBoard]=useState(fresh),[pieces,setPieces]=useState([0,1,3]),[selected,setSelected]=useState<number|null>(null),[lines,setLines]=useState(0),[clues,setClues]=useState(0),[message,setMessage]=useState('Pumili ng block sa ibaba.'),[hover,setHover]=useState<number|null>(null)
 const boardRef=useRef<HTMLDivElement>(null)
 const checkpoint=lines>clues&&clues<3,won=clues>=3
 const place=(idx:number,slot=selected)=>{if(slot===null||checkpoint||won)return;const kind=pieces[slot];if(kind<0||!fits(board,shapes[kind],idx)){setMessage('Hindi kasya rito. Subukan ang ibang puwesto.');return}const next=[...board];for(const [r,c] of shapes[kind])next[(Math.floor(idx/6)+r)*6+idx%6+c]=kind+1;const clear=new Set<number>();let count=0;for(let i=0;i<6;i++){const row=Array.from({length:6},(_,c)=>i*6+c),col=Array.from({length:6},(_,r)=>r*6+i);for(const group of [row,col])if(group.every(n=>next[n])){count++;group.forEach(n=>clear.add(n))}}clear.forEach(n=>next[n]=0);setBoard(next);setLines(v=>v+count);setPieces(old=>{const n=[...old];n[slot]=-1;return n.every(v=>v<0)?[Math.floor(Math.random()*shapes.length),Math.floor(Math.random()*shapes.length),3]:n});setSelected(null);setHover(null);setMessage(count?'Line cleared! Historical checkpoint unlocked.':'Block placed. Kumpletuhin ang row o column.')}
 const noMoves=!pieces.some(k=>k>=0&&board.some((_,idx)=>fits(board,shapes[k],idx)))
 const reset=()=>{setBoard(fresh());setPieces([0,1,3]);setSelected(null);setLines(0);setClues(0);setMessage('Pumili ng block sa ibaba.')}
 const preview=new Set<number>();if(selected!==null&&hover!==null&&pieces[selected]>=0&&fits(board,shapes[pieces[selected]],hover))for(const [r,c] of shapes[pieces[selected]])preview.add((Math.floor(hover/6)+r)*6+hover%6+c)
 return <section className="challenge-page arcade"><button className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">TERM 3 • ARCADE MISSION</p><h2>History Block Blast</h2><p>Buuin ang 3 linya at buksan ang historical checkpoints tungkol sa daigdig matapos ang Cold War. Walang timer.</p><div className="arcade-hud"><span>Lines: {Math.min(lines,3)}/3</span><span>📜 {clues}/3</span></div><div ref={boardRef} className="arcade-board">{board.map((v,i)=><button key={i} aria-label={'Row '+(Math.floor(i/6)+1)+' column '+(i%6+1)+(v?', occupied':', empty')} disabled={checkpoint||won} onPointerEnter={()=>setHover(i)} onPointerLeave={()=>setHover(null)} onClick={()=>place(i)} style={{background:preview.has(i)?'#d7ae62':colors[v]}}/>)}</div>
 <div className="arcade-pieces">{pieces.map((k,i)=><button key={i} aria-label={'Select block '+(i+1)} aria-pressed={selected===i} disabled={k<0||checkpoint||won} onClick={()=>setSelected(i)} >{k>=0?<span className="arcade-shape">{Array.from({length:9},(_,j)=><i key={j} style={{background:shapes[k].some(([r,c])=>r===Math.floor(j/3)&&c===j%3)?colors[k+1]:'transparent'}}/>)}</span>:'✓'}</button>)}</div><p role="status">{message}</p><p className="hint">I-tap ang block at i-tap ang puwesto. Puwede ring gamitin ang keyboard Tab at Enter.</p>
 {checkpoint&&<Checkpoint key={clues} level={level} index={clues} onPass={()=>setClues(v=>v+1)}/>}
 {won?<div className="arcade-clue"><h3>Mission complete!</h3><button className="primary" onClick={onComplete}>BOSS BATTLE →</button></div>:!checkpoint&&noMoves?<div className="arcade-clue"><p>Wala nang kasya. Subukan muli.</p><button onClick={reset}>RETRY</button></div>:!checkpoint&&<button onClick={reset}>Restart puzzle</button>}</section>
}
