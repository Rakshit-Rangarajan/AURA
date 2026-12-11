export interface PixelComparison { differingPixels: number; maxChannelDelta: number; differingFraction: number }
export function comparePixels(a: Uint8Array, b: Uint8Array, tolerance = 0): PixelComparison {
  if(a.length !== b.length || a.length % 4 !== 0) throw new RangeError('Expected equal RGBA buffers');
  if(!Number.isInteger(tolerance) || tolerance < 0 || tolerance > 255) throw new RangeError('Invalid tolerance');
  let differingPixels = 0, maxChannelDelta = 0;
  for(let i=0;i<a.length;i+=4) {
    let delta = 0;
    for(let c=0;c<4;c++) delta=Math.max(delta,Math.abs(a[i+c]!-b[i+c]!));
    maxChannelDelta=Math.max(maxChannelDelta,delta);
    if(delta>tolerance) differingPixels++;
  }
  return {differingPixels,maxChannelDelta,differingFraction:a.length?differingPixels/(a.length/4):0};
}
export function percentile(samples: readonly number[], p: number): number {
  if(!samples.length || !Number.isFinite(p) || p<0 || p>100 || samples.some(x=>!Number.isFinite(x)||x<0)) throw new RangeError('Invalid samples or percentile');
  const sorted=[...samples].sort((a,b)=>a-b);
  return sorted[Math.max(0,Math.ceil(p/100*sorted.length)-1)]!;
}
