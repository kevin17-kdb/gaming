import {T,seedRandom} from './geometry.js'

const noise=`
float hash2(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float valueNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),f.x),f.y);
}
float field(vec2 q){
 float sum=0.,amp=.52;
 for(int i=0;i<5;i++){
  sum+=amp*valueNoise(q);
  q=mat2(1.64,1.22,-1.22,1.64)*q+5.1;
  amp*=.49;
 }
 return sum;
}`

function atmospheric(root,geometry,material){
 const o=new T.Mesh(geometry,material)
 o.userData.temporary=true;material.userData.owned=true;root.add(o)
 return o
}
export function skyDome(root,theme,dusk,night){
 const clock={value:0}
 const sky=atmospheric(root,new T.SphereGeometry(224,42,28),new T.ShaderMaterial({
  uniforms:{clock,rim:{value:new T.Color(dusk)},highSky:{value:new T.Color(night?'#051026':theme==='port'?'#235990':'#43698f')},
   sun:{value:new T.Color(night?'#c5dcff':'#ffe2b3')},day:{value:night?0:1},orbit:{value:theme==='orbit'?1:0}},
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 direction;
   void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 direction;uniform vec3 rim,highSky,sun;uniform float day,clock,orbit;
   ${noise}
   void main(){
    vec3 d=normalize(direction);
    vec3 light=normalize(vec3(-.43,.24,-1.));
    float r=length(d-light);
    float elevation=max(0.,d.y);
    vec3 sky=mix(rim,highSky,pow(smoothstep(0.,.72,elevation),.6));
    sky+=sun*(.07+.38*day)*exp(-r*3.);
    if(day<.5){
     vec2 stars=d.xz/(elevation+.18)*320.;
     float spark=step(.997,hash2(floor(stars)))*(1.-smoothstep(.04,.37,length(fract(stars)-.5)));
     sky+=spark*(.25+orbit)*smoothstep(.035,.24,elevation);
    }
    sky+=sun*(1.-smoothstep(.018,.020,r))*3.8+sun*.55*exp(-r*18.);
    if(orbit<.5&&d.y>.004){
     vec2 q=d.xz/(d.y+.075)*2.1+vec2(clock*.006,1.);
     float a=field(q),b=field(q+vec2(-.09,.06));
     float cloud=smoothstep(.41,.73,a)*smoothstep(.01,.12,elevation);
     vec3 shade=mix(vec3(.014,.026,.061),vec3(.37,.41,.46),day);
     vec3 haze=mix(shade,sun*(.17+day),clamp(.52+3.7*(b-a)-.65*(a-.49),0.,1.));
     sky=mix(sky,haze,cloud*.9);
    }
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=-20
 return t=>clock.value=t
}

export function seaSurface(root){
 const clock={value:0}
 const ocean=atmospheric(root,new T.PlaneGeometry(265,265,128,128),new T.ShaderMaterial({
  uniforms:{clock},
  vertexShader:`uniform float clock; varying vec3 world;
   void main(){
    vec2 p=position.xy;
    float h=.13*sin(dot(p,vec2(.64,.33))+clock*1.3)+.095*sin(p.y*.81-clock*1.55);
    world=vec3(p.x,h-1.85,-p.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`uniform float clock; varying vec3 world;
   ${noise}
   float ripple(vec2 p){
    return field(p*vec2(1.,2.4)+clock*vec2(.18,.21))+.6*valueNoise(p*vec2(3.,5.)-clock*.52);
   }
   void main(){
    vec2 p=world.xz*.6;
    float h=ripple(p);
    vec3 n=normalize(vec3(h-ripple(p+vec2(.06,0.)),.65,h-ripple(p+vec2(0.,.06))));
    vec3 eye=normalize(cameraPosition-world),refl=reflect(-eye,n);
    float f=pow(1.-clamp(dot(n,eye),0.,1.),4.);
    vec3 color=mix(vec3(.008,.114,.136),vec3(.34,.58,.69),f);
    color+=vec3(.022,.12,.12)*h;
    color+=vec3(1.,.82,.53)*pow(max(0.,dot(refl,normalize(vec3(-.43,.24,-1.)))),90.)*3.;
    color=mix(color,vec3(.44,.65,.71),smoothstep(40.,125.,length(world.xz)));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 }))
 ocean.frustumCulled=false
 return t=>clock.value=t
}

// Radial ridges share a single, continuous silhouette around the playable area.
export function ridges(root,extent,winter){
 const random=seedRandom(719),n=256
 for(let layer=0;layer<3;layer++){
  const positions=[],indices=[],colors=[]
  for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2
   const h=10+layer*7+6*Math.sin(7*a+layer)+4*Math.cos(16*a)+2*Math.sin(27*a)+random()*3
   for(let k=0;k<5;k++){
    const r=extent+12+layer*28+k*6+random()*2
    const y=h-((k-3)**2)*4+random()*2
    positions.push(Math.sin(a)*r,y,Math.cos(a)*r)
    const c=new T.Color(y>(winter?11:29)?'#dae6ec':['#344a49','#536574','#6b7985'][layer])
    c.multiplyScalar(.7+random()*.38);colors.push(c.r,c.g,c.b)
    if(i&&k){const j=i*5+k;indices.push(j-6,j-5,j,j-6,j,j-1)}
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  atmospheric(root,geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1}))
 }
}
