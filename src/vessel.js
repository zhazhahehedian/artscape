// Hull stations, sails and fittings share local coordinates so the whole
// vessel can roll as one object. Every mark is fixed to the painted surface.
export function buildVessel(pen) {
  const {tri, quad} = pen
  const {sin,cos,PI,pow,abs,max,min} = Math
  const tau=PI*2
  let seed=1633
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const add=(a,b)=>a.map((v,i)=>v+b[i])
  const sub=(a,b)=>a.map((v,i)=>v-b[i])
  const mul=(v,k)=>v.map(x=>x*k)
  const at=(a,b,k)=>add(a,mul(sub(b,a),k))
  const move=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz]
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
  const unit=v=>mul(v,1/(Math.hypot(...v)||1))
  const clamp=v=>max(0,min(1,v))
  const tone=(hex,k=1)=>[1,3,5].map(i=>clamp(parseInt(hex.slice(i,i+2),16)*k/255))
  const tar='#25191b', iron='#342829', rope='#6c4930', amber='#d9984c', gold='#ffce78'

  // Cut poles into tapered facets, painting the lit faces towards port.
  function spar(a,b,r,s,color,n=6,cap=true){
    const axis=unit(sub(b,a))
    const side=unit(cross(axis,abs(axis[1])>.98?[0,0,1]:[0,1,0]))
    const top=cross(axis,side)
    const normal=t=>add(mul(side,cos(t*tau/n)),mul(top,sin(t*tau/n)))
    const end=(p,d,i)=>add(p,mul(normal(i),d))
    for(let i=0;i<n;i++){
      const [x,y,z]=normal(i+.5)
      const light=clamp(.44-.65*x+.74*y+.25*z)
      const tint=tone(color,.47+.98*light)
      quad(end(a,r,i),end(a,r,i+1),end(b,s,i+1),end(b,s,i),tint)
      if(cap && i>0 && i<n-1){
        tri(end(a,r,0),end(a,r,i),end(a,r,i+1),tone(color,.64))
        tri(end(b,s,0),end(b,s,i),end(b,s,i+1),tone(color,1.18))
      }
    }
  }
  function cord(a,b,r=.018,color=rope,sag=0){
    if(!sag) return spar(a,b,r,r,color,3,false)
    let p=a
    for(let j=1;j<=5;j++){
      const t=j/5
      const q=move(at(a,b,t),0,-4*sag*t*(1-t),.08*sag*sin(PI*t))
      spar(p,q,r,r,color,3,false)
      p=q
    }
  }
  function lash(a,b,t,r,count=4,stride=.024){
    const axis=unit(sub(b,a)), p=at(a,b,t)
    for(let i=0;i<count;i++){
      const f=add(p,mul(axis,stride*(i-(count-1)/2)))
      spar(f,add(f,mul(axis,stride*.88)),r,r,i%2?'#a47647':'#70503b',7,false)
    }
  }

  // The stem has a long rake. The quarters flare above a narrow keel.
  // x, half-beam, extra sheer, and station offset at the waterline.
  const stations=[
    [-5.3,.027,.51,1.03],[-5.02,.31,.39,.74],[-4.67,.61,.26,.50],
    [-4.25,.89,.19,.34],[-3.76,1.13,.12,.23],[-3.14,1.32,.064,.14],
    [-2.43,1.45,.03,.094],[-1.62,1.51,.009,.055],[-.81,1.54,0,.028],
    [0,1.55,0,0],[.83,1.54,.004,-.032],[1.61,1.50,.015,-.064],
    [2.31,1.43,.049,-.10],[2.89,1.35,.10,-.15],[3.43,1.24,.17,-.21],
    [3.87,1.13,.25,-.28],[4.24,1,.33,-.36],[4.5,.88,.408,-.45]
  ]
  const boards=[
    // height, beam factor, fraction of bow rise, pigment
    [-1,.03,0,'#2c2422'],[-.78,.39,.06,'#302422'],[-.5,.65,.13,'#46312a'],
    [-.24,.806,.20,'#342829'],[.01,.91,.29,'#352224'],[.226,.96,.36,'#563324'],
    [.412,.988,.43,'#75412a'],[.59,1.002,.52,'#462523'],[.733,1.005,.59,'#8b4e2d'],
    [.883,1.002,.65,'#613428'],[1.024,.996,.72,'#301e1d'],[1.145,.991,.79,'#754128'],
    [1.278,.981,.88,'#482827'],[1.417,.971,1,'#201819'],[1.47,.971,1,'#ac6933']
  ]
  const last=stations.length-1, rim=boards.length-1
  function hull(i,j,k){
    const [x,w,h,shift]=stations[i], [y,b,rise]=boards[j]
    return [x+shift*max(0,1-y/1.02),y+h*rise,k*w*b]
  }
  const deck=(i,k)=>[stations[i][0],1.02,stations[i][1]*k*.972]
  const inset=(i,k,dy=0)=>move(hull(i,rim,k),0,dy,-k*min(.115,stations[i][1]*.9))
  for(let i=0;i<last;i++){
    const a=deck(i,-1), b=deck(i,1), c=deck(i+1,1), d=deck(i+1,-1)
    quad(a,b,c,d,'#67402b')
    quad(hull(i,0,1),hull(i,0,-1),hull(i+1,0,-1),hull(i+1,0,1),tar)
    for(const k of [-1,1]){
      for(let j=0;j<rim;j++){
        const f=hull(i,j,k), g=hull(i+1,j,k), h=hull(i+1,j+1,k), m=hull(i,j+1,k)
        const p=(u,v,dz=.007)=>move(at(at(f,g,u),at(m,h,u),v),0,0,k*dz)
        const value=(k<0?.78:1)*(.75+.40*clamp(1-i/last)+random()*.18)
        quad(f,g,h,m,tone(boards[j][3],value))
        if(j<3)continue
        quad(p(0,0),p(1,0),p(1,.096),p(0,.096),'#24181a')
        // Broken, tapering strokes trace the grain of each clinker plank.
        for(let n=0;n<3;n++){
          const u=random()*.58, v=n===0?.85:random()*.7+.17
          const end=u+(1-u)*(.4+.6*random())
          const col=n===0 ? (j===8||j===11?amber:'#b47845') : (n===1?'#28191a':'#a05d35')
          tri(p(u,v,.012),p(end,v+.074,.012),p(u+.06,v-.135,.012),tone(col,value))
        }
      }
      quad(deck(i,k),deck(i+1,k),inset(i+1,k),inset(i,k),k<0?'#815234':'#3e2822')
      const inner=(t,h)=>move(at(at(deck(i,k),inset(i,k),h),
        at(deck(i+1,k),inset(i+1,k),h),t),0,0,-k*.013)
      for(const f of [.12,.42,.73]){
        quad(inner(.01,f),inner(.99,f),inner(.99,f+.036),inner(.01,f+.036),tar)
        tri(inner(.14,f+.095),inner(.87,f+.126),inner(.33,f+.17),k<0?'#b98248':'#694a2f')
      }
      quad(hull(i,rim,k),hull(i+1,rim,k),inset(i+1,k),inset(i,k),tone(amber,.72+random()*.48))
      for(const j of [7,11,14]){
        const pt=n=>move(hull(n,j,k),0,-.024,k*.016)
        const p=pt(i), q=pt(i+1), w=j===14?.058:.034
        spar(p,q,w,w,j===14?'#985e32':'#4d2a20',4,false)
        cord(move(p,0,w*.78,k*.18*w),move(q,0,w*.78,k*.18*w),w*.25,j===7?'#916136':gold)
      }
      if(i && i<last){
        const p=move(deck(i,k),0,0,-k*.115)
        spar(p,inset(i,k,.027),.054,.044,'#74412b',4)
        for(const j of [8,12]){
          const v=move(hull(i,j,k),0,.046,.018*k)
          tri(move(v,0,.033,0),move(v,-.019,-.007,0),move(v,.019,-.011,0),amber)
        }
      }
    }
  }

  // Planks are clipped against each station, keeping the working deck level.
  const halfWidth=x=>{
    const i=stations.findIndex(s=>s[0]>=x)
    if(i<=0)return stations[0][1]*.947
    const a=stations[i-1], b=stations[i]
    return (a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))*.947
  }
  for(let i=0;i<last;i++){
    const x0=stations[i][0], x1=stations[i+1][0]
    for(let j=-8;j<8;j++){
      const lo=j*.186+.004, hi=lo+.178
      if(max(halfWidth(x0),halfWidth(x1))<=max(lo,-hi))continue
      const edge=(x,z)=>[x,1.022,max(-halfWidth(x),min(z,halfWidth(x)))]
      const stain=(.98-.27*(x0+5)/10+.05*sin(81*j))*(.85+random()*.23)
      const a=edge(x0,lo),b=edge(x1,lo),c=edge(x1,hi),d=edge(x0,hi)
      const wood=tone('#b17a48',stain)
      if(b[2]!==c[2])tri(a,b,c,wood)
      if(a[2]!==d[2])tri(a,c,d,wood)
      const z=lo+.05+random()*.076
      if(edge(x0,z)[2]!==edge(x0,z+.022)[2])tri(move(edge(x0,z),0,.002,0),
        move(edge(x0,z+.022),0,.002,0),move(edge(x1,z+.013),0,.002,0),j%3? '#725038':'#d9ab69')
    }
  }

  // Carved transom, raised stem and the iron shoe below the bowsprit.
  for(const i of [0,last]){
    const dir=i===0?-1:1
    for(let j=0;j<rim;j++){
      quad(hull(i,j,-1),hull(i,j,1),hull(i,j+1,1),hull(i,j+1,-1),tone(boards[j][3],i?.69:1.16))
      if(j>5 && i)cord(move(hull(i,j,1),.016,0,0),move(hull(i,j,-1),.016,0,0),.02,j%3?tar:amber)
    }
    const inner=p=>move(p,-.039*dir,0,0)
    quad(inner(deck(i,-1)),inner(deck(i,1)),inner(inset(i,1)),inner(inset(i,-1)),tar)
    spar(hull(i,rim,1),hull(i,rim,-1),.075,.075,'#ac6a3f',6)
    for(const k of [-1,1]){
      const end=j=>move(hull(i,j,k),dir*.018,0,0)
      for(const j of [0,3,6,9,12]){
        spar(end(j),end(min(j+3,rim)),.057,.061,'#593323',4,false)
      }
    }
  }
  for(const k of [-1,1]){
    const p=[4.54,1.334,.052*k]
    for(let i=0;i<8;i++){
      const curl=t=>move(p,0,.16*sin(t*.82)*(.9-t/11),k*(.078*t+.12*sin(t*.9)))
      cord(curl(i),curl(i+1),.031,amber)
    }
  }
  spar([-4.25,.01,0],[-5.3,1.09,0],.105,.105,'#6d3b26',7)
  spar([-5.3,1.09,0],[-5.39,2.17,0],.109,.085,'#6d3b26',7)
  spar([-5.39,2.17,0],[-5.50,2.25,0],.107,.065,amber,7)

  const step=[-.55,1.02,0], peak=[.16,8.94,-.11]
  const mast=y=>at(step,peak,(y-step[1])/(peak[1]-step[1]))
  const heel=[-4.18,1.163,0], beak=[-7.16,3.43,.12]
  const throat=mast(6.51), tip=[3.96,8.08,-.72]
  spar(step,peak,.164,.064,'#754526',10)
  spar(step,mast(1.21),.244,.214,'#68422d',8)
  for(const h of [1.31,2.04,2.87,5.78,6.29,6.68,7.41,8.11,8.87]){
    const t=(h-1.02)/7.92, r=.167-.098*t
    spar(mast(h-.04),mast(h+.04),r+.012,r+.011,iron,8,false)
    lash(step,peak,t+.009,r+.012,3,.027)
  }
  for(let i=0;i<48;i++){
    const y=1.31+random()*6.9, r=.166-.0125*(y-1)
    const x=-r*(.32+random()*.42), z=Math.sqrt(r*r-x*x)
    const pt=(h,dx)=>move(mast(h),x+dx,0,z)
    tri(pt(y,-.014),pt(y+.1,.013),pt(y+random()*.61+.15,.009),i%4?amber:gold)
  }
  spar(heel,beak,.118,.056,'#88512d',8)
  for(const t of [.30,.42,.83,.961])lash(heel,beak,t,.131-.064*t)
  spar(move(throat,-.21,-.09,0),tip,.095,.055,'#865127',7)
  for(const t of [.04,.34,.67,.96])lash(throat,tip,t,.108-.04*t,3)
  const tack=move(mast(3.48),.14,0,-.01), clew=[3.73,3.955,-.29]
  const boom=move(clew,.21,.045,-.012)
  spar(mast(3.39),boom,.079,.056,'#62402d',7)
  lash(mast(3.39),boom,.08,.093)
  lash(mast(3.39),boom,.92,.078)
  // Six uneven widths of canvas. The sewn panels billow together, but
  // each takes the light differently along its edge and along the reef.
  const rows=23, cols=32
  const torn=[0,.015,.024,.044,.027,.032,.167,.10,.072,.024,.104,.078,
    .027,.024,.031,.073,.131,.086,.183,.040,.036,.01,.007,0]
  function sail(u,v){
    const seam=sin(PI*u), arc=sin(PI*v)
    const head=at(move(throat,.12,-.034,0),move(tip,-.21,-.12,.023),u)
    const foot=at(tack,clew,u)
    const base=at(foot,head,v)
    const crease=sin(39*u+3.6*v+2*sin(PI*v))*seam
    const pull=sin(19*v+15*u)*pow(1-v,3)+cos(23*u-7*v)*v**3
    return move(base,arc*(.15+.30*seam+.27*u),-.085*seam+pull*.036,
      .88*arc*seam+.21*arc*u+.061*crease*arc+.10*pull*seam + u**6*sin(21*v)*.127)
  }
  const ground=tone('#65402c'), half=tone('#ca893f'), light=tone('#ffdb8a'), sun=tone('#fff2c4')
  function canvasColor(u,v){
    const fold=sin(u*39+3.6*v+2*sin(PI*v))*.074+sin(19*v+15*u)*.043
    const beam=Math.exp(-7*(u-.53+v*.34)**2-1.65*(v-.69)**2)
    const draw=.17+.29*v+beam*.71-.18*u+fold+random()*.094
    const t=clamp(draw)
    return t<.47?at(ground,half,t/.47):t<.84?at(half,light,(t-.47)/.37):at(light,sun,(t-.84)/.16)
  }
  // Pointed flakes use barycentric positions on each triangle, so the
  // close view retains the same brush hatching when seen from the deck.
  function canvasFace(a,b,c,col){
    tri(a,b,c,col)
    if(random()<.65){
      const root=at(a,b,.1+random()*.4)
      const edge=at(a,b,.63+random()*.3)
      const point=at(root,c,.48+random()*.5)
      const k=(random()<.5?.20:-.15)
      const ink=col.map(x=>clamp(x*(1+k)))
      for(const side of [-1,1]){
        const lift=p=>move(p,0,0,.0045*side)
        tri(lift(root),lift(at(root,edge,.44)),lift(point),ink)
      }
    }
  }
  const panel=(i,j)=>sail(i/cols*(1-torn[j]*(i/cols)**4),j/rows)
  for(let j=0;j<rows;j++){
    for(let i=0;i<cols;i++){
      const a=panel(i,j), b=panel(i+1,j), c=panel(i+1,j+1), d=panel(i,j+1)
      const col=canvasColor((i+.5)/cols,(j+.5)/rows)
      // Small gaps in the leech interrupt the silhouette and admit sky.
      if((j===11&&i===22)||(j===5&&i===25)||(j===18&&i===24))continue
      canvasFace(a,b,d,col)
      canvasFace(c,d,b,col.map(v=>clamp(v*(.94+random()*.10))))
      if((i%5===0&&i<29)||j===0){
        const dark=col.map(v=>v*.70)
        const p=(f,g)=>move(at(f,g,.063),0,0,.007)
        if(i%5===0)quad(move(a,0,0,.008),p(a,b),p(d,c),move(d,0,0,.008),dark)
        if(!j)quad(move(a,0,0,.009),p(a,d),p(b,c),move(b,0,0,.009),dark)
      }
    }
    if(j%3===0){
      cord(panel(0,j),mast(panel(0,j)[1]-.035),.021,'#8e582d')
    }
    if([5,6,10,15,17,18].includes(j)){
      // Loose strips caught in the same gust as the pennant.
      const a=panel(cols,j), b=panel(cols,j+1)
      const width=.37+.49*random(), length=.36+random()*.58
      const edge=t=>move(a,length*t,.101*(sin(t*7+j)-sin(j))+.24*t,.15*t)
      const ribbon=t=>add(edge(t),mul(sub(b,a),width*(1-.82*t)))
      for(let i=0;i<6;i++){
        const t=i/6, n=t+1/6
        quad(edge(t),edge(n),ribbon(n),ribbon(t),tone('#c4853e',1+.22*cos(7*t+j)))
      }
    }
  }
  // Reef bands and the ties dangling on both faces of the sail.
  for(const j of [4,9]){
    for(let i=0;i<cols;i++){
      const a=panel(i,j),b=panel(i+1,j),c=panel(i,j+1),d=panel(i+1,j+1)
      for(const k of [-1,1]){
        const lift=p=>move(p,0,0,.009*k)
        quad(lift(a),lift(b),lift(at(b,d,.092)),lift(at(a,c,.092)),i<19?'#cb924d':'#8c562f')
        if(i%5===2){
          const p=move(a,.046,-.09,.042*k)
          tri(lift(a),move(lift(a),.028,0,0),p,'#a56232')
          tri(p,move(p,.018,0,0),move(p,-.014,-.13,.03*k),'#904c28')
        }
      }
    }
  }
  // A narrow scrap of staysail still draws on the forestay.
  const stay=mast(7.52)
  const jibA=at(beak,stay,.12), jibB=at(beak,stay,.91), jibC=[-1.75,4.16,.23]
  const jib=(u,v)=>{
    const base=at(at(jibA,jibC,u),jibB,v)
    return move(base,.15*sin(PI*u)*(1-v),-.25*sin(PI*u)*(1-v),
      .64*sin(PI*u)*(1-v)*(.82+sin(v*PI))+.11*sin(16*u-6*v)*sin(PI*u)*(1-v))
  }
  for(let i=0;i<14;i++)for(let j=0;j<12;j++){
    const a=jib(i/14,j/12), b=jib((i+1)/14,j/12)
    const c=jib((i+1)/14,(j+1)/12), d=jib(i/14,(j+1)/12)
    const col=at(tone('#74442d'),tone('#ffe5a8'),clamp(.74-i*.038+sin(.9*i-.34*j)*.18+random()*.18))
    canvasFace(a,b,c,col)
    if(j<11)canvasFace(c,d,a,col.map(x=>x*.92))
    if(i%3===0)tri(move(a,0,0,.012),move(at(a,b,.096),0,0,.012),move(d,0,0,.012),rope)
  }
  cord(beak,stay,.03,'#503021')
  cord(jibC,[-2.79,1.52,-1.11],.023,rope,.095)
  cord(jibC,mast(4.03),.016,rope,.11)
  for(const k of [-1,1]){
    cord(beak,[-4.32,1.24,k*.86],.021,rope,.11)
    if(k<0)cord(mast(7.92),[-4.79,1.63,-.8],.024,tar,.065)
    cord(mast(8.28),at(throat,tip,k<0?.74:.42),.018,rope,.055)
    cord(boom,[4.2,1.795,k*.95],.022,'#422824',.13)
  }
  // Keep the near rail clear for the oars and the crew.
  for(const k of [-1,1]){
    const heels=[6,7,8,9].map(i=>move(hull(i,rim,k),0,.195,.036*k))
    const high=move(mast(6.15),0,0,k*.115)
    for(const p of heels){
      if(k<0)cord(p,high,.022,'#442a20')
      const q=move(p,0,-.155,0)
      spar(q,p,.059,.051,iron,5)
      spar(move(p,0,0,-.038*k),move(p,0,0,.044*k),.086,.078,'#91532b',7)
      cord(move(p,0,.01,0),move(q,0,-.53,.039*k),.026,tar)
    }
    if(k>0)continue
    for(let i=1;i<=13;i++){
      const p=at(heels[0],high,i/17), q=at(heels[3],high,i/17)
      cord(p,q,.012,i%3?'#67452f':'#986f40')
    }
  }
  cord(mast(8.24),[4.45,1.94,-.86],.02,'#50301b',.085)
  cord(mast(8.63),beak,.017,'#5a3724',.17)
  cord(mast(7.37),move(mast(1.42),.23,0,.08),.019,'#bb8143',.12)
  cord(move(mast(5.85),0,0,.12),[-.96,1.12,.15],.014,rope,.12)
  // A small vermilion pennant with a chipped edge and two loose threads.
  const flag=(u,v)=>move(peak,1.51*u,-.084-.027*u+.122*sin(5*u)-.44*v*(1-u),.18*sin(10*u))
  for(let j=0;j<18;j++){
    const a=j/18,b=(j+1)/18
    const ink=tone('#c8321b',.91+.29*cos(10*a))
    tri(flag(a,0),flag(a,1),flag(b,0),ink)
    if(j<17)tri(flag(b,0),flag(a,1),flag(b,1),ink.map(x=>x*.89))
    tri(move(flag(a,0),0,0,.008),move(flag(a,.14),0,0,.008),move(flag(b,0),0,0,.008),'#ff9846')
  }
  for(const u of [.64,.83])tri(flag(u,1),flag(u+.07,.62),move(flag(u,1),.38,-.1,.03),'#942c1b')
  spar(peak,move(peak,0,.093,0),.095,.027,amber,6)

  function barrel(x,z){
    const stave=(j,y,r)=>[x+r*cos(j*tau/14),1.023+y,z+r*sin(j*tau/14)]
    for(let j=0;j<14;j++){
      const bright=.86-.38*cos(j*tau/14)+.11*random()
      for(const [a,b,r,s] of [[0,.32,.224,.272],[.32,.65,.272,.224]]){
        quad(stave(j,a,r),stave(j+1,a,r),stave(j+1,b,s),stave(j,b,s),tone('#965f32',bright))
      }
      tri(stave(j,.65,.224),stave(j+1,.65,.224),[x,1.673,z],tone('#b6834d',.8+random()*.25))
      for(const y of [.051,.236,.469,.60]){
        const r=.28-.15*abs(y-.32)
        quad(stave(j,y,r),stave(j+1,y,r),stave(j+1,y+.037,r+(y<.32?.006:-.005)),stave(j,y+.037,r+(y<.32?.006:-.005)),tone('#4a3b32',bright))
      }
    }
  }
  barrel(-3.45,-.4)
  barrel(3.50,-.56)
  function coil(x,z,scale){
    const point=i=>{
      const t=i*tau/16, r=(.10+.00245*i)*scale
      return [x+1.22*r*cos(t),1.05+.009*sin(t*2),z+r*sin(t)]
    }
    for(let i=0;i<59;i++)cord(point(i),point(i+1),.023,'#bd8852')
    cord(point(59),[x+.51,1.057,z-.15],.021,'#ad7b46')
  }
  coil(-3.48,.37,.91)
  coil(0,-.65,1.16)

  const handle=[2.96,2.005,.56], blade=[5.13,-.32,3.48]
  const lock=at(handle,blade,.268)
  spar([3.54,1.46,1.173],lock,.073,.064,iron,6)
  spar(handle,blade,.051,.078,'#915a33',7)
  for(const t of [.045,.24,.30,.76])lash(handle,blade,t,.061+.035*t,3)
  const paddle=(u,v)=>move(at(handle,blade,u),v*.775,0,-v*.62)
  for(const k of [-1,1]){
    quad(paddle(.70,0),paddle(.78,k*.186),paddle(1,k*.15),paddle(1,0),k>0?'#573020':'#a36330')
    tri(paddle(.78,k*.186),paddle(.84,k*.162),paddle(1,k*.15),amber)
  }
}
