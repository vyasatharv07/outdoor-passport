import { chromium, expect } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173');
 await page.getByText('Unfolding the landscape…').waitFor({state:'hidden',timeout:60000});
 await page.getByRole('button',{name:'Load example photos',exact:true}).click();
 await page.getByRole('button',{name:'Preview photo moment',exact:true}).click();
 const overlay=page.getByTestId('photo-moment'), card=overlay.locator('figure');
 await expect(overlay).toHaveCSS('opacity','1');
 const first=await overlay.getAttribute('data-anchor-x');
 const canvas=page.getByTestId('terrain-canvas');await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();
 await page.mouse.move(box.x+box.width*.45,box.y+box.height*.6);await page.mouse.down();
 await page.mouse.move(box.x+box.width*.45+65,box.y+box.height*.6+10,{steps:12});await page.mouse.up();
 await expect.poll(()=>overlay.getAttribute('data-anchor-x')).not.toBe(first);
 expect((await card.boundingBox()).width).toBeLessThan(210);
 await page.locator('.map-section').screenshot({path:'test-results/trail-photo-desktop.png'});
 await page.getByRole('button',{name:'Resume camera path',exact:true}).click();
 await page.setViewportSize({width:390,height:844});
 await page.locator('.map-section').screenshot({path:'test-results/trail-photo-mobile.png'});
 expect((await card.boundingBox()).width).toBeLessThan(160);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.getByRole('slider',{name:'Film time'}).fill('9');
 await expect(overlay).toHaveCount(1);
 expect(errors).toEqual([]);
 console.log('Trail photo checks passed: small card, projected anchor follows orbit, mobile layout, reduced-motion render, no page errors.');
} finally { await browser.close(); }
