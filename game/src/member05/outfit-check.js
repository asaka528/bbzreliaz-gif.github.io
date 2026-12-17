// Preview-only adapter. In the complete game use 07's save slot and router instead.
import {createInitialGameState, mountDressingRoom, findWardrobeItem} from '../member02/index.js'
import {BusinessSchool} from './index.js'
const wardrobe=document.querySelector('#wardrobe')
const lecture=document.querySelector('#lecture')
const key='hku:05:wardrobe-test:v1'
let state=createInitialGameState()
let confirmed=false
try{
 const saved=JSON.parse(sessionStorage.getItem(key))
 const slots=['clothing','accessory','essential']
 if(saved&&slots.every(k=>saved[k]===null||findWardrobeItem(k,saved[k])?.category===k)){
  state.outfit=Object.fromEntries(slots.map(k=>[k,saved[k]]))
  confirmed=true
 }
}catch{}
const adapter={
 getState:()=>structuredClone(state),
 setState(next){state=structuredClone(next)}
}
let active
function render(){
 active?.destroy()
 const inClass=confirmed&&location.hash==='#lecture'
 wardrobe.hidden=inClass
 lecture.hidden=!inClass
 window.scrollTo(0,0)
 if(!inClass){
  active=mountDressingRoom(wardrobe,{
   adapter,
   onCommitState(next){
    adapter.setState(next)
    confirmed=true
    // Persist only the three IDs, not the name, answers or grades.
    try{sessionStorage.setItem(key,JSON.stringify(state.outfit))}catch{}
    queueMicrotask(()=>{
     const btn=wardrobe.querySelector('[data-action="continue-map"]')
     if(btn)btn.textContent='Enter Business School →'
     window.scrollTo(0,0)
    })
   },
   onComplete(){if(location.hash==='#lecture')render();else location.hash='lecture'}
  })
  return
 }
 // This short test omits the library. A real host passes the state after 04.
 const snapshot=adapter.getState()
 Object.freeze(snapshot.outfit)
 active=BusinessSchool(lecture,{
  snapshot:Object.freeze(snapshot),preview:true,previewItems:false,
  complete(result){window.lastResult=result}
 })
 const edit=document.createElement('button')
 edit.type='button'
 edit.className='change-look'
 edit.textContent='Change look'
 edit.onclick=()=>{location.hash='wardrobe'}
 lecture.querySelector('.book nav').prepend(edit)
}
window.addEventListener('hashchange',render)
render()
