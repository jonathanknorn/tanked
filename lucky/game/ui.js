'use strict';


const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const icons={
  play:'<path fill="currentColor" d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z"/>',
  pause:'<path stroke-width="5" d="M7 5V19M17 5V19"/>',
  full:'<path d="M9 4H4V9M15 4H20V9M20 15V20H15M9 20H4V15"/>',
  leave:'<path d="M4 9H9V4M15 4V9H20M15 20V15H20M4 15H9V20"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20V18C2 12 16 12 16 18V20M16 5A3.5 3.5 0 0 1 16 11.6M18 14Q22 15 22 19"/>',
  gear:'<path d="M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5Z"/><circle cx="12" cy="12" r="3.2"/>',
  plus:'<path d="M5 12H19M12 5V19" stroke-width="3"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9C9 5 16 5 15 9C15 11 12 11 12 14M12 17V17.1"/>',
  edit:'<path d="M4 15L16 3L21 8L9 20L3 21Z M13 6L18 11"/>',
  bin:'<path d="M4 6H20M6 6L7 21H17L18 6M10 6V3H14V6M10 10V17M14 10V17"/>',
  close:'<path d="M6 6L18 18M6 18L18 6"/>',
  next:'<path d="M9 5L16 12L9 19"/>',
  upload:'<path d="M12 15V3M7 8L12 3L17 8M4 15V21H20V15"/>',
  check:'<path stroke-width="3" d="M4 13L10 19L21 5"/>',
  shuffle:'<path d="M3 18C12 18 10 6 18 6H21M17 2L21 6L17 10M3 6Q7 6 9 9M14 15Q16 18 21 18M17 14L21 18L17 22"/>',
  score:'<path d="M7 4H17V9C17 17 7 17 7 9Z M7 6H3Q3 12 8 12M17 6H21Q21 12 16 12M12 15V20M8 21H16"/>'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const colors=['#ff715e','#29e796','#ffbe27','#b37bff','#39cbff','#ff64b1','#c4f657','#4e74ff','#fa9b51','#71f4ec','#ff504e','#ec91ff']
const faceNames=['Bläckfisk','Krabba','Svärdfisk','Blåsfisk','Haj','Clownfisk','Sjöhäst','Manet','Sköldpadda','Hummer','Val','Fjärilsfisk']
const examples=['Mira','Sam','Alex','Noa'].map((name,i)=>({name,id:i+1,active:true,face:[0,1,2,3][i],color:colors[i],photo:''}))
let players=examples,nextId=5,settings={...C.initial},tab='players',mode='home',current=null,previous=-1
let draft={face:0,photo:'',name:''},lastTime=0,carry=0,toastTimer,loading=false
const historyTotals=new Map()
function totals(){
  const list=new Map(historyTotals)
  for(const p of current.players)list.set(p.id,p)
  return rank([...list.values()],true)
}
function releaseButton(){
  $('#release').hidden=mode!=='play'||current.phase!=='ready'||current.settings.automatic
}
const seed=()=>Math.floor(Math.random()*4294967296)
const backgroundRandom=rng(seed()),canvas=$('#game'),water=new Water($('#water')),modal=$('#modal')
const badgeURLs=beads.map(set=>set.map(b=>b.toDataURL()))
const badgeURL=i=>badgeURLs[Number(settings.floats)][i]
const active=()=>players.filter(p=>p.active).length
const availableFace=()=>faces.findIndex((_,i)=>!players.some(p=>!p.photo&&p.face===i))
const nextColor=()=>colors.find(c=>!players.some(p=>p.color===c))||'hsl('+((nextId*137.508)%360)+' 85% 65%)'
function notify(msg){
  $('#toast').textContent=msg;$('#toast').hidden=false
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3600)
}
function updateFull(){
  const full=document.fullscreenElement||document.webkitFullscreenElement
  const labelText=full?'Avsluta fullskärm':'Fullskärm',btn=$('#fullscreen')
  btn.setAttribute('aria-label',labelText);btn.title=labelText
  btn.innerHTML=icon(full?'leave':'full')
  resize()
}
async function toggleFull(){
  const root=document.documentElement
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(document.webkitFullscreenElement)await document.webkitExitFullscreen()
    else if(root.requestFullscreen)await root.requestFullscreen()
    else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen()
    else notify('Webbläsaren saknar fullskärmsläge. Spelet fortsätter i fönsterläge.')
  }catch{notify('Fullskärm är inte tillgänglig här. Spelet fortsätter i fönsterläge.')}
  updateFull()
}
function resize(){
  const width=Math.min(2880,Math.max(800,Math.round(canvas.clientWidth*devicePixelRatio)))
  if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*9/16);render(canvas,current)}
}
function switchMode(m,page='players'){
  mode=m;tab=page;document.body.className=m
  const parent=m==='play'?$('#stage'):document.body
  parent.append($('#tools'))
  $('#menu').hidden=m==='play';$('#brand').hidden=m!=='home';$('#pause').hidden=m!=='play'
  if(m==='result')for(const p of current.players)historyTotals.set(p.id,{...p})
  releaseButton()
  updateFull()
  if(m!=='play')panel()
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
  lastTime=performance.now()
}
function syncValidity(){
  const invalid=Object.keys(validate(settings)).length>0
  const problem=mode==='paused'?'':invalid?'Kontrollera värdena under Inställningar.':!active()?'Lägg till minst en aktiv spelare.':''
  $('#primary').setAttribute('aria-disabled',String(Boolean(problem)||loading))
  $('#blocking').hidden=!problem||(!active()&&!invalid&&tab==='players'&&!players.length)||(invalid&&tab==='settings')
  $('#blocking').textContent=problem
}
function panel(){
  if(!draft.picked&&availableFace()>=0)draft.face=availableFace()
  const keep=new Set([...players,draft,...(current?.players||[])].map(p=>p.photo))
  for(const key of photos.keys())if(!keep.has(key))photos.delete(key)
  const pause=mode==='paused',result=mode==='result'
  const allRounds=tab==='totals'
  const head=$('#heading')
  $('#backHome').hidden=!result
  $('#lastRound').hidden=mode!=='home'||!current
  $('#emblem').hidden=!result
  $('#panel').dataset.view=tab
  head.hidden=mode==='home'
  head.innerHTML=mode==='home'?'':`<h2>${allRounds?'Totalställning':pause?'Rundan är pausad':tab==='score'?'Rundans resultat':'Nästa runda'}</h2>${allRounds?(pause?'<p>Inklusive pågående runda</p>':''):tab==='settings'?'<p>Ikonvalen gäller direkt och resten från nästa runda.</p>':tab==='players'?'<p>Gäller från nästa runda</p>':''}`
  const tabs=[['players','users','Spelare'],['settings','gear','Inställningar']]
  if(result)tabs.length=0
  if(pause||result)tabs.unshift(['totals','score','Totalt'])
  if(result)tabs.unshift(['score','score','Rundan'])
  $('#tabs').innerHTML=tabs.map(([id,s,label])=>`<button data-tab="${id}" aria-pressed="${tab===id}">${label}</button>`).join('')
  for(const el of all('[data-tab]'))el.onclick=()=>{tab=el.dataset.tab;panel()}
  $('#content').innerHTML=''
  if(tab==='players')playerPanel()
  if(tab==='settings')settingsPanel()
  if(tab==='score'||allRounds){
    const list=allRounds?totals():rank(current.players)
    $('#content').innerHTML=`<div id="score">${list.map(p=>`<div class="scoreline">${avatar(p,false)}<span class="name strong">${safe(p.name)}</span><strong>${allRounds?p.total:p.score} poäng</strong></div>`).join('')}</div>`
  }
  $('#content').scrollTop=0
  $('#primary').innerHTML=icon('play')+(pause?'Fortsätt rundan':result?'Ny runda':'Starta rundan')
  syncValidity()
}
function avatar(p,edit=true){
  const tagName=edit?'button':'div'
  return `<${tagName} class="avatar" style="--ring:${p.color||nextColor()}" ${edit?`type="button" data-face="${p.id||0}" aria-label="Byt bild${p.name?' för '+safe(p.name):''}"`:''}><img alt="" src="${p.photo||faces[p.face].src}">${edit?'<b>'+icon('edit')+'</b>':''}</${tagName}>`
}
function playerPanel(){
  const maxed=active()>=C.maxPlayers

  $('#content').innerHTML=`
    <div class="add" ${maxed?'hidden':''}><input type="text" id="name" autocomplete="off" placeholder="Spelarens namn" aria-label="Spelarens namn" value="${safe(draft.name)}">
    <button class="aqua" id="add" title="Lägg till spelare" aria-label="Lägg till spelare">${icon('plus')}</button></div>
    <p role="alert" class="error" id="playerError"></p>
    <div id="roster">${players.map(p=>`<div class="person ${p.active?'':'inactive'}">${avatar(p)}
      <button class="name editname" title="Ändra namn" data-rename="${p.id}">${safe(p.name)}</button><button class="toggle" role="switch" aria-checked="${p.active}" aria-label="${p.active?'Inaktivera':'Aktivera'} ${safe(p.name)}" data-toggle="${p.id}"></button>
      <button class="remove" aria-label="Ta bort ${safe(p.name)}" data-remove="${p.id}">${icon('close')}</button></div>`).join('')}</div>
    ${players.length?'':'<p class="empty">Lägg till 1–12 spelare. Tryck på ett namn eller en bild för att ändra den.</p>'}`
  for(const el of all('[data-rename]'))el.onclick=()=>{
    const player=players.find(p=>p.id===Number(el.dataset.rename))
    showDialog('Ändra namn','<input id="newName" type="text" aria-label="Nytt namn" autocomplete="off" value="'+safe(player.name)+'"><p class="error" id="editError" role="alert"></p>'+buttons)
    const input=$('#newName')
    input.select()
    actions(()=>{
      const val=input.value.trim().normalize('NFC')
      if(!/[^\s\p{C}\p{M}\u2800\u3164\u115f\u1160\uffa0]/u.test(val))return $('#editError').textContent='Ange ett namn.'
      if(players.some(p=>p!==player&&compact(p.name)===compact(val)))return $('#editError').textContent='Namnet används redan.'
      player.name=val
      modal.close();refreshRoster()
    })
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#save').click()}
  }
  $('#name').oninput=e=>{draft.name=e.target.value;$('#playerError').textContent=''}
  $('#name').onkeydown=e=>{if(e.key==='Enter'&&!e.repeat&&!e.isComposing){e.preventDefault();addPlayer()}}
  $('#add').onclick=addPlayer
  for(const el of all('[data-toggle]'))el.onclick=()=>{
    const p=players.find(p=>p.id===Number(el.dataset.toggle))
    if(!p.active&&active()>=C.maxPlayers){
      $('#playerError').textContent='Inaktivera någon först. Högst 12 kan spela samtidigt.'
      return
    }
    p.active=!p.active;refreshRoster()
  }
  for(const el of all('[data-remove]'))el.onclick=()=>{
    players=players.filter(p=>p.id!==Number(el.dataset.remove));refreshRoster()
  }
  for(const el of all('[data-face]'))el.onclick=()=>pickFace(players.find(p=>p.id===Number(el.dataset.face))||draft)
}
function refreshRoster(){
  const y=$('#roster').scrollTop
  panel();$('#roster').scrollTop=y
}
const compact=s=>s.replace(/[\p{Cf}\p{Cc}]/gu,'').replace(/\s+/g,' ').toLocaleLowerCase('sv-SE')
function addPlayer(){
  if(active()>=C.maxPlayers)return
  const name=draft.name.trim().normalize('NFC')

  const fail=msg=>{$('#playerError').textContent=msg;$('#name').focus()}
  if(!/[^\s\p{C}\p{M}\u2800\u3164\u115f\u1160\uffa0]/u.test(name))return fail('Skriv ett synligt namn.')
  if(players.some(p=>compact(p.name)===compact(name)))return fail('Namnet används redan. Välj ett annat.')
  const color=nextColor()
  players.push({...draft,name,id:nextId++,color,active:true})
  const next=availableFace()
  draft={name:'',face:next>=0?next:players.length%faces.length,photo:''}
  panel();$('#roster').scrollTop=$('#roster').scrollHeight
  if(active()<C.maxPlayers)$('#name').focus({preventScroll:true})
}
function settingsPanel(){
  const fixed=settings.mode==='fixed'
  function number(key,name){
    return `<div class="num">${name?`<label for="${key}">${name}</label>`:''}<input id="${key}" aria-label="${name||'Powerups per runda'}" data-number type="number" inputmode="numeric" min="${key==='items'?0:C.minD}" max="${key==='items'?C.maxItems:C.maxD}" step="1" value="${Number.isFinite(settings[key])?settings[key]:''}"><div role="alert" class="error" id="err-${key}"></div></div>`
  }
  $('#content').innerHTML=`<div id="settings">
    <button class="backpick" id="background"><img alt="" src="${assets['thumb'+Math.max(0,settings.scene)]}"><span>Bakgrund<br><b class="strong">${scenes[settings.scene]||'Slumpa varje runda'}</b></span>${icon('next')}</button>
    <div class="split"><h3>Cirkelstorlek</h3><div class="segment"><button data-mode="fixed" aria-pressed="${fixed}">Fast</button><button data-mode="random" aria-pressed="${!fixed}">Slumpad</button></div></div>
    <div class="split"><div class="numbers">${fixed?number('fixed','Diameter'):number('min','Min')+number('max','Max')}</div><div id="samples"></div></div>
    <div class="split option"><h3>Powerups</h3><div class="segment designs"><button data-option="floats" aria-pressed="${!settings.floats}"><img alt="" src="${badgeURLs[0][8]}">Kapsyler</button><button data-option="floats" aria-pressed="${settings.floats}"><img alt="" src="${badgeURLs[1][8]}">Flöten</button></div></div>
    <div class="split option"><h3>Effekter</h3><div class="segment"><button data-option="hidden" aria-pressed="${settings.hidden}">Hemliga</button><button data-option="hidden" aria-pressed="${!settings.hidden}">Synliga</button></div></div>
    <div class="split option"><h3>Släpp fisken</h3><div class="segment"><button data-option="automatic" aria-pressed="${!settings.automatic}">Manuellt</button><button data-option="automatic" aria-pressed="${settings.automatic}">Efter 2 s</button></div></div>
    <div class="split"><h3>Powerups per runda</h3>${number('items','')}</div></div>`
  for(const b of all('[data-option]'))b.onclick=()=>{
    if(b.getAttribute('aria-pressed')==='true')return
    const key=b.dataset.option
    settings[key]=!settings[key]
    if(mode==='paused'&&['floats','hidden'].includes(key)){
      current.settings[key]=settings[key]
      render(canvas,current)
    }
    for(const choice of b.parentNode.children)choice.setAttribute('aria-pressed',String(choice===b))
  }
  $('#background').onclick=pickWorld
  for(const el of all('[data-mode]'))el.onclick=()=>{settings.mode=el.dataset.mode;panel()}
  const update=()=>{
    const errors=validate(settings)
    for(const input of all('[data-number]')){
      $('#err-'+input.id).textContent=errors[input.id]||''
      input.setAttribute('aria-invalid',String(!!errors[input.id]))
    }
    $('#samples').innerHTML=(fixed?[settings.fixed]:[settings.min,settings.max]).map(n=>{
      const size=clamp(n||70,70,C.maxD)/76
      return `<span style="width:${size}rem;height:${size}rem"></span>`
    }).join('')
    syncValidity()
  }
  for(const input of all('[data-number]'))input.oninput=()=>{settings[input.id]=input.valueAsNumber;update()}
  update()
}
function showDialog(title,body,wide=false){
  modal.classList.toggle('wide',wide)
  modal.innerHTML=`<header class="split"><h2 id="modalTitle">${title}</h2><button class="close" aria-label="Stäng">${icon('close')}</button></header>`+body
  $('.close').onclick=()=>modal.close()
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function actions(save,word='Spara'){
  $('#save').onclick=save;$('#save').textContent=word;$('#cancel').onclick=()=>modal.close()
}
const buttons='<div class="actions"><button class="plain" id="cancel">Avbryt</button><button class="gold" id="save">Spara</button></div>'
const tick='<b class="chosen">'+icon('check')+'</b>'
function pickWorld(){
  let choice=settings.scene
  showDialog('Bakgrund',`<div id="worlds"><div id="preview"></div><div id="tiles"></div></div>`+buttons,true)
  const update=()=>{
    $('#preview').innerHTML=`<img src="${assets['scene'+Math.max(0,choice)]}" alt=""><h3>${scenes[choice]||'Slumpa varje runda'}</h3>${choice<0?'<p class="note">En ny miljö varje gång, aldrig samma två gånger i rad.</p>':''}`
    $('#tiles').innerHTML=[...scenes,'Slumpa varje runda'].map((name,i)=>{
      const index=i===10?-1:i
      return `<button data-scene="${index}" class="tile ${index===-1?'shuffle':''}" aria-pressed="${choice===index}">${index===-1?icon('shuffle'):`<img alt="" src="${assets['thumb'+i]}">`}<span>${name}</span>${choice===index?tick:''}</button>`
    }).join('')
    for(const el of all('[data-scene]'))el.onclick=()=>{choice=Number(el.dataset.scene);update();$('[data-scene="'+choice+'"]').focus({preventScroll:true})}
  }
  update()
  actions(()=>{settings.scene=choice;modal.close();panel()})
}
function pickFace(p){
  let selected=p.photo?-1:p.face,uploadSerial=0
  showDialog('Byt bild',`<div id="portraits"></div>
    <section id="custom" hidden><canvas tabindex="0" aria-label="Flytta bilden med musen eller piltangenterna" width="480" height="480" id="crop"></canvas>
    <label class="row">Zoom<input id="zoom" type="range" min="1" max="4" step=".01" value="1"></label>
    <p class="note">Dra bilden eller använd piltangenterna.</p></section>
    <input id="file" type="file" accept="image/png,image/jpeg,image/webp" hidden>
    <button id="upload" class="plain">${icon('upload')}Ladda upp bild</button>
    <p class="note">JPEG, PNG eller WebP. Bilden stannar på din enhet.</p>
    <p role="alert" id="pictureError" class="error"></p>`+buttons)
  function portraits(){
    $('#portraits').innerHTML=faces.map((im,i)=>`<button class="portrait" data-index="${i}" aria-pressed="${selected===i}"><img alt="${faceNames[i]}" src="${im.src}">${selected===i?tick:''}</button>`).join('')
    for(const el of all('.portrait'))el.onclick=()=>{
      ++uploadSerial;selected=Number(el.dataset.index);$('#custom').hidden=true;$('#pictureError').textContent=''
      $('#save').disabled=false;portraits();$('[data-index="'+selected+'"]').focus({preventScroll:true})
    }
  }
  portraits()
  const file=$('#file'),crop=$('#crop'),zoom=$('#zoom'),ctx=crop.getContext('2d')
  let imageFile,dx=0,dy=0,start=null
  function redraw(){
    const s=Math.max(480/imageFile.width,480/imageFile.height)*Number(zoom.value)
    const w=imageFile.width*s,h=imageFile.height*s
    dx=clamp(dx,(480-w)/2,(w-480)/2);dy=clamp(dy,(480-h)/2,(h-480)/2)
    ctx.fillStyle='#14688b';ctx.fillRect(0,0,480,480)
    ctx.drawImage(imageFile,240-w/2+dx,240-h/2+dy,w,h)
  }
  crop.onpointerdown=e=>{crop.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,dx,dy}}
  crop.onpointermove=e=>{
    if(!start)return
    dx=start.dx+(e.clientX-start.x)*480/crop.clientWidth
    dy=start.dy+(e.clientY-start.y)*480/crop.clientHeight
    redraw()
  }
  crop.onlostpointercapture=()=>{start=null}
  crop.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    dx+=e.key==='ArrowRight'?8:e.key==='ArrowLeft'?-8:0
    dy+=e.key==='ArrowDown'?8:e.key==='ArrowUp'?-8:0
    redraw()
  }
  zoom.oninput=redraw
  $('#upload').onclick=()=>file.click()
  file.onchange=async()=>{
    const f=file.files[0];file.value=''
    if(!f)return
    const serial=++uploadSerial,ok=()=>serial===uploadSerial&&modal.open&&file.isConnected
    $('#save').disabled=true
    const url=URL.createObjectURL(f)
    try{
      const data=new Uint8Array(await f.slice(0,12).arrayBuffer())
      const sig=String.fromCharCode(...data)
      if(!['image/png','image/jpeg','image/webp'].includes(f.type)||!(sig.startsWith('\x89PNG\r\n\x1a\n')||sig.startsWith('\xff\xd8\xff')||(sig.startsWith('RIFF')&&sig.endsWith('WEBP'))))throw Error()
      const photoFile=new Image()
      photoFile.src=url;await photoFile.decode()
      if(!ok())return
      imageFile=photoFile;dx=dy=0;zoom.value=1;selected=-2;portraits()
      $('#pictureError').textContent='';$('#custom').hidden=false;redraw()
      crop.scrollIntoView({block:'nearest'})
    }catch{if(ok())$('#pictureError').textContent='Bilden gick inte att läsa. Prova en annan JPEG-, PNG- eller WebP-fil.'}
    finally{URL.revokeObjectURL(url);if(ok())$('#save').disabled=false}
  }
  actions(()=>{
    if(selected>=0){p.face=selected;p.photo=''}
    if(selected===-2){p.photo=crop.toDataURL('image/jpeg',.92);photo(p)}
    p.picked=true;modal.close();refreshRoster()
  })
}
function guide(){
  showDialog('Så spelar ni',`<p>Tryck på ett namn för att byta ut det eller på bilden för att välja en avatar. Plus lägger till en spelare, krysset tar bort den. Reglaget låter en spelare stå över. Fisken simmar själv. Varje gång den träffar din cirkel får du en poäng. När alla fiskar är borta visas resultatet.</p>
    <p class="note">Mellanslag startar rundan. Tryck igen för att släppa fisken när alla cirklar är på plats, eller välj automatisk start i inställningarna. Under spel pausar och fortsätter du med samma tangent. F växlar fullskärm och Esc lämnar den.</p><p class="note">Ett frågetecken på en kapsyl eller ett flöte döljer effekten tills fisken tar det. Fliken Totalt räknar alla rundor tills du laddar om sidan. Hela projektet är kodat av AI.</p>
    <div class="guide">${powers.map(([name,desc],i)=>`<div class="row"><img alt="" src="${badgeURL(i)}"><p><b>${name}</b>${desc}</p></div>`).join('')}</div>`)
}
function pause(){
  if(mode!=='play')return
  current.paused=true;switchMode('paused')
}
async function mainAction(){
  if(modal.open||loading)return
  if(mode==='play'){
    if(current.phase==='ready'&&!current.settings.automatic){
      current.launch();releaseButton();lastTime=performance.now()
    }else pause()
    return
  }
  if(mode==='paused'){
    current.paused=false;switchMode('play')
    if(document.hidden)pause()
    return
  }
  if(mode==='result'&&(Object.keys(validate(settings)).length||!active())){switchMode('home',active()?'settings':'players');return}
  if(Object.keys(validate(settings)).length){tab='settings';panel();$('[aria-invalid=true]')?.focus();return}
  if(!active()){
    tab='players';panel()
    if(!players.length)$('#playerError').textContent='Lägg till en spelare för att starta.'
    $('#name').focus();return
  }
  loading=true
  const scene=chooseScene(settings.scene,previous,backgroundRandom)
  try{
    const next=new Round(players.map(p=>({...p,total:historyTotals.get(p.id)?.total??0})),settings,seed(),scene)
    await Promise.all([bottoms[scene],...next.players.map(p=>faces[p.face])].map(i=>i.decode()))
    await Promise.all(next.players.filter(p=>p.photo).map(p=>photo(p).decode().catch(()=>{})))
    current=next;previous=scene;carry=0
    $('#stage').style.backgroundImage='url('+bottoms[scene].src+')'
    water.draw(scene,0,false);render(canvas,current)
    switchMode('play')
    if(document.hidden)pause()
  }catch(e){notify(e.name==='EncodingError'?'Bilden kunde inte läsas in. Välj en annan bakgrund.':e.message)}
  finally{loading=false}
}
function frame(now){
  const dt=clamp((now-lastTime)/1000,0,.25);lastTime=now

  if(mode==='play'){
    carry+=dt
    while(carry>=C.step){current.step();carry-=C.step}
    water.draw(current.scene,current.time,current.fish.length>15)
    render(canvas,current)
    releaseButton()
    if(current.phase==='result')switchMode('result','score')
  }
  requestAnimationFrame(frame)
}
document.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='f'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&
     !(e.target instanceof HTMLInputElement)&&!e.target.isContentEditable){
    e.preventDefault();if(!e.repeat)toggleFull()
    return
  }
  if(e.code!=='Space'&&e.key!==' ')return
  if((e.target instanceof HTMLInputElement&&!(e.target.id==='name'&&!e.target.value&&active()))||e.target.isContentEditable)return
  if(e.repeat){e.preventDefault();return}
  if(modal.open||e.target.closest('button'))return
  e.preventDefault();mainAction()
})
document.addEventListener('click',e=>{
  if(e.detail&&document.activeElement?.tagName==='BUTTON')document.activeElement.blur()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.addEventListener('fullscreenchange',updateFull)
document.addEventListener('webkitfullscreenchange',updateFull)
document.addEventListener('fullscreenerror',()=>notify('Webbläsaren tillåter inte fullskärm här.'))
document.addEventListener('error',e=>{
  const el=e.target
  if(el instanceof HTMLImageElement&&el.closest('.avatar')&&el.src!==faces[0].src)el.src=faces[0].src
},true)
window.addEventListener('resize',resize)
$('#help').insertAdjacentHTML('afterbegin',icon('help'));$('#help').onclick=guide
$('#emblem').src=assets.fish
$('#backHome').onclick=()=>switchMode('home')
$('#lastRound').onclick=()=>switchMode('result','score')
$('#release').insertAdjacentHTML('afterbegin',icon('play'));$('#release').onclick=mainAction
$('#pause').innerHTML=icon('pause');$('#pause').onclick=pause
$('#fullscreen').onclick=toggleFull
$('#primary').onclick=mainAction
$('#stage').style.backgroundImage='url('+bottoms[0].src+')'
switchMode('home')
requestAnimationFrame(frame)
