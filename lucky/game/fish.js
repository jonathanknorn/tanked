'use strict';
// Spelfisk uppifrån. Alla mått är i spelplanens koordinater, med origo vid huvudet.
// Den böjliga ryggen, bröstfenorna, stjärtfenan och den ledade kroken ritas var för sig.
const fishInk='#041a42',fishEdge='#fff1cd'
function treble(c){
  const steel=grad(c,0,-7,0,7,['#e2efe9','#7199ac','#fffcdf','#8eaab3','#fff6cf'])
  const hooks='M-2 0H-15 C-24 0 -21 -10 -12 -6 L-10 -5 M-15 0 C-24 0 -21 10 -12 6 L-10 5'
  line(c,hooks,fishEdge,3.8)
  line(c,hooks,fishInk,3.05)
  line(c,hooks,steel,1.22)
  for(const s of [-1,1]){
    c.save();c.scale(1,s)
    shape(c,'M-14 3.2 L-9 4.7 -13.1 7.7 -12.4 5.9Z',fishInk)
    c.restore()
  }
  disk(c,-1,0,3.05,steel,fishInk,1.25)
  disk(c,-1,0,1.32,fishInk)
  line(c,'M-.8 0L4.9 0',fishInk,3.3)
  line(c,'M-.8 0L4.9 0',fishEdge,1.15)
}
function koi(c,f,scale=1){
  const a=f.tail*.89,turn=clamp(f.turn||0,-4,4)
  const swish=Math.sin(a),bend=swish*2.15+turn*.67
  const base=Math.sin(a-.69)*5.7+turn*1.52
  const flap=-.32*Math.sin(a-1.52)-turn*.037
  const ink=fishInk,cream=fishEdge,orange='#ff6411'
  c.save();c.translate(f.x,f.y);c.rotate(f.a);c.scale(scale,scale)
  c.lineCap=c.lineJoin='round'
  if(scale===1){
    for(const s of [-1,1]){
      c.save();c.scale(1,s)
      line(c,`M4 10Q-12 24 -41 ${22+base*.45*s}T-82 24`,'#ebffffa8',1.25)
      line(c,`M-23 27Q-42 ${29+base*.5*s} -65 30`,'#d7ffff80',.82)
      for(let j=0;j<5;j++){
        const u=(j/5+a*.057)%1
        disk(c,-52-u*48,12+u*12+Math.sin(j*4+a*.45)*4,1+u*1.1,null,'rgba(239,255,255,'+.82*(1-u)+')',1)
      }
      c.restore()
    }
  }
  c.rotate(-.048*swish)
  const body=new Path2D()
  body.moveTo(11.9,0)
  body.bezierCurveTo(11.9,-8.6,1.5,-13.6,-10,-12.1)
  body.bezierCurveTo(-22,bend-11.3,-29,base-3.1,-40,base-2.85)
  body.quadraticCurveTo(-45,base,-40,base+2.85)
  body.bezierCurveTo(-29,base+3.1,-22,bend+11.3,-10,12.1)
  body.bezierCurveTo(1.5,13.6,11.9,8.6,11.9,0)
  body.closePath()
  c.save();c.translate(-3,4);c.fillStyle='#00253870';c.fill(body);c.restore()

  // Stjärtens delade fenstrålar rör sig i fas efter ryggen.
  c.save();c.translate(-38,base);c.rotate(flap)
  const tail='M3 -2 Q-6 -9.8 -17 -11 Q-19 -11.2 -18.3 -8 L-15.5 -1.5 Q-15 0 -15.5 1.5 L-18.3 8 Q-19 11.2 -17 11 Q-6 9.8 3 2 Z'
  line(c,tail,cream,3.35)
  shape(c,tail,grad(c,-18,0,0,0,['#ff9220','#ff5412','#ed3014']),ink,1.88)
  for(const s of [-1,1]){
    c.save();c.scale(1,s)
    shape(c,'M1 0Q-8 1 -16.3 8.7Q-12 3.1 -3 0Z',ink)
    line(c,'M-5 0L-14.4 3.8',ink,1)
    c.restore()
  }
  disk(c,-14.5,0,2.4,cream,ink,1.1)
  c.translate(-19,0)
  c.translate(4.5,0)
  c.rotate(.52*Math.sin(a-1.1)+turn*.055)
  c.translate(-4.5,0)
  treble(c)
  c.restore()

  // Bröstfenorna tar ett kortare slag på insidan av en sväng.
  for(const s of [-1,1]){
    c.save();c.scale(1,s);c.translate(-6,8.7)
    c.rotate(.18*Math.sin(a+.7)+s*turn*.042)
    const fin='M1 -1Q-.4 9.5 -12.6 10.1 Q-15.8 9.7 -14 5.8 L-9.4 -1.6Z'
    line(c,fin,cream,3.3)
    shape(c,fin,grad(c,-12,9,-3,1,['#ffac29','#ff5811','#e8310d']),ink,1.7)
    line(c,'M-3.1 1.6Q-5.8 6 -11.1 8 M-6.8 1.5L-12.5 5.8',ink,1.04)
    c.restore()
  }
  c.strokeStyle=cream;c.lineWidth=3.55;c.stroke(body)
  c.fillStyle=grad(c,0,-12.5,0,12.5,['#dd2f08','#ff6f0b','#ff9127','#ff5808','#df2b09'])
  c.fill(body)
  c.save();c.clip(body)
  // Blå sadel med ljusa fjäll och glesare teckning nära stjärten.
  const back=new Path2D()
  back.moveTo(-44,base)
  back.bezierCurveTo(-28,base-2,-21,bend-11.4,-5.7,-11.15)
  back.quadraticCurveTo(-.5,0,-5.7,11.15)
  back.bezierCurveTo(-21,bend+11.4,-28,base+2,-44,base)
  c.fillStyle=grad(c,0,-9,0,9,['#031737','#0d3d88','#175bb3','#103976','#02173b'])
  c.fill(back)
  c.save();c.clip(back)
  for(let i=0;i<6;i++){
    const u=i/5,cy=(2*u*(1-u)*bend+u*u*base)*.8
    for(const side of [-1,1]){
      for(let j=0;j<(i<3?2:1);j++){
        c.save();c.translate(-8.6-i*4.5-2*j,cy+side*(2.5+4*j)*(1-.59*u))
        c.rotate(-side*.65)
        c.beginPath();c.ellipse(0,0,1.54-.37*u,.91-.22*u,0,0,TAU)
        c.fillStyle=j?cream:'#b6deff';c.fill();c.restore()
      }
    }
  }
  c.restore()
  line(c,`M-5 -0.5Q-16 ${bend-.5} -32 ${base*.83}`,ink,2.4)
  line(c,`M-7 -1Q-16 ${bend-1.2} -28 ${base*.66-.5}`,'#81baff',.78)
  c.restore()
  c.strokeStyle=ink;c.lineWidth=1.77;c.stroke(body)
  c.save();c.translate(-38,base);c.rotate(flap)
  shape(c,'M-8 -2.05L2 -1.65 L5 0 L2 1.65 L-8 2.05 L-4 0Z','#f95a0c')
  shape(c,'M-10 -.65L4 -1 L7 0 L4 1 L-10 .65 L-6 0Z',ink)
  c.restore()
  // Ansiktet förblir centrerat kring träffpunkten när kroppen svänger.
  for(const side of [-1,1]){
    c.save();c.scale(1,side)
    line(c,'M-1.9 3.6Q-1.3 7.8 -5.8 10.6',ink,1.02)
    line(c,'M.1 4.6Q-.1 7.5 -1.4 8.5','#b83109',.72)
    disk(c,4.35,7.36,3.63,cream,ink,1.33)
    disk(c,4.95,7.46,2.37,ink)
    disk(c,5.63,6.65,.81,'white')
    c.restore()
  }
  line(c,'M8.2 -4.1Q12.7 0 8.2 4.1',ink,1.48)
  line(c,'M-.3 -2.6Q2.7 -3.2 5 -1.1','#fff1ac',1.42)
  c.restore()
}
