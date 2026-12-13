// Bian River, Northern Song. Timber, lime wash and reed matting use separate
// colours for the sunward faces, the end grain and the shaded undersides.
export function buildQingming(pen) {
  const figures=[],boats=[]
  let seed=10247
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=arr=>arr[Math.floor(rand()*arr.length)]
  const {sin,cos,PI}=Math
  const ink='#39332e',umber='#584133',shadow='#49392e',brown='#805638',cedar='#996a43'
  const pine='#bd8956',ochre='#d0a86d',linen='#ead4a4',red='#9e4930',slate='#474b45'
  const wood=[brown,'#946340','#875537','#a8774d','#92613f']
  const plaster=['#dac498','#d8b98a','#cbb48d','#e5d3ad','#c29c72']
  const drapery=['#d5ba8b','#ae7047','#be9562','#e6cea0','#bb985d','#58716e','#c9b58a','#986342']
  const robes=['#7c7562','#ad8458','#c3a379','#d0bf93','#4f6b71','#738586','#9b563a','#a99678','#8b7a55','#ded0a3','#755844']
  const up=([x,y,z],d)=>[x,y+d,z]
  const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
  function space(x,y,z,angle=0,scale=1){
    const c=cos(angle)*scale,s=sin(angle)*scale
    const at=([u,v,w])=>[x+u*c+w*s,y+v*scale,z-u*s+w*c]
    const tri=(a,b,c,col)=>pen.tri(at(a),at(b),at(c),col)
    const quad=(a,b,c,d,col)=>pen.quad(at(a),at(b),at(c),at(d),col)
    const line=(a,b,d,col)=>pen.line(at(a),at(b),d*scale,col)
    const dot=(p,r,col)=>pen.dot(at(p),r.map(v=>v*scale),col)
    const face=(a,b,h,col)=>quad(a,b,up(b,h),up(a,h),col)
    const wall=(x,y,z,w,h,col)=>face([x-w/2,y,z],[x+w/2,y,z],h,col)
    const flat=(x,y,z,w,d,col)=>quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col)
    function box(x,y,z,w,h,d,front,side=umber,top=pine){
      for(const k of [-1,1]){
        wall(x,y,z+k*d/2,w,h,front)
        face([x+k*w/2,y,z-d/2],[x+k*w/2,y,z+d/2],h,side)
      }
      flat(x,y+h,z,w,d,top)
      flat(x,y,z,w,d,shadow)
    }
    // A four-sided tapered volume with a slanted centreline for angular folds.
    function taper(a,b,r,s,col,dark,ratio=0.73){
      const points=(p,w)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[p[0]+i*w,p[1],p[2]+j*w*ratio])
      const p=points(a,r),q=points(b,s)
      for(let i=0;i<4;i++) quad(p[i],p[(i+1)%4],q[(i+1)%4],q[i],i===1||i===0?dark:col)
      quad(...q,col)
      quad(...p,dark)
    }
    return {at,tri,quad,line,dot,face,wall,flat,box,taper}
  }
  const origin=space(0,0,0)

  function figure(position,yaw,role='walker',size=1){
    const start=pen.vertexCount()
    const {line,dot,tri,wall,taper}=space(...position,yaw,size)
    const worker=role==='boat',porter=role==='porter',leaning=role==='watch'
    const coat=worker?pick(['#a3835b','#93815e','#607373']):pick(robes)
    const dark=pick(['#64533d','#664732','#534639']),skin='#b98256'
    const offset=leaning?0.29:worker?0.19:porter?0.14:0.04
    const short=worker||porter||rand()<0.4
    const hem=short?0.69:0.29
    const stride=worker||porter?0.19:rand()*0.13
    const band=pick([ink,umber,'#76543e'])
    for(const k of [-1,1]){
      const leg=[k*0.119,0.069,k*stride]
      line(leg,[k*0.09,hem+0.07,0],0.151,dark)
      line(leg,[leg[0],0.057,leg[2]+0.133],0.108,ink)
    }
    taper([0,hem,0],[0,0.975,0.012],short?0.23:0.278,0.162,coat,dark)
    taper([0,0.95,0.016],[0,1.36,offset],0.169,0.197,coat,dark)
    wall(0,0.935,0.155,0.36,0.075,band)
    tri([-0.124,1.37,offset+0.15],[0.105,1.37,offset+0.15],[-0.044,1.116,offset*0.42+0.163],linen)
    for(const k of [-1,1]){
      const hand=worker?[k*0.15,1.08+k*0.19,offset+0.36]:porter?[k*0.19,1.22+k*0.1,offset+k*0.31]:
        leaning?[k*0.19,0.95,offset+0.265]:[k*0.082,1.011,offset+0.196]
      const elbow=[k*0.27,1.078,offset+0.035]
      line([k*0.16,1.305,offset],elbow,0.188,coat)
      line(elbow,hand,0.164,coat)
      if(worker||leaning||porter) line(hand,up(hand,0.062),0.096,skin)
    }
    dot([0,1.507,offset+0.034],[0.131,0.164,0.138],skin)
    const hat=worker||rand()<0.19
    if(hat){
      const brim=i=>[0.258*sin(i*PI/5),1.568,offset+0.03+0.258*cos(i*PI/5)]
      for(let i=0;i<10;i++) tri(brim(i),brim(i+1),[0,1.739,offset],i<5?ochre:'#97734c')
    }else{
      dot([0,1.599,offset+0.008],[0.152,0.105,0.148],ink)
      if(rand()<0.5) line([0,1.641,offset-0.034],[0,1.752,offset-0.064],0.107,ink)
      else tri([0,1.572,offset-0.1],[0,1.65,offset-0.1],[0,1.346,offset-0.23],ink)
    }
    if(porter){
      line([0.156,1.34,-0.86],[0.156,1.416,0.86],0.049,cedar)
      for(const k of [-1,1]){
        const y=k>0?0.43:0.39
        taper([0.156,y,k*0.816],[0.156,y+0.29,k*0.816],0.159,0.22,ochre,cedar,0.96)
        for(const j of [-1,1]) line([0.156,1.374+k*0.034,k*0.816],[0.156+j*0.21,y+0.264,k*0.816],0.019,umber)
      }
    }
    figures.push({start,end:pen.vertexCount(),base:position[1],phase:1+figures.length*1.37})
  }

  function parasol(at,radius,height,col){
    const {line,tri,face}=space(...at)
    line([0,0,0],[0,height+0.085,0],0.053,brown)
    const ring=i=>[radius*sin(i*PI/9),height-radius*0.294,radius*cos(i*PI/9)]
    for(let i=0;i<18;i++){
      const q=ring(i),r=ring(i+1)
      tri([0,height,0],q,r,i%3?col:ochre)
      tri([0,height+0.007,0],up(q,0.007),up(lerp(q,r,0.074),0.007),brown)
      face(q,r,-0.043,cedar)
    }
  }

  function stall(at,yaw,cloth){
    const {at:p,box,dot,flat}=space(...at,yaw)
    box(0,0.03,0,1.45,0.65,0.62,cloth,cedar,brown)
    box(0,0.68,0,1.62,0.073,0.81,brown,umber,ochre)
    for(let i=-1;i<=1;i++){
      flat(i*0.48,0.757,0,0.41,0.56,umber)
      dot([i*0.48,0.813,0],[0.204,0.122,0.223],pick([red,linen,'#8a8c49','#c28c40']))
    }
    figure(p([0,0,-0.625]),yaw,'walker',0.93)
    parasol(p([-0.66,0,-0.28]),1.13,2.37,cloth)
  }


  function rainbow(){
    const {face,quad,line,box,tri}=origin
    const arch=x=>4.75-3.65*(x/10.8)**2
    const a=(x,dy,z)=>[x,arch(x)+dy,z]
    // Alternate three- and four-member ribs catch the same transverse timbers.
    // Short projecting ends and the transverse beams remain visible from below.
    for(let i=0;i<15;i++){
      const z=-2.12+i*4.24/14
      const knots=i%2 ? [-9.94,-5.7,0,5.7,9.94] : [-9.94,-3.56,3.56,9.94]
      for(let j=1;j<knots.length;j++){
        const p=a(knots[j-1],-0.44,z),q=a(knots[j],-0.44,z)
        const u=lerp(p,q,-0.026),v=lerp(p,q,1.026)
        line(u,v,0.314,pick(wood))
        line(up(u,-0.128),up(v,-0.128),0.041,shadow)
      }
    }
    for(const x of [-9.26,-7.92,-5.7,-3.56,-1.81,0,1.81,3.56,5.7,7.92,9.26]){
      const h=arch(x)-0.64
      box(x,h-0.139,0,0.286,0.278,4.93,ochre,umber,cedar)
      for(const k of [-1,1]){
        line([x,h-0.026,2.49*k],[x,h-0.026,2.51*k],0.149,umber)
      }
    }
    for(let i=0;i<80;i++){
      const x=-10.8+i*0.27,u=x+0.27
      quad(a(x,0,-2.4),a(u,0,-2.4),a(u,0,2.4),a(x,0,2.4),pick([pine,ochre,'#cd9b63']))
      quad(a(x,-0.15,-2.4),a(u,-0.15,-2.4),a(u,-0.15,2.4),a(x,-0.15,2.4),pick(wood))
      face(a(x,0,-2.4),a(x,0,2.4),-0.15,umber)
      for(const k of [-1,1]) face(a(x,0,k*2.40),a(u,0,k*2.40),-0.229,pick(wood))
    }
    for(const k of [-1,1]){
      for(let i=0;i<32;i++){
        const x=-10.8+i*0.675,u=x+0.675
        const p=(dy,dz)=>a(x,dy,dz*k), q=(dy,dz)=>a(u,dy,dz*k)
        face(p(-0.083,2.424),q(-0.083,2.424),-0.206,'#d4a267')
        face(p(-0.278,2.424),q(-0.278,2.424),-0.059,umber)
        face(p(-0.34,2.304),q(-0.34,2.304),-0.229,cedar)
        face(p(-0.57,2.304),q(-0.57,2.304),-0.039,shadow)
        quad(p(-0.33,2.424),q(-0.33,2.424),q(-0.33,2.22),p(-0.33,2.22),shadow)
        for(const h of [0.165,0.37,0.57,0.84]){
          const thick=h>0.8?0.106:0.055
          face(p(h,2.259),q(h,2.259),thick,h>0.8?brown:cedar)
          quad(p(h+thick,2.259),q(h+thick,2.259),q(h+thick,2.16),p(h+thick,2.16),ochre)
          face(p(h,2.16),q(h,2.16),thick,umber)
        }
      }
      for(let j=0;j<=16;j++){
        const x=-10.8+1.35*j,y=arch(x)
        box(x,y-0.045,2.213*k,0.132,1.074,0.14,cedar,umber,ochre)
        box(x,y+0.939,2.213*k,0.189,0.082,0.185,umber,brown,pine)
        line(a(x,-0.015,k*2.44),a(x,0.72,k*2.25),0.094,umber)
        if(j!==16) line(a(x,0.79,k*2.24),a(x+0.39,0.012,k*2.39),0.083,brown)
      }
      for(const side of [-1,1]){
        const x=9.82*side,z=2.28*k,base=arch(x)
        box(side*9.87,-0.13,0,0.78,1.24,5.16,'#a98458','#8e795a','#c6a67c')
        line([x,base,z],[x,base+5.36,z],0.112,umber)
        for(const y of [3.92,4.88]) line([x-0.48,base+y,z],[x+0.48,base+y,z],0.051,cedar)
        const top=base+5.22
        quad([x,top,z],[x+0.84,top-0.1,z+0.095],[x+0.84,top-0.51,z+0.095],[x,top-0.41,z],side>0?red:linen)
        tri([x+0.84,top-0.1,z+0.095],[x+0.84,top-0.51,z+0.095],[x+1.66,top-0.135,z+0.031],side>0?red:linen)
      }
    }
    // A crowd watches the boatmen lowering their mast. The central track stays open.
    for(const x of [-8.79,-7.86,-5.38,-4.94,-3.19,-2.47,-1.98,-0.53,0.10,0.72,2.58,3.08,4.03,5.61,7.04,8.31]){
      figure(a(x,0,1.64),0.12+rand()*0.32,'watch',0.88+rand()*0.14)
    }
    for(const x of [-9.03,-7.72,-5.19,-3.73,-1.77,-0.62,1.47,2.29,3.55,4.88,6.58,7.87,9.31]){
      const z=rand()*1.03-0.84
      figure(a(x,0,z),x>0?-1.41:1.28,(x===-3.73||x===3.55)?'porter':'walker',0.87+rand()*0.17)
    }
    stall(a(-6.14,0,-1.31),0,'#b9824e')
    stall(a(6.62,0,-1.26),0,'#998254')
    parasol(a(1.82,0,0.58),0.86,2.13,'#d39b60')
    for(let i=0;i<4;i++) figure(a(-3.1+i*1.84,0,-1.78),PI,'watch',0.94)
  }


  function barge(x,z,yaw,lowered){
    const {at,tri,quad,face,box,line,dot,wall}=space(x,0,z,yaw)
    const hull=(t,k,h)=>[t*(3.96+h*0.40),-0.29+h*(1.04+0.495*t**4),
      k*(0.887+0.354*h)*(1-0.32*t*t-0.25*t**4)]
    for(let j=0;j<20;j++){
      const a=j/10-1,b=a+0.1
      for(const k of [-1,1]){
        for(let i=0;i<5;i++){
          const r=i/5,s=(i+1)/5
          quad(hull(a,k,r),hull(b,k,r),hull(b,k,s),hull(a,k,s),i===0?shadow:pick(wood))
          const p=hull(a,k,s),q=hull(b,k,s)
          p[2]+=k*0.011
          q[2]+=k*0.011
          face(p,q,i===4?0.098:-0.028,i===4?pine:umber)
        }
        if(j%2===1) line(hull(a,k,0.19),up(hull(a,k,1),0.085),0.084,umber)
        const p=hull(a,k,1),q=hull(b,k,1)
        line(up(p,0.096),up(q,0.096),0.059,shadow)
      }
      quad(hull(a,-1,0.91),hull(a,1,0.91),hull(b,1,0.91),hull(b,-1,0.91),pick([cedar,pine,'#b68555']))
    }
    for(const k of [-1,1]){
      quad(hull(k,-1,0),hull(k,1,0),hull(k,1,1),hull(k,-1,1),brown)
      line(hull(k,-1,1),hull(k,1,1),0.11,umber)
      for(const j of [-1,1]){
        const p=hull(k*0.825,j,1)
        line(up(p,-0.28),up(p,0.33),0.093,umber)
      }
    }
    // Thin reeds stitched over bent ribs. Open fore and aft doorways.
    const roof=(x,u)=>[x,1.81+0.52*(1-u*u),1.042*u]
    for(let i=0;i<10;i++){
      const a=i/5-1,b=a+0.2
      quad(roof(-1.81,a),roof(1.53,a),roof(1.53,b),roof(-1.81,b),pick(['#c1985d','#b7854c','#c7a16e']))
      for(const x of [-1.81,-0.71,0.41,1.53]) line(roof(x,a),roof(x,b),0.055,brown)
      for(const x of [-1.76,1.49]) quad(roof(x,a),roof(x,b),[x,1.78,b*1.042],[x,1.78,a*1.042],cedar)
    }
    for(const k of [-1,1]){
      const s=0.961*k
      wall(-0.14,0.65,s,3.27,1.18,'#b38252')
      wall(-0.14,1.03,s+k*0.017,3.10,0.68,shadow)
      for(let j=0;j<=6;j++){
        const x=-1.77+0.543*j
        line([x,0.71,s],[x,1.851,s],0.101,umber)
        if(j<6&&j!==1&&j!==4){
          wall(x+0.27,0.91,s+0.036*k,0.47,0.83,ochre)
          for(let i=0;i<4;i++) wall(x+0.27,1.03+0.166*i,s+0.042*k,0.47,0.022,brown)
        }
      }
      for(const y of [0.98,1.79]) line([-1.83,y,s],[1.56,y,s],0.081,umber)
      for(const j of [-1,1]){
        const x=k>0?1.48:-1.75
        face([x,0.67,j*0.41],[x,0.67,j*0.946],1.14,cedar)
        line([x,0.66,j*0.41],[x,1.81,j*0.41],0.077,shadow)
      }
      // Bales of cloth and lashing straps.
      box(-2.14,0.695,0.462*k,0.622,0.574,0.753,'#b1966b',cedar,'#ddc08c')
      for(const dz of [-0.193,0.193]){
        const q=0.462*k+dz
        line([-2.47,0.711,q],[-2.47,1.281,q],0.036,shadow)
        line([-2.47,1.281,q],[-1.83,1.281,q],0.036,brown)
      }
    }
    const pivot=[1.86,2.55,0],tip=lowered?[-3.87,3.74,0]:[1.68,6.80,0]
    line([1.86,0.71,0],pivot,0.171,umber)
    line(pivot,tip,0.139,brown)
    const yard=lerp(pivot,tip,0.805)
    line([yard[0],yard[1],-1.16],[yard[0],yard[1],1.16],0.098,umber)
    for(const k of [-1,1]){
      line(tip,hull(0.84,k,1),0.025,umber)
      line(tip,hull(-0.82,k,1),0.024,umber)
      line([1.86,0.71,k*0.22],up(pivot,0.55),0.08,brown)
    }
    if(!lowered){
      for(let j=0;j<4;j++){
        const y=yard[1]-j*0.15
        line([1.71,y,-1.11],[1.71,y,1.11],0.181,pick(plaster))
      }
      tri(tip,up(tip,-0.37),[2.83,6.59,0.2],red)
    }
    // Poles pass through the two hands of each boatman and reach the river.
    const boatswain=(p,angle)=>{
      const origin=at(p),heading=yaw+angle
      figure(origin,heading,'boat')
      const tool=space(...origin,heading)
      tool.line([0.571,1.808,0.55],[-0.942,-1.035,0.55],0.064,umber)
    }
    boatswain([2.63,0.754,0.32],0.34)
    boatswain([-3.11,0.826,-0.13],-2.98)
    figure(at([2.11,0.701,-0.59]),yaw+2.63,'walker',0.90)
    line([-3.92,1.54,0.4],[-4.79,-0.26,0.4],0.107,brown)
    quad([-4.36,0.62,0.4],[-4.74,0.66,0.4],[-5.02,-0.20,0.4],[-4.78,-0.21,0.4],umber)
    for(const k of [-1,1]){
      const p=hull(-0.69,k,1)
      dot([p[0],p[1]-0.24,p[2]+k*0.046],[0.101,0.319,0.112],ochre)
    }
  }



  // A tapered cloth pennant with the character for tea or wine. Ink strokes
  // share the plane of the cloth, including its orientation along the street.
  function sign(p,yaw,tea){
    const {quad,tri,wall,line}=space(...p,yaw)
    const cloth=tea?linen:red, col=tea?ink:linen
    line([0,0,0],[0,4.56,0],0.088,umber)
    line([-0.12,4.362,0],[1.19,4.362,0],0.067,cedar)
    wall(0.576,2.35,0,0.86,1.964,cloth)
    for(let j=0;j<4;j++){
      const x=0.146+0.215*j
      tri([x,2.352,0],[x+0.215,2.352,0],[x+0.182,2.12,0.093],cloth)
    }
    const strokes=tea ?
      [[0,1,10,1],[2.7,0,3,2.4],[7.6,0,7.1,2.5],[5.4,1.9,0,6],[4.8,2.4,10,5.1],
       [1.8,6.1,8.2,5.8],[5,4.6,5,10],[3.7,6.6,0.5,9.4],[6.4,6.7,9.6,9.1]] :
      [[0.6,0.3,2.4,1.9],[0.2,3.4,1.9,4.8],[0.3,9.6,2.4,5.9],[3,0.8,10,0.5],
       [3.7,3,3.7,10],[3.6,3,9.6,3],[9.6,3,9.6,9.9],[5.5,0.8,5.4,4.2],
       [5.4,4.2,4.2,6.1],[7.6,1,7.6,5.4],[7.6,5.4,9,5.2],[4,7.1,9.5,7],[3.7,9.6,9.6,9.4]]
    for(const [x,y,u,v] of strokes){
      const t=0.034/Math.hypot((v-y)*1.6,u-x)
      const w=(v-y)*1.6*t,h=(u-x)*t
      for(const z of [-0.012,0.012]){
        const p=[0.224+0.070*x,3.92-0.112*y,z],q=[0.224+0.070*u,3.92-0.112*v,z]
        quad([p[0]+w,p[1]+h,z],[p[0]-w,p[1]-h,z],
          [q[0]-w*0.63,q[1]-h*0.63,z],[q[0]+w*0.63,q[1]+h*0.63,z],col)
      }
    }
  }

  function house(side,x,z,width,depth,rise,inn,distant){
    const yaw=-side*PI/2+(rand()-0.5)*(distant?0.33:0.078)
    const {at,quad,tri,box,face,wall,line,taper}=space(side*x,1.10,z,yaw)
    const d=depth/2,w=width/2,h=rise
    const tiles=pick([slate,'#4b4d48','#625c4c','#6c6454','#505757','#68645a'])
    const paint=pick(plaster),post=inn?'#84462e':brown
    const slope=1.31+depth*0.088
    const roof=(t,v,k)=>[t*(w+0.25+v*0.53),h+slope*(1-v)**1.55+0.44*t**6*v*v,k*(d+0.89)*v]
    box(0,-0.039,-0.26,width,h+0.039,depth-0.52,paint,'#b49971',umber)
    for(const k of [-1,1]){
      const n=distant?2:6, m=distant?1:3
      for(let i=0;i<n;i++){
        const a=i*2/n-1,b=a+2/n
        for(let j=0;j<m;j++){
          const v=j/m,u=(j+1)/m
          quad(roof(a,v,k),roof(a,u,k),roof(b,u,k),roof(b,v,k),i%3?tiles:'#5e594f')
          if(!distant){
            quad(up(roof(a,v,k),0.015),up(roof(a,u,k),0.015),
              up(roof(a+0.017,u,k),0.015),up(roof(a+0.017,v,k),0.015),slate)
          }
        }
        face(roof(a,1,k),roof(b,1,k),-0.158,ink)
        if(!distant){
          quad(up(roof(a,1,k),-0.157),up(roof(b,1,k),-0.157),[b*w,h-0.16,k*d],[a*w,h-0.16,k*d],umber)
        }
      }
      tri([k*w,h-0.04,d],[k*w,h-0.04,-d],[k*w,h+slope,0],paint)
      if(distant) continue
      for(const dir of [-1,1]){
        for(let j=0;j<m;j++){
          const a=roof(k,j/m,dir),b=roof(k,(j+1)/m,dir)
          face(a,b,-0.166,shadow)
          const q=[k*w,h-0.17,dir*d*(j/m)],r=[k*w,h-0.17,dir*d*((j+1)/m)]
          quad(up(a,-0.166),up(b,-0.166),r,q,umber)
        }
      }
      for(const u of [-0.47,0.30]){
        const x=k*(w+0.02),v=d*u
        face([x,1.01,v-0.57],[x,1.01,v+0.57],1.16,shadow)
        for(let j=-2;j<=2;j++){
          const t=v+j*0.203
          face([x+k*0.01,1.01,t],[x+k*0.01,1.01,t+0.056],1.16,cedar)
        }
        if(inn)face([x,3.66,v-0.56],[x,3.66,v+0.56],1.46,umber)
      }
    }
    line([-w-0.42,h+slope,0],[w+0.42,h+slope,0],0.193,ink)
    if(distant) return
    for(const k of [-1,1]){
      line([k*(w+0.28),h+slope,0],[k*(w+0.63),h+slope+0.37,0],0.173,ink)
      wall(0,h-0.37,k*(d+0.012),width,0.28,umber)
    }
    const bays=Math.max(2,Math.round(width/2.42)),step=width/bays
    const front=d-0.506
    wall(0,0.04,front,width-0.21,2.48,shadow)
    const cloth=pick(drapery)
    for(let i=0;i<=bays;i++){
      const u=i*step-w
      box(u,0,d+0.12,0.142,h-0.25,0.166,post,umber,cedar)
      if(inn)box(u,h-0.62,d+0.12,0.416,0.28,0.51,brown,umber,pine)
      if(i===bays) break
      const c=u+step*0.5
      if(i!==1){
        wall(c,0,front+0.017,step-0.16,0.85,cedar)
        wall(c,0.8,front+0.028,step-0.14,0.077,pine)
        for(let j=1;j<=5;j++) wall(u+step*j/6,0.85,front+0.03,0.081,1.57,post)
      }
      if(inn){
        wall(c,3.47,front+0.013,step-0.19,h-3.91,umber)
        for(let j=1;j<=6;j++) wall(u+step*j/7,3.47,front+0.027,0.065,h-3.91,pine)
        for(let j=1;j<=4;j++) wall(u+step*j/5,3.08,d+0.651,0.071,0.76,post)
        for(const level of [3.65,4.72,5.27]) wall(c,level,front+0.036,step-0.16,0.061,cedar)
      }
      if(i===0){
        // Small stoneware jars on the open counter, in three glaze colours.
        box(c,0.72,d+0.12,step-0.19,0.132,0.79,brown,umber,ochre)
        for(let j=-1;j<=1;j++){
          const x=c+j*0.38,h=j===1?1.117:1.214
          const glaze=['#ad7146','#839184','#dbc79f'][j+1]
          taper([x,0.85,d+0.29],[x,h-0.087,d+0.29],0.084,0.162,glaze,umber,0.94)
          taper([x,h-0.087,d+0.29],[x,h,d+0.29],0.162,0.067,glaze,brown,0.94)
        }
      }
      quad([u-0.015,2.89,d],[u+step,2.89,d],[u+step,2.39,d+1.37],[u,2.39,d+1.37],cloth)
      wall(c,2.16,d+1.37,step-0.013,0.233,cloth)
      line([u,2.77,d],[u,2.375,d+1.385],0.066,umber)
    }
    box(0,0.015,d+0.21,width+0.26,0.144,1.11,'#a08a65','#907654','#ccb68b')
    if(inn){
      box(0,2.93,d+0.15,width+0.44,0.194,1.13,post,umber,ochre)
      for(const level of [3.24,3.84]) box(0,level,d+0.696,width+0.19,0.086,0.094,red,umber,pine)
      sign(at([-w+0.74,0,d+1.83]),-side*0.28,side<0)
      const state=seed
      figure(at([0.63,3.129,d+0.17]),yaw,'watch',0.91)
      seed=state
    }
  }


  function banks(side){
    const {face,quad,box,flat,line,tri}=origin
    const x=9.50*side
    box(23.75*side,-0.24,-9.50,28.5,1.34,77,'#9f815c','#91704b','#cbae7c')
    for(let i=0;i<77;i++){
      const z=29-i
      for(let j=0;j<3;j++){
        const q=x-side*0.024,h=j*0.35
        face([q,h,z-0.992],[q,h,z],0.335,pick(['#927756','#a98d68','#886e50','#b1946c']))
      }
      flat(x+side*0.24,1.114,z-0.50,0.606,0.997,pick(plaster))
      if(rand()<0.30) line([x-0.12*side,-0.14,z],[x-0.12*side,0.7+0.61*rand(),z],0.16,umber)
      const d=11.18+rand()*3.74
      tri([side*d,1.118,z-0.55],[side*(d+0.31),1.118,z-0.35],
        [side*(d-0.11),1.118,z+0.46],pick(['#b79d74','#c39d67','#dec596']))
    }
    // The near row has open shop fronts, while the roofs behind it have
    // simpler geometry and deliberately varied ridge lines.
    for(let j=0;j<8;j++){
      const z=24.35-j*9.61+(side===1?0.61:-0.51)
      const inn=j===1||j===3||j===5||j===6&&side<0
      house(side,18.3+rand()*0.84,z,7.42+rand()*0.78,5.47+rand()*0.63,inn?5.92+rand()*0.69:3.34+rand()*0.78,inn,false)
    }
    for(let j=0;j<11;j++){
      house(side,27+rand()*1.35,25-j*6.92,5.41+rand(),5.5+rand(),4.41+rand()*4.19,false,true)
    }
    for(let j=0;j<8;j++){
      house(side,34.35,23.27-j*9.25,7.31,5.6,4.78+rand()*2.43,false,true)
    }
    const dock=side<0?11.4:-13.8
    for(let i=0;i<14;i++){
      const z=dock-2.35+i*0.35
      box(side*8.42,0.556,z,2.23,0.154,0.34,pick(wood),umber,pick([pine,ochre,'#a67c51']))
    }
    for(const k of [-1,0,1]){
      const z=dock+k*2.24
      box(7.50*side,-0.17,z,0.213,1.106,0.212,brown,umber,pine)
      line([side*7.52,0.54,z],[side*9.5,-0.11,z],0.19,umber)
    }
    for(const z of (side<0?[24.5,-13.8,-29.2]:[22.1,-19.47,-34.36])){
      for(let j=0;j<6;j++){
        box(side*(9.34-j*0.34),-0.116,z,0.36,1.081-j*0.168,3.06,'#977854','#8d7150',pick(plaster))
      }
    }
    // A narrow tender alongside each landing.
    const tender=space(6.21*side,0,dock,PI/2)
    for(let j=0;j<8;j++){
      const a=j/4-1,b=a+0.25
      const p=(u,k,h)=>[u*(2.12+h*0.19),-0.12+h*(0.546+u*u*0.37),k*(0.51+h*0.13)*(1-0.74*u*u)]
      for(const k of [-1,1]){
        tender.quad(p(a,k,0),p(a,k,1),p(b,k,1),p(b,k,0),pick(wood))
        tender.line(p(a,k,1),p(b,k,1),0.076,umber)
      }
      tender.quad(p(a,1,0.53),p(a,-1,0.53),p(b,-1,0.53),p(b,1,0.53),cedar)
    }
    for(const k of [-1,1]) tender.box(k*0.74,0.32,0,0.256,0.063,1.056,umber,shadow,pine)
    tender.line([-1.35,0.87,0.45],[1.34,-0.156,-0.83],0.065,umber)
    figure([side*8.37,0.71,dock+0.43],-side*1.47,'walker')
    for(const k of [-1,1]) box(side*8.61,0.71,dock+k*1.53,0.73,0.62,0.51,cedar,brown,pine)
    for(const z of (side<0?[15.8,3.96,-9.81,-23.73]:[11.04,-4.78,-16.76,-30.33])){
      stall([side*12.20,1.12,z],-side*1.57,pick(drapery))
    }
    for(let j=0;j<20;j++){
      const z=25-j*3.34+rand()*0.80
      const pos=[side*(11.12+rand()*0.46),1.11,z]
      figure(pos,j%2?PI-0.16:0.36,j%6===0?'porter':'walker',0.84+rand()*0.19)
    }
  }

  rainbow()
  for(const [x,z,yaw,stowed] of [[5.65,7,1.945,true],[-5.75,-8,1.19,false]]){
    const start=pen.vertexCount()
    barge(x,z,yaw,stowed)
    boats.push({start,end:pen.vertexCount(),z})
  }
  banks(-1)
  banks(1)
  return {figures,boats}
}
