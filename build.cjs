const fs=require('node:fs'),out='public/'
fs.mkdirSync(out,{recursive:true})
for(const [src,dest] of Object.entries({'gsap/dist/ScrollTrigger.min.js':'scroll.js','gsap/dist/gsap.min.js':'gsap.js','lenis/dist/lenis.min.js':'lenis.js','lenis/dist/lenis.css':'lenis.css','@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2':'font.woff2'}))fs.copyFileSync('node_modules/'+src,out+dest)
for(const file of ['logo.png','team.webp','portraits','site.css','menu.js','app.js'])if(fs.existsSync(file))fs.cpSync(file,out+file,{recursive:true})
const sponsors=[
 ['rd','RD Events','Ritesh Dhoka','Powered by'],
 ['hosa','HOSA','Harish Lunia','Co-powered by'],
 ['chhajer','Chhajer Properties','Kuldeep Chhajer','Media sponsor']
]
for(const [id] of sponsors)fs.copyFileSync('sponsors/'+id+'.webp',out+id+'.webp')
const sponsorProfile=id=>'profile.html?id='+({rd:'ritesh-jain-d',hosa:'harish-lunia',chhajer:'kuldeep-jain'})[id]+'&amp;from=sponsors'
const sponsorBar='<aside class="partners" aria-label="Chapter sponsors">'+sponsors.map(([id,name,,role])=>`<a href="${sponsorProfile(id)}"><span>${role}</span><img src="${id}.webp" alt="${name}"></a>`).join('')+'</aside>'
const pages={index:'Home',about:'About',members:'Members',leadership:'Leadership',events:'Events',sponsors:'Sponsors',contact:'Contact',join:'Visit a meeting',faq:'FAQs',privacy:'Privacy',profile:'Member profile'}
const link=k=>'<a href="'+k+'.html">'+pages[k]+'</a>'
const button=(k,label=pages[k])=>'<a class="btn" href="'+k+'.html">'+label+' <span>↗</span></a>'
const title=(label,h)=>'<small>'+label+'</small><h1>'+h+'</h1>'
const founders=`<section class="founders" id="founders" aria-labelledby="founder-title"><small>JITO Bangalore South Chapter Foundation</small><h2 id="founder-title">Our Founders</h2><div class="founder-pair">
<figure><div><img src="portraits/f219.webp" alt="Vikas Nagori"></div><figcaption><h3>Vikas Nagori</h3>Convener (JBN)</figcaption></figure>
<figure><div><img src="portraits/f226.webp" alt="Ashwin Jain"></div><figcaption><h3>Ashwin Jain</h3>Co-convener (JBN)</figcaption></figure>
</div></section>`
const content={
index:`<section class="hero"><div class="copy">${title('JITO Bangalore South Chapter','Trendsetter<br><em>Unicorns</em>')}<p>Meet the Jain entrepreneurs and professionals behind Pagariya JBN Trendsetter Unicorns in Bengaluru.</p><div class="actions">${button('members','Meet our members')}<a href="about.html">Our story &nbsp; →</a></div></div><div class="art"><div class="orb"></div><canvas aria-hidden="true"></canvas><img src="team.webp" alt="Karan Surana, Alpesh Shah and Deepak Gadiya" onerror="this.src='logo.png';this.onerror=null"></div></section>
<section class="strip"><a href="members.html">Member directory ↗</a><a href="leadership.html">Chapter leadership ↗</a><a href="events.html">Meetings &amp; events ↗</a></section>
<section class="wrap"><small>Business directory</small><div class="row browse"><h2>Browse by category</h2><a href="members.html">All members →</a></div><div class="categories"></div></section>${founders}`,
members:`${title('Business directory','Our members')}<div class="filters"><select id="category" aria-label="Business category"><option value="">All categories</option></select><input type="search" aria-label="Find a member" placeholder="Search by name, business or category"></div><p role="status"></p><div class="cards"></div><button id="more" hidden>Show more members ↓</button>`,
leadership:title('Chapter team','Leadership')+'<div class="cards leaders"></div>'+founders,
profile:'<a href="members.html">← All members</a><div id="person"></div>',
about:`${title('About us','Our chapter')}<p>Pagariya JBN Trendsetter Unicorns is part of the JITO Business Network in Bengaluru South. Our members range from architects and manufacturers to designers and financial advisers.</p><h2>How referrals work</h2><p>Say a restaurant owner needs new packaging. A member who knows a local box manufacturer can ask both parties for permission, make an introduction and follow up after the first conversation.</p>${button('members','Explore the directory')}`,
events:`${title('Events','Chapter meetings')}<p>Guests can introduce their business and tell members what kind of referral would help them. Bring a short example of a customer you serve.</p><h2>Next meeting</h2><p>The date and venue haven’t been posted yet. Ask your inviting member for the schedule before travelling.</p>${button('join','Request an invitation')}`,
sponsors:`${title('Pagariya JBN Trendsetter Unicorns','Our sponsors')}<div class="sponsor-list">${sponsors.map(([id,name,person,role])=>`<article id="${id}"><a href="${sponsorProfile(id)}"><div><img src="${id}.webp" alt="${name}"></div><small>${role}</small><h2>${name}</h2><p>${person}</p><span>View profile →</span></a></article>`).join('')}</div><h2>Interested in sponsorship?</h2><p>Share your business name and the kind of chapter event you would like to support with a member of our leadership team.</p>${button('leadership')}`,
contact:`${title('Contact','Get in touch')}<p>For a guest invitation, send a message to the member who introduced you. For a business enquiry, search our directory and ask your contact for an introduction.</p>${button('join')} <h2>Chapter enquiries</h2>${button('leadership','Meet the leadership team')}`,
join:`${title('Guest invitation','Visit a meeting')}<p>Prepare an introduction and choose your chapter contact in WhatsApp. You can review the message before sending it.</p><form><label>Your name<input required pattern=".*\\S.*" maxlength="80" name="guest"></label><label>Business or profession<input required pattern=".*\\S.*" maxlength="120" name="work"></label><button>Continue to WhatsApp ↗</button></form>`,
faq:`${title('FAQs','Common questions')}<details open><summary>What is JBN?</summary><p>JITO Business Network brings Jain entrepreneurs and professionals together to exchange business referrals.</p></details><details><summary>Can I visit before joining?</summary><p>Ask your chapter contact for a guest invitation. ${link('join')}</p></details><details><summary>How do I find a business?</summary><p>Search by category in the ${link('members')} directory. Select a profile to prepare a request for an introduction.</p></details>`,
privacy:title('Privacy','Directory information')+'<p>Profiles use the chapter booklet. The protected preview includes contact details from the member booklet. Use them for chapter introductions and keep them private. The public directory excludes these fields. Ask chapter leadership for corrections or removal.</p><p>Theme preferences stay in this browser. When you choose WhatsApp, your draft passes to WhatsApp for you to review.</p>'
}
for(const [key,name] of Object.entries(pages)){
const nav=Object.keys(pages).slice(0,7).map(k=>k===key?link(k).replace('<a ','<a aria-current="page" '):link(k)).join('')
fs.writeFileSync(out+key+'.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} | JBN Trendsetter Unicorns</title><link rel="stylesheet" href="lenis.css"><link rel="stylesheet" href="site.css"><body id="${key}"><header><a class="brand" href="index.html"><img src="logo.png" alt="">JBN <strong>Trendsetter<br>Unicorns</strong></a><nav class="nav-links">${nav}</nav><button class="theme-toggle" aria-label="Toggle colour theme"></button>${button('join','Visit us')}<button class="menu-toggle" aria-label="Menu" aria-expanded="false">☰</button></header>${sponsorBar}<main class="${key==='index'?'':'wrap'}">${content[key]}</main><footer>Pagariya JBN Trendsetter Unicorns ${link('faq')} ${link('privacy')} ${link('contact')}</footer><script src="gsap.js"></script><script src="scroll.js"></script><script src="lenis.js"></script><script src="menu.js"></script><script src="app.js"></script>${key==='index'?'<script src="scene.js"></script>':''}</body></html>`)
}

require('esbuild').buildSync({entryPoints:['hero.js'],bundle:true,minify:true,outfile:out+'scene.js'})
