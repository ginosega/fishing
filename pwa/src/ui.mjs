import {needsContentModeReload} from './d6-content-mode-reload.mjs';
import {GEAR_EQUIPMENT,KB_LOCATIONS,KB_GUIDES,KB_TECHNIQUES,KB_KNOTS} from './taxonomy.mjs';
import {itemPictureDisplaySource} from './d6-item-picture-policy.mjs';
import {el,text,button,link,field,input,select,empty,status,picture,waitForDetailPicture,section,toolbar,table} from './dom.mjs';
import {DOMAIN,GEAR_CATEGORIES,gearCategoryLabel,gearCategoryChoices,KB_TYPES,ROD_TYPES,sortGear,sortNames,sortCatches,catchHistory,parseRoute,routeFor,rootRoute,categoryRoute,addRoute,editRoute,encodedPath} from './shared.mjs';
import {TAXONOMY,validateRecords} from './validation.mjs';
import {createD6OwnerEditorPreviewGate} from './d6-owner-editor-preview-gate.mjs';
import {createD6ApprovedEditorPreview,createD6ApprovedCatchPreview} from './d6-approved-owner-editor-preview.mjs';
import {createD6OwnerDeviceDraftStore} from './d6-owner-device-drafts.mjs';
import {validD6Catalog} from './d6-catalog-invariants.mjs';
import {DIRECT_D1_MEDIA_CAPABILITIES,selectD6OwnerMediaCapabilities}
 from './d6-owner-media-capabilities.mjs';
import {createD6OwnerMediaUploadCoordinator}
 from './d6-owner-media-upload-client.mjs';
import {parseMarkdown,sanitizeHtml,markdownRouteMap} from './markdown.mjs';
import {createEditor} from './editor.mjs';
import {openViewer,openSequenceViewer} from './viewer.mjs';
import {bindMarkdownPictureViewer} from './markdown-viewer.mjs';
import {createOffline} from './offline.mjs';
import {effectiveConnectionOnline} from './connection-indicator.mjs';
import {v3OfflineLibraryActionLabel} from './v3-offline-library-action.mjs';
import {v3OfflineLibraryDisplay} from './v3-offline-library-status.mjs';
import {createD6OwnerConnectionAdapter} from './d6-owner-connection-adapter.mjs';
import {mountV3ConnectionExperience} from './v3-connection-experience.mjs';
import {formatV3Diagnostics} from './diagnostics.mjs';
import {v3DeviceDraftLeaveMessage} from './d6-v3-draft-leave.mjs';
import {canReadD6DirectNotes} from './d6-direct-notes-readiness.mjs';

const KAYAK_ICON=`<svg viewBox="0 0 64 64" role="img" aria-label="Kayak">
  <defs><linearGradient id="kayakHull" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a2def7"/><stop offset="1" stop-color="#76c8ef"/></linearGradient></defs>
  <g transform="rotate(-35 32 32)" stroke-linecap="round" stroke-linejoin="round">
    <path d="M32 3 C40 9 43 20 43 32 C43 46 38 56 32 61 C26 56 21 46 21 32 C21 20 24 9 32 3Z" fill="url(#kayakHull)" stroke="#2f8fc0" stroke-width="2"/>
    <path d="M32 5 C27 12 25 20 25 32 M32 5 C37 12 39 20 39 32" fill="none" stroke="#e5f6fd" stroke-width=".8" opacity=".8"/>
    <path d="M25 15 39 19 M25 19 39 15 M24 45 40 49 M24 49 40 45" fill="none" stroke="#367da3" stroke-width="1.2"/>
    <ellipse cx="32" cy="32" rx="8.5" ry="12" fill="#233b4e" stroke="#377fa4" stroke-width="1.6"/>
    <ellipse cx="32" cy="32" rx="5.2" ry="7.5" fill="#344d60"/>
    <path d="M27 27 Q32 24 37 27 M27 37 Q32 40 37 37" fill="none" stroke="#6d8998" stroke-width="1.2"/>
    <path d="M8 32H56" stroke="#555e63" stroke-width="2.8"/>
    <path d="M8 29 3 25 Q1 32 3 39 L8 35Z" fill="#a9afb2" stroke="#737b80" stroke-width="1.2"/>
    <path d="M56 29 61 25 Q63 32 61 39 L56 35Z" fill="#a9afb2" stroke="#737b80" stroke-width="1.2"/>
  </g>
</svg>`;
const ROOT_SUBTITLES={gear:'Browse your inventory of equipment, tackle, and bait',kb:'Fishing reference library'};
const KB_PINNED_FIRST={[KB_KNOTS]:'line-tackle-knot-reference'};
const CATEGORY_PRESENTATION={gear:{'rods-reels':{icon:'🎣'},line:{icon:'〰️'},weights:{icon:'⚓'},'snaps-swivels':{icon:'🔗'},hooks:{icon:'🪝'},lures:{icon:'🐟'},bait:{icon:'🪱'},[GEAR_EQUIPMENT]:{icon:'🛶',svg:KAYAK_ICON}},kb:{[KB_LOCATIONS]:{icon:'📍',description:'Waters, access, seasonal patterns, and local observations'},species:{icon:'🐟',description:'Fish identification, behavior, habitat, and targeting notes'},[KB_GUIDES]:{icon:'🧰',description:'Equipment, rig, and presentation reference'},[KB_TECHNIQUES]:{icon:'🧭',description:'Strategy, conditions, and species reference'},[KB_KNOTS]:{icon:'🪢',description:'Connection guidance, cautions, and learning resources'}}};
const categoryLabel=(domain,key)=>domain==='gear'?gearCategoryLabel(key):KB_TYPES.find(x=>x[0]===key)?.[1]||key;
const recordTitle=(ctx,domain,record)=>domain==='catches'?`${ctx.maps.kb.get(record.speciesId)?.name||record.speciesName||'Catch'} · ${record.date}`:record.name;
export function createApp(ctx){
 const readerOnly=ctx.v3?.enabled===true&&ctx.v3?.readerOnly===true;
 const approvedConnection=readerOnly&&ctx.v3?.ownerConnectionCandidate===true;
 const ownerEditorPreview=approvedConnection&&ctx.v3?.ownerEditorPreview===true;
 const root=document.getElementById('app'),alertHost=document.getElementById('app-notice'),offlineHost=document.getElementById('offline-status');
 // The original release IDs are a migration fallback guard, NOT an online
 // catalog dependency when all three records were verified directly in D1.
 const frozenGearIds=ctx.v3?.contentSource==='d1'?null:
  new Set(ctx.data.gear.items.map(x=>x.id));
 const frozenKBIds=ctx.v3?.contentSource==='d1'?null:
  new Set(ctx.data.kb.entities.map(x=>x.id));
 let routes=markdownRouteMap(ctx.data);const exists=new Set(ctx.manifest.files.filter(x=>x.path.startsWith(`releases/${ctx.release.id}/content/`)).map(x=>x.path.slice(`releases/${ctx.release.id}/content/`.length)));
 if(ctx.mediaLiveReader===true&&ctx.mediaPublishedPaths instanceof Set)
  for(const verified of ctx.mediaPublishedPaths)exists.add(verified);
 if(ctx.offlineMarkdown instanceof Map)
  for(const verified of ctx.offlineMarkdown.keys())exists.add(verified);
 let currentHash=location.hash||'#/',route=parseRoute(currentHash),editor=null,serial=0,offline=null,approvedNavigation=null,previousHash=null;
 // O03 reads the verified V3 content cache in Work Offline.
 // Only a verified Automatic-mode 100-row D1 response becomes online canonical.
 let gearCatalogReady=ctx.v3?.contentSource==='d1',gearCatalogPending=null;
 async function ensureGearCatalog(){
  if(ctx.v3?.contentSource==='v3-content'||
     ctx.v3?.directGearEnabled!==true||navigator.onLine!==true||
     offline?.getModeAvailable?.()!==true||offline.getMode()!=='Automatic')return;
  if(gearCatalogReady)return;
  if(gearCatalogPending)return gearCatalogPending;
  gearCatalogPending=(async()=>{
   const items=await ctx.v3.directGearClient.list();
   if(!validD6Catalog('gear',{items,requiredIds:frozenGearIds}))
    throw Error('Migrated Gear IDs are missing from the D1 library.');
   const data={...ctx.data,gear:{...ctx.data.gear,items}};
   const maps=validateRecords(data);
   ctx.data=data;ctx.maps=maps;routes=markdownRouteMap(data);gearCatalogReady=true;
  })().finally(()=>{gearCatalogPending=null;});
  return gearCatalogPending;
 }
 const gearPage=page=>['gear-root','gear-list','gear-detail','gear-edit'].includes(page);
 // O03 uses the same coherent V3 KB snapshot.
 let kbCatalogReady=ctx.v3?.contentSource==='d1',kbCatalogPending=null;
 async function ensureKBCatalog(){
  if(ctx.v3?.contentSource==='v3-content'||
     ctx.v3?.directKBEnabled!==true||navigator.onLine!==true||
     offline?.getModeAvailable?.()!==true||offline.getMode()!=='Automatic')return;
  if(kbCatalogReady)return;
  if(kbCatalogPending)return kbCatalogPending;
  kbCatalogPending=(async()=>{
   const items=await ctx.v3.directKBClient.list();
   if(!validD6Catalog('kb',{items,requiredIds:frozenKBIds}))
    throw Error('Migrated KB IDs are missing from the D1 library.');
   const data={...ctx.data,kb:{...ctx.data.kb,entities:items}};
   const maps=validateRecords(data);
   ctx.data=data;ctx.maps=maps;routes=markdownRouteMap(data);kbCatalogReady=true;
  })().finally(()=>{kbCatalogPending=null;});
  return kbCatalogPending;
 }
 const kbPage=page=>['kb-root','kb-list','kb-detail','kb-edit'].includes(page);
 const originalCatchIds=ctx.v3?.contentSource==='d1'?null:
  new Set(ctx.data.catches.catches.map(x=>x.id));
 let catchCatalogReady=ctx.v3?.contentSource==='d1',catchCatalogPending=null;
 async function ensureCatchCatalog(){
  if(ctx.v3?.contentSource==='v3-content'||
     ctx.v3?.directCatchEnabled!==true||navigator.onLine!==true||
     offline?.getModeAvailable?.()!==true||offline.getMode()!=='Automatic')return;
  if(catchCatalogReady)return;
  if(catchCatalogPending)return catchCatalogPending;
  catchCatalogPending=(async()=>{
   const items=await ctx.v3.directCatchClient.list();
   const ids=new Set(items.map(x=>x.id));
   if(!validD6Catalog('catches',{items})||
      originalCatchIds&&
       (originalCatchIds.size!==12||
        ![...originalCatchIds].every(id=>ids.has(id))))
    throw Error('The D1 Catch catalog failed completeness checks.');
   const data={...ctx.data,catches:{...ctx.data.catches,catches:items}};
   ctx.maps=validateRecords(data);ctx.data=data;routes=markdownRouteMap(data);catchCatalogReady=true;
  })().finally(()=>{catchCatalogPending=null;});
  return catchCatalogPending;
 }
 const catchPage=page=>['catch-list','catch-detail','catch-edit','catch-add'].includes(page);
 const ownerEditorGate=ownerEditorPreview&&ctx.v3?.directGearEnabled!==true&&ctx.v3?.directKBEnabled!==true&&ctx.v3?.directCatchEnabled!==true?
  createD6OwnerEditorPreviewGate({
  root:ctx.root,releaseRevision:ctx.release.sourceRevision,
  ownerReadiness:ctx.v3.ownerReadiness,canonicalSource:ctx.v3.canonicalSource,
  enabled:()=>true,online:()=>navigator.onLine===true,
  readingMode:()=>offline?.getModeAvailable?.()===true?offline.getMode():'Checking',
 }):null;
 const ownerEditingAvailable=()=>ownerEditorPreview&&
  approvedController?.current()?.authorized===true&&
  effectiveConnectionOnline({online:navigator.onLine,
   readingMode:offline?.getModeAvailable?.()===true?offline.getMode():'Checking'});
 const showEditingLinks=()=>!readerOnly||ownerEditingAvailable();
 let ownerDeviceDrafts=null;
 async function verifiedPreviewContext(){
  if(!ownerEditorPreview)throw Error('Owner editor preview is unavailable.');
  const direct=ctx.v3?.directGearEnabled===true||ctx.v3?.directKBEnabled===true||ctx.v3?.directCatchEnabled===true;
  if(!direct&&!ownerEditorGate)throw Error('Owner editor preview is unavailable.');
  let source,data,maps;
  if(direct){
   // A Gear edit needs owner sign-in + one D1 row read. It must not
   // depend on a GitHub canonical-content request on every form open.
   const connected=effectiveConnectionOnline({
    online:navigator.onLine,
    readingMode:offline?.getModeAvailable?.()===true?offline.getMode():'Checking',
   });
   if(!connected)throw Error('Work Offline: editing is read-only.');
   const owner=await ctx.v3.ownerReadiness.check({readingMode:'Automatic'});
   if(owner?.state!=='Owner')throw Error('Please sign in to edit.');
   source={sourceOnly:true,canPublish:false,files:exists};
   data=ctx.data;maps=ctx.maps;
  }else{
   const result=await ownerEditorGate.open();
   source=result.source;data=source.data;maps=validateRecords(data);
  }
  if(!ownerDeviceDrafts)ownerDeviceDrafts=createD6OwnerDeviceDraftStore({
   enabled:true,root:ctx.root,privateGearPilot:direct,
  });
  // Source-only opt-in: current release identity does not authorize this.
  // Reuse existing owner session + Automatic reading-mode gates, not another
  // media service or a synthetic staging-only upload capability.
  const privateMedia=direct&&
   ctx.v3?.ownerMediaUploadCandidate===true&&
   ctx.mediaLiveReader===true&&ownerEditingAvailable();
  const ownerMediaCoordinator=privateMedia?
   createD6OwnerMediaUploadCoordinator({
    root:ctx.root,request:(url,options)=>fetch(url,options),
    enabled:()=>ownerEditingAvailable(),
    readingMode:()=>offline?.getModeAvailable?.()===true?
     offline.getMode():'Checking',
   }):null;
  const mediaCapabilities=selectD6OwnerMediaCapabilities({
   approved:privateMedia,coordinator:ownerMediaCoordinator,
  });
  return {...ctx,data,maps,
   v3:{...ctx.v3,source,ownerAuthoringPreview:true,
    drafts:ownerDeviceDrafts,
    directGearCanSave:()=>ownerEditingAvailable(),
    onDirectGearSaved:()=>{gearCatalogReady=false;},
     directKBCanSave:()=>ownerEditingAvailable(),
     onDirectKBSaved:()=>{kbCatalogReady=false;},
     directCatchCanSave:()=>ownerEditingAvailable(),
     onDirectCatchSaved:()=>{catchCatalogReady=false;},
    mediaCapabilities,
    ownerMediaCoordinator:mediaCapabilities===DIRECT_D1_MEDIA_CAPABILITIES?
     null:ownerMediaCoordinator,
   }};
 }
 const offlineEditorWarning='The unsaved editor stays open, but publishing is disabled in Work Offline.';
 function notify(message,kind='info'){
  // A dirty editor must show the Work Offline warning at its Save/Cancel
  // actions, not in the page-level alert beneath the entire editor.
  const actionNotice=message===offlineEditorWarning&&dirty()?
   editor?.element?.querySelector('.editor-action-feedback'):null;
  if(actionNotice){
   alertHost.replaceChildren();
   actionNotice.classList.add('editor-offline-action-feedback');
   status(actionNotice,message,kind);
   return;
  }
  status(alertHost,message,kind);
 }
 function dirty(){return Boolean(editor?.isDirty());}
 function canLeave(){return !dirty()||confirm(ctx.release.standaloneV3===true?
  'These changes have not been published. Leaving closes this edit. Any successfully saved device draft remains available for recovery. Leave this editor?':
  'Your changes have not been saved. Discard this edit and leave?');}
 function leaveWithSavedDraft(hash,{needsReselect=false}={}){
  const unavailable=offline?.getMode?.()!=='Automatic'||
   approvedController?.current()?.authorized!==true;
  if(!confirm(v3DeviceDraftLeaveMessage({unavailable,needsReselect})))return;
  // This path is used only after the editor confirms its latest device draft
  // was durably saved. Bypass the generic dirty-edit warning exactly once.
  disposeEditor();approvedNavigation=hash;location.hash=hash;
 }
 function disposeEditor(){editor?.dispose?.();editor=null;}
 function navigate(hash){if(hash===currentHash){if(!dirty())render();return;}if(!canLeave())return;disposeEditor();approvedNavigation=hash;location.hash=hash;}
 function anchor(label,href,cls=''){const a=link(label,href,cls);if(href.startsWith('#/'))a.addEventListener('click',event=>{event.preventDefault();navigate(href);});return a;}
 function copyLink(domain,id){const uri=domain+'://'+id;const full=new URL(routeFor(domain,ctx.maps[domain].get(id)),ctx.root).href;const box=el('div',{class:'copy-dialog'},text('p','Internal link'),el('code',{},uri),text('p','Shareable browser URL'),el('code',{},full),toolbar(button('Copy internal link',()=>copy(uri)),button('Copy browser URL',()=>copy(full))));const dialog=el('dialog',{class:'small-dialog','aria-label':'Create Link'},box,button('Close',()=>dialog.close()));dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();}
 async function copy(value){try{await navigator.clipboard.writeText(value);notify('Copied to clipboard.','success');}catch{const area=el('textarea',{readonly:true,value});alertHost.replaceChildren(text('p','Select and copy this text:'),area);area.focus();area.select();}}
 function frame(title,parent,actions=[],subtitle=''){const header=el('div',{class:'page-header'},el('div',{class:'page-heading'},text('h1',title),subtitle?text('p',subtitle,'page-subtitle'):null),el('div',{class:'page-actions'},...actions,parent?button('Back',()=>navigate(parent)):null));return el('div',{class:'page'},header);}
 function card(title,description,href,icon='',image=null){return el('a',{href,class:'nav-card',onclick:event=>{event.preventDefault();navigate(href);}},image||(icon?el('span',{class:'card-icon','aria-hidden':'true'},icon):el('span',{class:'card-thumbnail card-spacer','aria-hidden':'true'})),el('div',{},text('h2',title),description?text('p',description,'muted'):null));}
 function artCard(title,description,href,icon,art){const item=card(title,description,href,icon);item.dataset.art=art;return item;}
 function recordCard(domain,record){const href=routeFor(domain,record),pictureSrc=record.picture?.src||(domain==='catches'?ctx.maps.kb.get(record.speciesId)?.picture?.src:null),image=pictureSrc?ctx.thumbnail(pictureSrc):null;const item=card(domain==='catches'?(ctx.maps.kb.get(record.speciesId)?.name||record.speciesName||'Catch'):recordTitle(ctx,domain,record),domain==='gear'?record.type:domain==='kb'?record.description||'':record.size||'',href,'',image?el('img',{src:image,alt:'',loading:'lazy',decoding:'async',class:'card-thumbnail',onerror:event=>{event.target.classList.add('card-spacer');}}):null);if(domain==='catches')item.querySelector('h2').after(el('time',{class:'catch-date muted',datetime:record.date},record.date));return item;}
 function renderHome(){const page=frame('Fishing Companion',null);page.append(text('p','Fishing reference and catch log','lead'),el('div',{class:'nav-grid home-grid'},artCard('My Gear',ROOT_SUBTITLES.gear,rootRoute('gear'),'🎒','home-gear'),artCard('Knowledge Base',ROOT_SUBTITLES.kb,rootRoute('kb'),'📚','home-kb'),artCard('Catch Log','Recorded catches',rootRoute('catches'),'🐟','home-catches')));return page;}
 function listControls(domain,records,{search=false,filter=false,sort='name',title='',pinnedId=''}={}){
  const controls=el('div',{class:'list-controls'}),results=el('div',{class:'record-grid'}),count=text('p','','result-count');let query='',type='';
  if(search){const searchInput=input('',{type:'search',placeholder:'Search '+title});searchInput.addEventListener('input',()=>{query=searchInput.value.toLocaleLowerCase();draw();});searchInput.setAttribute('aria-label','Search');controls.append(searchInput);}
  const types=[...new Set(records.map(r=>r.type))].sort();
  if(filter&&records.length>9&&types.length>1){const filterSelect=select([['','All Types'],...types.map(x=>[x,x])],'',()=>{type=filterSelect.value;draw();});filterSelect.setAttribute('aria-label','Type');controls.append(filterSelect);}
  function draw(){let items=records.filter(r=>(!type||r.type===type)&&(!query||[r.name,r.type,r.description,r.manufacturer,r.model].filter(Boolean).join(' ').toLocaleLowerCase().includes(query)));items=sort==='gear'?sortGear(items):sortNames(items);if(pinnedId){const index=items.findIndex(r=>r.id===pinnedId);if(index>0)items.unshift(...items.splice(index,1));}count.textContent=items.length===records.length?'':`${items.length} matching ${items.length===1?'item':'items'}`;results.replaceChildren(...(items.length?items.map(r=>recordCard(domain,r)):[empty('No matching entries.')]));}
  draw();return {controls,element:el('div',{},count,results)};
 }
 function renderRoot(domain){const gear=domain==='gear',all=ctx.data[domain][DOMAIN[domain].array],rows=gear?gearCategoryChoices(all):KB_TYPES;const page=frame(gear?'My Gear':'Knowledge Base','#/',[],ROOT_SUBTITLES[domain]);
  const searchInput=input('',{type:'search',placeholder:'Search '+(gear?'My Gear':'Knowledge Base')});const searchResults=el('div',{class:'record-grid',hidden:true});const categories=el('div',{class:'nav-grid'},...rows.map(([key,label])=>{const meta=CATEGORY_PRESENTATION[domain][key]||{icon:'📦'};const item=artCard(label,meta.description||'',categoryRoute(domain,key),meta.icon,domain+'-'+key);if(meta.svg)item.querySelector('.card-icon').innerHTML=meta.svg;return item;}));
  searchInput.addEventListener('input',()=>{const q=searchInput.value.trim().toLocaleLowerCase();searchResults.hidden=!q;categories.hidden=Boolean(q);if(!q){searchResults.replaceChildren();return;}const matches=all.filter(r=>[r.name,r.type,r.description,r.manufacturer,r.model].filter(Boolean).join(' ').toLocaleLowerCase().includes(q));searchResults.replaceChildren(...(matches.length?sortNames(matches).map(r=>recordCard(domain,r)):[empty('No matching entries.')]));});
  searchInput.setAttribute('aria-label','Search '+(gear?'My Gear':'Knowledge Base'));page.querySelector('.page-actions').prepend(searchInput);page.append(categories,searchResults,...(showEditingLinks()?[anchor(gear?'Add Gear':'Add Entry',addRoute(domain,gear?'lures':KB_TECHNIQUES),'page-edit-link')]:[]));return page;
 }
 function renderList(domain,key){const gear=domain==='gear',rows=gear?gearCategoryChoices(ctx.data.gear.items):KB_TYPES;const definition=rows.find(x=>x[0]===key);if(!definition)return missing('Unknown category',rootRoute(domain));
  const records=ctx.data[domain][DOMAIN[domain].array].filter(r=>(gear?r.category:r.type)===key);
  const page=frame(definition[1],rootRoute(domain));
  if(!gear&&key===KB_GUIDES)page.append(text('p','Equipment, rig, and presentation reference','muted'));
  if(!gear&&key===KB_TECHNIQUES)page.append(text('p','Strategy, conditions, and species reference','muted'));
  const list=listControls(domain,records,{title:definition[1],search:gear?key==='lures':key===KB_GUIDES,filter:gear,sort:gear?'gear':'name',pinnedId:gear?'':KB_PINNED_FIRST[key]||''});page.querySelector('.page-actions').prepend(...list.controls.children);page.append(list.element,...(showEditingLinks()?[anchor(gear?'Add Gear':'Add Entry',addRoute(domain,key),'page-edit-link')]:[]));return page;
 }
 function missing(message,parent='#/'){const page=frame('Not found',parent);page.append(empty(message),anchor('Return to the parent page',parent));return page;}
 function loadError(message){const page=frame('Unable to load page','#/');page.append(empty(message),anchor('Return to the parent page','#/'));return page;}
 function appendPicture(page,record,domain){
  const pic=record.picture;if(!pic)return;
  const resolve=ctx.image||ctx.asset,src=resolve(pic.src),caption=pic.caption||'';
  const frames=record.pictureSequence?.length?record.pictureSequence.map(resolve):null;
  if(!src||(frames&&frames.some(x=>!x))){
   page.append(text('p','Picture is not available in the verified content library.','hint'));
   return;
  }
  const activate=frames?()=>openSequenceViewer(frames,record.name,caption):
   ()=>openViewer(src,record.name,caption);
  const display=itemPictureDisplaySource(ctx,pic.src,src);
  page.append(picture(display,pic.caption||record.name,caption,activate,
   display!==src?'Picture unavailable — open Picture Viewer':'Picture unavailable'));
 }
 async function markdownContent(owner,textValue){
  const parsed=parseMarkdown(textValue,{owner,maps:ctx.maps,assetBase:ctx.base,
   exists,pathRoutes:routes,allowMissingImages:readerOnly,viewerImages:readerOnly,
   resolveImage:ctx.mediaLiveReader===true?ctx.image:null});
  const article=el('article',{class:'markdown-body'});
  article.innerHTML=sanitizeHtml(parsed.html,window);
  if(readerOnly)bindMarkdownPictureViewer(article,{
   references:parsed.references,resolveAsset:ctx.image||ctx.asset,
    resolveThumbnail:ctx.notesThumbnail,
    resolveAllImages:ctx.mediaLiveReader===true,openViewer});
  article.addEventListener('click',event=>{const a=event.target.closest('a[href^="#/"]');if(a){event.preventDefault();navigate(a.getAttribute('href'));}});
  return article;
 }
 async function appendMarkdown(page,pathValue,heading){
  if(!pathValue)return;
  let content;
  if(ctx.offlineMarkdown instanceof Map){
   if(!ctx.offlineMarkdown.has(pathValue))
    throw Error('Verified offline Notes unavailable: '+pathValue);
   content=ctx.offlineMarkdown.get(pathValue);
  }else{
   // Never request retired release-file Notes in standalone V3.
   if(ctx.release.standaloneV3===true)
    throw Error('Verified V3 Notes are unavailable. Retry loading the current library.');
   const response=await fetch(ctx.asset(pathValue));
   if(!response.ok)throw new Error(`Cannot load ${pathValue}: HTTP ${response.status}`);
   content=await response.text();
  }
  page.append(section(heading,await markdownContent(pathValue,content)));
 }
 function historySection(domain,record){const catches=catchHistory(ctx.data,domain,record.id);if(!catches.length)return null;return section('Catch History',el('div',{class:'record-grid'},...catches.map(c=>recordCard('catches',c))));}
 async function renderDetail(domain,id){
  let record=ctx.maps[domain].get(id),directNotes=null;
  if(!record)return missing('This item does not exist or its ID has been retired.',rootRoute(domain));
  if((domain==='gear'&&ctx.v3?.directGearEnabled===true&&gearCatalogReady||
      domain==='kb'&&ctx.v3?.directKBEnabled===true&&kbCatalogReady||
      domain==='catches'&&ctx.v3?.directCatchEnabled===true&&catchCatalogReady)&&
     canReadD6DirectNotes({
      online:navigator.onLine,modeAvailable:offline?.getModeAvailable?.(),
      mode:offline?.getMode?.(),contentSource:ctx.v3?.contentSource,
      contentReadingMode:ctx.v3?.contentReadingMode,
     })){
   if(domain==='gear'){
    const current=await ctx.v3.directGearClient.read(id);
    record=current.record;directNotes=current.notes;
   }else if(domain==='kb'){
    const current=await ctx.v3.directKBClient.read(id);
    record=current.record;directNotes=current.markdown;
   }else{
    const current=await ctx.v3.directCatchClient.read(id);
    record=current.record;directNotes=current.notes;
   }
  }
  const parent=domain==='catches'?'#/catches':categoryRoute(domain,domain==='gear'?record.category:record.type),page=frame(recordTitle(ctx,domain,record),parent,[],domain==='gear'?categoryLabel(domain,record.category)+' – '+record.type:domain==='kb'?record.description||'':'');
  if(domain==='catches'){
   const species=ctx.maps.kb.get(record.speciesId),location=ctx.maps.kb.get(record.locationId),lure=ctx.maps.gear.get(record.lureOrBaitId);
   if(species?.picture)appendPicture(page,{...species,name:species.name},'kb');
   page.append(table([['Date',record.date],...(record.time?[['Time',record.time]]:[]),...(record.size?[['Size',record.size]]:[]),...(species||record.speciesName?[['Species',species?anchor(species.name,routeFor('kb',species)):record.speciesName]]:[]),...(location||record.locationName?[['Location',location?anchor(location.name,routeFor('kb',location)):record.locationName]]:[]),...(lure||record.lureOrBaitName?[['Lure or bait',lure?anchor(lure.name,routeFor('gear',lure)):record.lureOrBaitName]]:[])]));
   if(directNotes!==null){
    if(record.notes)page.append(section('Notes',
     await markdownContent(record.notes,directNotes)));
   }else await appendMarkdown(page,record.notes,'Notes');
   if(ownerEditingAvailable())page.append(anchor('Edit item',editRoute('catches',record),'page-edit-link'));
   return page;
  }
  appendPicture(page,record,domain);
  if(domain==='gear'){
   const details=[...(record.manufacturer?[['Manufacturer',record.manufacturer]]:[]),...(record.model?[['Model',record.model]]:[]),...(record.specifications||[]).map(s=>[s.label||'Specification',s.value])];
   if(details.length)page.append(section('Specifications',table(details)));
   if(record.links?.length)page.append(section('Links',el('div',{class:'links-list'},...record.links.map(l=>el('a',{href:l.url,target:'_blank',rel:'noopener noreferrer'},l.label,' ↗')))));
   if(directNotes!==null){
    if(record.notes)page.append(section('Notes',
     await markdownContent(record.notes,directNotes)));
   }else await appendMarkdown(page,record.notes,'Notes');
  }else{
   if(directNotes!==null)page.append(section('Notes',
    await markdownContent(record.content,directNotes)));
   else await appendMarkdown(page,record.content,'Notes');
  }
  const history=historySection(domain,record);if(history)page.append(history);if(showEditingLinks())page.append(anchor('Edit item',editRoute(domain,record),'page-edit-link'));return page;
 }
 function renderCatches(){const page=frame('Recorded catches','#/');
  if(ownerEditingAvailable())page.append(el('div',{class:'catch-add-row'},anchor('Add Catch',addRoute('catches'),'page-edit-link')));
  page.append(el('div',{class:'record-grid'},...sortCatches(ctx.data.catches.catches).map(c=>recordCard('catches',c))));return page;}
 async function renderEditor(domain,id,category,type){
  if(readerOnly&&!ownerEditorPreview)return missing('V3 reader preview is read-only. Sign-in and publishing are disabled.');
  const approvedCtx=ownerEditorPreview?await verifiedPreviewContext():ctx;
  const record=id?approvedCtx.maps[domain].get(id):null;if(id&&!record)return missing('This item does not exist or its ID has been retired.',rootRoute(domain));const fallback=categoryRoute(domain,domain==='gear'?(record?.category||category):(record?.type||type));const origin=previousHash===rootRoute(domain)||previousHash===fallback?previousHash:fallback;const parent=record?routeFor(domain,record):fallback;const exitTarget=record?parent:origin;
  const page=frame(record?'Edit '+record.name:domain==='gear'?'Add Gear':'Add Entry',parent,record?[button('Create Link',()=>copyLink(domain,record.id))]:[]);
  const create=ownerEditorPreview?createD6ApprovedEditorPreview:createEditor;
  const created=await create(approvedCtx,{domain,baseRecord:record,category,type,onBack:({deviceDraftSaved=false,needsReselect=false}={})=>
   deviceDraftSaved?leaveWithSavedDraft(parent,{needsReselect}):navigate(parent),
   onExit:({savedId,savedRecord}={})=>{disposeEditor();if(savedId){history.replaceState(null,'',routeFor(domain,savedRecord??savedId));return;}navigate(exitTarget);},onDirty:()=>{}});
  editor=created;page.append(created.element);return page;
 }
 async function renderCatchPreview(id=null){
  if(!ownerEditorPreview)return missing('Catch editing is unavailable in this read-only release.','#/catches');
  const approvedCtx=await verifiedPreviewContext();
  const record=id?approvedCtx.maps.catches.get(id):null;
  if(id&&!record)return missing('This Catch does not exist.','#/catches');
  const parent=record?routeFor('catches',record):'#/catches';
  const page=frame(record?'Edit Catch':'Add Catch',parent);
  const created=await createD6ApprovedCatchPreview(approvedCtx,{
   baseRecord:record,
   onBack:({deviceDraftSaved=false,needsReselect=false}={})=>
    deviceDraftSaved?leaveWithSavedDraft(parent,{needsReselect}):navigate(parent),
   onExit:({savedId,savedRecord}={})=>{disposeEditor();if(savedId){history.replaceState(null,'',routeFor('catches',savedRecord??savedId));return;}navigate('#/catches');},
   onDirty:()=>{},
  });
  editor=created;page.append(created.element);return page;
 }
 // Recheck at navigation as well as mode-change time: a dirty editor can
 // defer the mode switch bootstrap until it is exited (even after Undo).
 function reloadForContentMode(){
  if(contentBootReloadPending)return true;
  if(offline?.getModeAvailable?.()!==true||dirty())return false;
  const mode=offline.getMode();
  if(!needsContentModeReload({source:ctx.v3?.contentSource,mode,
   online:navigator.onLine,direct:ctx.v3?.directGearEnabled===true&&
    ctx.v3?.directKBEnabled===true&&ctx.v3?.directCatchEnabled===true}))return false;
  contentBootReloadPending=true;
  location.reload();
  return true;
 }
 async function render(){const ticket=++serial;if(offline&&!(await offline.checkCurrent()))return;if(ticket!==serial||reloadForContentMode())return;disposeEditor();route=parseRoute(currentHash);root.replaceChildren(el('div',{class:'loading'},'Loading…'));
  try{
   if(gearPage(route.page))await ensureGearCatalog();
   if(kbPage(route.page))await ensureKBCatalog();
   if(catchPage(route.page)||
      (ctx.v3?.directCatchEnabled===true&&
       ['gear-detail','kb-detail'].includes(route.page)))
    await ensureCatchCatalog();
  }catch(error){if(ticket===serial){const page=loadError('Unable to load the complete D1 library: '+error.message);page.append(button('Retry',()=>render(),{variant:'primary'}));root.replaceChildren(page);}return;}
  if(ticket!==serial)return;
  try{let page;
   // V3 detail/edit URLs must match the authoritative category, not merely the ID.
   const wrongCategory=(route.id&&route.category!==undefined&&ctx.maps.gear.get(route.id)?.category!==route.category)||(route.id&&route.type!==undefined&&ctx.maps.kb.get(route.id)?.type!==route.type);
   if(wrongCategory)page=missing('This item does not belong to the requested category.');
   else switch(route.page){case 'home':page=renderHome();break;case 'gear-root':page=renderRoot('gear');break;case 'kb-root':page=renderRoot('kb');break;case 'gear-list':page=renderList('gear',route.category);break;case 'kb-list':page=renderList('kb',route.type);break;case 'gear-detail':page=await renderDetail('gear',route.id);break;case 'kb-detail':page=await renderDetail('kb',route.id);break;case 'catch-list':page=renderCatches();break;case 'catch-detail':page=await renderDetail('catches',route.id);break;
    case 'catch-add':page=await renderCatchPreview();break;
    case 'catch-edit':page=await renderCatchPreview(route.id);break;case 'gear-edit':page=await renderEditor('gear',route.id);break;case 'kb-edit':page=await renderEditor('kb',route.id);break;case 'gear-add':page=await renderEditor('gear',null,route.category);break;case 'kb-add':page=await renderEditor('kb',null,null,route.type);break;default:page=missing('The requested page is not available.');}
   if(ticket!==serial){if(editor&&ticket!==serial)disposeEditor();return;}
   if(ctx.release.standaloneV3===true&&['gear-detail','kb-detail','catch-detail'].includes(route.page)){
    await waitForDetailPicture(page);
    if(ticket!==serial)return;
   }
   root.replaceChildren(page);document.title=(page.querySelector('h1')?.textContent||'Fishing Companion')+' · Fishing Companion';
   if(route.section){requestAnimationFrame(()=>{const heading=[...page.querySelectorAll('[id]')].find(e=>e.id===route.section);heading?.scrollIntoView({block:'start'});});}
  }catch(error){if(ticket===serial){const page=loadError('Unable to display this page: '+error.message);page.append(button('Retry',()=>render(),{variant:'primary'}));root.replaceChildren(page);}console.error(error);}
 }
 window.addEventListener('hashchange',()=>{const requested=location.hash||'#/';if(requested===currentHash)return;if(approvedNavigation!==requested&&!canLeave()){history.replaceState(null,'',currentHash);return;}disposeEditor();approvedNavigation=null;previousHash=currentHash;currentHash=requested;alertHost.replaceChildren();render();window.scrollTo(0,0);});
 window.addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue='';}});
 for(const a of document.querySelectorAll('[data-nav]'))a.addEventListener('click',event=>{event.preventDefault();navigate(a.getAttribute('href'));});
 offline=createOffline({
  root:ctx.root,releaseId:ctx.release.id,v3ReadingMode:readerOnly,
  standaloneV3:ctx.release.standaloneV3===true,
  // No current release supplies this opt-in transport. Explicit user action
  // is the only way to invoke it once a separately verified build does.
  prepareContent:readerOnly&&
   typeof ctx.v3?.offlineContentTransportFactory==='function'?
    options=>ctx.v3.offlineContentTransportFactory({
     readingMode:()=>offline?.getMode?.()||'Checking',
    }).prepare(options):null,
  verifyContent:readerOnly&&typeof ctx.v3?.offlineContentReader==='function'?
    ()=>ctx.v3.offlineContentReader():null,
   onMode:(_mode,_available,feedback)=>updateModeControls(feedback),
  onStatus:state=>{
   // Source-only O02 status events do not replace the old FISH091 contract.
   // Only a separately verified future bridge sets contentPreparation.
   const display=v3OfflineLibraryDisplay(state,{
    online:navigator.onLine,currentReleaseId:ctx.release.id,
   });
   offlineHost.replaceChildren(text('span',display.label),
    ...(display.message?[text('span',display.message,'hint')]:[]));
   offlineHost.dataset.state=state.state;
   offlineHost.dataset.releaseId=state.releaseId||'';
   const busy=display.busy;
   if(!readerOnly)document.getElementById('offline-reload').disabled=busy;
   const update=document.getElementById('offline-update');
   if(readerOnly)update.textContent=v3OfflineLibraryActionLabel(state);
   update.disabled=busy||!navigator.onLine||
    (readerOnly&&offline?.getMode?.()==='Work Offline');
  },isDirty:dirty,notify,
 });
 globalThis.__FISHING_SHELL_CLEANUP__?.();
 const connection=document.getElementById('connection-status');
 const connectionDialog=document.getElementById('connection-dialog');
 let automaticModeButton=null,workOfflineButton=null,readingModeStatus=null;
 let ownerSessionStatus=null,ownerProbeSerial=0;
 let approvedController=null,approvedPresenter=null,lastPreviewOwner=false;
 // The first verified reading mode triggers owner-session restoration,
 // whether or not the owner ever opens Connection Status.
 let lastOwnerRestoreMode='Checking',contentBootReloadPending=false;
 // The accepted D5 presenter has its own asynchronous command repaint after
 // sign-out, separate from the D6 adapter's onChange repaint. Keep its
 // historical return-query out of the D6-only production OAuth link after
 // *either* repaint, without changing approved presentation source or labels.
 const normalizeApprovedSignIn=()=>{
  const link=connectionDialog.querySelector('.v3-account-body a[href]');
  if(link&&link.getAttribute('href')!=='/auth/start')
   link.setAttribute('href','/auth/start');
 };
 const paintApproved=()=>{
  approvedPresenter?.paint();
  normalizeApprovedSignIn();
  // Signed-in state changes refresh only reader navigation, never a dirty
  // local editor. Every actual editor route still performs fresh source proof.
  const authorized=ownerEditingAvailable();
  if(ownerEditorPreview&&authorized!==lastPreviewOwner){
   lastPreviewOwner=authorized;
   if(!dirty()&&!['gear-edit','gear-add','kb-edit','kb-add','catch-edit','catch-add'].includes(route.page))
    void render();
  }
 };
 if(readerOnly){
  connectionDialog.classList.add('d6-reader-connection');
  const section=el('section',{class:'d6-reading-mode'},
   text('h2','Mode'));
  automaticModeButton=button('Automatic',()=>void offline.setMode('Automatic'));
  workOfflineButton=button('Work Offline',()=>void offline.setMode('Work Offline'));
  for(const control of [automaticModeButton,workOfflineButton]){
   control.disabled=true;
   control.setAttribute('aria-pressed','false');
  }
  readingModeStatus=text('p','Checking reading controls…','hint');
  section.append(el('div',{class:'toolbar'},automaticModeButton,workOfflineButton),
   readingModeStatus);
  const panel=connectionDialog.querySelector('.offline-panel');
  const account=el('section',{class:'d6-owner-readiness'},
   text('h2','Account'));
  ownerSessionStatus=text('p','Account not checked. Editing and publishing are disabled.','hint');
  ownerSessionStatus.setAttribute('role','status');
  account.append(ownerSessionStatus);
  connectionDialog.insertBefore(account,panel);
  connectionDialog.insertBefore(section,panel);
  document.getElementById('offline-reload').remove();
  document.getElementById('offline-update').textContent=
   v3OfflineLibraryActionLabel(offline.getStatus());
 }
 if(approvedConnection){
  // Exact approved D5 composition, scoped to the source-only D6 build.
  // Stage A, public V2 and unflagged D6 continue to use their old views.
  connectionDialog.querySelector('.d6-owner-readiness')?.remove();
  ownerSessionStatus=null;
  const panel=connectionDialog.querySelector('.offline-panel');
  const offlineStatus=document.getElementById('offline-status');
  const actions=document.getElementById('offline-update').parentElement;
  const network=document.getElementById('connection-network');
  network.className='v3-network-value';
  const networkSection=el('section',{
   class:'v3-connection-section v3-network-section',
  },text('h2','Connection status'),el('div',{class:'v3-network-row'},
   network,el('span',{class:'v3-network-dot','aria-hidden':'true'})));
  const librarySection=el('section',{class:'v3-connection-section'},
   text('h2','Offline Library'),offlineStatus,actions);
  const modeSection=connectionDialog.querySelector('.d6-reading-mode');
  modeSection.className='v3-connection-section offline-mode-select';
  readingModeStatus.hidden=true;
  actions.classList.add('v3-offline-actions');
  panel.replaceChildren(networkSection,modeSection,librarySection);
  panel.classList.add('v3-connection-layout');
  connectionDialog.classList.add('v3-connection-dialog');
  connectionDialog.querySelector('#connection-title')?.remove();
  connectionDialog.removeAttribute('aria-labelledby');
  connectionDialog.setAttribute('aria-label','Fishing Companion settings');
  // Port the owner-approved D5 Help & Diagnostics section without altering
  // its wording, order or privacy allowlist. Keep it collapsed by default,
  // and keep release/source identity out of the daily status sections.
  const details=el('details',{class:'v3-connection-help diagnostics-panel'},
   el('summary',{},'Help & Diagnostics'));
  const helpBody=el('div',{class:'v3-help-body'},
   text('p','Copy technical information to help troubleshoot an issue. No credentials or draft content are included.','hint'));
  const result=el('p',{role:'status','aria-live':'polite',class:'hint'});
  const copyButton=button('Copy diagnostics',async()=>{
   let usage,quota;
   try{
    const estimate=await navigator.storage?.estimate?.();
    usage=estimate?.usage;quota=estimate?.quota;
   }catch{ /* Storage access is optional and never required for browsing. */ }
   const contents=formatV3Diagnostics({
    releaseId:ctx.release.id,
    sourceRevision:ctx.release.sourceRevision,
    mode:offline.getMode(),online:navigator.onLine,
    offline:offline.getStatus(),
    publicationState:approvedController?.current()?.publication,
    userAgent:navigator.userAgent||'',
    storageUsed:usage,storageQuota:quota,
   });
   try{
    await navigator.clipboard.writeText(contents);
    result.textContent='Diagnostics copied. No credentials or draft content included.';
    helpBody.querySelector('textarea')?.remove();
   }catch{
    result.textContent='Clipboard unavailable. Select and copy the diagnostics below.';
    const area=el('textarea',{rows:12,readonly:true,value:contents,
     'aria-label':'Diagnostics ready to copy'});
    helpBody.querySelector('textarea')?.remove();
    helpBody.append(area);area.focus();area.select();
   }
  });
  const version=el('p',{class:'hint'},
   'App release '+ctx.release.id.slice(0,12)+' · Source '+ctx.release.sourceRevision.slice(0,12));
  helpBody.append(copyButton,result,version);
  details.append(helpBody);
  connectionDialog.insertBefore(details,document.getElementById('connection-close'));
  approvedController=createD6OwnerConnectionAdapter({
   root:ctx.root,ownerReadiness:ctx.v3?.ownerReadiness,
   wp2Staging:ctx.v3?.wp2Staging===true,
   request:(url,options)=>fetch(url,options),
   enabled:()=>true,online:()=>navigator.onLine===true,
   readingMode:()=>offline.getModeAvailable()===true?
    offline.getMode():'Checking',
   onChange:()=>paintApproved(),
  });
  approvedPresenter=mountV3ConnectionExperience({
   dialog:connectionDialog,controller:approvedController,
   documentObject:document,
  });
  // Legacy GitHub Publishing Status is not a D1/R2 Save tracker.
  // Preserve the accepted D5 presenter bytes; omit its obsolete panel only
  // from standalone V3, where Save reports progress on the editor itself.
  if(ctx.release.standaloneV3===true)
   connectionDialog.querySelector('.v3-publishing')?.remove();
  const accountBody=connectionDialog.querySelector('.v3-account-body');
  // Observe only the signed-in/signed-out account subtree: the approved D5
  // command button internally repaints it after its Promise resolves.
  // attributeFilter and equality guard avoid observer feedback loops.
  if(!accountBody)throw Error('D6 owner Account view unavailable');
  const signInLinkObserver=new MutationObserver(normalizeApprovedSignIn);
  signInLinkObserver.observe(accountBody,{
   childList:true,subtree:true,attributes:true,attributeFilter:['href'],
  });
  paintApproved();
 }
 function updateConnection(){
  const mode=readerOnly?
   (offline.getModeAvailable()===true?offline.getMode():'Checking'):null;
  const confirmed=effectiveConnectionOnline({online:navigator.onLine,
   readingMode:mode});
  if(readerOnly&&!confirmed&&ownerSessionStatus){
   // Retire any response that started before an offline/mode transition.
   ++ownerProbeSerial;
   ownerSessionStatus.textContent='Owner session unavailable while offline. Editing and publishing are disabled.';
  }
  connection.dataset.online=String(confirmed);
  if(approvedConnection)connectionDialog.dataset.networkOnline=String(confirmed);
  if(readerOnly){
   // Do not report Online until the service worker verifies Automatic mode.
   connection.title='Connection status: '+(confirmed?'Online':'Offline');
   connection.setAttribute('aria-label',connection.title);
  }
  document.getElementById('connection-network').textContent=
   confirmed?'Online':'Offline';
  const current=offline.getStatus();
  document.getElementById('offline-update').disabled=
   current?.state==='Downloading'||current?.updating===true||
   !navigator.onLine||(readerOnly&&mode!=='Automatic');
 }
 async function refreshOwnerReadiness(){
  if(!readerOnly||!ownerSessionStatus)return;
  const ticket=++ownerProbeSerial;
  const available=offline?.getModeAvailable?.()===true;
  const mode=available?offline.getMode():'Checking';
  if(!effectiveConnectionOnline({online:navigator.onLine,
    readingMode:mode})){
   ownerSessionStatus.textContent='Owner session unavailable while offline. Editing and publishing are disabled.';
   return;
  }
  ownerSessionStatus.textContent='Checking owner session…';
  const result=typeof ctx.v3?.ownerReadiness?.check==='function'?
   await ctx.v3.ownerReadiness.check({readingMode:mode}):
   {state:'Unavailable',canPublish:false};
  const stillOnline=()=>ticket===ownerProbeSerial&&
   effectiveConnectionOnline({online:navigator.onLine,
    readingMode:offline?.getModeAvailable?.()===true?
     offline.getMode():'Checking'});
  if(!stillOnline())return;
  if(result?.state==='Owner'){
   ownerSessionStatus.textContent='Owner session verified · Checking canonical GitHub source…';
   let source;
   try{
    // A verified owner session is still not enough to enable editing.
    source=await ctx.v3?.canonicalSource?.load?.({
     readingMode:offline.getMode(),ownerVerified:true,
    });
   }catch{
    if(stillOnline())ownerSessionStatus.textContent=
     'Owner session verified · Canonical GitHub source unavailable. Editing and publishing are disabled.';
    return;
   }
   if(!stillOnline())return;
   ownerSessionStatus.textContent=source?.sourceOnly===true&&
    source?.canPublish===false?
    'Owner session verified · GitHub main source response validated. Editing and publishing are disabled.':
    'Owner session verified · Canonical GitHub source unavailable. Editing and publishing are disabled.';
   return;
  }
  const descriptions={
   Owner:'Owner session verified',
   'Signed out':'Not signed in',
   'Not authorized':'Account is not authorized',
   Offline:'Offline',
   Unavailable:'Owner session unavailable',
  };
  ownerSessionStatus.textContent=(descriptions[result?.state]||
   'Owner session unavailable')+
   ' · Editing and publishing are not enabled in this preview.';
 }
 function updateModeControls(feedback={}){
  if(!readerOnly||!readingModeStatus)return;
  const available=offline.getModeAvailable()===true;
  const mode=offline.getMode();
  // Retire only our temporary Work Offline warning when returning to
  // Automatic; never clear unrelated Save results or draft notices.
  if(mode==='Automatic'){
   const actionNotice=editor?.element?.querySelector('.editor-offline-action-feedback');
   if(actionNotice){
    actionNotice.classList.remove('editor-offline-action-feedback');
    actionNotice.replaceChildren();
   }
  }
  readingModeStatus.textContent=feedback.message||
   (available?'Reading mode: '+mode:'Reading controls unavailable.');
  if(approvedConnection)readingModeStatus.hidden=available&&!feedback.message;
  for(const [control,value] of [
   [automaticModeButton,'Automatic'],[workOfflineButton,'Work Offline']]){
   control.disabled=!available||feedback.busy===true;
   control.setAttribute('aria-pressed',String(available&&mode===value));
  }
  updateConnection();
  if(reloadForContentMode())return;
  if(available&&mode==='Automatic'&&!dirty()&&
     (ctx.v3?.directGearEnabled===true&&gearPage(route.page)&&!gearCatalogReady||
      ctx.v3?.directKBEnabled===true&&kbPage(route.page)&&!kbCatalogReady))
   void render();
  const ownerMode=available?mode:'Checking';
  if(approvedConnection&&ownerMode!==lastOwnerRestoreMode){
   lastOwnerRestoreMode=ownerMode;
   // The adapter checks the authenticated same-origin session; offline
   // and Checking states fail closed, and stale replies are fenced.
   void approvedController?.restore();
  }
 }
 connection.addEventListener('click',()=>{
  connectionDialog.showModal();
  if(approvedConnection)approvedPresenter?.onDialogOpen();
  if(readerOnly)void offline.refreshMode().then(
   ()=>approvedConnection?approvedController.restore():refreshOwnerReadiness(),
   ()=>approvedConnection?approvedController.restore():refreshOwnerReadiness());
 });
 document.getElementById('connection-close')
  .addEventListener('click',()=>connectionDialog.close());
 const connectionNetworkChanged=()=>{
  updateConnection();
  // Invalidate or restore owner state on connectivity changes even when
  // the Connection Status dialog is closed.
  if(approvedConnection)void approvedController?.restore();
 };
 window.addEventListener('online',connectionNetworkChanged);
 window.addEventListener('offline',connectionNetworkChanged);
 updateConnection();
 document.getElementById('offline-update')
  .addEventListener('click',()=>offline.update());
 if(!readerOnly)document.getElementById('offline-reload')
  .addEventListener('click',()=>offline.reload());
 const releaseDetails=document.getElementById('release-details');if(releaseDetails)releaseDetails.textContent=`Release ${ctx.release.id.slice(0,12)} · Source ${ctx.release.sourceRevision.slice(0,12)}${ctx.release.pendingMedia?' · Pending media preview':''}`;
 if(ctx.release.pendingMedia)notify('Preview only: some approved image replacements remain unresolved. This is not a production-cutover candidate.','warning');
 // A deep-linked owner editor after reload must not be attempted while
 // the service worker reading mode is still Checking. The strict owner gate
 // correctly denies an unverified mode, but the old boot order left that
 // transient denial on screen instead of restoring an existing local draft.
 // Keep the gate unchanged: initialize offline controls first only for an
 // initial editor route. Failures still deny entry and never enable writes.
 const initialEditorRoute=ownerEditorPreview&&
  ['gear-edit','gear-add','kb-edit','kb-add','catch-edit','catch-add']
   .includes(route.page);
 // Reconnecting in Automatic re-bootstraps the entire D1 graph.
  // Never mix D1 records into an older V3 offline snapshot.
  if(ctx.v3?.contentSource==='v3-content')
   window.addEventListener('online',()=>{
    if(offline?.getMode?.()==='Automatic'&&!dirty())
     location.reload();
   });
  if(initialEditorRoute){
  root.replaceChildren(el('div',{class:'loading'},'Loading…'));
  void offline.start().then(()=>render());
 }else{
  render();
  void offline.start();
 }
 return {navigate,isDirty:dirty,render};
}
