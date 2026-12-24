import './build.mjs'
import {mkdirSync,readFileSync,writeFileSync,cpSync,rmSync} from 'node:fs'
import {escapeHTML,ext,featuredRelease} from './render.mjs'
const url = new URL(process.env.SITE_URL || 'https://raxt.amplify.app')
if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('SITE_URL debe ser el origen HTTPS del sitio')
const base=url.origin+'/', artist=base+'artista/', photo=base+'assets/libro.webp'
const read=f=>readFileSync('public/'+f,'utf8')
const catalog=JSON.parse(read('catalog.json'))
const featured=featuredRelease(catalog)
const headline='RAXT · Música, videos y biografía oficial'
const description='RAXT, también conocido como Loverboy, es un artista, compositor y productor de San Pedro, Putumayo. Escucha Mi Kyloo, mira los videos y lee su historia.'
const person={'@type':'Person','@id':base+'#raxt',name:'RAXT',alternateName:['Loverboy','H Luis Enriquez Narvaez'],url:base,image:photo,description,jobTitle:'Artista, compositor y productor',homeLocation:{'@type':'Place',name:'San Pedro, Colón, Putumayo, Colombia'},sameAs:Object.values(catalog.links)}
function meta(href,title){
 const page={'@type':href===artist?'ProfilePage':'WebPage',url:href,name:title,description,inLanguage:'es-CO',mainEntity:person}
 const song={'@type':'MusicRecording',name:featured.title,url:featured.url,image:base+featured.cover,byArtist:{'@id':person['@id']}}
 const graph={'@context':'https://schema.org','@graph':[page,song]}
 return '<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+href+'"><meta property="og:url" content="'+href+'"><meta property="og:image" content="'+photo+'"><meta property="og:description" content="'+description+'"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>'
}
rmSync('dist',{recursive:true,force:true})
mkdirSync('dist/artista',{recursive:true})
cpSync('public/assets','dist/assets',{recursive:true})
const html=read('index.html')
  .replace(/<script type="application\/ld\+json">.*?<\/script>/,()=>meta(base,headline))
  .replace('<body class="locked">','<body class="locked" data-static>')
  .replace('<form id="subscribe">','<form id="subscribe" hidden>')
  .replace('<div class="footerLinks">','<div class="footerLinks"><a href="/artista/" data-en="Artist profile">Perfil de RAXT</a>')
  .replace('<title>RAXT — San Pedro, Putumayo</title>','<title>'+headline+'</title>')
writeFileSync('dist/index.html',html)
const profile=html.match(/<section id="bio"[^>]*>([\s\S]*?)<button/)[1].replace('class="reveal"','class="lead"')
const releases=[featured,...catalog.tracks.filter(t=>t!==featured)].map(t=>'<li>'+ext(t.url,t.title)+'<span>'+escapeHTML(t.artists.join(' · '))+'</span></li>').join('')
const links=Object.entries(catalog.links).map(([name,href])=>ext(href,name)).join(' ')
const title='RAXT, Loverboy de San Pedro, Putumayo · Perfil oficial'
writeFileSync('dist/artista/index.html',`<!doctype html>
<html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}"><meta property="og:title" content="${title}">${meta(artist,title)}
<style>@font-face{font-family:Archivo;src:url(/assets/archivo.ttf);font-weight:100 900;font-stretch:62% 125%;font-display:swap}
*{box-sizing:border-box}body{color:#faf9f6;background:#070707;font:400 1rem/1.55 Archivo,sans-serif;margin:0 auto;padding:4vw 5vw 10vh;max-width:1440px}nav,footer,li{display:flex;gap:1rem;flex-wrap:wrap;align-items:center}nav{justify-content:space-between;margin-bottom:6vh}a{color:#ffcf1e;text-decoration:none}a:hover,a:focus-visible{text-decoration:underline}nav a,footer a,.label{font-size:.93rem;font-weight:750;text-transform:uppercase}
main{display:grid;grid-template-columns:1fr 1fr;gap:5vw}img{width:100%}h1,h2{font-weight:900;font-stretch:75%;font-size:clamp(5rem,13vw,12rem);line-height:.9;letter-spacing:-.04em;margin:.1em 0 .2em}h2{font-size:clamp(2.3rem,6vw,6rem);text-transform:uppercase;margin-top:.8em}.lead{font-weight:600;font-size:clamp(1.3rem,2.3vw,2rem);line-height:1.22}.bioNotes{color:#ddd}ul{list-style:none;padding:0}li,footer{padding:1rem 0;border-top:1px solid #fff4}li a{font-weight:800}li span{color:#ccc}footer{margin-top:2rem}@media(max-width:720px){main{display:block}img{margin-bottom:2rem}nav{margin:1rem 0 2rem}}</style></head>
<body><nav><a href="/">RAXT</a><a href="/#musica">Música</a><a href="/#videos">Videos</a><a href="/#contacto">Contacto</a></nav>
<main><div><img src="/assets/libro.webp" width="1254" style="height:auto" alt="RAXT con un libro sobre la cabeza"></div><article><h1>RAXT</h1>${profile}<a href="/#periodico">Leer la crónica en Loverboy</a></article></main>
<h2>Lanzamientos</h2><ul>${releases}</ul><footer>${links}</footer></body></html>`)
writeFileSync('dist/robots.txt','User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n')
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[base,artist].map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>\n')
