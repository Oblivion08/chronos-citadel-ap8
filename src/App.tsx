import {silenceGameAudio,unlockGameAudio} from './gameAudio'
import { useEffect, useMemo, useState } from 'react'
import './rpg.css'
import ManageStudents from './ManageStudents'
import ArcadeMission, {arcadeNames} from './ArcadeMission'
import {challengeAnswers} from './VarietyChallenge'
import { levels as term1Levels, type Level } from './gameData'
import { levels as term2Levels } from './gameDataTerm2'
import { blankCampaign, normalizeCampaign, loginStudent, resumeStudent, saveCampaign, loginTeacher, logoutStudent, changeStudentPassword, studentIdMode, configured, type Campaign, type Term, type StudentRow } from './campaignCloud'
import { levels as term3Levels } from './gameDataTerm3'
const campaigns = { 1: term1Levels, 2: term2Levels, 3: term3Levels }
const isArcade=(level:Level)=>term3Levels.includes(level)
const missionTitle=(level:Level)=>isArcade(level)?arcadeNames[level.week-1]:level.miniTitle
const term3Weeks = ['1–2','3','4','5','6','7','8','9','10']
const weekLabel = (level: Level) => term3Levels.includes(level) ? term3Weeks[level.week-1] : term2Levels.includes(level) ? (['1','2','3','4','5','6–7','8','9','10'][level.week-1] || String(level.week)) : String(level.week)
import type { SavedProgress } from './firebase'

type Screen = 'gate' | 'map' | 'level' | 'role' | 'order' | 'quiz' | 'result'
type RoleId = 'historian' | 'strategist' | 'explorer' | 'guardian'
type PlayerProgress = SavedProgress & { role?: RoleId }
type PlayerRole = { id: RoleId; name: string; icon: string; color: string; title: string; description: string; power: string; detail: string }
const roles: PlayerRole[] = [
  { id: 'historian', name: 'The Historian', icon: '📜', color: '#c9a2ff', title: 'Tagapag-ingat ng Kasaysayan', description: 'Sinisiyasat ang mga tala at ebidensiya upang maunawaan ang nakaraan.', power: 'Historical Archive', detail: 'Buksan muli ang comic lesson habang nasa Boss Battle.' },
  { id: 'strategist', name: 'The Strategist', icon: '♟️', color: '#a9bfff', title: 'Dalubhasa sa Estratehiya', description: 'Sinusuri ang mga pagpipilian at ugnayan ng sanhi at bunga.', power: 'Eliminate', detail: 'Alisin ang isang maling pagpipilian sa kasalukuyang tanong.' },
  { id: 'explorer', name: 'The Explorer', icon: '🧭', color: '#74e0ce', title: 'Manlalakbay ng Panahon', description: 'Tumutuklas ng mga bagong lugar, ideya, at kaalaman.', power: 'Chrono Compass', detail: 'Tingnan ang unang titik at bilang ng salita ng tamang sagot.' },
  { id: 'guardian', name: 'The Guardian', icon: '🛡️', color: '#ff9b82', title: 'Tagapagtanggol ng Panahon', description: 'Pinoprotektahan ang daloy ng kasaysayan at natututo sa pagkakamali.', power: 'Second Chance', detail: 'I-activate bago sumagot. Kung mali ang unang sagot, may isang pagkakataong sumubok muli.' },
]

function Portrait({role,small=false}:{role:PlayerRole;small?:boolean}) { const [failed,setFailed]=useState(false);return <div className={'rpg-portrait '+(small?'rpg-portrait-small':'')} style={{'--hero-color':role.color} as React.CSSProperties}>{failed?<span aria-label={role.name}>{role.icon}</span>:<img src={'/characters/'+role.id+'.webp'} alt={role.name+' — Pinoy Time Explorer'} onError={()=>setFailed(true)}/>}</div> }

const sections = ['8-ABRAHAM', '8-ISAAC', '8-MOSES', '8-EZEKIEL', '8-ISAIAH', '8-JEREMIAH']
const localKey = 'chronos-rpg-development-v4'
const developmentOnly = !studentIdMode
const isPreview = import.meta.env.VITE_VERCEL_ENV === 'preview' || /^chronos-citadel-ap8-[a-z0-9]{9}-[^.]+\.vercel\.app$/i.test(window.location.hostname)
const cloudDemo = !developmentOnly && window.location.hostname === 'chronos-citadel-demo.vercel.app' && import.meta.env.VITE_ENABLE_TEACHER_AUTH_TEST === 'true'
const localDemo = !studentIdMode && (developmentOnly || !cloudDemo && (isPreview || import.meta.env.DEV || import.meta.env.VITE_ENABLE_TEACHER_AUTH_TEST === 'true'))
// Only the authorized public demo hostname enables student cloud saves; other previews stay local.
const teacherAuthTest = true // Keep approved teacher authentication independent of student ID rollout
const teacherDemo = localDemo && !teacherAuthTest
function readDemo(): Campaign {
  try { return normalizeCampaign(JSON.parse(localStorage.getItem(localKey) || 'null')) } catch { return blankCampaign() }
}
const termButton: React.CSSProperties = { padding: '10px 14px', borderRadius: 10, border: '1px solid #7183b9', background: '#182b50', color: '#fff', fontWeight: 900 }
type Session = { uid: string; anonymous: boolean; data: Campaign; mustChangePassword?: boolean }
const soundFiles = { chronos: '/sounds/chronos.mp3', adventure: '/sounds/adventure.mp3', correct: '/sounds/correct.mp3', wrong: '/sounds/wrong.mp3', unlock: '/sounds/unlock.mp3', victory: '/sounds/victory.mp3' }
type MusicKind = 'chronos' | 'adventure'
type EffectKind = 'correct' | 'wrong' | 'unlock' | 'victory'
let backgroundMusic: HTMLAudioElement | null = null
let backgroundKind: MusicKind | null = null
const effects: Partial<Record<EffectKind, HTMLAudioElement>> = {}

function stopBackgroundMusic() {
  if (!backgroundMusic) return
  backgroundMusic.pause()
  backgroundMusic.currentTime = 0
  backgroundMusic = null
  backgroundKind = null
}

function startBackgroundMusic(kind: MusicKind) {
  try {
    if (backgroundKind !== kind) {
      stopBackgroundMusic()
      backgroundMusic = new Audio(soundFiles[kind])
      backgroundMusic.loop = true
      backgroundKind = kind
    }
    if (!backgroundMusic) return
    backgroundMusic.volume = 0.14
    void backgroundMusic.play().catch(() => undefined)
  } catch { /* sound is optional */ }
}

function playSound(kind: EffectKind, volume = 0.9) {
  try {
    const sound = effects[kind] ?? new Audio(soundFiles[kind])
    effects[kind] = sound
    sound.pause()
    sound.currentTime = 0
    sound.volume = volume

    const music = backgroundMusic
    if (music) music.volume = 0.035
    const restoreMusic = () => {
      if (music && music === backgroundMusic) music.volume = 0.14
    }
    sound.onended = restoreMusic
    sound.onerror = restoreMusic
    void sound.play().catch(restoreMusic)
  } catch { /* sound is optional */ }
}

export default function App() {
  const [data,setData] = useState<Campaign>(() => localDemo ? readDemo() : blankCampaign())
  const [session,setSession] = useState<Session|null>(null)
  const [screen,setScreen] = useState<'gate'|'campaign'|'teacher'|'password'>('gate')
  const [term,setTerm] = useState<Term>(1)
  const [studentId,setStudentId] = useState('')
  const [studentPassword,setStudentPassword] = useState('')
  const [name,setName] = useState(data.player)
  const [section,setSection] = useState(data.section)
  const [busy,setBusy] = useState(!localDemo && configured)
  const [saving,setSaving] = useState(false)
  const [error,setError] = useState('')
  const [dirty,setDirty] = useState(false)
  const [loginNotice,setLoginNotice]=useState('')

  const accept = (next: Session) => {
    setSession(next); setData(next.data); setName(next.data.player); setSection(next.data.section)
    setDirty(false); setError('')
  }
  useEffect(() => {
    if (localDemo || !configured || studentIdMode) {setBusy(false);return}
    let alive = true
    resumeStudent().then(next => { if (alive && next) accept(next) }).catch(() => { if (alive) setError('Hindi mabasa ang cloud record. Suriin ang Firebase setup bago maglaro.') }).finally(() => { if (alive) setBusy(false) })
    return () => { alive = false }
  },[])
  useEffect(() => {
    if (!dirty || !data.player) return
    if (localDemo) { try { localStorage.setItem(localKey,JSON.stringify(data)); setError('') } catch { setError('Hindi ma-save ang demo sa device.') } setDirty(false); return }
    if (!session || saving) return
    setSaving(true); setDirty(false)
    saveCampaign(session.uid,data).then(() => setError('')).catch(() => setError('Hindi na-save sa Firebase. Pindutin ang Retry Save bago umalis.')).finally(() => setSaving(false))
  },[data,dirty,session,saving])

  useEffect(() => {
    if (localDemo || !session || (!dirty && !saving && !error)) return
    const warn = (event:BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload',warn)
    return () => window.removeEventListener('beforeunload',warn)
  },[dirty,saving,error,session])

  function updateProgress(change:(p:PlayerProgress)=>PlayerProgress) {
    setData(old => {
      const previous:PlayerProgress = { ...old.terms[term],player:old.player,section:old.section,role:old.role ?? undefined }
      const next = change(previous)
      return { ...old, player:next.player,section:next.section,role:old.role || next.role || null,
        terms:{ ...old.terms,[term]:{ stars:next.stars,coins:next.coins,completed:next.completed,scores:next.scores } } }
    })
    setDirty(true)
  }
  async function enter(e:React.FormEvent) {
    e.preventDefault()
    if (studentIdMode) {
      if(busy||saving||!studentId.trim()||!studentPassword) return
      setBusy(true);setError('')
      try {const next=await loginStudent(studentId,studentPassword);accept(next);setStudentPassword('');setLoginNotice('');setTerm(1);if(next.mustChangePassword){setScreen('password')}else{setDirty(true);setScreen('campaign')}}
      catch {setError('Hindi makapag-login. Suriin ang Student ID, password at activation ng account.');setStudentPassword('')}
      finally {setBusy(false)}
      return
    }
    if (busy || saving || !name.trim() || !section) return
    if (!localDemo && !configured) { setError('Firebase setup required.'); return }
    if (session && error.startsWith('Hindi na-save')) { setDirty(true); return }
    setError('')
    if (!localDemo && !session) {
      setBusy(true)
      try {
        const next = await loginStudent()
        accept(next)
        if (next.data.player && next.data.section) {
          if (next.data.player !== name.trim() || next.data.section !== section) {
            setError('May nakarehistrong manlalakbay na sa browser na ito. Gamitin ang dating profile; hindi papalitan ang pangalan o progress.')
            return
          }
        }
        setData({...next.data,player:next.data.player || name.trim(),section:next.data.section || section})
        setDirty(true); setScreen('campaign')
      } catch { setError('Hindi makakonekta sa Firebase. Subukan muli. Walang binagong student record.') }
      finally { setBusy(false) }
      return
    }
    setData(old=>({...old,player:old.player || name.trim(),section:old.section || section}))
    setDirty(true); setScreen('campaign')
  }

  async function exitStudent(){
    if(!studentIdMode){stopBackgroundMusic();setScreen('gate');return}
    if(busy||saving||dirty)return
    if(error.startsWith('Hindi na-save')){setDirty(true);return}
    setBusy(true)
    try{await logoutStudent();stopBackgroundMusic();setSession(null);setData(blankCampaign());setName('');setSection('');setStudentId('');setStudentPassword('');setTerm(1);setScreen('gate')}
    catch{setError('Hindi natapos ang logout. Subukan muli.')}
    finally{setBusy(false)}
  }
  if(screen==='password'&&session)return <StudentPasswordForm requiredChange={!!session.mustChangePassword} onCancel={()=>{if(session.mustChangePassword){void exitStudent()}else setScreen('campaign')}} onChanged={()=>{setSession(null);setData(blankCampaign());setStudentPassword('');setName('');setSection('');setDirty(false);setError('');setLoginNotice('Password changed. Log in again with your new password.');setScreen('gate')}}/>
  if (screen === 'teacher') return <TeacherAccess onExit={() => setScreen('gate')} />
  if (screen === 'gate') return <main className="gate"><div className="starscape"/><section className="gate-card rpg-login-card">
    <div className="crest">⌛</div><p className="eyebrow">PROJECT E-LARO • ARALING PANLIPUNAN 8</p>
    <h1>CHRONOS<br/><span>CITADEL</span></h1><p className="rpg-login-edition">TIMEKEEPER CHRONICLES</p><p className="intro">Lakbayin ang kasaysayan. Harapin ang mga hamon. Ibalik ang kapangyarihan ng panahon.</p>
    <div className="rpg-login-divider"><span>STUDENT PORTAL</span></div>
    {loginNotice&&<p role="status" style={{color:'#8ceab5'}}>{loginNotice}</p>}
    {studentIdMode ? <form onSubmit={enter}><label>Student Login ID<input value={studentId} onChange={e=>setStudentId(e.target.value.toUpperCase())} placeholder="Ilagay ang Student ID" autoComplete="username" required maxLength={12} disabled={busy}/></label><label>Password<input value={studentPassword} onChange={e=>setStudentPassword(e.target.value)} type="password" autoComplete="current-password" required disabled={busy}/></label><button className="primary" type="submit" disabled={busy||!configured}>{busy?'Kumokonekta…':'ENTER THE CITADEL →'}</button><p className="hint">Gamitin ang account na ibinigay ng iyong guro.</p>{!configured&&<p role="alert">Hindi available ang login sa ngayon. Makipag-ugnayan sa iyong guro.</p>}</form> : <form onSubmit={enter}>
      <label>Pangalan ng Manlalakbay<input value={name} onChange={e=>setName(e.target.value)} placeholder="Ilagay ang buong pangalan" maxLength={100} readOnly={!!data.player} disabled={busy||saving} required/></label>
      <label>Seksyon<select value={section} disabled={busy||saving||!!data.section} onChange={e=>setSection(e.target.value)} required><option value="">Piliin ang section</option>{sections.map(item=><option key={item}>{item}</option>)}</select></label>
      <button className="primary" disabled={busy||saving} type="submit">{busy?'Kumokonekta…':data.player?'IPAGPATULOY ANG PAGLALAKBAY →':'SIMULAN ANG PAGLALAKBAY →'}</button>
      <p className="hint">Isang manlalakbay bawat browser profile. Gamitin palagi ang parehong browser at device para maipagpatuloy ang progress. Huwag burahin ang browser data o gumamit ng incognito mode.</p>
    </form>}
    {localDemo && data.player && <button type="button" style={{...termButton,marginTop:12}} onClick={()=>{
      if (!window.confirm('I-reset lamang ang demo progress sa browser na ito? Hindi gagalawin ang Firebase records.')) return
      localStorage.removeItem(localKey);setData(blankCampaign());setName('');setSection('');setTerm(1);setDirty(false);setError('')
    }}>RESET DEMO PROFILE</button>}
    <button type="button" disabled={busy||saving} style={{...termButton,width:'100%',marginTop:16}} onClick={()=>setScreen('teacher')}>🔑 TEACHER ACCESS</button>
    {(cloudDemo || studentIdMode) && <details className="rpg-login-privacy"><summary>Paunawa sa privacy</summary><p>Ang pangalan, seksyon at progreso sa laro ay iniimbak upang maipagpatuloy ang iyong paglalakbay at masubaybayan ng awtorisadong guro ang iyong pagkatuto. Ang resulta ng laro ay para sa formative practice at hindi direktang marka sa asignatura. Mag-logout pagkatapos gumamit ng shared device.</p></details>}
    {error && <p role="alert" style={{color:'#ffb2b9'}}>{error} {session && error.startsWith('Hindi na-save') && <button style={termButton} onClick={()=>setDirty(true)}>Retry Save</button>}</p>}
  </section></main>
  const progress:PlayerProgress = {...data.terms[term],player:data.player,section:data.section,role:data.role ?? undefined}
  return <>{studentIdMode&&<div style={{display:'flex',justifyContent:'center',padding:8}}><button style={termButton} disabled={busy||saving||dirty||!!error} onClick={()=>{stopBackgroundMusic();setScreen('password')}}>🔑 My Account / Change Password</button></div>}<CampaignGame key={term} term={term} switchTerm={setTerm} progress={progress} setProgress={updateProgress}
    cloud={localDemo?'local':error?'error':saving||dirty?'connecting':'cloud'}
    totalStars={data.terms[1].stars+data.terms[2].stars+data.terms[3].stars} totalCoins={data.terms[1].coins+data.terms[2].coins+data.terms[3].coins}
    totalCompleted={data.terms[1].completed.length+data.terms[2].completed.length+data.terms[3].completed.length}
    onExit={()=>{void exitStudent()}} /></>
}


function StudentPasswordForm({requiredChange,onCancel,onChanged}:{requiredChange:boolean;onCancel:()=>void;onChanged:()=>void}){
 const [current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirm,setConfirm]=useState('')
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setError('')
  if(next!==confirm||next===current||next.length<8||next.length>128||!next.trim()){setError('Use a different password of at least 8 characters and confirm it correctly.');return}
  setBusy(true);try{await changeStudentPassword(current,next);setCurrent('');setNext('');setConfirm('');onChanged()}catch{setError('Password change not confirmed. Check your current password. If your session expired or the new password may already be saved, log out and try signing in again.');}finally{setBusy(false)}
 }
 return <main className="gate"><section className="gate-card"><p className="eyebrow">CHRONOS CITADEL • ACCOUNT SECURITY</p><h2>{requiredChange?'Set your personal password':'Change Password'}</h2><p className="hint">{requiredChange?'Before playing, replace the teacher-issued password with your own.':'Your game progress will remain unchanged.'} Keep your new password private.</p><form onSubmit={submit}><label>Current password<input type="password" autoComplete="current-password" required value={current} disabled={busy} onChange={e=>setCurrent(e.target.value)}/></label><label>New password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={next} disabled={busy} onChange={e=>setNext(e.target.value)}/></label><label>Confirm new password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={confirm} disabled={busy} onChange={e=>setConfirm(e.target.value)}/></label><button className="primary" disabled={busy} type="submit">{busy?'Updating…':'CHANGE PASSWORD'}</button></form>{error&&<p role="alert" style={{color:'#ffb2b9'}}>{error}</p>}<button style={{...termButton,marginTop:16}} disabled={busy} onClick={onCancel}>{requiredChange?'Log out':'Back to game'}</button></section></main>
}

function CampaignGame({term,switchTerm,progress,setProgress,cloud,totalStars,totalCoins,totalCompleted,onExit}: {term:Term;switchTerm:(term:Term)=>void;progress:PlayerProgress;setProgress:(change:(p:PlayerProgress)=>PlayerProgress)=>void;cloud:string;totalStars:number;totalCoins:number;totalCompleted:number;onExit:()=>void}) {
  const levels = campaigns[term]
  const [screen,setScreen] = useState<Screen>('map')
  const [active, setActive] = useState(0)
  const [question, setQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [orderPicks, setOrderPicks] = useState<string[]>([])
  const [lessonViewed, setLessonViewed] = useState(false)
  const [muted, setMuted] = useState(false)
  const [usedPower, setUsedPower] = useState(false)
  const [hiddenChoice, setHiddenChoice] = useState<number | null>(null)
  const [guardianReady, setGuardianReady] = useState(false)
  const [powerNote, setPowerNote] = useState('')
  const [reviewOpen, setReviewOpen] = useState(false)
  const activeRole = roles.find(role => role.id === progress.role)

  const current = levels[active]
  const unlocked = Math.min(levels.length, Math.max(1, progress.completed.length + 1))
  const rank = useMemo(() => {
    if (totalCompleted === 28) return 'Chronos Master'
    if (totalCompleted >= 12) return 'Time Guardian'
    if (totalCompleted >= 6) return 'History Keeper'
    return 'Chronos Cadet'
  }, [totalCompleted])

  const go = (next: Screen) => {if(next==='order'||next==='quiz'){stopBackgroundMusic();if(!muted)unlockGameAudio()}setScreen(next)}

  useEffect(() => {
    if (muted) {silenceGameAudio();for(const effect of Object.values(effects))effect?.pause()}
    if (muted || !['map','level','role'].includes(screen)) {
      stopBackgroundMusic()
      return
    }
    startBackgroundMusic('chronos')
    return () => stopBackgroundMusic()
  }, [muted, screen])

  function openLevel(index: number) {
    if (index + 1 > unlocked) return
    setActive(index)
    setLessonViewed(false)
    setOrderPicks([])
    go('level')
  }

  function startMission() {
    go(activeRole ? 'order' : 'role')
  }

  function chooseRole(id: RoleId) {
    setProgress(p => ({ ...p, role: id }))
    go('order')
  }

  function clearQuestionPower() {
    setHiddenChoice(null); setGuardianReady(false); setPowerNote(''); setReviewOpen(false)
  }

  function startQuiz() {
    setQuestion(0); setScore(0); setPicked(null); setUsedPower(false)
    clearQuestionPower(); go('quiz')
  }

  function activatePower() {
    if (!activeRole || usedPower || picked !== null) return
    const q = current.questions[question]
    setUsedPower(true)
    if (activeRole.id === 'historian') {
      setReviewOpen(true)
      setPowerNote('Historical Archive: Balikan ang comic at gamitin ang iyong natutuhan.')
    } else if (activeRole.id === 'strategist') {
      setHiddenChoice(q.choices.findIndex((_, i) => i !== q.answer))
      setPowerNote('Eliminate: Inalis ang isang maling pagpipilian.')
    } else if (activeRole.id === 'explorer') {
      const answer = q.choices[q.answer].trim()
      setPowerNote('Chrono Compass: Nagsisimula sa "' + answer.charAt(0).toUpperCase() + '" at may ' + answer.split(/\s+/).length + ' salita ang tamang sagot.')
    } else {
      setGuardianReady(true)
      setPowerNote('Second Chance: Aktibo! May isa pang pagkakataon kung mali ang unang sagot.')
    }
  }

  function selectAnswer(index: number) {
    if (picked !== null || hiddenChoice === index || reviewOpen) return
    if (guardianReady && index !== current.questions[question].answer) {
      setGuardianReady(false)
      setHiddenChoice(index)
      setPowerNote('Second Chance: Hindi pa tama. Pumili muli bago makita ang paliwanag.')
      if (!muted) playSound('wrong')
      return
    }
    setGuardianReady(false)
    setPicked(index)
    if (index === current.questions[question].answer) {
      setScore(s => s + 1)
      if (!muted) playSound('correct')
    } else if (!muted) playSound('wrong')
  }

  function nextQuestion() {
    if (question < current.questions.length - 1) {
      setQuestion(q => q + 1); setPicked(null); clearQuestionPower()
    } else finishLevel()
  }

  function finishLevel() {
    const finalScore = score
    const passed = finalScore >= 3
    if (passed) {
      if (!muted) { playSound('unlock'); setTimeout(() => playSound('victory', 0.45), 350) }
      setProgress(p => {
        const first = !p.completed.includes(current.week)
        return {
          ...p,
          completed: first ? [...p.completed, current.week].sort((a, b) => a - b) : p.completed,
          stars: p.stars + (first ? Math.min(3, Math.max(1, finalScore - 2)) : 0),
          coins: p.coins + (first ? finalScore * 20 : 5),
          scores: { ...p.scores, [current.week]: Math.max(p.scores[current.week] || 0, finalScore) },
        }
      })
    } else {
      setProgress(p=>({...p,scores:{...p.scores,[current.week]:Math.max(p.scores[current.week]||0,finalScore)}}))
    }
    go('result')
  }

  function chooseOrder(item: string) {
    if (orderPicks.includes(item)) return
    const next = [...orderPicks, item]
    setOrderPicks(next)
    const correct = current.orderItems[next.length - 1] === item
    if (!correct) {
      if (!muted) playSound('wrong')
      setTimeout(() => setOrderPicks([]), 550)
    } else {
      if (!muted) playSound('correct')
      if (next.length === current.orderItems.length) setTimeout(startQuiz, 700)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => go('map')}><span>⌛</span><b>CHRONOS CITADEL</b></button>
        <div className="stats">
          <span title="Total Chrono Stars">⭐ {totalStars}/84</span>
          <span title="Total Chrono Coins">🪙 {totalCoins}</span>
          <button className="sound" onClick={() => setMuted(m => !m)} aria-label="Toggle sound">{muted ? '🔇' : '🔊'}</button>
        </div>
      </header>

      {screen === 'map' && <WorldMap term={term} switchTerm={switchTerm} progress={progress} unlocked={unlocked} rank={rank} openLevel={openLevel} onExit={onExit} cloud={cloud} />}
      {screen === 'level' && <LevelBrief level={current} viewed={lessonViewed} onView={() => setLessonViewed(true)} onOrder={startMission} onBack={() => go('map')} />}
      {screen === 'role' && <RoleSelect onSelect={chooseRole} onBack={() => go('level')} />}
      {screen === 'order' && <MiniMission role={progress.role} level={current} picks={orderPicks} choose={chooseOrder} onBack={() => go('level')} onComplete={startQuiz} muted={muted} />}
      {screen === 'quiz' && <Quiz level={current} number={question} score={score} picked={picked} select={selectAnswer} next={nextQuestion} role={activeRole} usedPower={usedPower} activatePower={activatePower} hiddenChoice={hiddenChoice} powerNote={powerNote} reviewOpen={reviewOpen} closeReview={() => setReviewOpen(false)} />}
      {screen === 'result' && <Result level={current} score={score} complete={score >= 3} onMap={() => go('map')} retry={startQuiz} />}
    </main>
  )
}

function TeacherAccess({ onExit }: { onExit: () => void }) {
  const [authorized, setAuthorized] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [logout, setLogout] = useState<(() => Promise<void>) | null>(null)
  const [readStudents,setReadStudents] = useState<(()=>Promise<StudentRow[]>)|null>(null)
  const [term,setTerm] = useState<Term>(1)
  const [monitor,setMonitor] = useState(false)
  const [manage,setManage] = useState(false)
  const [guard,setGuard]=useState<'busy'|'unsaved'|'clear'>('clear')
  const canLeave=()=>guard==='busy'?false:guard==='unsaved'?window.confirm('New student credentials have not been exported. Leaving will erase them. Continue?'):true
  const [accountRequest,setAccountRequest] = useState<((body:unknown)=>Promise<any>)|null>(null)
  const login = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try {
      if (teacherDemo) throw new Error('Demo only')
      const teacher = await loginTeacher(email,password)
      setLogout(() => teacher.logout); setReadStudents(()=>teacher.students);setAccountRequest(()=>teacher.accountRequest); setPassword(''); setAuthorized(true)
    } catch (cause) {
      const code = typeof cause === 'object' && cause !== null && 'code' in cause ? String(cause.code) : '';
      const hints: Record<string,string> = {
        'auth/invalid-credential':'Hindi tinanggap ang email o password.',
        'auth/wrong-password':'Hindi tinanggap ang email o password.',
        'auth/user-not-found':'Hindi tinanggap ang email o password.',
        'auth/invalid-api-key':'Suriin ang VITE_FIREBASE_API_KEY sa Vercel.',
        'auth/api-key-not-valid':'Suriin ang Firebase Web API key.',
        'auth/operation-not-allowed':'Suriin kung enabled ang Email/Password provider.',
        'auth/unauthorized-domain':'Suriin ang Firebase authorized domains.',
        'auth/network-request-failed':'Hindi makakonekta sa Firebase.',
        'auth/too-many-requests':'Masyadong maraming login attempts. Subukan mamaya.',
        'auth/user-disabled':'Disabled ang account.',
        'permission-denied':'Hindi pinayagan ng Firestore ang teacher profile read.',
        'unavailable':'Hindi available ang Firestore.'
      };
      const safeCode = /^(auth\/[a-z-]+|permission-denied|unavailable|failed-precondition|invalid-argument|internal|deadline-exceeded|unknown)$/.test(code) ? code : '';
      const notApproved = cause instanceof Error && cause.message === 'Not approved';
      setError(notApproved ? 'Teacher account authenticated, pero walang active teacher profile para sa UID.' : (hints[code] || 'Teacher login failed. Suriin ang Firebase configuration.') + (safeCode ? ' [' + safeCode + ']' : ''));
    } finally { setBusy(false) }
  }
  const endSession = async () => {
    if(!canLeave())return
    if (logout) { try { await logout() } catch { /* discard local teacher view */ } }
    setAuthorized(false); onExit()
  }
  if (authorized) return <main className="app-shell">
    <nav className="rpg-teacher-nav" aria-label="Teacher dashboard navigation" style={{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:8,padding:16}}>
      {[1,2,3].map(n=><button key={n} style={{...termButton,background:!monitor&&!manage&&term===n?'#83631c':'#182b50'}} disabled={guard==='busy'} onClick={()=>{if(!canLeave())return;setTerm(n as Term);setMonitor(false);setManage(false)}}>TERM {n}</button>)}
      <button style={termButton} disabled={guard==='busy'} onClick={()=>{if(!canLeave())return;setMonitor(true);setManage(false)}}>Student Monitoring</button>{studentIdMode&&accountRequest&&<button style={termButton} onClick={()=>{setManage(true);setMonitor(false)}}>Manage Students</button>}<button style={termButton} disabled={guard==='busy'} onClick={endSession}>Logout</button>
    </nav>
    {manage&&accountRequest?<ManageStudents request={accountRequest} onGuard={setGuard}/>:monitor?<StudentMonitor readStudents={readStudents}/>:<TeacherDashboard key={term} term={term} onExit={endSession}/>}
  </main>
  return <main className="gate"><section className="gate-card">
    <p className="eyebrow">CHRONOS CITADEL • TEACHER ACCESS</p><h2 style={{ fontSize: '2rem', margin: '0 0 12px' }}>Teacher Login</h2>
    <p className="intro">Suriin ang lahat ng comic lessons, mini-games at Boss Battles nang walang student rewards o pagbabago sa progress.</p>
    <form onSubmit={login}>
      <label>Teacher email<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
      <button className="primary" disabled={busy || teacherDemo || !configured} type="submit">{busy ? 'Nagla-login…' : 'MAG-LOGIN'}</button>
    </form>
    {teacherDemo && <p className="hint">Demo mode lamang. Walang access sa totoong student records.</p>}
    {teacherAuthTest && <p className="hint">Approved teacher account required. Reporting is read-only.</p>}
    {error && <p role="alert" style={{ color: '#ffb2b9' }}>{error}</p>}
    {teacherDemo && <button type="button" onClick={() => setAuthorized(true)} style={{ marginTop: 16, padding: '12px 18px', width: '100%', borderRadius: 12, border: '1px solid #72dfbb', background: '#17473e', color: '#fff', fontWeight: 900 }}>OPEN TEACHER DEMO (PREVIEW ONLY)</button>}
    <button className="back" type="button" disabled={busy} onClick={onExit} style={{ marginTop: 24 }}>← Student Login</button>
  </section></main>
}

type TeacherView = 'overview' | 'comic' | 'mini' | 'quiz' | 'answers'

function TeacherDashboard({ term, onExit }: { term:Term; onExit: () => void }) {
  const levels = campaigns[term]
  const [index, setIndex] = useState(0)
  const [view, setView] = useState<TeacherView>('overview')
  const [miniPicks, setMiniPicks] = useState<string[]>([])
  const [miniDone, setMiniDone] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [question, setQuestion] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [quizDone, setQuizDone] = useState(false)
  const [previewRole,setPreviewRole] = useState<RoleId>('historian')
  const [usedPower,setUsedPower] = useState(false)
  const [hiddenChoice,setHiddenChoice] = useState<number|null>(null)
  const [guardianReady,setGuardianReady] = useState(false)
  const [powerNote,setPowerNote] = useState('')
  const [reviewOpen,setReviewOpen] = useState(false)
  const clearPower = () => {setHiddenChoice(null);setGuardianReady(false);setPowerNote('');setReviewOpen(false)}
  const level = levels[index]
  const activatePreviewPower = () => {
    if(usedPower || picked !== null) return
    const q=level.questions[question];setUsedPower(true)
    if(previewRole==='historian'){setReviewOpen(true);setPowerNote('Historical Archive: Balikan ang aralin.')}
    else if(previewRole==='strategist'){setHiddenChoice(q.choices.findIndex((_,i)=>i!==q.answer));setPowerNote('Eliminate: Inalis ang maling pagpipilian.')}
    else if(previewRole==='explorer'){const a=q.choices[q.answer].trim();setPowerNote('Chrono Compass: Unang titik '+a.charAt(0).toUpperCase()+'; '+a.split(/\s+/).length+' salita.')}
    else {setGuardianReady(true);setPowerNote('Second Chance: Aktibo!')}
  }
  const open = (next: TeacherView) => {
    setView(next); setMiniPicks([]); setMiniDone(false); setAttempt(a => a + 1)
    setQuestion(0); setPicked(null); setScore(0); setQuizDone(false);setUsedPower(false);clearPower()
  }
  const tabs: { id: TeacherView; label: string }[] = [
    { id: 'overview', label: 'Overview' }, { id: 'comic', label: '📖 Comic' },
    { id: 'mini', label: '🎮 Mini-game' }, { id: 'quiz', label: '⚔️ Boss Battle' }, { id: 'answers', label: '✓ Answer Key' },
  ]
  const control = (active: boolean): React.CSSProperties => ({ border: '1px solid ' + (active ? '#ffd85a' : '#52689d'), borderRadius: 10, padding: '10px 14px', color: active ? '#111936' : '#f8fbff', background: active ? '#ffd85a' : '#16234b', fontWeight: 900 })
  return <main className="app-shell">
    <header className="topbar"><button className="brand" onClick={() => open('overview')}><span>⌛</span><b>TEACHER ACCESS • TERM {term}</b></button><button type="button" style={control(false)} onClick={onExit}>Logout</button></header>
    <div className="map-page rpg-teacher-dashboard" style={{ paddingBottom: 30 }}>
      <section className="hero-panel"><div><p className="eyebrow">TEACHER PREVIEW • ALL GATES UNLOCKED</p><h2>Teacher Dashboard — Term {term}</h2><p>Direktang buksan at subukan ang anumang aralin. Walang student progress, stars o coins na mababago.</p></div></section>
      <section style={{ marginTop: 20, display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))' }} aria-label="Pumili ng linggo">
        {levels.map((item, i) => <button type="button" key={item.week} aria-pressed={index === i} onClick={() => { setIndex(i); open('overview') }} style={{ ...control(index === i), textAlign: 'left' }}> {item.icon} Linggo {weekLabel(item)}<small style={{ display: 'block', marginTop: 5 }}>{item.realm}</small></button>)}
      </section>
      <section style={{ marginTop: 26, padding: 20, borderRadius: 18, background: '#111d3c', border: '1px solid #52689d' }}>
        <p className="eyebrow">LINGGO {weekLabel(level)}</p><h2 style={{ marginTop: 0 }}>{level.title}</h2>
        <nav aria-label="Teacher preview activities" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{tabs.map(tab => <button type="button" key={tab.id} aria-pressed={view === tab.id} style={control(view === tab.id)} onClick={() => open(tab.id)}>{tab.label}</button>)}</nav>
        {view === 'overview' && <p className="hint">{level.subtitle} — Piliin ang comic, mini-game, Boss Battle o answer key sa itaas. Hindi kailangang kumpletuhin ang ibang activity.</p>}
        {view === 'comic' && <img src={level.image} alt={'Comic lesson para sa Linggo ' + level.week} style={{ display: 'block', width: '100%', marginTop: 16, borderRadius: 10 }} />}
        {view === 'answers' && <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
          <h3>Mini-game — Gabay sa Sagot</h3>
          {isArcade(level)&&challengeAnswers(level)?<ul>{challengeAnswers(level)!.map((answer,i)=><li key={i}>{answer}</li>)}</ul>:isArcade(level)&&level.week===2?<ol>{level.orderItems.slice(0,4).map(item=><li key={item}>{item}</li>)}</ol>:level.miniGame === 'match' && level.matchPairs ? <ul>{level.matchPairs.map(pair=><li key={pair.left}>{pair.left} — {pair.right}</li>)}</ul> : level.miniGame === 'scramble' && level.scramble ? <p>{level.scramble.clue} — <b>{level.scramble.answer}</b></p> : level.miniGame === 'fact' && level.facts ? <ul>{level.facts.map(fact=><li key={fact.statement}>{fact.statement} — <b>{fact.answer?'FACT':'BLUFF'}</b></li>)}</ul> : <ol>{level.orderItems.map(item=><li key={item}>{item}</li>)}</ol>}
          <h3>Boss Battle — Mga Sagot at Paliwanag</h3>
          {level.questions.map((q, i) => <article key={i} style={{ padding: 16, border: '1px solid #52689d', borderRadius: 12, background: '#0b1530' }}>
            <strong>{i + 1}. {q.prompt}</strong>
            <ol type="A">{q.choices.map((choice, j) => <li key={j} style={{ color: j === q.answer ? '#8ceab5' : '#d7dff0', fontWeight: j === q.answer ? 900 : 500 }}>{choice}{j === q.answer ? ' ✓' : ''}</li>)}</ol>
            <p style={{ color: '#aebcdb' }}>{q.explanation}</p>
          </article>)}
        </div>}
        {view === 'mini' && <div key={index + '-' + attempt}>
          {miniDone ? <div style={{ marginTop: 18 }}><p>✓ Natapos ang preview ng mini-game.</p><button style={control(false)} onClick={() => open('mini')}>Subukan Muli</button> <button style={control(true)} onClick={() => open('quiz')}>Buksan ang Boss Battle</button></div> :
            <MiniMission role={previewRole} level={level} picks={miniPicks} choose={item => {
              if (miniPicks.includes(item)) return
              if (level.orderItems[miniPicks.length] !== item) { setMiniPicks([]); return }
              const next = [...miniPicks, item]; setMiniPicks(next)
              if (next.length === level.orderItems.length) setMiniDone(true)
            }} onBack={() => open('overview')} onComplete={() => setMiniDone(true)} muted={true} />}
        </div>}
        {view === 'quiz' && <label style={{display:'block',marginTop:16}}>Test character: <select value={previewRole} style={termButton} onChange={e=>{setPreviewRole(e.target.value as RoleId);open('quiz')}}>{roles.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>}
        {view === 'quiz' && (quizDone ? <div style={{ marginTop: 18 }}><h3>Preview Result: {score}/{level.questions.length}</h3><p>Hindi ito naitala bilang student score.</p><button style={control(false)} onClick={() => open('quiz')}>Subukan Muli</button> <button style={control(true)} onClick={() => open('answers')}>Tingnan ang Answer Key</button></div> :
          <Quiz level={level} number={question} score={score} picked={picked} select={i => {
            if (picked !== null || i===hiddenChoice || reviewOpen) return
            if(guardianReady && i!==level.questions[question].answer){setGuardianReady(false);setHiddenChoice(i);setPowerNote('Second Chance: Pumili muli.');return}
            setGuardianReady(false);setPicked(i); if (i === level.questions[question].answer) setScore(value => value + 1)
          }} next={() => {
            if (question + 1 === level.questions.length) setQuizDone(true)
            else { setQuestion(q => q + 1); setPicked(null);clearPower() }
          }} role={roles.find(r=>r.id===previewRole)} usedPower={usedPower} activatePower={activatePreviewPower} hiddenChoice={hiddenChoice} powerNote={powerNote} reviewOpen={reviewOpen} closeReview={()=>setReviewOpen(false)} />)}
      </section>
    </div>
  </main>
}

function StudentMonitor({readStudents}:{readStudents:(()=>Promise<StudentRow[]>)|null}) {
  const [rows,setRows] = useState<StudentRow[]>([])
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [section,setSection] = useState('')
  const [search,setSearch] = useState('')
  const [includeDemo,setIncludeDemo] = useState(false)
  const attempted=(r:StudentRow)=>[1,2,3].some(t=>Object.keys(r.terms[t as Term].scores).length>0||r.terms[t as Term].completed.length>0)
  const gates=(r:StudentRow)=>r.terms[1].completed.length+r.terms[2].completed.length+r.terms[3].completed.length
  const eligible=rows.filter(r=>includeDemo||!r.studentId?.startsWith('DEMO-'))
  const summaries=sections.map(name=>{const group=eligible.filter(r=>r.section===name);const started=group.filter(attempted).length;return {name,total:group.length,started,inactive:group.filter(r=>r.active===false).length,terms:([1,2,3] as Term[]).map(t=>group.length?Math.round(group.reduce((sum,r)=>sum+r.terms[t].completed.length,0)/(group.length*campaigns[t].length)*100):0)}})
  async function refresh() {
    if(!readStudents) return
    setBusy(true); setError('')
    try { setRows(await readStudents()) } catch { setError('Hindi mabasa ang records. Suriin ang teacher access at Firestore rules.') } finally { setBusy(false) }
  }
  useEffect(()=>{void refresh()},[readStudents])
  const filtered = eligible.filter(r=>(!section||r.section===section)&&(r.player+' '+(r.studentId||'')).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>(a.studentId||a.player).localeCompare(b.studentId||b.player))
  const completed = filtered.reduce((n,r)=>n+r.terms[1].completed.length+r.terms[2].completed.length+r.terms[3].completed.length,0)
  function bestAccuracy(r:StudentRow) {
    const scores = [...Object.values(r.terms[1].scores),...Object.values(r.terms[2].scores),...Object.values(r.terms[3].scores)]
    return scores.length ? Math.round(scores.reduce((sum,n)=>sum+n,0)/(scores.length*5)*100)+'%' : '—'
  }
  function exportReport() {
    // Neutralize spreadsheet formula prefixes from untrusted names.
    const cell=(v:unknown)=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,m=>"'"+m).replaceAll('"','""')+'"'
    const lines = [['Student ID','Name','Section','Account status','Learning status','Role','Term 1 gates','Term 2 gates','Term 3 gates','Stars','Coins','Best-score accuracy',...Array.from({length:10},(_,i)=>'T1 Week '+(i+1)),...['1','2','3','4','5','6–7','8','9','10'].map(w=>'T2 Week '+w),...term3Weeks.map(w=>'T3 Week '+w)],...filtered.map(r=>[r.studentId||'',r.player,r.section,r.active===false?'Inactive':'Active',attempted(r)?(gates(r)===28?'Completed':'In progress'):'Not started',r.role,r.terms[1].completed.length,r.terms[2].completed.length,r.terms[3].completed.length,r.terms[1].stars+r.terms[2].stars+r.terms[3].stars,r.terms[1].coins+r.terms[2].coins+r.terms[3].coins,bestAccuracy(r),...Array.from({length:10},(_,i)=>r.terms[1].scores[i+1]??''),...Array.from({length:9},(_,i)=>r.terms[2].scores[i+1]??''),...Array.from({length:9},(_,i)=>r.terms[3].scores[i+1]??'')])]
    const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download='chronos-formative-progress.csv';a.click();URL.revokeObjectURL(url)
  }
  return <section className="map-page rpg-admin"><div className="hero-panel"><div><p className="eyebrow">FORMATIVE LEARNING ANALYTICS</p><h2>Student Monitoring</h2><p>Hindi ito academic grades. Best-score accuracy ay batay sa pinakamataas na score sa bawat nasubukang gate, kasama ang paggamit ng powers.</p></div></div>
  {!readStudents?<p className="hint">Demo mode: walang totoong student records. Mag-login gamit ang approved Firebase teacher account sa production.</p>:<>
    <div className="rpg-admin-stats">{[[eligible.length,'Registered learners'],[eligible.filter(attempted).length,'Started'],[eligible.filter(r=>!attempted(r)).length,'Not started'],[eligible.filter(r=>r.active===false).length,'Inactive accounts']].map(([n,label])=><article key={label}><b>{n}</b><small>{label}</small></article>)}</div>
    <section className="rpg-admin-panel"><h3>Section progress summaries</h3><p className="hint">Completion includes all registered learners, even those who have not started. DEMO accounts are excluded by default.</p><div style={{overflowX:'auto'}}><table><thead><tr>{['Section','Registered','Started','Not started','Inactive','Term 1','Term 2','Term 3'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{summaries.map(g=><tr key={g.name}><td>{g.name}</td><td>{g.total}</td><td>{g.started}</td><td>{g.total-g.started}</td><td>{g.inactive}</td>{g.terms.map((v,k)=><td key={k}>{g.total?v+'%':'—'}</td>)}</tr>)}</tbody></table></div></section>
    <div className="rpg-admin-toolbar">
      <select value={section} onChange={e=>setSection(e.target.value)} style={termButton}><option value="">All sections</option>{sections.map(item=><option key={item}>{item}</option>)}</select>
      <input placeholder="Search ID or name" value={search} onChange={e=>setSearch(e.target.value)} style={termButton}/>
      <label className="rpg-admin-check"><input type="checkbox" checked={includeDemo} onChange={e=>setIncludeDemo(e.target.checked)}/> Include DEMO accounts</label><button style={termButton} disabled={busy} onClick={refresh}>Refresh</button><button style={termButton} disabled={!filtered.length||busy} onClick={exportReport}>Export CSV</button>
    </div><p>{busy?'Loading…':filtered.length+' student accounts'} · {filtered.length?Math.round(completed/(filtered.length*28)*100):0}% gates completed</p>
    {error&&<p role="alert" style={{color:'#ffb2b9'}}>{error}</p>}
    <div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',textAlign:'left'}}><thead><tr>{['Student ID','Student','Section','Account','Learning status','Role','Term 1','Term 2','Term 3','Stars','Coins','Best-score accuracy'].map(t=><th style={{padding:10}} key={t}>{t}</th>)}</tr></thead><tbody>{filtered.map(r=><tr key={r.uid}>{[r.studentId||'—',r.player,r.section,r.active===false?'Inactive':'Active',attempted(r)?(gates(r)===28?'Completed':'In progress'):'Not started',roles.find(x=>x.id===r.role)?.name||'Not selected',r.terms[1].completed.length+'/10',r.terms[2].completed.length+'/9',r.terms[3].completed.length+'/9',r.terms[1].stars+r.terms[2].stars+r.terms[3].stars,r.terms[1].coins+r.terms[2].coins+r.terms[3].coins,bestAccuracy(r)].map((v,i)=><td style={{padding:10,borderTop:'1px solid #52689d'}} key={i}>{v}</td>)}</tr>)}</tbody></table></div>
    {!busy&&!filtered.length&&<p className="hint">Wala pang records sa napiling filter.</p>}
  </>}</section>
}

function RoleSelect({ onSelect, onBack }: { onSelect: (id: RoleId) => void; onBack: () => void }) {
  const [selected, setSelected] = useState<RoleId | null>(null)
  return <div className="challenge-page rpg-character-select">
    <button className="back" onClick={onBack}>← Bumalik sa Comic Lesson</button>
    <p className="eyebrow">CHRONOS GUILD • CHARACTER SELECTION</p>
    <h2>Piliin ang Iyong Role</h2>
    <p className="hint">Isa kang tagapagligtas ng kasaysayan. Piliin ang karakter na nais mong gampanan. Magagamit ang natatanging kakayahan nang isang beses sa bawat Boss Battle.</p>
    <div className="rpg-roles" role="group" aria-label="Mga karakter" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 14, margin: '24px 0' }}>
      {roles.map(role => <button className="rpg-role-card" key={role.id} type="button" aria-pressed={selected === role.id} onClick={() => setSelected(role.id)} style={{ padding: 22, textAlign: 'left', borderRadius: 18, background: selected === role.id ? '#253a64' : '#121f43', color: '#f8fbff', border: '2px solid ' + (selected === role.id ? role.color : '#536996'), boxShadow: selected === role.id ? '0 0 18px ' + role.color + '44' : '0 10px 24px #0004' }}>
        <Portrait role={role}/><span className="rpg-role-tag">{selected===role.id?"✓ SELECTED":"CHRONOS HERO"}</span>
        <strong style={{ display: 'block', fontSize: '1.4rem', color: role.color }}>{role.name}</strong>
        <small style={{ color: '#c2cde8', fontWeight: 800 }}>{role.title}</small>
        <p style={{ lineHeight: 1.5 }}>{role.description}</p>
        <strong style={{ color: role.color }}>{role.power}</strong>
        <p style={{ marginBottom: 0, lineHeight: 1.5 }}>{role.detail}</p>
        {selected === role.id && <p style={{ color: role.color, fontWeight: 900, marginBottom: 0 }}>✓ Napiling karakter</p>}
      </button>)}
    </div>
    <button className="primary" type="button" disabled={!selected} style={{ padding: '14px 24px', borderRadius: 12, opacity: selected ? 1 : .5 }} onClick={() => { if (selected) onSelect(selected) }}>CONFIRM HERO • SIMULAN →</button>
    <p className="hint">Ang role, stars at coins ay para sa formative practice, hindi direktang marka sa asignatura.</p>
  </div>
}

function WorldMap({ term,switchTerm,progress,unlocked,rank,openLevel,onExit,cloud }: { term:Term;switchTerm:(term:Term)=>void;progress:PlayerProgress;unlocked:number;rank:string;openLevel:(i:number)=>void;onExit:()=>void;cloud:string }) {
  const levels = campaigns[term]
  const role = roles.find(item => item.id === progress.role)
  return <div className="map-page rpg-campaign">
    <section className="hero-panel">
      <div><p className="eyebrow">MALIGAYANG PAGBABALIK, {progress.player.toUpperCase()}!</p><h2>Ang Mapa — Term {term}</h2><p>Bawat gate ay may Comic Lesson, Mini-game at Boss Battle.</p></div>
      <div className="player-rank"><small>KASALUKUYANG RANGGO</small><strong>{rank}</strong><span>{progress.completed.length}/{levels.length} tarangkahan</span>{role && <div style={{ marginTop: 12, borderTop: '1px solid #6d83be55', paddingTop: 10 }}><Portrait key={role.id} role={role} small/><small>AKING ROLE</small><strong style={{ fontFamily: 'inherit', fontSize: '1rem', color: role.color }}>{role.icon} {role.name}</strong><span>{role.power}</span></div>}</div>
    </section>
    <div className="rpg-term-switch">
      {[1,2,3].map(n=><button key={n} type="button" aria-pressed={term===n} onClick={()=>switchTerm(n as Term)} style={{...termButton,background:term===n?'#83631c':'#182b50'}}>TERM {n}</button>)}

      <div className="rpg-campaign-stats"><span>⭐ {progress.stars}/{levels.length*3}<small>TERM STARS</small></span><span>🪙 {progress.coins}<small>COINS</small></span><span>🏰 {progress.completed.length}/{levels.length}<small>GATES CLEARED</small></span></div>
    </div>
    <section className="rpg-quest-heading"><p className="eyebrow">CHRONOS ACADEMY • QUEST JOURNAL</p><h3>{term===3?'The New World Order':term===2?'Age of Revolution':'Origins of Civilization'}</h3><p>Restored gates: {progress.completed.length} / {levels.length}</p><div className="rpg-quest-progress"><i style={{width:100*progress.completed.length/levels.length+"%"}}/></div></section><section className="map-path rpg-map" aria-label="Mga linggo">
      {levels.map((level, index) => {
        const done = progress.completed.includes(level.week)
        const locked = level.week > unlocked
        return <button key={level.week} className={`level-node ${done ? 'done' : ''} ${locked ? 'locked' : ''}`} style={{'--level-color': level.color} as React.CSSProperties} onClick={() => openLevel(index)} disabled={locked}>
          <span className="node-line" />
          <span className="node-orb">{locked ? '🔒' : done ? '✓' : level.icon}</span>
          <span className="node-copy"><small>LINGGO {weekLabel(level)}</small><b>{level.realm}</b><span className="rpg-node-topic">{level.title}</span><em>{done ? `⭐ ${progress.scores[level.week] || 0}/5 • Natapos` : locked ? 'Tapusin muna ang naunang linggo' : 'Bukas na ang tarangkahan'}</em></span>
        </button>
      })}
    </section>
    <footer><span><i className={cloud} /> {cloud === 'cloud' ? 'Naka-save sa cloud' : cloud === 'error' ? 'Save error — pindutin ang Logout para mag-retry' : cloud === 'connecting' ? 'Nagse-save…' : 'Demo: naka-save sa device'}</span><button onClick={onExit}>{studentIdMode?'Logout / Save & Exit':'Bumalik sa Login / Teacher Access'}</button></footer>
  </div>
}

function LevelBrief({ level, viewed, onView, onOrder, onBack }: { level: Level; viewed: boolean; onView: () => void; onOrder: () => void; onBack: () => void }) {
  const [comicOpen, setComicOpen] = useState(false)
  const openComic = () => { onView(); setComicOpen(true) }
  return <div className="mission-page rpg-mission-brief">
    <button className="back" onClick={onBack}>← Bumalik sa Mapa</button>
    <section className="level-banner" style={{'--level-color': level.color} as React.CSSProperties}>
      <div><p className="eyebrow">LINGGO {weekLabel(level)} • {level.realm}</p><h2>{level.title}</h2><p>{level.subtitle}</p></div><div className="big-icon">{level.icon}</div>
    </section>
    <section className="mission-grid">
      <article className={viewed ? 'mission complete' : 'mission'}><span>01</span><h3>Suri-Aral</h3><p>Basahin at siyasatin ang comic lesson bago tumuloy sa hamon.</p><button onClick={openComic}>Buksan ang Comic</button></article>
      <article className={!viewed ? 'mission locked-card' : 'mission'}><span>02</span><h3>{missionTitle(level)}</h3><p>{isArcade(level)?'Tapusin ang arcade mission at historical challenge. Gamitin ang touch o keyboard controls.':level.miniGame === 'match' ? 'Ipares ang magkakaugnay na konsepto.' : level.miniGame === 'scramble' ? 'Buuin ang salitang tinutukoy ng clue.' : level.miniGame === 'fact' ? 'Tukuyin kung tama o mali ang pahayag.' : 'Piliin ang mga konsepto sa tamang pagkakasunod-sunod.'}</p><button disabled={!viewed} onClick={onOrder}>{viewed ? 'Simulan ang Hamon' : 'Tapusin muna ang Suri-Aral'}</button></article>
      <article className="mission boss"><span>03</span><h3>Boss Battle</h3><p>Limang tanong. Kailangan ng 3 tamang sagot upang mabuksan ang susunod na gate.</p><b>🔒 Bubukas pagkatapos ng Hamon 02</b></article>
    </section>
    {comicOpen && <div className="comic-modal" role="dialog" aria-modal="true"><div><button onClick={() => setComicOpen(false)} className="close" aria-label="Close">×</button><img src={level.image} alt={`Comic lesson para sa Linggo ${level.week}`} /><button className="primary" onClick={onOrder}>NABASA KO NA — TUMULOY</button></div></div>}
  </div>
}

function MiniMission({ level, picks, choose, onBack, onComplete, muted, role }: { level: Level; picks: string[]; choose: (item: string) => void; onBack: () => void; onComplete: () => void; muted: boolean; role?:string }) {
  if(isArcade(level))return <ArcadeMission key={level.week} level={level} onBack={onBack} onComplete={onComplete} role={role} muted={muted}/>
  if (level.miniGame === 'match' && level.matchPairs) return <MatchMission level={level} pairs={level.matchPairs} onBack={onBack} onComplete={onComplete} muted={muted} />
  if (level.miniGame === 'scramble' && level.scramble) return <ScrambleMission level={level} clue={level.scramble.clue} answer={level.scramble.answer} onBack={onBack} onComplete={onComplete} muted={muted} />
  if (level.miniGame === 'fact' && level.facts) return <FactMission level={level} facts={level.facts} onBack={onBack} onComplete={onComplete} muted={muted} />
  return <div className="challenge-page">
    <button className="back" onClick={onBack}>← Bumalik</button>
    <p className="eyebrow">HAMON 02 • {level.miniTitle.toUpperCase()}</p><h2>{level.orderPrompt}</h2><p className="hint">Piliin isa-isa ang sagot sa tamang pagkakasunod-sunod. Magre-reset kapag nagkamali.</p>
    <div className="order-progress">{level.orderItems.map((_, i) => <span className={i < picks.length ? 'filled' : ''} key={i}>{i < picks.length ? i + 1 : '?'}</span>)}</div>
    <div className="order-options">{[...level.orderItems].sort((a, b) => a.localeCompare(b)).map(item => <button disabled={picks.includes(item)} onClick={() => choose(item)} key={item}>{item}</button>)}</div>
  </div>
}

function MatchMission({ level, pairs, onBack, onComplete, muted }: { level: Level; pairs: {left: string; right: string}[]; onBack: () => void; onComplete: () => void; muted: boolean }) {
  const [chosen, setChosen] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [message, setMessage] = useState('Piliin muna ang nasa kaliwa, pagkatapos ang katapat nito sa kanan.')
  const selectLeft = (item: string) => { if (!matched.includes(item)) setChosen(item) }
  const selectRight = (right: string) => {
    if (!chosen) { setMessage('Pumili muna ng nasa kaliwang column.'); return }
    const correct = pairs.find(pair => pair.left === chosen)?.right === right
    if (!correct) { if (!muted) playSound('wrong'); setMessage('Hindi magkatapat. Subukan ulit!'); return }
    const next = [...matched, chosen]
    if (!muted) playSound('correct')
    setMatched(next); setChosen(null); setMessage('Tama!')
    if (next.length === pairs.length) setTimeout(onComplete, 550)
  }
  return <div className="challenge-page">
    <button className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">HAMON 02 • {level.miniTitle.toUpperCase()}</p><h2>Ipares ang tamang sagot</h2><p className="hint">{message}</p>
    <div className="match-grid"><div>{pairs.map(pair => <button className={`${chosen === pair.left ? 'selected' : ''} ${matched.includes(pair.left) ? 'matched' : ''}`} disabled={matched.includes(pair.left)} onClick={() => selectLeft(pair.left)} key={pair.left}>{pair.left}</button>)}</div><div>{[...pairs].sort((a,b) => a.right.localeCompare(b.right)).map(pair => <button className={matched.includes(pair.left) ? 'matched' : ''} disabled={matched.includes(pair.left)} onClick={() => selectRight(pair.right)} key={pair.right}>{pair.right}</button>)}</div></div>
  </div>
}

function ScrambleMission({ level, clue, answer, onBack, onComplete, muted }: { level: Level; clue: string; answer: string; onBack: () => void; onComplete: () => void; muted: boolean }) {
  const [value, setValue] = useState('')
  const [message, setMessage] = useState('Gamitin ang clue upang mabuo ang salita.')
  const scrambled = useMemo(() => answer.split('').sort((a, b) => (a > b ? -1 : 1)).join(' • '), [answer])
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (value.trim().toUpperCase() === answer) { if (!muted) playSound('correct'); setMessage('Tama! Magaling.'); setTimeout(onComplete, 500) } else { if (!muted) playSound('wrong'); setMessage('Hindi pa iyon. Basahin muli ang clue.') } }
  return <div className="challenge-page"><button className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">HAMON 02 • {level.miniTitle.toUpperCase()}</p><h2>Bumuo ng Salita</h2><div className="scramble-card"><b>{scrambled}</b><p>{clue}</p><form onSubmit={submit}><input value={value} onChange={event => setValue(event.target.value)} placeholder="I-type ang sagot" autoFocus/><button className="primary">Suriin ang Sagot</button></form><em>{message}</em></div></div>
}

function FactMission({ level, facts, onBack, onComplete, muted }: { level: Level; facts: {statement: string; answer: boolean}[]; onBack: () => void; onComplete: () => void; muted: boolean }) {
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState('Piliin kung Fact o Bluff ang pahayag.')
  const choose = (answer: boolean) => {
    if (answer !== facts[index].answer) { if (!muted) playSound('wrong'); setMessage('Bluff! Basahin muli at subukan ulit.') ; return }
    if (!muted) playSound('correct')
    if (index === facts.length - 1) { setMessage('Lahat tama!'); setTimeout(onComplete, 550) } else { setIndex(i => i + 1); setMessage('Tama! Susunod na pahayag.') }
  }
  return <div className="challenge-page"><button className="back" onClick={onBack}>← Bumalik</button><p className="eyebrow">HAMON 02 • {level.miniTitle.toUpperCase()}</p><h2>Fact o Bluff?</h2><div className="fact-card"><small>{index + 1} / {facts.length}</small><p>{facts[index].statement}</p><div><button onClick={() => choose(true)}>✓ FACT</button><button onClick={() => choose(false)}>✕ BLUFF</button></div><em>{message}</em></div></div>
}

function Quiz({ level, number, score, picked, select, next, role, usedPower, activatePower, hiddenChoice, powerNote, reviewOpen, closeReview }: { level: Level; number: number; score: number; picked: number | null; select: (i: number) => void; next: () => void; role?: PlayerRole; usedPower: boolean; activatePower: () => void; hiddenChoice: number | null; powerNote: string; reviewOpen: boolean; closeReview: () => void }) {
  const q = level.questions[number]
  return <div className="quiz-page rpg-arena">
    <div className="rpg-battle-status"><div><small>CHRONO ENERGY</small><b>{score} / {level.questions.length}</b><div className="rpg-meter"><i style={{width:`${score/level.questions.length*100}%`}}/></div></div><div><small>REMAINING CHALLENGES</small><b>{level.questions.length-number-(picked!==null?1:0)} / {level.questions.length}</b><div className="rpg-meter enemy"><i style={{width:`${(level.questions.length-number-(picked!==null?1:0))/level.questions.length*100}%`}}/></div></div></div><div className="quiz-head"><span>BOSS BATTLE • LINGGO {weekLabel(level)}</span><b>{number + 1} / {level.questions.length}</b></div>
    <div className="progress-bar"><i style={{width: `${((number + 1) / level.questions.length) * 100}%`, background: level.color}} /></div>
    {role && <section style={{ margin: '16px 0', padding: 16, borderRadius: 14, background: '#121f43', border: '1px solid ' + role.color }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="rpg-battle-hero"><Portrait key={role.id} role={role} small/><div><strong style={{ color: role.color }}>{role.icon} {role.name}</strong><p style={{ margin: '4px 0', fontSize: '.85rem' }}>{role.detail}</p></div></div>
        <button type="button" disabled={usedPower || picked !== null} onClick={activatePower} style={{ padding: '10px 14px', borderRadius: 10, background: role.color, color: '#101936', border: 0, fontWeight: 900, opacity: usedPower || picked !== null ? .55 : 1 }}>{usedPower ? 'POWER USED • 0/1' : '⚡ ACTIVATE ' + role.power.toUpperCase() + ' • 1/1'}</button>
      </div>
      <p style={{fontSize:'.8rem',margin:'10px 0 4px'}}>POWER ENERGY • {usedPower?0:100}%</p><div role="progressbar" aria-label="Power energy" aria-valuenow={usedPower?0:100} aria-valuemin={0} aria-valuemax={100} style={{height:8,background:'#283655',borderRadius:8,overflow:'hidden'}}><div style={{height:'100%',width:usedPower?'0%':'100%',background:role.color,transition:'width .3s'}}/></div><p className="hint">Gamitin bago pumili ng sagot. Isang power bawat Boss Battle.</p>
      {powerNote && <p role="status" style={{ margin: '10px 0 0', color: role.color }}>{powerNote}</p>}
    </section>}
    {reviewOpen && <div className="comic-modal" role="dialog" aria-modal="true" aria-label="Historical Archive"><div><button className="close" onClick={closeReview} aria-label="Isara ang comic">×</button><img src={level.image} alt={'Comic lesson para sa Linggo ' + level.week} /><button className="primary" onClick={closeReview}>BUMALIK SA TANONG</button></div></div>}
    <section className="question-card"><div className="boss-avatar">{level.icon}</div><p className="eyebrow">CHRONOS QUESTION</p><h2>{q.prompt}</h2>
      <div className="choices">{q.choices.map((choice, i) => {
        const state = picked === null ? '' : i === q.answer ? 'correct' : i === picked ? 'wrong' : 'dim'
        return <button className={state} disabled={hiddenChoice === i || picked !== null || reviewOpen} style={hiddenChoice === i ? { opacity: .35, textDecoration: 'line-through' } : undefined} onClick={() => select(i)} key={choice}><span>{String.fromCharCode(65 + i)}</span>{hiddenChoice === i ? 'Inalis na pagpipilian' : choice}</button>
      })}</div>
      {picked !== null && <div className={picked === q.answer ? 'feedback good' : 'feedback bad'}><b>{picked === q.answer ? 'Tama! Nadagdagan ang iyong Chrono Energy.' : 'Hindi iyon ang tamang sagot.'}</b><p>{q.explanation}</p><button onClick={next}>{number === level.questions.length - 1 ? 'Tingnan ang Resulta' : 'Susunod na Tanong'} →</button></div>}
    </section>
    <div className="score-chip">Tamang sagot: {score}</div>
  </div>
}

function Result({ level, score, complete, onMap, retry }: { level: Level; score: number; complete: boolean; onMap: () => void; retry: () => void }) {
  const stars = Math.min(3, Math.max(0, score - 2))
  return <div className="result-page"><section className={complete ? 'result-card victory' : 'result-card'}>
    <div className="result-icon">{complete ? '🏆' : '⏳'}</div><p className="eyebrow">LINGGO {weekLabel(level)} • RESULTA</p><h2>{complete ? 'Nabuksan ang Tarangkahan!' : 'Kulang pa ang Chrono Energy'}</h2>
    <div className="stars">{[0,1,2].map(i => <span className={i < stars ? 'earned' : ''} key={i}>★</span>)}</div><strong>{score} / 5</strong>
    <p>{complete ? 'Mahusay! Napanatili mo ang daloy ng kasaysayan at nabuksan ang susunod na linggo.' : 'Kailangan ng hindi bababa sa 3 tamang sagot. Balikan ang comic at subukan muli.'}</p>
    <div className="result-actions"><button onClick={retry}>Subukan Muli</button><button className="primary" onClick={onMap}>Bumalik sa Mapa</button></div>
  </section></div>
}

