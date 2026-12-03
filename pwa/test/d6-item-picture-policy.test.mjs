import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ITEM_PICTURE_THRESHOLD_BYTES,ITEM_PICTURE_PROFILE,NOTES_PICTURE_PROFILE,needsItemPictureThumbnail,
 itemPictureSelectionNotice,itemPictureDisplaySource} from '../src/d6-item-picture-policy.mjs';
test('item threshold and notification are shared and exact',()=>{
 assert.equal(ITEM_PICTURE_THRESHOLD_BYTES,512000);
 assert.deepEqual(ITEM_PICTURE_PROFILE,{width:1200,height:920,quality:85,id:'item1200x920-q85-v2'});
 assert.deepEqual(NOTES_PICTURE_PROFILE,{width:1024,height:540,quality:85,id:'notes1024x540-q85-v1'});
 for(const bytes of [undefined,0,511999,512000,NaN,-1]){
  assert.equal(needsItemPictureThumbnail(bytes),false);
  assert.equal(itemPictureSelectionNotice({bytes}),'');
 }
 assert.equal(needsItemPictureThumbnail(512001),true);
 assert.match(itemPictureSelectionNotice({bytes:512001}),/500 KiB.*Picture Viewer/);
 assert.equal(itemPictureSelectionNotice(null),'');
});
test('display source does not silently fall back to original when live resolver fails',()=>{
 assert.equal(itemPictureDisplaySource({itemPicture:()=>null},'path','original'),null);
 assert.equal(itemPictureDisplaySource({itemPicture:()=> 'item'},'path','original'),'item');
 assert.equal(itemPictureDisplaySource({},'path','original'),'original');
});
test('editor and page separate display and viewer, preserve offline and existing Notes/card profile',()=>{
 const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
 const ui=read('ui.mjs'),app=read('app.mjs'),editor=read('d6-approved-owner-editor-preview.mjs');
 assert.match(ui,/openViewer\(src,record.name,caption\)/);
 assert.match(ui,/picture\(display,pic.caption\|\|record.name,caption,activate/);
 assert.match(editor,/openViewer\(src,record.name\|\|'Picture',captionInput.value\)/);
 assert.match(editor,/const selected=sequenceMode\?sequenceInfos.at\(-1\):fileInfo/);
 assert.match(editor,/itemPictureSelectionNotice\(selected\)/);
 assert.match(app,/const itemPicture=file=>liveMedia&&v3\?\.thumbnailReadApproved===true\?\s*liveMedia.resolveItemPicture\(file\):image\(file\)/);
 assert.match(app,/const notesThumbnail=file=>liveMedia&&v3\?\.thumbnailReadApproved===true\?\s*liveMedia.resolveNotesThumbnail\(file\):null/);
});
