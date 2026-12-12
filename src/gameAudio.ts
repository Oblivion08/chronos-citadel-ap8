export type GameCue='correct'|'wrong'|'victory'|'collect'|'hit'|'shoot'|'skill'
const files={correct:'/sounds/correct.mp3',wrong:'/sounds/wrong.mp3',victory:'/sounds/victory.mp3'}
const audio:Partial<Record<GameCue,HTMLAudioElement>>={}
let context:AudioContext|undefined
let last=0
export function unlockGameAudio(){try{context??=new AudioContext();if(context.state==='suspended')void context.resume().catch(()=>{})}catch{}}
export function gameCue(kind:GameCue,muted=false){if(muted)return;try{if(kind==='correct'||kind==='wrong'||kind==='victory'){const a=audio[kind]??new Audio(files[kind]);audio[kind]=a;a.pause();a.currentTime=0;a.volume=.55;void a.play().catch(()=>{});return}const now=performance.now();if(now-last<85)return;last=now;unlockGameAudio();if(!context||context.state!=='running')return;const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime;const freqs={collect:[660,990],hit:[180,90],shoot:[440,220],skill:[350,850]};const [a,b]=freqs[kind];osc.type=kind==='hit'?'triangle':'sine';osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+.11);gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.001,t+.13);osc.connect(gain);gain.connect(context.destination);osc.start(t);osc.stop(t+.14)}catch{}}
export function silenceGameAudio(){for(const a of Object.values(audio)){a?.pause()}if(context?.state==='running')void context.suspend().catch(()=>{})}
