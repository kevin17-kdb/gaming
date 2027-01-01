import * as T from './three.module.js'

// Seamless material maps shared by all levels. Generate them once on first use.
const cache=new Map()
function noiseField(n){
 let seed=2187
 const field=Float32Array.from({length:n*n},()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296))
 const get=(x,y)=>field[(x&n-1)+(y&n-1)*n]
 return (x,y)=>{
  const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy
  return (1-v)*((1-u)*get(ix,iy)+u*get(ix+1,iy))+v*((1-u)*get(ix,iy+1)+u*get(ix+1,iy+1))
 }
}
export function surface(name){
 if(cache.has(name))return cache.get(name)
 const n=name==='fabric'?128:512,data=new Uint8Array(n*n*4)
 const small=noiseField(16),large=noiseField(128),fine=noiseField(n)
 const wood=name==='oak',fabric=name==='fabric'
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(x+n*y)*4,u=x/n,v=y/n
  const base=small(u*16,v*16),dust=fine(x,y),scrape=large(u*128,v*128)
  let g
  if(name==='turf'){
   const grass=large(u*128,v*128)*47+fine(x,y)*82
   g=95+base*43+grass
  }else if(wood){
   const d=v*128+Math.sin(6.283185*u)*1.3+base*1.8
   g=126+small(u*16,d)*33+large(u*128,d)*27+40*base+20*dust+16*Math.sin(6.283185*d)
  }else if(fabric)g=172+27*dust+23*base+24*((x+y)%2)
  else{
   const edge=Math.min(x,y,n-x,n-y)
   g=142+base*53+38*scrape+23*dust-42*Math.max(0,1-edge/8)
   if(x%256<3&&y%256<3)g=90
  }
  data[i]=data[i+1]=data[i+2]=Math.min(255,g);data[i+3]=255
 }
 const tex=new T.DataTexture(data,n,n)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map:tex,roughness:name==='turf'?.96:wood?.58:fabric?.88:.62,metalness:fabric||wood||name==='turf'?0:.12,bumpMap:tex,bumpScale:wood?.002:fabric?.0004:.008})
 mat.userData.surface=name;cache.set(name,mat);return mat
}
