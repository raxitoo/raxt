import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const read=path=>readFileSync('dist/'+path,'utf8')
const html=read('index.html')
const profile=read('artista/index.html')
const canonical=doc=>doc.match(/rel="canonical" href="([^"]+)"/)?.[1]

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
