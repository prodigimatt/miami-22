const $=s=>document.querySelector(s), grid=$('main'), modal=$('dialog'), tabs=$('#dates')
const key='prodigi-miami-2022', day=p=>(p[1]=='Nov'?'November':p[1])+' '+p[2]
const stamp=p=>Date.parse(day(p)+', 2022')
const items=[...photos].sort((a,b)=>stamp(a)-stamp(b)||a[3].localeCompare(b[3]))
const dates=[...new Set(items.map(day))]
let current=-1
const covers=[
 [190,40,'Morning fieldwork'],
 [272,40,'Route running and strength work'],
 [452,35,'Catching drills'],
 [22,40,'Practice in pads'],
 [93,40,'Fourth of July workout'],
 [573,40,'One-on-one drills'],
 [626,36,'On the practice field'],
 [662,35,'Receiver training'],
 [768,38,'Training camp'],
 [804,40,'After practice'],
 [842,40,'Back in uniform'],
 [879,48,'Game night in Miami'],
 [156,45,'End zone celebration'],
 [164,42,'Poolside recovery']
]
dates.forEach((d,i)=>{
 const [id,y,label]=covers[i]
 const card=document.createElement('a')
 card.className='card'
 card.href='#'+d.toLowerCase().replace(' ','-')
 card.innerHTML='<img loading="lazy" src="photos/'+id+'.jpg" alt="" style="object-position:center '+y+'%"><b>'+d+'</b><span>'+label+'</span>'
 tabs.append(card)
})
let fav=new Set(),only=false,list=[],pos=0
try{fav=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
for(const id of fav)if(!photos.some(p=>p[0]===id))fav.delete(id)
function render(){
 list=items.filter(p=>only?fav.has(p[0]):day(p)===dates[current])
 const inside=only||current>=0
 document.body.classList.toggle('inside',inside)
 tabs.hidden=inside
 grid.hidden=!inside
 $('#return').hidden=!inside
 $('#heading').textContent=only?'Favorites':inside?dates[current]+', 2022':'Photo galleries'
 $('footer a').href=inside?'#gallery':'#top'
 $('footer a').textContent=inside?'← All dates':'Back to top ↑'
 $('#number').textContent=fav.size
 $('#saved').setAttribute('aria-pressed',only)
 let html=''
 for(const d of dates){
  const group=list.filter(p=>day(p)==d)
  if(!group.length)continue
  if(only)html+='<h2>'+d+', 2022</h2>'
  let row=[],ratio=0
  const target=innerWidth<700?1.52:Math.max(2.6,Math.min(6,innerWidth/350))
  for(const p of group){
   row.push(p);ratio+=p[4]/p[5]
   if(ratio<target-.35&&p!==group.at(-1))continue
   html+='<div class="row" style="width:'+Math.min(100,100*ratio/(target-.35))+'%">'
   for(const photo of row){
    const [id,m,n,name,w,h]=photo
    html+='<div class="tile" style="flex:'+w/h+';aspect-ratio:'+w+'/'+h+'"><button class="view" data-open="'+list.indexOf(photo)+'"><img loading="lazy" decoding="async" src="thumbs/'+id+'.jpg" alt="Miami, '+d+' — photo '+(list.indexOf(photo)+1)+'"></button><button class="heart" data-id="'+id+'" aria-label="Favorite photo" aria-pressed="'+fav.has(id)+'"><svg><use href="#heart"/></svg></button></div>'
   }
   html+='</div>';row=[];ratio=0
  }
 }
 grid.innerHTML=html||'<p>Choose the heart on a photo to save it here. Favorites stay in this browser.</p>'
}
function route(){
 if(modal.open)modal.close()
 const was=current
 current=Array.from(tabs.children).findIndex(a=>a.hash===location.hash)
 only=location.hash==='#favorites'
 render()
 if(current>=0||only||location.hash==='#top'||!location.hash)window.scrollTo(0,0)
 else if(was>=0)tabs.children[was].scrollIntoView({block:'center'})
 else $('#gallery').scrollIntoView()
}
window.addEventListener('hashchange',route)
$('#saved').onclick=()=>location.hash=only?'gallery':'favorites'
function toggle(id){
 fav.has(id)?fav.delete(id):fav.add(id)
 try{localStorage.setItem(key,JSON.stringify([...fav]))}catch{}
 $('#number').textContent=fav.size
 $('[data-id="'+id+'"]')?.setAttribute('aria-pressed',fav.has(id))
 $('#save').setAttribute('aria-pressed',fav.has(id))
 if(only&&!modal.open)render()
}
function show(i){
 pos=(i+list.length)%list.length
 const p=list[pos],id=p[0]
 $('#large').src='photos/'+id+'.jpg'
 $('#large').alt=day(p)+' — '+p[3]
 $('#caption').textContent=day(p)+', 2022   •   '+p[3]
 $('#counter').textContent=(pos+1)+' / '+list.length
 $('#download').href='https://github.com/prodigimatt/miami-22/releases/download/originals/'+id+'.jpg'
 if(location.protocol!=='file:') $('#download').download=p[3]
 $('#save').setAttribute('aria-pressed',fav.has(id))
 if(!modal.open)modal.showModal()
}
grid.onclick=e=>{
 const b=e.target.closest('button')
 if(b)b.dataset.id!==undefined?toggle(b.dataset.id):show(+b.dataset.open)
}
$('#save').onclick=()=>toggle(list[pos][0])
$('#closeViewer').onclick=()=>modal.close()
modal.onclose=()=>{if(only)render()}
$('#prev').onclick=()=>show(pos-1)
$('#next').onclick=()=>show(pos+1)
modal.onkeydown=e=>{
 if(e.key==='ArrowRight')show(pos+1)
 if(e.key==='ArrowLeft')show(pos-1)
}
let start
modal.ontouchstart=e=>start=e.touches[0].clientX
modal.ontouchend=e=>{
 let dx=e.changedTouches[0].clientX-start
 if(Math.abs(dx)>55)show(pos-Math.sign(dx))
}
let timer
window.onresize=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!modal.open)render()},200)}
route()
