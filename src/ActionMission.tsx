import {gameCue} from './gameAudio'
import {useEffect,useRef,useState} from 'react'
import type {Level} from './gameData'
import VarietyChallenge from './VarietyChallenge'
type Props={level:Level;role?:string;muted?:boolean;onBack:()=>void;onComplete:()=>void}
type Obj={x:number;y:number;vx:number;vy:number;kind:number;hp:number}
type Shot={x:number;y:number;vx:number;vy:number;life:number}
type State={x:number;y:number;vx:number;vy:number;hp:number;score:number;time:number;spawn:number;cool:number;objs:Obj[];shots:Shot[];phase:'ready'|'play'|'win'|'lost';flash:number;shield:number;combo:number;cargo:number}
const configs=[
 {name:'Freedom Rush',desc:'Tumakbo, umiwas sa barriers at tipunin ang 12 simbolo ng kalayaan.',goal:12,icon:'✊',hazard:'▰',color:'#b49afa'},
 {name:'UN Rescue Pilot',desc:'Paliparin ang rescue craft, kunin ang 12 relief crates at umiwas sa storm clouds.',goal:12,icon:'📦',hazard:'☁',color:'#74c7ef'},
 {name:'Health Defense',desc:'Protektahan ang health center. Tap o hold FIRE upang tamaan ang 18 fictional virus monsters.',goal:18,icon:'✚',hazard:'✹',color:'#73dca6'},
 {name:'Peace Rescue',desc:'Ihatid sa safety zone ang 5 civilians. Iwasan ang fictional shadow hazards.',goal:5,icon:'●',hazard:'◆',color:'#eac18b'},
 {name:'Eco Shield',desc:'Harangin ang 15 falling pollution orbs gamit ang energy paddle. Kunin ang green energy.',goal:15,icon:'♻',hazard:'●',color:'#c6e477'},
 {name:'Global Cargo Dash',desc:'Maghatid ng 12 cargo crates habang umiiwas sa roadblocks. Palit lane at gamitin ang boost.',goal:12,icon:'📦',hazard:'▰',color:'#efcf75'}
]
const make=():State=>({x:180,y:290,vx:0,vy:0,hp:5,score:0,time:0,spawn:0,cool:0,objs:[],shots:[],phase:'ready',flash:0,shield:0,combo:0,cargo:0})
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
const dist=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y)
export default function ActionMission({level,role,onBack,onComplete,muted}:Props){
 const mode=level.week-4,c=configs[mode],hero=['historian','strategist','explorer','guardian'].includes(role||'')?role!:'explorer'
 const canvas=useRef<HTMLCanvasElement>(null),state=useRef(make()),keys=useRef(new Set<string>()),joy=useRef({x:0,y:0}),img=useRef<HTMLImageElement|null>(null)
 const [hud,setHud]=useState({hp:5,score:0,time:0,phase:'ready' as State['phase'],cargo:0,combo:0,shield:0}),[stick,setStick]=useState({x:0,y:0}),[pause,setPause]=useState(false)
 const sync=()=>{const s=state.current;setHud({hp:s.hp,score:s.score,time:Math.floor(s.time),phase:s.phase,cargo:s.cargo,combo:s.combo,shield:Math.ceil(s.shield)})}
 const reset=()=>{state.current=make();state.current.phase='play';keys.current.clear();joy.current={x:0,y:0};setStick({x:0,y:0});setPause(false);sync()}
 const special=()=>{const s=state.current;if(s.phase!=='play'||pause||s.shield>0)return;gameCue('skill',muted);s.shield=3;s.flash=.25}
 useEffect(()=>{const i=new Image();i.src='/characters/'+hero+'.webp';img.current=i;return()=>{img.current=null}},[hero])
 useEffect(()=>{const ctx=canvas.current?.getContext('2d');if(!ctx)return;let raf=0,last=0,ui=0
 const clear=()=>{keys.current.clear();joy.current={x:0,y:0};setStick({x:0,y:0})}
 const down=(e:KeyboardEvent)=>{if(state.current.phase!=='play'||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','d','w','s',' ','j','k'].includes(e.key))return;e.preventDefault();if(e.key==='k'){if(!e.repeat)special()}else keys.current.add(e.key)}
 const up=(e:KeyboardEvent)=>{keys.current.delete(e.key)}
 const hidden=()=>{if(document.hidden){clear();setPause(true)}};window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',hidden)
 const spawn=(s:State)=>{const x=28+Math.random()*304,kind=Math.random()<.62?0:1
 if(mode===0||mode===5){s.objs.push({x:[65,180,295][Math.floor(Math.random()*3)],y:-24,vx:0,vy:95+Math.min(85,s.time*2),kind,hp:1})}
 else if(mode===1){s.objs.push({x,y:-25,vx:(Math.random()-.5)*35,vy:65+Math.min(65,s.time*2),kind,hp:1})}
 else if(mode===2){s.objs.push({x,y:-18,vx:0,vy:25+Math.min(40,s.time),kind:1,hp:1+(s.score>8?1:0)})}
 else if(mode===3){s.objs.push({x,y:70+Math.random()*180,vx:0,vy:0,kind:1,hp:1})}
 else{s.objs.push({x,y:-15,vx:(Math.random()-.5)*30,vy:65+Math.min(60,s.time*2),kind:1,hp:1})}}
 const tick=(now:number)=>{const s=state.current,dt=last?Math.min(.035,(now-last)/1000):0;last=now
 if(s.phase==='play'&&!pause){s.time+=dt;s.spawn-=dt;s.cool=Math.max(0,s.cool-dt);s.flash=Math.max(0,s.flash-dt);s.shield=Math.max(0,s.shield-dt)
 let dx=Number(keys.current.has('ArrowRight')||keys.current.has('d'))-Number(keys.current.has('ArrowLeft')||keys.current.has('a'))+joy.current.x,dy=Number(keys.current.has('ArrowDown')||keys.current.has('s'))-Number(keys.current.has('ArrowUp')||keys.current.has('w'))+joy.current.y;const n=Math.max(1,Math.hypot(dx,dy));dx/=n;dy/=n
 s.x=clamp(s.x+dx*(s.shield?190:155)*dt,20,340);if(mode===1||mode===3)s.y=clamp(s.y+dy*150*dt,30,310);else s.y=290
 if(s.spawn<=0){spawn(s);s.spawn=mode===3?3.4:mode===2?.9:.63}
 if(mode===3&&!s.cargo&&!s.objs.some(o=>o.kind===0))s.objs.push({x:35+Math.random()*290,y:45+Math.random()*140,vx:0,vy:0,kind:0,hp:1})
 if(mode===2&&(keys.current.has(' ')||keys.current.has('j')||keys.current.has('fire'))&&s.cool<=0){gameCue('shoot',muted);s.shots.push({x:s.x,y:s.y-18,vx:0,vy:-330,life:1.2});s.cool=.18}
 const hurt=()=>{if(s.flash>0||s.shield>0)return;gameCue('hit',muted);s.hp--;s.flash=.85;s.combo=0}
 for(const o of s.objs){if(mode===3&&o.kind===1){const d=dist(o,s)||1;o.vx=(s.x-o.x)/d*42;o.vy=(s.y-o.y)/d*42}if(mode===2){o.vx=clamp((s.x-o.x)*.1,-15,15)}o.x=clamp(o.x+o.vx*dt,12,348);o.y+=o.vy*dt
 if(mode===4&&o.y>=s.y-12&&o.y<s.y+12&&Math.abs(o.x-s.x)<43){o.hp=0;gameCue('collect',muted);s.score++;s.combo++}
 else if(mode===3&&dist(o,s)<23){if(o.kind===0&&!s.cargo){s.cargo=1;o.hp=0}else if(o.kind===1){hurt();o.hp=0}}
 else if(mode!==2&&mode!==4&&mode!==3&&dist(o,s)<25){o.hp=0;if(o.kind===0){gameCue('collect',muted);s.score++;s.combo++}else hurt()}
 if(mode===2&&o.y>=312){hurt();o.hp=0}
 if(mode===4&&o.y>315){hurt();o.hp=0}}
 for(const b of s.shots){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;const o=s.objs.find(o=>o.hp>0&&dist(o,b)<19);if(o&&b.life>0){o.hp--;b.life=0;if(o.hp<=0){gameCue('collect',muted);s.score++;s.combo++}}}s.shots=s.shots.filter(b=>b.life>0&&b.y>0)
 if(mode===3&&s.cargo&&s.y>277&&Math.abs(s.x-180)<63){s.cargo=0;gameCue('collect',muted);s.score++;s.combo++}
 s.objs=s.objs.filter(o=>o.hp>0&&o.y<390).slice(-50);if(s.hp<=0)s.phase='lost';else if(s.score>=c.goal){s.phase='win';gameCue('victory',muted)}
 }
 const bg=ctx.createLinearGradient(0,0,0,340);bg.addColorStop(0,'#111c31');bg.addColorStop(1,mode===4?'#30463c':'#263a55');ctx.fillStyle=bg;ctx.fillRect(0,0,360,340)
 ctx.strokeStyle='#ffffff14';for(let i=0;i<12;i++){const y=(i*32+s.time*35)%340;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(360,y);ctx.stroke()}
 if(mode===0||mode===5){ctx.fillStyle='#152338';ctx.fillRect(12,0,336,340);for(const x of [122,238]){ctx.setLineDash([12,16]);ctx.strokeStyle='#d4c5a766';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,340);ctx.stroke()}ctx.setLineDash([])}
 if(mode===3){ctx.fillStyle='#54c99244';ctx.fillRect(117,277,126,60);ctx.strokeStyle='#7ae2af';ctx.strokeRect(117,277,126,60);ctx.fillStyle='#c4ffe0';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('SAFE ZONE',180,330)}
 for(const o of s.objs){ctx.save();ctx.translate(o.x,o.y);ctx.shadowBlur=12;ctx.shadowColor=o.kind===0?c.color:'#ff6484';ctx.fillStyle=o.kind===0?c.color:'#ad3f63';if(mode===0||mode===5){ctx.fillRect(-17,-12,34,24)}else{ctx.beginPath();ctx.arc(0,0,mode===2?16:13,0,7);ctx.fill()}ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.kind===0?c.icon:c.hazard,0,0);ctx.restore()}
 for(const b of s.shots){ctx.fillStyle='#a6ffcd';ctx.fillRect(b.x-3,b.y-9,6,18)}
 ctx.save();ctx.translate(s.x,s.y);ctx.shadowBlur=s.shield?22:8;ctx.shadowColor=c.color;ctx.strokeStyle=s.flash>0?'#fff':c.color;ctx.lineWidth=3;ctx.fillStyle='#26364b';if(mode===4){ctx.fillRect(-43,-7,86,14);ctx.strokeRect(-43,-7,86,14)}else{ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.fill();ctx.stroke();ctx.save();ctx.beginPath();ctx.arc(0,0,16,0,7);ctx.clip();const im=img.current;if(im?.complete&&im.naturalWidth)ctx.drawImage(im,0,0,im.naturalWidth,im.naturalWidth,-16,-16,32,32);else{ctx.fillStyle=c.color;ctx.fillRect(-16,-16,32,32)}ctx.restore()}ctx.shadowBlur=0;if(s.cargo){ctx.fillStyle='#f8d18b';ctx.fillRect(15,-19,12,12)}ctx.restore()
 if(now-ui>100){sync();ui=now}raf=requestAnimationFrame(tick)}
 raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',hidden)}},[mode,pause,hero,muted])
 const moveJoy=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.26),y=(e.clientY-r.top-r.height/2)/(r.height*.26),n=Math.max(1,Math.hypot(x,y));joy.current={x:x/n,y:y/n};setStick(joy.current)}
 const stop=()=>{joy.current={x:0,y:0};setStick({x:0,y:0})}
 return <section className="challenge-page arcade arcade-action"><div className="arcade-mission-head"><button type="button" className="arcade-back" onClick={onBack}>← Bumalik</button><span>TERM 3 · GATE {level.week}</span></div><h2>{c.name}</h2><p className="arcade-objective">{c.desc}</p><div className="arcade-hud"><span><small>HEALTH</small>♥ {hud.hp}/5</span><span><small>OBJECTIVE</small>★ {hud.score}/{c.goal}</span><span><small>COMBO</small>🔥 {hud.combo}</span><span><small>TIME</small>{hud.time}s</span></div><div className="arcade-progress"><i style={{width:Math.min(100,hud.score/c.goal*100)+'%'}}/></div><div className="arcade-playfield"><canvas ref={canvas} width={360} height={340} style={{display:'block',width:'100%',maxWidth:450,margin:'auto',border:'2px solid '+c.color,borderRadius:12,touchAction:'none'}}/>{pause&&hud.phase==='play'&&<div className="arcade-pause-label">PAUSED</div>}</div>
 {hud.phase==='ready'?<button type="button" className="primary" onClick={reset}>START MISSION</button>:hud.phase==='lost'?<div className="arcade-clue"><h3>Mission failed. Kaya mo yan!</h3><button type="button" className="primary" onClick={reset}>RETRY</button></div>:hud.phase==='win'?(level.week===8?<Knowledge level={level} onComplete={onComplete} muted={muted}/>:<VarietyChallenge level={level} onComplete={onComplete} muted={muted}/>):<><div className="arcade-control-deck" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,maxWidth:450,margin:'12px auto'}}><div className="arcade-joystick" role="group" aria-label="Movement joystick" style={{position:'relative',width:108,height:108,flexShrink:0,borderRadius:'50%',background:'radial-gradient(circle,#475b77,#243349)',border:'2px solid #8298b4',touchAction:'none'}} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);moveJoy(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))moveJoy(e)}} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}><div style={{position:'absolute',left:'50%',top:'50%',width:42,height:42,borderRadius:'50%',background:c.color,transform:'translate(calc(-50% + '+stick.x*36+'px),calc(-50% + '+stick.y*36+'px))',pointerEvents:'none'}}/></div><div style={{display:'grid',gap:6,flex:1}}>{mode===2&&<button type="button" className="primary" style={{minHeight:52,touchAction:'none'}} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);keys.current.add('fire')}} onPointerUp={()=>keys.current.delete('fire')} onPointerCancel={()=>keys.current.delete('fire')} onLostPointerCapture={()=>keys.current.delete('fire')}>✦ FIRE</button>}<button type="button" className="arcade-skill" disabled={hud.shield>0||pause} onClick={special}>{hud.shield>0?'⚡ ACTIVE '+hud.shield+'s':'⚡ SHIELD / BOOST'}</button><button type="button" onClick={()=>setPause(v=>!v)}>{pause?'Resume':'Pause'}</button></div></div><p className="arcade-keyboard">Keyboard: arrows/WASD • K boost {mode===2?'• J or Space fire':''}{hud.cargo?' • Carrying civilian — go to safe zone':''}</p></>}</section>
}
function Knowledge({level,onComplete,muted}:{level:Level;onComplete:()=>void;muted?:boolean}){
 const pairs=level.matchPairs||[],[selected,setSelected]=useState<number[]>([]),[left,setLeft]=useState<number|null>(null),[msg,setMsg]=useState('')
 const answers=[2,0,3,1].filter(i=>i<pairs.length)
 const done=selected.length===pairs.length
 return <div className="arcade-clue"><p className="eyebrow">VICTORY • KNOWLEDGE CHALLENGE</p><h3>Restore the Connections</h3><p>Itugma ang konsepto sa tamang kahulugan. {selected.length}/{pairs.length}</p><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><div style={{display:'grid',gap:6}}>{pairs.map((p,i)=><button type="button" key={i} disabled={selected.includes(i)} style={{background:left===i?'#506d98':undefined}} onClick={()=>{setLeft(i);setMsg('')}}>{selected.includes(i)?'✓ ':''}{p.left}</button>)}</div><div style={{display:'grid',gap:6}}>{answers.map(i=><button type="button" key={i} disabled={selected.includes(i)||left===null} onClick={()=>{if(left===i){gameCue('correct',muted);setSelected(s=>[...s,i]);setLeft(null);setMsg('Tama!')}else{gameCue('wrong',muted);setMsg('Subukan muli.')}}}>{selected.includes(i)?'✓ ':''}{pairs[i].right}</button>)}</div></div><p role="status">{msg}</p>{done&&<button type="button" className="primary" onClick={onComplete}>BOSS BATTLE →</button>}</div>
}
