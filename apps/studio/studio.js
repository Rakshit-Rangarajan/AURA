import {Stage,Layer,makeShape} from '../../packages/core/src/scene.js';
import {mountCanvas} from '../../packages/core/src/adapters.js';
import {Transformer} from '../../packages/core/src/interaction.js';
import {serializeDocument,deserializeDocument} from '../../packages/core/src/document.js';
const by=id=>document.getElementById(id), canvas=by('canvas'), status=by('status');let stage=new Stage(),layer=new Layer(),selected=null;stage.add(layer);const transform=new Transformer();const host=mountCanvas(canvas,{stage,width:640,height:420,pixelRatio:Math.min(devicePixelRatio||1,2),onEvent:e=>{if(e.type==='pointerdown'&&e.target!==stage)select(e.target);if(e.type==='pointermove'&&selected)inspect()}});
function inspect(){by('x').value=selected?.get('x')??0;by('y').value=selected?.get('y')??0;const fill=selected?.get('fill');by('fill').value=typeof fill==='string'&&/^#[0-9a-f]{6}$/i.test(fill)?fill:'#818cf8';for(const b of by('layers').children)b.setAttribute('aria-pressed',String(Number(b.dataset.uid)===selected?.uid));by('remove').disabled=!selected}
function list(){const root=by('layers');root.replaceChildren();for(const n of stage.find(x=>x.get('kind'))){const b=document.createElement('button');b.textContent=n.get('name')||n.get('kind')+' '+n.uid;b.dataset.uid=n.uid;b.setAttribute('aria-pressed',String(n===selected));b.onclick=()=>select(n);root.append(b)}inspect()}
function select(n){if(!n.get('kind'))return;selected=n;transform.select([n]);inspect();status.textContent='Selected '+n.get('kind')}
function add(kind){const n=makeShape(kind,{x:kind==='circle'?250:70,y:kind==='circle'?180:70,width:140,height:90,radius:45,fill:kind==='circle'?'#14b8a6':'#818cf8',draggable:true});layer.add(n);select(n);list();host.schedule()}
by('addRect').onclick=()=>add('rect');by('addCircle').onclick=()=>add('circle');by('remove').onclick=()=>{if(selected){selected.destroy();selected=null;transform.select([]);list();host.schedule()}};
for(const k of ['x','y'])by(k).onchange=e=>{const v=Number(e.target.value);if(selected&&Number.isFinite(v)){selected.set(k,v);host.schedule()}};
by('fill').oninput=e=>{if(selected){selected.set('fill',e.target.value);host.schedule()}};
canvas.addEventListener('keydown',e=>{if(selected&&transform.nudge(e.key,e.shiftKey?10:1)){e.preventDefault();inspect();host.schedule()}});
by('export').onclick=()=>{try{by('import').value=serializeDocument(stage);status.textContent='Document serialized'}catch(e){status.textContent=e.message}};
by('load').onclick=()=>{try{const next=deserializeDocument(by('import').value);stage=next;layer=stage.children.find(x=>x instanceof Layer);if(!layer){layer=new Layer;stage.add(layer)}selected=null;transform.select([]);host.update({stage});list();status.textContent='Document loaded'}catch(e){status.textContent=e.message}};
add('rect');add('circle');window.addEventListener('pagehide',()=>host.dispose(),{once:true});
