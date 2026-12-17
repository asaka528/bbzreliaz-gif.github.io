import {assess,guard,offlineCode} from '../../assets/levels/grading.js'
import {createCharacterView} from '../member02/character.js'
import {questions,custom} from '../../assets/levels/business.js'
const art=new URL('../../assets/images/',import.meta.url).href
const tips={screen:'Today’s topic is Marketing • Customer value, buying motives & new ventures.',textbook:'Reading tip • Start with a customer need. Value can be emotional, too.',classmate:'“Did you actually do the reading?”'}
export const hotspots=Object.fromEntries([...Object.keys(tips),'professor'].map(k=>['bschool_'+k,tips[k]||'Survive the Professor']))
export function BusinessSchool(container,{snapshot={},complete,mapChapterSelected,preview=false,previewItems=false,externalTurn=false,api='/api/professor'}){
 const root=document.createElement('section')
 root.className='bs05'
 container.replaceChildren(root)
 const q=s=>root.querySelector(s)
 let index,record,delta,submitted,controller,paused=false,dead=false,sound=true,audio,clock
 // Build exactly the three poses used here with the shared Member 02 renderer.
 // Keep a complete pose on screen until its replacement has decoded every layer.
 const outfit={...snapshot.outfit}
 outfit.clothing=({casual_shirt:'shirt',business_suit:'suit'})[outfit.clothing]||outfit.clothing
 outfit.essential=outfit.essential==='marketing_textbook'?'textbook':outfit.essential
 outfit.accessory=({round_glasses:'glasses',baseball_cap:'cap'})[outfit.accessory]||outfit.accessory
 // Only the backpack stays on the paper doll. The other items belong to the desk.
 const wornOutfit=()=>({...outfit,essential:outfit.essential==='backpack'?'backpack':null})
 const poses=new Map()
 let revision=0
 for(const expression of ['proud','happy','confused']){
  const view=createCharacterView(document.createElement('div'),{
   assetBasePath:art.replace(/\/$/,''),expression,outfit:wornOutfit(),tilt:expression==='proud'?'idle':'left'
  })
  const layers=[...view.element.querySelectorAll('img[src]')]
  const ready=Promise.all(layers.map(img=>img.decode().catch(()=>{})))
  poses.set(expression,{view,ready})
 }
 function showPose(expression){
  const mount=q('.dragon')
  const {view,ready}=poses.get(expression)
  const ticket=++revision
  if(mount.firstChild===view.element&&!mount.style.visibility)return
  if(!mount.firstChild){
   mount.append(view.element)
   mount.style.visibility='hidden'
  }
  ready.then(()=>{
   if(dead||revision!==ticket)return
   mount.replaceChildren(view.element)
   mount.style.removeProperty('visibility')
  })
 }
 function ping(f=540){
  if(!sound||!window.AudioContext)return
  audio??=new AudioContext()
  const a=audio.createOscillator(),b=audio.createGain()
  a.frequency.value=f;b.gain.value=.07;b.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.28)
  a.connect(b).connect(audio.destination);a.start();a.stop(audio.currentTime+.3)
 }
 const imageFile=id=>({book:'prologue-atlas.png',foliage:'ch01_campus_greenery.png',textbook:'prop_textbook.png',coffee:'prop_coffee.png',laptop:'prop_laptop.png'})[id]||'bs-'+id+(/^(li-|student)/.test(id)?'.webp':'.svg')
 const mediaFor=id=>art+imageFile(id)
 let turning=false, raf
 function part(id,x,t,w,hot='',extra='',group=''){
  const tag=hot?'button':'div'
  const label=hot==='professor'?'Professor Li Xi':hot
  return '<'+tag+' class="cut '+id+(group?' '+group:'')+'" style="left:'+x+'%;--bs-y:'+t+'cqw;top:var(--bs-y);width:'+w+'%" '+(hot?'data-id="bschool_'+hot+'" aria-label="'+label+'"':'')+'><span class="bs-paper"><img draggable="false" src="'+mediaFor(id)+'" alt="">'+extra+'</span></'+tag+'>'
 }
 function deskProps(book){
  const scene=q('.frame')
  scene.dataset.essential=outfit.essential||'none'
  q('.coffee,.laptop')?.remove()
  // The existing hint book also represents a selected Marketing textbook.
  // Anchor the visible base of each 512px PNG to the desk, not the image bounds.
  let prop=''
  if(outfit.essential==='coffee'){
   prop=book?part('coffee',22.9,35.5,5.9):part('coffee',62.4,31.8,8.25)
  }else if(outfit.essential==='laptop'){
   prop=book?part('laptop',21.85,33.36,9.1):part('laptop',60.8,29.03,12.4)
  }
  if(prop){
   q('.textbook').insertAdjacentHTML('beforebegin',prop)
   q('.coffee img,.laptop img').alt=outfit.essential==='coffee'?'Coffee on desk':'Laptop on desk'
  }
 }
 function previewPicker(book){
  const picker=document.createElement('select')
  picker.className='bs-essential'
  picker.setAttribute('aria-label','Preview carried item')
  for(const [value,label] of [['coffee','Coffee'],['laptop','Laptop'],['textbook','Textbook'],['backpack','Backpack'],['','No item']]){
   picker.add(new Option(label,value))
  }
  picker.value=outfit.essential||''
  picker.onchange=()=>{
   outfit.essential=picker.value||null
   for(const {view} of poses.values())view.update({outfit:wornOutfit()})
   deskProps(book)
   ping(460)
  }
  q('nav').prepend(picker)
 }
 // Shared 03 spread. Both faces of the moving sheet use the same print as
 // the spread, cropped to the top sheet only. The binding and ribbon stay put.
 function spread(){
  const atlas=mediaFor('book')
  return `<div class="bs-atlas" aria-hidden="true">
   <img class="bound" draggable="false" alt="" src="${atlas}">
  </div>
   <div class="leaf" aria-hidden="true">
    <svg viewBox="0 0 475 316.667" preserveAspectRatio="none" width="100%" height="100%">
     <defs>
      <path id="bs05-sheet" d="M0 17 C18 5 62 8 128 7 L400 7 Q411 7 413 14 L455 207 Q459 220 447 221 L105 221 Q24 220 0 241 Z"/>
      <clipPath id="bs05-trim"><use href="#bs05-sheet"/></clipPath>
      <linearGradient id="bs05-light">
       <stop stop-color="#543017" stop-opacity=".52"/>
       <stop offset=".15" stop-color="#582b14" stop-opacity=".16"/>
       <stop offset=".64" stop-color="#fff6d9" stop-opacity=".38"/>
       <stop offset=".94" stop-color="#fff3be" stop-opacity=".06"/>
       <stop offset="1" stop-color="#814326" stop-opacity=".24"/>
      </linearGradient>
     </defs>
     <use href="#bs05-sheet" y="2.4" fill="#be8c50"/>
     <g clip-path="url(#bs05-trim)">
      <image href="${atlas}" x="-475" width="950" height="316.667"/>
      <image class="verso" href="${atlas}" transform="scale(-1 1)" x="-475" width="950" height="316.667"/>
      <use href="#bs05-sheet" fill="url(#bs05-light)" opacity="var(--pitch)"/>
     </g>
     <use href="#bs05-sheet" fill="none" stroke="#fff0c4" stroke-width="1.5"/>
    </svg>
   </div>`
 }
 function stage(book=false){
  const screen='<strong>Marketing</strong>'
  root.innerHTML='<div class="frame '+(book?'book':'room')+'"><div class="set">'+
   (book?spread()+
    part('sun',20.7,12,7.8)+part('cloud',58.6,13.9,12)+part('hall',18,14.3,64,'','','west')+part('hall',18,14.3,64,'','','east')+
    part('foliage',7.6,23.8,16.8)+part('foliage',76.5,24,16.8)+
    part('student0',19.1,24.7,7.7,'classmate')+part('student1',37,25.3,7.1)+part('desk',16,33.9,31,'','','back-row')+
    part('screen',52.75,26,16.8,'screen',screen):
    part('interior',-2,8.8,104)+part('screen',6,14.4,30,'',screen)+
    part('student0',57,20.1,9.4)+part('student1',86,20.1,9.4)+part('desk',55,31,43))+
   '<div class="dragon"></div>'+part('desk',book?21:60,book?39.6:37.5,book?26:36)+
   part('textbook',book?37.4:81,book?34.2:30.3,book?8:11,book?'textbook':'')+
   part('li-neutral',book?70:36.5,book?24.3:10.4,book?12:19.5,book?'professor':'')+
   part('lectern',book?68.2:35,book?36.9:31.3,book?15.8:23)+'</div>'+
   '<header><small>CHAPTER 03 / 04　 ✦　 THE LECTURE</small><h1>'+(book?'I Definitely Did the Reading':'Survive the Professor')+'</h1><div class="place">HKU Business School</div></header><nav><button class="audio"></button><button class="help" aria-label="How to play">?</button></nav><aside hidden></aside><footer aria-live="polite"></footer></div>'
  const update=()=>{q('.audio').innerHTML=(sound?'♫　Sound on':'♫　Sound off')}
  update();q('.audio').onclick=()=>{sound=!sound;update();ping()}
  q('.help').onclick=()=>tip(book?'Explore the glowing objects. Tap Professor Li Xi to start. This classroom scene and all dialogue are fictional.':'Pick A–C or write your own with D. Suspicion is checked at graduation. All professor dialogue is fictional.')
  deskProps(book)
  if(preview&&previewItems)previewPicker(book)
  showPose('proud')
 }
 // Member 03's two-bank projection, driven by the host's linear page time.
 // Progress 1 is the lecture spread. On departure its right bank travels.
 const clamp=t=>Math.min(1,Math.max(0,t))
 const ease=t=>(1-Math.cos(Math.PI*clamp(t)))/2
 function setPageProgress(value,reverse=false){
  const set=q('.book .set')
  if(!set||dead)return
  const p=clamp(value),phase=1-p,side=reverse?1:-1
  const angle=Math.PI*ease(phase),c=Math.cos(angle),s=side*Math.sin(angle)
  const elevation=.66,moving=p>0&&p<1
  const paper=q('.leaf')
  set.classList.toggle('moving',moving)
  set.inert=p<1
  q('footer').inert=p<1
  const handoff=Boolean(set.querySelector('.arrival'))
  const ink=ease(((handoff?phase:p)-.43)/.4)
  for(const el of root.querySelectorAll('header,footer,nav'))el.style.opacity=ink
  // The two printed halves meet exactly edge-on, so only the visible face is needed.
  const front=side*c>=0
  set.classList.toggle('back-face',!front)
  paper.style.transform='matrix('+(c*side)+','+(-elevation*s*side)+',0,1,0,0)'
  paper.style.setProperty('--pitch',Math.abs(s))
  const width=set.clientWidth
  const pieces=[...set.querySelectorAll(':scope > .cut,:scope > .dragon,:scope > .arrival')]
  const geometry=pieces.map(piece=>{
   // Standee feet share a hinge with the desk holding their props.
   const pivot=piece.matches('.west') ? .25 : piece.matches('.east') ? .75 : .5
   const center=piece.offsetLeft+piece.offsetWidth*pivot
   return {piece,x:center-width/2}
  })
  for(const {piece,x} of geometry){
   // The incoming Chapter 04 pieces are attached to the other page face.
   const incoming=piece.classList.contains('arrival')
   const bank=incoming?-side:side
   const dist=bank*x/width
   const step=incoming?p:phase
   const cos=incoming?-c:c,sin=incoming?-s:s
   if(!moving){
    piece.style.removeProperty('transform')
    piece.style.removeProperty('z-index')
    piece.style.removeProperty('opacity')
    piece.classList.toggle('bs-flat',step===1)
    continue
   }
   piece.classList.remove('bs-flat')
   let matrix,opacity
   if(dist>0){
    const tuck=1-ease((step-.48)/.16)
    matrix=[cos,-elevation*sin,sin*tuck,cos*tuck,x*(cos-1),-x*elevation*sin]
    opacity=1-ease((step-.55)/.075)
   }else{
    const crease=ease((step-.37+dist*.43)/.21)
    matrix=[1-crease,0,bank*crease*.48,1,0,0]
    opacity=1-ease((crease-.82)/.18)
   }
   piece.style.zIndex=dist>0?'3':'1'
   piece.style.transform='matrix('+matrix.join(',')+')'
   piece.style.opacity=opacity
  }
 }
 async function turn(open,reverse=false,after=()=>{}){
  if(turning||dead)return
  turning=true;pause()
  const set=q('.set')
  q('aside').hidden=true
  setPageProgress(open?0:1,reverse)
  await Promise.all([...set.querySelectorAll('img[src]')].map(i=>i.decode().catch(()=>{})))
  let elapsed=0,prior
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:2150
  function step(t){
   if(dead)return
   if(!paused&&!document.hidden&&prior!==undefined)elapsed+=Math.min(90,t-prior)
   prior=t
   const u=duration?Math.min(1,elapsed/duration):1
   setPageProgress(open?u:1-u,reverse)
   if(u<1){raf=requestAnimationFrame(step);return}
   turning=false;pause();after()
  }
  raf=requestAnimationFrame(step)
 }
 function tip(s){const a=q('aside');a.textContent=s+'　 ×';a.hidden=false;a.onclick=()=>a.hidden=true;clearTimeout(clock);clock=setTimeout(()=>a.hidden=true,4200)}
 function intro(done=false,arrival=true){
  stage(true)
  q('footer').innerHTML='<div>'+(done?'Lecture notes collected. Graduation Hall is now unlocked.':'After an extremely productive library session, the dragon was convinced it knew everything about Marketing.')+'</div><button class="go">'+(done?'Turn to graduation →':'Tap the professor to begin →')+'</button>'
  const proceed=()=>{if(turning||q('footer .go').disabled)return;if(done)graduation();else start()}
  root.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>{
   if(turning)return
   if(el.dataset.id==='bschool_professor')return proceed()
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)el.querySelector('.bs-paper').animate([{translate:'0 0'},{translate:'0 -0.45cqw',offset:.35},{translate:'0 0'}],{duration:300,easing:'ease-out'})
   tip(hotspots[el.dataset.id])
  })
  q('.go').onclick=proceed
  if(done){
   const go=q('footer .go')
   go.disabled=true
   setTimeout(()=>go.disabled=false,350)
  }else{
   q('footer').insertAdjacentHTML('beforeend','<section class="shortcuts"><small>EXPLORE THE CLASSROOM</small><button>Screen</button><button>Textbook</button><button>Classmate</button></section>')
   for(const btn of root.querySelectorAll('.shortcuts button')){
    btn.onclick=()=>q('[data-id=bschool_'+btn.textContent.toLowerCase()+']').click()
   }
  }
  if(arrival&&!externalTurn)turn(true)
 }
 // Demo-only arrival. In the full game 07 opens 06 via the shared book.
 function graduation(){
  if(mapChapterSelected){
   if(root.dataset.requested)return
   root.dataset.requested='4'
   mapChapterSelected(4)
   return
  }
  q('.bs-essential')?.remove()
  q('.frame').classList.add('next-chapter')
  q('header').innerHTML='<small>CHAPTER 04 / 04　 ✦　 GRADUATION PREVIEW</small><h1>Graduated Somehow</h1><div class="place">Graduation Hall</div>'
  const set=q('.set')
  set.insertAdjacentHTML('beforeend',
   part('sun',21,13.5,9,'','','arrival')+
   part('hall',11,21,36,'','','arrival')+
   part('foliage',6,25,15,'','','arrival')+
   part('foliage',78,22,16,'','','arrival')+
   '<div class="arrival graduate"></div>'+
   '<div class="arrival ceremony"><div class="invitation"><small>THE UNIVERSITY OF HONG KONG</small><h2>Graduation Hall</h2><div class="invitation-rule">✦</div><em>Class of Today</em></div></div>')
  createCharacterView(q('.graduate'),{assetBasePath:art.replace(/\/$/,''),expression:'happy',outfit:{clothing:'grad_gown',accessory:'mortarboard'}})
  q('footer').innerHTML='<div>One day. Two academic challenges. Questionable qualifications. And somehow, a graduation.</div><button class="go">Replay lecture ↻</button>'
  q('.go').onclick=()=>intro()
  q('.help').onclick=()=>tip('This preview ends at Graduation Hall. The full game continues with the graduation ceremony.')
  turn(false,true,()=>{
   // Retire the classroom, including its invisible buttons, when the leaf lands.
   for(const el of set.querySelectorAll(':scope > .cut:not(.arrival),:scope > .dragon'))el.remove()
   q('footer').inert=false
  })
 }
 function start(){
  index=0;submitted=false;record={answers:[],grades:[],categories:[],feedback:[],completed:false};delta={}
  stage();ask()
 }
 function panel(html){
  q('footer').innerHTML=html
  q('footer').scrollTop=0
  q('aside').hidden=true
 }
 function ask(){
  const [title,opts]=questions[index]
  q('.li-neutral img').src=mediaFor('li-neutral')
  showPose('proud')
  panel('<small>QUESTION 0'+(index+1)+' / 03</small><h2>'+title+'</h2><div class="choices">'+[...opts.map(v=>v[0]),index===2?'Pitch your own business idea.':'Write your own answer.'].map((s,j)=>'<button><b>'+'ABCD'[j]+'</b>'+s+'</button>').join('')+'</div>')
  root.querySelectorAll('.choices button').forEach((el,j)=>el.onclick=()=>j===3?write():answer(opts[j][0],opts[j]))
 }
 const canRequest=Boolean(api)&&location.protocol!=='file:'
 const modes={'local-qwen':'Local Qwen',hf:'Qwen · HF',dashscope:'Qwen · DashScope',reference:'Answer key',offline:'Offline rules'}
 function write(){
  q('.choices').outerHTML=`<form novalidate>
   <textarea required maxlength="500" aria-label="Your answer" aria-describedby="bs-note" placeholder="Write in English or Chinese…"></textarea>
   <button type="button">Back</button><button type="submit" class="go">Submit →</button>
   <div id="bs-note" role="status"></div></form>`
  const form=q('form'),field=q('textarea'),note=q('#bs-note')
  let info=canRequest?'Answers may be sent to Qwen for scoring. Leave out personal details.':'Offline scoring · Answers stay on this device.'
  note.textContent=info
  if(canRequest&&api==='/api/professor'){
   fetch(api,{signal:AbortSignal.timeout(2500)}).then(res=>res.json()).then(({source})=>{
    if(!form.isConnected)return
    if(source==='local-qwen')info='Local Qwen · This game server scores your answer without a cloud API.'
    if(source==='offline')info='Offline scoring · No AI model is configured.'
    if(!field.hasAttribute('aria-invalid'))note.textContent=info
   }).catch(()=>{})
  }
  q('form button').onclick=ask
  field.oninput=()=>{field.removeAttribute('aria-invalid');note.textContent=info}
  field.onkeydown=e=>{
   if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();form.requestSubmit()}
  }
  const submit=e=>{
   e.preventDefault()
   const s=field.value.trim()
   if(!s||s.length>500){
    note.textContent='Enter an answer of 1–500 characters before submitting.'
    field.setAttribute('aria-invalid','true');field.focus();return
   }
   answer(s)
  }
  form.onsubmit=submit
  // Also handle the button directly in preview frames with restricted form navigation.
  q('form .go').onclick=submit
  field.focus()
 }
 async function gradeText(s){
  // A verbatim answer has one score in all modes, even if the server is down.
  const match=guard(index,s)
  if(match)return assess(index,match,'reference')
  if(!canRequest)return assess(index,offlineCode(index,s))
  const job=new AbortController()
  controller=job
  panel('<small>QUESTION 0'+(index+1)+' / 03</small><h2 role="status">Reading your answer…</h2><div class="row"><span class="waiting"></span><button type="button" class="skip-ai">Use offline scoring</button></div>')
  q('.skip-ai').onclick=()=>job.abort()
  const timer=setTimeout(()=>job.abort(),12500)
  try{
   const response=await fetch(api,{method:'POST',signal:job.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({questionId:index+1,answer:s})})
   if(!response.ok)throw Error('Unavailable')
   const data=await response.json()
   if(data.source==='reference'||!Object.hasOwn(modes,data.source)||typeof data.code!=='string'||typeof data.feedback!=='string'||data.feedback.length>200)throw Error('Invalid assessment')
   // Only known profiles can affect stats, never raw numbers from the network.
   return assess(index,data.code,data.source,data.feedback)
  }catch{
   return assess(index,offlineCode(index,s))
  }finally{clearTimeout(timer);controller=null}
 }
 async function answer(s,opt){
  if(controller||submitted||paused||dead||!q('.choices,form'))return
  let cat,change,feedback,mood,source,matched
  if(opt){
   [,cat,change,feedback]=opt
   mood=custom[cat][1]
   source='fixed'
  }else{
   const result=await gradeText(s)
   if(dead)return
   if(result.source==='reference'&&result.code!=='F')matched=result.code
   ;({category:cat,points:change,feedback,expression:mood,source}=result)
  }
  record.answers.push(s);record.categories.push(cat);record.feedback.push(feedback)
  const choice=opt?'ABC'[questions[index][1].indexOf(opt)]:'D'
  record.grades.push({source,choice,...(matched?{matched}:{}),change:{...change}})
  for(const [k,v] of Object.entries(change))delta[k]=(delta[k]||0)+v
  q('.li-neutral img').src=mediaFor('li-'+mood)
  showPose(mood==='pleased'?'happy':'confused')
  panel('<small>PROFESSOR LI XI　 /　 '+cat.toUpperCase()+(opt?'　 ·　 '+choice:matched?'　 ·　 D = '+matched:'　 ·　 '+modes[source])+'</small><h2></h2><div class="row"><span class="marks"></span><button class="go">'+(index===2?'View results':'Next question')+' →</button></div>')
  q('h2').textContent=feedback
  for(const [key,v] of Object.entries(change)){
   const mark=document.createElement('b')
   mark.dataset.stat=key
   mark.textContent=key+' '+(v>0?'+':'')+v
   q('.marks').append(mark)
  }
  const next=q('.go')
  next.disabled=true
  setTimeout(()=>next.disabled=false,350)
  next.onclick=()=>{next.disabled=true;next.onclick=null;++index===3?finish():ask()}
 }
 function finish(){
  if(submitted||dead)return
  submitted=true
  record.completed=true
  const result={chapter:3,outcome:'success',statsDelta:{...delta},inventoryAdd:['business_school_lecture_notes'],stampsAdd:['business_lecture_survived'],moduleData:{businessSchool:record}}
  ping(880)
  showPose('happy')
  q('.li-neutral img').src=mediaFor('li-pleased')
  q('.frame').classList.add('settled')
  const stats=['academic','social','delulu','suspicion']
  const cells=(points,total=false)=>stats.map(k=>{
   const v=points[k]
   return '<td data-stat="'+k+'">'+(v==null?(total?'0':'–'):v>0?'+'+v:v)+'</td>'
  }).join('')
  const rows=record.grades.map(({choice,change,matched},i)=>
   '<tr><th scope="row">Q'+(i+1)+' <span>'+choice+(matched?' = '+matched:'')+'</span></th>'+cells(change)+'</tr>').join('')
  panel(`<section class="result-paper">
    <div class="result-head">
     <div><small>CHAPTER 03　 /　 HKU BUSINESS SCHOOL</small><h2 tabindex="-1">Lecture Survived!</h2></div>
     <div class="paper-stamp" aria-label="Lecture stamp earned"><span>HKU</span><strong>PASSED</strong><span>BUSINESS</span></div>
    </div>
    <table aria-label="Score changes for this lecture">
     <thead><tr><th scope="col">Answer</th>${stats.map(k=>'<th scope="col">'+k+'</th>').join('')}</tr></thead>
     <tbody>${rows}</tbody>
     <tfoot><tr><th scope="row">Total</th>${cells(delta,true)}</tr></tfoot>
    </table>
    <div class="result-rewards"><div><small>COLLECTED</small><strong>Business School Lecture Notes</strong><em>Lecture stamp earned</em></div>
    <button class="go" disabled>Return to book →</button></div>
   </section>`)
  const back=q('.go')
  q('.result-head h2').focus({preventScroll:true})
  setTimeout(()=>back.disabled=false,350)
  // A host may immediately unmount on complete(). Wait for explicit dismissal.
  back.onclick=()=>{
   if(back.disabled||dead)return
   back.disabled=true
   back.onclick=null
   complete(result)
   if(dead||!root.isConnected)return
   if(preview)intro(true,false)
   else destroy()
  }
 }
 function pause(){root.inert=paused||document.hidden||turning;root.classList.toggle('paused',paused||document.hidden)}
 function destroy(){dead=true;cancelAnimationFrame(raf);clearTimeout(clock);controller?.abort();document.removeEventListener('visibilitychange',pause);audio?.close();poses.clear();root.remove()}
 document.addEventListener('visibilitychange',pause)
 root.addEventListener('click',e=>{if(e.target.closest('button'))ping()},true)
 for(const mood of ['confused','pleased','surprised']){
  const sprite=new Image()
  sprite.src=mediaFor('li-'+mood)
 }
 if(snapshot.businessSchool?.completed){
  stage();panel('<h2>Lecture Survived!</h2><div class="review"></div>')
  snapshot.businessSchool.feedback.forEach((f,i)=>{let p=document.createElement('p');p.textContent=snapshot.businessSchool.answers[i]+' — '+f;q('.review').append(p)})
 }else if(preview)intro();else start()
 pause()
 return {setPageProgress,setPaused(value){paused=value;pause()},destroy}
}
