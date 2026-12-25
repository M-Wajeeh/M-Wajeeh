// Run node scripts/landscape.cjs from the repository root. No dependencies.
const fs = require('node:fs')
const {PI,sin,cos,round} = Math
const dir = 'assets/landscape'
fs.mkdirSync(dir,{recursive:true})

function ridge(v,t) {
  const y = u => round(166 + v*82 - sin(PI*u)**1.15 * (
    66 + 60*cos(u*7+2*v+0.48*sin(t+v*4)+1.5) +
    20*sin(14*u-4*v+t) + 14*cos(t+u*4+v*8)))
  // Uniform samples keep the path commands identical across frames.
  return "M"+Array.from({length:51},(_,i)=>8*i+" "+y(i/50)).join(" ")
}

for(const mode of ['light','dark']){
  const [ink,muted,edge,blue]=mode==='light'
    ? ['#1f2328','#59636e','#d1d9e0','#0969da']
    : ['#f0f6fc','#b5bec8','#3d444d','#58a6ff']
  function write(name,width,height,body) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="${ink}" font-family="Arial, sans-serif">
${body}
</svg>\n`
    fs.writeFileSync(`${dir}/${name}-${mode}.svg`,svg)
  }
  let lines=''
  for(let j=0;j<=40;j++){
    const frames=Array.from({length:13},(_,k)=>ridge(j/40,k*PI/6))
    lines+=`<path opacity="${(0.28+j*.65/40).toFixed(3)}" d="${frames[0]}"><animate attributeName="d" dur="6s" repeatCount="indefinite" values="${frames.join(';')}"/></path>\n`
  }
  write('header',800,286,`<style>@media(prefers-reduced-motion:reduce){#moving{display:none}#still{display:inline}}</style>
<text x="3" y="60" font-family="monospace" font-size="13" letter-spacing=".5" fill="${muted}">AI ENGINEERING   /   ISLAMABAD, PK</text>
<g font-size="48" font-weight="700" letter-spacing="-1.5">
<text x="1" y="122">AI agents &amp;</text><text x="1" y="173">ML pipelines</text></g>
<g font-size="19"><text x="3" y="215">I build tools that search documents,</text>
<text x="3" y="242">cite sources and predict intent.</text></g>
<g transform="translate(391 0)" stroke="${ink}" stroke-width="1.15" fill="none">
<g id="moving">${lines}</g>
<g id="still" display="none">${lines.replace(/<animate[^>]+\/>/g,'')}</g></g>
<path d="M3 285H797" stroke="${edge}"/>`)
  function card(id,title,a,b,tags){
    write(id,388,164,`<rect x="1" y="1" width="386" height="162" rx="10" stroke="${edge}" fill="none"/>
<text x="20" y="39" fill="${blue}" font-size="20" font-weight="bold">${title}</text>
<path d="M345 39l13 -13m-11 0h11v11" fill="none" stroke="${blue}" stroke-width="1.6"/>
<g font-size="16"><text x="20" y="73">${a}</text><text x="20" y="96">${b}</text></g>
<text x="20" y="135" fill="${muted}" font-size="14">${tags}</text>`)
  }
  card('rag','RAG Insight Engine','Compare retrieval methods and trace','answers back to their sources.','ChromaDB   ·   Embeddings')
  card('pulse','PurchasePulse','Predict purchase intent and track','model performance across runs.','XGBoost   ·   FastAPI   ·   MLflow')
}
