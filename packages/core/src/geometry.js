export function matrix(a=1,b=0,c=0,d=1,e=0,f=0){if(![a,b,c,d,e,f].every(Number.isFinite))throw new TypeError("Non-finite matrix");return [a,b,c,d,e,f]}

export function multiply(m,n){return matrix(m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5])}

export function inverse(m){const det=m[0]*m[3]-m[1]*m[2];if(det===0||!Number.isFinite(det))throw new RangeError("Singular transform");return matrix(m[3]/det,-m[1]/det,-m[2]/det,m[0]/det,(m[2]*m[5]-m[3]*m[4])/det,(m[1]*m[4]-m[0]*m[5])/det)}

export function point(m,x,y){return {x:m[0]*x+m[2]*y+m[4],y:m[1]*x+m[3]*y+m[5]}}

export function transform(a={}){const {x=0,y=0,rotation=0,scaleX=1,scaleY=1,skewX=0,skewY=0,offsetX=0,offsetY=0}=a;const r=rotation*Math.PI/180;return [matrix(1,0,0,1,x,y),matrix(Math.cos(r),Math.sin(r),-Math.sin(r),Math.cos(r)),matrix(1,skewY,skewX,1),matrix(scaleX,0,0,scaleY),matrix(1,0,0,1,-offsetX,-offsetY)].reduce(multiply)}

export function bounds(m,x,y,w,h){const p=[point(m,x,y),point(m,x+w,y),point(m,x,y+h),point(m,x+w,y+h)];const xs=p.map(v=>v.x),ys=p.map(v=>v.y);return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)}}