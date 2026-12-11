import {matrix,multiply,inverse,point,transform,bounds} from '../../packages/core/src/geometry.js';
import {AuraNode,Container,Stage,Group,Layer,Shape,makeShape} from '../../packages/core/src/scene.js';
import {renderPath,paint,wrapText,drawContent,drawNode,CanvasRenderer} from '../../packages/core/src/canvas.js';
import {contains,hitTest,dispatchPointer} from '../../packages/core/src/events.js';
function runChecks(){
 let count=0;const check=(name,fn)=>{fn();count++;};const eq=(actual,expected)=>{if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error(JSON.stringify({actual,expected}))};const near=(a,b)=>{if(Math.abs(a-b)>1e-9)throw Error("Not near")};const throws=fn=>{let yes=false;try{fn()}catch{yes=true}if(!yes)throw Error("Expected rejection")};
 check("identity",()=>eq(point(matrix(),3,4),{x:3,y:4}));
 check("translation",()=>eq(point(transform({x:4,y:5}),2,3),{x:6,y:8}));
 check("rotation",()=>{const p=point(transform({rotation:90}),2,0);near(p.x,0);near(p.y,2)});
 check("negative scale, skew, offset inverse",()=>{const m=transform({x:5,y:7,rotation:31,scaleX:-2,scaleY:3,skewX:.2,skewY:.1,offsetX:4,offsetY:3});const p=point(m,12,-7),q=point(inverse(m),p.x,p.y);near(q.x,12);near(q.y,-7)});
 check("singular",()=>throws(()=>inverse(matrix(0,0,0,0))));
 check("bounds",()=>eq(bounds(matrix(2,0,0,3,4,5),0,0,5,2),{x:4,y:5,width:10,height:6}));
 check("nested transforms",()=>{const s=new Stage({x:3}),l=new Layer({x:2}),n=new Shape({x:4});s.add(l);l.add(n);eq(point(n.worldMatrix(),0,0),{x:9,y:0})});
 check("cycle",()=>{const a=new Group,b=new Group;a.add(b);throws(()=>b.add(a))});
 check("reparent",()=>{const a=new Group,b=new Group,n=new Shape;a.add(n);b.add(n);eq(a.children.length,0);eq(n.parent.uid,b.uid)});
 check("selector and clone",()=>{const a=new Group,n=new Shape({id:"x",name:"a b"});a.add(n);eq(a.findOne(".b").uid,n.uid);eq(a.find("#x").length,1);const clone=a.clone();eq(clone.children.length,1);if(clone.children[0]===n)throw Error("Shared node")});
 check("z index and destroy",()=>{const g=new Group,a=new Shape,b=new Shape;g.add(a,b);a.zIndex(1);eq(g.children[1].uid,a.uid);g.destroy();eq(a.destroyed,true);eq(g.children.length,0)});
 check("visibility and hit",()=>{const s=new Stage,l=new Layer,n=makeShape("rect",{width:10,height:10,x:3});s.add(l);l.add(n);eq(hitTest(s,5,5).uid,n.uid);l.set("visible",false);eq(hitTest(s,5,5),null)});
 check("topmost",()=>{const s=new Stage,a=makeShape("circle",{radius:10}),b=makeShape("rect",{width:20,height:20});s.add(a,b);eq(hitTest(s,1,1).uid,b.uid);b.set("listening",false);eq(hitTest(s,1,1).uid,a.uid)});
 check("bubbling cancellation",()=>{const s=new Stage,g=new Group,n=new Shape;s.add(g);g.add(n);const trace=[];n.on("click",()=>trace.push("n"));g.on("click",e=>{trace.push("g");e.stopPropagation()});s.on("click",()=>trace.push("s"));n.emit("click");eq(trace,["n","g"])});
 check("namespaces cleanup",()=>{const n=new Shape;let a=0;n.on("click.foo",()=>a++).on("click.bar",()=>a++);n.off(".foo");n.emit("click");eq(a,1);n.destroy();eq(n.listeners.size,0)});
 check("change",()=>{const n=new Shape({x:2});let v;n.on("xChange",e=>v=e.detail);n.set("x",4);eq(v,{oldValue:2,newValue:4})});
 check("wrap",()=>eq(wrapText("a bb c\nz",4,s=>s.length),["a bb","c","z"]));
 check("primitive path",()=>{const trace=[];const c={beginPath:()=>trace.push("begin"),rect:(...x)=>trace.push(x)};renderPath(c,{kind:"rect",width:4,height:7});eq(trace,["begin",[0,0,4,7]])});
 check("paint",()=>{const trace=[];const c={fill:()=>trace.push("fill"),stroke:()=>trace.push("stroke"),setLineDash:x=>trace.push(x)};paint(c,{fill:"red",stroke:"blue",dash:[2,3]});eq(trace,["fill",[2,3],"stroke"])});
 check("missing image",()=>drawContent({}, {kind:"image"}));
 check("cropped image",()=>{const image={};let args;drawContent({drawImage:(...a)=>args=a},{kind:"image",image,crop:{x:1,y:2,width:3,height:4}});eq(args,[image,1,2,3,4,0,0,3,4])});
 check("renderer invalidation",()=>{const c={canvas:{},globalAlpha:1,save(){},restore(){},setTransform(){},clearRect(){},scale(){},transform(){},beginPath(){},rect(){},fill(){}};const s=new Stage,l=new Layer,n=makeShape("rect",{width:3,height:4,fill:"red"});s.add(l);l.add(n);const r=new CanvasRenderer(c,{width:100,height:80,pixelRatio:2});eq(c.canvas.width,200);eq(r.render(s),true);eq(r.render(s),false);n.set("x",2);eq(r.render(s),true);s.set("x",8);eq(r.render(s),true);eq(r.render(s),false);l.remove();eq(r.render(s),true);eq(r.render(s),false);r.dispose();throws(()=>r.render(s))});
 return count
}
console.log(`${runChecks()} offline checks passed`);
