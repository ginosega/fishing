// Shared item-page display policy; fixed derivative profiles retain independent cache identities.
export const ITEM_PICTURE_THRESHOLD_BYTES=500*1024;
export const ITEM_PICTURE_PROFILE=Object.freeze({
 width:1200,height:920,quality:85,id:'item1200x920-q85-v2',
});
export const NOTES_PICTURE_PROFILE=Object.freeze({
 width:1024,height:540,quality:85,id:'notes1024x540-q85-v1',
});
export const needsItemPictureThumbnail=bytes=>
 Number.isSafeInteger(bytes)&&bytes>ITEM_PICTURE_THRESHOLD_BYTES;

export function itemPictureSelectionNotice(info){
 if(!needsItemPictureThumbnail(info?.bytes))return '';
 return 'This picture exceeds the 500 KiB thumbnail threshold. A thumbnail will be displayed on the item page. The original will be preserved for the Picture Viewer.';
}

// A display URL is not an original viewer URL. Offline and legacy readers
// intentionally use their existing original resolver.
export function itemPictureDisplaySource(ctx,path,original){
 return typeof ctx.itemPicture==='function'?ctx.itemPicture(path):original;
}
