// Static originals only: keep the established animation limits and file size.
export const STATIC_IMAGE_MAX_DIMENSION=12000;
export const STATIC_IMAGE_MAX_PIXELS=100000000;
export const ANIMATION_MAX_DIMENSION=6000;
export const ANIMATION_MAX_PIXELS=36000000;
export const IMAGE_DIMENSION_MESSAGE='Image exceeds the 12000px/100MP static or 6000px/36MP animation limit.';

function within(width,height,axis,area){
 return Number.isSafeInteger(width)&&Number.isSafeInteger(height)&&
  width>0&&height>0&&width<=axis&&height<=axis&&width*height<=area;
}

// Only grant the increased dimensions to static content. Inspect PNG/WebP
// container chunks, not just a decoder-reported first frame. GIF keeps its
// old limits even if it contains a single frame. Uncertain containers cannot
// use the extended dimensions. Existing small-image checks remain unchanged.
export function supportsExtendedStaticDimensions(bytes,mime){
 if(mime==='image/jpeg')return true;
 if(!(bytes instanceof Uint8Array))return false;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=at=>String.fromCharCode(...bytes.subarray(at,at+4));
 if(mime==='image/png'){
  if(bytes.length<33||tag(12)!=='IHDR')return false;
  let p=8,hasImage=false;
  while(p+12<=bytes.length){
   const size=view.getUint32(p),kind=tag(p+4);
   const end=p+12+size;
   if(end>bytes.length)return false;
   if(['acTL','fcTL','fdAT'].includes(kind))return false;
   if(kind==='IDAT')hasImage=true;
   if(kind==='IEND')return size===0&&hasImage&&end===bytes.length;
   p=end;
  }
 }
 if(mime==='image/webp'){
  if(bytes.length<30||tag(0)!=='RIFF'||tag(8)!=='WEBP'||
     view.getUint32(4,true)+8!==bytes.length)return false;
  let p=12,images=0;
  while(p+8<=bytes.length){
   const kind=tag(p),size=view.getUint32(p+4,true);
   const end=p+8+size+(size%2);
   if(end>bytes.length)return false;
   if(kind==='ANIM'||kind==='ANMF')return false;
   if(kind==='VP8X'&&(size!==10||bytes[p+8]&2))return false;
   if(kind==='VP8 '||kind==='VP8L')images++;
   p=end;
  }
  return p===bytes.length&&images===1;
 }
 return false;
}
export function imageDimensionsAllowed(width,height,{bytes,mime,frames=1}={}){
 if(within(width,height,ANIMATION_MAX_DIMENSION,ANIMATION_MAX_PIXELS))return true;
 return frames===1&&within(width,height,STATIC_IMAGE_MAX_DIMENSION,STATIC_IMAGE_MAX_PIXELS)&&
  supportsExtendedStaticDimensions(bytes,mime);
}
