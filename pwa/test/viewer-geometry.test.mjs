import test from 'node:test';
import assert from 'node:assert/strict';
import {VIEWER_NOMINAL_MAX_ZOOM,viewerGeometry,fitView,boundView,anchoredZoom,resizedView} from '../src/viewer-geometry.mjs';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);
const sourcePoint=(view,p)=>({x:(p.x-view.x)/view.scale,y:(p.y-view.y)/view.scale});
test('viewer nominal 10x reference, invariant maximum and native map detail',()=>{
 assert.equal(VIEWER_NOMINAL_MAX_ZOOM,10);
 for(const [w,h] of [[12000,8223],[2000,1500],[320,240]]){
  const portrait=viewerGeometry(w,h,350,500),landscape=viewerGeometry(w,h,750,330),desktop=viewerGeometry(w,h,1064,680);
  assert.equal(portrait.maximum,landscape.maximum);
  assert.equal(portrait.maximum,desktop.maximum);
  assert.ok(portrait.maximum>=1);
  assert.equal(anchoredZoom(portrait,fitView(portrait),1e9).scale,portrait.maximum);
 }
 assert.equal(viewerGeometry(12000,8223,350,500).maximum,1);
 assert.equal(viewerGeometry(320,240,350,500).maximum,10);
});
test('viewer anchored zoom retains cursor point and moving pinch midpoint',()=>{
 const g=viewerGeometry(12000,8223,400,600);
 const view={scale:.2,x:120,y:-80},from={x:72,y:42},to={x:104,y:-16};
 for(const target of [from,to]){
  const before=sourcePoint(view,from),after=sourcePoint(anchoredZoom(g,view,.4,from,target),target);
  near(after.x,before.x);near(after.y,before.y);
 }
});
test('viewer pan bounds, fit reset and preserving centered native point on rotation',()=>{
 const a=viewerGeometry(12000,8223,350,600),b=viewerGeometry(12000,8223,750,300);
 const view={scale:.6,x:350,y:-200};
 assert.deepEqual(resizedView(a,b,view),view);
 assert.deepEqual(resizedView(a,b,fitView(a)),fitView(b));
 assert.deepEqual(boundView(a,{scale:1,x:1e9,y:-1e9}),{scale:1,x:(12000-350)/2,y:-(8223-600)/2});
 assert.deepEqual(anchoredZoom(a,view,0),fitView(a));
 assert.deepEqual(resizedView(a,viewerGeometry(2400,1800,350,600),view),fitView(viewerGeometry(2400,1800,350,600)));
});
