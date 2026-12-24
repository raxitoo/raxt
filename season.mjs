// The two one-off greetings follow Bogotá's clock, including on phones abroad.
export function occasionAt(now){
  const christmas=Date.parse('2026-12-24T00:00:00-05:00')
  const newYear=Date.parse('2027-01-01T00:00:00-05:00')
  const day=86400000
  if(now<christmas)return {next:christmas}
  if(now<christmas+day)return {name:'christmas',next:christmas+day}
  if(now<newYear)return {next:newYear}
  if(now<newYear+day)return {name:'newYear',next:newYear+day}
  return {}
}

// Try once on arrival. Where audible autoplay is blocked, reuse the first
// interaction with the page. The welcome animation never waits for playback.
export function santaLaugh(){
  const audio=new Audio('assets/santa.mp3')
  const events=['touchend','click','keydown']
  const off=()=>events.forEach(event=>document.removeEventListener(event,play,true))
  function play(){
    if(audio.ended||!audio.paused)return
    audio.play().then(off).catch(error=>{
      if(error.name!=='NotAllowedError')off()
    })
  }
  events.forEach(event=>document.addEventListener(event,play,{capture:true,passive:true}))
  play()
  return expired=>{
    off()
    if(expired)audio.pause()
  }
}

export function celebrate(intro,language,motion){
  let current,clock,layer,stopEffects,stopAudio
  function clear(expired){
    stopAudio?.(expired)
    stopEffects?.()
    layer?.remove()
    stopAudio=stopEffects=layer=null
  }
  function refresh(){
    clearTimeout(clock)
    const now=Date.now(),{name,next}=occasionAt(now)
    if(next)clock=setTimeout(refresh,Math.min(2147483647,next-now+1))
    if(current===name)return
    clear(true)
    current=name
    if(!name||intro.hidden||intro.classList.contains('opening'))return
    const christmas=name==='christmas',en=language==='en'
    layer=document.createElement('div')
    layer.className='occasion '+name
    layer.innerHTML='<canvas aria-hidden="true"></canvas><div class="greeting"><strong></strong> <span></span></div>'
    layer.querySelector('strong').textContent=christmas?(en?'Merry Christmas':'Feliz Navidad'):(en?'Happy New Year':'Feliz Año Nuevo')
    layer.querySelector('span').textContent=christmas?(en?'to everyone':'para todos'):'2027'
    intro.append(layer)
    if(!motion.matches)stopEffects=festiveSky(layer.querySelector('canvas'),christmas)
    if(christmas)stopAudio=santaLaugh()
  }
  refresh()
  document.addEventListener('visibilitychange',refresh)
  return ()=>{
    clearTimeout(clock)
    document.removeEventListener('visibilitychange',refresh)
    clear(false)
  }
}

export function festiveSky(canvas,snow){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  let w,h,frame
  function size(){
    w=innerWidth;h=innerHeight
    const d=Math.min(1.6,devicePixelRatio,Math.sqrt(2100000/(w*h)))
    canvas.width=w*d;canvas.height=h*d
    ctx.setTransform(d,0,0,d,0,0)
  }
  size()
  addEventListener('resize',size)
  const flakes=Array.from({length:Math.min(125,Math.ceil(w/7))},()=>({
    x:Math.random(),y:Math.random(),depth:Math.random(),phase:Math.random()*6.28
  }))
  function snowfall(t){
    for(const {x,y,depth,phase} of flakes){
      const px=x*w+Math.sin(t*.72+phase)*(10+12*depth)+t*4
      const py=(y*h+t*(20+depth*46))%(h+32)-16
      const r=.8+depth**3*2.35
      ctx.globalAlpha=(.34+.5*depth)*(.84+.16*Math.sin(t*2+phase))
      ctx.fillStyle=depth>.94?'#ffe6a3':'#fff'
      ctx.beginPath()
      ctx.arc((px+w)%w,py,r,0,2*Math.PI)
      ctx.fill()
    }
  }
  // Gold and ice-blue fireworks with a rising comet and decelerating trails.
  const bursts=[[.19,.29,0,'#ffd974'],[.81,.21,1.28,'#a4d9ff'],[.49,.14,2.63,'#fff2cb'],[.88,.53,3.85,'#ffd974']]
  function fireworks(t){
    ctx.lineCap='round'
    for(const [x,y,delay,color] of bursts){
      const time=(t+5.78-delay)%5.2
      if(time>2.13)continue
      const cx=x*w,cy=y*h,r=Math.min(w*.23,h*.22,210)
      ctx.strokeStyle=color
      if(time<.46){
        const top=cy+r*1.7*(1-time/.46)**2
        ctx.globalAlpha=.84
        ctx.lineWidth=2
        ctx.beginPath();ctx.moveTo(cx,top);ctx.lineTo(cx,top+r*.16);ctx.stroke()
        continue
      }
      const u=(time-.46)/1.67
      for(let i=0;i<70;i++){
        const angle=i*2.39996,rad=r*(.44+.56*((i*37)%67)/67)
        const dx=rad*Math.cos(angle),dy=rad*Math.sin(angle)
        const at=v=>[cx+dx*(1-Math.exp(-4*v)),cy+dy*(1-Math.exp(-4*v))+v*v*r*.56]
        ctx.globalAlpha=(1-u**1.6)*(.72+.28*Math.sin(i*1.6+u*25))
        ctx.lineWidth=(i%3===0?2.3:1.45)*(1-u*.6)
        ctx.beginPath();ctx.moveTo(...at(Math.max(0,u-.048)));ctx.lineTo(...at(u));ctx.stroke()
      }
    }
  }
  const start=performance.now()
  function draw(now){
    ctx.clearRect(0,0,w,h)
    const t=(now-start)/1000
    if(snow)snowfall(t)
    else fireworks(t)
    frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
  return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',size)}
}
