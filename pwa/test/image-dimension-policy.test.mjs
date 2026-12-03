import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {imageDimensionsAllowed,supportsExtendedStaticDimensions} from '../src/image-dimension-policy.mjs';
import {validateD6MediaBytes} from '../server/d6-shared-media-stage.mjs';
import {validateImage} from '../tools/library.mjs';
import {validateBrowserImage} from '../src/image-validation.mjs';

const digest=b=>createHash('sha256').update(b).digest('hex');
const jpeg=Uint8Array.from([255,216,255,192,0,7,8,0,1,0,1,255,217]);
function jpegHeader(w,h){
 const b=jpeg.slice();b[7]=h>>8;b[8]=h&255;b[9]=w>>8;b[10]=w&255;return b;
}
function chunk(tag,data,webp=false){
 const b=Buffer.alloc(8+data.length+(webp?data.length%2:4));
 if(webp){b.write(tag,0);b.writeUInt32LE(data.length,4);}
 else{b.writeUInt32BE(data.length,0);b.write(tag,4);}
 Buffer.from(data).copy(b,8);return b;
}
// Structural headers exercise the Worker parser, not a real pixel decoder.
function pngHeader(w,h,animated=false){
 const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);
 hdr[8]=8;hdr[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),
  ...(animated?[chunk('acTL',Buffer.alloc(8))]:[]),chunk('IDAT',Buffer.from([1])),chunk('IEND',Buffer.alloc(0))]);
}
function webpHeader(w,h,animated=false,extraAnimation=false){
 const hdr=Buffer.alloc(10);hdr[0]=animated?2:0;
 hdr.writeUIntLE(w-1,4,3);hdr.writeUIntLE(h-1,7,3);
 const chunks=Buffer.concat([chunk('VP8X',hdr,true),chunk('VP8 ',Buffer.from([1,2]),true),
  ...(extraAnimation?[chunk('ANMF',Buffer.alloc(16),true)]:[])]);
 const head=Buffer.alloc(12);head.write('RIFF');head.writeUInt32LE(4+chunks.length,4);head.write('WEBP',8);
 return Buffer.concat([head,chunks]);
}
test('static dimensions: both axes and exact 100 MP inclusive, animation unchanged',()=>{
 const options={bytes:jpeg,mime:'image/jpeg'};
 for(const [w,h] of [[12000,8223],[10000,10000],[12000,8333],[8333,12000]])
  assert.equal(imageDimensionsAllowed(w,h,options),true);
 for(const [w,h] of [[12001,1],[1,12001],[10001,10000],[12000,8334],[0,1]])
  assert.equal(imageDimensionsAllowed(w,h,options),false);
 assert.equal(imageDimensionsAllowed(6000,6000,{...options,frames:2}),true);
 assert.equal(imageDimensionsAllowed(6001,1,{...options,frames:2}),false);
 assert.equal(imageDimensionsAllowed(12000,1,{mime:'image/gif'}),false);
});
test('Worker permits larger static JPEG PNG WebP but rejects over-limit and animated containers',async()=>{
 for(const [mime,make] of [['image/jpeg',jpegHeader],['image/png',pngHeader],['image/webp',webpHeader]]){
  for(const [w,h,ok] of [[12000,8223,true],[10000,10000,true],[12001,1,false],[1,12001,false],[10001,10000,false]]){
   const bytes=make(w,h),promise=validateD6MediaBytes({bytes,contentType:mime,expectedSha256:digest(bytes)});
   if(ok)assert.equal((await promise).width,w);
   else await assert.rejects(promise,/image dimensions/);
  }
 }
 for(const [mime,bytes] of [['image/png',pngHeader(12000,1,true)],['image/webp',webpHeader(12000,1,true)],['image/webp',webpHeader(12000,1,false,true)],['image/webp',webpHeader(12000,1).subarray(0,30)]]){
  assert.equal(supportsExtendedStaticDimensions(bytes,mime),false);
  await assert.rejects(validateD6MediaBytes({bytes,contentType:mime,expectedSha256:digest(bytes)}),/image dimensions/);
 }
});
test('build and Worker accept a real 12000px static WebP without resizing',async()=>{
 const bytes=await sharp({create:{width:12000,height:10,channels:3,background:'#175b88'}}).webp().toBuffer();
 const meta=await validateImage(bytes,'large.webp');
 assert.equal(meta.width,12000);assert.equal(meta.height,10);
 const result=await validateD6MediaBytes({bytes,contentType:'image/webp',expectedSha256:digest(bytes)});
 assert.equal(result.width,12000);assert.equal(result.sha256,digest(bytes));
});
test('browser decoder dimension policy accepts 98.68 MP static and rejects larger or animated',async()=>{
 const original=globalThis.ImageDecoder;
 try{
  for(const [width,height,frames,ok] of [[12000,8223,1,true],[10000,10000,1,true],[12001,1,1,false],[10001,10000,1,false],[6001,1,2,false]]){
   globalThis.ImageDecoder=class{
    static async isTypeSupported(){return true;}
    tracks={ready:Promise.resolve(),selectedTrack:{frameCount:frames}};
    async decode(){return {image:{displayWidth:width,displayHeight:height,close(){}}};}
    close(){}
   };
   const file=new File([jpegHeader(width,height)],'map.jpg',{type:'image/jpeg'});
   if(ok)assert.equal((await validateBrowserImage(file)).width,width);
   else await assert.rejects(validateBrowserImage(file),/static or/);
  }
 }finally{if(original===undefined)delete globalThis.ImageDecoder;else globalThis.ImageDecoder=original;}
});
