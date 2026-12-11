import {initializeApp,getApps,cert} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {randomBytes} from 'node:crypto';
const prefixes={'8-ABRAHAM':'AB','8-ISAAC':'IS','8-MOSES':'MO','8-EZEKIEL':'EZ','8-ISAIAH':'IA','8-JEREMIAH':'JE','DEMO':'DEMO'};
const emailFor=id=>id.toLowerCase()+'@students.chronos.invalid';
const password=()=>randomBytes(18).toString('base64url');
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({error:'POST required'});
  if(process.env.ENABLE_STUDENT_ADMIN!=='true'||!process.env.FIREBASE_ADMIN_JSON)return res.status(503).json({error:'Account management not activated'});
  try{
    const service=JSON.parse(process.env.FIREBASE_ADMIN_JSON);
    if(service.project_id!=='chronos-citadel-ap8')return res.status(503).json({error:'Incorrect Firebase project'});
    const app=getApps().find(x=>x.name==='student-admin')||initializeApp({credential:cert(service)},'student-admin');
    const auth=getAuth(app),db=getFirestore(app);
    const token=String(req.headers.authorization||'').match(/^Bearer (.+)$/)?.[1];
    if(!token)return res.status(401).json({error:'Teacher login required'});
    let caller;try{caller=await auth.verifyIdToken(token,true)}catch{return res.status(401).json({error:'Teacher login expired'})}
    const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
    if(body.action==='changeOwnPassword'){
      const ref=db.doc('studentRosterV4/'+caller.uid),snap=await ref.get();
      if(!snap.exists||snap.data().active!==true||caller.firebase?.sign_in_provider!=='password'||caller.email!==emailFor(snap.data().studentId)||(await db.doc('teachers/'+caller.uid).get()).exists)return res.status(403).json({error:'Active student required'});
      if(!caller.auth_time||Math.floor(Date.now()/1000)-caller.auth_time>120)return res.status(401).json({error:'Re-enter current password'});
      const pw=body.newPassword;
      if(typeof pw!=='string'||pw.length<8||pw.length>128||!pw.trim())return res.status(400).json({error:'Use 8–128 characters'});
      await auth.updateUser(caller.uid,{password:pw});
      await ref.update({mustChangePassword:false,passwordChangedAt:FieldValue.serverTimestamp()});
      await auth.revokeRefreshTokens(caller.uid);
      return res.json({changed:true});
    }
    const teacher=await db.doc('teachers/'+caller.uid).get();
    if(!teacher.exists||teacher.data().active!==true)return res.status(403).json({error:'Approved teacher required'});
    if(body.action==='list'){
      const rows=await db.collection('studentRosterV4').limit(1000).get();
      return res.json({rows:rows.docs.map(d=>({uid:d.id,studentId:d.data().studentId,player:d.data().player,section:d.data().section,active:d.data().active===true}))});
    }
    if(body.action==='create'){
      const rows=body.rows;
      if(!Array.isArray(rows)||!rows.length||rows.length>10)return res.status(400).json({error:'Use batches of 1–10 students'});
      const seen=new Set();
      for(const r of rows){
        const prefix=Object.hasOwn(prefixes,r.section)?prefixes[r.section]:null;
        if(!prefix||typeof r.studentId!=='string'||!new RegExp('^'+prefix+'-[0-9]{3}$').test(r.studentId)||seen.has(r.studentId)||typeof r.player!=='string'||!r.player.trim()||r.player.trim().length>100)return res.status(400).json({error:'Check section, duplicate IDs or invalid student data'});
        seen.add(r.studentId);
      }
      const results=[];
      for(const r of rows){
        let user;
        try{
          const pw=password();
          user=await auth.createUser({email:emailFor(r.studentId),password:pw,displayName:r.player.trim(),disabled:true});
          await db.doc('studentRosterV4/'+user.uid).create({studentId:r.studentId,player:r.player.trim(),section:r.section==='DEMO'?'8-ABRAHAM':r.section,active:true,mustChangePassword:true,createdAt:FieldValue.serverTimestamp(),createdBy:caller.uid});
          await auth.updateUser(user.uid,{disabled:false});
          results.push({studentId:r.studentId,player:r.player.trim(),section:r.section,password:pw,status:'created'});
        }catch(e){
          if(user){try{await db.doc('studentRosterV4/'+user.uid).delete()}catch{}try{await auth.deleteUser(user.uid)}catch{}}
          results.push({studentId:r.studentId,status:e.code==='auth/email-already-exists'?'exists':'failed'});
        }
      }
      return res.json({results});
    }
    if(['reset','deactivate','activate'].includes(body.action)){
      if(typeof body.uid!=='string'||!body.uid||body.uid.includes('/'))return res.status(400).json({error:'Invalid UID'});
      const ref=db.doc('studentRosterV4/'+body.uid),snap=await ref.get();
      if(!snap.exists)return res.status(404).json({error:'Student not found'});
      const r=snap.data(),user=await auth.getUser(body.uid);
      if(user.email!==emailFor(r.studentId)||(await db.doc('teachers/'+body.uid).get()).exists)return res.status(403).json({error:'Not a managed student'});
      if(body.action==='reset'){
        const pw=password();await ref.update({mustChangePassword:true});await auth.updateUser(body.uid,{password:pw});await auth.revokeRefreshTokens(body.uid);
        return res.json({studentId:r.studentId,player:r.player,section:r.section,password:pw});
      }
      const active=body.action==='activate';
      if(active){await auth.updateUser(body.uid,{disabled:false});await ref.update({active:true})}
      else{await ref.update({active:false});await auth.updateUser(body.uid,{disabled:true});await auth.revokeRefreshTokens(body.uid)}
      return res.json({active});
    }
    return res.status(400).json({error:'Unknown action'});
  }catch{return res.status(500).json({error:'Account operation failed. Check configuration or retry individual failed accounts.'})}
}
