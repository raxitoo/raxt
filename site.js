const $=s=>document.querySelector(s), readData=id=>JSON.parse($('#'+id).textContent)
const cat=readData('catalog'), geo=readData('geodata'), stories=readData('editorial')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const query=new URLSearchParams(location.search)
let lang=query.get('lang')
try{lang=lang||localStorage.getItem('raxt-lang')}catch{}
lang=lang==='en'?'en':'es'
const tr=(a,b)=>lang==='en'?b:a
const intro=$('#welcome'),site=$('#site'),mapShape=$('.expansion'),unlock=$('#unlock'),body=document.body
site.inert=true
const left=$('.left'),right=$('.right'),cover=$('.heroShot')
// Rasterize the cartography once at display resolution. The animation only moves layers.
function drawFoil(){
 const k=Math.min(2,Math.max(.8,mapShape.clientWidth*Math.min(2,devicePixelRatio||1)/1000))
 mapShape.width=Math.ceil(1000*k);mapShape.height=Math.ceil(630*k)
 const ctx=mapShape.getContext('2d'),shape=new Path2D(geo.outline)
 ctx.scale(k,k)
 const light=ctx.createLinearGradient(0,0,910,360)
 ;['#f4c21b','#fff798','#ffcf1e','#fff577','#f6cf16','#ffcf1e','#ffebb1'].forEach((v,i)=>light.addColorStop(i/6,v))
 ctx.fillStyle=light;ctx.fill(shape)
 ctx.strokeStyle='#96610570';ctx.lineWidth=.94
 ctx.stroke(new Path2D(Object.values(geo.places).filter(p=>p.path).map(p=>p.path).join(' ')))
 ctx.strokeStyle='#fff9a1';ctx.lineWidth=2.25;ctx.stroke(shape)
}
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=p=>p*p*(3-2*p)
const segment=(t,start,duration)=>smooth(clamp((t-start)/duration))
let running=false,fade,stopCelebration,laugh
function velvet(w,h,d){
  const cloth=$('#velvet'),c=cloth.getContext('2d',{alpha:false})
  const realW=cloth.width=Math.round(w*d),realH=cloth.height=Math.round(h*d)
  const swatch=document.createElement('canvas'),s=swatch.getContext('2d')
  swatch.width=300;swatch.height=300
  const thread=s.createImageData(300,300)
  for(let i=0;i<thread.data.length;i+=4){
    const val=Math.floor(130+(Math.random()+Math.random()-1)*120)
    thread.data.set([val,val,val,255],i)
  }
  s.putImageData(thread,0,0)
  c.fillStyle='#010413';c.fillRect(0,0,realW,realH)
  c.save()
  c.scale(realW,realH)
  const g=c.createLinearGradient(0,.2,.92,.9)
  ;['#00020a','#020514','#020412','#020719','#010410','#000209'].forEach((v,i)=>g.addColorStop(i/5,v))
  c.fillStyle=g;c.fillRect(0,0,1,1)
  const light=c.createRadialGradient(.52,.47,0,.52,.47,.66)
  light.addColorStop(0,'#193d7920');light.addColorStop(.62,'#0a204707');light.addColorStop(1,'#0001079c')
  c.fillStyle=light;c.fillRect(0,0,1,1);c.restore()
  c.globalCompositeOperation='soft-light'
  for(const [scale,alpha] of [[.7,.7],[1.7,.32],[5,.15],[21,.09],[90,.1]]){
    c.save();c.globalAlpha=alpha;c.translate(realW/2,realH/2);c.rotate(-.28)
    c.scale(scale,scale*.78);c.fillStyle=c.createPattern(swatch,'repeat')
    const side=(realW+realH)/scale
    c.fillRect(-side,-side,side*2,side*2);c.restore()
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1
}
const glints=[['#fff','#f8fcff'],['#fff','#ebe9ff'],['#fffaf0','#fff9ef']].map(([a,b])=>{
  const stamp=document.createElement('canvas');stamp.width=stamp.height=72
  const c=stamp.getContext('2d'),g=c.createRadialGradient(36,36,0,36,36,36)
  g.addColorStop(0,a);g.addColorStop(.14,a);g.addColorStop(.19,b+'ed');g.addColorStop(.24,b+'65')
  g.addColorStop(.32,b+'28');g.addColorStop(.48,b+'12');g.addColorStop(1,b+'00')
  c.fillStyle=g;c.fillRect(0,0,72,72);return stamp
})
// The points are drawn once. Only the opacity of four transparent layers changes.
function resize(){
  if(intro.hidden||!site.inert)return
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.6,Math.sqrt(3000000/(w*h)))
  drawFoil();velvet(w,h,d)
  const sky=$('#stars')
  sky.replaceChildren()
  const total=Math.max(520,Math.round(w*h/730))
  for(let layer=0;layer<4;layer++){
    const sheet=document.createElement('canvas'),c=sheet.getContext('2d')
    sheet.width=w*d;sheet.height=h*d;c.setTransform(d,0,0,d,0,0)
    sheet.style.animationDuration=(2.4+layer*.61)+'s'
    sheet.style.animationDelay=(-layer*1.25)+'s'
    for(let i=layer;i<total;i+=4){
      const r=2.45+Math.random()**2.5*(w>620?8:5.6)
      c.globalAlpha=.48+Math.random()*.52
      c.drawImage(glints[i%3],Math.random()*w-r,Math.random()*h-r,2*r,2*r)
    }
    sky.append(sheet)
  }
}
function iosIntro(active){window.webkit?.messageHandlers?.intro?.postMessage(active)}
function enter(instant=false){
  stopCelebration?.();stopCelebration=null
  laugh?.stop();laugh=null
  running=false;cancelAnimationFrame(fade)
  function clearWelcome(){
    intro.hidden=true
    $('#stars').replaceChildren()
    for(const canvas of [mapShape,$('#velvet'),$('.threads')])canvas.width=canvas.height=1
  }
  site.inert=false;body.classList.remove('locked')
  if(instant||motion.matches)clearWelcome()
  else {
    intro.classList.add('fading')
    const start=performance.now()
    function fadeOut(now){
      const f=segment(now-start,0,455)
      intro.style.opacity=1-f
      if(f<1)fade=requestAnimationFrame(fadeOut)
      else clearWelcome()
    }
    fade=requestAnimationFrame(fadeOut)
  }
  if(!instant||document.activeElement===unlock)$('.logo').focus({preventScroll:true})
  fitTitle();updateScroll();site.dataset.active='true';iosIntro(false)
}
// The two ends of each strand move with the crack and the real department outline.
// Positions on the map use the same 1000 × 630 coordinates as drawFoil.
function moltenGold(width,size){
  const layer=$('.threads'),ctx=layer.getContext('2d')
  const w=Math.min(innerWidth,1.5*width),h=Math.max(size*.89,width*.55)
  const d=Math.min(2,devicePixelRatio||1,Math.sqrt(1250000/(w*h)))
  layer.width=Math.ceil(w*d);layer.height=Math.ceil(h*d)
  layer.style.width=w+'px';layer.style.height=h+'px'
  ctx.setTransform(d,0,0,d,w*d/2,h*d/2)
  // Map anchor, height in the split jewel, radius, release time and sag.
  const bonds=[
    [140,146,-.224,.042,830,-.028], [89,228,-.086,.083,1000,.02],
    [128,332,.075,.036,920,.052], [210,351,.176,.018,735,.042],
    [681,400,-.238,.025,795,-.045], [746,449,-.095,.065,935,-.025],
    [832,522,.026,.049,1040,.03], [768,516,.158,.023,860,.05]
  ]
  function ribbon(x,y,dx,dy,root,tip,sag,waist){
    const length=Math.hypot(dx,dy)
    if(length<1||root<.3)return
    ctx.save()
    ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx))
    const r=Math.max(root,tip)
    const gold=ctx.createLinearGradient(0,-r+sag*.55,0,r+sag*.55)
    gold.addColorStop(0,'#ad5b07');gold.addColorStop(.28,'#ffca37')
    gold.addColorStop(.46,'#fff6b0');gold.addColorStop(.6,'#ffc31b')
    gold.addColorStop(1,'#ac5407')
    const a=length*.22,b=length*.78,m=length*.5
    ctx.beginPath()
    ctx.moveTo(0,-root)
    ctx.bezierCurveTo(a,-root*.16,a,sag-waist,m,sag-waist)
    ctx.bezierCurveTo(b,sag-waist,b,-tip*.18,length,-tip)
    ctx.quadraticCurveTo(length+tip*1.6,0,length,tip)
    ctx.bezierCurveTo(b,tip*.18,b,sag+waist,m,sag+waist)
    ctx.bezierCurveTo(a,sag+waist,a,root*.16,0,root)
    ctx.closePath()
    ctx.fillStyle=gold;ctx.fill()
    ctx.lineWidth=.65;ctx.strokeStyle='#fff2a98c';ctx.stroke()
    ctx.restore()
  }
  return (t,gap,sx,sy,shear,dy,p)=>{
    if(layer.hidden)return
    ctx.clearRect(-w/2,-h/2,w+1,h+1)
    if(t>=1290){layer.hidden=true;layer.width=layer.height=1;return}
    for(const [u,v,edge,radius,cut,bend] of bonds){
      const side=u<500?-1:1
      const x=(u-500)*width*sx/1000,y=((v-315)*sy+(u-500)*shear)*width/1000+dy
      const endX=side*(gap+size*.086),endY=edge*size
      const dx=endX-x,delta=endY-y,root=size*radius
      const pull=segment(t,110,cut-110),sag=size*bend*p
      if(t<cut){
        ribbon(x,y,dx,delta,root,root*1.18,sag,root*(.65-.62*pull))
      }else{
        // Once the neck breaks, the two tips curl back into their own surfaces.
        const back=1-clamp((t-cut)/245)
        if(!back)continue
        const k=back*back/2,tip=root*.19*back*(1-back**5)
        ribbon(x,y,k*dx,k*delta+sag*back,root*back,tip,sag*k*.4,root*back*.09)
        ribbon(endX,endY,-k*dx,-k*delta+sag*back,root*back,tip,-sag*k*.4,root*back*.09)
      }
    }
  }
}
// Each position is derived from elapsed time, including on 60 Hz and 120 Hz displays.
function openLock(){
  if(running||intro.hidden)return
  running=true
  const holiday=occasionAt(Date.now()).name
  if(holiday==='christmas')laugh=santaLaugh()
  function afterMap(){
    const now=Date.now(),event=occasionAt(now)
    if(!event.name)return enter(motion.matches)
    stopCelebration=celebrate(intro,lang,motion,event,now,laugh,()=>enter(motion.matches))
  }
  if(motion.matches)return afterMap()
  const width=mapShape.clientWidth,height=mapShape.clientHeight
  const size=$('.locket').clientWidth,reach=innerWidth/2+size*.65
  const threads=moltenGold(width,size),maxScale=Math.log(18*Math.max(1,innerHeight/width))
  // Cache a single opaque backdrop before moving the two halves.
  const cloth=$('#velvet').getContext('2d'),sky=$('#stars')
  cloth.save()
  for(const sheet of sky.children){
    cloth.globalAlpha=Number(getComputedStyle(sheet).opacity)
    cloth.drawImage(sheet,0,0)
  }
  cloth.restore();sky.replaceChildren()
  const dusk=$('.dusk'),start=performance.now()
  intro.classList.add('opening')
  function stretch(now){
    if(!running)return
    const t=now-start,p=segment(t,70,1030),release=segment(t,1010,540),zoom=segment(t,1870,910)
    const angle=31*p+49*release,separation=.42*width*p+reach*release
    if(t<1600){
      const pulse=1-.055*Math.sin(Math.PI*clamp(t/220))
      left.style.transform='translate3d(-'+separation+'px,0,0) rotateY('+angle+'deg) scale('+pulse+')'
      right.style.transform='translate3d('+separation+'px,0,0) rotateY(-'+angle+'deg) scale('+pulse+')'
    }
    left.style.opacity=right.style.opacity=1-segment(t,1100,395)
    const unfurl=segment(t,875,670),settle=segment(t,1545,235)
    const sx=.53*p+.50*unfurl-.03*settle,sy=.54*p+.49*unfurl-.03*settle
    const shear=-.34*(1-unfurl)*sy,dy=-.071*size*(1-unfurl)
    threads(t,separation,sx,sy,shear,dy,p)
    const scale=Math.exp(maxScale*zoom)
    mapShape.style.transform='translate3d('+(width*.21*zoom*scale)+'px,'+(height*.05*zoom*scale+dy)+'px,0) scale('+scale+') matrix('+sx+','+shear+',0,'+sy+',0,0)'
    mapShape.style.opacity=segment(t,80,145)
    dusk.style.opacity=segment(t,2050,695)
    if(t<2780)requestAnimationFrame(stretch)
    else afterMap()
  }
  requestAnimationFrame(stretch)
}
unlock.onclick=openLock
// Count down to a shared instant, independent of the visitor's time zone.
function startCountdown(){
  const timer=$('#countdown')
  const deadline=Date.parse(timer.dataset.deadline)
  const digits=timer.querySelectorAll('b')
  let timeout
  function refresh(){
    clearTimeout(timeout)
    const now=Date.now()
    const parts=timeLeft(deadline,now)
    digits.forEach((digit,i)=>{if(digit.textContent!==parts[i])digit.textContent=parts[i]})
    if(now>=deadline){
      document.removeEventListener('visibilitychange',refresh)
      window.removeEventListener('pageshow',refresh)
    }else if(!document.hidden){
      timeout=setTimeout(refresh,((deadline-now-1)%1000)+1)
    }
  }
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('pageshow',refresh)
  refresh()
}
if(!body.dataset.entry)startCountdown()
const menu=$('#menu')
function toggleNav(on){$('#nav').classList.toggle('expanded',on);menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?tr('Cerrar menú','Close menu'):tr('Menú','Menu'))}
menu.onclick=()=>toggleNav(!$('#nav').classList.contains('expanded'))
$('#nav').onclick=()=>toggleNav(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleNav(false);if(!intro.hidden)enter(true)}})
const chapters=$('.chapters')
const topBar=$('header'), gazette=$('.gazette')
let previousY=0
topBar.addEventListener('focusin',()=>topBar.classList.remove('away'))
function updateHeader(y){
  topBar.classList.toggle('solid',y>35)
  if(y<=topBar.offsetHeight||menu.getAttribute('aria-expanded')==='true'||topBar.querySelector(':focus-visible')){
    topBar.classList.remove('away')
  }else if(Math.abs(y-previousY)<7)return
  else topBar.classList.toggle('away',y>previousY)
  previousY=y
}

// Keep the entire rotated newspaper within reach after a drag or rotation.
let drag=null, moved=false
function placeGazette(x,y){
  const margin=Math.ceil(gazette.offsetWidth*.14)
  const bound=(n,max)=>Math.max(margin,Math.min(n,max-margin))
  gazette.classList.add('positioned')
  gazette.style.left=bound(x,document.documentElement.clientWidth-gazette.offsetWidth)+'px'
  gazette.style.top=bound(y,innerHeight-gazette.offsetHeight)+'px'
}
gazette.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||drag)return
  moved=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:gazette.offsetLeft,top:gazette.offsetTop}
  gazette.setPointerCapture(e.pointerId)
})
gazette.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!moved&&Math.hypot(dx,dy)<6)return
  moved=true
  gazette.classList.add('dragging')
  placeGazette(drag.left+dx,drag.top+dy)
})
for(const type of ['lostpointercapture','pointerup','pointercancel']){
  gazette.addEventListener(type,e=>{
    if(drag?.id!==e.pointerId)return
    drag=null
    gazette.classList.remove('dragging')
  })
}
gazette.addEventListener('click',e=>{
  if(moved&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
  moved=false
},true)
gazette.addEventListener('keydown',e=>{
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!dir)return
  e.preventDefault()
  placeGazette(gazette.offsetLeft+dir[0]*24,gazette.offsetTop+dir[1]*24)
})
addEventListener('resize',()=>{
  if(gazette.classList.contains('positioned'))placeGazette(gazette.offsetLeft,gazette.offsetTop)
})
let words=[]
function composeBio(){
  words=$('.reveal').textContent.trim().split(' ').map(word=>{
    const el=document.createElement('span');el.textContent=word+' ';return el
  })
  $('.reveal').replaceChildren(...words)
}
function fitTitle(){
  const h=$('h1')
  if(!h.offsetWidth)return
  const range=document.createRange();range.selectNodeContents(h)
  h.style.setProperty('--fit',1)
  const natural=range.getBoundingClientRect().width
  if(natural)h.style.setProperty('--fit',Math.min(1.95,h.clientWidth*.95/natural))
}
let current=-1,scrollPending=false
function setChapter(i){
  if(current===i)return
  current=i
  document.querySelectorAll("[data-step]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.step===i)))
  for(const group of ['.detail','.panel'])document.querySelectorAll(group).forEach((el,index)=>el.hidden=i!==index)
  $('.progress span').style.width=(i+1)*100/3+'%'
}
function distance(){return chapters.clientHeight-$('.pinned').clientHeight}
function updateScroll(){
  scrollPending=false
  if(body.classList.contains('locked'))return
  const y=Math.max(0,scrollY),h=innerHeight
  updateHeader(y)
  gazette.classList.toggle('atTop',y<h*.58)
  if(!motion.matches&&y<h*1.1)cover.style.transform='translate3d(0,'+y*.24+'px,0)'
  const r=$('.reveal').getBoundingClientRect()
  const end=motion.matches?1:clamp((h*.83-r.top)/(h*.42+r.height*.4))
  if(r.top<h&&r.bottom>0)words.forEach((el,i)=>el.classList.toggle('dim',i/words.length>end))
  if(distance()>1){
    const progress=clamp(($('header').offsetHeight-chapters.getBoundingClientRect().top)/distance())
    setChapter(Math.min(2,Math.floor(progress*3)))
  }else if(current===-1)setChapter(0)
}
function tick(){if(!scrollPending){scrollPending=true;requestAnimationFrame(updateScroll)}}
addEventListener('scroll',tick,{passive:true})
addEventListener('resize',()=>{fitTitle();tick();if(!running)resize()})
document.fonts.ready.then(()=>{fitTitle();tick()})
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  const next=Number(b.dataset.step)
  if(distance()<=1)return setChapter(next)
  const start=scrollY+chapters.getBoundingClientRect().top-$('header').offsetHeight
  window.scrollTo({top:start+distance()*next/2,behavior:motion.matches?'instant':'smooth'})
})
const expand=$('#expand')
function showMore(expanded){
  expand.textContent=expanded?tr('Ver menos','Show less'):tr('Ver todo','View all')
  expand.setAttribute('aria-expanded',String(expanded))
  $('#albums').classList.toggle('expanded',expanded)
}
expand.onclick=()=>showMore(expand.getAttribute('aria-expanded')==='false')
document.querySelectorAll('.pack').forEach(b=>b.onclick=()=>{
  const state=b.getAttribute('aria-pressed')==='true'
  document.querySelectorAll('.pack').forEach(x=>x.setAttribute('aria-pressed',String(x===b&&!state)))
})
const moreLPs=$('#moreLPs')
const extraLPs=[...document.querySelectorAll('#vinyls .lp')].slice(4)
function updateLPButton(){
  const expanded=moreLPs.getAttribute('aria-expanded')==='true'
  moreLPs.textContent=expanded?'−':'+'
  moreLPs.setAttribute('aria-label',expanded ? tr('Mostrar solo cuatro vinilos','Show only four records') : tr('Mostrar los otros tres vinilos','Show the other three records'))
}
moreLPs.onclick=e=>{
  const open=moreLPs.getAttribute('aria-expanded')==='false'
  moreLPs.setAttribute('aria-expanded',String(open))
  for(const lp of extraLPs){
    lp.hidden=!open
    if(!open)lp.querySelector('button').setAttribute('aria-pressed','false')
  }
  updateLPButton()
  if(open&&e.detail===0)extraLPs[0].querySelector('button').focus()
  if(!open&&$('#tienda').getBoundingClientRect().top<0)$('#tienda').scrollIntoView({behavior:'instant'})
}
// The light follows the pointer only on the expanded map.
{
  const el=$('#atlas')
  let next=0
  el.addEventListener('pointermove',e=>{
    if(motion.matches||e.pointerType==='touch'||next)return
    next=requestAnimationFrame(()=>{
      const box=el.getBoundingClientRect()
      el.style.setProperty('--light-x',((e.clientX-box.left)/box.width-.5)*64+'%')
      next=0
    })
  },{passive:true})
  el.addEventListener('pointerleave',()=>el.style.removeProperty('--light-x'))
}
const moreArt=$('#moreArt')
function showArtTracks(expanded,keyboard=false){
  const extras=document.querySelectorAll('#artTracks [data-extra]')
  moreArt.hidden=!extras.length
  const open=expanded&&extras.length>0
  for(const card of extras)card.hidden=!open
  moreArt.setAttribute('aria-expanded',String(open))
  moreArt.textContent=open?tr('Ver menos','Show less'):tr('Ver más','Show more')
  if(open&&keyboard)extras[0].focus()
}
moreArt.onclick=e=>{
  const open=moreArt.getAttribute('aria-expanded')==='false'
  showArtTracks(open,e.detail===0)
  if(!open&&$('#artTitle').getBoundingClientRect().top<0)$('#artTitle').scrollIntoView({behavior:'instant'})
}
const player=$('#player')
$('#clips').addEventListener('click',e=>{
  const a=e.target.closest('[data-video]')
  if(!a||!/^https?:$/.test(location.protocol)||e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  const frame=document.createElement('iframe')
  const embed=new URL('https://www.youtube-nocookie.com/embed/'+encodeURIComponent(a.dataset.video))
  if(a.dataset.playlist)embed.searchParams.set('list',a.dataset.playlist)
  embed.searchParams.set('autoplay','1')
  embed.searchParams.set('playsinline','1')
  frame.src=embed.href
  frame.title=a.textContent.trim();frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true
  $('#player h3').textContent=frame.title;$('#screen').replaceChildren(frame)
  $('#player a').href=a.href;player.showModal()
})
player.onclose=()=>$('#screen').replaceChildren()
for(const d of document.querySelectorAll('dialog')){
  d.querySelector('.close').onclick=()=>d.close()
  d.addEventListener('click',e=>{if(e.target===d&&(e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right||e.clientY<d.getBoundingClientRect().top||e.clientY>d.getBoundingClientRect().bottom))d.close()})
}
const atlas=$('#atlas'),paper=$('#paper')
const municipalities=Object.entries(geo.places).filter(([,v])=>v.path).sort((a,b)=>a[1].name.localeCompare(b[1].name,'es'))
const names=['putumayo','alto','sanpedro',...municipalities.map(([k])=>k)]
const valley=['86219','86749','86755','86760']
const placeMenu=$('#places')
for(const k of names)placeMenu.add(new Option(geo.places[k].name,k))
let place='putumayo',photos=[]
const caption=p=>tr(p.caption,p.en||p.caption)
function showPlace(k,reset=true){
  if(!names.includes(k))return
  const zoom=valley.includes(k)||k==='alto'||k==='sanpedro'
  place=k
  const entry=geo.places[k]
  placeMenu.value=k
  for(const button of document.querySelectorAll('.mapTabs button')){
    button.setAttribute('aria-pressed',String(button.dataset.zone===(k==='sanpedro'?k:zoom?'alto':'putumayo')))
  }
  const [x,y]=geo.point
  let map='<svg aria-label="'+tr('Municipios de Putumayo y San Pedro','Municipalities of Putumayo and San Pedro')+'" viewBox="'+(zoom?'40 61 125 115':'0 0 1000 630')+'"><defs><linearGradient id="sun" x1=".2" x2=".83" y2="1"><stop stop-color="#fff78c"/><stop offset=".35" stop-color="#ffcf1e"/><stop offset="1" stop-color="#f5b50e"/></linearGradient></defs>'
  for(const [code,p] of municipalities){
    const muted=zoom&&!valley.includes(code)
    map+='<path data-zone="'+code+'" class="zone'+(code===k?' active':'')+(muted?' muted':'')+'" d="'+p.path+'"><title>'+escapeHTML(p.name)+'</title></path>'
  }
  if(zoom)map+='<g class="labels"><text x="80" y="96">Colón</text><text x="107" y="106">Sibundoy</text><text x="73" y="135">Santiago</text><text x="123" y="125">San Francisco</text></g>'
  map+='<g data-zone="sanpedro" class="pin" transform="translate('+x+' '+y+') scale('+(zoom ? .23 : 1)+')"><line x1="0" y1="-35" x2="63" y2="-78"/><text x="70" y="-68">San Pedro</text><path d="M0 0Q-21 -27 -21 -38a21 21 0 1 1 42 0 Q21 -27 0 0"/><circle cy="-38" r="9"/></g></svg>'
  $('#carto').innerHTML=map
  const pictures=photos.filter(p=>p.place===k)
  const related=zoom?'<div class="related">'+valley.map(code=>'<button aria-pressed="'+(k===code)+'" data-zone="'+code+'">'+geo.places[code].name+'</button>').join('')+'</div>':''
  $('#history').innerHTML='<div class="label">'+(k==='putumayo'?tr('Departamento · Colombia','Department · Colombia'):k==='alto'?tr('Región · Valle de Sibundoy','Region · Sibundoy Valley'):k==='sanpedro'?tr('Pueblo de RAXT · Colón','RAXT’s hometown · Colón'):tr('Municipio · Putumayo','Municipality · Putumayo'))+'</div><h3>'+entry.name+'</h3>'+related+tr(entry.text,entry.en).split('\n\n').map(p=>'<p>'+escapeHTML(p)+'</p>').join('')+(pictures.length?'<div class="gallery">'+galleryHtml(photos,pictures,lang)+'</div>':'')+'<div class="references"><h4>'+tr('Bibliografía','Sources')+'</h4>'+entry.refs.map(ref=>ext(geo.sources[ref][1],geo.sources[ref][0])).join('')+'</div>'
  if(reset)$('.atlasScroll').scrollTop=0
}
document.querySelectorAll('.showmap').forEach(b=>b.onclick=()=>{showPlace(b.dataset.town||'putumayo');atlas.showModal();atlas.scrollTop=0})
placeMenu.onchange=e=>showPlace(e.target.value)
atlas.addEventListener('click',e=>{let target=e.target.closest('[data-zone]');if(target)showPlace(target.dataset.zone)})
function renderPaper(){
  const issue=stories[lang], [heading,...profile]=issue.RAXT
  const list=paperTracks(cat.tracks,issue)
  const group=arr=>arr.map(t=>'<p>'+escapeHTML(t)+'</p>').join('')
  const teaser=list.slice(0,3).map((t,i)=>'<button data-article="'+i+'"><span><b>'+escapeHTML(t.title)+'</b><strong>'+escapeHTML(issue[t.title][0])+'</strong></span><img src="'+escapeHTML(t.cover)+'" alt=""></button>').join('')
  const articles=list.map((t,i)=>{
    const [title,...copy]=issue[t.title]
    const date=t.date?new Date(t.date+'T12:00Z').toLocaleDateString(tr('es-CO','en-US'),{dateStyle:'long',timeZone:'UTC'}):''
    return '<article class="review" id="story-'+i+'"><div class="paperSlug"><b>'+escapeHTML(t.title)+'</b> <time>'+date+'</time></div><h3>'+escapeHTML(title)+'</h3><a href="'+escapeHTML(t.url)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="'+escapeHTML(t.cover)+'" alt="'+escapeHTML(t.title)+tr(' en Spotify',' on Spotify')+'"></a>'+group(copy)+'<aside>'+ext(t.url,tr('Escuchar en Spotify','Listen on Spotify'))+(t.apple?' · '+ext(t.apple,'Apple Music'):'')+'</aside></article>'
  }).join('')
  const pressPhoto=photos.find(p=>p.id==='blanco')
  const feature='<article class="lead"><div class="column"><h3>'+escapeHTML(heading)+'</h3><h4>'+tr('De las batallas de freestyle a la firma de Loverboy','From freestyle battles to the Loverboy signature')+'</h4><div class="newsprint">'+group(profile.slice(0,3))+'</div></div><div class="column"><figure><button type="button" data-photo="'+photos.indexOf(pressPhoto)+'"><img src="'+escapeHTML(pressPhoto.url)+'" alt="'+escapeHTML(caption(pressPhoto))+'"></button><figcaption>'+tr('Archivo RAXT','RAXT archives')+'</figcaption></figure><h3>'+tr('Una ventana encendida','A light in the window')+'</h3><div class="newsprint">'+group(profile.slice(3))+'</div></div></article>'
  $('#story').innerHTML='<div class="headlines">'+teaser+'</div>'+feature+'<div class="paperSection">'+tr('El archivo de los sencillos','The singles archive')+'</div><div class="reviews">'+articles+'</div><div class="colophon"><b>RAXT</b><span>San Pedro · Putumayo · Colombia</span>'+ext(geo.sources.pedro[1],tr('Archivo de Colón','Colón archives'))+'<button id="backTop">'+tr('Volver al titular','Back to the headline')+'</button></div>'
  $('#backTop').onclick=()=>paper.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
}
$('#story').onclick=e=>{
  const btn=e.target.closest('[data-article]')
  if(!btn)return
  const article=$('#story-'+btn.dataset.article)
  paper.scrollTo({top:article.getBoundingClientRect().top-paper.getBoundingClientRect().top+paper.scrollTop-60,behavior:motion.matches?'instant':'smooth'})
}
document.querySelectorAll('.openpaper').forEach(b=>b.onclick=()=>{renderPaper();paper.showModal();paper.scrollTop=0})
let sequence=[],photoIndex=0,swipe=null,artist=[],expandedPhotos=false
const viewer=$('#photo'),grid=$('#gallery'),morePhotos=$('#morePhotos')
const featuredLimit=4
function updatePhotoButton(){
  morePhotos.hidden=artist.length<=featuredLimit
  morePhotos.setAttribute('aria-expanded',String(expandedPhotos))
  morePhotos.textContent=expandedPhotos?tr('Ver menos','Show less'):tr('Ver más','Show more')
}
function displayPhotos(){
  photos=cat.photos
  artist=artistPhotos(photos)
  if(artist.length<=featuredLimit)expandedPhotos=false
  const items=expandedPhotos?artist:artist.slice(0,featuredLimit)
  grid.innerHTML=galleryHtml(photos,items,lang)
  updatePhotoButton()
}
morePhotos.onclick=e=>{
  expandedPhotos=!expandedPhotos
  if(expandedPhotos){
    // Append in place so the first row stays visible and no originals are reloaded.
    grid.insertAdjacentHTML('beforeend',galleryHtml(photos,artist.slice(featuredLimit),lang))
    if(e.detail===0)grid.children[featuredLimit]?.focus()
  }else{
    while(grid.children.length>featuredLimit)grid.lastElementChild.remove()
    $('#fotos').scrollIntoView({block:'start',behavior:'instant'})
  }
  updatePhotoButton()
}
function paintPhoto(step){
  photoIndex=(photoIndex+step+sequence.length)%sequence.length
  const p=sequence[photoIndex],img=$('#photo img'),source=$('#photo a')
  img.src=p.url;img.alt=caption(p)
  const date=p.date?' · '+new Date(p.date+'T12:00Z').toLocaleDateString(tr('es-CO','en-US'),{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}):''
  $('#photo p').textContent=caption(p)+date
  source.hidden=!p.source
  if(p.source)source.href=p.source
  $('.photoNav').hidden=sequence.length<=1
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-photo]')
  if(!b)return
  const p=photos[Number(b.dataset.photo)]
  if(!p)return
  sequence=p.place==='raxt'?artist:photos.filter(item=>item.place===p.place)
  photoIndex=sequence.indexOf(p)
  paintPhoto(0);viewer.showModal()
})
$('#prevPhoto').onclick=()=>paintPhoto(-1)
$('#nextPhoto').onclick=()=>paintPhoto(1)
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();paintPhoto(e.key==='ArrowLeft'?-1:1)}
})
viewer.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true})
viewer.addEventListener('touchend',e=>{
  if(!swipe||!e.changedTouches.length)return
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
  if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))paintPhoto(dx<0?1:-1)
  swipe=null
},{passive:true})
viewer.onclose=()=>{swipe=null;sequence=[];$('#photo img').removeAttribute('src')}
function update(data){
  Object.assign(cat,data)
  $('#albums').innerHTML=tracksHtml(cat.tracks,lang)
  $('#clips').innerHTML=videosHtml(cat.videos,lang)
  showArtTracks(moreArt.getAttribute('aria-expanded')==='true')
  displayPhotos()
  $('#showLock').hidden=cat.shows.length>0
  $('#dates').innerHTML=showHtml(cat.shows,lang)
  if(cat.booking){$('#booking').href='mailto:'+cat.booking;$('#booking').textContent=cat.booking}
  const latest=featuredRelease(cat)
  if(latest){
    const text=latest.title+' · '+latest.artists.join(', ')
    $('#currentSong').textContent=text
    $('#spotlight strong').textContent=latest.title
    $('#spotlight').href=$('.bigRecord').href=latest.url
    $('.bigRecord img').src=latest.cover;$('.bigRecord img').alt=text+tr(' en Spotify',' on Spotify')
  }
  sectionLinks()
}
function sectionLinks(){
  const urls=readData('hosts')
  for(const a of document.querySelectorAll('a[href]')){
    const key=a.dataset.route||Object.keys(urls).find(k=>urls[k]===a.href)||a.hash.slice(1)
    if(urls[key]){
      const u=new URL(urls[key]);u.searchParams.set('lang',lang);a.dataset.route=key;a.href=u.href
    }
  }
}
const preview=body.hasAttribute('data-standalone')||['file:','data:','blob:'].includes(location.protocol),subscription=$('#subscribe')
const newsletter=readData('newsletter')
const notices={offline:['Las suscripciones se abrirán próximamente.','Subscriptions will open soon.'],ok:['Tu correo quedó registrado.','Your email is on the list.'],busy:['Registrando…','Signing up…'],error:['No pudimos procesar tu correo. Inténtalo más tarde.','We could not process your email. Please try again later.']}
let live=false,statusKey=''
function notify(key){
  statusKey=key;$('#message').textContent=key?tr(...notices[key]):''
}
function ready(active){
  live=!!active
  subscription.querySelectorAll('input,button').forEach(el=>el.disabled=!live)
  notify(live?'':'offline')
}
const titleES=document.title,desc=$('meta[name=description]'),descES=desc.content
const staticText=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent])
const aria=[...document.querySelectorAll('[data-label]')].map(el=>[el,el.getAttribute('aria-label')])
function translate(next,save=false){
  lang=next
  document.documentElement.lang=tr('es-CO','en')
  document.title=tr(titleES,titleES.replace('Música','Music').replace('Videos musicales','Music videos').replace('Biografía','Biography').replace('Fotos','Photos').replace('Contacto','Contact'))
  desc.content=tr(descES,'RAXT, artist, songwriter and producer from San Pedro, Putumayo. Listen to his music, watch his videos and read Loverboy.')
  for(const [el,value] of staticText)el.textContent=tr(value,el.dataset.en)
  for(const [el,value] of aria)el.setAttribute('aria-label',tr(value,el.dataset.label))
  for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang))
  for(const b of document.querySelectorAll('[data-lp]'))b.setAttribute('aria-label',tr('Ver vinilo ','Inspect vinyl ')+b.dataset.lp)
  updateLPButton()
  $('.portrait').alt=tr('RAXT con corbata y un libro abierto sobre la cabeza','RAXT wearing a tie with an open book on his head')
  $('.gazette').title=tr('Leer el periódico','Read the newspaper')
  subscription.elements.email.placeholder=tr('Tu correo electrónico','Your email address')
  toggleNav(false);composeBio();notify(statusKey);showMore(expand.getAttribute('aria-expanded')==='true')
  update({})
  if(atlas.open)showPlace(place,false)
  if(paper.open)renderPaper()
  tick()
  if(save){
    try{localStorage.setItem('raxt-lang',lang)}catch{}
    if(!preview)try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u.href)}catch{}
  }
}
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>translate(b.dataset.lang,true)
translate(lang)
const entry=body.dataset.entry,section=entry&&document.getElementById(entry)
if(section)section.classList.add('chosen')
const fromHash=location.hash&&/^#[a-z]+$/.test(location.hash)&&document.querySelector('main>section'+location.hash)
if(entry||fromHash||location.hash==='#periodico'){
  enter(true)
  if(fromHash)requestAnimationFrame(()=>document.fonts.ready.then(()=>{
    if(location.hash==='#'+fromHash.id)fromHash.scrollIntoView({behavior:'instant'})
  }))
  if(entry==='periodico'||location.hash==='#periodico')$('.gazette').click()
}else resize()
ready(!preview&&newsletter.url&&newsletter.key)
if(!live&&newsletter.signup&&new URL(newsletter.signup).origin!==location.origin){
  subscription.hidden=true
  const link=document.createElement('a')
  link.href=new URL(newsletter.signup)
  link.className='subscribeLink underline'
  link.textContent='Suscribirme'
  link.dataset.en='Subscribe'
  staticText.push([link,link.textContent])
  if(lang==='en')link.textContent=link.dataset.en
  subscription.after(link)
}
subscription.onsubmit=async e=>{
  e.preventDefault()
  if(!live)return notify('offline')
  const b=subscription.querySelector('button')
  if(b.disabled||!subscription.reportValidity())return
  const payload={p_email:subscription.elements.email.value.trim().toLowerCase(),p_language:lang,p_consent:subscription.elements.consent.checked}
  b.disabled=true
  notify('busy')
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),15000)
  try{
    const r=await fetch(newsletter.url,{method:'POST',credentials:'omit',redirect:'error',signal:controller.signal,headers:{apikey:newsletter.key,'Content-Type':'application/json'},body:JSON.stringify(payload)})
    if(!r.ok||await r.json()!==true)throw Error()
    subscription.reset();notify('ok')
  }catch{notify('error')}finally{clearTimeout(timeout);b.disabled=false}
}
