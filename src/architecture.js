/**
 * Geometry painted in world space. All colours are sRGB pigment values. Faces
 * carry their own light and shade so the palette stays stable when orbiting.
 */
export function buildArchitecture(id, pen) {
  let seed = 4832
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
  const pick = values => values[Math.floor(rand() * values.length)]
  const { sin, cos, PI } = Math
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  const up = ([x, y, z], h) => [x, y + h, z]
  const tint = (hex, intensity) => '#' + hex.slice(1).match(/../g).map(pair =>
    Math.min(255, Math.round(parseInt(pair, 16)*intensity)).toString(16).padStart(2,'0')
  ).join('')
  // Rotated local coordinates keep details such as windows on their facades.
  function frame(ox, oy, oz, yaw = 0) {
    const c = cos(yaw), s = sin(yaw)
    const world = ([x, y, z]) => [ox + c*x + s*z, oy + y, oz + c*z - s*x]
    const quad = (a,b,c,d,col) => pen.quad(world(a),world(b),world(c),world(d),col)
    const tri = (a,b,c,col) => pen.tri(world(a),world(b),world(c),col)
    const line = (a,b,w,col) => pen.line(world(a),world(b),w,col)
    const dot = (p,r,col) => pen.dot(world(p),r,col)
    const face = (a,b,dh,col) => quad(a,b,up(b,dh),up(a,dh),col)
    const wall = (x,y,z,w,h,col) => face([x-w/2,y,z],[x+w/2,y,z],h,col)
    const slab = (x,y,z,w,d,col) => quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],
      [x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col)
    function box(x,y,z,w,h,d,front,side,top) {
      for (const k of [-1,1]) {
        wall(x,y,z+k*d/2,w,h,front)
        face([x+k*w/2,y,z-d/2],[x+k*w/2,y,z+d/2],h,side)
      }
      slab(x,y+h,z,w,d,top)
      slab(x,y,z,w,d,side)
    }
    return { quad,tri,line,dot,face,wall,slab,box }
  }

  function village(night) {
    const walls = night ? ['#48738d','#365482','#386782','#6391a1','#6087a2','#305582']
                        : ['#e9bd75','#efdc9c','#f2cf75']
    const tiles = night ? ['#172849','#1f3d60','#202e5e','#203e73','#144457']
                        : ['#b9552b','#9f472b','#a8542e']
    const light = night ? ['#7893a5','#6798ac','#5b8ba5'] : ['#edcb86','#ffdb85','#fbeab2']
    const blue = night ? '#13274a' : '#596864'
    const shade = night ? '#254066' : '#af8d63'
    const rim = night ? '#587697' : '#ffbb76'
    function cottage(x,z,width,depth,h,yaw) {
      const {wall,face,box,quad,tri} = frame(x,0,z,yaw)
      const w=width/2, d=depth/2, e=h-0.05, r=e+depth*(0.27+rand()*0.22)
      const paint=pick(walls), roof=pick(tiles)
      box(0,-0.18,0,width,h+0.18,depth,paint,shade,blue)
      for (const k of [-1,1]) {
        // Facade tones vary independently of the random town layout.
        const strokes=Math.ceil(width*5)
        for (let i=0;i<strokes;i++) {
          const x=-w+width*i/strokes, z=k*(d+0.006)
          const v=sin(i*1.57+w*8), y=h*(0.42+0.33*cos(i*2.5-d*7))
          const upper=i%2===0?h-0.11:0.16
          tri([x,upper,z],[x+width/strokes,upper,z],[x+0.09,y,z],tint(paint,0.98+v*0.16))
          const xx=k*(w+0.005), zz=-d+depth*i/strokes
          tri([xx,upper,zz],[xx,upper,zz+depth/strokes],[xx,y,zz+0.03],tint(shade,1+0.17*v))
        }
        tri([k*w,h,-d],[k*w,h,d],[k*w,r,0],shade)
        face([k*(w+0.01),h-0.3,-d],[k*(w+0.01),h-0.3,d],0.37,blue)
        quad([-w-0.16,e,k*(d+0.18)],[w+0.16,e,k*(d+0.18)],
          [w+0.13,r,0],[-w-0.13,r,0],k>0 ? roof : blue)
        // Scumbled, broken bands of paint follow the roof pitch.
        for (let i=0; i<18; i++) {
          const u=rand()*0.85, v=Math.min(u+0.12+rand()*0.47,0.98)
          const a=-w+width*rand(), b=a+0.035+rand()*0.12
          const pos = (xx,t) => [xx, e+(r-e)*t+0.012, k*(d+0.18)*(1-t)]
          tri(pos(a,u),pos(b,u),pos(a+0.035,v),i%6 ? pick(tiles) : rim)
        }
        wall(0,h-0.14,k*(d+0.025),width+0.04,0.24,blue)
        wall(0,0,k*(d+0.02),width,0.17,shade)
        const bays=Math.max(3,Math.round(width/0.97)), step=width/bays
        const door=Math.floor(rand()*bays)
        for (let i=0; i<bays; i++) {
          const a=-w+step*(i+0.5), b=k*(d+0.035)
          const wd=step*(i===door ? 0.63 : 0.46), bottom=i===door ? 0.02 : 0.62
          const hh=Math.min(1.61,h-0.34)-bottom
          wall(a,bottom-0.035,b,wd+0.12,hh+0.1,blue)
          if (i===door) {
            wall(a,bottom,b+0.01*k,wd-0.04,hh,shade)
            wall(a,bottom+hh*0.8,b+0.02*k,wd*0.8,hh*0.16,blue)
            wall(a+wd*0.27,bottom+hh*0.43,b+0.02*k,0.084,0.052,night?'#ccab73':blue)
          } else {
            const lit=night && rand()>0.40
            const pane=lit ? pick(['#ffe88a','#ffe389','#ffbd4e','#fef6b6']) : blue
            wall(a,bottom,b+0.015*k,wd,hh,pane)
            wall(a,bottom-0.07,b+0.026*k,wd+0.21,0.065,lit?'#d7b36d':rim)
            if (lit) {
              tri([a-wd*0.56,bottom-0.07,b],[a+wd*0.50,bottom-0.072,b],
                [a+wd*0.88,bottom-0.26,b],tint(paint,1.28))
              wall(a,bottom,b+0.024*k,0.04,hh,shade)
              wall(a,bottom+hh*0.64,b+0.028*k,wd,0.036,shade)
            } else {
              wall(a,bottom+0.05,b+0.024*k,wd*0.72,hh*0.88,night?'#20385d':'#456959')
              wall(a,bottom+hh*0.68,b+0.029*k,wd*0.86,0.038,blue)
            }
          }
          if (h>3.0) wall(a,1.95,b,wd*0.85,h-2.28,night && rand()>.6 ? '#f7d276' : blue)
        }
        for (let j=-1;j<=1;j+=2) {
          const xx=k*(w+0.02), zz=d*j*0.45
          face([xx,0.68,zz-0.22],[xx,0.68,zz+0.22],0.70,blue)
          if (night && rand()>.52) {
            face([xx+0.01*k,0.74,zz-0.17],[xx+0.01*k,0.74,zz+0.17],0.58,'#efbd62')
            face([xx+0.02*k,1.08,zz-0.17],[xx+0.02*k,1.08,zz+0.17],0.047,shade)
          }
        }
      }
      for (let j=0; j<14; j++) {
        const a=-w+rand()*(width-0.15), b=h*(0.12+rand()*0.72)
        tri([a,b,d+0.012],[a+0.12,b-0.04,d+0.012],[a+0.03,b+0.22,d+0.012],pick(light))
      }
      box(0,r-0.06,0,width+0.32,0.082,0.085,blue,blue,rim)
      if (rand()>.24) {
        const chimney=w*pick([-0.7,0.65])
        box(chimney,h,0.24,0.32,r-h+0.29,0.35,paint,shade,rim)
        box(chimney,r+0.25,0.24,0.41,0.12,0.44,blue,blue,rim)
      }
    }

    if (!night) {
      cottage(7.8,-21.6,5.6,3.6,2.72,-0.23)
      cottage(12.2,-24.5,4.4,3.3,2.1,0.31)
      return
    }
    for (const dir of [-1,1]) {
      for (let row=0;row<4;row++) {
        let edge=dir===1 && row<3 ? 6.65 : 2.41
        while (edge<18.7) {
          const width=Math.min(3.02+rand()*2.08,21.35-edge)
          cottage(dir*(edge+width/2),-7.12-4.83*row+rand()*0.85,width,2.6+rand()*1.1,
            1.93+rand()*1.36,(rand()-0.5)*0.49)
          edge+=width+0.62+rand()*1.4
        }
      }
    }

    // Long nave, amber lancets and a tapered, slightly leaning steeple.
    const {wall,face,box,tri,quad,line,dot}=frame(3.73,0,-9.95)
    box(0,-0.15,-3.48,3.52,2.97,5.27,'#738ea1','#486d89',blue)
    for (const z of [-0.845,-6.115]) tri([-1.76,2.82,z],[1.76,2.82,z],[0,4.37,z],'#5f819b')
    for (const k of [-1,1]) {
      quad([k*1.9,2.73,-6.32],[k*1.9,2.73,-0.66],[0,4.42,-0.66],[0,4.42,-6.32],k<0?'#294880':blue)
      line([k*1.9,2.73,-0.66],[0,4.42,-0.66],0.10,'#102847')
      for (let n=0;n<5;n++) {
        const z=-1.41-n*1.025
        for (const [inset,w,base,col] of [[0.02,0.30,0.86,blue],[0.04,0.207,0.96,n%3?'#e5b856':'#ffef9d']]) {
          const x=k*(1.76+inset)
          face([x,base,z-w],[x,base,z+w],1.03,col)
          tri([x,base+1.03,z-w],[x,base+1.03,z+w],[x,2.56-inset*5,z],col)
        }
        box(k*1.80,0,z+0.47,0.21,2.48,0.18,'#436889','#7091a6',rim)
      }
    }
    box(0,-0.15,0,1.85,5.57,1.84,'#9eb3b2','#62849f','#809baa')
    for (const k of [-1,1]) {
      const x=0.934*k
      for (let j=0;j<14;j++) {
        const y=0.24+j*0.237, w=0.25+0.068*sin(j*1.68)
        const stone=j%3===0?'#aec0b3':'#809caa'
        face([x,y,0.94-w],[x,y,0.94],0.209,stone)
        wall(k*(0.93-w/2),y,0.943,w,0.209,stone)
      }
      for (const offset of [-0.38,0.18]) {
        face([x,1.22,offset-0.135],[x,1.22,offset+0.135],1.01,blue)
        tri([x,2.23,offset-0.135],[x,2.23,offset+0.135],[x,2.56,offset],blue)
        face([x*1.01,1.27,offset-0.068],[x*1.01,1.27,offset+0.068],0.92,'#edd587')
      }
      for (const [half,base,h,col,d] of [[0.62,0,1.42,'#244362',0.95],[0.51,0,1.39,'#112442',0.975],
        [0.4,0,1.34,'#746249',0.992],[0.36,0,1.3,blue,1.01]]) {
        wall(0,base,d*k,half*2,h,col)
        tri([-half,h,d*k],[half,h,d*k],[0,h+half*0.85,d*k],col)
      }
      wall(0,0,k*1.02,0.045,1.54,'#96784d')
      for (const side of [-1,1]) {
        wall(side*0.806,0.12,k*0.936,0.121,5.22,'#6e8fa8')
        const x=0.31*side
        for (const [w,dist,col] of [[0.18,0.964,blue],[0.112,0.985,'#fce789']]) {
          wall(x,4.18,k*dist,w*2,0.64,col)
          tri([x-w,4.82,k*dist],[x+w,4.82,k*dist],[x,4.82+w*1.65,k*dist],col)
          face([k*dist,4.18,x-w],[k*dist,4.18,x+w],0.64,col)
          tri([k*dist,4.82,x-w],[k*dist,4.82,x+w],[k*dist,4.82+w*1.65,x],col)
        }
      }
      dot([0,2.86,k*0.931],[0.42,0.42,0.072],blue)
      dot([0,2.86,k*0.973],[0.34,0.34,0.067],'#ffe691')
      wall(0,2.53,k*1.05,0.048,0.66,blue)
      wall(0,2.84,k*1.05,0.66,0.047,blue)
    }
    for (const y of [0.09,3.76,5.27]) box(0,y,0,2.04,0.135,2.03,'#436487','#355474','#b7c1a9')
    const spire=[[-1.06,5.41,1.06],[1.06,5.41,1.06],[1.06,5.41,-1.06],[-1.06,5.41,-1.06]]
    const peak=[-0.16,9.10,0.04]
    for (let i=0;i<4;i++) {
      const a=spire[i], b=spire[(i+1)%4]
      tri(a,b,peak,['#162c52','#102645','#223868','#234470'][i])
      for (const t of [0.06,0.16,0.79]) {
        tri(up(mix(a,b,t),0.037),up(mix(a,b,t+0.054),0.037),up(mix(mix(a,b,t),peak,0.88),0.037),'#345b83')
      }
    }
    line(peak,[-0.16,9.59,0.04],0.055,'#1e2c46')
    line([-0.34,9.39,0.04],[0.025,9.39,0.04],0.046,'#233854')
  }

  // Cambers are continuous across the rail, fascia, stringers and deck.
  function bridge() {
    const {box,quad,tri,face}=frame(0,0,-2)
    const arch = x => 2.60 - 2.40*(x/7)**2
    const board=['#698774','#839a7e','#809076','#909f7e','#94a787']
    const lit=['#83b29a','#7ca893','#6a9d8d','#85a58c']
    const dark=['#275b57','#275d61','#32655e','#385f58']
    const glint=['#b9cd9c','#a9cd9c','#d1d69a','#8fc3a5']
    for (let i=0;i<64;i++) {
      const a=-7+14*i/64, b=a+14/64
      quad([a,arch(a),-1],[b,arch(b),-1],[b,arch(b),1],[a,arch(a),1],pick(board))
      quad([a,arch(a)-0.10,-1],[b,arch(b)-0.10,-1],[b,arch(b)-0.10,1],[a,arch(a)-0.10,1],pick(dark))
      face([a,arch(a)-0.10,-1],[a,arch(a)-0.10,1],0.10,'#274947')
      if (i%8===0 && i>0) box(a,arch(a)-0.215,0,0.14,0.12,2.26,'#467970','#265356','#789975')
    }
    for (const k of [-1,1]) {
      for (const x of [-4.95,4.95]) {
        box(x,-0.28,k*0.84,0.30,arch(x)+0.18,0.31,'#3b7068','#214948','#49726a')
        box(x,arch(x)-0.38,k*0.84,0.58,0.17,0.35,'#467565','#2a5454','#386362')
      }
      for (let i=0;i<=8;i++) {
        const x=-7+i*1.75, y=arch(x), z=k*0.965, w=i%8===0?0.22:0.135
        box(x,y-0.13,z,w,1.29,w,pick(lit),pick(dark),pick(glint))
        box(x,y+1.108,z,w+0.047,0.07,w+0.047,'#609785','#365e56',pick(glint))
        box(x,y-0.04,z,w+0.071,0.21,w+0.067,'#4c8674','#2a5b51','#97b67d')
        for (let j=0;j<4;j++) {
          const px=x+(rand()-0.5)*w, py=y+0.29+rand()*0.54, pz=z+(w/2+0.007)*k
          tri([px,py,pz],[px+0.024,py,pz],[px,py+0.25,pz],pick(glint))
        }
      }
      for (const [level,h,w] of [[0.99,0.127,0.17],[0.39,0.074,0.11],[-0.04,0.24,0.22]]) {
        for (let i=0;i<48;i++) {
          const a=-7+i*14/48, b=a+14/48
          const point=(x,dh,dd) => [x,arch(x)+level+dh,k*(0.965+dd)]
          const f=point(a,0,w/2), g=point(b,0,w/2), m=point(a,0,-w/2), n=point(b,0,-w/2)
          face(f,g,-h,level<0?'#3b746d':pick(lit))
          face(m,n,-h,pick(dark))
          quad(f,g,n,m,level<0?pick(board):pick(glint))
          quad(up(f,-h),up(g,-h),up(n,-h),up(m,-h),'#1c4444')
          for (let j=0;j<4;j++) {
            const x=a+rand()*(b-a), y=-rand()*(h-0.022), dz=w/2+0.006
            const len=Math.min(7-x,rand()*0.4)
            tri(point(x,y,dz),point(x+len,y+0.004,dz),point(x,y-0.024,dz),
              level<0 ? pick(rand()<0.78 ? dark:lit) : pick(rand()<0.55 ? lit:glint))
          }
        }
      }
    }
  }

  function pavilion() {
    const {quad,tri,line,dot,box,face}=frame(6,0,-4,-0.15)
    const vermilion='#ad4d31', red='#803b2a', gold='#efcb77', ink='#294f4d'
    const tiles=['#386961','#276061','#487869','#54837b','#346a69']
    const stone=['#c2b389','#e2d69e','#efdda7','#b09d74']
    const corner = (i,r,y) => [r*sin((i-0.5)*PI/3),y,r*cos((i-0.5)*PI/3)]
    const point = (i,t,r,y) => mix(corner(i,r,y),corner(i+1,r,y),t)
    // Six bays with open stairs towards the water and stepped brackets.
    for (let i=0;i<6;i++) {
      const p = (t,r,y) => point(i,t,r,y)
      const band = (r,y,h,col) => face(p(0,r,y),p(1,r,y),h,col)
      band(2.28,-0.23,0.61,'#838364')
      band(2.40,0.32,0.15,pick(stone))
      tri([0,0.47,0],p(0,2.4,0.47),p(1,2.4,0.47),'#e3d299')
      band(1.87,2.91,0.27,red)
      band(1.90,3.05,0.04,gold)
      band(2.15,3.18,0.13,vermilion)
      tri([0,3.31,0],p(0,2.65,3.31),p(1,2.65,3.31),'#734839')
      const [x,,z]=p(0,1.80,0)
      box(x,0.47,z,0.34,0.17,0.34,'#d2b27c','#9e8e6b','#e9dda0')
      line([x,0.64,z],[x,3.12,z],0.20,vermilion)
      line([x-0.045,0.64,z+0.074],[x-0.045,3.08,z+0.074],0.044,'#e58b49')
      for (let level=0;level<3;level++) {
        const w=0.34+level*0.21
        box(x,2.75+level*0.16,z,w,0.165,w,level===1?gold:vermilion,red,red)
      }
      if (i!==0) {
        for (let j=0;j<7;j++) {
          const a=p(j/7,2.16,0.47)
          line(a,up(a,j===0 ? 0.78 : 0.56),j===0 ? 0.1 : 0.047,vermilion)
        }
        line(p(0,2.16,1.06),p(1,2.16,1.06),0.079,red)
        line(p(0,2.16,1.105),p(1,2.16,1.105),0.029,gold)
        line(p(0,2.16,0.64),p(1,2.16,0.64),0.059,vermilion)
      }
      // Curved roof. The hip lines rise faster towards each corner.
      const roof = (u,t) => p(u,0.10+3.14*t,
        5.39-3.77*t+1.85*t*t + 0.60*(2*u-1)**4*t**3.7)
      for (let a=0;a<12;a++) {
        const u=a/12, v=(a+1)/12, tile=pick(tiles)
        for (let j=0;j<8;j++) {
          const t=j/8, s=(j+1)/8
          const q=roof(u,t), r=roof(u,s)
          quad(q,r,roof(v,s),roof(v,t),rand()>0.24 ? tile : pick(tiles))
          quad(up(q,0.012),up(r,0.012),up(roof(u+0.014,s),0.012),up(roof(u+0.014,t),0.012),'#6e9981')
          if (a===0) {
            line(q,r,0.087,ink)
            line(up(q,0.038),up(r,0.038),0.038,'#bac281')
          }
        }
        face(roof(u,1),roof(v,1),-0.105,ink)
        face(up(roof(u,1),-0.105),up(roof(v,1),-0.105),-0.04,gold)
        quad(up(roof(u,1),-0.145),up(roof(v,1),-0.145),p(v,2.13,3.29),p(u,2.13,3.29),red)
      }
      const end=roof(0,1)
      line(end,p(0,3.4,4.29),0.081,ink)
      line(end,up(end,-0.37),0.022,gold)
      dot(up(end,-0.42),[0.085,0.088,0.085],'#da9e44')
      line(up(end,-0.45),up(end,-0.64),0.035,vermilion)
    }
    for (let i=0;i<4;i++) {
      box(0,-0.15,2.20+i*0.29,1.65,0.54-i*0.12,0.31,'#b89967','#877654','#f4dda2')
    }
    dot([0,5.41,0],[0.21,0.15,0.21],ink)
    dot([0,5.62,0],[0.13,0.17,0.13],gold)
    line([0,5.71,0],[0,6.04,0],0.065,ink)
  }

  function harbour() {
    const haze=['#779594','#8c9c99','#8da6a8','#a29e96','#96a7a4']
    const dock=['#637f87','#567a7c','#678e92','#636e75','#67818e']
    const rust='#997b6a', light='#dab18b'
    const {box,tri,line,face,quad}=frame(0,0,0)
    for (const side of [-1,1]) {
      for (let i=0;i<23;i++) {
        const x=side*(7+i*2.07+rand()), w=1.6+rand()*3.5, h=0.75+rand()*3.3, z=-60+rand()*5
        box(x,-0.15,z,w,h,3.4,pick(haze),pick(dock),pick(dock))
        tri([x-w/2,h-0.15,z+1.7],[x,h+0.75,z+1.7],[x+w/2,h-0.15,z+1.7],pick(haze))
        line([x,0,z],[x,h+rand()*5,z],0.11,pick(haze))
        box(x,-0.13,-52+rand()*2,2.85,0.41+rand()*0.9,3.1,pick(dock),pick(dock),pick(haze))
      }
      for (let i=0;i<18;i++) {
        const x=side*(10+rand()*42), h=3+rand()*6.8, z=-47-rand()*4
        line([x,0,z],[x+0.07,h,z],0.11,pick(dock))
        if (i%3) line([x,h*0.95,z],[x-2,0.52,z],0.046,pick(haze))
        if (i%4===1) line([x-1.45,h*0.78,z],[x+1.45,h*0.78,z],0.104,pick(dock))
      }
    }
    for (const [x,h] of [[-30.5,10],[-26,7.55],[-17,8.2],[23,8.5],[34,10.6],[45,8.1]]) {
      box(x,0,-56,0.88,h,0.88,pick(dock),rust,pick(haze))
      box(x,h-0.43,-56,1.09,0.48,1.09,'#586d76',rust,'#a29588')
      line([x-0.33,1,-55.54],[x-0.33,h-0.5,-55.54],0.115,light)
    }
    for (const [x,h,d] of [[-43,8.6,1],[-26,6.8,-1],[-13,7.9,1],[18,7.4,-1],[43,8.2,-1]]) {
      const z=-48, steel=pick(dock)
      const a=[x,h,z], b=[x+4.2*d,h+2.5,z], c=[x-1.7*d,h-2.3,z]
      line([x-0.8,0,z],a,0.28,steel)
      line([x+1.1,0,z],a,0.26,steel)
      line(c,b,0.25,steel)
      line(a,b,0.11,steel)
      line(c,a,0.17,steel)
      line(b,up(b,-4.35),0.065,steel)
      line([x-1.1,2.2,z],[x+1.3,2.2,z],0.22,steel)
      box(x-0.5*d,h-2,z,1.65,1.1,1.3,steel,pick(dock),pick(haze))
    }
    for (const x of [-24,-10,11,30]) {
      const z=-37-rand()*6, h=4+rand()*4
      quad([x-3,1.02,z],[x+3,0.92,z],[x+2.15,0,z],[x-2.22,0,z],pick(dock))
      face([x-2.5,0.84,z+0.01],[x+2.68,0.8,z+0.01],0.13,light)
      line([x,0.3,z],[x,h,z],0.112,pick(dock))
      tri([x-0.2,h*0.9,z],[x-0.17,1.33,z],[x-2.68,1.1,z],pick(haze))
      line([x,h*0.91,z],[x+2.9,1,z],0.047,pick(dock))
    }

    function skiff(x,z,len,yaw,pair) {
      const {quad,box,dot,line,tri}=frame(x,0,z,yaw)
      const ink=pair?'#213e51':'#405d69', wood=pair?'#3c535b':'#536a73'
      const hull=(t,k,level) => [t*(0.83+level*0.17)*len/2,
        -0.13+level*(0.43+0.25*t**4),k*(0.27+0.17*level)*(1-t*t)]
      for (let i=0;i<16;i++) {
        const a=i/8-1, b=a+0.125
        for (const side of [-1,1]) {
          const f=hull(a,side,1), g=hull(b,side,1)
          quad(hull(a,side,0),hull(b,side,0),g,f,i%5===0?wood:ink)
          quad(f,g,up(g,0.048),up(f,0.048),side<0?ink:pick([wood,rust,'#856855']))
          tri(up(f,0.055),up(g,0.034),up(g,0.061),i%3===0?light:wood)
        }
        const deck = (t,k) => hull(t,k,0.51)
        if (i===0) tri(deck(a,-1),deck(b,-1),deck(b,1),ink)
        else if (i===15) tri(deck(a,-1),deck(b,-1),deck(a,1),ink)
        else quad(deck(a,-1),deck(b,-1),deck(b,1),deck(a,1),ink)
      }
      for (const t of [-0.26,0,0.26]) box(t*len,0.231,0,0.21,0.056,0.73,ink,ink,wood)
      function fisher(dx,standing) {
        const h=standing ? 1.52 : 1.07, u=standing?0.105:0.162
        if (standing) {
          line([dx+0.14,0.14,0.12],[dx,h-0.64,0.02],0.144,ink)
          line([dx-0.18,0.12,-0.1],[dx,h-0.64,-0.02],0.139,ink)
        }
        line([dx,h-0.73,0],[dx-u,h-0.27,0],0.385,ink)
        dot([dx-u,h-0.27,0],[0.187,0.15,0.19],ink)
        dot([dx-u-0.047,h-0.063,0],[0.115,0.14,0.119],ink)
        dot([dx-u-0.06,h+0.02,0],[0.166,0.046,0.162],ink)
        dot([dx-u-0.04,h+0.076,0],[0.108,0.064,0.118],ink)
        line([dx-u,h-0.23,0.125],[dx-u-0.125,h-0.5,0.237],0.116,ink)
        line([dx-u-0.125,h-0.5,0.237],[dx-u-0.36,h-0.47,0.27],0.103,ink)
        if (standing || !pair) {
          line([dx-u-0.22,h-0.31,0.06],[dx-u-1.55,-0.06,1.68],0.053,wood)
          dot([dx-u-0.36,h-0.47,0.25],[0.071,0.064,0.074],ink)
          line([dx-u-1.28,0.09,1.27],[dx-u-1.55,-0.06,1.68],0.114,ink)
        }
      }
      fisher(0.61,pair)
      if (pair) fisher(-0.69,false)
    }
    skiff(3,0,3.85,-0.64,true)
    skiff(-6,-10,3.33,0.47,false)
    skiff(-1,-21,2.92,-0.79,false)
  }

  switch (id) {
    case 'starry': return village(true)
    case 'wheat': return village(false)
    case 'pond': return bridge()
    case 'jade': return pavilion()
    case 'dawn': return harbour()
  }
}
