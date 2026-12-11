import {inverse,point} from './geometry.js';
import {Container} from './scene.js';
export function contains(node,x,y){if(!node.isListening()||!node.isVisible()||node.destroyed)return false;let p;try{p=point(inverse(node.worldMatrix()),x,y)}catch{return false}const a=node.attrs;if(typeof a.hitFunc==="function")return !!a.hitFunc(p);if(a.kind==="circle")return Math.hypot(p.x,p.y)<=a.radius;if(a.kind==="ellipse"){const rx=a.radiusX??a.radius,ry=a.radiusY??a.radius;return rx>0&&ry>0&&(p.x/rx)**2+(p.y/ry)**2<=1}if(a.kind==="rect"||a.kind==="tag"||a.kind==="image"||a.kind==="text"||a.kind==="sprite")return p.x>=0&&p.y>=0&&p.x<=(a.width??0)&&p.y<=(a.height??0);return false}

export function hitTest(container,x,y){if(!container.isListening()||!container.isVisible())return null;for(const node of [...container.children].reverse()){if(node instanceof Container){const hit=hitTest(node,x,y);if(hit)return hit}else if(contains(node,x,y))return node}return null}

export function dispatchPointer(stage,type,x,y,detail={}){return (hitTest(stage,x,y)||stage).emit(type,{...detail,x,y},true)}