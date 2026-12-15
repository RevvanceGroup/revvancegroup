// Generate 1200 x 630 social cards with the site's type, photography, and identity.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const path = name=>fileURLToPath(new URL('../assets/rg/'+name,import.meta.url));
const embed = (name,format)=>'data:'+format+';base64,'+readFileSync(path(name)).toString('base64');
const browser=await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'});
const p=await browser.newPage({viewport:{width:1200,height:630}});
const titles={
  home:['Built for the<br><em>Long Term.</em>','valley-1600','Virginia business acquisitions'],
  about:['Meet <em>Cody<br>Culbreth</em>','richmond-1340','About Revvance Group'],
  'acquisition-criteria':['Acquisition<br><em>Criteria</em>','bridge-1340','Virginia & the Mid-Atlantic'],
  owners:['For Business<br><em>Owners</em>','craft-1340','Planning for succession'],
  approach:['Our Approach<br><em>to Ownership</em>','shop-1340','Operating philosophy'],
  intermediaries:['For Brokers<br><em>& Advisers</em>','mainstreet-1340','Buyer overview'],
  contact:['Discuss an<br><em>Opportunity</em>','river-1600','Contact Cody Culbreth']
};
for (const [key,[headline,img,label]] of Object.entries(titles)) {
  await p.setContent(`<!DOCTYPE html><style>
    @font-face{font-family:S;src:url(${embed('newsreader.woff2','font/woff2')})}
    @font-face{font-family:S;src:url(${embed('italic.woff2','font/woff2')});font-style:italic}
    @font-face{font-family:D;src:url(${embed('dm-sans.woff2','font/woff2')});font-weight:100 900}
    body{margin:0;background:#102f29;color:white}
    section{position:absolute;right:0;width:46%;height:100%;background:center / cover url(${embed(img+'.webp','image/webp')})}
    img{position:absolute;left:64px;top:56px;width:260px}
    h1{margin:0;font:400 90px/1.02 S;letter-spacing:-.03em;position:absolute;left:64px;top:250px}
    em{color:#e7ce98}
    p{font:600 16px D;letter-spacing:.16em;text-transform:uppercase;position:absolute;left:64px;bottom:54px;border-top:1px solid #bc9e62;padding-top:21px;width:500px}
    </style><section></section><img src="${embed('ivory.svg','image/svg+xml')}"><h1>${headline}</h1><p>${label}</p>`);
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:path(key+'.jpg'),quality:88});
}
await browser.close();
