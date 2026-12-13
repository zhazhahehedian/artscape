import { Float32BufferAttribute } from 'three'
import { buildQingming } from './qingming.js'

// Willow branches use hanging skeins. A tiny bend of each paint mark lets
// the leaves flutter while their woody parents stay anchored to the bank.
export function river(pen){
  const {figures,boats}=buildQingming(pen)
  let seed=1845
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const {line,stroke,dot,quad,tri}=pen
  const bark=['#58432e','#634e36','#806344','#8b714b']
  const foliage=['#47492c','#696639','#808044','#939452','#aba65e','#b7ab6d','#736c45','#565a34']
  function willow(x,z,h){
    let parent=[x,1.04,z]
    const lean=-Math.sign(x)*.66
    for(let i=1;i<=7;i++){
      const child=[x+lean*i/6+.23*Math.sin(i*.82),1.05+h*.09*i,z+.17*Math.cos(i*.68)]
      line(parent,child,.44-.032*i,pick(bark));parent=child
    }
    for(let j=0;j<10;j++){
      const a=j*2.4,r=(.18+.24*rnd())*h
      const start=[parent[0],parent[1]-.86*rnd(),parent[2]]
      const elbow=[start[0]+.67*r*Math.sin(a),start[1]+h*(.11+.22*rnd()),start[2]+.64*r*Math.cos(a)]
      const tip=[start[0]+r*Math.sin(a),elbow[1]+.12+h*.15*rnd(),start[2]+r*Math.cos(a)]
      line(start,elbow,.165,pick(bark));line(elbow,tip,.096,pick(bark))
      for(let k=0;k<12;k++){
        const cx=tip[0]+(rnd()-.5)*1.52, cz=tip[2]+(rnd()-.5)*1.42
        const cy=tip[1]+.52-.95*rnd(),fall=h*(.18+.47*rnd())
        const col=pick(foliage), bend=.22+.36*rnd()
        const str=t=>[cx+lean*bend*Math.sin(1.8*t)+t*.33,cy-fall*t,cz+Math.sin(t*4+a)*bend]
        const mid=str(.44)
        if(k%3===0){
          line(tip,str(0),.034,pick(bark));line(str(0),mid,.022,col);line(mid,str(1),.018,col)
        }
        for(let l=0;l<15;l++){
          const t=rnd(),pt=str(t)
          stroke(pt[0]+.14*(rnd()-.5),pt[1],pt[2],.066+rnd()*.085,.25+.31*rnd(),.38*(rnd()-.5)+bend*Math.cos(2.5*t),rnd()<.6?col:pick(foliage),.078)
        }
      }
    }
  }
  for(const [x,zz] of [[-10.32,[20.6,6.2,-5.8,-21,-36]],[10.32,[16.3,4.9,-7.5,-25.4,-39]]]){
    for(const z of zz)willow(x,z,4.5+rnd()*2.7)
  }
  for(let i=0;i<136;i++){
    const end=i<34, x=end?(rnd()-.5)*76:(i%2?1:-1)*(21+rnd()*14)
    const z=end?(i%2?-52:33):-49+79*rnd()
    const h=5+6*rnd()
    line([x,0,z],[x,h,z],.4,pick(bark))
    dot([x,h,z],[3.1,2.35,3.2],pick(foliage))
    for(let j=0;j<60;j++){
      const a=j*2.4,b=2*rnd()-1,d=3.1*Math.sqrt(1-b*b)
      stroke(x+d*Math.sin(a),h+2.3*b,z+d*Math.cos(a),.44+rnd()*.61,.7+rnd()*.95,rnd()*3,pick(foliage),.04)
    }
  }
  // A distant city gate and a second crossing close off the far reach.
  for(const z of [-52,33]){
    // A stone quay and a narrow city wall below the gateway.
    const rear=z+Math.sign(z)*2.5
    quad([-51,-.17,rear],[51,-.17,rear],[51,1.73,rear],[-51,1.73,rear],'#9f825a')
    quad([-51,1.73,rear],[51,1.73,rear],[51,1.73,rear+Math.sign(z)*17],[-51,1.73,rear+Math.sign(z)*17],'#a39568')
    for(const side of [-1,1]){
      quad([2*side,0,z],[19*side,0,z],[19*side,4.94,z],[2*side,4.94,z],'#988059')
      for(let j=0;j<10;j++){
        const x=(6.4+j*1.36)*side
        quad([x,4.94,z],[x+.84,4.94,z],[x+.84,5.52,z],[x,5.52,z],'#9e845e')
      }
    }
    const left=-9.7
    for(let i=0;i<34;i++){
      const pt=x=>[x,3.16-x*x*.019,z]
      const x=left+i*.57
      line(pt(x),pt(x+.58),.49,'#907657')
      if(i%3===0)line(pt(x),[x,pt(x)[1]+.65,z],.1,'#68513c')
    }
    for(let i=0;i<3;i++){
      const w=6-i*1.35,b=5+i*2.25
      quad([-w,b,z],[w,b,z],[w,b+2.12,z],[-w,b+2.12,z],'#ab7852')
      for(let k=-w;k<=w;k+=1.3)line([k,b,z],[k,b+2.14,z],.19,'#74422f')
      quad([-w-1.5,b+2,z],[w+1.5,b+2,z],[w-1.3,b+3.45,z],[-w+1.3,b+3.45,z],'#4d5048')
      tri([-w-1.5,b+2,z],[-w-2,b+2.6,z],[-w+.4,b+2.46,z],'#59534a')
    }
  }
  for(let i=0;i<4500;i++){
    const x=18*rnd()-9,z=74*rnd()-46
    stroke(x,.006+.008*rnd(),z,.018+rnd()*.032,.16+.71*rnd(),1.55+.17*(rnd()-.5),pick(['#afa078','#b8ad86','#ddcb9a','#736d50','#8c8159']),0,1)
  }
  const solid=pen.finish()
  const waves=new Float32Array(pen.vertexCount()*3)
  for(const {start,end,z} of boats)for(let i=start;i<end;i++)waves[i*3]=z
  for(const {start,end,base,phase} of figures)for(let i=start;i<end;i++){
    waves[i*3+1]=base;waves[i*3+2]=phase
  }
  solid.geometry.setAttribute('motion',new Float32BufferAttribute(waves,3))
  solid.material.defines={RIVER:1}
}
