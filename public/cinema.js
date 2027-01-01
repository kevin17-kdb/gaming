import * as T from './three.module.js'

// Linear scene colour and hardware depth share one framebuffer. Keep text and
// controls outside the film pass. Smooth mode never allocates these buffers.
const vertexShader=`varying vec2 at;
void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`
const fragmentShader=`
varying vec2 at;
uniform highp sampler2D frame,depthMap;
uniform vec2 pixel,clipRange;
uniform float focal,exposure;
float depth(vec2 uv){
 float z=texture2D(depthMap,uv).r;
 return clipRange.x*clipRange.y/(clipRange.y-z*(clipRange.y-clipRange.x));
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
// Opposite depth samples cancel the slope on planar surfaces.
float horizon(float dz,float radius){
 return dz*inversesqrt(radius*radius+dz*dz)*(1.-smoothstep(.09,.95,abs(dz)));
}
float occlusion(float distanceToEye){
 if(distanceToEye>35.)return 1.;
 float result=0.;
 vec2 axis=vec2(.992,.126);
 for(int i=0;i<6;i++){
  float radius=.045+.045*float(i);
  vec2 off=floor(axis*clamp(radius*focal/distanceToEye,1.,42.)+.5)*pixel;
  float a=horizon(distanceToEye-depth(at+off),radius);
  float b=horizon(distanceToEye-depth(at-off),radius);
  result+=max(0.,a+b-.065);
  axis=mat2(-.737,.676,-.676,-.737)*axis;
 }
 return 1.-min(.58,result*.135)*(1.-smoothstep(19.,35.,distanceToEye));
}
void main(){
 vec3 c=texture2D(frame,at).rgb;
 vec3 n=texture2D(frame,at+vec2(0.,pixel.y)).rgb;
 vec3 s=texture2D(frame,at-vec2(0.,pixel.y)).rgb;
 vec3 e=texture2D(frame,at+vec2(pixel.x,0.)).rgb;
 vec3 w=texture2D(frame,at-vec2(pixel.x,0.)).rgb;
 vec2 gradient=abs(vec2(luma(e-w),luma(n-s)));
 float edge=max(gradient.x,gradient.y);
 vec3 adjacent=gradient.x>gradient.y?n+s:e+w;
 c=mix(c,adjacent*.5,.32*smoothstep(.05,.32,edge));
 float ao=occlusion(depth(at));
 c*=mix(vec3(.89,.95,1.),vec3(1.),ao)*ao;
 vec3 glow=vec3(0.);
 for(int i=0;i<8;i++){
  float a=float(i)*2.4;
  vec2 off=vec2(cos(a),sin(a))*(2.+float(i)*2.)*pixel;
  vec3 g=texture2D(frame,at+off).rgb;
  glow+=min(g,vec3(4.))*smoothstep(.7,1.4,luma(g));
 }
 c=(c+glow*.018)*exposure;
 // Soft highlight shoulder and cool shadows, preserving hue.
 vec3 x=max(vec3(0.),c-.004);
 c=(x*(1.68*x+.48))/(x*(1.65*x+1.17)+.36);
 c=mix(vec3(luma(c)),c,.96);
 c+=vec3(.002,.004,.007)*(1.-clamp(luma(c),0.,1.));
 vec2 p=at-.5;
 c*=1.-.32*dot(p,p);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 #include <dithering_fragment>
}`
export function cinema(renderer){
 const size=new T.Vector2(),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={frame:{value:null},depthMap:{value:null},pixel:{value:new T.Vector2()},clipRange:{value:new T.Vector2()},focal:{value:0},exposure:{value:1}}
 const geometry=new T.PlaneGeometry(2,2)
 const material=new T.ShaderMaterial({vertexShader,fragmentShader:'#include <common>\n#include <dithering_pars_fragment>\n'+fragmentShader,uniforms,depthTest:false,depthWrite:false,dithering:true})
 scene.add(new T.Mesh(geometry,material))
 let target
 function release(){
  target?.dispose();target=null
  uniforms.frame.value=uniforms.depthMap.value=null
 }
 return {
  render(root,eye,enabled,exposure=1){
   if(!enabled||!renderer.capabilities.isWebGL2){release();renderer.render(root,eye);return}
   const {x:w,y:h}=renderer.getDrawingBufferSize(size)
   if(!target){
    const hdr=renderer.extensions.has('EXT_color_buffer_float')
    target=new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
    uniforms.frame.value=target.texture;uniforms.depthMap.value=target.depthTexture
   }
   target.setSize(w,h)
   uniforms.pixel.value.set(1/w,1/h)
   uniforms.clipRange.value.set(eye.near,eye.far)
   uniforms.focal.value=h*eye.projectionMatrix.elements[5]*.5
   uniforms.exposure.value=exposure
   try{renderer.setRenderTarget(target);renderer.render(root,eye)}
   finally{renderer.setRenderTarget(null)}
   renderer.render(scene,camera)
  },
  dispose(){release();material.dispose();geometry.dispose()}
 }
}
