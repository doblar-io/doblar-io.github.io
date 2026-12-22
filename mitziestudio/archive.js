const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const flipIcon=icon('M3 8Q12 0 21 8V3M21 8H16M21 16Q12 24 3 16V21M3 16H8'),expandIcon=icon('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15')
const file=(n,big=false)=>((big||n===24)?'photos/':'thumbs/')+photos[n].id+((big||n===24)?'.jpg':'.webp')
const ids=[28,34,30,35,33,24,32,29,36,26,31,25,27,21,11,16,14,22,2,17,10,13,23,1,4,18,19,20,8,7,15,9,3,12,5,6]
const filters={'All':()=>true,'Las Vegas':p=>p.location==='Las Vegas','Los Alamos':p=>p.location==='Los Alamos','Winter':p=>p.winter,'Family':p=>p.family,'Montezuma':p=>p.location==='Montezuma'}
const meta=p=>[p.location,p.year].filter(Boolean).join(' · ')
const short=(s,k=160)=>s.length<=k?s:s.slice(0,k).replace(/\s+\S*$/,'')+'…'
const reader=$('#reader'),viewer=$('#viewer')
function card(n,group,lead=false){
 const p=photos[n],el=document.createElement('div')
 el.className='print'
 el.innerHTML='<button class="flip" aria-pressed="false"><span class="face front"><img '+(lead?'fetchpriority="high"':'loading="lazy"')+' width="'+p.w+'" height="'+p.h+'" src="'+file(n)+'" alt="'+p.title+'"><span class="title">'+(lead?(n===23?'The Boulevard · Las Vegas, N.M.':p.title):p.title)+'</span>'+(!lead&&meta(p)?'<small>'+meta(p)+'</small>':'')+'</span><span class="face back" aria-hidden="true"><span class="stamp">Mitzie Studio</span><span class="snippet"></span><small>'+(p.by||meta(p)||'Ulibarri family archive')+'</small></span></button><div class="actions"><button class="turn">'+flipIcon+'<span>Turn over</span></button>'+(!lead&&p.caption?'<button class="story">Read story</button>':'')+'<button class="zoom">'+expandIcon+'Enlarge</button></div>'
 const f=el.querySelector('.flip'),turn=el.querySelector('.turn')
 el.querySelector('.snippet').textContent=n===23?'“This little town boy returned home.”':n===24?p.caption.split('\n')[0]:short(p.caption||'The family caption for this print hasn’t been added yet.',130)
 f.setAttribute('aria-label',p.title+' · Turn over')
 f.onclick=turn.onclick=()=>{
  const on=f.getAttribute('aria-pressed')==='false'
  f.setAttribute('aria-pressed',on)
  f.querySelector('.front').setAttribute('aria-hidden',on)
  f.querySelector('.back').setAttribute('aria-hidden',!on)
  f.setAttribute('aria-label',on?f.querySelector('.back').innerText+' · Show photo':p.title+' · Turn over')
  turn.querySelector('span').textContent=on?'Show photo':'Turn over'
  if(on)f.style.minHeight='275px';else f.style.minHeight=''
 }
 if(el.querySelector('.story'))el.querySelector('.story').onclick=()=>read(n)
 el.querySelector('.zoom').onclick=()=>openViewer(n,group)
 return el
}
function read(n){
 const p=photos[n]
 $('#paper').innerHTML='<h2>'+p.title+'</h2><img alt="'+p.title+'" src="'+file(n,true)+'"><div class="credit">'+[meta(p),p.by].filter(Boolean).join(' · ')+'</div><button class="textlink">Enlarge photograph</button><p></p>'
 $('#paper p').textContent=p.caption||'Caption pending.'
 $('#paper button').onclick=()=>openViewer(n,[n])
 reader.showModal();reader.scrollTop=0
}
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#documents').onclick=()=>{
 $('#paper').innerHTML='<h2>Studio memorabilia</h2><img src="photos/24.jpg" alt="Mitzie Studio on the Plaza"><p>The studio window on the Plaza, 1950s.</p><div class="doc award"><img src="award.webp" alt="Distinguished Print Award for Topper"></div><p>Distinguished Print Award for <i>Topper</i>, 1955. Certificate from a family screenshot.</p><img src="proceedings.png" alt="1983 course proceedings"><p>Mitzie and Charlie Hatcher appear together at the bottom of this page from the 1983 course proceedings.</p>'
 reader.showModal();reader.scrollTop=0
}
// Posts are ordered independently from the permanent collection. One post may reference several prints.
$('.darkroom-print').onclick=$('#enlarger').onclick=()=>read(28)
const selected=[[23],[28],[24],[34],[30],[35],[33],[22],[11],[2],[16],[1],[21,17],[36],[32],[31],[29],[26],[25]]
let posts=selected,postIndex=0,slide=0,preview=false
function feature(i,s=0){
 postIndex=(i+posts.length)%posts.length
 const group=posts[postIndex],n=group[s],p=photos[n];slide=s
 $('#lead').replaceChildren(card(n,group,true))
 $('#eyebrow').textContent=preview&&!postIndex?'Reposted · Preview':'Featured post'
 $('#copy').innerHTML='<h1>'+p.title+'</h1><div class="credit">'+[meta(p),p.by?'Photo by '+p.by:'Ulibarri family archive'].filter(Boolean).join(' · ')+'</div><p></p>'
 $('#copy p').textContent=n===23?p.caption.split('\n')[0]:short(p.caption,235)
 if(group.length>1){
  const strip=document.createElement('div');strip.className='strip'
  group.forEach((id,j)=>{const b=document.createElement('button');b.innerHTML='<img alt="'+photos[id].title+'" src="'+file(id)+'">';b.setAttribute('aria-pressed',j===s);b.onclick=()=>feature(postIndex,j);strip.append(b)})
  $('#copy').append(strip)
 }
 $('#read').textContent=p.caption.length>235?'Read the full story':'View post'
 $('#read').onclick=()=>read(n)
 $('#count').textContent=(postIndex+1)+' / '+posts.length
 $('#posts').replaceChildren(...posts.map((g,j)=>{
  const a=photos[g[0]],b=document.createElement('button')
  b.className='post';b.innerHTML='<img loading="lazy" src="'+file(g[0])+'" alt=""><span>'+a.title+'<small>'+(g.length>1?'2 photos':meta(a))+'</small></span>'
  b.onclick=()=>{feature(j);$('#featured').scrollIntoView();$('#read').focus({preventScroll:true})}
  return b
 }))
}
$('#prev').onclick=()=>{feature(postIndex-1);$("#featured").scrollIntoView()}
$('#next').onclick=()=>{feature(postIndex+1);$("#featured").scrollIntoView()}
$('#simulate').onclick=()=>{
 preview=!preview;posts=preview?[[28],...selected.filter(group=>group[0]!==28)]:selected;feature(0)
 $('#simulate').textContent=preview?'Reset preview':'Preview a repost'
 $('#status').textContent=preview?'Simulated repost · Only visible here':'Facebook preview · Selected family posts'
 $('#featured').scrollIntoView()
}
feature(0)
let filter='All',results=[]
function gallery(){
 const term=$('#search').value.trim().toLowerCase()
 results=ids.filter(id=>{const p=photos[id];return filters[filter](p)&&[p.title,p.location,p.caption,p.by,p.year].join(' ').toLowerCase().includes(term)})
 $('#total').textContent=results.length+' photograph'+(results.length===1?'':'s')
 $('#grid').replaceChildren(...results.map(n=>card(n,results)))
 if(!results.length)$('#grid').textContent='No matches. Try a different name or collection.'
 all('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===filter))
}
Object.keys(filters).forEach(name=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{filter=name;gallery()};$('#filters').append(b)})
$('#searchbtn').onclick=()=>{const box=$('#search');box.hidden=!box.hidden;$('#searchbtn').setAttribute('aria-expanded',!box.hidden);if(!box.hidden)box.focus();else{box.value='';gallery()}}
$('#search').oninput=()=>{gallery()}
gallery()
let album,idx,scale=1,x=0,y=0,start=null,gesture=null
const stage=$('#stage'),pic=$('#large'),touch=new Map()
function move(z=scale){
 scale=Math.max(1,Math.min(8,z))
 const r=photos[album[idx]],w=stage.clientWidth,h=stage.clientHeight,ratio=Math.min(w/r.w,h/r.h)
 const clamp=(a,v)=>Math.min(Math.max(0,v),Math.max(-Math.max(0,v),a))
 x=clamp(x,(ratio*r.w*scale-w)/2);y=clamp(y,(ratio*r.h*scale-h)/2)
 pic.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
 stage.style.cursor=scale===1?'zoom-in':'grab'
}
function view(d){
 idx=(idx+d+album.length)%album.length
 const n=album[idx];pic.src=file(n,true);pic.alt=photos[n].title
 $('#imageTitle').textContent=photos[n].title+(album.length>1?' · '+(idx+1)+' / '+album.length:'')
 $('#before').hidden=$('#after').hidden=album.length===1
 x=y=0;move(1)
}
function openViewer(n,list){album=list;idx=list.indexOf(n);viewer.showModal();view(0)}
$('#before').onclick=()=>view(-1);$('#after').onclick=()=>view(1)
$('#minus').onclick=()=>move(scale/1.6);$('#plus').onclick=()=>move(scale*1.6);$('#fit').onclick=()=>move(1)
document.addEventListener('keydown',e=>{if(viewer.open){if(e.key==='ArrowRight')view(1);if(e.key==='ArrowLeft')view(-1)}})
function distance(){let [a,b]=touch.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
stage.onpointerdown=e=>{
 stage.setPointerCapture(e.pointerId);touch.set(e.pointerId,e)
 if(touch.size===1)start={a:e.clientX,b:e.clientY,x,y}
 else{gesture={d:distance(),scale};start=null}
}
stage.onpointermove=e=>{
 if(!touch.has(e.pointerId))return
 touch.set(e.pointerId,e)
 if(touch.size>1)move(gesture.scale*distance()/gesture.d)
 else if(start&&scale>1){x=start.x+e.clientX-start.a;y=start.y+e.clientY-start.b;move()}
}
stage.onpointerup=e=>{
 touch.delete(e.pointerId)
 if(start){const a=e.clientX-start.a,b=e.clientY-start.b
 if(Math.hypot(a,b)<7)move(scale===1?2:1)
 else if(scale===1&&Math.abs(a)>55&&Math.abs(a)>Math.abs(b))view(a>0?-1:1)}
 start=null
}
viewer.onclose=stage.onpointercancel=()=>{start=gesture=null;touch.clear()}
window.onresize=()=>{if(viewer.open)move()}
$('details').ontoggle=()=>{
 if(!$('details').open||$('#timeline').children.length)return
 const w=Math.min(500,$('#timeline').clientWidth)
 const frame=document.createElement('iframe');frame.width=w;frame.height=480;frame.title='Facebook page timeline'
 frame.src='https://www.facebook.com/plugins/page.php?'+new URLSearchParams({href:'https://www.facebook.com/100057415091469/',tabs:'timeline',width:w,height:480,small_header:true,hide_cover:true})
 $('#timeline').append(frame)
}
