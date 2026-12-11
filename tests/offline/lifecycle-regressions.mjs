import {Stage,Layer,Group,Shape,makeShape} from '../../packages/core/src/scene.js';
import {contains,hitTest,dispatchPointer} from '../../packages/core/src/events.js';
import {DragController,GestureTracker} from '../../packages/core/src/interaction.js';
function runLifecycleChecks(){
 let count=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({a,b}))};const check=(n,f)=>{try{f();count++}catch(e){throw Error(n+': '+e.message)}};const rejects=f=>{let ok=false;try{f()}catch{ok=true}if(!ok)throw Error('Expected rejection')};
 const fixture=()=>{const s=new Stage,l=new Layer,g=new Group({x:10}),n=makeShape('rect',{width:20,height:20,draggable:true});s.add(l);l.add(g);g.add(n);return {s,l,g,n}};
 check('batch add is atomic on invalid child',()=>{const a=new Group,b=new Group,n=new Shape;a.add(n);rejects(()=>b.add(n,{}));eq(n.parent===a,true);eq(b.children.length,0)});
 check('cycle rejection atomic',()=>{const {s,g,n}=fixture();rejects(()=>g.add(new Shape,s));eq(g.children.length,1);eq(g.children[0]===n,true)});
 check('attribute pollution blocked',()=>{const n=new Shape;rejects(()=>n.set('__proto__',{polluted:true}));rejects(()=>n.set('constructor',1));eq(n.get('polluted'),undefined)});
 check('destroy cleans children and listeners',()=>{const {s,l,g,n}=fixture();n.on('click',()=>{});l.destroy();eq(s.children.length,0);eq(n.destroyed,true);eq(g.destroyed,true);eq(n.listeners.size,0);rejects(()=>l.add(new Shape))});
 check('event route stable under reparent',()=>{const {s,l,g,n}=fixture(),other=new Group,trace=[];l.add(other);n.on('click',()=>{trace.push('node');other.add(n)});g.on('click',()=>trace.push('original'));other.on('click',()=>trace.push('new'));l.on('click',()=>trace.push('layer'));n.emit('click');eq(trace,['node','original','layer'])});
 check('clipping and topmost hit',()=>{const {s,l,g,n}=fixture();const under=makeShape('rect',{width:100,height:100});l.add(under);under.zIndex(0);g.set('clip',{x:0,y:0,width:5,height:5});eq(hitTest(s,12,2)===n,true);eq(hitTest(s,20,2)===under,true)});
 check('transformed nested clip',()=>{const {s,g,n}=fixture();g.set('scaleX',2).set('scaleY',2).set('clip',{x:0,y:0,width:5,height:5});eq(contains(n,19,9),true);eq(contains(n,21,9),false);eq(contains(n,NaN,9),false)});
 check('event cancellation',()=>{const {s,l,g,n}=fixture();const a=[];n.on('pointerdown',e=>{a.push('n');e.stopPropagation()});l.on('pointerdown',()=>a.push('l'));dispatchPointer(s,'pointerdown',12,2);eq(a,['n'])});
 check('drag destroyed during start',()=>{const {s,n}=fixture(),d=new DragController(s);n.on('dragstart',()=>n.destroy());eq(d.down(1,{x:12,y:2}),true);eq(d.move(1,{x:20,y:2}),false);eq(d.active,null)});
 check('drag reparent during start',()=>{const {s,l,n}=fixture(),d=new DragController(s),g2=new Group({x:50});l.add(g2);n.on('dragstart',()=>{g2.add(n);n.set('x',3)});d.down(1,{x:12,y:2});eq(d.move(1,{x:20,y:2}),false);eq(d.active,null);eq(n.get('x'),3)});
 check('drag singular parent after start',()=>{const {s,g,n}=fixture(),d=new DragController(s);d.down(1,{x:12,y:2});d.move(1,{x:20,y:2});g.set('scaleX',0);eq(d.move(1,{x:24,y:2}),false);eq(d.active,null);eq(n.get('x'),0)});
 check('drag constraints and pointer isolation',()=>{const {s,n}=fixture(),d=new DragController(s);n.set('dragBoundFunc',p=>({x:Math.min(4,p.x),y:p.y}));d.down(1,{x:12,y:2});eq(d.move(2,{x:50,y:2}),false);eq(d.move(1,{x:50,y:2}),true);eq(n.get('x'),4);d.cancel(1);eq(n.get('x'),0)});
 check('constraint cancels active drag',()=>{const {s,n}=fixture(),d=new DragController(s),trace=[];n.on('dragmove',()=>trace.push('move'));n.set('dragBoundFunc',p=>{d.cancel(1);return p});d.down(1,{x:12,y:2});eq(d.move(1,{x:20,y:2}),false);eq(d.active,null);eq(n.get('x'),0);eq(trace,[])});
 check('attribute callback destroys node',()=>{const {s,n}=fixture(),d=new DragController(s);n.on('xChange',()=>n.destroy());d.down(1,{x:12,y:2});eq(d.move(1,{x:20,y:2}),false);eq(d.active,null);eq(n.destroyed,true)});
 check('invalid and empty clip fail closed',()=>{const {s,g,n}=fixture();g.set('clip',{x:NaN,y:0,width:5,height:5});eq(hitTest(s,12,2),null);g.set('clip',{x:0,y:0,width:0,height:5});eq(hitTest(s,10,2),null)});
 check('constraint reparents node',()=>{const {s,l,n}=fixture(),d=new DragController(s),g2=new Group({x:50});l.add(g2);n.set('dragBoundFunc',p=>{g2.add(n);n.set('x',3);return p});d.down(1,{x:12,y:2});eq(d.move(1,{x:20,y:2}),false);eq(d.active,null);eq(n.get('x'),3)});
 check('throwing constraint releases controller',()=>{const {s,n}=fixture(),d=new DragController(s);n.set('dragBoundFunc',()=>{throw Error('constraint')});d.down(1,{x:12,y:2});rejects(()=>d.move(1,{x:20,y:2}));eq(d.active,null)});
 return count;
}
console.log(runLifecycleChecks(),'lifecycle regressions passed');
