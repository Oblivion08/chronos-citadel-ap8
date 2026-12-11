import { initializeApp, getApps } from 'firebase/app'
import { getAuth, signInAnonymously, signInWithEmailAndPassword, signOut, setPersistence, inMemoryPersistence, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'
import { getFirestore, doc, getDoc, getDocs, collection, runTransaction, serverTimestamp } from 'firebase/firestore'

export type RoleId = 'historian' | 'strategist' | 'explorer' | 'guardian'
export type Term = 1 | 2 | 3
export type TermProgress = { stars: number; coins: number; completed: number[]; scores: Record<number, number> }
export type Campaign = { player: string; section: string; role: RoleId | null; terms: Record<Term, TermProgress> }
export type StudentRow = Campaign & { uid: string; studentId?: string; active?: boolean }
export const blankTerm = (): TermProgress => ({ stars: 0, coins: 0, completed: [], scores: {} })
export const blankCampaign = (): Campaign => ({ player: '', section: '', role: null, terms: { 1: blankTerm(), 2: blankTerm(), 3: blankTerm() } })
const roles = ['historian', 'strategist', 'explorer', 'guardian']
const count = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
function normalizeTerm(value: any, gates: number): TermProgress {
  const scores: Record<number, number> = {}
  for (let i = 1; i <= gates; i++) if (typeof value?.scores?.[i] === 'number') scores[i] = Math.min(5, count(value.scores[i]))
  const completed: number[] = Array.isArray(value?.completed) ? [...new Set<number>(value.completed.filter((n: unknown) => Number.isInteger(n) && Number(n) >= 1 && Number(n) <= gates))].sort((a,b) => a-b) : []
  return { stars: Math.min(gates * 3, count(value?.stars)), coins: count(value?.coins), completed, scores }
}
export function normalizeCampaign(value: any): Campaign {
  return { player: typeof value?.player === 'string' ? value.player.slice(0, 100) : '', section: typeof value?.section === 'string' ? value.section.slice(0, 40) : '',
    role: roles.includes(value?.role) ? value.role as RoleId : null,
    terms: { 1: normalizeTerm(value?.terms?.[1], 10), 2: normalizeTerm(value?.terms?.[2], 9), 3: normalizeTerm(value?.terms?.[3], 9) } }
}
function mergeTerm(a: TermProgress, b: TermProgress): TermProgress {
  const scores = { ...a.scores }
  for (const [k,v] of Object.entries(b.scores)) scores[Number(k)] = Math.max(scores[Number(k)] || 0, v)
  return { stars: Math.max(a.stars,b.stars), coins: Math.max(a.coins,b.coins),
    completed: [...new Set([...a.completed,...b.completed])].sort((x,y)=>x-y), scores }
}
const config = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim(),
}
export const studentIdMode = import.meta.env.VITE_ENABLE_STUDENT_IDS === 'true'
const campaignCollection = studentIdMode ? 'campaignPlayersV4' : 'campaignPlayers'
export const configured = Boolean(/^AIza[A-Za-z0-9_-]{35}$/.test(config.apiKey) && config.projectId === 'chronos-citadel-ap8' && config.appId && config.authDomain === 'chronos-citadel-ap8.firebaseapp.com')
function app(name?: string) {
  if (!configured) throw new Error('Firebase configuration missing')
  return getApps().find(item => item.name === (name ?? '[DEFAULT]')) ?? (name ? initializeApp(config,name) : initializeApp(config))
}
async function studentAuth() {
  const auth = getAuth(app(studentIdMode ? 'chronos-student-v4' : undefined))
  await auth.authStateReady()
  return auth
}
async function readStudent(uid: string): Promise<Campaign> {
  const db = getFirestore(app(studentIdMode ? 'chronos-student-v4' : undefined))
  const snapshot = await getDoc(doc(db,campaignCollection,uid))
  if (snapshot.exists()) return normalizeCampaign(snapshot.data())
  if (studentIdMode) {
    const roster = await getDoc(doc(db,'studentRosterV4',uid))
    if (!roster.exists() || roster.data().active !== true) throw new Error('Account not approved')
    const p=roster.data();return normalizeCampaign({player:p.player,section:p.section})
  }
  // Read-only migration of this UID's old Term 1 record. Never delete old records.
  try {
    const legacy = await getDoc(doc(db,'players',uid))
    if (legacy.exists()) {
      const data = legacy.data()
      return normalizeCampaign({ player:data.player,section:data.section,role:data.role,terms:{1:data,2:blankTerm()} })
    }
  } catch { /* legacy permissions may be different */ }
  return blankCampaign()
}
export async function resumeStudent() {
  const auth = await studentAuth()
  if (!auth.currentUser) return null
  return { uid:auth.currentUser.uid, anonymous:auth.currentUser.isAnonymous, data:await readStudent(auth.currentUser.uid) }
}
export async function loginStudent(email?: string,password?: string) {
  const auth = await studentAuth()
  if (studentIdMode) {
    const id=(email||'').trim().toUpperCase()
    if (!/^(DEMO|AB|IS|MO|EZ|IA|JE)-[0-9]{3}$/.test(id) || !password) throw new Error('Invalid login')
    await setPersistence(auth,inMemoryPersistence)
    const user=(await signInWithEmailAndPassword(auth,id.toLowerCase()+'@students.chronos.invalid',password)).user
    try {
      const db=getFirestore(auth.app)
      const roster=await getDoc(doc(db,'studentRosterV4',user.uid))
      if(!roster.exists()||roster.data().active!==true||roster.data().studentId!==id) throw new Error('Account not approved')
      const data=await readStudent(user.uid)
      if(!data.player||!data.section) throw new Error('Missing profile')
      return {uid:user.uid,anonymous:false,data,mustChangePassword:roster.data().mustChangePassword!==false}
    } catch(e){await signOut(auth);throw e}
  }
  const user = email && password ? (await signInWithEmailAndPassword(auth,email.trim(),password)).user :
    auth.currentUser ?? (await signInAnonymously(auth)).user
  return { uid:user.uid, anonymous:user.isAnonymous, data:await readStudent(user.uid) }
}
export async function changeStudentPassword(current:string,next:string) {
  const auth=await studentAuth(),user=auth.currentUser
  if(!studentIdMode||!user||!user.email)throw new Error('Student login required')
  if(next.length<8||next.length>128||!next.trim()||next===current)throw new Error('Choose a different password with 8–128 characters')
  await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,current))
  const token=await user.getIdToken(true)
  const response=await fetch('/api/student-accounts',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'changeOwnPassword',newPassword:next})})
  if(!response.ok)throw new Error('Password change not confirmed. Try signing in again or contact your teacher.')
  await signOut(auth)
}
export async function logoutStudent() { await signOut(await studentAuth()) }
export async function saveCampaign(uid:string, value:Campaign):Promise<Campaign> {
  const auth = await studentAuth()
  if (auth.currentUser?.uid !== uid) throw new Error('Session changed')
  const db = getFirestore(app(studentIdMode ? 'chronos-student-v4' : undefined))
  const ref = doc(db,campaignCollection,uid)
  return runTransaction(db,async transaction => {
    const snapshot = await transaction.get(ref)
    const old = snapshot.exists() ? normalizeCampaign(snapshot.data()) : blankCampaign()
    const next:Campaign = { player:old.player || value.player, section:old.section || value.section, role:old.role || value.role,
      terms:{1:mergeTerm(old.terms[1],value.terms[1]),2:mergeTerm(old.terms[2],value.terms[2]),3:mergeTerm(old.terms[3],value.terms[3])} }
    transaction.set(ref,{...next,updatedAt:serverTimestamp()})
    return next
  })
}
export async function loginTeacher(email:string,password:string) {
  const teacherApp = app('chronos-teacher')
  const auth = getAuth(teacherApp)
  const db = getFirestore(teacherApp)
  await setPersistence(auth,inMemoryPersistence)
  const credential = await signInWithEmailAndPassword(auth,email.trim(),password)
  try {
    const approved = await getDoc(doc(db,'teachers',credential.user.uid))
    if (!approved.exists() || approved.data().active !== true) throw new Error('Not approved')
  } catch(error) { await signOut(auth); throw error }
  return {
    logout: () => signOut(auth),
    accountRequest: async (body:unknown) => { const token=await credential.user.getIdToken();const response=await fetch('/api/student-accounts',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});const result=await response.json();if(!response.ok)throw new Error(result.error||'Account operation failed');return result },
    students: async ():Promise<StudentRow[]> => {
      const snapshot = await getDocs(collection(db,campaignCollection))
      if (!studentIdMode) return snapshot.docs.map(item=>({uid:item.id,...normalizeCampaign(item.data())})).filter(item=>item.player)
      const roster=await getDocs(collection(db,'studentRosterV4'))
      const progress=new Map(snapshot.docs.map(item=>[item.id,normalizeCampaign(item.data())]))
      return roster.docs.map(item=>{const r=item.data();return {...(progress.get(item.id)||blankCampaign()),uid:item.id,player:String(r.player||''),section:String(r.section||''),studentId:String(r.studentId||''),active:r.active===true}}).filter(item=>item.player)
    }
  }
}
