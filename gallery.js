const $=s=>document.querySelector(s), grid=$('main'), modal=$('dialog'), tabs=$('#dates')
const key='prodigi-miami-2022', day=p=>(p[1]=='Nov'?'November':p[1])+' '+p[2]
const stamp=p=>Date.parse(day(p)+', 2022')
const items=[...photos].sort((a,b)=>stamp(a)-stamp(b)||a[3].localeCompare(b[3]))
const dates=[...new Set(items.map(day))]
let current=0
dates.forEach((d,i)=>{
 const btn=document.createElement('button')
 btn.textContent=d.slice(0,3)+' '+d.split(' ')[1]
 btn.id='day'+i
 btn.setAttribute('role','tab')
 btn.setAttribute('aria-controls','panel')
 btn.setAttribute('aria-label',d+', 2022')
 btn.onclick=()=>{current=i;only=false;filter()}
 btn.onkeydown=e=>{
  const to={ArrowRight:(i+1)%dates.length,ArrowLeft:(i+dates.length-1)%dates.length,Home:0,End:dates.length-1}[e.key]
  if(to!==undefined){e.preventDefault();tabs.children[to].focus();tabs.children[to].click()}
 }
 tabs.append(btn)
})
let fav=new Set(),only=false,list=[],pos=0
try{fav=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
for(const id of fav)if(!photos.some(p=>p[0]===id))fav.delete(id)
function render(){
 list=items.filter(p=>only?fav.has(p[0]):day(p)===dates[current])
 Array.from(tabs.children).forEach((btn,i)=>{
  btn.setAttribute('aria-selected',!only&&i===current)
  btn.tabIndex=i===current?0:-1
 })
 grid.setAttribute('aria-labelledby',only?'saved':'day'+current)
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
function filter(){render();$('#gallery').scrollIntoView()}

$('#saved').onclick=()=>{only=!only;filter()}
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
render()
if(location.protocol==='file:'){
 const link=$('#download')
 link.target='_blank'
 link.rel='noopener'
 link.setAttribute('aria-label','Open original image in a new tab')
 link.title='Open original image to save it'
 link.querySelector('path').setAttribute('d','M10 5H4v15h15v-6M12 12 21 3m-8 0h8v8')
 link.querySelector('.label').textContent='Open original'
}
