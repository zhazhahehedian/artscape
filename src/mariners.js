import { rgb } from './painter.js'

const {sin,cos,PI,sqrt,max,min,abs}=Math,tau=2*PI
const honey='#ffcf49',cream='#f8e6c8',ink='#271d16',umber='#514536'
const axes=[-1,1]
const mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t)
const minus=(a,b)=>a.map((v,i)=>v-b[i])
const norm=v=>v.map(x=>x/(Math.hypot(...v)||1))
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]

// Each performer has a separate vertex interval in the ship batch. This keeps
// the eyes, head, curls and clothes in phase when the sailors brace themselves.
export function mariners(pen){
  const ends=[],pupils=[]
  let seed=770
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function sailor(x,z,yaw,size,cloth,pose){
    const captain=pose==='captain',red=pose==='bow',bare=!cloth
    const local=([a,b,c])=>[x+size*(a*cos(yaw)+c*sin(yaw)),1.035+b*size,z+size*(c*cos(yaw)-a*sin(yaw))]
    const stick=(a,b,d,col)=>pen.line(local(a),local(b),d*size,col)
    const knot=(p,r,col)=>pen.dot(local(p),r.map(n=>n*size),col)
    const vertex=(p,[u,v,w],col,shade=1)=>{
      const glow=.66*v-.56*(u*cos(yaw)+w*sin(yaw))+.45*(w*cos(yaw)-u*sin(yaw))
      const l=(.54+.57*max(0,glow)+.1*w)*shade
      return {p:local(p),tone:rgb(col).map((c,i)=>c*l*(1-.1*i*max(0,-v)))}
    }
    function stitch(rows,n){
      for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
        const k=(j+1)%n
        pen.shadedQuad(rows[i-1][j],rows[i-1][k],rows[i][k],rows[i][j])
      }
    }
    // A cross-section is [height, lateral radius, depth, forward offset].
    // Skin, chin, shoulders and belly share a single continuous silhouette.
    function surface(profile,pigment,n=28,fold=0){
      stitch(profile.map(([y,w,d,dz=0],i)=>{
        const lo=profile[max(0,i-1)],hi=profile[min(profile.length-1,i+1)]
        return Array.from({length:n},(_,j)=>{
          const a=tau*j/n,s=sin(a),c=cos(a)
          const flute=cos(12*a+3*y)*.66+.34*cos(7*a-4*y)
          const r=1+fold*flute
          const slope=(lo[1]-hi[1])*s*s+(lo[2]-hi[2])*c*c+((lo[3]||0)-(hi[3]||0))*c
          const vertical=hi[0]-lo[0]
          const normal=norm([s*vertical,slope,c*vertical])
          const tone=typeof pigment==='function'?pigment(y,s,c):pigment
          return vertex([w*r*s,y,dz+d*r*c],normal,tone,1+fold*flute*3)
        })
      }),n)
    }
    function oval([a,b,c],w,h,d,col,n=12){
      const steps=n/2
      stitch(Array.from({length:steps+1},(_,j)=>{
        const lat=PI*(j/steps-.5)
        return Array.from({length:n},(_,i)=>{
          const t=tau*i/n,u=sin(t)*cos(lat),v=sin(lat),f=cos(t)*cos(lat)
          return vertex([a+w*u,b+h*v,c+d*f],[u,v,f],col)
        })
      }),n)
    }
    // Carry the radial basis round a curved limb to avoid hard elbow seams.
    function tube(knots,col,n=12){
      let axis=[0,0,1]
      stitch(knots.map(([a,b,c,r],i)=>{
        const t=norm(minus(knots[min(knots.length-1,i+1)].slice(0,3),knots[max(0,i-1)]))
        if(abs(axis.reduce((d,v,k)=>d+v*t[k],0))>.96)axis=[0,1,0]
        const side=norm(cross(t,axis))
        axis=norm(cross(side,t))
        return Array.from({length:n},(_,k)=>{
          const phi=tau*k/n
          const dir=side.map((v,m)=>v*cos(phi)+axis[m]*sin(phi))
          const p=dir.map((v,m)=>[a,b,c][m]+v*r)
          return vertex(p,dir,Array.isArray(col)?col[i]:col)
        })
      }),n)
    }
    // Coordinates measured from the front and profile of the turnaround.
    // Each row pairs the width with the corresponding front/back silhouette.
    // The pupil line therefore sits below the dome even in three-quarter view.
    const profile=[
      // height from bottom, half-width, front, back (reference units)
      [118,0,0,0],[121,27,34,28],[127,46,54,47],[138,62,71,61],
      [153,76,88,74],[172,88,100,86],[187,95,106,92],[204,99,110,95],
      [223,101,111,97],[239,100,110,97],[255,98,106,96],[273,94,99,94],
      [293,87,90,91],[311,79,79,88],[328,75,66,84],[342,72,58,81],
      [356,65,52,76],[372,56,48,71],[386,51,49,66],
      [396,49,55,62],[405,48,60,58],[409,47.6,61.6,56],[414,47,60,54],
      [423,46,56,51],[432,44.5,52,47],[441,42,47,43],[449,38,42,38],
      [455,32,36,34],[460,25,29,28],[464,17,21,19],[466,10,13,10],[467,0,2,-2]
    ].map(([y,w,f,b])=>[y/239,w/239,(f+b)/478,(f-b)/478])
    const belly=(y,s,c)=>{
      const dy=(y*239-219)/(y>.916?110:35)
      const patch=dy*dy+(1-c)*(dy<0?1.07:1.24)
      return mix(rgb(honey),rgb(cream),max(0,min(1,(1.035-patch)*10)))
    }
    const exposed=profile.slice(12)
    if(bare){
      // Subdivide around the two-colour boundary on the abdomen.
      const rings=[]
      for(let i=0;i<profile.length-1;i++){
        const count=i>=6&&i<15?6:1
        for(let k=0;k<count;k++){
          const a=profile[i],b=profile[i+1],t=k/count,step=b[0]-a[0]
          const l=profile[max(0,i-1)],r=profile[min(i+2,profile.length-1)]
          rings.push(a.map((p,j)=>{
            const m=step*(b[j]-l[j])/(b[0]-l[0]),n=step*(r[j]-p)/(r[0]-a[0])
            return p+t*(m+t*(3*(b[j]-p)-2*m-n+t*(2*(p-b[j])+m+n)))
          }))
        }
      }
      surface([...rings,profile.at(-1)],belly,96)
    }else surface(exposed,honey,48)

    for(const k of axes){
      const f=k*(red?.336:.246)
      tube([[f,.061,.012,.044],[f,.13,0,.036],[k*.224,.204,0,.062],
        [k*.215,.326,.003,.09],[k*.2,.46,-.005,.119],[.194*k,.592,-.018,.132],[.167*k,.75,0,.13]],
        [umber,'#997234','#f3a11e',honey,honey,honey,honey])
      oval([f,.049,.076],.086,.043,.165,umber)
      for(let j=-1;j<=1;j++){
        const dx=j*.065+k*.048
        const end=.294-.043*abs(j)
        tube([[f+j*.022,.051,.09,.042],[f+.61*dx,.041,.154,.036],
          [f+.89*dx,.029,end-.055,.031],[f+dx,.025,end-.019,.024],
          [f+dx,.023,end,.003]],umber,10)
      }
    }
    if(!bare){
      const hem=captain?.018:red?.28:.449
      surface([[hem,.493,.464],[.51,.435,.422],[.685,.439,.419],[.84,.447,.46],
        [.964,.448,.467],[1.067,.426,.442],[1.197,.407,.407],[1.269,.38,.38],
        [1.34,.366,.35],[1.405,.323,.318],[1.476,.268,.252]],cloth,48,captain?.08:.06)
      if(!captain)surface([[.775,.474,.488],[.8,.484,.496],[.856,.477,.499],[.876,.468,.492]],'#513324',32,.019)
      for(let j=0;j<(captain?6:2);j++){
        const arc=[],end=pose==='mast'?6:8
        for(let k=-end;k<=end;k++){
          const a=k/8,y=1.416-.04*j-(.211+.055*j)*(1-a*a)+a*.071
          arc.push([.359*a,y,(.404+.0195*j)*sqrt(1-a*a*.813),.041-.008*abs(a)])
        }
        tube(arc,captain?(j%2?'#45382e':'#342e2b'):red?'#982c1a':'#584835',8)
      }
    }
    for(const k of axes){
      const arm=[k*.194,1.364,0]
      let elbow=[k*.501,.961,.02],hand=[k*.49,.692,.119]
      if(pose==='rest')hand=[.202*k,.962+.04*k,.423]
      if(captain){elbow=[k*.457,.956,.141];hand=[k*.354,.731,.433]}
      if(red){elbow=[k*.336+.125,1.16+.115*k,.348];hand=[.393+.106*k,1.458+.146*k,.546]}
      if(pose==='mast'){elbow=[k*.404+.096,1.195,.352];hand=[.315+.102*k,1.417+.171*k,.583]}
      if(pose==='row'){elbow=[.45*k,1.088,.211];hand=[.285*k,.991-.094*k,.534]}
      if(pose==='call'&&k>0){elbow=[.541,1.446,.032];hand=[.677,1.7,.109]}
      const bend=(a,b,t)=>mix(a,b,t)
      const sleeve=captain||red
      const relaxed=pose==='crew'||(pose==='call'&&k<0)
      const fabric=sleeve?cloth:honey
      const wrist=bend(elbow,hand,.839)
      if(pose==='rest'){
        // Rest the palms on the curved edge of the cream patch, fingers inward.
        tube([[.175*k,1.41,0,.056],[.263*k,1.326,.039,.114],[.372*k,1.219,.109,.122],
          [.441*k,1.098,.193,.109],[.458*k,1.039,.256,.111],
          [.414*k,1.008,.314,.104],[.355*k,.986+.017*k,.371,.094],
          [.288*k,.973+.027*k,.417,.077],[...hand,.054]],
          [honey,honey,honey,honey,honey,honey,honey,'#b38b42',umber],18)
        oval(hand,.081,.062,.056,umber)
        for(let j=-1;j<=1;j++){
          const fy=hand[1]+.037*j
          tube([[k*.184,fy,.455,.022],[k*.142,fy+.01,.475,.021],[k*(.102+.011*abs(j)),fy+.014,.488,.012]],umber,8)
        }
        tube([[.223*k,hand[1]+.01,.443,.027],[.189*k,hand[1]+.064,.454,.024],[.158*k,hand[1]+.073,.447,.012]],umber,8)
        continue
      }
      if(relaxed){
        tube([[.16*k,1.406,0,.064],[.231*k,1.345,0,.102],[.306*k,1.274,0,.109],
          [.37*k,1.202,0,.11],[.427*k,1.117,.006,.1],[.47*k,1.028,.017,.09],
          [.491*k,.938,.036,.088],[.499*k,.851,.068,.081],[.503*k,.778,.097,.065],
          [...hand,.054]], [honey,honey,honey,honey,honey,honey,honey,honey,'#e6a32d',umber],20)
      }else tube([[...arm,.109],[...bend(arm,elbow,.29),.137],[...bend(arm,elbow,.78),.113],
        [...mix(mix(arm,hand,.5),elbow,.879),.105],[...bend(elbow,hand,.238),.101],
        [...bend(elbow,hand,.61),.08],[...wrist,.061],[...hand,.054]],
        [fabric,fabric,fabric,honey,honey,honey,'#d49932',umber])
      if(sleeve){
        tube([[...arm,.088],[...bend(arm,elbow,.19),.174],[...bend(arm,elbow,.517),.183],
          [...bend(arm,elbow,.65),.163],[...bend(arm,elbow,.76),.188],
          [...elbow,.186],[...bend(elbow,hand,captain?.66:.18),.172],
          [...bend(elbow,hand,captain?.69:.22),.097]],cloth)
      }
      oval(hand,relaxed?.06:.075,.073,.059,umber)
      for(let j=-1;j<=1;j++){
        const p=[hand[0]+j*.038,hand[1]-.02,hand[2]+.044]
        tube([[...p,.022],[p[0],p[1]-.041,p[2]+.018,.024],[p[0]-.012*k,p[1]-.079+.012*abs(j),p[2],.014]],umber,7)
      }
      const thumb=[hand[0]-.070*k,hand[1]-.054,hand[2]+.036]
      stick(hand,thumb,.048,umber)
      knot(thumb,[.024,.028,.021],umber)
    }
    if(red){
      const high=local([.499,1.604,.546]),low=local([.287,1.312,.546])
      pen.line(high,[-.16,6.5,.06],.04,'#614126')
      pen.line(high,low,.042,'#695135')
      pen.line(low,[-4.84,1.64,.54],.036,'#745236')
    }
    if(pose==='mast')pen.line(local([.344,1.48,.583]),[-.18,5.77,.06],.033,'#5e422d')
    if(pose==='row')pen.line(local([-.659,1.208,.532]),local([1.156,.612,.548]),.064,'#784126')

    // Green irises lie almost flush with the cheek. The small smile follows the
    // actual cross-section at y 409 rather than hovering in front of the face.
    for(const k of axes){
      oval([k*.12,1.807,.169],.055,.058,.034,'#639537',20)
      oval([k*.12,1.806,.176],.051,.053,.03,'#9edb5c',18)
      const offset=pen.vertexCount()
      oval([k*.121,1.805,.197],.028,.03,.014,'#061012',16)
      oval([k*.112,1.819,.212],.0045,.005,.003,'#d3eed5',8)
      pupils.push([offset,pen.vertexCount()])
    }
    const smile=[]
    for(let j=-10;j<=10;j++){
      const t=j/10,u=t*.081
      smile.push([u,1.709+.013*t*t,.0105+.2461*sqrt(1-(u/.2)**2),.0074-.0069*t*t])
    }
    tube(smile,ink,8)

    if(captain){
      oval([0,1.809,-.046],.291,.272,.217,'#201917',18)
      const dark=['#221b1b','#2c1f1c','#3a2a21','#261d1c','#1a1514']
      for(let i=0;i<232;i++){
        const a=tau*i/232,r=.246+.049*rnd()+.008*sin(a*5)
        const root=[cos(a)*r,1.789+sin(a)*r*.971,.055+rnd()*.061]
        const u=.022+rnd()*.025
        knot(root,[u,u*1.04,u],dark[i%5])
        let strand=root
        for(let j=1;j<=4;j++){
          const tip=[root[0]+.016*sin(j*2+i),root[1]+.016*cos(j*2+i),root[2]+j*.011]
          stick(strand,tip,.009,i%14===1?'#6c4931':dark[i%5])
          strand=tip
        }
      }
      for(let i=0;i<72;i++){
        const t=2*rnd()-1,y=rnd()*.132
        knot([t*(.217-.27*y),1.611-y+.092*t*t,.194-.114*t*t+.028*rnd()],[.05,.064,.063],dark[i%5])
      }
      // Dark, tightly curled beard and copper glints from the overhead light.
      for(let i=0;i<196;i++){
        const t=rnd()*2-1
        const root=[t*.219,1.658-.047*rnd()+.042*t*t,.256-.108*t*t]
        let tail=root
        const shade=i%12===0?'#754b29':dark[i%5]
        const height=(1.-.46*abs(t))*(.13+rnd()*.11)
        for(let j=1;j<=6;j++){
          const next=[root[0]*(1.-.019*j)+.008*cos(j*1.78+i),root[1]-height*j/6,root[2]+.014*sin(j*1.4+i)]
          stick(tail,next,.009,shade)
          tail=next
        }
      }
    }
    ends.push(pen.vertexCount())
  }
  sailor(-3.61,.22,.1,1.19,'#a4351e','bow')
  sailor(-2.19,.84,.24,.93,'#56514b','row')
  sailor(-1.28,-.395,.82,1.08,'#454341','mast')
  sailor(-.29,.89,-.15,.959,null,'rest')
  sailor(1.1,.68,.012,1.02,'#3a3029','captain')
  sailor(1.89,-.53,-.3,1.118,'#393c3c','call')
  sailor(2.91,.4,-.33,.98,'#51463a','row')
  return {ends,pupils}
}
