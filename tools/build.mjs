// Run with Node.js from a checkout. Output is static HTML, no production build needed.
import { readFileSync, writeFileSync } from 'node:fs';
const file = name => new URL('../' + name, import.meta.url);
const write = (name, data) => writeFileSync(file(name), data.trim() + '\n');
const {financial,markets,industries} = JSON.parse(readFileSync(file('tools/criteria.json'), 'utf8'));
const domain = 'https://revvancegroup.com';
const address = 'cody@revvancegroup.com';
const email = `<a class="email" href="mailto:${address}">${address}</a>`;
const links = {home:'Home',about:'About','acquisition-criteria':'Acquisition Criteria',approach:'Our Approach',owners:'For Owners',intermediaries:'For Intermediaries',contact:'Contact'};
const url = key => key==='home'?'/':'/'+key;
const icon = (paths, cls='') => `<svg class="icon ${cls}" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const arrow = icon('<path d="M3 12h17m-7-7 7 7-7 7"/>','right');
const up = icon('<path d="M5 19 19 5M6 5h13v13"/>','up');
const down = icon('<path d="M12 3v13m-6-6 6 6 6-6M4 17v4h16v-4"/>');
const pin = icon('<path d="M19 10c0 5-7 12-7 12s-7-7-7-12a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.6"/>');
const cta = (href,label,style='button',symbol=arrow) => `<a href="${href}" class="${style}">${label}${symbol}</a>`;
const discuss = (style='button')=>cta('/contact','Discuss an Opportunity',style,up);
const pdf = `<a class="text-link" href="/acquisition-criteria.pdf" download>Download Criteria (PDF)${down}</a>`;
const tag = text => `<p class="tag">${text}</p>`;
const list = items => `<ul class="ticks">${items.map(i=>`<li>${i}</li>`).join('')}</ul>`;
const photo = (name,alt,fast=false) => `<img class="picture" src="/assets/rg/${name}-1340.webp" srcset="/assets/rg/${name}-720.webp 720w, /assets/rg/${name}-1340.webp 1340w" sizes="(max-width: 780px) 100vw, 48vw" alt="${alt}" ${fast?'fetchpriority="high"':'loading="lazy"'} width="1340" height="1010">`;
const navigation = key => Object.entries(links).map(([id,label])=>`<a href="${url(id)}"${key===id?' aria-current="page"':''}>${label}</a>`).join('\n');
const logo = (dark=false)=>`<a class="logo" href="/" aria-label="Revvance Group home"><img src="/assets/rg/${dark?'ivory':'brand'}.svg" width="232" height="56" alt="Revvance Group"></a>`;
const header = key => `<a class="skip" href="#main">Skip to content</a>
<header class="mast"><div class="wide mast-inner">
  ${logo()}
  <nav aria-label="Primary" id="nav">${navigation(key)}</nav>
  ${discuss('button nav-cta')}
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav"><span>Menu</span>${icon('<path d="M2 6h20M2 12h20M2 18h20"/>')}</button>
</div></header>`;
const footer = key => `<footer><div class="wrap">
  <div class="foot-grid"><div>${logo(true)}<p>Richmond, Virginia<br>${email}</p></div>
  <nav aria-label="Footer">${navigation(key)}</nav>
  <div class="foot-pdf">${pdf}<a href="#top" class="back">Back to top ${arrow}</a></div></div>
  <div class="legal"><span>© 2026 Revvance Group, LLC</span><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a></div>
</div></footer>`;
const invitation = (heading='Have a business in mind?',copy='Whether you’re weighing a sale or representing an owner, you can speak directly with Cody Culbreth.',button=discuss()) => `<section class="closing"><div class="wrap"><div><h2>${heading}</h2><p>${copy}</p></div>${button}</div></section>`;
const figures = () => `<dl class="figures">${financial.map(([key,val],i)=>`
  <div><dt>${i===2?'Seller’s discretionary earnings (SDE)':i===3?'<span>or</span> Adjusted EBITDA':key}</dt><dd>${val.replaceAll(' – ','&thinsp;–&thinsp;')}</dd></div>`).join('')}</dl>`;
const limits = 'These ranges are flexible preferences. They do not represent committed purchasing power or financing approval.';
const intro = (label,title,copy,img,alt,action='') => `<section class="inside"><div class="wrap halves">
  <div>${tag(label)}<h1>${title}</h1><p class="lead">${copy}</p>${action}</div>
  ${photo(img,alt,true)}
</div></section>`;
const rows = items => `<ol class="steps">${items.map(([heading,p],i)=>`<li><span aria-hidden="true">0${i+1}</span><div><h3>${heading}</h3><p>${p}</p></div></li>`).join('')}</ol>`;
const split = (label,heading,body,extra='')=>`<section class="wrap split section"${label==='Founder'?' id="cody"':''}><div>${tag(label)}<h2>${heading}</h2>${extra}</div><div>${body}</div></section>`;
const founderLink = cta('/about#letter','Read Cody’s Letter','text-link');
const pages = {};
function page(key,title,description,content) {pages[key]={title,description,content}}

page('home','Revvance Group | Virginia Business Acquisition Company',
'Richmond-based founder Cody Culbreth is seeking one established business to acquire and operate in Virginia. Explore the criteria and discuss an owner transition.',
`<section class="hero">
  <img id="landscape" class="landscape valley" width="2500" height="1875" fetchpriority="high" src="/assets/rg/valley-1600.webp" srcset="/assets/rg/valley-900.webp 900w, /assets/rg/valley-1600.webp 1600w, /assets/rg/valley-2500.webp 2500w" sizes="100vw" alt="Sunlight through the trees over rolling farmland in Virginia’s Shenandoah Valley">
  <div class="wrap hero-body">
    ${tag('Richmond, Virginia')}
    <h1>Built for the<br><em>Long Term.</em></h1>
    <p class="lead">Cody Culbreth founded Revvance Group to acquire and run one established Virginia business, work alongside its team, and carry forward what its owner built.</p>
    <div class="actions">${cta('/acquisition-criteria','Our Acquisition Criteria','button light') }${discuss('text-link')}</div>
  </div>
  <div class="gallery" role="group" aria-label="Virginia landscapes">
    <span class="caption">${pin}<span aria-live="polite">Shenandoah Valley, VA</span></span>
    <button type="button" aria-label="Previous landscape" data-dir="-1">${arrow}</button>
    <button type="button" aria-label="Next landscape" data-dir="1">${arrow}</button>
  </div>
</section>
<section class="profile"><div class="wrap">
  <div class="profile-top">${tag('Our acquisition focus')}${pdf}</div>
  ${figures()}
</div></section>
<section class="wrap halves section home-story">
  ${photo('shop','A craftsperson working at a wood lathe in a small workshop')}
  <div>${tag('Who we are')}<h2>A successor who will <em>work alongside your team.</em></h2>
  <p>Revvance Group is a privately held company based in Richmond. Founder Cody Culbreth is pursuing his first acquisition with the intention of running the business himself.</p>
  <p>We look for profitable companies with repeat customers, experienced employees, and an owner ready to plan a transition.</p>
  ${founderLink}</div>
</section>
<section class="green"><div class="wrap split section">
  <div>${tag('Our approach')}<h2>Keep what works.<br><em>Build on it.</em></h2>${cta('/approach','How We Plan to Operate','text-link')}</div>
  ${rows([['Learn from the team','Start with the people who answer customer calls, schedule the work, and know how to handle a difficult job.'],['Earn repeat business','Protect service quality and make it easier for customers to get an estimate, book a visit, and reach someone they know.'],['Reinvest with care','Put cash flow toward training, better tools, and new work the team can deliver well.']])}
</div></section>
<section class="wrap paths section">
  <a href="/owners">${photo('craft','A woodcarver at his workbench')}<h2>For Owners ${up}</h2><p>Consider what you want from a sale and how a handoff could work.</p></a>
  <a href="/intermediaries">${photo('mainstreet','Historic commercial storefronts in Staunton, Virginia')}<h2>For Intermediaries ${up}</h2><p>Check the buyer profile, share our criteria, or introduce a business.</p></a>
</section>${invitation()}`);

page('about','About Cody Culbreth & Revvance Group | Richmond, VA',
'Meet Cody Culbreth, the Virginia Tech graduate behind Revvance Group, and read his letter to owners considering a successor.',
`${intro('About Revvance Group','One business.<br><em>Personal ownership.</em>','Cody Culbreth formed Revvance Group in Richmond, Virginia, to find an established business he can lead day to day. He is pursuing his first acquisition.','richmond','Brick industrial buildings and a water tower at sunset in Richmond',founderLink)}
${split('Founder','Cody Culbreth',`<p class="lead">Cody is a Virginia Tech graduate with a bachelor’s degree in Real Estate. He lives in Richmond and is looking for a company where he can put down roots as an owner.</p>
<p>His professional background includes commercial real estate research, where understanding a market means looking closely at local demand, competition, and the assumptions behind the numbers.</p>
<p>In full-cycle business-to-business sales, Cody has worked across business development, new revenue generation, and account management. He also brings experience in digital marketing, technology, and business automation.</p>
<p>He wants to apply those skills alongside people who already understand the work, learning from the team before deciding where to invest.</p>`,email)}
<section id="letter" class="paper section"><div class="reading">
${tag('A letter from Cody')}<h2>To the owner thinking about <em>what comes next.</em></h2>
<p>Dear Business Owner,</p>
<p>When you think about selling, I imagine you have a few people in mind. Maybe it’s the employee who took a chance on you early on, or the customer who still asks for you by name. I’d like to hear about them.</p>
<p>I’m looking for a business to own because I want to be responsible for what happens after the sale. I want to know whether the customer called back, whether the new hire got the training they needed, and whether a decision I made last year made this year’s work easier.</p>
<p>This would be my first acquisition. I bring experience finding and keeping customers, and I’ll have a great deal to learn from you and your team. I believe a responsible successor starts by spending time where the work happens and asking what should stay the same.</p>
<p>I’d also like to understand what you want for yourself. You may be ready to step away, or you may want time to introduce me to key people. We can talk through both possibilities before either of us makes a commitment.</p>
<p>If you’re starting to think about that conversation, I’d be glad to listen.</p>
<p class="signature">Cody Culbreth</p><p>Founder, Revvance Group</p>
</div></section>
${invitation('Speak with Cody directly.','A short introduction is enough to begin. You can leave out the company name and financial details.')}`);

page('acquisition-criteria','Acquisition Criteria | Virginia Business Buyer | Revvance Group',
'Review transaction value, annual revenue, SDE, EBITDA, Virginia markets, and industries for Revvance Group’s first acquisition. Download the one-page PDF.',
`<section class="paper data-head"><div class="wrap">
${tag('Buyer profile')}<div class="title-line"><h1>Acquisition Criteria</h1>${pdf}</div>
<p class="lead">Our priority is a profitable business in Greater Richmond, Central Virginia, or Hampton Roads with a team ready for an ownership transition.</p>
<h2 class="subhead">Financial profile</h2>${figures()}
<p class="fine">Use either SDE or adjusted EBITDA to assess earnings. ${limits}</p>
</div></section>
${split('Business characteristics','What makes a good fit?',`<p class="lead">We’re especially interested in owners planning for retirement or succession after building a business with a durable advantage.</p>${list(['Ideally 10 or more years in operation with consistent profits','Strong cash flow and manageable ongoing capital spending','Longstanding relationships across a diversified customer base','Repeat orders, renewals, or recurring service agreements','Experienced employees and systems that support daily operations','Room to grow through referrals, better service, or new customers'])}`)}
<section class="paper"><div class="wrap halves section markets"><div>${tag('Geographic focus')}<h2>Virginia first.</h2><p>Being close enough to spend time with employees and customers matters to us. We prioritize ${new Intl.ListFormat('en-US').format(markets.slice(0,3))}. We also consider ${new Intl.ListFormat('en-US').format(markets.slice(3).map(s=>s[0].toLowerCase()+s.slice(1)))}.</p></div>${photo('bridge','Rail bridge crossing the James River in Richmond, Virginia')}</div></section>
<section class="wrap section sectors">${tag('Sectors')}<h2>Industries of interest</h2><p>These are starting points. We’ll look beyond this list for strong fundamentals.</p>${list(industries)}</section>
${split('Generally outside our search','When the fit is unlikely.',`<p>We generally pass on pre-revenue companies, speculative startups, and severe turnarounds. Businesses with highly unpredictable revenue or a dependence on one-off projects are also difficult fits.</p><p>If all customer relationships and operating knowledge would depart with the seller, we’d need a credible plan for transferring them.</p>`)}
${invitation('Close to the criteria?','Send a brief overview. If one figure falls outside the range, tell us what makes the business worth a closer look.')}`);

page('approach','Our Approach to Business Ownership | Revvance Group',
'How Revvance Group plans to work with employees, protect customer relationships, strengthen operations, and invest for long-term growth.',
`${intro('Our approach','The work starts <em>with listening.</em>','An owner knows which promises matter to customers. Employees know what it takes to keep them. Both perspectives should guide the transition.','commercial','A tradesperson fitting materials inside an industrial building',cta('/owners#process','Explore the Transition Process','text-link'))}
${split('Ownership principles','How we plan to operate.',rows([
['Preserve the legacy','Before closing, we’d ask what customers count on, how the business earned its name, and where a change might put trust at risk. We’d agree on introductions to key customers and suppliers with the owner.'],
['Support the existing team','Spend time in the field and at the front desk. Learn who handles which decisions, what gets in the way, and where more training or a clearer path to responsibility would help people stay and grow.'],
['Strengthen operations','Start with recurring problems. If quotes sit unanswered or employees enter the same job twice, simplify the process. Automation and AI can draft routine updates for staff review, freeing up time for customers.'],
['Invest in growth','Make sales follow-up consistent, use targeted digital marketing to reach nearby customers, and track how many return. Check staffing and capacity before taking on more work.'],
['Build for the long term','Protect the cash needed for payroll, equipment, and slower seasons. Once the core business is sound, consider related services, a new territory, or a complementary acquisition that makes sense for customers and the team.']
]),photo('workshop','Sunlight falling across the workstations of a small shop'))}
${invitation('What would you keep?','Tell us what makes your business distinctive and what you’d like the next owner to understand.')}`);

const process = [
['Introductory conversation','Talk directly with Cody about the business, your reasons for considering a sale, and what you hope to do next.'],
['Mutual confidentiality agreement','Agree on how information may be used and who may see it before sharing private records.'],
['Preliminary business review','Review financial trends, customer relationships, staffing, and your day-to-day role together.'],
['Indication of interest','If there’s a fit, discuss an initial view of value and possible deal terms, including the assumptions behind them.'],
['Letter of intent','Put the principal terms in writing, identify open questions, and set out how both sides expect the review to proceed.'],
['Due diligence and financing','Verify financial, legal, and operating details with advisers. Work with lenders to assess financing and agree on a practical transition plan.'],
['Closing and transition','If terms, financing, and final agreements come together, complete the sale and begin the agreed handoff, including introductions to employees and customers.']
];
const faq = [
['Can we speak before I decide to sell?','Yes. Start with a general description and any questions on your mind. You can keep the business name and financial figures private. A conversation carries no obligation to proceed.'],
['Who will know we’re talking?','Cody is your first point of contact. Before sharing sensitive information, we can agree on confidentiality terms and which advisers or lenders may need access. We’ll discuss any contact with employees or customers with you first.'],
['What will happen to my employees and the company name?','Our starting point is to keep the team and protect what customers recognize. Tell us which roles, traditions, and commitments matter most. We can discuss specific expectations together before you make a decision.'],
['Will I have to stay after the sale?','That depends on your plans and what the business needs. Some owners want a defined handoff and others prefer a longer advisory role. We’d agree on responsibilities and timing in advance.'],
['How would you value my business?','We’d look at sustainable earnings, cash flow, customer concentration, equipment needs, and the cost of replacing the work you do. We’d explain our assumptions and ask where the numbers miss important context.'],
['How long does a sale take?','The pace depends on your goals, the records available, the complexity of the business, and lender review. We can set milestones together and revisit them as we learn more.'],
['Can my broker, attorney, or accountant join us?','Yes. You can involve the advisers you trust from the first conversation and tell us how you prefer to communicate.']
];
const ownerCTA=cta('/contact?role=owner','Start a Confidential Conversation','button',up);
page('owners','Selling a Business in Virginia | Succession | Revvance Group',
'Considering retirement or selling a business in Richmond or elsewhere in Virginia? Talk through your options, the sale process, and your team’s future with Cody.',
`${intro('For owners','What happens <em>after you hand over the keys?</em>','Your employees have plans of their own. Customers still expect you to pick up the phone. A good succession plan should give you room to move on and give them someone they can turn to.','craft','An experienced woodworker carving by hand in his shop',ownerCTA)}
${split('A personal transition','Start with your plans.',`<p class="lead">You might be ready to retire, or simply ready to spend fewer evenings answering calls. We’d like to understand what a good outcome looks like for you.</p><p>Cody would be the person across the table and the person planning to run the company. You can ask him directly how he’d learn the business, work with your employees, and take responsibility for customer relationships.</p>${founderLink}`)}
<div class="paper" id="process">${split('The sale process','From first call to handoff.',rows(process),'<p>Each step is a chance for both sides to ask questions and decide whether to continue.</p>')}</div>
${split('Common questions','Before you decide.',faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join(''))}
${invitation('A conversation in confidence.','Share as little as you like at first. A few lines about the business and your hopes for the future are plenty.',ownerCTA)}`);

const field = (key,label,max,type='text',auto='',required=false) => `<label>${label}${required?'':' <small>(optional)</small>'}<input type="${type}" name="${key}" maxlength="${max}" ${auto?'autocomplete="'+auto+'"':''} ${required?'required':''}></label>`;
const form = (broker=false)=>`<section class="wrap section split forms" id="inquiry">
  <div class="contact-copy">${tag(broker?'For intermediaries':'Contact')}
    ${broker?'<h2>Submit an Opportunity</h2>':'<h1>Discuss an <em>Opportunity</em></h1>'}
    <p class="lead">${broker?'A blind overview is welcome. Include the sector, general location, and the seller’s preferred timing if known.':'Tell Cody a little about the business and what you’d like to discuss. A city or region is enough. Financial details are optional.'}</p>
    <div class="direct">${broker?'<h3>Direct contact</h3>':'<h2>Prefer a short introduction?</h2>'}
    <p>${broker?'For a referral or an NDA request, contact Cody directly.':'Email Cody your name and a good time to talk. You can leave out the company name and all financial details.'}</p>${email}</div>
    <p class="address">Cody Culbreth · Founder<br>Revvance Group, LLC<br>Richmond, Virginia</p>
  </div>
  <div>
  <noscript><p>Contact Cody directly at ${email}. The form needs JavaScript to prepare an inquiry.</p></noscript>
  <form action="/api/inquiry" method="post" hidden>
    <p id="mode">This form prepares an email draft for you to review and send from your email app.</p>
    <div class="fields">
      ${field('name','Full name',100,'text','name',true)}
      ${field('email','Email address',254,'email','email',true)}
      <label>Relationship to the business<select name="relationship" required>
        <option value="">Select one</option>
        <option value="owner">Business owner</option><option value="broker"${broker?' selected':''}>Broker</option>
        <option value="adviser">Adviser</option><option value="other">Other</option>
      </select></label>
      ${field('location','General business location',150,'text','',true)}
      ${field('phone','Phone number',40,'tel','tel')}
      ${field('company','Company name',150,'text','organization')}
    </div>
    <details class="optional" ${broker?'open':''}><summary>Business details (optional)</summary>
      <div class="fields">
        ${field('industry','Industry',120)}
        ${field('revenue','Estimated annual revenue',80)}
        ${field('earnings','Estimated EBITDA or SDE',80)}
      </div>
    </details>
    <label class="trap" aria-hidden="true">Website<input name="website" autocomplete="off" tabindex="-1"></label>
    <label>Message<textarea name="message" rows="5" maxlength="4000" required></textarea></label>
    <p class="fine">Please leave out confidential records and sensitive personal information. See our <a href="/privacy">Privacy Policy</a>.</p>
    <button class="button" type="submit"><span>Prepare Email</span>${arrow}</button>
    <p id="status" role="status" tabindex="-1"></p>
    <div id="draft" hidden><label>Your email draft<textarea readonly rows="8"></textarea></label><div class="actions"><a href="mailto:${address}" class="button" id="open-mail">Open Email App ${up}</a><button class="text-link" type="button" id="copy">Copy Draft</button></div></div>
  </form>
  </div>
</section>`;

page('intermediaries','For Brokers & M&A Advisers | Revvance Group Buyer Profile',
'Forward this buyer profile to an owner or adviser. Review financial and geographic preferences, download acquisition criteria, or submit a business opportunity.',
`<section class="paper data-head"><div class="wrap">
${tag('For intermediaries')}<h1>Buyer Overview</h1>
<p class="lead">Cody Culbreth founded Revvance Group in Richmond, Virginia, to acquire and personally operate one established company. He is pursuing his first acquisition.</p>
<div class="actions">${cta('#inquiry','Submit an Opportunity')}${pdf}</div>
${figures()}<p class="fine">${limits}</p>
</div></section>
${split('At a glance','Where we fit.',`<dl class="brief">
<dt>Geography</dt><dd>${new Intl.ListFormat('en-US').format(markets.slice(0,3))}. Also open to ${new Intl.ListFormat('en-US').format(markets.slice(3).map(s=>s[0].toLowerCase()+s.slice(1)))}.</dd>
<dt>Business profile</dt><dd>Ideally 10+ years in operation, repeat or recurring revenue, consistent profits, manageable capital needs, and an experienced team.</dd>
<dt>Industries</dt><dd>Commercial, residential, facility, industrial, and B2B services. Also specialty contractors, property services, and select distributors and manufacturers.</dd>
<dt>Transaction approach</dt><dd>We welcome introductions from brokers, M&amp;A advisers, CPAs, attorneys, and other referral partners. We’ll discuss the owner’s preferences and agree on confidentiality before reviewing sensitive materials.</dd>
<dt>Financing</dt><dd>We’ll consider SBA-backed or conventional lending, seller financing, and other appropriate structures. Financing depends on the specific transaction, due diligence, and any required approvals.</dd>
</dl>`,cta('/acquisition-criteria','Full Acquisition Criteria','text-link'))}
${form(true)}`);
page('contact','Contact Cody Culbreth | Revvance Group',
'Contact Cody Culbreth in Richmond, Virginia, for a discreet conversation about a business sale, succession plan, or acquisition opportunity.',form());

page('privacy','Privacy Policy | Revvance Group','How Revvance Group handles website visits, acquisition inquiries, referral information, and direct email.',`
<article class="wrap reading section">${tag('Revvance Group, LLC')}<h1>Privacy Policy</h1>
<p>This policy covers the acquisition pages of Revvance Group, LLC. Separate client and demonstration sites may operate differently.</p>
<h2>Inquiries</h2><p>When you email us, we receive your email address and the information you send. You can start without identifying the business or sharing financial figures. Please avoid sending sensitive documents in an initial inquiry.</p>
<p>When the form says “Prepare Email,” it builds a draft in your browser. We receive the message only if you send it. Your email application or provider may store drafts and sent messages. If you copy the draft, it also goes to your device’s clipboard.</p>
<p>When direct submission is available, our Cloudflare Worker checks the details you submit and uses Resend to route the message to our inbox. The form asks for your name, email, relationship to the business, a general location, and a message. You may also include a phone number, company, industry, and financial estimates.</p>
<h2>Site operation</h2><p>Cloudflare processes technical data such as your IP address, requested URL, and browser information to serve and protect the site. Cloudflare Web Analytics may also measure page visits, referring sites, and loading performance. To limit abuse of direct submissions, we use short-lived counts keyed to a hashed network identifier. The form itself does not create a permanent database of inquiries.</p>
<p>We may keep the referring hostname and campaign tags in your browser for the tab’s session to understand introductions. These details can accompany an inquiry. We do not use advertising pixels or session replay on these pages.</p>
<h2>How we use information</h2><p>We use correspondence to respond, evaluate opportunities, and manage business records. We may share relevant information with service providers and, when appropriate, professional advisers or lenders involved in a review, subject to agreed confidentiality terms. We may also disclose information when required by law.</p>
<p>We keep correspondence as needed for discussions, business records, and legal obligations. We do not sell personal information or enroll acquisition contacts in marketing campaigns. Providing a phone number does not subscribe you to text messages. Mobile opt-in information is not shared with third parties for their marketing.</p>
<h2>Your choices</h2><p>To ask about your information, request a correction or deletion, or ask us to stop contacting you, email ${email}. We may need to retain some records.</p></article>`);
page('terms','Terms of Use | Revvance Group','Terms for using Revvance Group’s acquisition website and downloadable buyer information.',`
<article class="wrap reading section">${tag('Revvance Group, LLC')}<h1>Terms of Use</h1>
<h2>Purpose of this site</h2><p>Revvance Group, LLC provides this site to describe its search for a business to acquire and operate. The site provides general information. It does not offer legal, tax, investment, or financial advice, or solicit investments.</p>
<h2>Acquisition discussions</h2><p>Our criteria describe preferences and may change. They do not establish an offer, valuation, proof of funds, financing commitment, or obligation to complete a transaction. Any purchase depends on further review and signed agreements.</p>
<h2>Confidential material</h2><p>An inquiry alone does not create a confidentiality agreement or an advisory relationship. Please arrange a mutual confidentiality agreement before sharing sensitive business records. Share only information you’re authorized to provide.</p>
<h2>Use and sharing</h2><p>You’re welcome to forward our acquisition criteria and public links. Other materials, including photography, belong to Revvance Group or their respective owners. Please do not misuse the forms or interfere with site availability.</p>
<h2>Communications</h2><p>We may reply to your inquiry using your contact details. This site does not sign you up for promotional messages. If you previously opted into text messages, reply STOP to opt out or HELP for assistance. Message frequency varies and message and data rates may apply.</p>
<p>Questions about these terms or our <a href="/privacy">Privacy Policy</a> can be directed to ${email}.</p></article>`);
page('404','Page Not Found | Revvance Group','Find the Revvance Group homepage, buyer criteria, or direct contact information.',`<div class="wrap section missing">${tag('Error 404')}<h1>Page not found.</h1><p class="lead">The page may have moved or the address may be incomplete.</p><div class="actions">${cta('/','Return Home')}${cta('/acquisition-criteria','Acquisition Criteria','text-link')}</div></div>`);

const entity = {'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':domain+'/#organization',name:'Revvance Group',legalName:'Revvance Group, LLC',url:domain+'/',logo:domain+'/assets/rg/brand.svg',email:address,
    address:{'@type':'PostalAddress',addressLocality:'Richmond',addressRegion:'VA',addressCountry:'US'},founder:{'@id':domain+'/about#cody'}},
  {'@type':'Person','@id':domain+'/about#cody',name:'Cody Culbreth',url:domain+'/about',jobTitle:'Founder',worksFor:{'@id':domain+'/#organization'},alumniOf:{'@type':'CollegeOrUniversity',name:'Virginia Tech'}}
]};
const esc = input => input.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const routes = Object.keys(pages).filter(key=>key!=='404');
for (const [key,{title,description,content}] of Object.entries(pages)) {
  const canonical=domain+url(key);
  const share=domain+'/assets/rg/'+(key in links?key:'home')+'.jpg';
  write(key==='home'?'index.html':key+'.html',`<!doctype html>
<html lang="en" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${key==='404'?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${canonical}">`}
<meta name="theme-color" content="#102f29">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Revvance Group">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${share}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/rg/icon.png">
<link rel="preload" href="/assets/rg/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/rg/site.css">
<script type="application/ld+json">${JSON.stringify(entity)}</script>
<script defer src="/assets/rg/site.js"></script>
</head>
<body class="page-${key}">${header(key)}
<main id="main">${content}</main>
${footer(key)}</body></html>`);
}
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(k=>`  <url><loc>${domain}${url(k)}</loc></url>`).join('\n')}
</urlset>`);

const security = `  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Referrer-Policy: strict-origin-when-cross-origin`;
write('_headers',`/*
  X-Content-Type-Options: nosniff

/demo/*
  X-Robots-Tag: noindex, nofollow

/american-quality-siding/*
  X-Robots-Tag: noindex, nofollow

/rg-remodeling/*
  X-Robots-Tag: noindex, nofollow

/assets/rg/*
  Cache-Control: public, max-age=3600, must-revalidate

/acquisition-criteria.pdf
  Content-Disposition: attachment; filename="Revvance-Group-Acquisition-Criteria.pdf"

${[...routes,'404'].map(k=>url(k)+'\n'+security).join('\n\n')}`);
