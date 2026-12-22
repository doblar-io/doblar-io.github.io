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
