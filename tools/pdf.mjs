// Run from any directory with node tools/pdf.mjs. Requires playwright,
// local site fonts and Chrome (or Playwright Chromium).
import {chromium} from 'playwright'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const local = name => path.join(root, name)
const read = name => readFileSync(local(name), 'utf8').replace(/^\uFEFF/, '')
const font = face => readFileSync(local(`assets/rg/${face}.woff2`)).toString('base64')
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const {financial, markets, industries} = JSON.parse(read('tools/criteria.json'))
if (financial.length !== 4 || markets.length < 3 || !industries.length) throw new Error('Review criteria definitions and update the page layout.')
const logo = readFileSync(local('assets/rg/brand.svg')).toString('base64')
const data = financial.map(([key, value],index) => `
  <div><dt>${index === 2 ? 'SDE' : (index === 3 ? 'or ' : '') + escape(key)}</dt><dd>${escape(value).replaceAll(/\s*–\s*/g,'&thinsp;–&thinsp;')}</dd></div>`).join('')
const locations = markets.map(s => escape(s).replace('Mid-Atlantic','<span>Mid-Atlantic</span>'))
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Acquisition Criteria | Revvance Group</title>
<style>
@page {size: letter; margin:0}
@font-face {font-family: 'Newsreader'; src: url(data:font/woff2;base64,${font('newsreader')}) format('woff2'); font-weight:200 800}
@font-face {font-family: 'DM Sans'; src: url(data:font/woff2;base64,${font('dm-sans')}) format('woff2'); font-weight:100 1000}
:root {
  --green: #102f29;
  --cream: #f8f6ef;
  --brass: #b39a67;
  --line: #d8d7ca;
  --body: #263b36;
  font: 15px/1.42 'DM Sans', sans-serif;
  color:var(--body);
  print-color-adjust:exact;
  -webkit-print-color-adjust:exact;
}
* {box-sizing:border-box; margin:0; padding:0}
body {width:8.5in; height:11in; padding:38px 50px 0; display:flex; flex-direction:column}
body > * {flex-shrink:0}
header,footer {display:flex; justify-content:space-between; align-items:center}
header {border-bottom: 1.5px solid var(--brass); padding-bottom:18px}
header img {width:209px; height:49px; object-fit:contain; object-position:left}
header p,dt {font-size:11.6px; font-weight:650; text-transform:uppercase; letter-spacing:.14em}
header p {color:var(--green)}
h1,h2,strong {font-family:'Newsreader',serif; font-weight:450; color:var(--green); line-height:1.05}
h1 {font-size:53px; letter-spacing:-.034em; margin:29px 0 8px}
main > p {font-size:16px; text-wrap:pretty}
dl {background:var(--green); color:white; display:grid; grid-template-columns:.95fr 1fr 1.05fr 1.1fr; padding:21px 0 19px; margin-top:24px; text-align:center}
dl div + div {border-left:1px solid #76837a}
dt {letter-spacing:.082em; font-size:11.5px; color:#e9d9b9}
span {white-space:nowrap}
dd {font:400 25px/1.1 'Newsreader'; letter-spacing:-.025em; margin-top:8px}
.note {font-size:13.5px; color:#425550; margin-top:11px}
article {display:grid; grid-template-columns:1fr 1fr; column-gap:40px; margin-top:24px}
h2 {font-size:26px; letter-spacing:-.025em; margin:0 0 11px}
ul {list-style:none}
li {padding-left:16px; position:relative; text-wrap:pretty}
li::before {content:''; position:absolute; left:0; top:.66em; width:8px; height:1.5px; background:var(--brass)}
li + li {margin-top:5px}
section + section {margin-top:23px}
section p {text-wrap:pretty}
.sectors li + li {margin-top:4.6px}
.sectors p {margin-top:14px}
aside {font-size:14.5px; border-top:1px solid var(--line); margin:23px 0; padding-top:16px; text-wrap:pretty}
aside b {color:var(--green); font-weight:650}
footer {margin:auto -50px 0; padding:25px 50px 32px; background:var(--cream)}
footer strong {display:block; font-size:25px; margin-bottom:4px}
footer p {font-size:14px}
address {font-style:normal; text-align:right; line-height:1.7}
a {display:block; color:var(--green); font-weight:600; text-decoration:underline; text-decoration-color:var(--brass); text-underline-offset:3px}
</style>
<body>
<header><img alt="Revvance Group" src="data:image/svg+xml;base64,${logo}"><p>Richmond, Virginia</p></header>
<main>
  <h1>Acquisition criteria</h1>
  <p>Revvance Group is a privately held company seeking its first acquisition. Founder Cody Culbreth plans to run the business alongside its existing team and invest in long-term growth.</p>
  <dl>${data}</dl>
  <p class="note">We consider either seller’s discretionary earnings (SDE) or adjusted EBITDA. These ranges are flexible preferences and do not represent committed capital.</p>
  <article>
    <div>
      <section>
        <h2>Business profile</h2>
        <ul>
          <li>Ideally 10 or more years in operation</li>
          <li>Consistent profits, strong cash flow and manageable capital expenditures</li>
          <li>Repeat or recurring revenue across a diverse customer base</li>
          <li>An experienced team and proven systems</li>
          <li>A lasting competitive advantage and opportunities for organic growth</li>
          <li>An owner planning for succession</li>
        </ul>
      </section>
      <section>
        <h2>Geographic focus</h2>
        <p>${new Intl.ListFormat('en-US').format(locations.slice(0,3))} are our priority. We also consider ${new Intl.ListFormat('en-US').format(locations.slice(3).map(s=>s[0].toLowerCase()+s.slice(1)))}.</p>
      </section>
    </div>
    <section class="sectors">
      <h2>Industries of interest</h2>
      <ul>${industries.map(s=>'<li>'+escape(s)+'</li>').join('')}</ul>
      <p>We welcome other industries when the business has strong fundamentals.</p>
    </section>
  </article>
  <aside><b>We generally avoid</b> pre-revenue or speculative ventures, severe turnarounds, companies with unpredictable or project-dependent sales, and businesses that rely entirely on the departing owner.</aside>
</main>
<footer>
  <div><strong>Cody Culbreth</strong><p>Founder, Revvance Group, LLC</p></div>
  <address>
    <a href="mailto:cody@revvancegroup.com">cody@revvancegroup.com</a>
    <a href="https://revvancegroup.com/intermediaries">revvancegroup.com/intermediaries</a>
  </address>
</footer>
</body></html>`

const installed = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const executablePath = process.env.CHROME_PATH || (existsSync(installed) ? installed : undefined)
const browser = await chromium.launch({executablePath})
try {
  const page = await browser.newPage({viewport:{width:816,height:1056}})
  await page.emulateMedia({media:'print'})
  await page.setContent(html)
  const stats = await page.evaluate(async () => {
    await document.fonts.ready
    if (!document.querySelector('img').naturalWidth || !Array.from(document.fonts).every(f=> f.status==='loaded')) throw new Error('Failed to load brand assets.')
    return {
      bottom:document.querySelector('footer').getBoundingClientRect().bottom,
      width:document.documentElement.scrollWidth,
      space:document.querySelector('footer').getBoundingClientRect().top-document.querySelector('aside').getBoundingClientRect().bottom,
      columns:Array.from(document.querySelectorAll('article p')).map(n=>n.getBoundingClientRect().bottom)
    }
  })
  console.log(stats)
  const pdf = await page.pdf({preferCSSPageSize:true,printBackground:true,tagged:true})
  if (stats.bottom > 1056.1 || stats.width > 816 || stats.space < 14 || (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length !== 1) {
    if (existsSync(local('tools/tmp/pdfs'))) await page.screenshot({path:local('tools/tmp/pdfs/overflow.png'),fullPage:true})
    throw new Error('Content does not fit a single letter page. Adjust copy or layout and rerun.')
  }
  writeFileSync(local('acquisition-criteria.pdf'),pdf)
} finally {
  await browser.close()
}
