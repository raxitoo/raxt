import fs from 'node:fs'
import * as render from './render.mjs'
const read=f=>fs.readFileSync(f,'utf8')
const data=JSON.parse(read('public/catalog.json')),geo=JSON.parse(read('public/map.json'))
const {links,tracks,videos}=data
const featured=render.featuredRelease(data)
const json=v=>JSON.stringify(v).replaceAll('<','\\u003c')
const tpl=read('index.template')
const logo=read('logo.html')
const lock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 1 1 10 0v3M12 15v2.1"/></svg>'
function packageLP(i){
 const number=String(i+1).padStart(2,'0')
 const hidden=i>=4?' hidden':''
 return '<figure class="lp"'+hidden+'><button type="button" class="pack" data-lp="'+number+'" aria-label="Ver vinilo '+number+'" aria-pressed="false" aria-describedby="lock'+number+'"><span class="disc"><em>loverboy</em></span><span class="sleeve"><span>Loverboy</span><i></i></span></button><figcaption>LP '+number+' <small id="lock'+number+'">'+lock+' <span data-en="Locked">Bloqueado</span></small></figcaption></figure>' 
}
const studio = process.env.STUDIO_ADDRESS?.trim() || "Orlando, FL"
const parts={
STUDIO:render.escapeHTML(studio),
PHOTOS:render.galleryHtml(data.photos,render.artistPhotos(data.photos).slice(0,4)),
VALLEY:'<svg viewBox="40 61 125 115" aria-hidden="true">'+['86219','86749','86755','86760'].map(code=>'<path d="'+geo.places[code].path+'"/>').join('')+'<circle cx="95.2" cy="102" r="2.8"/></svg>', 
SEO:json({'@context':'https://schema.org','@type':'Person',name:'RAXT',alternateName:['Loverboy','H Luis Enriquez Narvaez'],jobTitle:'Artista, compositor y productor',sameAs:Object.values(links),image:'assets/libro.webp',homeLocation:{'@type':'Place',name:'San Pedro, Colón, Putumayo, Colombia'}}),
CSS:read('site.css'),HEART:read('heart.html'),LOGO:logo,SYMBOLS:read('social.html'),SPOTIFY:links.Spotify,DEEZER:links.Deezer,APPLE:links['Apple Music'],YOUTUBE:links.YouTube,IG:links.Instagram,
MAP:'<svg viewBox="0 0 1000 630" aria-hidden="true"><path d="'+geo.outline+'"/><circle cx="95.2" cy="102" r="17"/><path class="leader" d="M96 102L177 22H217"/><text x="230" y="36">San Pedro</text></svg>',
FIRST:render.escapeHTML(tracks.find(t=>t.title==='STARBOY').url),LATEST:render.escapeHTML(featured.url),ART:featured.cover,FEATURED:render.escapeHTML(featured.title+' · '+featured.artists.join(', ')),
TRACKS:render.tracksHtml(tracks),VIDEOS:render.videosHtml(videos),DATES:render.showHtml(data.shows),
SOCIAL:Object.entries(links).map(([k,v])=>render.ext(v,k)).join(''),
ICONS:[4,3,5,1,0,2].map(i=>{const [k,v]=Object.entries(links)[i];return '<a href="'+v+'" aria-label="'+k+'" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#ico'+i+'"/></svg></a>'}).join(''),
STRIP:('<div>'+('<span>Putumayo &nbsp; ✦ &nbsp; RAXT &nbsp; ✦ &nbsp; Loverboy &nbsp; ✦ &nbsp; La Nueva Gerencia &nbsp; ✦ &nbsp; </span>').repeat(4)+'</div>').repeat(2),
DISCS:Array.from({length:7},(_,i)=>packageLP(i)).join(''),
DATA:json(data),GEO:json(geo),STORIES:json({es:JSON.parse(read('public/chronicles.json')),en:JSON.parse(read('public/chronicles.en.json'))}),
JS:Object.values(render).map(f=>f.toString()).join('\n')+'\n'+read('site.js')
}
let html=tpl.replace(/__([A-Z]+)__/g,(_,k)=>{if(!(k in parts))throw Error(k);return parts[k]})
fs.writeFileSync('public/index.html',html)
if(process.argv.includes('--standalone')){
  const embedded=html.replace('<body class="locked">','<body class="locked" data-standalone>').replace(/assets\/[a-zA-Z0-9_-]+\.(ttf|jpg|png|webp)/g,(file,ext)=>'data:'+({ttf:'font/ttf',jpg:'image/jpeg',png:'image/png',webp:'image/webp'}[ext])+';base64,'+fs.readFileSync('public/'+file).toString('base64'))
  fs.writeFileSync('../RAXT-v6.html',embedded)
}
