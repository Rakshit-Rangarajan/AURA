import {inverse,point,matrix,bounds} from './geometry.js';
import {hitTest} from './events.js';
function parentPoint(node,p){return point(node.parent?inverse(node.parent.worldMatrix()):matrix(),p.x,p.y)}
function finitePoint(p){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))throw new TypeError('Invalid point');return p}
export class DragController {
 constructor(stage,{threshold=3,dropTarget=()=>null}={}){if(!Number.isFinite(threshold)||threshold<0)throw new RangeError('threshold');this.stage=stage;this.threshold=threshold;this.dropTarget=dropTarget;this.active=null}
 down(id,p){finitePoint(p);if(this.active)return false;let node=hitTest(this.stage,p.x,p.y);while(node&&!node.get('draggable'))node=node.parent;if(!node)return false;let local;try{local=parentPoint(node,p)}catch{return false}this.active={id,node,start:{...p},local,x:node.get('x')??0,y:node.get('y')??0,dragging:false,parent:node.parent};return true}
 move(id,p){finitePoint(p);const a=this.active;if(!a||a.id!==id)return false;if(a.node.destroyed||a.node.parent!==a.parent){this.cancel(id);return false}if(!a.dragging){if(Math.hypot(p.x-a.start.x,p.y-a.start.y)<this.threshold)return false;a.dragging=true;a.node.emit('dragstart',{pointerId:id,...p});if(this.active!==a)return false;if(a.node.destroyed||a.node.parent!==a.parent){this.cancel(id);return false}}let local;try{local=parentPoint(a.node,p)}catch{this.cancel(id);return false}let next={x:a.x+local.x-a.local.x,y:a.y+local.y-a.local.y};const constraint=a.node.get('dragBoundFunc');if(typeof constraint==='function')next=finitePoint(constraint(next,a.node));a.node.set('x',next.x).set('y',next.y);a.node.emit('dragmove',{pointerId:id,...p,position:next});return true}
 up(id,p){finitePoint(p);const a=this.active;if(!a||a.id!==id)return false;this.active=null;if(a.dragging&&!a.node.destroyed){a.node.emit('dragend',{pointerId:id,...p});const target=this.dropTarget(p,a.node);if(target&&target!==a.node&&!target.destroyed)target.emit('drop',{source:a.node,pointerId:id,...p})}return a.dragging}
 cancel(id){const a=this.active;if(!a||a.id!==id)return false;this.active=null;if(a.dragging&&!a.node.destroyed){if(a.node.parent===a.parent)a.node.set('x',a.x).set('y',a.y);a.node.emit('dragcancel',{pointerId:id})}return true}
}
export class GestureTracker {
 constructor(){this.points=new Map()}
 set(id,p){this.points.set(id,{...finitePoint(p)});return this.snapshot()}
 remove(id){this.points.delete(id);return this.snapshot()}
 snapshot(){const p=[...this.points.values()];if(p.length!==2)return null;return {center:{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2},distance:Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)}}
 static delta(a,b){if(!a||!b||a.distance<=0)return null;return {pan:{x:b.center.x-a.center.x,y:b.center.y-a.center.y},scale:b.distance/a.distance}}
}
export function selectionBounds(nodes){if(!nodes.length)return null;const b=nodes.map(n=>{const a=n.attrs;const rx=a.radiusX??a.radius??0,ry=a.radiusY??a.radius??0;const radial=['circle','ellipse','ring','arc','star','regularPolygon','wedge'].includes(a.kind);return bounds(n.worldMatrix(),radial?-rx:0,radial?-ry:0,radial?2*rx:a.width??0,radial?2*ry:a.height??0)});const x=Math.min(...b.map(v=>v.x)),y=Math.min(...b.map(v=>v.y));return {x,y,width:Math.max(...b.map(v=>v.x+v.width))-x,height:Math.max(...b.map(v=>v.y+v.height))-y}}
export class Transformer {
 constructor({keepRatio=false,allowFlip=false,boundBoxFunc=null}={}){this.nodes=[];this.keepRatio=keepRatio;this.allowFlip=allowFlip;this.boundBoxFunc=boundBoxFunc}
 select(nodes){const a=[...new Set(nodes)];if(a.some(n=>n.destroyed||typeof n.worldMatrix!=='function'))throw new Error('Invalid selection');for(const n of a)for(let p=n.parent;p;p=p.parent)if(a.includes(p))throw new Error('Nested selection');this.nodes=a;return this}
 bounds(){return selectionBounds(this.nodes)}
 anchors(){const b=this.bounds();if(!b)return {};const {x,y,width:w,height:h}=b;return {nw:{x,y},n:{x:x+w/2,y},ne:{x:x+w,y},e:{x:x+w,y:y+h/2},se:{x:x+w,y:y+h},s:{x:x+w/2,y:y+h},sw:{x,y:y+h},w:{x,y:y+h/2},rotate:{x:x+w/2,y:y-24}}}
 move(dx,dy){finitePoint({x:dx,y:dy});const next=this.nodes.map(n=>{const a=n.attrs,p=n.parent?inverse(n.parent.worldMatrix()):matrix();const v=point(p,dx,dy),z=point(p,0,0);return [n,(a.x??0)+v.x-z.x,(a.y??0)+v.y-z.y]});for(const [n,x,y] of next)n.set('x',x).set('y',y);return this}
 resize(sx,sy){if(![sx,sy].every(Number.isFinite)||sx===0||sy===0||(!this.allowFlip&&(sx<0||sy<0)))throw new RangeError('Invalid scale');if(this.keepRatio)sy=Math.sign(sy)*Math.abs(sx);const b=this.bounds();if(!b)return this;const proposed={x:b.x,y:b.y,width:b.width*sx,height:b.height*sy};if(this.boundBoxFunc&&this.boundBoxFunc(b,proposed)===false)return this;const next=this.nodes.map(n=>{const a=n.attrs,p=n.parent?n.parent.worldMatrix():matrix(),w=point(p,a.x??0,a.y??0);const local=point(inverse(p),b.x+(w.x-b.x)*sx,b.y+(w.y-b.y)*sy);return [n,local,(a.scaleX??1)*sx,(a.scaleY??1)*sy]});for(const [n,p,x,y] of next)n.set('x',p.x).set('y',p.y).set('scaleX',x).set('scaleY',y);return this}
 rotate(degrees){if(!Number.isFinite(degrees))throw new TypeError('Invalid angle');const b=this.bounds();if(!b)return this;const cx=b.x+b.width/2,cy=b.y+b.height/2,r=degrees*Math.PI/180;const next=this.nodes.map(n=>{const a=n.attrs,p=n.parent?n.parent.worldMatrix():matrix(),w=point(p,a.x??0,a.y??0),x=w.x-cx,y=w.y-cy;return [n,point(inverse(p),cx+x*Math.cos(r)-y*Math.sin(r),cy+x*Math.sin(r)+y*Math.cos(r)),(a.rotation??0)+degrees]});for(const [n,p,r] of next)n.set('x',p.x).set('y',p.y).set('rotation',r);return this}
 nudge(key,step=1){const v={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[key];if(!v)return false;this.move(...v);return true}
}
