function rgba(data){if(!(data instanceof Uint8ClampedArray)||data.length%4!==0)throw new TypeError('Expected RGBA Uint8ClampedArray');return data}
export const pixelFilters=Object.freeze({
 grayscale:(r,g,b,a)=>{const v=.2126*r+.7152*g+.0722*b;return [v,v,v,a]},
 invert:(r,g,b,a)=>[255-r,255-g,255-b,a],
 brightness:(r,g,b,a,amount=0)=>[r+255*amount,g+255*amount,b+255*amount,a],
 contrast:(r,g,b,a,amount=1)=>[(r-128)*amount+128,(g-128)*amount+128,(b-128)*amount+128,a],
 threshold:(r,g,b,a,amount=128)=>{const v=(r+g+b)/3>=amount?255:0;return [v,v,v,a]},
 sepia:(r,g,b,a)=>[.393*r+.769*g+.189*b,.349*r+.686*g+.168*b,.272*r+.534*g+.131*b,a],
 posterize:(r,g,b,a,levels=4)=>{if(!Number.isInteger(levels)||levels<2||levels>256)throw new RangeError('Invalid levels');const q=v=>Math.round(v*(levels-1)/255)*255/(levels-1);return [q(r),q(g),q(b),a]}
});
export function applyFilters(input,filters){const out=new Uint8ClampedArray(rgba(input));for(const spec of filters){const fn=typeof spec==='function'?spec:Object.hasOwn(pixelFilters,spec.name)?pixelFilters[spec.name]:null;if(typeof fn!=='function')throw new Error('Unknown filter');if(spec.amount!==undefined&&!Number.isFinite(spec.amount))throw new TypeError('Invalid filter amount');for(let i=0;i<out.length;i+=4){const v=fn(out[i],out[i+1],out[i+2],out[i+3],spec.amount);if(!Array.isArray(v)||v.length!==4||!v.every(Number.isFinite))throw new Error('Invalid filter result');out.set(v,i)}}return out}
export class PixelCache {
 constructor(maxBytes=16*1024*1024){if(!Number.isSafeInteger(maxBytes)||maxBytes<0)throw new RangeError('Invalid budget');this.maxBytes=maxBytes;this.bytes=0;this.entries=new Map()}
 get(node,key,producer){const previous=this.entries.get(node);if(previous&&previous.revision===node.revision&&previous.key===key){this.entries.delete(node);this.entries.set(node,previous);return new Uint8ClampedArray(previous.data)}this.delete(node);const data=new Uint8ClampedArray(rgba(producer()));if(data.byteLength<=this.maxBytes){while(this.bytes+data.byteLength>this.maxBytes)this.delete(this.entries.keys().next().value);this.entries.set(node,{revision:node.revision,key,data});this.bytes+=data.byteLength}return new Uint8ClampedArray(data)}
 delete(node){const v=this.entries.get(node);if(v){this.bytes-=v.data.byteLength;this.entries.delete(node)}}
 clear(){this.entries.clear();this.bytes=0}
}
