// Scale is CSS pixels per original image pixel, not a viewport multiplier.
// The reference is the existing maximum normal dialog image area (approximately
// 1064 x 680 CSS pixels). Ten times that fixed fitted scale preserves ordinary
// magnification and provides a consistent ceiling on every screen. Large maps
// may always reach native resolution; never require ten times native pixels.
export const VIEWER_NOMINAL_MAX_ZOOM=10;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function viewerGeometry(width,height,viewportWidth,viewportHeight){
 if(![width,height,viewportWidth,viewportHeight].every(n=>Number.isFinite(n)&&n>0))return null;
 const fit=Math.min(1,viewportWidth/width,viewportHeight/height);
 const referenceFit=Math.min(1,1064/width,680/height);
 return {width,height,viewportWidth,viewportHeight,fit,
  maximum:Math.max(1,VIEWER_NOMINAL_MAX_ZOOM*referenceFit)};
}
export function fitView(g){return {scale:g.fit,x:0,y:0};}
export function boundView(g,view){
 const scale=clamp(view.scale,g.fit,g.maximum);
 const maxX=Math.max(0,(g.width*scale-g.viewportWidth)/2);
 const maxY=Math.max(0,(g.height*scale-g.viewportHeight)/2);
 return {scale,x:maxX===0?0:clamp(view.x,-maxX,maxX),y:maxY===0?0:clamp(view.y,-maxY,maxY)};
}
// Points are CSS coordinates relative to the viewport center. Preserve the
// original image coordinate under the previous anchor at the new anchor;
// at a boundary, centering/clamping takes priority over showing empty space.
export function anchoredZoom(g,view,next,from={x:0,y:0},to=from){
 const scale=clamp(next,g.fit,g.maximum),ratio=scale/view.scale;
 return boundView(g,{scale,x:to.x-(from.x-view.x)*ratio,y:to.y-(from.y-view.y)*ratio});
}
export function resizedView(previous,next,view){
 if(!previous||previous.width!==next.width||previous.height!==next.height||
    Math.abs(view.scale-previous.fit)<1e-7)return fitView(next);
 return anchoredZoom(next,view,view.scale);
}
