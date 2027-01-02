'use strict';
// Simulationen är oberoende av bilder, DOM, väggklocka och skärmstorlek.
const C=Object.freeze({
  w:1600,h:900,step:1/60, maxPlayers:12,minD:70,maxD:250,maxItems:24,
  initial:{mode:'random',fixed:120,min:70,max:180,items:10,scene:0,floats:false,hidden:true,automatic:false},
  margin:12,center:90,tools:{x:1416,y:0,w:184,h:98},itemR:30,
  attempts:100,layouts:10,playerGap:1,fall:.42,spread:.5,autoDelay:2,drop:.38,hitTime:.8,
  head:12,speed:170,length:87,assist:45,follow:180,interval:.65,
  minGame:50,maxGame:250,soloMax:350,soloUp:1.4,soloDown:.6,split:25,shrink:.8,grow:1.2
})
const scenes=['Tropical Edition','Koidammen','Korallrevet','Stockholms skärgård','Poolpartyt','Det sjunkna piratskeppet','Neonakvariet','Isvaken','Mangroveskogen','Bardisken efter stängning']
const powers=[
 ['Dubblera','Fisken delar sig i två som simmar åt olika håll.'],
 ['Fiskstim','Nio nya fiskar följer ledarens spår.'],
 ['Byt plats','Alla spelare får nya platser i akvariet.'],
 ['Krymp','Alla cirklar krymper med 20 %.'],
 ['Väx','Cirklarna växer upp till 20 % om de får plats.'],
 ['Snurr','Fisken stannar, snurrar och får en ny kurs.'],
 ['Mini','En slumpad spelare krymper med 40 %, som minst till 50.'],
 ['Maxi','En slumpad spelare växer upp till 40 %, som mest till 350.']
]
// Sju vanliga typer har fem lotter var. Fiskstim har en.
function rollPower(random){
  const n=Math.floor(random()*36)
  return n<5?0:n===5?1:2+Math.floor((n-6)/5)
}
function rank(players,total=false){
  return players.slice().sort((a,b)=>(total?0:b.score-a.score)||b.total-a.total||a.id-b.id)
}
const PI=Math.PI, TAU=2*PI, rad=PI/180
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const signed=a=>Math.atan2(Math.sin(a),Math.cos(a))
function rng(seed){
  let n=seed|0
  return ()=>{n=n+0x6D2B79F5|0; let v=Math.imul(n^n>>>15,n|1)
    v^=v+Math.imul(v^v>>>7,v|61)
    return ((v^v>>>14)>>>0)/4294967296}
}
function chooseScene(index,previous,random){
  if(index>=0)return index
  const exclude=Number.isInteger(previous)&&previous>=0
  const n=Math.floor(random()*(scenes.length-(exclude?1:0)))
  return exclude&&n>=previous?n+1:n
}
function validate(s){
  const errors={}
  for(const key of s.mode==='fixed'?['fixed']:['min','max']){
    if(!Number.isInteger(s[key])||s[key]<C.minD||s[key]>C.maxD)errors[key]='Ange ett heltal mellan '+C.minD+' och '+C.maxD+'.'
  }
  if(s.mode==='random'&&!errors.min&&!errors.max&&s.min>s.max)errors.max='Max måste vara minst lika stort som min.'
  if(!Number.isInteger(s.items)||s.items<0||s.items>C.maxItems)errors.items='Ange ett heltal mellan 0 och '+C.maxItems+'.'
  return errors
}
function tag(p){
  const w=clamp(54+Array.from(p.name).length*14,94,186)
  return {x:p.x-w/2,y:p.y+p.r-4,w,h:37}
}
const rectDist=(p,b)=>Math.hypot(p.x-clamp(p.x,b.x,b.x+b.w),p.y-clamp(p.y,b.y,b.y+b.h))
const rectApart=(a,b,g)=>a.x+a.w+g<=b.x||b.x+b.w+g<=a.x||a.y+a.h+g<=b.y||b.y+b.h+g<=a.y
const apart=(p,q,g)=>dist(p,q)>=p.r+q.r+g
function clear(p,q,g) {
  if(!apart(p,q,g))return false
  if(p.name&&rectDist(q,tag(p))<q.r+g)return false
  if(q.name&&rectDist(p,tag(q))<p.r+g)return false
  return !p.name||!q.name||rectApart(tag(p),tag(q),g)
}
function onBoard(p,margin){
  const t=p.name?tag(p):null, b=C.tools
  return p.x>=p.r+margin&&p.x<=C.w-p.r-margin&&p.y>=p.r+margin&&p.y<=C.h-p.r-margin&&
    rectDist(p,b)>=p.r+margin&&(!t||(t.x>=margin&&t.x+t.w<=C.w-margin&&t.y+t.h<=C.h-margin&&rectApart(t,b,margin)))
}
// Alla objekt placeras först i ett temporärt utkast. En misslyckad flytt kan aldrig bli partiell.
function arrange(objects,obstacles,random){
  const g=C.margin
  for(let trial=0;trial<C.layouts;trial++){
    const order=objects.map(o=>({o,key:random()})).sort((a,b)=>b.o.r-a.o.r||a.key-b.key)
    const placed=[]
    // På tätpackade startbanor finns fjorton platser, även med långa namn.
    const slots=[]
    if(trial>=3&&obstacles.some(o=>o.r===C.center)&&objects.some(o=>o.name)){
      const top=137+random()*3
      for(const [row,xs] of [[0,[147,422,697,972,1247]],[1,[184,495,1105,1416]],[2,[166,483,800,1117,1434]]]){
        for(const x of xs)slots.push({x:x+(random()-.5)*(row===0?12:42),y:top+295*row,key:random()})
      }
      slots.sort((a,b)=>a.key-b.key)
    }
    for(const {o} of order){
      const p={...o}, dx=g+Math.max(p.r,p.name?tag(p).w/2:0), dy=g+p.r
      let i=0
      for(;i<C.attempts;i++){
        p.x=dx+random()*(C.w-2*dx)
        p.y=dy+random()*(C.h-2*dy-(p.name?33:0))
        if(p.name&&slots.length){const cell=slots.pop();p.x=cell.x;p.y=cell.y}
        if((trial>=3||p.x+p.y>=390+Math.SQRT2*(p.r+g))&&onBoard(p,g)&&placed.every(o=>clear(p,o,g))&&obstacles.every(o=>clear(p,o,g)))break
      }
      if(i===C.attempts)break
      placed.push(p)
    }
    if(placed.length===objects.length){
      order.forEach(({o},i)=>{o.x=placed[i].x;o.y=placed[i].y})
      return true
    }
  }
  return false
}
// Tid för första kontakt längs ett helt linjärt delsteg, även vid hög fart.
function contact(f,v,p,limit){
  const x=f.x-p.x,y=f.y-p.y,r=C.head+p.r,c=x*x+y*y-r*r
  if(c<=1e-7)return 0
  const a=v.x*v.x+v.y*v.y,b=x*v.x+y*v.y,d=b*b-a*c
  if(b>=0||a===0||d<0)return Infinity
  const t=c/(-b+Math.sqrt(d))
  return t<=limit+1e-10?Math.min(limit,t):Infinity
}
class Round{
  constructor(roster,settings,seed,scene){
    this.rand=rng(seed)
    this.styleRand=rng(seed^0x517cc1b7)
    this.scene=scene
    this.settings={...settings}
    this.time=0;this.paused=false;this.phase='reveal'
    this.nextId=1;this.fish=[];this.queues=[];this.effects=[]
    this.doubles=0;this.schools=0;this.ending=0
    const s=settings
    if(Object.keys(validate(s)).length)throw Error('Kontrollera inställningarna.')
    this.players=roster.filter(p=>p.active).map(p=>({...p,score:0,total:p.total??0,
      r:(s.mode==='fixed'?s.fixed:s.min+Math.floor(this.rand()*(s.max-s.min+1)))/2}))
    if(!this.players.length||this.players.length>C.maxPlayers)throw Error('Välj 1–12 aktiva spelare.')
    this.items=Array.from({length:s.items},(_,id)=>({id,r:C.itemR,type:rollPower(this.rand)}))
    if(!arrange([...this.players,...this.items],[{x:C.w/2,y:C.h/2,r:C.center}],this.rand))
      throw Error('Det är för trångt. Välj färre powerups eller mindre cirklar.')
    const reveal=rng(seed^0xac371)
    const ordered=this.players.slice().sort((a,b)=>a.r-b.r||a.id-b.id)
    ordered.forEach((p,i)=>{p.at=i*C.playerGap})
    for(const o of this.items)o.at=ordered.length*C.playerGap+reveal()*C.spread
    this.readyAt=Math.max(...this.items.map(o=>o.at),ordered.at(-1).at)+C.fall+.25
    this.heading=this.rand()*TAU
    this.firstSkin=this.skin()
  }
  skin(){return 0}
  launch(){
    if(this.phase!=='ready'||this.paused)return
    this.phase='falling'
    this.dropStart=this.time
  }
  spawn(x,y,a,skin=this.skin()){
    const f={id:this.nextId++,skin,x,y,a,speed:C.speed,age:0,turn:0,course:a,change:.5+this.rand(),goalSpeed:C.speed,
      lock:0,lead:[],spin:null,follow:null,tail:0}
    this.fish.push(f)
    return f
  }
  effect(kind,p,data={}){
    this.effects.push({kind,x:p.x,y:p.y,start:this.time,...data})
  }
  get waiting(){return this.queues.reduce((n,q)=>n+q.left,0)}
  get count(){return this.fish.length+this.waiting+this.players.reduce((n,p)=>n+p.score,0)}
  get expected(){return 1+this.doubles+9*this.schools}
  obstacles(){
    const out=[...this.items,...this.queues.map(q=>({x:q.x,y:q.y,r:C.head}))]
    for(const f of this.fish){
      for(const d of [0,18,35,52,C.length-C.head]){
        out.push({x:f.x-d*Math.cos(f.a),y:f.y-d*Math.sin(f.a),r:d>52?12:d?18:C.head})
      }
    }
    return out
  }
  grow(only=null){
    const obs=this.obstacles()
    const cap=(only?C.soloMax:C.maxGame)/2
    const proposed=k=>this.players.map(p=>only&&p!==only?p:
      {...p,r:Math.max(p.r,Math.min(p.r*k,cap))})
    const fits=k=>{
      const list=proposed(k)
      return list.every((p,i)=>p.r===this.players[i].r||(onBoard(p,0)&&list.every(q=>q===p||clear(p,q,0))&&
        obs.every(o=>apart(p,o,.01)&&(!this.items.includes(o)||rectDist(o,tag(p))>=o.r))))
    }
    let low=1,high=only?C.soloUp:C.grow
    if(fits(high))low=high
    else for(let j=0;j<20;j++){const mid=(low+high)/2;if(fits(mid))low=mid;else high=mid}
    proposed(low).forEach((p,i)=>{this.players[i].r=p.r})
  }
  resizePlayers(type){
    const old=this.players.map(p=>p.r)
    const solo=type===6||type===7
    const shrink=type===3||type===6
    let selected=null
    if(solo){
      const pool=this.players.filter(p=>shrink?p.r>C.minGame/2:p.r<C.soloMax/2)
      while(pool.length){
        const [p]=pool.splice(Math.floor(this.rand()*pool.length),1)
        if(shrink)p.r=Math.max(C.minGame/2,p.r*C.soloDown)
        else this.grow(p)
        if(p.r!==old[this.players.indexOf(p)]){selected=p;break}
      }
    }else if(shrink){
      for(const p of this.players)p.r=Math.max(C.minGame/2,p.r*C.shrink)
    }else this.grow()
    let changed=false
    this.players.forEach((p,i)=>{
      if(p.r===old[i])return
      changed=true
      this.effect('resize',p,{id:p.id,from:old[i],to:p.r})
    })
    if(!changed)return shrink?'Redan minst':'Ingen ledig plats'
    return powers[type][0]+(selected?' · '+Array.from(selected.name).slice(0,12).join(''):'')
  }
  spin(f,degrees){
    f.follow=null;f.lock=0
    f.spin={start:f.a,angle:degrees*rad,elapsed:0,duration:Math.max(.25,Math.abs(degrees)/600)}
  }
  power(f,item){
    this.items.splice(this.items.indexOf(item),1)
    let label=powers[item.type][0]
    switch(item.type){
      case 0:{
        this.doubles++
        const a=f.a
        f.follow=null;f.spin=null
        const copy=this.spawn(f.x,f.y,a+C.split*rad)
        f.a=f.course=a-C.split*rad
        f.lock=copy.lock=.45
        break
      }
      case 1:{
        this.schools++
        const trace={points:[{x:f.x,y:f.y,a:f.a,d:0}],d:0}
        f.lead.push(trace);f.follow=null;f.lock=.68;f.course=f.a
        this.queues.push({x:f.x,y:f.y,a:f.a,trace,left:9,next:this.time+C.interval})
        break
      }
      case 2:
        if(!arrange(this.players,this.obstacles(),this.rand))label='Ingen ledig plats'
        break
      case 3:case 4:case 6:case 7:label=this.resizePlayers(item.type);break
      case 5:this.spin(f,(this.rand()<.5?1:-1)*(90+Math.floor(this.rand()*991)));break
    }
    this.effect('power',f,{label,type:item.type})
  }
  hit(f,p){
    this.fish.splice(this.fish.indexOf(f),1)
    p.score++;p.total++
    const offsets=this.effects.filter(e=>e.kind==='hit'&&e.id===p.id).map(e=>e.lane)
    let lane=0
    while(offsets.includes(lane))lane++
    this.effect('hit',f,{id:p.id,lane})
  }
  release(){
    for(const q of this.queues){
      if(this.time+1e-8<q.next)continue
      const f=this.spawn(q.x,q.y,q.a)
      f.follow={trace:q.trace,d:0,index:0}
      q.left--;q.next+=C.interval
    }
    this.queues=this.queues.filter(q=>q.left)
  }
  steer(f,dt){
    if(f.spin||f.follow)return
    f.age+=dt
    if(f.lock>0){f.lock-=dt;return}
    if(f.age>C.assist){
      f.target??=this.players[Math.floor(this.rand()*this.players.length)]
      const aim=Math.atan2(f.target.y-f.y,f.target.x-f.x)
      f.course=f.a+signed(aim-f.a)*Math.min(1,(f.age-C.assist)/2)
      f.goalSpeed=C.speed
    }else if((f.change-=dt)<=0){
      f.change=.5+this.rand()
      f.course=f.a+(this.rand()*2-1)*65*rad
      f.goalSpeed=C.speed*(.84+.32*this.rand())
    }
    const turn=clamp(signed(f.course-f.a)*5,-4,4)
    f.turn+=(turn-f.turn)*Math.min(1,dt*10)
    f.a+=f.turn*dt; f.speed+=(f.goalSpeed-f.speed)*dt*2
  }
  velocity(f,dt){
    if(f.spin)return {x:0,y:0}
    if(f.follow){
      const t=f.follow,pts=t.trace.points
      const d=Math.min(t.d+C.speed*dt,t.trace.d,C.follow)
      while(t.index+1<pts.length&&pts[t.index+1].d<d-1e-8)t.index++
      const a=pts[t.index],b=pts[t.index+1]
      if(b&&d>t.d+1e-8){
        const k=(d-a.d)/(b.d-a.d)
        f.a=f.course=b.a
        return {x:(a.x+(b.x-a.x)*k-f.x)/dt,y:(a.y+(b.y-a.y)*k-f.y)/dt,advance:(d-t.d)/dt}
      }
      f.follow=null;f.lock=.2
    }
    return {x:f.speed*Math.cos(f.a),y:f.speed*Math.sin(f.a)}
  }
  move(f,v,dt){
    if(f.spin){
      const s=f.spin
      s.elapsed+=dt
      f.a=s.start+s.angle*Math.min(1,s.elapsed/s.duration)
      if(s.elapsed>=s.duration-1e-9){
        f.a=f.course=s.start+s.angle;f.turn=0;f.lock=.32;f.spin=null
      }
      return
    }
    const len=Math.hypot(v.x,v.y)*dt
    f.x+=v.x*dt;f.y+=v.y*dt;f.tail+=len*.107
    if(f.follow){
      f.follow.d+=v.advance*dt;f.age+=dt
      if(f.follow.d>=C.follow-1e-7)f.follow=null
    }
    if(len>1e-8&&f.lead.length){
      for(const path of f.lead){
        path.d+=len
        path.points.push({x:f.x,y:f.y,a:f.a,d:path.d})
      }
      f.lead=f.lead.filter(path=>path.d<C.follow)
    }
  }
  bounce(f){
    const r=C.head,mx=C.w-r,my=C.h-r
    const X=f.x<=r+1e-7||f.x>=mx-1e-7,Y=f.y<=r+1e-7||f.y>=my-1e-7
    let x=Math.cos(f.a),y=Math.sin(f.a)
    if(X)x=(f.x<800?1:-1)*Math.max(.35,Math.abs(x))
    if(Y)y=(f.y<450?1:-1)*Math.max(.35,Math.abs(y))
    f.x=clamp(f.x,r,mx);f.y=clamp(f.y,r,my)
    f.a=f.course=Math.atan2(y,x)+(this.rand()-.5)*.32
    f.lock=.26;f.turn=0
  }
  // Sök den tidigaste händelsen bland ALLA fiskar, flytta alla dit,
  // tillämpa effekten och beräkna om den återstående delen av steget.
  travel(dt){
    let left=dt
    while(left>1e-10&&this.fish.length){
      const vectors=this.fish.map(f=>this.velocity(f,left))
      let best=null,elapsed=left
      const consider=(t,priority,f,obj)=>{
        if(t< -1e-8||t>left+1e-10)return
        if(best&&t>=elapsed-1e-9&&(t>elapsed+1e-9||priority>best.priority||
          (priority===best.priority&&(obj.id>best.obj.id||obj.id===best.obj.id&&f.id>=best.f.id))))return
        elapsed=clamp(t,0,left);best={priority,f,obj}
      }
      this.fish.forEach((f,i)=>{
        const v=vectors[i]
        for(const p of this.players)consider(contact(f,v,p,left),0,f,p)
        for(const p of this.items)consider(contact(f,v,p,left),1,f,p)
        if(!f.follow&&!f.spin){
          const tx=v.x>0?(C.w-C.head-f.x)/v.x:v.x<0?(C.head-f.x)/v.x:Infinity
          const ty=v.y>0?(C.h-C.head-f.y)/v.y:v.y<0?(C.head-f.y)/v.y:Infinity
          consider(Math.min(tx,ty),2,f,f)
        }
      })
      this.fish.forEach((f,i)=>this.move(f,vectors[i],elapsed))
      if(!best)return
      left-=elapsed
      const {priority,f,obj}=best
      if(priority===0)this.hit(f,obj)
      else if(priority===1)this.power(f,obj)
      else this.bounce(f)
    }
    // Även kontakter som sker exakt vid stegets slut tillhör detta steg.
    // För varje ny effekt läses hela spelplanen om. Ingen tid passerar här.
    while(this.fish.length){
      let best=null
      for(const list of [this.players,this.items]){
        for(const target of list)for(const f of this.fish){
          const dx=f.x-target.x,dy=f.y-target.y,r=target.r+C.head
          if(dx*dx+dy*dy>r*r+1e-7)continue
          if(!best||target.id<best.target.id||target.id===best.target.id&&f.id<best.f.id)
            best={target,f,player:list===this.players}
        }
        if(best)break
      }
      if(!best)break
      if(best.player)this.hit(best.f,best.target)
      else this.power(best.f,best.target)
    }
  }
  step(){
    if(this.paused||this.phase==='result')return
    const dt=C.step
    this.time+=dt
    this.effects=this.effects.filter(e=>this.time-e.start<(e.kind==='hit'?C.hitTime:1))
    if(this.phase==='reveal'){
      if(this.time>=this.readyAt)this.phase='ready'
      return
    }
    if(this.phase==='ready'){
      if(this.settings.automatic&&this.time>=this.readyAt+C.autoDelay)this.launch()
      return
    }
    if(this.phase==='falling'){
      if(this.time-this.dropStart+1e-8>=C.drop){
        this.phase='swim'
        this.spawn(C.w/2,C.h/2,this.heading,this.firstSkin)
        this.effect('drop',{x:C.w/2,y:C.h/2})
      }
      return
    }
    if(this.phase==='finish'){
      if(this.time-this.ending>=C.hitTime)this.phase='result'
      return
    }
    this.release()
    for(const f of this.fish)this.steer(f,dt)
    this.travel(dt)
    if(!this.fish.length&&!this.waiting){this.ending=this.time;this.phase='finish'}
    if(this.count!==this.expected)throw Error('Fel antal fiskar och träffar.')
  }
}
