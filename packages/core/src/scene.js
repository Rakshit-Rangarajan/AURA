import {transform,multiply} from './geometry.js';
let nextId=0;
export class AuraNode {
 constructor(attrs={}){this.attrs={visible:true,listening:true,opacity:1,...attrs};this.uid=++nextId;this.parent=null;this.destroyed=false;this.revision=0;this.listeners=new Map();}
 set(key,value){if(this.destroyed)throw Error("Destroyed node");if(typeof key!=="string"||["__proto__","constructor","prototype"].includes(key))throw Error("Unsafe attribute");const old=this.attrs[key];this.attrs[key]=value;if(old!==value){this.invalidate();this.emit(key+"Change",{oldValue:old,newValue:value},false);}return this}
 get(key){return this.attrs[key]}
 invalidate(){let n=this;while(n){n.revision++;if(n instanceof Layer)n.dirty=true;n=n.parent;}}
 localMatrix(){return transform(this.attrs)}
 worldMatrix(){return this.parent?multiply(this.parent.worldMatrix(),this.localMatrix()):this.localMatrix()}
 isVisible(){return this.attrs.visible!==false&&(!this.parent||this.parent.isVisible())}
 isListening(){return this.attrs.listening!==false&&(!this.parent||this.parent.isListening())}
 remove(){if(this.parent){this.invalidate();const p=this.parent;p.children.splice(p.children.indexOf(this),1);this.parent=null;}return this}
 destroy(){this.remove();this.listeners.clear();this.destroyed=true;return this}
 zIndex(index){if(!this.parent)return 0;const a=this.parent.children,old=a.indexOf(this);if(index===undefined)return old;if(!Number.isInteger(index))throw RangeError("Invalid z-index");a.splice(old,1);a.splice(Math.max(0,Math.min(index,a.length)),0,this);this.invalidate();return this}
 on(spec,handler){if(this.destroyed||typeof handler!=="function")throw TypeError("Invalid listener");for(const token of spec.trim().split(/\s+/)){const [type,ns=""]=token.split(".");if(!type)throw Error("Event type required");const a=this.listeners.get(type)||[];a.push({ns,handler});this.listeners.set(type,a);}return this}
 off(spec=""){if(!spec){this.listeners.clear();return this}for(const token of spec.trim().split(/\s+/)){const [type,ns]=token.split(".");for(const k of type?[type]:[...this.listeners.keys()]){if(ns===undefined)this.listeners.delete(k);else this.listeners.set(k,(this.listeners.get(k)||[]).filter(v=>v.ns!==ns));}}return this}
 /** @returns {{type: string, target: AuraNode, currentTarget: AuraNode, detail: any, cancelBubble: boolean, stopPropagation: () => void}} */
 emit(type,detail={},bubble=true){const e={type,target:this,currentTarget:this,detail,cancelBubble:false,stopPropagation(){this.cancelBubble=true}};const route=[];for(let n=this;n;n=bubble?n.parent:null)route.push(n);for(const n of route){if(n.destroyed)continue;e.currentTarget=n;for(const {handler} of [...(n.listeners.get(type)||[])])handler.call(n,e);if(e.cancelBubble)break;}return e}
 matches(selector){if(selector.startsWith("#"))return this.attrs.id===selector.slice(1);if(selector.startsWith("."))return String(this.attrs.name||"").split(/\s+/).includes(selector.slice(1));return this.constructor.name===selector||this.attrs.kind===selector}
 clone(overrides={}){return new this.constructor({...this.attrs,...overrides})}
}

export class Container extends AuraNode {
 constructor(attrs={}){super(attrs);this.children=[];}
 add(...nodes){if(this.destroyed)throw Error("Destroyed container");for(const n of nodes){if(!(n instanceof AuraNode)||n.destroyed)throw Error("Invalid child");for(let p=this;p;p=p.parent)if(p===n)throw Error("Scene cycle");}for(const n of nodes){n.remove();n.parent=this;this.children.push(n);n.invalidate();}return this}
 find(selector){const results=[];for(const child of this.children){if(typeof selector==="function"?selector(child):child.matches(selector))results.push(child);if(child instanceof Container)results.push(...child.find(selector));}return results}
 findOne(selector){return this.find(selector)[0]||null}
 clone(overrides={}){const copy=super.clone(overrides);copy.add(...this.children.map(n=>n.clone()));return copy}
 destroy(){for(const n of [...this.children])n.destroy();return super.destroy()}
}

export class Stage extends Container {}

export class Group extends Container {}

export class Layer extends Container {constructor(attrs={}){super(attrs);this.dirty=true;}}

export class Shape extends AuraNode {constructor(attrs={}){super(attrs)}}

export function makeShape(kind,attrs={}){return new Shape({...attrs,kind})}