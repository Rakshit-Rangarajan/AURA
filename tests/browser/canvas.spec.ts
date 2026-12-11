import { test, expect } from '@playwright/test';
test('browser reference canvas fixture is deterministic',async({page})=>{
 const rgba=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#ff0000';ctx.fillRect(0,0,2,2);return Array.from(ctx.getImageData(0,0,1,1).data);});
 expect(rgba).toEqual([255,0,0,255]);
});
