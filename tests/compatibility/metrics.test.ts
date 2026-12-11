import { describe, expect, it } from 'vitest';
import { comparePixels, percentile } from './metrics.js';
describe('pixel comparison',()=>{
 it('counts pixels rather than channels',()=>expect(comparePixels(Uint8Array.of(0,0,0,255,1,2,3,255),Uint8Array.of(0,0,0,255,9,9,9,255))).toEqual({differingPixels:1,maxChannelDelta:8,differingFraction:0.5}));
 it('honors channel tolerance',()=>expect(comparePixels(Uint8Array.of(1,2,3,255),Uint8Array.of(2,3,4,255),1).differingPixels).toBe(0));
 it('rejects malformed buffers',()=>expect(()=>comparePixels(Uint8Array.of(0),Uint8Array.of(0))).toThrow());
 it('handles empty and invalid tolerance',()=>{expect(comparePixels(new Uint8Array(),new Uint8Array()).differingFraction).toBe(0);expect(()=>comparePixels(new Uint8Array(),new Uint8Array(),-1)).toThrow();});
});
describe('nearest-rank percentile',()=>{
 it('does not mutate input',()=>{const data=[9,1,3,5];expect(percentile(data,50)).toBe(3);expect(percentile(data,95)).toBe(9);expect(data).toEqual([9,1,3,5]);});
 it('rejects empty and invalid input',()=>{expect(()=>percentile([],50)).toThrow();expect(()=>percentile([1],101)).toThrow();expect(()=>percentile([NaN],50)).toThrow();});
});
