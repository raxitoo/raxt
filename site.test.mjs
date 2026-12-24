import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {escapeHTML} from './render.mjs'
const read=path=>readFileSync('dist/'+path,'utf8')
const html=read('index.html')
const profile=read('artista/index.html')
const canonical=doc=>doc.match(/rel="canonical" href="([^"]+)"/)?.[1]

test('Enlaces y mapa del sitio para el dominio del despliegue',()=>{
  const root=canonical(html)
  assert.equal(new URL(root).protocol,'https:')
  assert.equal(canonical(profile),root+'artista/')
  assert.ok(read('sitemap.xml').includes('<loc>'+root+'</loc>'))
  assert.ok(read('sitemap.xml').includes('<loc>'+root+'artista/</loc>'))
  assert.ok(read('robots.txt').includes('Sitemap: '+root+'sitemap.xml'))
})
test('Portada, música, temporizador y vinilos',()=>{
  assert.match(html,/MI KYLOO · RAXT/i)
  assert.match(profile,/MI KYLOO/i)
  assert.ok(html.includes('deezer.com/mx/artist/135289292'))
  assert.match(html,/id="countdown" data-deadline="2027-03-19T19:00:00-04:00"/)
  assert.equal(html.match(/<figure class="lp">/g)?.length,4)
  assert.equal(html.match(/<figure class="lp" hidden>/g)?.length,3)
  assert.match(html,/data-static/)
  assert.match(html,/id="subscribe" hidden/)
  assert.ok(!html.includes('__STUDIO__'))
  assert.match(html,/Solo con cita previa/)
  assert.ok(!profile.includes('class="studio"'))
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
test('La dirección del estudio es configurable y solo aparece en Contacto',()=>{
  const place=escapeHTML(process.env.STUDIO_ADDRESS?.trim() || 'Orlando, FL')
  assert.ok(html.includes('<span>'+place+'</span>'))
  assert.ok(!profile.includes('<span>'+place+'</span>'))
})
