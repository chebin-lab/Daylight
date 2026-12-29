// Draw at the banner's actual aspect ratio so the sun stays round on phones.
function landscape(){
  const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
  const w=canvas.clientWidth, h=canvas.clientHeight, night=document.documentElement.classList.contains('dark')
  canvas.width=w*2
  canvas.height=h*2
  c.scale(2,2)
  let seed=19
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  function shape(color,points){
    c.fillStyle=color
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.fill()
  }
  function disc(x,y,r,color){
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  const sky=night?'#303a51':'#fae6ce'
  c.fillStyle=sky
  c.fillRect(0,0,w,h)
  if(night)for(let i=0;i<95;i++)disc(random()*w,random()*h,.8,'#ffffff99')
  disc(.735*w,h*.335,h*.175,night?'#fff2cc':'#fa8951')
  if(night)disc(.735*w+h*.07,h*.28,h*.15,sky)
  for(let i=0;i<15;i++){
    let x=w*(.4+random()*.6),y=random()*h*.48
    shape('#fff7e644',[[x-60,y],[x+65,y],[x+5,y-3],[x-8,y-2]])
  }
  const colors=night?['#616880','#49516b','#394661','#23344b','#172638','#a4b6cc','#70889e','#101c2c']:['#eebda2','#cc9981','#a08175','#637575','#354e50','#fff8e9','#e5e6dc','#213e3e']
  function ridge(layer,points,rough=0,trees=0){
    const edge=[]
    for(let i=1;i<points.length;i++){
      let [a,b]=points[i-1],[d,e]=points[i]
      for(let x=a*w;x<d*w;x+=2){
        const y=h*(b+(e-b)*(x/w-a)/(d-a))+rough*(random()-.5)
        edge.push([x,y])
        if(trees)pine(x,y+4,trees*(.3+random()),colors[layer])
      }
    }
    shape(colors[layer],[[0,h],...edge,[w,edge.at(-1)[1]],[w,h]])
  }
  function pine(x,y,s,color){
    shape(color,[[x-s*.03,y],[x,y-s],[x+s*.03,y]])
    for(let i=0;i<12;i++){
      const t=(i+1)/13, r=s*(.025+.13*t),top=y-s+t*s*.77
      shape(color,[[x,top-s*.14],[x-r,top+s*.13],[x,top+s*.09],[x+r*(random()*.4+.8),top+s*.14]])
    }
  }
  ridge(0,[[0,1],[.32,.79],[.5,.47],[.54,.49],[.62,.29],[.7,.5],[.77,.42],[.84,.23],[1,.53]],5)
  ridge(1,[[0,1],[.37,.81],[.6,.49],[.72,.62],[.92,.32],[1,.4]],4)
  ridge(2,[[0,1],[.35,.93],[.57,.6],[.78,.72],[1,.35]],3)
  ridge(3,[[0,1],[.46,.99],[.67,.74],[.84,.65],[1,.44]],2,13)
  ridge(4,[[0,1.1],[.4,1],[.58,.8],[.72,.91],[1,.58]],1,23)
  ridge(5,[[0,.86],[.22,.93],[.54,.82],[.74,.87],[1,.66]])
  ridge(6,[[0,.99],[.24,.94],[.49,1.04],[.85,.83],[1,.8]])
  c.save()
  c.translate(w*.81,h*.83)
  c.scale(h/220,h/220)
  c.fillStyle='#864536'
  c.fillRect(-22,-19,46,20)
  shape('#b95b35',[[-22,1],[-22,-18],[-9,-34],[5,-18],[5,1]])
  shape('#493633',[[-10,-35],[14,-35],[29,-16],[4,-16]])
  shape('#fff6df',[[-28,-15],[-11,-38],[15,-38],[30,-18],[4,-18],[-10,-32]])
  c.fillStyle='#533733'
  c.fillRect(10,-44,5,10)
  c.fillRect(-13,-13,7,14)
  c.fillStyle='#ffda79'
  c.fillRect(10,-12,7,7)
  c.restore()
  for(const [x,y,s] of [[.9,.79,.37],[.94,.86,.61],[.98,.83,.43],[1,.98,.76],[.58,.96,.28],[.54,1,.19],[.61,1,.17],[.02,1.08,.34],[.06,1.04,.21]])pine(w*x,h*y,h*s,colors[7])
  for(const [x,y] of [[.51,.25],[.54,.18],[.56,.28]]){
    let a=x*w,b=y*h
    shape(night?'#eee':'#624c40',[[a-6,b-3],[a,b-1],[a+6,b-4],[a,b+1]])
  }
  const pixels=c.getImageData(0,0,canvas.width,canvas.height)
  for(let i=0;i<pixels.data.length;i+=4){
    const grain=(random()-.5)*18
    for(let j=0;j<3;j++)pixels.data[i+j]+=grain
  }
  c.putImageData(pixels,0,0)
}
new ResizeObserver(landscape).observe(document.querySelector('.hero'))
