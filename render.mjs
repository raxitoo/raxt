export function escapeHTML(value){
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
}
export function ext(url,label,cls=''){
  return '<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+escapeHTML(url)+'">'+escapeHTML(label)+'</a>'
}
export function featuredRelease(catalog){
  return catalog.tracks.find(t=>t.title===catalog.featuredTrack) || catalog.tracks[0]
}
// Loverboy follows release dates independently of the featured streaming order.
export function paperTracks(tracks,issue){
  return tracks.filter(t=>issue[t.title]).sort((a,b)=>(b.date||'').localeCompare(a.date||''))
}
export function tracksHtml(tracks,lang="es"){
  return tracks.map(t=>'<a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(t.url)+'"><img loading="lazy" src="'+escapeHTML(t.cover)+'" alt="'+(lang==="en"?"Cover of ":"Portada de ")+escapeHTML(t.title)+'"><strong>'+escapeHTML(t.title)+'</strong><small>'+escapeHTML(t.artists.join(' · '))+'</small></a>').join('')
}
export function videosHtml(videos,lang='es'){
  const card=(t,index)=>{
    const url=t.playlist?'https://www.youtube.com/playlist?list='+t.playlist:'https://www.youtube.com/watch?v='+t.id
    const list=t.playlist?' data-playlist="'+escapeHTML(t.playlist)+'"':''
    const extra=t.kind==='art'&&index>=4?' data-extra hidden':''
    const edition=t.alternate?'<small>'+(lang==='en'?'Second edition':'Segunda edición')+'</small>':''
    return '<a data-video="'+escapeHTML(t.id)+'"'+list+extra+' target="_blank" rel="noopener noreferrer" href="'+escapeHTML(url)+'"><img '+(t.square?'class="single" ':'')+'loading="lazy" src="'+escapeHTML(t.cover)+'" alt=""><span class="play" aria-hidden="true"></span><strong>'+escapeHTML(t.title)+edition+'</strong></a>'
  }
  const clips=videos.filter(t=>t.kind==='video')
  const art=videos.filter(t=>t.kind==='art')
  return (clips.length?'<section class="video">'+clips.map(card).join('')+'</section>':'')+
    (art.length?'<h3 id="artTitle">Art tracks</h3><section class="art" id="artTracks" aria-labelledby="artTitle">'+art.map(card).join('')+'</section>':'')
}
export function showHtml(shows,lang='es'){
  const en=lang==='en'
  if(!shows.length)return ''
  return shows.map(s=>{
    const stamp=new Date(s.date+'T12:00Z')
    const date=stamp.getUTCDate().toString().padStart(2,'0')+'<small>'+stamp.toLocaleString(en?'en-US':'es-CO',{month:'long',timeZone:'UTC'})+'</small>'
    return '<a class="event" href="'+escapeHTML(s.url||'#contacto')+'"'+(s.url?.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':'')+'><span>'+date+'</span><strong>'+escapeHTML(s.city)+'<small>'+escapeHTML(s.venue)+'</small></strong><b>'+(s.url?(en?'Tickets':'Entradas'):(en?'Notify me':'Avísame'))+'</b></a>'
  }).join('')
}

// Keep the four editorial picks at the front when new photos arrive from Estudio.
export function artistPhotos(photos){
  const artist=photos.filter(p=>p.place==='raxt')
  return [...artist.filter(p=>p.featured),...artist.filter(p=>!p.featured)]
}
export function galleryHtml(photos,items,lang='es'){
  return items.map(p=>{
    const label=lang==='en'&&p.en?p.en:p.caption
    return '<button type="button" data-photo="'+photos.indexOf(p)+'" aria-label="'+(lang==='en'?'Enlarge · ':'Ampliar · ')+escapeHTML(label)+'"><img alt="'+escapeHTML(label)+'" decoding="async" loading="lazy" src="'+escapeHTML(p.url)+'"></button>'
  }).join('')
}

// Round up the last partial second so the timer never finishes before the deadline.
export function timeLeft(deadline,now){
  const total=Math.max(0,Math.ceil((deadline-now)/1000))
  return [Math.floor(total/86400),Math.floor(total/3600)%24,Math.floor(total/60)%60,total%60]
    .map(part=>String(part).padStart(2,'0'))
}
