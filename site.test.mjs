import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {videosHtml,paperTracks} from './render.mjs'
import {occasionAt,santaLaugh} from './season.mjs'
import {runInNewContext} from 'node:vm'
const read=path=>readFileSync('dist/'+path,'utf8')
const html=read('index.html')
const profile=read('artista/index.html')
const canonical=doc=>doc.match(/rel="canonical" href="([^"]+)"/)?.[1]

test('El pie omite el acceso al perfil en ambos idiomas',()=>{
  const footer=html.match(/<footer>([\s\S]*?)<\/footer>/)[1]
  assert.doesNotMatch(footer,/Artist profile|Perfil de RAXT|\/artista\//i)
  assert.match(footer,/Loverboy FM/)
})

test('Los saludos solo duran el 24 de diciembre y el primero de enero en Colombia',()=>{
  for(const [day,expected] of [['2026-12-24','christmas'],['2027-01-01','newYear']]){
    const at=Date.parse(day+'T05:00:00Z')
    assert.equal(occasionAt(at-1).name,undefined)
    assert.deepEqual(occasionAt(at),{name:expected,next:at+86400000})
    assert.equal(occasionAt(at+86399999).name,expected)
    assert.equal(occasionAt(at+86400000).name,undefined)
  }
  assert.equal(occasionAt(Date.parse('2027-12-24T18:00Z')).name,undefined)
  assert.ok(existsSync('dist/assets/santa.mp3'))
})

test('La cerradura prepara el sonido y solo el final del mapa activa la risa',async()=>{
  for(const outcome of ['ok','cancel','failed']){
    let starts=0,closed=false
    class AudioContext{
      state='running'
      async resume(){}
      async decodeAudioData(){return {}}
      createBufferSource(){return {connect(){},start(){starts++}}}
      async close(){closed=true}
    }
    const fetch=async path=>{
      assert.equal(path,'assets/santa.mp3')
      if(outcome==='failed')throw Error('offline')
      return {arrayBuffer:async()=>new ArrayBuffer(1)}
    }
    const laugh=runInNewContext('('+santaLaugh.toString()+')()',{window:{AudioContext},fetch})
    await new Promise(resolve=>setImmediate(resolve))
    assert.equal(starts,0)
    if(outcome==='cancel')laugh.stop()
    await laugh.play()
    assert.equal(starts,outcome==='ok'?1:0)
    if(!closed)laugh.stop()
    assert.ok(closed)
  }
  assert.ok(html.includes('if(t<2780)requestAnimationFrame(stretch)\n    else afterMap()'))
  assert.ok(html.includes('}else resize()'))
})

test('La cabecera gótica y la miniatura del periódico dicen RAXT',()=>{
  assert.ok(html.includes('<div class="editor"><h2>RAXT</h2>'))
  assert.ok(html.includes('class="frontPage" aria-hidden="true"><b>RAXT</b>'))
  assert.ok(html.includes('class="colophon"><b>RAXT</b>'))
  assert.ok(html.includes('<h2 id="fmTitle">Loverboy FM</h2>'))
})

test('La pestaña, la vista previa y el nombre del sitio solo dicen RAXT',()=>{
  for(const page of [html,profile]){
    assert.equal(page.match(/<title>(.*?)<\/title>/)?.[1],'RAXT')
    assert.match(page,/<meta property="og:title" content="RAXT">/)
    const metadata=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
    assert.equal(metadata['@graph'].find(node=>node['@type']==='WebSite').name,'RAXT')
  }
})
test('El contador precede a la firma y el origen conserva sus tres botones sin numeración',()=>{
  const fm=html.match(/<section id="loverboy"[^>]*>([\s\S]*?)<\/section>/)[1]
  assert.match(fm,/id="countdown"[\s\S]*<h2 id="fmTitle">Loverboy FM<\/h2>/)
  assert.equal(fm.match(/<b>00<\/b>/g)?.length,4)
  assert.doesNotMatch(html,/id="counter"|#counter\b|01 \/ 03/)
  assert.equal(html.match(/<button data-step="/g)?.length,3)
})

test('Enlaces y mapa del sitio para el dominio del despliegue',()=>{
  const root=canonical(html)
  assert.equal(new URL(root).protocol,'https:')
  assert.equal(canonical(profile),root+'artista/')
  assert.ok(read('sitemap.xml').includes('<loc>'+root+'</loc>'))
  assert.ok(read('sitemap.xml').includes('<loc>'+root+'artista/</loc>'))
  assert.ok(read('robots.txt').includes('Sitemap: '+root+'sitemap.xml'))
})
test('La portada muestra solo el título y Música conserva los créditos',()=>{
  const link=html.match(/<a id="spotlight"[^>]*>[\s\S]*?<\/a>/)[0]
  assert.match(link,/href="https:\/\/open\.spotify\.com\/track\//)
  assert.match(link,/<strong>MI KYLOO<\/strong>/)
  assert.match(html,/<p id="currentSong">MI KYLOO · RAXT<\/p>/)
})
test('Portada, música, temporizador y vinilos',()=>{
  assert.match(profile,/MI KYLOO/i)
  assert.ok(html.includes('deezer.com/mx/artist/135289292'))
  assert.match(html,/id="countdown" data-deadline="2027-03-19T19:00:00-04:00"/)
  assert.equal(html.match(/<figure class="lp">/g)?.length,4)
  assert.equal(html.match(/<figure class="lp" hidden>/g)?.length,3)
  assert.doesNotMatch(html,/Vinilos \/ Serie de 7|Vinyl \/ Series of 7/i)
  assert.match(html,/data-static/)
})
test('Imágenes y tipografías incluidas en el despliegue',()=>{
  const assets=new Set([...html.matchAll(/assets\/[a-zA-Z0-9_-]+\.(?:ttf|jpg|png|webp)/g)].map(m=>m[0]))
  assert.ok(assets.size>30)
  for(const path of assets) assert.ok(existsSync('dist/'+path),path)
})

test('El dominio oficial se usa en las dos páginas y en las vistas previas',()=>{
  const url=new URL(process.env.SITE_URL || 'https://raxt.amplify.app').origin
  assert.equal(canonical(html),url+'/')
  for(const page of [html,profile]) {
    assert.ok(page.includes('property="og:image" content="'+url+'/assets/libro.webp"'))
    assert.ok(page.includes('property="og:url" content="'+canonical(page)+'"'))
  }
})
test('Contacto contiene la suscripción con consentimiento y omite la ubicación del estudio',()=>{
  const contact=html.match(/<section id="contacto"[^>]*>([\s\S]*?)<\/section>/)[1]
  assert.match(contact,/<form id="subscribe" method="post">/)
  assert.match(contact,/type="email"[^>]*required/)
  assert.match(contact,/type="checkbox" required/)
  assert.match(contact,/>Suscribirme<\/button>/)
  for(const doc of [html,profile])assert.doesNotMatch(doc,/class="studio"|__STUDIO__|cita previa|appointment only/i)
})

test('La selección de Spotify coincide con los cuatro primeros lanzamientos de YouTube',()=>{
  const catalog=JSON.parse(html.match(/<script id="catalog" type="application\/json">(.*?)<\/script>/)[1])
  const order=['MI KYLOO','APARTMENT','BVLGARI','PRINCEXXXA 2.0']
  const art=catalog.videos.filter(t=>t.kind==='art')
  const clips=catalog.videos.filter(t=>t.kind==='video')
  for(const entries of [catalog.tracks,art])assert.deepEqual(entries.slice(0,4).map(t=>t.title),order)
  assert.equal(catalog.tracks[3].url,'https://open.spotify.com/track/5Mw4w4ayZ4k7QzMPK4VMqG')
  assert.ok(catalog.tracks[3].artists.includes('PHANTOM AMUK'))
  assert.equal(art[3].playlist,'OLAK5uy_mO_FbLrG2XoRNm_0z8Ylh9dpcjlIRP5R0')
  assert.equal(art[3].id,'gPjzCiexafc')
  assert.equal(new Set(art.map(t=>t.playlist)).size,11)
  assert.equal(art.length,11)
  assert.equal(clips.length,4)
  for(const t of clips)assert.ok(art.some(x=>x.title===t.title))
  const cards=html.match(/<section class="art" [^>]+>([\s\S]*?)<\/section>/)[1]
  assert.equal(cards.match(/data-playlist="/g).length,11)
  for(const t of art)assert.ok(cards.includes('href="https://www.youtube.com/playlist?list='+t.playlist+'"'))
  const stories=JSON.parse(html.match(/<script id="editorial" type="application\/json">(.*?)<\/script>/)[1])
  for(const lang of ['en','es'])assert.ok(stories[lang][order[3]].length>=3)
})

test('Art tracks deja cuatro portadas y agrupa el resto, sin ocultar videoclips',()=>{
  const {videos}=JSON.parse(readFileSync('public/catalog.json','utf8'))
  const art=videos.filter(t=>t.kind==='art')
  assert.match(html,/id="moreArt" aria-expanded="false" aria-controls="artTracks"/)
  for(const lang of ['es','en']){
    const block=videosHtml(videos,lang)
    if(lang==='es')assert.ok(html.includes(block))
    const [clips,cards]=block.split('<h3 id="artTitle">')
    assert.doesNotMatch(clips,/data-extra| hidden/)
    const links=[...cards.matchAll(/<a data-video="([^"]+)"([^>]*)>/g)]
    assert.deepEqual(links.filter(m=>!m[2].includes(' hidden')).map(m=>m[1]),art.slice(0,4).map(t=>t.id))
    assert.deepEqual(links.filter(m=>m[2].includes(' data-extra hidden')).map(m=>m[1]),art.slice(4).map(t=>t.id))
    assert.doesNotMatch(videosHtml(art.slice(0,4),lang),/data-extra/)
  }
})

test('Loverboy conserva sus titulares y el archivo por fecha sin reordenar Spotify',()=>{
  const {tracks}=JSON.parse(html.match(/<script id="catalog" type="application\/json">(.*?)<\/script>/)[1])
  const stories=JSON.parse(html.match(/<script id="editorial" type="application\/json">(.*?)<\/script>/)[1])
  const order=['FACE CARD','APARTMENT','BVLGARI','MI KYLOO','PRINCEXXXA 2.0','GENESSYS','LA YZ','DESAPERCY','STARBOY']
  for(const lang of ['es','en']){
    const list=paperTracks(tracks,stories[lang])
    assert.deepEqual(list.map(t=>t.title),order)
    assert.ok(list.every(t=>stories[lang][t.title].length>1))
    assert.equal(tracks[0].title,'MI KYLOO')
    assert.equal(tracks[3].title,'PRINCEXXXA 2.0')
  }
})

test('Los controles se reducen al mapa, el periódico y los pequeños candados de la tienda',()=>{
  const markup=html.split('<script id="newsletter"')[0]
  assert.doesNotMatch(markup,/id="social"|Developed by|class="[^"]*readmore|class="event lockedShow"|>Locked<|>Bloqueado</)
  assert.equal(markup.match(/class="[^"]*showmap/g)?.length,3)
  assert.equal(markup.match(/<button[^>]*class="[^"]*panel showmap/g)?.length,3)
  assert.equal(markup.match(/shows-lock\.webp/g)?.length,8)
  assert.match(markup,/<div id="dates"><\/div>/)
  assert.equal(markup.match(/class="openpaper/g)?.length,1)
  for(const doc of [html,profile])assert.ok(doc.includes('href="/assets/raxt.svg"'))
  assert.doesNotMatch(read('assets/raxt.svg'),/<rect|<image|black|#000/)
  assert.doesNotThrow(()=>new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]))
})

test('El formulario utiliza la función de la base de su propio despliegue',()=>{
  const config=JSON.parse(html.match(/<script id="newsletter" type="application\/json">(.*?)<\/script>/)[1])
  assert.equal(config.signup,canonical(html)+'#contacto')
  if(process.env.AMPLIFY_BACKEND_URL){
    assert.equal(config.url,new URL(process.env.AMPLIFY_BACKEND_URL).origin+'/rest/rpc/subscribe_raxt')
    assert.ok(config.key&&config.key===process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY)
  }else assert.ok(!config.key&&!config.url)
})
