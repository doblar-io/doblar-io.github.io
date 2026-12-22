// Christmas morning in Las Vegas, New Mexico. The offset fixes one instant worldwide.
const opening = Date.parse('2026-12-25T00:00:00-07:00')
const destination = 'archive/index.html'
const clock = document.getElementById('clock')
const shapes = [
'M24 20C8 20 8 64 24 64S40 20 24 20Z',
'M15 30L25 20V64M16 64H34',
'M12 31C12 16 36 16 36 31C36 41 13 53 12 64H36',
'M12 21H35L20 40C41 34 42 64 24 64Q14 64 12 56',
'M31 64V20L10 50H38',
'M35 21H15L13 41C29 29 43 48 33 60Q22 69 12 57',
'M32 20C21 21 11 40 12 52C12 68 36 68 36 51C36 35 15 36 12 49',
'M11 21H36L17 64',
'M24 40C8 40 9 20 24 20S40 40 24 40C7 40 7 64 24 64S41 40 24 40Z',
'M16 64C27 63 37 44 36 32C36 16 12 16 12 33C12 49 33 48 36 35'
]
function tube(i){
 const id='t'+i
 return `<svg viewBox="0 0 48 88" aria-hidden="true">
 <defs>
 <linearGradient id="${id}g"><stop stop-color="#555248"/><stop offset=".08" stop-color="#211f1c"/><stop offset=".26" stop-color="#342821"/><stop offset=".63" stop-color="#120f0e"/><stop offset=".88" stop-color="#302923"/><stop offset="1" stop-color="#595549"/></linearGradient>
 <linearGradient id="${id}b" x2="0" y2="1"><stop stop-color="#99846c"/><stop offset=".25" stop-color="#413932"/><stop offset=".7" stop-color="#171714"/><stop offset="1" stop-color="#564a3a"/></linearGradient>
 <pattern id="${id}m" width="6" height="10.4" patternUnits="userSpaceOnUse"><path d="M0 0H3L6 1.73V5.2L3 6.93H0M0 1.73L3 0M0 5.2L3 6.93V10.4" stroke="#c0ac8a" stroke-width=".46" fill="none"/></pattern>
 </defs>
 <rect x="21.5" y="1" rx="2" width="5" height="6" fill="#534e45"/>
 <path d="M4 75V23Q4 5 24 5T44 23V75Z" fill="url(#${id}g)" stroke="#837762" stroke-width=".9"/>
 <path d="M11 18H37V71H11Z" fill="#140f0d"/><path d="M10 18V73M38 18V73" stroke="#89715b" stroke-width="1.4"/>
 <g class="filament"><path class="wire" d="${shapes.join(' ')}"/><path class="lit"/><path class="core"/></g>
 <rect x="10" y="17" width="28" height="54" fill="url(#${id}m)" opacity=".46"/>
 <path d="M7 59V23Q7 10 20 8" fill="none" stroke="#fff6db" stroke-width="2.1" stroke-linecap="round" opacity=".32"/>
 <path d="M32 9Q41 13 41 25V59" fill="none" stroke="#ffeccc" opacity=".3"/>
 <path d="M12 71H36M13 16H35" stroke="#94816a"/>
 <rect x="2" y="74" width="44" height="11" rx="2" fill="url(#${id}b)"/>
 <path d="M5 78H43M5 81H43" stroke="#0a0908" stroke-width=".9"/>
 </svg>`
}
clock.innerHTML=['Days','Hours','Min','Sec'].map((label,i)=>'<div class="pair">'+tube(2*i)+tube(2*i+1)+'<span class="unit">'+label+'</span></div>').join('')
const lamps=Array.from(clock.querySelectorAll('svg'))
let timer,previous='',leaving=false
function tick(){
 clearTimeout(timer)
 const left=opening-Date.now()
 if(left<=0){
  if(!leaving){
   leaving=true
   window.location.replace(destination)
  }
  return
 }
 const sec=Math.ceil(left/1000)
 const fields=[Math.floor(sec/86400),Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60]
 clock.setAttribute('aria-label',fields.map((n,i)=>n+' '+['days','hours','minutes','seconds'][i]).join(', ')+' until opening')
 const digits=fields.map(n=>String(Math.min(99,n)).padStart(2,'0')).join('')
 lamps.forEach((lamp,i)=>{
  if(previous[i]!==digits[i])lamp.querySelectorAll('.lit,.core').forEach(p=>p.setAttribute('d',shapes[digits[i]]))
 })
 previous=digits
 timer=setTimeout(tick,(left-1)%1000+1)
}
document.addEventListener('visibilitychange',tick)
window.addEventListener('pageshow',()=>{leaving=false;tick()})
tick()
