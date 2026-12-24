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

// Open the audio context during the tap itself. Playback is cued only by the
// final map frame, without a second gesture or a custom permission dialog.
export function santaLaugh(){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  let context,stopped=false
  try{
    context=new Context()
    const ready=Promise.all([
      context.resume(),
      fetch('assets/santa.mp3').then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data))
    ]).then(([,buffer])=>buffer).catch(()=>null)
    return {
      async play(){
        const buffer=await ready
        if(stopped||!buffer||context.state!=='running')return
        const voice=context.createBufferSource()
        voice.buffer=buffer
        voice.connect(context.destination)
        voice.start()
      },
      stop(){stopped=true;context.close().catch(()=>{})}
    }
  }catch{context?.close().catch(()=>{})}
}

export function celebrate(intro,language,motion,event,now,laugh,finish){
  const christmas=event.name==='christmas',en=language==='en'
  const layer=document.createElement('div')
  layer.className='occasion '+event.name
  layer.setAttribute('role','status')
  layer.innerHTML='<canvas aria-hidden="true"></canvas><div class="greeting"><strong></strong> <span></span></div>'
  layer.querySelector('strong').textContent=christmas?(en?'Merry Christmas':'Feliz Navidad'):(en?'Happy New Year':'Feliz Año Nuevo')
  layer.querySelector('span').textContent=christmas?(en?'to everyone':'para todos'):'2027'
  intro.append(layer)
  const stopEffects=festiveSky(layer.querySelector('canvas'),christmas,motion.matches)
  if(christmas)laugh?.play()
  const timer=setTimeout(finish,Math.min(christmas?3550:4300,event.next-now))
  layer.addEventListener('click',finish,{once:true})
  return ()=>{
    clearTimeout(timer)
    stopEffects?.()
    layer.remove()
  }
}

export function festiveSky(canvas,snow,still){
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
  const flakes=Array.from({length:Math.min(180,Math.ceil(w/6)+40)},()=>({
    x:Math.random(),y:Math.random(),depth:Math.random(),phase:Math.random()*6.28
  }))
  const light=document.createElement('canvas')
  light.width=light.height=140
  const bulb=light.getContext('2d'),halo=bulb.createRadialGradient(70,70,0,70,70,70)
  for(const [stop,color] of [[0,'#fffee3'],[.055,'#fff9db'],[.095,'#ffcf63'],[.15,'#ffad3375'],[.42,'#fd992920'],[1,'#fd992900']])halo.addColorStop(stop,color)
  bulb.fillStyle=halo
  bulb.fillRect(0,0,140,140)
  function lights(t){
    const count=Math.round(w/42)+3
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    for(let i=0;i<=count;i++){
      const u=i/count, x=u*w, y=h*(.031+.121*Math.sin(u*Math.PI)+.025*Math.cos(u*9))+(i%3)*5
      const pulse=.8+.2*Math.cos(t*2.4+i*5.5)
      const r=(22+(i*13%21))*pulse
      ctx.globalAlpha=pulse
      ctx.drawImage(light,x-r,y-r,r*2,r*2)
      const low=(i*37%count)/count
      ctx.globalAlpha=pulse*.35
      ctx.drawImage(light,low*w-r,h*(.9+.08*Math.sin(i*7+t*.38))-r,2*r,2*r)
    }
    ctx.restore()
  }
  function crystal(x,y,r,angle){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.strokeStyle='#ecf7ff'
    ctx.lineCap='round';ctx.lineWidth=r*.105
    ctx.beginPath()
    for(let i=0;i<6;i++){
      ctx.moveTo(0,0);ctx.lineTo(r,0)
      ctx.moveTo(.76*r,-.22*r);ctx.lineTo(.55*r,0);ctx.lineTo(.76*r,.22*r)
      ctx.rotate(Math.PI/3)
    }
    ctx.stroke()
    ctx.restore()
  }
  function snowfall(t){
    lights(t)
    for(const {x,y,depth,phase} of flakes){
      const px=x*w+Math.sin(t*.72+phase)*(10+12*depth)+t*4
      const py=(y*h+t*(20+depth*46))%(h+32)-16
      const r=.8+depth**3*2.35
      ctx.globalAlpha=(.34+.5*depth)*(.84+.16*Math.sin(t*2+phase))
      if(Math.abs(py-h/2)<Math.min(w*.14,h*.16)&&Math.abs(px-w/2)<w*.41)ctx.globalAlpha*=.15
      if(depth>.81){
        crystal((px+w)%w,py,r*3.75,t*.52+phase)
        continue
      }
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
    if(!still)frame=requestAnimationFrame(draw)
  }
  draw(start+1)
  return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',size)}
}
