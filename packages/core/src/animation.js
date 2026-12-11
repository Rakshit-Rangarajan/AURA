export const easing=Object.freeze({linear:t=>t,easeIn:t=>t*t,easeOut:t=>1-(1-t)**2,easeInOut:t=>t<.5?2*t*t:1-2*(1-t)**2});
export class ManualClock {
 constructor(){this.time=0;this.queue=new Map();this.id=0}
 now(){return this.time}
 request(fn){this.queue.set(++this.id,fn);return this.id}
 cancel(id){this.queue.delete(id)}
 advance(ms){if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid clock step');this.time+=ms;const ids=[...this.queue.keys()];for(const id of ids){const fn=this.queue.get(id);this.queue.delete(id);if(fn)fn(this.time)}}
}
export function browserClock(){return {now:()=>performance.now(),request:fn=>requestAnimationFrame(fn),cancel:id=>cancelAnimationFrame(id)}}
export class Animation {
 constructor(callback,clock=browserClock()){this.callback=callback;this.clock=clock;this.running=false;this.handle=null;this.last=0}
 start(){if(this.running)return this;this.running=true;this.last=this.clock.now();this.schedule();return this}
 schedule(){this.handle=this.clock.request(t=>{if(!this.running)return;this.handle=null;const delta=t-this.last;this.last=t;try{this.callback({time:t,delta})}catch(error){this.stop();throw error}if(this.running&&this.handle===null)this.schedule()})}
 stop(){this.running=false;if(this.handle!==null)this.clock.cancel(this.handle);this.handle=null;return this}
}
export class Tween {
 constructor(node,to,{duration=300,ease=easing.linear,clock=browserClock(),onUpdate=()=>{},onFinish=()=>{}}={}){if(!Number.isFinite(duration)||duration<=0)throw new RangeError('Invalid duration');this.node=node;this.to={...to};this.from={};for(const [k,v] of Object.entries(to)){const start=node.get(k)??0;if(!Number.isFinite(v)||!Number.isFinite(start))throw new TypeError('Numeric properties only');this.from[k]=start}this.duration=duration;this.ease=ease;this.elapsed=0;this.direction=1;this.onUpdate=onUpdate;this.onFinish=onFinish;this.animation=new Animation(({delta})=>{if(this.node.destroyed){this.pause();return}this.elapsed=Math.min(this.duration,Math.max(0,this.elapsed+delta*this.direction));this.apply();if(this.elapsed===(this.direction===1?this.duration:0)){this.pause();this.onFinish(this.direction)}},clock)}
 apply(){const t=this.ease(this.elapsed/this.duration);if(!Number.isFinite(t))throw new Error('Invalid easing output');for(const k of Object.keys(this.to))this.node.set(k,this.from[k]+(this.to[k]-this.from[k])*t);this.onUpdate(this.elapsed/this.duration)}
 play(){if(this.elapsed===this.duration){this.elapsed=0;this.apply()}this.direction=1;this.animation.start();return this}
 pause(){this.animation.stop();return this}
 reverse(){this.direction=-1;this.animation.start();return this}
 reset(){this.pause();this.elapsed=0;this.direction=1;this.apply();return this}
 seek(ms){if(!Number.isFinite(ms))throw new TypeError('Invalid seek');this.elapsed=Math.min(this.duration,Math.max(0,ms));this.apply();return this}
 destroy(){this.pause()}
}
