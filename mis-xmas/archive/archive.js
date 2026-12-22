const photos=[
['window','The studio window','Las Vegas','1950s','A row of portraits sits beneath the painted lettering of Mitzie Studio on the Plaza.'],
['award','Distinguished Print Award','Las Vegas','March 1955','The Photographers’ Association of New Mexico recognized J. M. “Mitzie” Ulibarri for his print Topper. This is the certificate, not the portrait.'],
['lab','Mitzie and Charlie Hatcher','Los Alamos','1983','The Los Alamos photographer appears alongside the course director in this reproduction. Their course took place in Santa Fe and Richland, Washington. The location of the photograph is unconfirmed.']]
const $=s=>document.querySelector(s),modal=$('dialog')
let shown=photos,album,index
function artifact(p){return '<span class="artifact '+p[0]+'"><img alt="'+p[1]+'" src="'+(p[0]==='lab'?'proceedings.png':p[0]+'.webp')+'"></span>'}
function controls(el,i,n,action){
const pad=x=>String(x).padStart(2,'0')
el.innerHTML='<span>'+pad(i+1)+' &nbsp;/&nbsp; '+pad(n)+'</span>'
for(const d of [-1,1]){
const btn=document.createElement('button')
btn.className='circle'
btn.ariaLabel=(d===1?'Next':'Previous')+' photograph'
btn.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(d===1?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg>'
btn.onclick=()=>{action((i+d+n)%n);el.querySelectorAll('button')[d===1?1:0].focus({preventScroll:true})}
el.append(btn)
}}
function show(i){
index=i
const p=album[i]
$('#display').innerHTML=artifact(p)
$('#info').innerHTML='<h3 id="title">'+p[1]+'</h3>'+p[4]+(p[0]==='lab'?'<a href="https://digital.library.unt.edu/ark:/67531/metadc1112550/m2/1/high_res_d/6249834.pdf#page=9">View original proceedings, page 9</a>':'')
controls($('#photoNav'),i,album.length,show)
$('#photoNav').hidden=album.length===1
$('#photoNav').style.display=album.length===1?'none':'flex'
if(!modal.open)modal.showModal()
}
$('#expand').onclick=()=>{album=photos;show(0)}
$('#close').onclick=()=>modal.close()
function render(filter){
shown=photos.filter(p=>!filter||p[2]===filter)
$('#grid').replaceChildren(...shown.map(([src,name,city,date],i)=>{
const el=document.createElement('button')
el.className='print'
el.innerHTML='<span class="frame">'+artifact(shown[i])+'</span><strong>'+name+'</strong><small>'+(src==='lab'?'Los Alamos staff':city)+' · '+date+'</small>'
el.onclick=()=>{album=shown;show(i)}
return el
}))
}
document.querySelectorAll('#filters button').forEach((btn,i,all)=>btn.onclick=()=>{
all.forEach(b=>b.setAttribute('aria-pressed',b===btn))
render(i?btn.textContent:null)
})
document.addEventListener('keydown',e=>{
const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
if(!d)return
if(modal.open)show((index+d+album.length)%album.length)
})
let start
modal.ontouchstart=e=>start=e.touches[0]
modal.ontouchend=e=>{
const end=e.changedTouches[0],dx=start.clientX-end.clientX
if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(start.clientY-end.clientY)*2)show((index+(dx>0?1:-1)+album.length)%album.length)
}
render()
const q=$('#question')
let step=0,score=0
$('#invitation').textContent=questions.length+' questions. Earn a badge to save or share.'
function tier(n,total){
 if(n===total)return ['Vegas Legend','#754519','#f4c968',4]
 if(n/total>=2/3)return ['Plaza Regular','#7b2e22','#e9a780',3]
 if(n/total>=1/3)return ['Town Explorer','#2d504c','#aad5c5',2]
 return ['First Visit','#34393d','#c8cdd1',1]
}
function badge(n,total){
 const [name,ink,metal,stars]=tier(n,total)
 const marks=Array.from({length:stars},(_,i)=>'<path transform="translate('+(200+(i-(stars-1)/2)*27)+' 322)" d="M0 -10 3 -3 10 -3 5 2 6 9 0 5 -6 9 -5 2 -10 -3 -3 -3Z"/>').join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
 <title>Mitzie Trivia · ${name} · ${n} of ${total}</title>
 <circle cx="200" cy="200" r="196" fill="${ink}"/>
 <g stroke="${metal}" fill="none"><circle cx="200" cy="200" r="185" stroke-width="3"/><circle cx="200" cy="200" r="177"/>
 <g stroke-width="4" stroke-linejoin="round"><path d="M136 120H173L183 104H217L227 120H264V193H136ZM144 120V110H162V120M136 139H173M227 139H264M136 177H174M226 177H264"/><circle cx="200" cy="157" r="32"/><circle cx="200" cy="157" r="22"/><path d="M187 157A13 13 0 0 1 200 144M240 130H253"/></g></g>
 <g fill="${metal}">${marks}</g>
 <g fill="#fff9e8" text-anchor="middle" font-family="Arial,sans-serif"><text x="200" y="81" font-size="17" letter-spacing="3">MITZIE TRIVIA</text><text x="200" y="247" font-family="Georgia,serif" font-size="41">${name}</text><text x="200" y="285" font-size="18" letter-spacing="2">${n} OF ${total} CORRECT</text><text x="200" y="354" font-size="12" letter-spacing="2">LAS VEGAS, NM</text></g></svg>`
}
function action(text,fn,cls=''){
 const b=document.createElement('button')
 b.textContent=text;b.className=cls;b.onclick=fn;q.append(b)
}
function ask(focus=true){
 const item=questions[step],total=questions.length
 if(!item){
  const name=tier(score,total)[0],url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(badge(score,total))
  q.innerHTML='<div class="result"><span class="label">Your badge</span><img class="prize" alt="'+name+' badge" src="'+url+'"><h3>'+score+' of '+total+' correct</h3><a href="'+url+'" download="Mitzie-Trivia-'+name.replaceAll(' ','-')+'.svg">Save badge</a><button>Play again</button></div>'
  q.querySelector('button').onclick=()=>{step=score=0;ask()}
  q.querySelector('a').focus({preventScroll:true})
  return
 }
 q.innerHTML='<span class="label">Question '+(step+1)+' of '+total+'</span><h3></h3>'
 q.querySelector('h3').textContent=item[0]
 item[1].forEach((answer,i)=>action(answer,()=>{
  const right=i===item[2]
  if(right)score++
  step++
  q.innerHTML='<span class="label">'+(right?'Correct':'Correct answer')+'</span><h3></h3><p></p>'
  q.querySelector('h3').textContent=item[1][item[2]]
  q.querySelector('p').textContent=item[3]
  action(step===total?'Reveal my badge':'Next question',()=>ask(),'next')
  q.querySelector('button').focus({preventScroll:true})
 }))
 if(focus)q.querySelector('button').focus({preventScroll:true})
}
ask(false)
const feed=$('#feed')
let lastWidth=0
function timeline(){
 const width=Math.min(500,Math.floor(feed.clientWidth))
 if(width<180||width===lastWidth)return
 lastWidth=width
 const frame=document.createElement('iframe')
 frame.title='Recent Mitzie Studio posts on Facebook'
 frame.width=width;frame.height=510;frame.loading='lazy'
 frame.src='https://www.facebook.com/plugins/page.php?'+new URLSearchParams({
  href:'https://www.facebook.com/100057415091469/',tabs:'timeline',width,height:510,small_header:true,adapt_container_width:true,hide_cover:true,show_facepile:false
 })
 feed.replaceChildren(frame)
}
timeline()
new ResizeObserver(timeline).observe(feed)
