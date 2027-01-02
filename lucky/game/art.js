'use strict';

const img=src=>{const im=new Image();im.src=src;return im}
const faces=Array.from({length:12},(_,i)=>img(assets['face'+i]))
const bottoms=Array.from({length:10},(_,i)=>img(assets['scene'+i]))
const photos=new Map()
function photo(p){
  if(p.photo){
    if(!photos.has(p.photo))photos.set(p.photo,img(p.photo))
    const custom=photos.get(p.photo)
    if(custom.naturalWidth)return custom
  }
  return faces[p.face]||faces[0]
}
function disk(c,x,y,r,fill,line,width=1){
  c.beginPath();c.arc(x,y,r,0,TAU)
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function line(c,path,color,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))
}
function shape(c,path,color,stroke,width=1){
  const p=new Path2D(path)
  c.fillStyle=color;c.fill(p)
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
}
function grad(c,x,y,x2,y2,colors){
  const g=c.createLinearGradient(x,y,x2,y2)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
function label(c,txt,x,y,size,color,outline,width,weight=1){
  c.font='700 '+size+'px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.lineJoin='round'
  if(outline){c.strokeStyle=outline;c.lineWidth=weight*2+size*.13;c.strokeText(txt,x,y,width)}
  c.strokeStyle=c.fillStyle=color;c.lineWidth=weight;c.strokeText(txt,x,y,width);c.fillText(txt,x,y,width)
}
// Metallkapsyl eller lackerat flöte. Samma symboler i hjälpen och på spelplanen.
function badge(i,bobber){
  const a=document.createElement('canvas');a.width=a.height=256
  const c=a.getContext('2d'),deep='#061e40',white='#fff6d8'
  c.scale(4,4);c.translate(32,32);c.lineJoin=c.lineCap='round'
  if(bobber){
    c.save();c.translate(-1,5);c.rotate(.31)
    line(c,'M0 -34 V23',deep,6);line(c,'M0 -33V22',white,3)
    disk(c,0,-34,3,'#ff4322',deep,1.3)
    disk(c,0,0,23,grad(c,0,-21,0,24,['#fffef1','#ffefbe','#fffde3','#d6ae77']),deep,2)
    shape(c,'M-22 0a22 22 0 0 1 44 0 Q0 8 -22 0Z',grad(c,-19,-22,14,-3,['#ffbe53','#fa3a18','#a6150a']),deep,1)
    line(c,'M-16 -10 Q-13 -16 -7 -17',white,2.4)
    line(c,'M-18 10 Q0 26 18 10','#db371c',2)
    c.restore()
    disk(c,-1,6,14.4,deep,white,1.5)
    c.translate(-1,6);c.scale(.585,.585)
  }else{
    disk(c,0,0,29,deep)
    for(let n=0;n<21;n++){
      c.save();c.rotate(n*TAU/21)
      shape(c,'M-4.4 -24L-3.8 -29Q0 -32 3.8 -29L4.4 -24Z',grad(c,-4,-27,4,-27,['#38526b','#fff7db','#9eb1bf','#284a67']),deep,1.1)
      c.restore()
    }
    disk(c,0,0,25.9,grad(c,-18,-20,17,21,['#fffde4','#90bfcd','#fff7cd','#51698b']),deep,1.1)
    disk(c,0,0,23.5,grad(c,-15,-21,12,23,['#17578c','#0a3262','#041a3a','#0d3a6a']),deep,1.2)
    disk(c,0,0,20.8,null,'#ffebc69e',.86)
    line(c,'M-20 -9 Q-15 -19 -5 -21','#fffcd5',1.65)
    c.scale(.91,.91)
  }
  c.shadowColor='#001432a1';c.shadowBlur=3;c.shadowOffsetY=3
  switch(i){
    case 0:
      for(let j=0;j<2;j++){
        shape(c,'M-9 -7 Q3 -18 17 -7 Q5 4 -9 -5 L-16 -1 Q-14 -7 -16 -12Z',white)
        disk(c,10,-8,1,deep);c.rotate(PI)
      }
      break
    case 1: label(c,'×10',0,1,23,white,null,42,1.15);break
    case 2:
      line(c,'M-17 11 C1 11 -3 -10 12 -10 M-17 -10 Q-9 -10 -6 -5 M4 5 Q7 11 13 11',white,5)
      for(const y of [-10,11]){c.save();c.translate(9,y);shape(c,'M0 -7 L10 0 0 7Z',white);c.restore()}
      break
    case 3:case 4:
      if(i===4)c.rotate(PI/4)
      for(let j=0;j<4;j++){
        line(c,i===3?'M0 -20V-6 M-5 -11L0 -6 5 -11':'M0 -6V-19 M-6 -13L0 -19 6 -13',white,3.8)
        c.rotate(PI/2)
      }
      break
    case 6:case 7:
      disk(c,-5,-7,6,white)
      shape(c,'M-16 12Q-16 1 -5 1Q4 1 4 12Z',white)
      line(c,'M6 0H18',white,3.8)
      if(i===7)line(c,'M12 -6V6',white,3.8)
      break
    case 8: label(c,'?',0,2,39,white,null,35,2);break
    case 5:line(c,'M1 0 C0 -6 -7 0 -3 5 C5 13 15 -2 6 -10 C-7 -21 -24 2 -9 14 Q0 22 13 13 Q20 7 17 -5',white,4.4)
  }
  return a
}
const beads=[false,true].map(b=>Array.from({length:9},(_,i)=>badge(i,b)))
// Den stilla bottnen och optiken ritas under alla spelobjekt.
class Water{
  constructor(el){
    this.el=el; this.index=-1
    const gl=!(location.protocol==='file:'&&!assets.scene0.startsWith('data:'))&&el.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true,failIfMajorPerformanceCaveat:true})
    if(!gl){this.c=el.getContext('2d',{alpha:false});return}
    this.gl=gl
    const program=gl.createProgram()
    const shader=(type,source)=>{
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(program,s)
    }
    shader(gl.VERTEX_SHADER,`attribute vec2 a; varying vec2 uv;
      void main(){uv=vec2(0.5+0.5*a.x,0.5-0.5*a.y);gl_Position=vec4(a,0.,1.);}`)
    shader(gl.FRAGMENT_SHADER,`precision highp float; varying vec2 uv;
      uniform sampler2D floorTex; uniform float t; uniform vec3 light;uniform float density;
      void main(){
        vec2 p=uv*vec2(16.,9.)*density;
        vec2 a=sin(p.yx*2.7+t*.74+cos(p*1.52-t*.41));
        vec2 b=cos(p*3.1-t*.58+1.35*a.yx);
        vec2 d=(a*.85+b*.46)*vec2(.0016,.0026);
        vec3 base=texture2D(floorTex,uv+d).rgb;
        float flicker=sin(p.x+1.4*p.y+t*.46+a.y);
        float rip=pow(max(0.,1.-abs(a.x+a.y+b.x*.58+b.y*.7)),10.);
        float ray=pow(max(0.,sin(p.x*.9+p.y*.46+a.x*.16-t*.34)),5.);
        gl_FragColor=vec4(base*(.98+.024*flicker)+light*(.066*rip+.037*ray),1.);
      }`)
    gl.linkProgram(program);gl.useProgram(program)
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
    this.t=gl.getUniformLocation(program,'t');this.light=gl.getUniformLocation(program,'light');this.density=gl.getUniformLocation(program,'density')
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    el.addEventListener('webglcontextlost',event=>{event.preventDefault();this.el.style.opacity=0})
  }
  draw(i,t,busy){
    const pic=bottoms[i]
    if(!pic.naturalWidth)return
    if(i===this.index&&t>=this.last&&t-this.last<1/(busy?12:30))return
    const gl=this.gl,el=this.el,w=el.width,h=el.height
    const light=[[1,1,.75],[.56,.86,.81],[1,1,1],[1,.78,.47],[.85,1,1],[.7,.88,1],[.74,.34,1],[.8,.95,1],[1,.94,.46],[1,.68,.26]][i]
    if(gl){
      if(this.index!==i){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic)
        gl.uniform3fv(this.light,light);gl.uniform1f(this.density,[1,.72,1.5,.52,.7,.84,.48,.78,.93,.8][i])
      }
      gl.uniform1f(this.t,t);gl.drawArrays(gl.TRIANGLES,0,3)
    }else{
      const c=this.c,step=busy?12:4
      for(let y=0;y<h;y+=step){
        const x=Math.sin(y*.025+t)*2+Math.cos(.042*y-t*.57)
        const sy=y*(pic.height-6)/h+3+Math.sin(y*.032+t)*1.6
        c.drawImage(pic,3+x,sy,pic.width-6,(pic.height-6)*step/h+.1,0,y,w,step)
      }
      const col=light.map(x=>Math.floor(x*255)).join(',')
      for(let j=0;j<6;j++){
        const x=w*((j*.217+.03*t)%1.3-.18)
        const g=grad(c,x,0,x+240,110,['rgba('+col+',0)','rgba('+col+',.055)','rgba('+col+',0)'])
        c.fillStyle=g;c.fillRect(0,0,w,h)
      }
      c.lineWidth=1.6
      for(let j=0;j<43;j++){
        const u=(.01*t+j*.382)%1,v=(j*.713+.018*t)%1
        c.beginPath();c.moveTo(u*w,v*h)
        c.quadraticCurveTo(u*w+32,v*h+18*Math.sin(t+j),u*w+64,v*h+14*Math.cos(.54*t+j))
        c.strokeStyle='rgba('+col+','+(.05+.05*Math.sin(t+j))+')';c.stroke()
      }
    }
    this.index=i;this.last=t
  }
}
function drops(c,x,y,r,t,n=16){
  c.save();c.globalAlpha=clamp(1-t,0,1)
  for(let i=0;i<n;i++){
    const a=TAU*(i/n+.04*Math.sin(i*9)),d=r+(26+22*Math.cos(i*13.4))*t*2
    const px=x+d*Math.cos(a),py=y+d*Math.sin(a)-Math.sin(t*PI)*(11+10*Math.sin(i*27))
    const b=2+(i*19)%5
    disk(c,px,py,b,'#57e5fa9c','#fff',1.5);disk(c,px-1,py-b/2,b*.32,'white')
    if(t<.5)line(c,'M'+px+' '+py+' L'+(px-12*Math.cos(a))+' '+(py-12*Math.sin(a)+5),'#fff9',1.6)
  }
  c.restore()
}
function ripple(c,x,y,r,t,color='#fff'){
  if(t<0||t>=1)return
  c.save();c.globalAlpha=(1-t)*.85
  disk(c,x+1,y+3,r+91*Math.sqrt(t),null,'#00495988',4)
  disk(c,x,y,r+91*Math.sqrt(t),null,color,3.2)
  c.restore()
}
function token(c,p,flash){
  const {x,y,r}=p,color='#ed361a'
  c.save();c.translate(x,y)
  c.shadowColor=flash?'#ffcd63':'#00263d99';c.shadowBlur=flash?30:8;c.shadowOffsetY=flash?0:9
  disk(c,0,0,r-1,'#083349','#041c32',2)
  c.shadowColor='transparent'
  const size=r*.798
  disk(c,0,0,r-1,'#fff0c9')
  for(let i=0;i<8;i++){
    const start=i*PI/4-.18
    c.beginPath();c.arc(0,0,r*.89,start,start+PI/4)
    c.strokeStyle=i%2?'#fff5d8':'#ec311c';c.lineWidth=.19*r;c.stroke()
  }
  const gloss=c.createRadialGradient(0,0,r*.79,0,0,r)
  ;['#250f0cd1','#80411d50','#ffffff73','#ffebc633','#4d180a96'].forEach((col,i)=>gloss.addColorStop(i/4,col))
  disk(c,0,0,r,gloss,'#042442',1.7)
  disk(c,0,0,size,'#ffeaca','#041b35',2.4)
  c.save();c.clip()
  const im=photo(p),k=size*(1+.12*flash)
  if(im.naturalWidth)c.drawImage(im,-k,-k,k*2,k*2)
  c.restore()
  if(flash) {c.globalAlpha=flash;disk(c,0,0,r-3,null,'white',5);c.globalAlpha=1}
  c.restore()
  const t=tag(p),cy=t.y+t.h/2
  c.save()
  c.beginPath();c.roundRect(t.x,t.y+1,t.w,t.h-2,20)
  c.fillStyle=grad(c,t.x,t.y,t.x,t.y+t.h,['#102f52','#03162f'])
  c.shadowColor='#00223a99';c.shadowBlur=5;c.shadowOffsetY=4;c.fill();c.shadowColor='transparent'
  c.strokeStyle='#fff3ce';c.lineWidth=2;c.stroke()
  const name=Array.from(p.name)
  label(c,name.length>12?name.slice(0,11).join('')+'…':p.name,x-16,cy+1,23,'white',null,t.w-49)
  disk(c,t.x+t.w-18,cy,18.3,color,'white',2)
  label(c,String(p.score),t.x+t.w-18,cy+1,24,'white','#081b3680',30)
  c.restore()
}
function descend(c,p,time,paint){
  const age=time-p.at
  if(age<0)return
  const t=age/C.fall
  if(t<1){
    const rem=(1-t)**2
    c.save();c.globalAlpha=Math.min(1,t*3.4)
    disk(c,p.x,p.y,p.r*(1-.3*rem),'#00234538')
    c.translate(p.x,p.y-Math.min(185,p.y+45)*rem)
    c.scale(1+.48*rem,1+.48*rem)
    c.translate(-p.x,-p.y);paint();c.restore()
  }else{
    const dt=age-C.fall
    if(dt<.72){
      ripple(c,p.x,p.y,p.r,dt/.72)
      drops(c,p.x,p.y,p.r,dt/.72,p.name?16:6)
    }
    paint()
  }
}
function render(canvas,game){
  const c=canvas.getContext('2d')
  c.setTransform(canvas.width/C.w,0,0,canvas.height/C.h,0,0)
  c.clearRect(0,0,C.w,C.h)
  if(!game)return
  const time=game.time
  const hits=game.effects.filter(e=>e.kind==='hit')
  for(const e of game.effects){
    const t=time-e.start
    if(e.kind==='resize'){
      const player=game.players.find(p=>p.id===e.id)
      ripple(c,player.x,player.y,player.r,t/.9,player.color)
      ripple(c,player.x,player.y,player.r,(t-.14)/.86)
      if(t<.67)drops(c,player.x,player.y,player.r,t/.67,16)
    }
    if(e.kind==='drop'){
      for(const lag of [0,.16,.32])ripple(c,e.x,e.y,12,t-lag)
      drops(c,e.x,e.y,16,t*1.6,21)
    }
    if(e.kind==='hit'){
      const p=game.players.find(p=>p.id===e.id)
      ripple(c,p.x,p.y,p.r,(t-.09)/.71)
      ripple(c,p.x,p.y,p.r,(t-.20)/.6,'#fffbc8')
      drops(c,p.x,p.y,p.r,t/.8,24)
      drops(c,e.x,e.y,5,t/.55,12)
    }
  }
  c.save();c.shadowColor='#022b499c';c.shadowBlur=8;c.shadowOffsetY=9
  for(const p of game.items)descend(c,p,time,()=>{
    const floats=game.settings.floats,r=p.r*(floats?1.13:1)
    c.save();c.translate(p.x,p.y);c.rotate(.09*Math.sin(time*2.35+p.id))
    c.beginPath();c.ellipse(0,9,r*.99,r*.66,0,0,TAU);c.strokeStyle='#e3ffffa6';c.lineWidth=1.6;c.stroke()
    c.drawImage(beads[Number(floats)][game.settings.hidden?8:p.type],-r,-r+Math.sin(time*3+p.id)*2,2*r,2*r)
    c.restore()
  })
  c.restore()
  for(const p of game.players){
    const last=hits.filter(e=>e.id===p.id).at(-1)
    descend(c,p,time,()=>token(c,p,last?Math.max(0,1-(time-last.start)/.48):0))
  }
  for(const q of game.queues){
    disk(c,q.x,q.y,18,'#03294de6','#89ffff',2)
    label(c,'+'+q.left,q.x,q.y,17,'white',null,28)
  }
  if(game.phase==='falling'){
    const t=(time-game.dropStart)/C.drop
    disk(c,800,451,8+14*t,'#05304055')
    koi(c,{x:800,y:450-(1-t*t)*250,a:game.heading,skin:game.firstSkin,tail:12*(time-game.dropStart-C.drop),turn:0},1+1.25*(1-t))
  }
  for(const f of game.fish){
    if(f.spin)ripple(c,f.x,f.y,13,(f.spin.elapsed*2)%1)
    koi(c,f)
  }
  const numbers=[]
  for(const e of game.effects){
    const t=time-e.start
    if(e.kind==='power'){
      ripple(c,e.x,e.y,13,t);c.save();c.globalAlpha=Math.min(1,(1-t)*3)
      label(c,e.label,clamp(e.x,122,1478),clamp(e.y-45-t*38,36,860),30,'white','#002442',238)
      c.restore()
    }
    if(e.kind!=='hit'||t>.65)continue
    const p=game.players.find(p=>p.id===e.id)
    const lane=e.lane, side=(lane%2?1:-1)*Math.ceil(lane/2)
    let x=clamp(p.x+side*64,38,1562),y=clamp(p.y-p.r-15-62*t,33,852)
    const blocked=(xx,yy)=>numbers.some(n=>Math.abs(n.x-xx)<63&&Math.abs(n.y-yy)<49)||
      game.players.map(tag).concat(C.tools).some(b=>xx>b.x-34&&xx<b.x+b.w+34&&yy>b.y-24&&yy<b.y+b.h+24)
    if(blocked(x,y)){
      for(let j=1;j<=120;j++){
        const a=j*2.4,r=39*Math.sqrt(j)
        const xx=clamp(x+r*Math.sin(a),38,1562),yy=clamp(y+r*Math.cos(a),31,866)
        if(!blocked(xx,yy)){x=xx;y=yy;break}
      }
    }
    numbers.push({x,y})
    c.save();c.translate(x,y);c.rotate(-.11);c.globalAlpha=Math.min(1,(.65-t)*5)
    c.shadowColor='#ffbf00';c.shadowBlur=12
    label(c,'+1',0,0,50,'#fff4c0','#bd1e08',65,3.2)
    c.restore()
  }
}
