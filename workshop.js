const el=id=>document.getElementById(id),modal=el('windowBox'),query=el('query'),category=el('category')
const paths={cart:'M2 4h3l3 12h11l3-9H6 M10 20a1 1 0 1 0-2 0 1 1 0 1 0 2 0M20 20a1 1 0 1 0-2 0 1 1 0 1 0 2 0',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',play:'M6 3l14 9L6 21z',save:'M5 3h14v18l-7-5-7 5z',book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',close:'M5 5l14 14M5 19L19 5'}
function icons(){document.querySelectorAll('[data-icon]:not(:has(svg))').forEach(n=>n.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[n.dataset.icon]+'"/></svg>'))}
let saved=[];try{saved=JSON.parse(localStorage.getItem('uno.saves')||'[]')}catch{}
const headings={home:'Project library',videos:'Videos',manuals:'Manuals',saved:'Saved projects'}
const byId=id=>projects.find(x=>x.id===id)
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let mode='home'
for(let name of new Set(projects.map(p=>p.type)))category.add(new Option(name,name))
function shoppingLink(p){
 return p.shopping ? `<a class="shopping" href="guides/${p.id}-shopping.html" target="_blank" rel="noopener" aria-label="Shopping list for ${p.name}" data-icon="cart">Shopping list <span aria-hidden="true">↗</span></a>` : ''
}
function draw(){
 let term=query.value.toLowerCase().trim(),all=projects.filter(p=>(mode!=='saved'||saved.includes(p.id))&&(mode!=='videos'||p.video)&&(!category.value||p.type===category.value)&&[p.name,p.type,p.info].join(' ').toLowerCase().includes(term))
 el('feature').hidden=mode!=='home'||!!term||!!category.value
 el('count').innerHTML=(term||category.value?'Results':mode==='home'?'All projects':mode==='manuals'?'Step-by-step guides':mode==='videos'?'Watch with Uno':'Saved on this device')+'<small>'+all.length+'</small>'
 el('tiles').innerHTML=all.map(p=>`<article class="card"><button class="front" data-${mode==='videos'?'video':'open'}="${p.id}"><img alt="" class="${p.pdf?'':'model'}" src="media/${p.image}"><span>${p.type}</span><strong>${p.name}</strong><small>${p.steps} steps · 3D guide${p.video?' · Video':''}</small></button>${shoppingLink(p)}<button class="save" aria-label="Save ${p.name}" data-icon="save" data-save="${p.id}" aria-pressed="${saved.includes(p.id)}"></button></article>`).join('')||'<div class="message"><p>'+(mode==='saved'&&!saved.length?'Use the bookmark on a project to save it here.':'No matches. Try another category or search.')+'</p><button data-reset>Show all projects</button></div>'
 icons()
}
function openItem(p,film){
 let links=`<a class="primary" href="guides/${p.id}.html" target="_blank" rel="noopener" data-icon="book">Open 3D guide ↗</a>`+(p.pdf?`<a href="guides/${p.id}.pdf" target="_blank" rel="noopener">Printable PDF ↗</a>`:'')
 links+=shoppingLink(p)
 let image=`<img alt="" class="banner ${p.pdf?'':'model'}" src="media/${p.image}">`
 let vid=film?`<video id="lesson" controls autoplay playsinline preload="metadata" src="media/${p.video}"><track kind="subtitles" src="media/${p.captions}" srclang="en" label="English"></video>`:''
 el('display').innerHTML=(film?vid:image)+`<div class="info"><span class="eyebrow">${p.type} / ${film?'VIDEO LESSON':p.steps+' GUIDE STEPS'}</span><h2 id="modalTitle">${p.name}</h2>`+(film?`<div class="chapters">${p.chapters.map(([t,name])=>`<button data-seek="${t}">${time(t)} &nbsp; ${name}</button>`).join('')}</div><br>`:`<p>${p.info}</p>`)+`<div class="buttons">${links}${!film&&p.video?'<button data-video="'+p.id+'" data-icon="play">Watch video</button>':''}</div></div>`
 modal.setAttribute('aria-labelledby','modalTitle');icons();if(!modal.open)modal.showModal();modal.scrollTop=0
 if(film){let v=el('lesson');v.ontimeupdate=()=>document.querySelectorAll('[data-seek]').forEach((b,i)=>b.classList.toggle('on',v.currentTime>=+b.dataset.seek&&v.currentTime<(p.chapters[i+1]?.[0]??Infinity)))}
}
function route(){
 if(modal.open)modal.close()
 mode=Object.keys(headings).includes(location.hash.slice(1))?location.hash.slice(1):'home'
 el('heading').textContent=headings[mode];document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+mode))
 query.value=category.value='';draw();window.scrollTo(0,0)
}
modal.onclose=()=>el('display').replaceChildren()
document.onclick=e=>{
 if(e.target.closest('nav a.active')){e.preventDefault();route();return}
 let n=e.target.closest('button')
 if(e.target===modal||n?.classList.contains('close')){modal.close();return}
 if(!n)return
 let d=n.dataset
 if(d.save){saved=saved.includes(d.save)?saved.filter(x=>x!==d.save):[...saved,d.save];try{localStorage.setItem('uno.saves',JSON.stringify(saved))}catch{}draw()}
 if(d.video)openItem(byId(d.video),true)
 if(d.open)openItem(byId(d.open),false)
 if(d.seek){let v=el('lesson');v.currentTime=+d.seek;v.play().catch(()=>{})}
 if('reset'in d){location.hash='home';route()}
}
window.onhashchange=route;query.oninput=draw;category.onchange=draw;route()
