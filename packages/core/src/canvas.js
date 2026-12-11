import {Container,Layer,Shape} from './scene.js';
export function renderPath(ctx,a){
 const {kind,width=0,height=0,radius=0,radiusX=radius,radiusY=radius,points=[],sides=3,outerRadius=radius,innerRadius=radius/2,angle=90,clockwise=false}=a;
 ctx.beginPath();
 const poly=(p,close)=>{if(p.length<2)return;ctx.moveTo(p[0],p[1]);for(let i=2;i+1<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);if(close)ctx.closePath()};
 if(kind==="rect"||kind==="tag"){if(a.cornerRadius&&ctx.roundRect)ctx.roundRect(0,0,width,height,a.cornerRadius);else ctx.rect(0,0,width,height)}
 else if(kind==="circle")ctx.arc(0,0,radius,0,2*Math.PI);
 else if(kind==="ellipse")ctx.ellipse(0,0,radiusX,radiusY,0,0,2*Math.PI);
 else if(kind==="line"||kind==="polygon"||kind==="arrow"){poly(points,kind==="polygon"||a.closed);if(kind==="arrow"&&points.length>=4){const x=points.at(-2),y=points.at(-1),r=Math.atan2(y-points.at(-3),x-points.at(-4)),l=a.pointerLength??10,w=(a.pointerWidth??10)/2;ctx.moveTo(x,y);ctx.lineTo(x-l*Math.cos(r)+w*Math.sin(r),y-l*Math.sin(r)-w*Math.cos(r));ctx.lineTo(x-l*Math.cos(r)-w*Math.sin(r),y-l*Math.sin(r)+w*Math.cos(r));ctx.closePath();}}
 else if(kind==="star"||kind==="regularPolygon"){const n=kind==="star"?2*(a.numPoints??5):sides;if(!Number.isInteger(n)||n<3||n>10000)throw RangeError("Invalid vertex count");const p=[];for(let i=0;i<n;i++){const r=kind==="star"&&i%2?innerRadius:outerRadius,t=i*2*Math.PI/n-Math.PI/2;p.push(r*Math.cos(t),r*Math.sin(t))}poly(p,true)}
 else if(kind==="wedge"||kind==="arc"||kind==="ring"){const end=kind==="ring"?2*Math.PI:(clockwise?-1:1)*angle*Math.PI/180;ctx.arc(0,0,outerRadius,0,end,clockwise);if(kind==="wedge")ctx.lineTo(0,0);else ctx.arc(0,0,innerRadius,end,0,!clockwise);ctx.closePath()}
 else if(kind==="path"){if(typeof Path2D==="undefined")throw Error("Path2D unavailable");return new Path2D(a.data||"")}
 else if(kind==="custom"){if(typeof a.sceneFunc!=="function")throw Error("Missing sceneFunc");a.sceneFunc(ctx);return null}
 else throw Error("Unsupported shape: "+kind);
 return undefined
}

export function paint(ctx,a,path){const call=(method)=>path===undefined?ctx[method]():ctx[method](path);
 if(a.fill!=null){ctx.fillStyle=a.fill;call("fill")}
 else if(a.linearGradient){const g=a.linearGradient,p=ctx.createLinearGradient(...g.points);for(const [offset,color] of g.stops)p.addColorStop(offset,color);ctx.fillStyle=p;call("fill")}
 else if(a.radialGradient){const g=a.radialGradient,p=ctx.createRadialGradient(...g.points);for(const [offset,color] of g.stops)p.addColorStop(offset,color);ctx.fillStyle=p;call("fill")}
 else if(a.pattern){const p=ctx.createPattern(a.pattern.image,a.pattern.repeat||"repeat");if(p){ctx.fillStyle=p;call("fill")}}
 if(a.stroke!=null&&(a.strokeWidth??1)>0){ctx.strokeStyle=a.stroke;ctx.lineWidth=a.strokeWidth??1;ctx.lineCap=a.lineCap??"butt";ctx.lineJoin=a.lineJoin??"miter";ctx.setLineDash(a.dash??[]);ctx.lineDashOffset=a.dashOffset??0;call("stroke")}
}

export function wrapText(text,maxWidth,measure){if(maxWidth<=0)throw RangeError("Invalid text width");const lines=[];for(const para of String(text).split("\n")){let line="";for(const word of para.split(/\s+/)){const candidate=line?line+" "+word:word;if(line&&measure(candidate)>maxWidth){lines.push(line);line=word}else line=candidate}lines.push(line)}return lines}

export function drawContent(ctx,a){if(a.kind==="text"){const size=a.fontSize??16;ctx.font=(a.fontStyle??"normal")+" "+size+"px "+(a.fontFamily??"sans-serif");ctx.textAlign=a.align??"left";ctx.textBaseline="top";const lines=a.width==null?String(a.text??"").split("\n"):wrapText(a.text??"",a.width,v=>ctx.measureText(v).width);const x=a.width==null?0:ctx.textAlign==="center"?a.width/2:ctx.textAlign==="right"?a.width:0;for(let i=0;i<lines.length;i++){const y=i*size*(a.lineHeight??1);if(a.fill!=null){ctx.fillStyle=a.fill;ctx.fillText(lines[i],x,y)}if(a.stroke!=null){ctx.strokeStyle=a.stroke;ctx.lineWidth=a.strokeWidth??1;ctx.strokeText(lines[i],x,y)}}return}
 if(a.kind==="image"||a.kind==="sprite"){if(!a.image)return;const crop=a.kind==="sprite"?a.frames?.[a.frameIndex??0]:a.crop;if(crop)ctx.drawImage(a.image,crop.x,crop.y,crop.width,crop.height,0,0,a.width??crop.width,a.height??crop.height);else if(a.width!=null&&a.height!=null)ctx.drawImage(a.image,0,0,a.width,a.height);else ctx.drawImage(a.image,0,0);return}
 const path=renderPath(ctx,a);if(path!==null)paint(ctx,a,path)
}

export function drawNode(ctx,node){if(!node.isVisible()||node.destroyed)return;const a=node.attrs;ctx.save();try{ctx.transform(...node.localMatrix());ctx.globalAlpha*=a.opacity??1;if(a.composite)ctx.globalCompositeOperation=a.composite;if(a.shadow){ctx.shadowColor=a.shadow.color??"transparent";ctx.shadowBlur=a.shadow.blur??0;ctx.shadowOffsetX=a.shadow.offsetX??0;ctx.shadowOffsetY=a.shadow.offsetY??0;}if(a.clip){ctx.beginPath();ctx.rect(a.clip.x,a.clip.y,a.clip.width,a.clip.height);ctx.clip()}if(node instanceof Container){for(const child of node.children)drawNode(ctx,child)}else if(node instanceof Shape)drawContent(ctx,a)}finally{ctx.restore()}}

export class CanvasRenderer {
 constructor(context,viewport){this.context=context;this.viewport=viewport;this.capabilities={kind:"canvas2d",offscreen:false,headless:false};this.dirty=true;this.disposed=false;this.lastStage=null;this.lastRevision=-1;this.lastLayers=[];this.resize(viewport)}
 resize(v){if(![v.width,v.height,v.pixelRatio].every(n=>Number.isFinite(n)&&n>0))throw RangeError("Invalid viewport");this.viewport=v;this.context.canvas.width=Math.round(v.width*v.pixelRatio);this.context.canvas.height=Math.round(v.height*v.pixelRatio);this.dirty=true}
 render(stage){if(this.disposed)throw Error("Renderer disposed");const layers=stage.children.filter(n=>n instanceof Layer);if(!this.dirty&&this.lastStage===stage&&this.lastRevision===stage.revision&&layers.length===this.lastLayers.length&&layers.every((n,i)=>n===this.lastLayers[i]&&!n.dirty)&&stage.children.every(n=>n instanceof Layer))return false;const ctx=this.context;ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.scale(this.viewport.pixelRatio,this.viewport.pixelRatio);drawNode(ctx,stage)}finally{ctx.restore()}this.dirty=false;this.lastStage=stage;this.lastRevision=stage.revision;this.lastLayers=layers;for(const l of layers)l.dirty=false;return true}
 dispose(){this.disposed=true;this.lastStage=null;this.lastLayers=[]}
}