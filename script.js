const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ease=t=>1-Math.pow(1-t,4);

/* ================= DATA (ganti / sambungkan ke API) ================= */
const CHART={days:['Thu','Fri','Sat','Mon','Tue','Wed'],vals:[1.35,1.78,null,1.0,1.48,1.59],start:1.2}; // juta
const TOTAL=877560;
const STATUS=[['Picked Up',33,'#1677ff'],['Stationary',18,'#ff5a00'],['Delayed',12,'#ff9a00'],['Canceled',9,'#f00'],['In Transit',28,'#1a9a14']];
const LEGEND_ORDER=['In Transit','Picked Up','Stationary','Delayed','Canceled'];
const FLEET=[ // img: path gambar kendaraan, mis. 'assets/van.png'
 {id:'TRCK-01',st:'Picked Up',eta:'9.40am',a:'GS',an:'Gading Serpong',b:'TP',bn:'Tanjung Priok',p:72,img:'assets/vehicles/van.png'},
 {id:'TRCK-02',st:'Picked Up',eta:'10.23am',a:'TS',an:'Tanah Kusir',b:'KG',bn:'Kelapa Gading',p:30,img:'assets/vehicles/pickup.png'},
 {id:'TRCK-03',st:'In Transit',eta:'10.30am',a:'CB',an:'Cibubur',b:'TB',bn:'Tebet Barat',p:13,img:'assets/vehicles/box-truck.png'},
 {id:'TRCK-04',st:'Picked Up',eta:'10.32am',a:'KG',an:'Kelapa Gading',b:'CB',bn:'Cibinong',p:50,img:'assets/vehicles/freezer-truck.png'},
 {id:'TRCK-05',st:'Picked Up',eta:'10.45am',a:'JKT',an:'Jakarta',b:'SMG',bn:'Semarang',p:52,img:'assets/vehicles/container-truck.png'},
 {id:'TRCK-06',st:'Picked Up',eta:'10.50am',a:'SC',an:'Senayan City',b:'TB',bn:'Tanjung Barat',p:53,img:'assets/vehicles/motorcycle.png'}];
const DRIVERS=[ // img: foto driver
 {route:'Gading Serpong → Tanjung Priok',name:'Arthur Vance',id:'#7166512342',pin:'#1677ff',img:'assets/avatars/arthur-vance.jpg'},
 {route:'Tanah Kusir → Kelapa Gading',name:'Julian Cross',id:'#4567231768',pin:'#1677ff',img:'assets/avatars/julian-cross.jpg'},
 {route:'Cibubur → Tebet',name:'Felix Mercer',id:'#1234456234',pin:'#1a9a14',img:'assets/avatars/felix-mercer.jpg'}];

/* ================= CLOCK ================= */
function clock(){const d=new Date();const html=d.toLocaleDateString('en-US',{weekday:'long'})+', <b style="color:var(--ink);font-weight:600">'+d.toLocaleDateString('en-US',{month:'long',day:'2-digit'})+' - '+d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}).replace(':','.')+'</b>';$$('.clock').forEach(e=>e.innerHTML=html)}
clock();setInterval(clock,30000);

/* ================= COUNTING NUMBERS ================= */
function count(el){const to=+el.dataset.count,dec=+el.dataset.dec||0,suf=el.dataset.suf||'',t0=performance.now(),dur=1800;
 (function f(n){const p=Math.min((n-t0)/dur,1),v=to*ease(p);
  if(el.dataset.fmt==='time'){const s=Math.round(v);el.textContent=Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s'}
  else if(el.dataset.fmt==='id')el.textContent=v.toLocaleString('id-ID',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;
  else el.textContent=(dec?v.toFixed(dec):Math.round(v).toLocaleString('id-ID'))+suf;
  if(p<1)requestAnimationFrame(f)})(t0)}
setTimeout(()=>$$('[data-count]').forEach(count),500);

/* ================= LINE CHART ================= */
(function(){const s=$('#line'),x0=58,x1=318,y0=14,y1=232,W=x1-x0,H=y1-y0,
 X=i=>x0+W*(.146+i*.147),Y=v=>y1-H*v/3,d=CHART.days;
 let g=`<rect class="gl" x="${x0}" y="${y0}" width="${W}" height="${H}" rx="9" stroke-width="1.5"/>`;
 for(let i=0;i<=6;i++){const y=y0+H*i/6,v=3-i*.5;
  if(i&&i<6)g+=`<line class="gl" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/>`;
  g+=`<text x="${x0-8}" y="${y+3}" font-size="9.5" text-anchor="end" fill="#b0b0b0" font-weight="500">${v?(v*1e6).toLocaleString('id-ID'):'0'}</text>`}
 d.forEach((n,i)=>{g+=`<line class="gl" x1="${X(i)}" x2="${X(i)}" y1="${y0}" y2="${y1}"/><text x="${X(i)}" y="${y1+22}" font-size="11.5" font-weight="${i==5?700:500}" text-anchor="middle" fill="${i==5?'#ff5a00':i==2?'#ffc5bb':'#b0b0b0'}">${n}</text>`});
 const pts=CHART.vals.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean),pale=[[x0,Y(CHART.start)],...pts.slice(0,-1)],
  pd='M'+pale.map(p=>p.join(',')).join(' L'),od=`M${pts.at(-2).join(',')} L${pts.at(-1).join(',')}`;
 const ad='M'+[[x0,Y(CHART.start)],...pts].map(p=>p.join(',')).join(' L')+` L${pts.at(-1)[0]},${y1} L${x0},${y1} Z`;
 g+=`<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEAE1" stop-opacity="1"/><stop offset="1" stop-color="#FFEAE1" stop-opacity="0"/></linearGradient><clipPath id="ac"><rect id="acr" x="${x0}" y="0" width="0" height="${y1}"/></clipPath></defs><path d="${ad}" fill="url(#ag)" clip-path="url(#ac)"/>`;
 g+=`<path class="ln" d="${pd}" fill="none" stroke="#ffd6c4" stroke-width="2"/><path class="ln" d="${od}" fill="none" stroke="#ff5a00" stroke-width="2" data-late="1"/>`;
 g+=pts.map((p,i)=>`<circle class="dot" cx="${p[0]}" cy="${p[1]}" r="${i==pts.length-1?6:5}" fill="${i==pts.length-1?'#ff5a00':'#ffd9c9'}" style="opacity:0;transform-origin:${p[0]}px ${p[1]}px;transform:scale(0);transition:.45s ${.9+i*.3}s"/>`).join('');
 s.innerHTML=g;
 $$('.ln',s).forEach(p=>{const L=p.getTotalLength(),late=p.dataset.late;p.style.cssText+=`;stroke-dasharray:${L};stroke-dashoffset:${L};transition:stroke-dashoffset ${late?.5:1.6}s ease ${late?2.1:.8}s`;});
 requestAnimationFrame(()=>requestAnimationFrame(()=>{$$('.ln',s).forEach(p=>p.style.strokeDashoffset=0);$$('.dot',s).forEach(c=>{c.style.opacity=1;c.style.transform='scale(1)'})}));
 /* area gradient reveal kiri -> kanan */
 const acr=$('#acr'),t0=performance.now()+800;(function f(n){const p=Math.min(Math.max((n-t0)/1800,0),1);acr.setAttribute('width',W*ease(p));if(p<1)requestAnimationFrame(f)})(performance.now());
 /* tooltip */
 const ch=$('.chart'),tip=document.createElement('div'),dots=$$('.dot',s),vs=CHART.vals.map((v,i)=>v==null?null:v).filter(v=>v!=null);tip.className='tip';ch.appendChild(tip);
 const show=i=>{const a=dots[i].getBoundingClientRect(),b=ch.getBoundingClientRect(),x=a.left-b.left+a.width/2;tip.innerHTML=Math.round(vs[i]*1e6).toLocaleString('id-ID')+' Orders';tip.style.left=Math.min(Math.max(x,62),ch.clientWidth-62)+'px';tip.style.top=a.top-b.top-8+'px';tip.classList.add('on')};
 dots.forEach((c,i)=>{c.onmouseenter=()=>show(i);c.onmouseleave=()=>show(dots.length-1)});
 setTimeout(()=>{dots.forEach(c=>c.style.transition='stroke-width .2s');show(dots.length-1)},2900)})();

/* ================= DONUT + LEGEND ================= */
(function(){const r=57,C=2*Math.PI*r;let off=0,h='';
 STATUS.forEach(([n,p,c],i)=>{const l=C*p/100-1.4;h+=`<circle cx="60" cy="60" r="${r}" stroke="${c}" stroke-dasharray="0 ${C}" stroke-dashoffset="${-off}" data-l="${l}" data-c="${C}" style="transition:stroke-dasharray .9s ease ${.6+i*.25}s"/>`;off+=C*p/100});
 $('#dn').innerHTML=h;setTimeout(()=>$$('#dn circle').forEach(c=>c.setAttribute('stroke-dasharray',c.dataset.l+' '+c.dataset.c)),100);
 $('#stlg').innerHTML=LEGEND_ORDER.map(n=>{const [,p,c]=STATUS.find(x=>x[0]==n);return `<div style="--c:${c}">${n}<small>${p}% - ${Math.round(TOTAL*p/100).toLocaleString('id-ID')}</small></div>`}).join('')})();

/* ================= ACTIVE FLEET ================= */
$('#fleet').innerHTML=FLEET.map(f=>`<div class="fl"><div class="a"><span class="tag ${f.st==='In Transit'?'g':''}">${f.st}</span><b>${f.id}</b><em>ETA - ${f.eta}</em></div><div class="b"><div class="truck">${f.img?`<img src="${f.img}" data-b="${f.img.replace(/\.\w+$/,'')}" data-e="${(f.img.match(/\.(\w+)$/)||[0,'png'])[1]}" alt="" onerror="this.remove()">`:''}</div><div class="cp"><b>${f.a}</b>${f.an}</div><div class="bar"><i data-w="${f.p}%"></i></div><div class="cp"><b>${f.b}</b>${f.bn}</div></div></div>`).join('');
setTimeout(()=>$$('.bar i').forEach((b,i)=>setTimeout(()=>b.style.width=b.dataset.w,i*120)),900);

/* ================= DRIVER DISPATCH ================= */
$('#drv').innerHTML=DRIVERS.map((d,i)=>`<div class="dr${i?'':' on'}"><div class="rt"><span class="pn" style="--c:${d.pin}"></span>${d.route}</div><div class="av">${d.img?`<img src="${d.img}" alt="" onerror="this.remove()">`:''}</div><div class="nm"><small>(Driver)</small><b>${d.name}</b></div><div class="ac"><i data-icon="chat"></i><i data-icon="phone"></i></div><div class="id">ID: ${d.id} <span class="cpy" data-icon="copy"></span></div></div>`).join('');
$$('.dr').forEach(c=>c.onclick=()=>{$$('.dr.on').forEach(x=>x.classList.remove('on'));c.classList.add('on')});

/* ================= DARK MODE (default: light) ================= */
function setTheme(dark){document.documentElement.dataset.theme=dark?'dark':'light';$('.tg').classList.toggle('on',dark);$('#dmt').textContent=dark?'Light Mode':'Dark Mode';$('#dm .ico').dataset.icon=dark?'sun':'moon';if(iconsReady)refreshIcon();if(imgReady)themeImgs();try{localStorage.setItem('lm-theme',dark?'dark':'light')}catch(e){}}
var iconsReady=false,imgReady=false;
async function refreshIcon(){const el=$('#dm .ico');el._b=await ok(IC+el.dataset.icon+'.svg');sync()}
try{if(localStorage.getItem('lm-theme')==='dark')setTheme(true)}catch(e){}
$('#dm').onclick=e=>{e.preventDefault();setTheme(document.documentElement.dataset.theme!=='dark')};


/* ================= AUTO-LOAD ICON & ASET dari folder assets/ (jika file ada) ================= */
const IC='assets/icons/';
const ok=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(1);i.onerror=()=>r(0);i.src=u});
const ICONS=$$('[data-icon]');
/* pilih file: menu aktif -> nama-active.svg (jika ada), selain itu nama.svg (jika ada) */
function sync(){ICONS.forEach(el=>{const n=el.dataset.icon,on=el.closest('a.on'),f=(on&&el._a)?n+'-active':(el._b?n:null);let im=$('img',el);
 if(!f){im&&im.remove();el.classList.remove('has');return}
 if(!im){im=new Image();im.alt='';el.appendChild(im)}
 const u=IC+f+'.svg';if(im.getAttribute('src')!==u)im.src=u;el.classList.add('has')})}
Promise.all(ICONS.map(async el=>{const n=el.dataset.icon;el._b=await ok(IC+n+'.svg');el._a=el.closest('.nav')?await ok(IC+n+'-active.svg'):0})).then(()=>{sync();iconsReady=true});

/* ================= DELIVERY PERFORMANCE: ganti wilayah (peta + pin) ================= */
const MAPS='assets/maps/';           // taruh gambar peta di folder ini
const MAPBG=`<svg class="mbg" viewBox="0 0 1057 545" preserveAspectRatio="none"><path d="M0 70Q120 40 260 120L330 330Q150 420 0 380Z" fill="#cfe7c6"/><path d="M0 380Q200 330 330 440L420 545H0Z" fill="#d6ebcd"/><path d="M700 330Q900 280 1057 330V545H640Z" fill="#d3e9ca"/><path d="M840 0H1057V230Q930 160 840 60Z" fill="#d9ecd1"/><path d="M420 0H700L692 45Q640 62 590 48Q520 64 468 52Z" fill="#8fd3e8"/><path d="M1000 470H1057V545H985Z" fill="#8fd3e8"/><g fill="none" stroke="#c9d3e3"><path d="M300 160Q400 250 380 330M520 110Q560 200 520 300M610 100Q640 220 600 330M400 180Q500 220 640 190M380 260H700M450 330Q560 380 700 340"/></g><g fill="none" stroke="#a9b8cf" stroke-width="2.2"><path d="M0 150Q200 190 330 235T520 190 700 150 830 215 1057 260"/><path d="M280 255Q340 150 440 110T640 70 800 170"/><path d="M335 215Q380 340 520 340T700 270"/><path d="M450 120Q430 250 480 380T440 545"/><path d="M700 150Q760 260 700 380T740 545"/><path d="M330 330Q480 300 600 335T820 330"/></g></svg>`;                // ilustrasi cadangan kalau gambar peta belum ada
/* Urutan = urutan tombol panah (kiri -> kanan). p=Pick Up, t=In Transit, s=Stationary, d=Delayed, h=Hub
   Koordinat [x,y] diambil dari desain (area peta 704x363 mulai di x12,y50) */
const REGIONS=[
{name:'North Sumatra',map:'north-sumatra.png',
 p:[[366,87],[300,108],[324,114],[317,121],[359,110],[385,118],[378,127],[384,97],[437,172],[433,214],[400,236],[424,233],[410,260],[442,276],[456,268],[411,308],[438,312],[459,331]],
 t:[[350,92],[358,100],[345,118],[332,122],[370,137],[372,155],[404,160],[408,162],[404,168],[423,185],[485,261],[497,280],[386,274],[430,278],[448,289],[412,306],[432,308],[430,334]],
 s:[[406,137],[408,148]],d:[[363,166],[484,208],[424,351]],h:[[425,140]]},
{name:'South Sumatra',map:'south-sumatra.png',
 p:[[366,162],[372,196],[380,208],[447,217],[376,237],[449,253],[366,270],[324,266],[427,272],[333,293],[343,306],[329,349],[427,294],[462,335],[444,342],[473,325]],
 t:[[357,126],[343,148],[359,188],[358,209],[396,196],[414,210],[400,231],[387,250],[379,268],[337,271],[400,269],[447,270],[396,297],[453,295],[487,307],[475,336],[338,327],[376,327],[359,310],[310,302],[443,298]],
 s:[[296,306],[322,300],[326,300],[433,320],[438,312]],d:[[351,258],[390,315],[487,330]],h:[[314,314],[424,315]]},
{name:'Banten',map:'banten.png',
 p:[[403,103],[410,125],[460,113],[472,111],[478,111],[462,129],[444,150],[420,166],[395,162],[353,255],[389,239],[437,241],[459,241],[437,264],[458,282],[518,129],[557,155],[511,173],[491,185],[508,187],[530,261],[560,296],[573,311],[586,295],[613,282],[616,257],[664,290],[431,202],[473,210]],
 t:[[497,110],[501,136],[410,146],[395,193],[369,208],[407,216],[410,242],[454,220],[468,230],[470,242],[476,241],[497,254],[455,157],[437,168],[471,193],[506,203],[520,222],[560,210],[576,247],[573,249],[558,257],[554,286],[601,299],[481,314],[524,175],[463,175]],
 s:[[442,102],[453,174],[484,152],[462,188]],d:[[537,170],[594,175],[587,247],[647,267]],h:[[450,95],[480,158],[451,184],[530,202]]},
{name:'Jakarta',map:'dki-jakarta.png',
 p:[[227,72],[261,76],[289,70],[240,121],[215,128],[288,103],[306,148],[283,155],[350,86],[403,81],[421,65],[460,113],[476,113],[441,138],[415,128],[397,131],[371,104],[340,127],[348,175],[403,233],[431,229],[441,187],[469,181],[219,211],[254,206],[299,264],[292,290],[249,122],[368,103]],
 t:[[311,73],[331,92],[383,90],[260,125],[293,125],[316,113],[329,155],[318,185],[320,230],[314,208],[327,176],[269,174],[239,184],[352,217],[367,199],[400,207],[431,206],[452,166],[470,146],[491,150],[497,109],[438,128],[390,133],[377,152],[501,190],[522,174],[475,192],[379,252],[348,279],[372,115],[281,148],[389,115]],
 s:[[361,153],[374,140],[396,160],[407,159],[437,102]],d:[[212,97],[219,160],[474,69],[537,171]],h:[[255,103],[303,84],[341,112],[404,103],[439,93],[357,145],[402,154]]},
{name:'West Java',map:'west-java.png',
 p:[[295,91],[339,108],[324,117],[309,160],[326,152],[385,90],[403,101],[421,75],[413,92],[444,78],[464,98],[491,77],[490,118],[480,150],[563,98],[565,134],[541,174],[587,172],[610,181],[586,187],[601,223],[595,243],[473,253],[432,247],[357,272],[370,190],[378,214],[379,232],[404,152],[458,203],[500,333],[513,329],[527,324],[545,326],[561,304],[573,342],[605,351],[543,339],[341,152],[433,213]],
 t:[[315,87],[318,113],[352,125],[341,153],[379,160],[383,198],[397,130],[432,100],[455,137],[510,77],[494,148],[517,150],[531,89],[510,177],[623,181],[601,203],[517,267],[507,249],[395,240],[407,263],[367,252],[452,265],[469,277],[573,329],[583,308],[527,345]],
 s:[[300,130],[332,220],[364,228],[633,247],[470,342]],d:[[354,147],[399,187],[450,148],[505,194]],h:[[302,135],[346,227],[622,242],[465,339]]},
{name:'Central Java',map:'central-java.png',
 p:[[263,143],[243,170],[248,159],[227,160],[262,263],[179,286],[165,218],[105,267],[127,267],[104,288],[210,236],[250,318],[272,293],[331,311],[336,229],[374,238],[392,225],[394,200],[404,152],[409,172],[434,248],[433,265],[470,185],[481,153],[494,164],[521,155],[541,173],[563,100],[491,119],[475,321],[485,314],[492,290],[543,293],[408,269],[467,76],[493,78]],
 t:[[187,215],[188,240],[145,264],[277,260],[241,293],[225,282],[318,331],[294,313],[371,268],[390,270],[400,240],[457,119],[455,136],[453,185],[455,95],[510,76],[527,90],[498,148],[515,149],[514,178],[507,250],[518,268],[504,318],[527,334],[415,162],[437,160],[472,157],[470,275],[464,263],[447,265],[432,273],[342,230]],
 s:[[170,263],[356,222]],d:[[225,276],[399,188],[507,194],[449,150]],h:[[166,259],[360,217],[432,198],[457,172]]},
{name:'Yogyakarta',map:'yogyakarta.png',
 p:[[327,83],[297,113],[273,115],[267,147],[287,177],[272,181],[298,175],[317,161],[333,153],[353,159],[340,177],[326,200],[309,199],[318,182],[327,205],[373,213],[216,213],[191,212],[145,211],[132,232],[125,238],[109,226],[193,236],[253,230],[193,288],[275,275],[238,296],[366,222]],
 t:[[286,91],[323,96],[307,111],[279,155],[261,165],[245,181],[272,185],[289,197],[303,219],[265,212],[231,212],[166,213],[154,236],[402,206],[414,226],[346,223],[366,234],[237,265],[255,276],[244,278],[238,290],[270,287],[215,295]],
 s:[[237,127],[222,130],[222,157]],d:[[277,74],[294,146],[309,159]],h:[[245,128]]},
{name:'East Java',map:'east-java.png',
 p:[[265,106],[483,100],[408,114],[343,138],[351,153],[364,155],[311,167],[141,153],[167,153],[143,176],[166,194],[211,191],[258,215],[281,218],[353,212],[244,238],[212,268],[236,268],[259,294],[303,303],[348,312],[372,278],[375,293],[325,262],[131,310],[498,296],[523,296],[500,319],[565,306],[306,310],[484,99]],
 t:[[315,109],[457,112],[476,123],[282,124],[289,147],[329,127],[334,147],[184,153],[205,166],[131,193],[156,233],[167,275],[240,196],[272,205],[324,217],[312,247],[352,192],[353,239],[354,252],[379,285],[333,303],[310,332],[332,347],[208,316],[232,298],[190,310],[540,296],[561,309],[595,337],[629,349],[347,256],[330,267],[148,288]],
 s:[[318,96],[312,125],[286,198],[362,238],[108,258],[137,261],[335,302]],d:[[220,220],[311,224],[182,299],[311,347],[575,361]],h:[[307,117],[285,190],[375,238],[123,267],[329,291]]},
{name:'Bali',map:'bali.png',
 p:[[178,162],[213,147],[200,168],[194,176],[463,186],[518,193],[474,206],[520,209],[464,226],[488,229],[409,254],[423,263],[434,265],[443,265],[486,281],[506,272],[473,306],[435,314],[421,299],[522,264]],
 t:[[234,152],[222,172],[527,166],[551,165],[533,211],[515,222],[421,247],[419,266],[463,257],[489,257],[427,290],[463,285],[453,311],[451,337]],
 s:[[434,277],[417,300]],d:[[481,139],[421,226],[531,270],[464,331]],h:[]}
];
let ri=3,rBusy=false;                 // 3 = DKI Jakarta (tampilan awal)
$('#map').insertAdjacentHTML('afterbegin',MAPBG);
/* gambar peta: crossfade; kalau file belum ada, ilustrasi cadangan yang tampil */
function setMapImg(file){const m=$('#map'),old=$$('.mapimg',m),url=MAPS+file;
 ok(url).then(has=>{if(!has){old.forEach(o=>o.remove());m.classList.remove('img');return}
  const n=document.createElement('div');n.className='mapimg';n.style.backgroundImage=`url("${url}")`;$('.mbg',m).after(n);m.classList.add('img');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{n.style.opacity=1;setTimeout(()=>old.forEach(o=>o.remove()),650)}))})}
function buildPins(R,first){const m=$('#map');let n=0,seed=R.name.length*97+13;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280,pos=([x,y])=>`left:${((x-12)/7.04).toFixed(2)}%;top:${((y-50)/3.63).toFixed(2)}%`;
 ['p','t','d','s'].forEach(k=>R[k].forEach(c=>{const e=document.createElement('i');e.className='pin '+k;e.style.cssText=pos(c)+`;--r:${Math.floor(rnd()*8)*45}deg;animation-delay:${(first?.8:.1)+n++*.012}s,${rnd()*3}s`;m.appendChild(e)}));
 R.h.forEach((c,i)=>{const e=document.createElement('i');e.className='hub';e.textContent='Hub';e.style.cssText=pos(c)+`;animation-delay:${(first?1.3:.5)+i*.08}s`;m.appendChild(e)})}
function showRegion(i,first){const R=REGIONS[i],m=$('#map'),nm=$('#rname');
 nm.style.opacity=0;setTimeout(()=>{nm.textContent=R.name;nm.style.opacity=1},first?0:180);
 $$('.pin,.hub',m).forEach(e=>e.classList.add('out'));
 setMapImg(R.map);
 setTimeout(()=>{$$('.pin,.hub',m).forEach(e=>e.remove());buildPins(R,first)},first?0:320)}
function stepRegion(d){if(rBusy)return;rBusy=true;ri=(ri+d+REGIONS.length)%REGIONS.length;showRegion(ri);setTimeout(()=>rBusy=false,900)}
$('#mprev').onclick=()=>stepRegion(-1);$('#mnext').onclick=()=>stepRegion(1);
showRegion(ri,true);

/* ================= DATA KENDARAAN (Fleet & Drivers) ================= */
/* [plat, tipe, unit, engine, power, dimensi, kapasitas, international?]  gambar: assets/fleet/<plat-huruf-kecil>.png */
const VEH=[
['TRCK-02','Pick Up Bak','Suzuki New Carry 1.5 FD (2024)','1.462cc K15B-C 4-Cyl DOHC','97 PS @ 5.600 rpm • Torsi 135 Nm','200 × 160 × 120 cm','800kg'],
['TRCK-06','Motorcycle','Yamaha NMAX 125 (2025)','125cc Blue Core 4-Valve VVA','12.1 HP @ 8.000 rpm • 11.2 Nm','40 × 35 × 30 cm','20kg'],
['TRCK-01','Blind Van','VAN-01 • Fiat Ducato (2014)','2.3L 4-Silinder Turbo Diesel','130 HP @ 3.600 rpm • Torsi 320 Nm','267 × 187 × 166 cm','1400kg'],
['TRCK-08','Fuso Box','Isuzu FTR 5.2 Box Truck (2024)','5.193cc 4HK1-TC 4-Cyl Diesel','215 HP @ 2.400 rpm • Torsi 705 Nm','570 × 250 × 250 cm','8000kg'],
['TRCK-09','Open Cargo','Isuzu Elf NHR 55 CDE (2015)','2.771cc 4JB1-TC Turbo Diesel','00 PS @ 3.400 rpm • Torsi 220 Nm','310 × 170 × 170 cm','2000kg'],
['TRCK-03','CDD Box','Mitsubishi Canter FE 74 (2024)','3.907cc 4D34 Turbo Intercooler','136 PS @ 2.500 rpm • Torsi 370 Nm','450 × 200 × 200 cm','5000kg'],
['TRCK-04','CDD Reefer','Hino Dutro 136 HD Reefer (2024)','4.009cc NO4C-WY Turbo Diesel','136 PS @ 2.500 rpm • Torsi 390 Nm','420 × 195 × 190','4500kg'],
['TRCK-07','MPV / Car','Innova Zenix Hybrid (2024)','1.987cc M20A-FXS 4-Cyl Hybrid','186 PS (Combined) • Torsi 187 Nm','175 × 100 × 85 cm','200kg'],
['TRCK-13','MPV / Car','Toyota Calya 1.2 G (2024)','1.197cc 3NR-VE 4-Cyl Dual VVT-i','88 PS @ 6.000 rpm • Torsi 108 Nm','165 × 95 × 80 cm','150kg'],
['TRCK-10','Tronton Box','Hino Ranger FL 260 Box (2025)','7.684cc J08E-WD 6-Cyl Turbo','260 PS @ 2.500 rpm • Torsi 745 Nm','960 × 240 × 240 cm','18000kg'],
['TRCK-05','Semi-Trailer','Hino 700 + 40ft Box (2025)','12.913cc E13C 6-Cyl Turbo','410 PS @ 1.800 rpm • Torsi 1.863 Nm','1.200 × 245 × 260 cm','28000kg'],
['TRCK-11','Heavy Reefer','Scania S500 + 40ft Reefer (2025)','12.742cc DC13 6-Cyl Turbo Diesel','500 HP @ 1.900 rpm • Torsi 2.550 Nm','310 × 170 × 170 cm','32000kg'],
['TRCK-14','Air Cargo','Boeing 777F Freighter (2024)','2× GE90-110B1L Turbofan','110.760 lbf Thrust / Engine','27 Main Deck Pallets (653 m³)','102000kg',1],
['TRCK-15','20ft Container','20ft Standard Dry Container','N/A (ISO Intermodal Unit)','N/A (Crane / Trailer Handled)','590 × 235 × 239 cm','28200kg',1],
['TRCK-12','Cargo Rail','PPCW Flat Wagon + 40ft ISO (2024)','N/A (Towed Wagon)','N/A (Locomotive Driven)','1.203 × 235 × 239 cm','42000kg',1]];
/* posisi & ukuran gambar tiap kendaraan: [mulai dari kiri (% lebar kartu), tinggi (% lebar kartu), geser ke kanan opsional (% lebar kartu)] — disesuaikan dengan desain */
const VIMG={'TRCK-02':[45.5,30.6],'TRCK-06':[40,37,0],'TRCK-01':[46.7,30],'TRCK-08':[45,35],'TRCK-09':[36.5,31],'TRCK-03':[46.9,33.7],'TRCK-04':[45,35.6],'TRCK-07':[46,30],'TRCK-13':[46.6,29.5],'TRCK-10':[41,34],'TRCK-05':[42,33],'TRCK-11':[42,33],'TRCK-14':[43,31],'TRCK-15':[45,32],'TRCK-12':[42,34]};
let vMode='Domestic',vQ='';
function renderVehicles(anim){const g=$('#vgrid'),q=vQ.trim().toLowerCase();
 const L=VEH.filter(v=>(vMode==='International')===!!v[7]&&(!q||v.slice(0,3).join(' ').toLowerCase().includes(q)));
 g.classList.toggle('noanim',!anim);
 g.innerHTML=L.length?L.map((v,i)=>`<article class="vc" style="--i:${i};--il:${(VIMG[v[0]]||[47,30.5])[0]}%;--ih:${(VIMG[v[0]]||[47,30.5])[1]}cqw;--ix:${(VIMG[v[0]]||[])[2]||0}cqw"><div class="vi"><div><span>Unit Types</span><b>${v[2]}</b></div><div><span>Engine</span><b>${v[3]}</b></div><div><span>Power</span><b>${v[4]}</b></div><div><span>Capacity &amp; Dimensions</span><b>${v[5]}</b></div></div><div class="vt"><span class="av2">Available</span><em>${v[1]}</em></div><div class="vimg"><img src="assets/fleet/${v[0].toLowerCase()}.png" data-b="assets/fleet/${v[0].toLowerCase()}" alt="" onerror="this.remove()"></div><div class="vp"><b>${v[0]}</b><small>Capacity - ${v[6]}</small></div></article>`).join(''):'<p class="none">Vehicle not found</p>';themeImgs(g)}
/* dropdown Domestic / International */
const dd=$('#dd');
$('#ddb').onclick=e=>{e.stopPropagation();dd.classList.toggle('open')};
document.addEventListener('click',()=>dd.classList.remove('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')dd.classList.remove('open')});
$$('.ddm a').forEach(a=>a.onclick=()=>{if(vMode===a.dataset.v)return;vMode=a.dataset.v;$('#ddl').textContent=vMode;$$('.ddm a').forEach(x=>x.classList.toggle('cur',x===a));
 const g=$('#vgrid');g.classList.add('fade');setTimeout(()=>{renderVehicles(true);g.classList.remove('fade')},180)});
$('#vq').oninput=e=>{vQ=e.target.value;renderVehicles(false)};

/* ================= ROUTER SIDEBAR (Dashboard / Fleet & Drivers / halaman lain) ================= */
const MI=$$('.nav>a:not(#dm),.nav>.grp>a'),TITLES={dash:'Dashboard',fleet:'Fleet & Drivers',ship:'Shipments & Deliveries',wh:'Warehouse & Hub Ops',rz:'Route & Zone Planing',an:'Analytics / Reports',tm:'Team & Roles',hp:'Help & Support',se:'Settings'};let curView='dash';
function showView(v,label){const id=TITLES[v]?'v-'+v:'v-soon',vw=$('#'+id);
 $$('.page').forEach(x=>x.hidden=x.id!==id);
 if(v!=='fleet'&&v!=='ship')setTitle(label||TITLES[v]);
 if(v==='wh')initWh();
 if(v==='rz')initRz();
 if(v==='an')initAn();
 if(v==='tm')initTm();
 if(v==='hp')initHp();
 if(v==='se')initSe();
 $$('.rv',vw).forEach(e=>{e.style.animation='none';e.offsetHeight;e.style.animation=''});
 $$('[data-count]',vw).forEach(count);
 if(v==='fleet')showSub(curSub);
 if(v==='ship')showShip(curShip);
 window.scrollTo({top:0,behavior:'smooth'})}
MI.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const wasOn=a.classList.contains('on'),g=a.closest('.grp');
 MI.forEach(x=>x.classList.remove('on'));a.classList.add('on');
 $$('.grp').forEach(x=>{if(x!==g)x.classList.remove('open')});
 if(g)g.classList.toggle('open',wasOn?!g.classList.contains('open'):true);
 if(!wasOn){curView=a.dataset.view||'soon';showView(curView,a.textContent.trim())}
 setTimeout(sync)}));
$$('.sub a').forEach(x=>x.addEventListener('click',e=>{e.preventDefault();$$('a',x.closest('.sub')).forEach(y=>y.classList.remove('cur'));x.classList.add('cur')}));

/* ================= FLEET & DRIVERS: sub-halaman (All Vehicles / Active Trips) ================= */
let curSub='all';
/* judul halaman per sub-menu Fleet & Drivers (ganti kalau mau judul lain) */
const SUBT={all:'All Vehicles',trips:'Active Trips / On-Duty',ver:'Drivers Verifications',maint:'Maintenance & Repairs'};
/* judul diganti dengan elemen <h1> baru (tanpa fade opacity) supaya browser selalu menggambar ulang teksnya dari nol */
function setTitle(txt){const t=$('#ttl');if(t.textContent===txt)return;const n=t.cloneNode(false);n.textContent=txt;t.replaceWith(n)}
function showSub(n){curSub=n;const m={all:'fl-all',trips:'fl-trips',ver:'fl-ver',maint:'fl-mt'};
 ['fl-all','fl-trips','fl-ver','fl-mt','fl-soon'].forEach(id=>$('#'+id).hidden=id!==m[n]);
 const sec=$('#'+m[n]);sec.style.animation='none';sec.offsetHeight;sec.style.animation='';
 setTitle(SUBT[n]);
 if(n==='all')renderVehicles(true);if(n==='trips')initTrips();if(n==='ver')initVer();if(n==='maint')initMaint()}
$$('.sub a[data-sub]').forEach(x=>x.addEventListener('click',()=>showSub(x.dataset.sub)));

/* ================= ACTIVE TRIPS / ON-DUTY ================= */
function regIcons(root){for(let i=ICONS.length-1;i>=0;i--)if(!document.contains(ICONS[i]))ICONS.splice(i,1);
 $$('[data-icon]',root).forEach(el=>{if(ICONS.includes(el))return;ICONS.push(el);ok(IC+el.dataset.icon+'.svg').then(b=>{el._b=b;sync()})})}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}
const slug=x=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* Opsional per fleet (posisi marker dihitung untuk gambar peta rasio ~1,87-1,99): mk=[[x%,y%,arah°] untuk zoom 100/75/50; arah: 0=atas, 90=kanan, 180=bawah, 270=kiri], route=path SVG (viewBox 870x437) untuk zoom 50, dest=[x,y] pin tujuan di zoom 50.
   DATA CONTOH — ganti dengan data asli / API. Urutan daftar = urutan di ORDER (tetap, tidak pindah saat diklik).
   st: p=Pick Up, t=In Transit | a/b: [kode, kota, bendera?] | t: [jam berangkat, jam tiba] | p: progres %
   d: [nama driver, ID, sejak, peran (opsional, default Driver)] | v: [merk, model, plat, muatan %, bahan bakar, isi tangki L, kapasitas L, [lat, lng, km/jam]] | rl: nama jalan di zoom 50% */
const TR=[
{k:'01',plate:'TRCK-01',vid:'#7166512342',st:'p',a:['GDS','Gading Serpong, Tangerang Selatan'],b:['TJP','Tanjung Priok, Jakarta'],t:['8.30 AM','10.10 AM'],p:78,d:['Arthur Vance','IND201',2019],v:['fiat','Fiat Ducato (2014)','B 9012 KTS',96,'Dex (CN53)',88,90,[-6.905586,109.080352,71]],rl:'',mk:[[47,41.2,135],[55.9,46,135],[32.3,35.1,90]],route:'M284 155 L303 161 L333 158 L363 152 L378 149 L393 155 L423 152 L453 147 L478 144 L481 186 L515 185',dest:[516,185]},
{k:'08',plate:'TRCK-08',vid:'#457879576',st:'p',a:['TNG','Tanggerang, Banten'],b:['BDG','Bandung, Jawa Barat'],t:['7.30 AM','11.10 AM'],p:47,d:['Ian Callahan','IN0333',2019],v:['isuzu','Isuzu FTR 5.2 Box Truck (2024)','I 1234 CBA',81,'Bio Solar (CN48)',95,200,[-6.905586,109.080352,68]],rl:'',mk:[[42.4,42.7,280],[51.8,59.8,285],[60.8,59.5,186]],route:'M528 262 L548 290 L566 316 L572 332 L592 338 L612 354 L625 362',dest:[625,362]},
{k:'14',plate:'TRCK-14',vid:'#7453321657',st:'t',a:['JKT','Jakarta, IND','🇮🇩'],b:['LND','London, UK','🇬🇧'],t:['8.35 PM','11.30 AM'],p:3,intl:1,d:['Elias Hart','INT100',2016,'Pilot'],v:['boeing','Boeing 777F Freighter (2014)','PK-LMV',86,'Avtur (Jet A-1)',177.099,181.280,[-6.905586,109.080352,890]],rl:'',mk:[[47.2,40.1,310],[52.1,48.7,315],[58.8,49.8,328]],route:'M283 5 L414 121 L473 162 L511 218'},
{k:'05',plate:'TRCK-05',vid:'#9988785611',st:'t',a:['SMG','Semarang, Jawa Tengah'],b:['BDG','Bandung, Jawa Barat'],t:['1.30 AM','10.25 AM'],p:81,d:['Gavin Bennett','IND321',2018],v:['hino','Hino 700 + 40ft Box','H 1234 ABC',77,'Bio Solar (CN48)',250,480,[-6.905586,109.080352,60]],rl:'Tol Rd Pejagan - Pemalang',mk:[[66.1,53.1,315],[62,36.2,310],[63.8,45.8,303]]},
{k:'09',plate:'TRCK-09',vid:'#2333210981',st:'t',a:['CBB','Cibubur, Jakarta'],b:['CBN','Cibinong, Bogor'],t:['8.45 AM','09.45 AM'],p:94,d:['Felix Mercer','IND233',2021],v:['isuzu','Isuzu Elf NHR 55 CDE (2015)','B 7781 CDE',71,'Bio Solar (CN48)',31,75,[-6.3721,106.8944,70]],rl:'',mk:[[50.1,55,180],[54.5,40.5,180],[66.9,20.4,185]],route:'M582 90 L580 113 L578 132 L573 151 L568 170 L565 188 L557 207 L547 226 L537 245 L527 264 L517 283 L509 298 L504 303 L496 296 L489 292 L479 291',dest:[473,298]},
{k:'10',plate:'TRCK-10',vid:'#7453321657',st:'t',a:['TNG','Tanggerang, Banten'],b:['SBY','Surabaya, Jawa Timur'],t:['8.30 PM','11.50 AM'],p:22,d:['Marco Santoso','IND245',2017],v:['hino','Hino Ranger FL 260 Box (2025)','L 2290 TNG',66,'Bio Solar (CN48)',140,200,[-6.7421,108.1135,64]],rl:'',mk:[[47.9,46.2,135],[46.6,41.9,135],[48.6,42.7,140]],route:'M422 187 L430 204 L456 225 L471 229 L498 242 L515 245 L519 262 L572 306 L596 314 L652 316 L672 313 L680 318 L706 316 L708 299 L747 300 L787 292 L804 275 L850 280 L867 288 L890 299' },
{k:'04',plate:'TRCK-04',vid:'#3444567811',st:'t',a:['SDR','Sudirman, Jakarta'],b:['THA','Thamrin, Jakarta'],t:['9.05 AM','9.58 AM'],p:68,d:['Dimas Prakoso','IND256',2022],v:['hino','Hino Dutro 136 HD Reefer (2024)','B 3340 SDR',49,'Bio Solar (CN48)',44,100,[-6.2088,106.8201,70]],rl:'',mk:[[48.4,64.5,340],[47.3,48.4,340],[43.7,79.6,340]],route:'M380 348 L376 331 L370 324 L364 290 L364 221 L367 213 L370 182 L382 185 L395 199',dest:[396,200]},
{k:'11',plate:'TRCK-11',vid:'#3211209876',st:'t',a:['BNY','Banyuwangi, Jawa Timur'],b:['SKB','Sukabumi, Jawa Barat'],t:['2.45 AM','1.45 PM'],p:53,d:['Hendra Wijaya','IND267',2015],v:['scania','Scania S500 + 40ft Reefer (2025)','N 8821 BNY',88,'Bio Solar (CN48)',310,450,[-7.4421,110.1822,68]],rl:'', mk:[[47.2,33.5,25],[47.8,29.7,25],[46.5,49.2,25]],route:'M404 215 L415 202 L412 185 L390 165 L342 132 L334 113 L322 106 L307 103 L292 108 L274 91 L235 89 L216 85 L206 77 L206 60 L203 56 L155 37 L146 39 L139 53 L121 52 L99 35 L94 17 L83 9 L63 9 L28 20 L6 15 L-10 15'},
{k:'15',plate:'TRCK-15',vid:'#5555123453',st:'t',a:['JKT','Jakarta, IND','🇮🇩'],b:['TKY','Tokyo, JPN','🇯🇵'],t:['7.35 PM','10.30 AM'],p:29,intl:1,img:'trck-15',d:['Kenji Watanabe','INT208',2018, 'Cargo Supervisor'],v:['container','20ft Standard Dry Container','CNTR 884120',92,'N/A',0,0,[-6.1052,106.8795,0]],rl:'', mk:[[30.3,72,60],[50.1,46.1,60],[36.1,57.8,60]],route:'M314 259 L325 260 L453 282 L501 186 L554 149 L581 126 L648 3 L653 -8'},
{k:'07',plate:'TRCK-07',vid:'#4566716541',st:'t',a:['BGR','Bogor, Jawa Barat'],b:['HRM','Harmoni, Jakarta'],t:['3.35 PM','6.30 AM'],p:38,d:['Rizky Pratama','IND278',2023],v:['toyota','Innova Zenix Hybrid (2024)','B 1707 RPT',34,'Pertamax (RON 92)',28,52,[-6.5971,106.8060,102]],rl:'', mk:[[45.7,37.8,35],[49.7,55.3,35],[53,67.5,35]],route:'M461 295 L464 278 L469 272 L472 242 L455 134 L460 70 L457 64 L451 64 L428 73 L424 68',dest:[423,67]}];
const TK=Object.fromEntries(TR.map(t=>[t.k,t]));
let ORDER=['05','08','14','01','09','10','04','11','15','07'],SEL='05',tripsBound=false,G=null;
const flg=f=>f?`<i class="ft-fl">${f}</i>`:'';
function cardHTML(t,i){return `<div class="ft-c${t.k===SEL?' on':''}" data-k="${t.k}" style="--i:${i}"><div class="ft-ti"><b>${t.plate}</b><span>${t.vid}</span></div><div class="ft-vi"><img src="assets/trips/${t.img||'trck-'+t.k}.png" data-b="assets/trips/${t.img||'trck-'+t.k}" alt="" onerror="this.remove()"></div><span class="ft-pill ${t.st}">${t.st==='p'?'Picked Up':'In Transit'}</span><div class="ft-rt"><div><b>${t.a[0]}${flg(t.a[2])}</b><small>${t.a[1]}</small></div><div class="r"><b>${flg(t.b[2])}${t.b[0]}</b><small>${t.b[1]}</small></div></div><div class="ft-bar"><i data-w="${t.p}%"></i></div><div class="ft-tm"><span>${t.t[0]}</span><em>${t.intl?'INTERNATIONAL':'DOMESTIC'}</em><span>${t.t[1]}</span></div></div>`}
function initTrips(){$('#ftl').innerHTML=ORDER.map((k,i)=>cardHTML(TK[k],i)).join('')+'<button class="ft-more" id="ftmo">More Fleet</button>';themeImgs($('#ftl'));
 setTimeout(()=>$$('.ft-bar i').forEach((b,i)=>setTimeout(()=>b.style.width=b.dataset.w,i*80)),350);
 if(!tripsBound){tripsBound=true;bindTrips()}
 showTrip(SEL,false)}
function pickTrip(k){if(k===SEL)return;SEL=k;$$('.ft-c').forEach(c=>c.classList.toggle('on',c.dataset.k===k));themeImgs($('#ftl'));showTrip(k,true)}
function showTrip(k,anim){const t=TK[k],pans=[$('#ftd'),$('#ftv')],go=()=>{drvHTML(t);vehHTML(t);setMapTrip(t)};
 if(anim){pans.forEach(p=>p.classList.add('sw'));setTimeout(()=>{go();pans.forEach(p=>p.classList.remove('sw'))},220)}else go()}
const DOCS=['National - ID','Driving Licence','SLA Document'];
function drvHTML(t){const [n,id,sn]=t.d,box=$('#ftd');
 box.innerHTML=`<div class="ft-dh"><div class="ft-av2"><img src="assets/avatars/${slug(n)}.jpg" alt="" onerror="this.remove()"><i></i></div><div><b>${n}</b><small>${t.d[3]||'Driver'}</small></div><button class="ft-info" aria-label="Info"><span class="ico sm" data-icon="info"></span></button></div><div class="ft-ln"><span class="ico sm" data-icon="id-user"></span>ID - ${id}</div><div class="ft-ln"><span class="ico sm" data-icon="clock"></span>Since - ${sn}</div><div class="ft-bt"><button class="ft-chat"><span class="ico sm" data-icon="chat"></span>Chat with Driver</button><button class="ft-call"><span class="ico sm" data-icon="phone-gray"></span>Call Driver</button></div><div class="ft-docs">${DOCS.map((d,i)=>`<div class="ft-doc${i?'':' act'}"><span class="ft-di"><span class="ico sm" data-icon="doc"></span></span>${d}<button class="ft-view" data-doc="${d}">View</button></div>`).join('')}</div>`;regIcons(box)}
function vehHTML(t){const [br,model,reg,load,fuel,tank,cap,g]=t.v,box=$('#ftv'),L=n=>n?n.toLocaleString('id-ID')+' L':'N/A';G={lat:g[0],lng:g[1],s:g[2]};
 box.innerHTML=`<div class="ft-tkw"><img src="assets/detail/trck-${t.k}.png" data-b="assets/detail/trck-${t.k}" alt="" onerror="this.remove()"></div><div class="ft-vn"><span class="ft-bl"><img src="assets/brands/${br}.png" alt="" onerror="this.remove()"></span><div><b>${model}</b><small>${reg}</small></div></div><div class="ft-vg"><div><h4><span class="ico sm" data-icon="fuel"></span>Fuel Information</h4><div class="ft-r"><span class="l">Fuel Type</span><em class="ft-fp">${fuel}</em></div><div class="ft-r"><span class="l">In Tank</span><b>${L(tank)}</b></div><div class="ft-r"><span class="l">Tank Capacity</span><b>${L(cap)}</b></div></div><div><h4><span class="ico sm" data-icon="gps"></span>Live GPS</h4><div class="ft-r"><span class="l">Latitude</span><b id="glat">${g[0].toFixed(6)}</b></div><div class="ft-r"><span class="l">Longitude</span><b id="glng">${g[1].toFixed(6)}</b></div><div class="ft-r"><span class="l">Speed</span><b id="gspd">${g[2]} km/h</b></div></div></div>`;
 regIcons(box);themeImgs(box)}
function openDoc(d,t){$('#ftmt').textContent=d+' — '+t.d[0];$('#ftmb').innerHTML=`<img src="assets/docs/${slug(t.d[0])}-${slug(d)}.jpg" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'Document preview'}))">`;$('#ftm').hidden=false}
function bindTrips(){
 $('#ftl').addEventListener('click',e=>{if(e.target.closest('#ftmo')){toast('All fleet loaded');return}const c=e.target.closest('.ft-c');c&&pickTrip(c.dataset.k)});
 $('#ftd').addEventListener('click',e=>{const t=TK[SEL],v=e.target.closest('.ft-view'),r=e.target.closest('.ft-doc');
  if(v){openDoc(v.dataset.doc,t);return}
  if(r){$$('.ft-doc',$('#ftd')).forEach(x=>x.classList.toggle('act',x===r));return}
  if(e.target.closest('.ft-chat'))toast('Opening chat with '+t.d[0]);
  else if(e.target.closest('.ft-call'))toast('Call is unavailable while the driver is on trip');
  else if(e.target.closest('.ft-info'))toast(t.d[0]+' · '+t.v[2])});
 $('#ftx').onclick=()=>$('#ftm').hidden=true;$('#ftm').addEventListener('click',e=>{if(e.target.id==='ftm')$('#ftm').hidden=true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#ftm').hidden=true;$('#ftmap').classList.remove('full')}});
 $('#fts').onclick=()=>{const h=$('.ft-hd');h.classList.toggle('qs');if(h.classList.contains('qs'))$('#ftq').focus();else{$('#ftq').value='';filt('')}};
 $('#ftq').oninput=e=>filt(e.target.value);
 $('#mzp').onclick=()=>zoom(1);$('#mzm').onclick=()=>zoom(-1);
 $('#mlc').onclick=()=>{const mk=$('#ftmk');mk.classList.remove('ping');void mk.offsetWidth;mk.classList.add('ping')};
 $('#mfs').onclick=()=>$('#ftmap').classList.toggle('full');
 let wh=0;$('#ftmap').addEventListener('wheel',e=>{e.preventDefault();if(wh)return;wh=1;setTimeout(()=>wh=0,450);zoom(e.deltaY<0?1:-1)},{passive:false})}
function filt(q){q=q.trim().toLowerCase();$$('.ft-c').forEach(c=>{const t=TK[c.dataset.k],s=(t.plate+t.vid+t.a.join(' ')+t.b.join(' ')).toLowerCase();c.style.display=!q||s.includes(q)?'':'none'})}
/* ---- peta: zoom 100% -> 75% -> 50% ---- */
const ZL=[100,75,50],MKP=[[66,53],[62,36],[64,46]];let zi=0,mapT=null,mapReq=0;const DEF_ROUTE=$('#ftrp').getAttribute('d');
function setMapTrip(t){mapT=t;zi=0;drawMap(true,0);$('#ftrt').textContent=t.rl;
 const ic=$('.ft-ic');ic.style.visibility='hidden';ic.onload=()=>ic.style.visibility='visible';ic.onerror=()=>ic.style.visibility='hidden';ic.style.setProperty('--ir',(t.ir||0)+'deg');ic.src='assets/map-icons/trck-'+t.k+'-map.png'}
function zoom(d){const n=Math.min(2,Math.max(0,zi+d));if(n===zi)return;zi=n;drawMap(false,d)}
function drawMap(first,dir){const m=$('#ftmap'),lv=ZL[zi],req=++mapReq,cand=[`${MAPS}trip-${mapT.k}-${lv}.png`,`${MAPS}trip-${lv}.png`];
 (async()=>{let url=null;for(const u of cand){if(await ok(u)){url=u;break}}if(req!==mapReq)return;
  const old=$$('.ft-ml',m),n=document.createElement('div');n.className='ft-ml';
  if(url)n.style.backgroundImage=`url("${url}")`;else{n.classList.add('fbk');n.innerHTML=MAPBG.replace('class="mbg"','class="ft-fb"');n.style.setProperty('--z',[1,1.7,2.8][zi])}
  n.style.opacity=0;n.style.transform=`scale(${dir<0?1.12:dir>0?.88:1})`;m.insertBefore(n,$('.ft-rs',m));
  requestAnimationFrame(()=>requestAnimationFrame(()=>{n.style.opacity=1;n.style.transform='';setTimeout(()=>old.forEach(o=>o.remove()),650)}))})();
 const mk=$('#ftmk'),P=(mapT.mk&&mapT.mk[zi])||[MKP[zi][0],MKP[zi][1]];mk.style.left=P[0]+'%';mk.style.top=P[1]+'%';mk.style.setProperty('--ar',(P[2]!=null?P[2]:310)+'deg');mk.style.setProperty('--ma',(P[2]!=null?P[2]:303)+'deg');mk.classList.toggle('big',zi===2);
 const rs=$('.ft-rs',m);rs.classList.toggle('show',zi===2);
 const dp=$('#ftdp');dp.classList.remove('on');
 if(zi===2){const p=$('#ftrp');p.setAttribute('d',mapT.route||DEF_ROUTE);const L=p.getTotalLength();if(mapT.dest){dp.setAttribute('transform',`translate(${mapT.dest[0]} ${mapT.dest[1]})`);void dp.getBoundingClientRect();dp.classList.add('on')}p.style.transition='none';p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.getBoundingClientRect();p.style.transition='stroke-dashoffset 1.2s ease .2s';p.style.strokeDashoffset=0}
 $('#ftmz').textContent=lv+'%';$('#mzp').classList.toggle('off',zi===2);$('#mzm').classList.toggle('off',zi===0)}
/* live GPS */
setInterval(()=>{if(!G||$('#fl-trips').hidden)return;G.lat+=(Math.random()-.5)*4e-5;G.lng+=(Math.random()-.3)*4e-5;if(G.s>0)G.s=Math.max(1,Math.round(G.s+(Math.random()-.5)*4));
 const a=$('#glat');if(a){a.textContent=G.lat.toFixed(6);$('#glng').textContent=G.lng.toFixed(6);$('#gspd').textContent=G.s+' km/h'}},1400);

/* ================= GAMBAR KENDARAAN: versi light & dark mode =================
   Light  : assets/fleet/trck-02.png      (dan assets/trips/, assets/detail/, assets/vehicles/)
   Dark   : assets/fleet/trck-02-dark.png (shadow hitam). Kalau file -dark belum ada, versi light tetap dipakai. */
const IMGC={};
function themeImgs(root){root=root||document;const dark=document.documentElement.dataset.theme==='dark';
 const has=u=>IMGC[u]!==undefined?Promise.resolve(IMGC[u]):ok(u).then(r=>IMGC[u]=r);
 $$('img[data-b]',root).forEach(im=>{const b=im.dataset.b,e=im.dataset.e||'png',light=b+'.'+e,d=b+'-dark.'+e,a=b+'-active.'+e,act=!dark&&!!im.closest('.ft-c.on,.mt-c.on'),t=im._t=(im._t||0)+1;
  const set=u=>{if(im._t===t&&im.getAttribute('src')!==u)im.setAttribute('src',u)};
  if(dark)has(d).then(r=>set(r?d:light));else if(act)has(a).then(r=>set(r?a:light));else set(light)})}
imgReady=true;themeImgs();

/* ================= DRIVERS VERIFICATIONS =================
   Gambar yang kamu upload sendiri:
   - Foto driver     : assets/avatars/<nama-driver>.jpg          (mis. gavin-bennett.jpg)
   - Preview dokumen : assets/docs/<nama-driver>-<kode-dokumen>.png  (png / jpg / jpeg / webp)
     kode dokumen    : ktp | stnk-kir | sim-b1 | skck | selfie | bank
     contoh          : assets/docs/gavin-bennett-sim-b1.png */
const VDOC=[['ktp','National ID (KTP)'],['stnk-kir','STNK & KIR'],['sim-b1','SIM B1'],['skck','SKCK'],['selfie','Selfie & Face Match'],['bank','Bank Account']];
const VST={r:'In Review',p:'Pending',n:'Need Revision'};
const VBD={v:'Verified',c:'Check',p:'Pending',n:'Revision'};
/* st: r=In Review, p=Pending, n=Need Revision | hv = kendaraan di header detail (opsional, default = v) | av = nama file foto (opsional) */
const VQ=[
{k:1,n:'Gavin Bennett',v:'Hino 700 + 40ft Box',hv:'Isuzu FTR 5.2 Box Truck',ph:'+62 098-3333-9012',pl:'H 1234 ABC',rg:'6 June',tm:'08.10 Am',st:'r'},
{k:2,n:'Ian Callahan',v:'Isuzu FTR 5.2 Box Truck',ph:'+62 811-2345-6701',pl:'A 1234 CBA',rg:'5 June',tm:'09.20 Am',st:'p'},
{k:3,n:'Elias Hart',v:'Boeing 77F Freighter (2014)',ph:'+44 7700-900-123',pl:'PK-LMV',rg:'3 June',tm:'07.45 Am',st:'p'},
{k:4,n:'Arthur Vance',v:'Fiat Ducato (2014)',ph:'+62 812-7788-4420',pl:'B 9012 KTS',rg:'1 June',tm:'10.05 Am',st:'p'},
{k:5,n:'Felix Mercer',v:'Isuzu Elf NHR 55 CDE (2015)',ph:'+62 813-5521-9034',pl:'B 7781 CDE',rg:'1 June',tm:'08.50 Am',st:'n'},
{k:6,n:'Marco Santoso',v:'Hino Ranger FL 260 Box (2025)',ph:'+62 857-1200-3345',pl:'L 2290 TNG',rg:'1 June',tm:'11.15 Am',st:'p'},
{k:7,n:'Dimas Prakoso',v:'Hino Dutro 136 HD Reefer (2024)',ph:'+62 821-4455-7812',pl:'B 3340 SDR',rg:'1 June',tm:'09.40 Am',st:'n'},
{k:8,n:'Hendra Wijaya',v:'Scania S500 + 40ft Reefer (2025)',ph:'+62 878-9012-3456',pl:'N 8821 BNY',rg:'28 May',tm:'02.30 Pm',st:'p'},
{k:9,n:'Kenji Watanabe',v:'20ft Standard Dry Container',ph:'+62 857-1200-3345',pl:'ONEU 884120 C',rg:'27 May',tm:'01.10 Pm',st:'p'},
{k:10,n:'Rizky Pratama',v:'Innova Zenix Hybrid (2024)',ph:'+62 852-3300-7719',pl:'B 1707 RPT',rg:'27 May',tm:'03.25 Pm',st:'p'}];
const VX=[['SIM B1','Budi S.',12],['KIR','William Marcus',6],['STNK','Thomas Wilson',2],['SIM B2','Andi Pratama',9],['SKCK','Rina Kusuma',14]];
const VM=Object.fromEntries(VQ.map(p=>[p.k,p]));
const VCNT={p:88,r:37,n:17};       /* angka di chip filter (total antrian sebenarnya) */
const VNOTE={};
const VF={f:'all',q:'',sel:1,doc:'sim-b1'};
let vBound=false,vTok=0,vRjT=0;

/* dokumen tiap driver dibuat dari data di atas (ganti dengan API) */
function vHash(n){return [...n].reduce((a,c)=>(a*31+c.charCodeAt(0))%100000,7)}
VQ.forEach(p=>{const h=vHash(p.n),match=90+h%9,kir=5+h%25,bank='BCA ****'+String(1000+h%9000).slice(-4)+' - name matches',up='Uploaded '+p.rg+', waiting review';
 const d={ktp:['Name and Nick match','v'],'stnk-kir':['KIR expires in '+(p.k===1?11:kir)+' days','v'],'sim-b1':['Valid until 21 Dec 2031','c'],skck:[p.k===1?'Uploaded 5 Dec, waiting review':up,'p'],selfie:[match+'% match with KTP photo','v'],bank:[bank,'v']};
 if(p.st==='p'){d.ktp=['Name and Nick match','v'];d['stnk-kir']=[up,'p'];d['sim-b1']=[up,'p'];d.selfie=[match+'% match with KTP photo','v']}
 if(p.st==='n'){d['sim-b1']=['Photo is blurry, please re-upload','n']}
 p.docs=d});

const vAv=p=>`<div class="vf-av${''}"><img src="assets/avatars/${p.av||slug(p.n)}.jpg" alt="" onerror="this.remove()"></div>`;
const vVis=()=>{const q=VF.q.trim().toLowerCase();return VQ.filter(p=>!p.gone&&(VF.f==='all'||p.st===VF.f)&&(!q||(p.n+' '+p.v+' '+p.pl).toLowerCase().includes(q)))};

function vChips(){const all=VCNT.p+VCNT.r+VCNT.n,fmt=n=>n>99?'99+':n;
 $('#vfc').innerHTML=[['all','All',fmt(all)],['p','Pending',VCNT.p],['r','In Review',VCNT.r],['n','Revision',VCNT.n]].map(c=>`<button class="vf-chip${VF.f===c[0]?' on':''}" data-f="${c[0]}">${c[1]} ${c[2]}</button>`).join('')}
function vQueue(anim){const L=vVis(),box=$('#vfl');
 box.innerHTML=(L.length?L.map((p,i)=>`<div class="vf-c${p.k===VF.sel?' on':''}" data-k="${p.k}" style="--i:${anim?i:0}">${vAv(p)}<div class="nm">${p.n}</div><span class="vf-qs ${p.st}">${VST[p.st]}</span><div class="ve">${p.v}</div><div class="vf-cf"><b>Registered ${p.rg}</b><span>${p.pl}</span></div></div>`).join('')+'<button class="vf-more" id="vfmo">More Verification</button>':'<p class="vf-none">No verification found</p>')}
function vExp(){$('#vfx').innerHTML=VX.map((x,i)=>`<div class="vf-xi"><div><b>${x[0]} - ${x[1]}</b><small>Expires in ${x[2]} days</small></div><button class="vf-rm" data-i="${i}">Remind</button></div>`).join('')}

function vHead(p){return `${vAv(p).replace('vf-av','vf-av lg')}<div class="vf-hi"><b>${p.n}</b><small>${p.hv||p.v} - ${p.ph} - ${p.pl} - Registered ${p.rg}, ${p.tm}</small></div><span class="vf-hs ${p.st}">${VST[p.st]}</span>`}
function vList(p,anim){return VDOC.map(([c,t],i)=>{const [sub,s]=p.docs[c];return `<div class="vf-k${c===VF.doc?' on':''}" data-d="${c}" style="--i:${anim?i:0}"><div><b>${t}</b><small>${sub}</small></div><span class="vf-b ${s}">${VBD[s]}</span></div>`}).join('')}
function vPrev(p,anim){const code=VF.doc,title=VDOC.find(d=>d[0]===code)[1],base=`assets/docs/${p.av||slug(p.n)}-${code}`,box=$('#vfpi'),tok=++vTok;
 $('#vfpt').textContent=title+' - '+p.n;
 if(anim)box.classList.add('sw');
 (async()=>{let url=null;for(const e of['png','jpg','jpeg','webp']){if(await ok(base+'.'+e)){url=base+'.'+e;break}}
  if(tok!==vTok)return;p._url=url;
  box.innerHTML=url?`<img src="${url}" alt="${title}">`:`<div class="vf-up"><span>Upload ${title} here</span><code>${base}.png</code></div>`;
  requestAnimationFrame(()=>box.classList.remove('sw'))})()}
function vDetail(anim){const p=VM[VF.sel],box=$('#vfd');
 const go=()=>{
  if(!p){$('#vfh').innerHTML='<p class="vf-empty">Verification queue is empty</p>';$('#vfk').innerHTML='';$('#vfpi').innerHTML='';$('#vfpt').textContent='';box.classList.add('empty');return}
  box.classList.remove('empty');
  $('#vfh').innerHTML=vHead(p);$('#vfk').innerHTML=vList(p,anim);$('#vfn').value=VNOTE[p.k]||'';vPrev(p,false);vRjReset()};
 if(anim){box.classList.add('sw');setTimeout(()=>{go();box.classList.remove('sw')},220)}else go()}
function vRjReset(){clearTimeout(vRjT);const b=$('#vfrj');b.classList.remove('ask');b.textContent='Reject'}
function vStat(id,d){const e=$('#'+id);e.dataset.count=Math.max(0,+e.dataset.count+d);e.textContent=(+e.dataset.count).toLocaleString('id-ID');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}

function vPick(k){if(k===VF.sel)return;VF.sel=k;VF.doc='sim-b1';
 $$('.vf-c',$('#vfl')).forEach(c=>c.classList.toggle('on',+c.dataset.k===k));vDetail(true)}
function vNext(){const L=vVis();VF.sel=L.length?L[0].k:(VQ.find(p=>!p.gone)||{}).k||null;VF.doc='sim-b1'}
function vLeave(p,toast_){/* hapus dari antrian dengan animasi */
 const c=$(`.vf-c[data-k="${p.k}"]`);p.gone=1;VCNT[p.st]=Math.max(0,VCNT[p.st]-1);
 if(c)c.classList.add('out');
 setTimeout(()=>{vNext();vChips();vQueue(false);vDetail(true)},c?280:0);toast(toast_)}
function vAct(a){const p=VM[VF.sel];if(!p)return;
 if(a==='approve'){vStat('vs-a',1);if(p.st==='n')vStat('vs-n',-1);else vStat('vs-p',-1);vLeave(p,p.n+' approved');delete VNOTE[p.k];return}
 if(a==='revision'){if(p.st==='n'){toast('Already waiting for driver revision');return}
  VCNT[p.st]--;VCNT.n++;vStat('vs-n',1);vStat('vs-p',-1);p.st='n';p.docs[VF.doc]=['Revision requested, waiting for driver','n'];
  vChips();vQueue(false);$('#vfh').innerHTML=vHead(p);$('#vfk').innerHTML=vList(p,false);toast('Revision requested to '+p.n);return}
 if(a==='reject'){const b=$('#vfrj');
  if(!b.classList.contains('ask')){b.classList.add('ask');b.textContent='Confirm reject?';vRjT=setTimeout(vRjReset,3000);return}
  vRjReset();if(p.st==='n')vStat('vs-n',-1);else vStat('vs-p',-1);vLeave(p,p.n+' rejected');delete VNOTE[p.k]}}

function initVer(){vChips();vQueue(true);vExp();vDetail(false);
 $$('[data-count]',$('#fl-ver')).forEach(count);
 if(vBound)return;vBound=true;
 $('#vfc').addEventListener('click',e=>{const c=e.target.closest('.vf-chip');if(!c)return;VF.f=c.dataset.f;vChips();vQueue(false)});
 $('#vfq').addEventListener('input',e=>{VF.q=e.target.value;vQueue(false)});
 $('#vfl').addEventListener('click',e=>{if(e.target.closest('#vfmo')){toast('All verifications loaded');return}const c=e.target.closest('.vf-c');c&&vPick(+c.dataset.k)});
 $('#vfx').addEventListener('click',e=>{const b=e.target.closest('.vf-rm');if(!b||b.classList.contains('done'))return;const x=VX[+b.dataset.i];b.classList.add('done');b.textContent='Reminded';toast('Reminder sent to '+x[1])});
 $('#vfk').addEventListener('click',e=>{const k=e.target.closest('.vf-k');if(!k||k.dataset.d===VF.doc)return;VF.doc=k.dataset.d;$$('.vf-k',$('#vfk')).forEach(x=>x.classList.toggle('on',x===k));vPrev(VM[VF.sel],true)});
 $('#vfn').addEventListener('input',e=>{if(VF.sel)VNOTE[VF.sel]=e.target.value});
 $('#vfdl').onclick=()=>{const p=VM[VF.sel];if(!p||!p._url){toast('Document image not uploaded yet');return}
  const a=document.createElement('a');a.href=p._url;a.download=p._url.split('/').pop();document.body.appendChild(a);a.click();a.remove()};
 $('#vfap').onclick=()=>vAct('approve');$('#vfrq').onclick=()=>vAct('revision');$('#vfrj').onclick=()=>vAct('reject')}

/* ================= MAINTENANCE & REPAIRS =================
   Gambar yang kamu upload sendiri (semua di assets/maintenance/, format png/jpg/jpeg/webp/svg):
   - Thumbnail kartu kiri : assets/maintenance/vehicles/<kode>.png         (abu biasa, mis. trck-17.png)
                            assets/maintenance/vehicles/<kode>-active.png  (kartu terpilih / shadow oranye)
                            assets/maintenance/vehicles/<kode>-dark.png    (dark mode)
                            kalau -active / -dark belum ada, otomatis pakai versi biasa
   - Truk besar (detail)  : assets/maintenance/detail/<kode>.png          (mis. trck-17.png, shadow abu)
                            assets/maintenance/detail/<kode>-dark.png     (dark mode, shadow hitam; kalau belum ada pakai versi biasa)
   - Foto part / masalah  : assets/maintenance/parts/<part>.png           (tire, brake-pads, fuel-fitting, rear-axle, tail-light)
   - Logo brand           : assets/maintenance/brands/<brand>.png         (hino, isuzu, mitsubishi, mercedes-benz) */
const MT_TITLE='Verification Queue';   /* judul panel kiri (sesuai desain) */
const MT_CHIPS=[['all','All'],['c','Critical'],['h','High'],['m','Medium'],['l','Low']];  /* chip filter -> cocok dengan field "sv" (severity) tiap kendaraan */
const MTSEV={c:'Critical',h:'High',m:'Medium',l:'Low'};
const MTWS=['Bengkel Mitra Jakarta','Auto Prima Service','Karya Motor Bekasi','Sinar Jaya Workshop'];
/* part: t=judul, d=deskripsi, s=severity, c=biaya (juta), h=durasi, p=posisi pin di kartu truk (x,y 0-1) */
const MTP={
 'tire':{t:'Front-left tire',d:'Tread 2 mm, uneven wear on the outer edge.',s:'h',c:3.5,h:'1.5 hrs',p:[.205,.739]},
 'brake-pads':{t:'Front brake pads (axle 2)',d:'2 mm left, below the 3 mm minimum.',s:'c',c:2.8,h:'1 hrs',p:[.267,.739]},
 'fuel-fitting':{t:'Fuel tank fitting',d:'Fuel seep around the tank hose clamp.',s:'h',c:1.4,h:'2 hrs',p:[.412,.718]},
 'rear-axle':{t:'Rear Axle / Differential Assembly',d:'Uneven wear, needs rotation and balancing.',s:'c',c:30,h:'3 hrs',p:[.731,.713]},
 'tail-light':{t:'Tail light assembly',d:'Cracked lens on the right side.',s:'l',c:.45,h:'3 hrs',p:[.878,.697]}};
/* NOTE: issue + pin angka sudah ada untuk semua kendaraan (17, 19, 16, 20, 22, 21). Kendaraan lain: is:[] (wadah kosong), n=jumlah issue di kartu kiri.
   Isi dengan  is:['tire','brake-pads',...]  (kunci dari MTP) ATAU objek khusus kendaraan:
   {k:'radiator',t:'judul',d:'deskripsi',s:'h',c:.65 (juta),h:'1 hrs',p:[x,y] posisi pin 0-1}. k = nama file foto part.
   tot (opsional) = paksa teks Total estimate (kalau tidak ada, dihitung otomatis dari biaya issue).
   fr = frame truk dari desain (x,y,lebar,tinggi, 0-1 dari kartu) -> gambar truk otomatis dipas ke sini.
   ty/tx (opsional) = geser tambahan gambar truk, satuan % kartu (ty minus = naik); pin TIDAK ikut bergeser.
   sl=nama file gambar, sv=severity kartu, cs=status chip, od=overdue (hari), is=daftar part */
const MTV=[
{id:'TRCK-17',sl:'trck-17',fr:[.114,.154,.791,.724],br:'hino',m:'Hino Ranger FL 260 JW Box',pl:'B 4345 ZAA',sv:'c',cs:'r',dr:'Wilson Widjaja',rt:'Jakarta - Purwokerto',od:2,hs:62,ls:'13 Aug 2026',ns:'9 Dec 2026',odo:'184.320 km',sp:['Engine JO8E-WU - 260 PS','Fuel Bio Solar (CN48)','6x2 - 10 wheels'],is:['tire','brake-pads','fuel-fitting','rear-axle','tail-light'],ws:'Bengkel Mitra Jakarta',hist:[['13 Aug 2026','Routine service','Rp 5,2 jt'],['20 May 2026','Tire rotation','Rp 1.2 jt'],['11 Feb 2026','Brake inspection','Rp 0,7 jt']]},
{id:'TRCK-19',sl:'trck-19',fr:[.204,.19,.597,.645],br:'isuzu',m:'Isuzu Giga FRR 90 Q Box',pl:'B 9120 KFA',sv:'h',cs:'p',dr:'Dimas Prakoso',rt:'Jakarta - Bandung',od:3,hs:71,ls:'2 Sep 2026',ns:'7 Dec 2026',odo:'152.840 km',sp:['Engine 4HK1-TCS - 190 PS','Fuel Bio Solar (CN48)','6x2 - 10 wheels'],is:[
 {k:'radiator',t:'Radiator & Headlight Area',d:'Coolant level drop near lower radiator hose.',s:'h',c:.65,h:'1 hrs',p:[.202,.636]},
 {k:'left-mirror',t:'Left side mirror',d:'Cracked main mirror glass on driver side.',s:'c',c:.25,h:'30 min',p:[.228,.419]},
 {k:'fuel-tank',t:'Fuel tank assembly',d:'Fuel seep around the tank hose clamp.',s:'c',c:6.5,h:'3 hrs',p:[.404,.717]},
 {k:'tire',t:'Front-left tire',d:'Uneven outer shoulder wear',s:'c',c:2.8,h:'1 hrs',p:[.619,.737]}],ws:'Auto Prima Service',hist:[['2 Sep 2026','Routine service','Rp 4,8 jt'],['14 Jun 2026','Oil & filter change','Rp 1.9 jt'],['3 Mar 2026','Tire rotation','Rp 1,2 jt']]},
{id:'TRCK-16',sl:'trck-16',fr:[.186,.16,.638,.69],br:'hino',m:'Hino Ranger FL 260 JW Box',pl:'B 9120 KFA',sv:'m',cs:'p',dr:'Hendra Wijaya',rt:'Jakarta - Semarang',od:3,hs:78,ls:'20 Sep 2026',ns:'7 Dec 2026',odo:'126.405 km',sp:['Engine JO8E-WU - 260 PS','Fuel Bio Solar (CN48)','6x2 - 10 wheels'],is:[
 {k:'fuel-injector',t:'Fuel injector assembly',d:'Uneven fuel spray causing rough idle',s:'h',c:7.8,h:'5 hrs',p:[.240,.739]},
 {k:'turbocharger',t:'Turbocharger assembly',d:'Cracked main mirror glass on driver side.',s:'c',c:.25,h:'30 min',p:[.342,.650]},
 {k:'exhaust-muffler',t:'Exhaust muffler & pipe',d:'Cracked flex pipe joint causing exhaust leak',s:'m',c:2.2,h:'2 hrs',p:[.737,.739]},
 {k:'container-door-lock',t:'Rear container door lock',d:'Bent locking rod latch',s:'m',c:1.8,h:'1.5 hrs',p:[.812,.400]}],ws:'Karya Motor Bekasi',hist:[['20 Aug 2026','Routine service','Rp 5,0 jt'],['2 Jun 2026','Brake Inspection','Rp 0,8 jt'],['3 Mar 2026','Tire rotation','Rp 1,2 jt']]},
{id:'TRCK-20',sl:'trck-20',fr:[.228,.17,.547,.687],br:'isuzu',m:'Isuzu Elf NMR 71 T SD Box',pl:'B 9120 KFA',sv:'m',cs:'p',dr:'Rizky Pratama',rt:'Bandung - Cirebon',od:3,hs:81,ls:'11 Sep 2026',ns:'7 Dec 2026',odo:'98.115 km',sp:['Engine 4JJ1-TC - 136 PS','Fuel Bio Solar (CN48)','4x2 - 2 wheels'],is:[
 {k:'clutch-bearing',t:'Clutch & release bearing',d:'Slight clutch slip during uphill shifts, wear at 72%',s:'m',c:2.4,h:'3 hrs',p:[.380,.696]},
 {k:'air-filter',t:'Air intake & filter element',d:'Clogged air filter restricting airflow',s:'h',c:.45,h:'30 min',p:[.358,.550]},
 {k:'battery',t:'Battery & alternator charge',d:'Water level sensor alert in fuel sedimenter',s:'m',c:1.6,h:'1 hrs',p:[.457,.716]}],ws:'Sinar Jaya Workshop',hist:[['11 Sep 2026','Routine service','Rp 3.6 jt'],['27 Apr 2026','Oil & filter change','Rp 1.4 jt'],['9 Jan 2026','Brake inspection','Rp 0.7 jt']]},
{id:'TRCK-22',sl:'trck-22',fr:[.18,.153,.652,.703],tot:'Rp 1,95 jt',br:'mitsubishi',m:'Mitsubishi Fuso Fighter FM',pl:'L 7710 ZXC',sv:'l',cs:'n',dr:'Arthur Vance',rt:'Surabaya - Malang',od:3,hs:86,ls:'1 Oct 2026',ns:'7 Dec 2026',odo:'74.560 km',sp:['Engine 6M60 - 220 PS','Fuel Bio Solar (CN48)','4x2 - 6 wheels'],is:[
 {k:'brake-lining',t:'Brake lining & pad set',d:'Brake pad thickness at 35%',s:'m',c:1.5,h:'2 hrs',p:[.244,.742]},
 {k:'serpentine-belt',t:'Serpentine belt & tensioner',d:'Minor belt glazing detected',s:'h',c:.95,h:'1 hr',p:[.366,.626]}],ws:'Auto Prima Service',hist:[['1 Oct 2026','Routine service','Rp 4.1 jt'],['15 Jul 2026','Tire rotation','Rp 1.2 jt'],['20 Mar 2026','Oil & filter change','Rp 1.5 jt']]},
{id:'TRCK-21',sl:'trck-21',fr:[.165,.168,.67,.673],br:'mercedes-benz',m:'Mercedes-Benz Actros 2542',pl:'L 7710 ZXC',sv:'l',cs:'r',dr:'Marco Santoso',rt:'Jakarta - Surabaya',od:3,hs:86,ls:'1 Oct 2026',odo:'74.560 km',sp:['Engine 6M60 - 220 PS','Fuel Bio Solar (CN48)','4x2 - 6 wheels'],is:[
 {k:'air-brake-reservoir',t:'Air brake reservoir',d:'Moisture buildup in air tank',s:'m',c:.45,h:'30 min',p:[.456,.745]},
 {k:'battery-box',t:'Battery box assembly',d:'Minor belt glazing detected',s:'m',c:.55,h:'45 min',p:[.780,.745]}],ws:'Bengkel Mitra Jakarta',hist:[['28 Sep 2026','Routine service','Rp 7.4 jt'],['5 Jun 2026','Tire rotation','Rp 1.2 jt'],['12 Feb 2026','Brake inspection','Rp 0.7 jt']]}];
const MT={f:'all',q:'',sel:'trck-17',hl:null};
let mtBound=false,mtRjT=0;
const MTX=['png','jpg','jpeg','webp','svg'];
function mtErr(i){const b=i.dataset.b||i.dataset.mb,n=+i.dataset.n+1;if(n<MTX.length){i.dataset.n=n;i.src=b+'.'+MTX[n]}else{i.onerror=null;if(i.dataset.ph){const s=document.createElement('span');s.className='mt-up';s.textContent='Upload: '+b+'.png';i.replaceWith(s)}else i.remove()}}
/* th=true -> thumbnail kartu kiri: ikut sistem light/active/dark (themeImgs). Lainnya: data-mb (tidak di-switch) */
const mtI=(b,c,ph,th)=>`<img class="${c||''}" src="${b}.png" alt="" ${th?'data-b':'data-mb'}="${b}" data-n="0"${ph?' data-ph="1"':''} onerror="mtErr(this)">`;
/* Next Service Due = hari ini (real time, sama seperti jam di atas) dikurangi jumlah hari overdue kendaraan */
const MTMON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function mtDue(v){const d=new Date();d.setDate(d.getDate()-(v.od||0));return d.getDate()+' '+MTMON[d.getMonth()]+' '+d.getFullYear()}
const mtGet=k=>MTV.find(v=>v.sl===k);
const mtCost=c=>c<1?'Rp '+Math.round(c*1000)+' rb':'Rp '+c+' jt';
/* is[] boleh berisi: 'kunci-part' (pakai default MTP) atau objek {k,t,d,s,c,h,p} untuk issue khusus kendaraan */
const mtIs=v=>v.is.map(x=>typeof x==='string'?{k:x,...MTP[x]}:{...(MTP[x.k]||{}),...x});
const mtTot=v=>{if(!v.is.length)return 'Rp -';if(v.tot)return v.tot;const t=mtIs(v).reduce((a,p)=>a+p.c,0);return 'Rp '+(Math.abs(t-Math.round(t))<1e-9?String(Math.round(t)):t.toFixed(2).replace('.',','))+' jt'};
const mtVis=()=>{const q=MT.q.trim().toLowerCase();return MTV.filter(v=>!v.gone&&(MT.f==='all'||v.sv===MT.f)&&(!q||(v.id+' '+v.m+' '+v.pl).toLowerCase().includes(q)))};

function mtChips(){$('#mtc').innerHTML=MT_CHIPS.map(c=>`<button class="vf-chip${MT.f===c[0]?' on':''}" data-f="${c[0]}">${c[1]}${c[0]==='all'?' 99+':''}</button>`).join('')}
function mtList(anim){const L=mtVis(),box=$('#mtl');
 box.innerHTML=L.length?L.map((v,i)=>`<div class="mt-c${v.sl===MT.sel?' on':''}" data-k="${v.sl}" style="--i:${anim?i:0}"><span class="mt-lb ${v.sv}">${MTSEV[v.sv]}</span><b>${v.id}</b><span class="mt-m">${v.m}</span><span class="mt-f">${v.n||v.is.length} Issues - Overdue ${v.od} days</span>${mtI('assets/maintenance/vehicles/'+v.sl,'mt-th',0,1)}</div>`).join(''):'<p class="vf-none">No vehicle found</p>';themeImgs(box)}


/* Gambar truk besar: otomatis di-trim (bagian transparan dibuang) lalu dipas ke "frame" truk dari desain tiap kendaraan.
   fr:[x,y,lebar,tinggi] dalam 0-1 dari kartu (dihitung dari desain). Pin selalu pas walau margin PNG beda-beda.
   Catatan: trim butuh canvas -> jalan di Live Server/hosting. Kalau halaman dibuka lewat file:// browser memblok canvas,
   maka gambar dianggap sudah rapat (jalankan trim_trucks.py sekali untuk merapikan PNG). */
const MT_FR=[.14,.16,.74,.72];
function mtFit(img,v){const W=517,H=188,fr=v.fr||MT_FR,nw=img.naturalWidth,nh=img.naturalHeight;if(!nw)return;
 let bx=0,by=0,bw=nw,bh=nh;
 try{const sc=Math.min(1,600/nw),cw=Math.max(1,Math.round(nw*sc)),ch=Math.max(1,Math.round(nh*sc)),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
  const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,cw,ch);const d=cx.getImageData(0,0,cw,ch).data;
  let x0=cw,y0=ch,x1=-1,y1=-1;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(d[(y*cw+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1>=x0){bx=x0/sc;by=y0/sc;bw=(x1-x0+1)/sc;bh=(y1-y0+1)/sc}
 }catch(e){if(!window._mtW){window._mtW=1;console.warn('Auto-trim gambar truk diblok browser (file://). Pakai Live Server atau jalankan trim_trucks.py')}}
 const fw=fr[2]*W,fh=fr[3]*H,s=Math.min(fw/bw,fh/bh);
 const left=fr[0]*W+(fw-bw*s)/2-bx*s+(v.tx||0)*W/100,top=fr[1]*H+(fh-bh*s)/2-by*s+(v.ty||0)*H/100;
 Object.assign(img.style,{left:left/W*100+'%',top:top/H*100+'%',width:nw*s/W*100+'%',height:'auto',opacity:1})}
function mtDetail(anim,keep){const v=mtGet(MT.sel),box=$('#mtd'),sc=$('#mts');
 const go=()=>{
  if(!v){sc.innerHTML='<p class="vf-empty">Maintenance queue is empty</p>';return}
  const IS=mtIs(v),top=keep?sc.scrollTop:0;sc.classList.toggle('na',!!keep);
  const bd=v.off?`<span class="mt-bd off">Off Duty</span>`:`<span class="mt-bd ${v.sv}">Needs Service · ${MTSEV[v.sv]}</span>`;
  sc.innerHTML=`<div class="mt-top">
   <div class="mt-tk"><div class="mt-ti">${mtI('assets/maintenance/detail/'+v.sl,'',1,1)}</div>${IS.map((p,i)=>`<span class="mt-pin" data-i="${i}" style="--i:${i};left:${p.p[0]*100}%;top:${p.p[1]*100}%">${i+1}</span>`).join('')}</div>
   <div class="mt-in">${bd}
    <div class="mt-md"><div class="mt-br">${mtI('assets/maintenance/brands/'+v.br)}</div><div><b>${v.m}</b><small>${v.pl}</small></div></div>
    <p>Driver: <b>${v.dr}</b></p><p>Route: <b>${v.rt}</b></p><p class="od">Overdue ${v.od} days</p></div></div>
  <div class="mt-kp">
   <div class="mt-k"><small>Health Score Vehicles</small><b>${v.hs}%</b><div class="mt-bar"><i data-w="${v.hs}"></i></div></div>
   <div class="mt-k"><small>Last Service</small><b>${v.ls}</b></div>
   <div class="mt-k"><small>Next Service Due</small><b class="rd" id="mtdue">${mtDue(v)}</b></div>
   <div class="mt-k"><small>Odometer</small><b class="bo">${v.odo}</b></div></div>
  <div class="mt-sp">${v.sp.map(s=>`<span>${s}</span>`).join('')}</div>
  <h4 class="mt-h">Issues to Fix (${v.n||v.is.length})</h4>
  <div class="mt-is${v.is.length?'':' empty'}">${v.is.length?IS.map((p,i)=>{return `<div class="mt-i" data-i="${i}" style="--i:${i}"><div class="mt-pt">${mtI('assets/maintenance/parts/'+p.k)}</div><div class="mt-ib"><div><div class="mt-it"><span class="mt-n">${i+1}</span>${p.t}</div><p class="mt-id">${p.d}</p></div><div class="mt-ie"><span class="mt-sv ${p.s}">${MTSEV[p.s]}</span><span>Replace - ${mtCost(p.c)} → ${p.h}</span></div></div></div>`}).join(''):'<div class="mt-nil">Issues to fix belum diisi</div>'}</div>
  <div class="mt-sm"><div class="mt-sr"><div><small>Total estimate</small><b>${mtTot(v)}</b></div><div class="w"><small>Workshop</small><b id="mtws">${v.ws}</b></div></div>
   <div class="mt-bt"><button class="mt-b pri${v.sch?' done':''}" data-a="sch">${v.sch?'Service Scheduled':'Schedule Service'}</button><button class="mt-b" data-a="ws">Assign Workshop</button><button class="mt-b" data-a="done">Mark as Completed</button><button class="mt-b dg" data-a="off">${v.off?'Put On Duty':'Take Off Duty'}</button></div></div>
  <div class="mt-hs">${v.hist.map(h=>`<span>${h[0]} · ${h[1]} · ${h[2]}</span>`).join('')}</div>`;
  sc.scrollTop=top;themeImgs(sc);
  {const im=$('.mt-ti img',sc);if(im){const f=()=>mtFit(im,v);im.addEventListener('load',f);if(im.complete&&im.naturalWidth)f()}}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=$('.mt-bar i',sc);if(b)b.style.width=b.dataset.w+'%'}))};
 if(anim){box.classList.add('sw');setTimeout(()=>{go();box.classList.remove('sw')},220)}else go()}

function mtHl(i,on){$$('.mt-i,.mt-pin',$('#mts')).forEach(e=>e.classList.toggle('hl',on&&e.dataset.i===String(i)))}
function mtRjReset(){clearTimeout(mtRjT);const b=$('[data-a="off"]',$('#mts'));if(b&&b.classList.contains('ask')){b.classList.remove('ask');b.textContent='Take Off Duty'}}
function mtPick(k){if(k===MT.sel)return;MT.sel=k;$$('.mt-c',$('#mtl')).forEach(c=>c.classList.toggle('on',c.dataset.k===k));themeImgs($('#mtl'));mtDetail(true)}
function mtNext(){const L=mtVis();MT.sel=L.length?L[0].sl:(MTV.find(v=>!v.gone)||{}).sl||null}
function mtAct(a){const v=mtGet(MT.sel);if(!v)return;
 if(a==='sch'){if(v.sch)return;v.sch=1;mtDetail(false,true);toast('Service scheduled for '+v.id);return}
 if(a==='ws'){const i=(MTWS.indexOf(v.ws)+1)%MTWS.length;v.ws=MTWS[i];const e=$('#mtws');if(e)e.textContent=v.ws;toast('Workshop assigned: '+v.ws);return}
 if(a==='done'){const c=$(`.mt-c[data-k="${v.sl}"]`);v.gone=1;if(c)c.classList.add('out');
  setTimeout(()=>{mtNext();mtChips();mtList(false);mtDetail(true)},c?280:0);toast(v.id+' marked as completed');return}
 if(a==='off'){const b=$('[data-a="off"]',$('#mts'));
  if(v.off){v.off=0;mtDetail(false,true);toast(v.id+' is back on duty');return}
  if(!b.classList.contains('ask')){b.classList.add('ask');b.textContent='Confirm take off?';mtRjT=setTimeout(mtRjReset,3000);return}
  clearTimeout(mtRjT);v.off=1;mtDetail(false,true);toast(v.id+' taken off duty')}}

setInterval(()=>{const e=$('#mtdue'),v=mtGet(MT.sel);if(e&&v)e.textContent=mtDue(v)},60000);
function initMaint(){$('#mtt').textContent=MT_TITLE;mtChips();mtList(true);mtDetail(false);
 if(mtBound)return;mtBound=true;
 $('#mtc').addEventListener('click',e=>{const c=e.target.closest('.vf-chip');if(!c)return;MT.f=c.dataset.f;mtChips();mtList(false)});
 $('#mtq').addEventListener('input',e=>{MT.q=e.target.value;mtList(false)});
 $('#mtl').addEventListener('click',e=>{const c=e.target.closest('.mt-c');c&&mtPick(c.dataset.k)});
 const sc=$('#mts');
 sc.addEventListener('mouseover',e=>{const t=e.target.closest('[data-i]');if(t)mtHl(t.dataset.i,true)});
 sc.addEventListener('mouseout',e=>{if(e.target.closest('[data-i]'))mtHl(0,false)});
 sc.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)mtAct(b.dataset.a)})}


/* ================= SHIPMENTS & DELIVERIES =================
   Gambar yang kamu upload sendiri:
   - Foto driver : assets/avatars/<nama-driver>.jpg   (slug dari nama, mis. gavin-bennett, marco-winata, kenji-watanabe, ...)
   - Ikon "Unassigned" (opsional): assets/avatars/unassigned.png  (kalau belum ada, dipakai ikon orang bawaan) */
/* judul header per sub-menu. All Shipments = "Dashboard" mengikuti desain; ganti kalau mau judul lain */
const SHT={all:'All Shipments',delays:'Delays & Exceptions',pod:'Proof of Delivery',sched:'Scheduled Pickups'};
const SHN={delays:'Delays & Exceptions',pod:'Proof of Delivery',sched:'Scheduled Pickups'};
let curShip='all';
const SHCLS={'Picked Up':'pk','In Transit':'tr','Pending':'pe','Delivered':'de','Delayed':'dl','Failed':'fl'};
const SH_CHIPS=[['all','All','99+'],['Pending','Pending',18],['Picked Up','Pick Up',140],['In Transit','In Transit',215],['Delivered','Delivered',118],['Delayed','Delayed',36],['Failed','Failed',10]];
const SHCITY={'Semarang':'Semarang, Central Java','Bandung':'Bandung, West Java','Tangerang':'Tangerang, Banten','Jakarta':'Jakarta, DKI Jakarta','G. Serpong':'Gading Serpong, Banten','T. Priok':'Tanjung Priok, DKI Jakarta','London':'London, United Kingdom','Cibubur':'Cibubur, West Java','Tomang':'Tomang, DKI Jakarta','Lembang':'Lembang, West Java','Bogor':'Bogor, West Java','Bekasi':'Bekasi, West Java','Solo':'Solo, Central Java','Surabaya':'Surabaya, East Java','Karawang':'Karawang, West Java','Cirebon':'Cirebon, West Java','Cikarang':'Cikarang, West Java','Depok':'Depok, West Java','Magelang':'Magelang, Central Java','Cilegon':'Cilegon, Banten','Malang':'Malang, East Java','Cibinong':'Cibinong, West Java','Cikampek':'Cikampek, West Java','Jepara':'Jepara, Central Java','Sudirman':'Sudirman, DKI Jakarta','Cipayung':'Cipayung, DKI Jakarta','Thamrin':'Thamrin, DKI Jakarta','Banyuwangi':'Banyuwangi, East Java','Sukabumi':'Sukabumi, West Java','Tokyo':'Tokyo, Japan','Brebes':'Brebes, Central Java','Kalimalang':'Kalimalang, West Java','Cikini':'Cikini, DKI Jakarta','Sidoarjo':'Sidoarjo, East Java','Yogyakarta':'Yogyakarta, DI Yogyakarta','East Jakarta':'East Jakarta, DKI Jakarta','Batu':'Batu, East Java','Harmoni':'Harmoni, DKI Jakarta','Lampung':'Lampung, Sumatra','Wonosobo':'Wonosobo, Central Java','PIK':'Pantai Indah Kapuk, DKI Jakarta','Sumedang':'Sumedang, West Java','Dieng':'Dieng, Central Java','Kediri':'Kediri, East Java'};
/* [tracking, sender, receiver, from, to, driver, kendaraan, ETA, status, {override detail}] */
const SHD=[
['TRCK-05-0431','PT. Sinar Pangan Nusantara','Toko Segar Thamrin','Semarang','Bandung','Gavin Bennett','Hino 700','10.25 am','Picked Up',{vd:'Hino 700 + 40ft Box',pkg:'Watermelon Fruit, 1 container',w:'32000 kg',fee:'Rp 450.000',pay:'Paid, cashless',cr:'03 Aug, 08.15 am',pr:83,tl:['01.30 am','01.37 am','01.45 am','02.15 am','10.25 am']}],
['TRCK-08-0432','PT. Harapan Citra Textile','Butik Mawar','Tangerang','Bandung','Ian Callahan','Isuzu FTR','11.10 am','Picked Up',{vd:'Isuzu FTR 5.2 Box Truck'}],
['TRCK-14-0433','Jakarta Furniture Modern','Luxury London Furniture','Jakarta','London','Elias Hart','Boeing 777F','11.30 am','Picked Up',{vd:'Boeing 777F Freighter'}],
['TRCK-01-0434','Toko Buku Pelita Indonesia','Perpustakaan Pusat','G. Serpong','T. Priok','Arthur Vance','Fiat Ducato','10.10 am','Picked Up',{vd:'Fiat Ducato (2014)'}],
['TRCK-01-0435','Sekolah Al-Hilal Jakarta Timur','Toko Buku Semesta','Cibubur','Tomang','Sebastian Don','Fiat Ducato','08.15 pm','In Transit'],
['TRCK-02-0436','PT. Mitra Bangunan Nusantara','Proyek Griya Asri','Jakarta','Lembang','Malik Moskova','Suzuki new Carry','05.25 pm','In Transit'],
['-','PT. Mitra Bangunan Nusantara','Proyek Griya Asri','Jakarta','Lembang','Unassigned','No Vehicle yet','-','Pending',{vd:'No vehicle yet'}],
['TRCK-09-0437','Dapur Jakarta Nasional','Resto Kembang','Cibubur','Cibinong','Felix Mercer','Isuzu ELF','09.45 am','Picked Up'],
['TRCK-02-0438','PT. Tirta Segar Pratama','Warung Bu Siti','Sudirman','Cipayung','Marco Winata','Suzuki new Carry','09.10 am','Delayed'],
['TRCK-10-0439','PT. Jaya Perkasa Purnama','PT. Surabaya Elektrik','Tangerang','Surabaya','Marco Santoso','Hino Ranger','11.50 am','Picked Up'],
['TRCK-04-0440','Toko Keramik Nusantara','Rumah Makan Tigarasa','Sudirman','Thamrin','Dimas Prakoso','Hino Dutro','09.58 am','Picked Up'],
['TRCK-11-0441','Glasgow Salmon Farming','Hikaygo Resto','Banyuwangi','Sukabumi','Hendra Wijaya','Scania S500','01.45 pm','Picked Up'],
['TRCK-14-0442','Global Technology Indonesia','Tokyo Auto Co.','Jakarta','Tokyo','Kenji Watanabe','ONEU','10.30 am','In Transit'],
['TRCK-03-0443','Aneka Elektronik Asia','Mega Gadget','Jakarta','Brebes','Dimas Prakoso','Mitsubishi Canter','02.43 pm','Failed'],
['TRCK-13-0444','Pemotongan Sapi Jakarta','Rumah Makan Iga Bakar','Kalimalang','Cikini','Ilham Wilona','Toyota Calya','11.20 am','Failed'],
['TRCK-05-0445','PT. Bumi Plastik Asri Nusantara','Terminal Surabaya','Sidoarjo','Surabaya','Slamet Prakoso','Hino 700','08.13 am','Picked Up'],
['TRCK-19-0446','PT. Pupuk Subur Indonesia','Koperasi Tanah Makmur','Sukabumi','Jakarta','Wilson William','Isuzu ELF','08.23 am','Picked Up'],
['TRCK-11-0447','Distributor Minuman Segar','Resto Minang','Jakarta','Yogyakarta','Hendrik Wisnu','Scania S500','11.20 am','Picked Up'],
['-','Kebun Sayuran Segar Puncak','Pasar Induk Kramat Jati','Bogor','East Jakarta','Unassigned','No Vehicle yet','-','Pending',{vd:'No vehicle yet'}],
['TRCK-01-0448','Apotik Sentosa Malang','Klinik Pratama Sehat','Malang','Batu','Marco Sinatra','Fiat Ducato','09.20 am','In Transit'],
['TRCK-04-0449','PT. Semen Jawa Barat','Rumah Sakit Jawa Timur','Bogor','Sidoarjo','Dion Purnama','Hino Dutro','03.43 pm','Picked Up'],
['TRCK-07-0450','UI Berkah Asri Tani','Pasar Harmoni','Bogor','Harmoni','Rizky Pratama','Innova Zenix','06.30 am','In Transit'],
['TRCK-19-0451','PT. Susu Murni Nasional','Sumber Harapan Susu','Lampung','Bandung','William Syahputra','Isuzu FTR','05.13 pm','Delivered'],
['TRCK-11-0452','PT. Sayur Segar Nusantara','Pasar Kramat Jati','Wonosobo','Jakarta','Neil Williamson','Scania S500','04.50 am','Picked Up'],
['-','Peternakan Maju Jaya','Rumah Potong Ayam','Kalimalang','Bogor','Unassigned','No Vehicle yet','-','Pending',{vd:'No vehicle yet'}],
['-','Batik Lewayu Jawa Timur','Butik Dewi Harapan','Yogyakarta','Jakarta','Unassigned','No Vehicle yet','-','Pending',{vd:'No vehicle yet'}],
['TRCK-02-0453','PT. Baja Maju Pratama','Workshop Mandiri Teknik','Jakarta','Bandung','Mario Winarno','Suzuki new Carry','09.20 am','In Transit'],
['TRCK-01-0454','PT. Bengkel Jaya Motor','Showroom Auto Prima','Malang','Jakarta','Xion Mitoma','Fiat Ducato','12.00 am','Delivered'],
['TRCK-05-0455','PT. Sepatu Bola Indonesia','Pasar Banyuwangi Daerah','Jakarta','Banyuwangi','David Costa','Hino 700','07.30 am','Delayed'],
['TRCK-11-0456','Pasar Ikan Tuna Tanjung Priok','Pasar Besar Kediri','Jakarta','Kediri','Julian Wisnu','Scania S500','08.13 pm','Delayed'],
['TRCK-11-0457','Pasar Ikan Tuna Pantai Indah Kapuk','One Supermarket','PIK','Jakarta','Rayhan Wibowo','Scania S500','09.50 am','Delayed'],
['TRCK-02-0458','Rumah Pakan Ikan Nasional','Pasar Ikan Jakarta','Bogor','Jakarta','Lim Kusuma','Suzuki new Carry','11.23 am','Delayed'],
['TRCK-10-0459','PT. Tahu Sutera Jawa Barat','One Supermarket','Sumedang','Jakarta','Ilham Dexter','Hino Ranger','02.15 am','Delayed'],
['TRCK-05-0460','Peternakan Sapi Simental','Toko Daging Nusantara','Semarang','Jakarta','Aditya Wisnu','Hino 700','07.10 am','In Transit'],
['TRCK-02-0461','Pertanian Ubi Wonosobo','Pasar Kramat Jati','Dieng','Jakarta','Mike Gunawan','Suzuki new Carry','12.10 am','In Transit']];
const shFmt=m=>{m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mm=m%60;const ap=h>=12?'pm':'am';h=h%12||12;return String(h).padStart(2,'0')+'.'+String(mm).padStart(2,'0')+' '+ap};
const shMin=s=>{const m=/(\d+)\.(\d+)\s*(am|pm)/.exec(s||'');if(!m)return null;let h=+m[1]%12;if(m[3]==='pm')h+=12;return h*60+ +m[2]};
/* isi paket mengikuti sender (lalu receiver): [kata kunci, nama paket, berat dasar kg] */
const SHPK=[['Potong Ayam','Live Chickens, 20 coops',900],['Tuna','Tuna Fish, 2 containers',12000],['Pakan Ikan','Fish Feed, 400 sacks',10000],['Pemotongan Sapi','Fresh Beef, 1 chiller box',1800],['Sapi','Simental Cattle, 8 heads',4800],['Ubi','Sweet Potatoes, 600 sacks',18000],['Tahu','Tofu, 500 boxes',2500],['Susu','Fresh Milk, 600 cartons',7200],['Pupuk','Fertilizer, 600 sacks',24000],['Semen','Cement, 400 sacks',16000],['Baja','Steel Beams, 6 bundles',9000],['Keramik','Ceramic Tiles, 5 pallets',6500],['Bangunan','Building Materials, 4 pallets',8500],['Plastik','Plastic Pellets, 4 pallets',4000],['Sepatu','Football Shoes, 300 boxes',1500],['Batik','Batik Fabric, 20 rolls',900],['Tekstil|Textile|Kain','Textile Rolls, 3 pallets',2400],['Mebel|Furniture','Furniture Set, 2 crates',3200],['Sekolah','School Books & Supplies, 40 cartons',1800],['Buku','Books, 40 cartons',1800],['Apotik|Farma','Medicines, 15 cartons',600],['Elektronik','Consumer Electronics, 30 cartons',1400],['Electronic|Elektrik|Technology','Electronics, 12 crates',2200],['Bengkel','Auto Spare Parts, 25 crates',1600],['Dapur','Packaged Meals, 120 boxes',1400],['Tirta','Bottled Water, 6 pallets',7200],['Minuman','Beverages, 200 cartons',4800],['Sayur','Fresh Vegetables, 1 container',9000],['Pangan','Packaged Food, 1 container',20000],['Salmon','Fresh Salmon, 1 container',8000],['Tani|Buah','Fresh Farm Produce, 1 container',10000]];
const shPkg=(sd,rc)=>{for(const t of [sd,rc])for(const r of SHPK)if(new RegExp(r[0],'i').test(t))return [r[1],r[2]];return ['General Cargo, 3 pallets',3000]};
const mkSh=(r,i)=>{const h=vHash(r[0]+i),o=r[9]||{},st=r[8],un=r[5]==='Unassigned',pk=shPkg(r[1],r[2]),wt=Math.round(pk[1]*(0.9+(h%5)*0.05)/10)*10;
 const t0=60+h%240,etaM=shMin(r[7]),pr=o.pr!=null?o.pr:({Pending:0,'Picked Up':12+h%40,'In Transit':55+h%35,Delayed:40+h%30,Failed:35+h%30,Delivered:100})[st];
 const tl=o.tl||[shFmt(t0),shFmt(t0+7),shFmt(t0+15),shFmt(t0+45),etaM!=null?shFmt(etaM):shFmt(t0+300)];
 return {k:i,id:r[0],sd:r[1],rc:r[2],fr:r[3],to:r[4],dr:r[5],un,vh:r[6],eta:r[7],st,cl:SHCLS[st],vd:o.vd||r[6],pkg:o.pkg||pk[0],w:o.w||wt+' kg',fee:o.fee||'Rp '+Math.max(100000,Math.round((100000+wt*35)/25000)*25000).toLocaleString('id-ID'),pay:o.pay||['Paid, cashless','Cash on delivery','Paid, bank transfer'][h%3],cr:o.cr||'03 Aug, '+shFmt(t0-20),pr,tl,stage:({Pending:1,'Picked Up':2,'In Transit':3,Delayed:3,Failed:3,Delivered:5})[st]}};
const SH=SHD.map(mkSh);

/* data tambahan untuk tombol "See More" (dibuat otomatis supaya terlihat banyak) */
const SHX=[];let shGi=0;
const shFind=k=>SH.find(x=>x.k===k)||SHX.find(x=>x.k===k);
const SHG={sd:['PT. Maju Bersama Logistik','CV. Sumber Rejeki','PT. Nusa Pangan Sejahtera','Toko Bangunan Mandiri','PT. Karya Tekstil Utama','UD. Tani Makmur Jaya','PT. Elektrik Sentosa','Dapur Nusantara Prima','PT. Plastik Mulia Abadi','CV. Mebel Karya Indah','PT. Kimia Farma Distribusi','Toko Sepatu Langkah Baru'],
 rc:['Gudang Cakung','Toko Sinar Terang','Pasar Induk Cibitung','Proyek Apartemen Grand','Distributor Kota Bandung','Supermarket Segar','Pabrik Kemasan Jaya','Warung Makan Sederhana','Klinik Sehat Sentosa','Showroom Mebel Kemang','Bengkel Mitra Jaya','Hotel Santika'],
 rt:[['Jakarta','Bandung'],['Bekasi','Semarang'],['Tangerang','Surabaya'],['Bogor','Jakarta'],['Cikarang','Cirebon'],['Surabaya','Malang'],['Semarang','Solo'],['Depok','Karawang'],['Bandung','Yogyakarta'],['Jakarta','Cilegon'],['Malang','Jakarta'],['Magelang','Semarang']],
 dr:[['Gavin Bennett','Hino 700'],['Ian Callahan','Isuzu FTR'],['Elias Hart','Boeing 777F'],['Arthur Vance','Fiat Ducato'],['Sebastian Don','Fiat Ducato'],['Malik Moskova','Suzuki new Carry'],['Felix Mercer','Isuzu ELF'],['Marco Winata','Suzuki new Carry'],['Dimas Prakoso','Hino Dutro'],['Hendra Wijaya','Scania S500'],['Rizky Pratama','Innova Zenix'],['Mario Winarno','Suzuki new Carry'],['Xion Mitoma','Fiat Ducato'],['Dion Purnama','Hino Dutro'],['Neil Williamson','Scania S500'],['William Syahputra','Isuzu FTR']]};
const SHALL=['Picked Up','In Transit','Delivered','Pending','Delayed','Failed'];
function shGen(status,n){const out=[];for(let q=0;q<n;q++){const g=shGi++,st=status||SHALL[g%SHALL.length],P=SHG,un=st==='Pending'&&g%2===0,d=P.dr[(g*5+3)%P.dr.length],rt=P.rt[(g*7+1)%P.rt.length];
  const mm=['05','13','20','28','35','43','50','58'][(g*3)%8],eta=un?'-':(1+(g*5)%12)+'.'+mm+' '+(g%2?'pm':'am');
  const r=[un?'-':'TRCK-'+String(1+(g*3)%19).padStart(2,'0')+'-'+(455+g),P.sd[(g*5+2)%P.sd.length],P.rc[(g*7+4)%P.rc.length],rt[0],rt[1],un?'Unassigned':d[0],un?'No Vehicle yet':d[1],eta,st,un?{vd:'No vehicle yet'}:{}];
  const o=mkSh(r,1000+g);SHX.push(o);out.push(o)}return out}
const SHS={f:'all',q:'',pg:1,sel:0,PS:7,ex:[],MAXX:5};
const SHAV=(n,un)=>un?`<span class="sh-av un"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4"/><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5z"/></svg><img src="assets/avatars/unassigned.png" alt="" onerror="this.remove()"></span>`:`<span class="sh-av"><img src="assets/avatars/${slug(n)}.jpg" alt="" onerror="this.remove()"></span>`;
const shVis=()=>{const q=SHS.q.trim().toLowerCase();return SH.filter(s=>(SHS.f==='all'||s.st===SHS.f)&&(!q||(s.id+' '+s.sd+' '+s.rc+' '+s.fr+' '+s.to+' '+s.dr).toLowerCase().includes(q)))};

function shChips(){$('#shch').innerHTML=SH_CHIPS.map(c=>`<button class="vf-chip${SHS.f===c[0]?' on':''}" data-f="${c[0]}">${c[1]} ${c[2]}</button>`).join('')}
const shRow=(s,i,anim)=>`<div class="sh-row sh-tr${s.k===SHS.sel?' on':''}" data-k="${s.k}" style="--i:${anim?i:0}"><b class="sh-id">${s.id}</b><div class="sh-sd"><b>${s.sd}</b><small>to ${s.rc}</small></div><span class="sh-rt">${s.fr} → ${s.to}</span><div class="sh-dr">${SHAV(s.dr,s.un)}<div class="sh-dn"><b>${s.dr}</b><small>${s.vh}</small></div></div><span class="sh-et">${s.eta}</span><span class="sh-st ${s.cl}">${s.st}</span></div>`;
const shLeft=()=>Math.max(0,Math.min(SHS.totn-SHS.n-SHS.ex.length,SHS.MAXX*SHS.PS-SHS.ex.length));
const shMoreBtn=()=>SHS.q.trim()?'':shLeft()<=0?'<p class="sh-more end">No more shipments</p>':'<button class="sh-more" id="shmo">See More</button>';
function shInfo(){const t=SHS.n?`Showing ${SHS.a+1}-${SHS.a+SHS.n+SHS.ex.length} of ${SHS.tot} shipments`:'Showing 0 shipments';$('#shin').textContent=t}
function shTable(anim,pick){const L=shVis(),pages=Math.max(1,Math.ceil(L.length/SHS.PS));SHS.pg=Math.min(SHS.pg,pages);
 const a=(SHS.pg-1)*SHS.PS,P=L.slice(a,a+SHS.PS),prev=SHS.sel;if(pick){SHS.ex=[];if(P.length)SHS.sel=P[0].k}
 const noq=!SHS.q.trim(),cc=(SH_CHIPS.find(c=>c[0]===SHS.f)||[])[2];SHS.a=a;SHS.n=P.length;SHS.totn=noq?(SHS.f==='all'?1248:cc):L.length;SHS.tot=SHS.f==='all'&&noq?'1.248':SHS.totn;
 $('#shbd').innerHTML=P.length?P.map((s,i)=>shRow(s,i,anim)).join('')+SHS.ex.map(s=>shRow(s,0,false)).join('')+shMoreBtn():'<p class="vf-none">No shipment found</p>';shInfo();
 let pg=`<button class="sh-pb" data-p="prev"${SHS.pg<=1?' disabled':''}>Prev</button>`;
 for(let i=1;i<=pages;i++)pg+=`<button class="sh-pb${i===SHS.pg?' on':''}" data-p="${i}">${i}</button>`;
 pg+=`<button class="sh-pb" data-p="next"${SHS.pg>=pages?' disabled':''}>Next</button>`;$('#shpg').innerHTML=pg;
 if(SHS.sel!==prev)shDetail(true)}
function shMoreRows(){const n=Math.min(SHS.PS,shLeft());if(n<=0)return;const R=shGen(SHS.f==='all'?null:SHS.f,n);SHS.ex.push(...R);
 const mo=$('#shmo');if(!mo)return;mo.insertAdjacentHTML('beforebegin',R.map((s,i)=>shRow(s,i,true)).join(''));
 if(shLeft()<=0)mo.outerHTML='<p class="sh-more end">No more shipments</p>';
 const body=$('#shbd');setTimeout(()=>body.scrollTo({top:body.scrollHeight,behavior:'smooth'}),80);shInfo()}
const SHTL=['Order Created','Driver Assigned','Picked Up','In Transit','Delivered'];
function shDetail(anim){const s=shFind(SHS.sel),box=$('#shdt');
 const go=()=>{box.innerHTML=`<div class="sh-dh"><div><h4>${s.id==='-'?'No tracking yet':s.id}</h4><p>Created, ${s.cr}</p></div><span class="sh-st ${s.cl}">${s.st}</span></div>
 <div class="sh-cd"><div class="sh-pt"><i class="a"></i><div><b>${SHCITY[s.fr]||s.fr}</b><small>${s.sd}</small></div></div><div class="sh-pt"><i class="b"></i><div><b>${SHCITY[s.to]||s.to}</b><small>${s.rc}</small></div></div>
  <div class="sh-bar"><i style="width:0" data-w="${s.pr}"></i></div><div class="sh-bl"><span>${s.pr}% of the route</span><span>ETA ${s.eta}</span></div></div>
 <div class="sh-cd sh-ig"><div><small>Package</small><b>${s.pkg}</b></div><div><small>Weight</small><b>${s.w}</b></div><div><small>Vehicle</small><b>${s.vd}</b></div><div><small>Driver</small><b>${s.dr}</b></div><div><small>Service fee</small><b>${s.fee}</b></div><div><small>Payment</small><b>${s.pay}</b></div></div>
 <div class="sh-cd sh-tl">${SHTL.map((t,i)=>`<div class="${i<s.stage?'d':i===s.stage?'c':'u'}"><i></i><span>${t}</span><em>${s.tl[i]}</em></div>`).join('')}</div>
 <div class="sh-ac"><button class="sh-b pri" data-a="map">Track on Map</button><button class="sh-b" data-a="call">Contact Driver</button><button class="sh-b" data-a="reas">Reassign</button></div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=$('.sh-bar i',box);if(b)b.style.width=b.dataset.w+'%'}))};
 if(anim){box.classList.add('sw');setTimeout(()=>{go();box.classList.remove('sw')},200)}else go()}

function showShip(n){curShip=n||'all';const id={all:'sh-all',delays:'ex-sec',pod:'pd-sec',sched:'sp-sec'}[curShip]||'sh-soon';
 ['sh-all','ex-sec','pd-sec','sp-sec','sh-soon'].forEach(x=>$('#'+x).hidden=x!==id);
 const sec=$('#'+id);sec.style.animation='none';sec.offsetHeight;sec.style.animation='';
 setTitle(SHT[curShip]);
 shKpi(curShip==='pod'?1:curShip==='sched'?2:0);
 if(curShip==='all')initShip();else if(curShip==='delays')initEx();else if(curShip==='pod')initPod();else if(curShip==='sched')initSp();else $('#sh-soont').textContent=(SHN[curShip]||'')+' — coming soon'}
let shBound=false;
function initShip(){SHS.ex=[];shChips();shTable(true);shDetail(false);
 if(shBound)return;shBound=true;
 $('#shch').addEventListener('click',e=>{const c=e.target.closest('.vf-chip');if(!c)return;SHS.f=c.dataset.f;SHS.pg=1;shChips();shTable(false,true)});
 $('#shq').addEventListener('input',e=>{SHS.q=e.target.value;SHS.pg=1;shTable(false,true)});
 $('#shbd').addEventListener('click',e=>{if(e.target.closest('#shmo')){shMoreRows();return}const r=e.target.closest('.sh-tr');if(!r||+r.dataset.k===SHS.sel)return;SHS.sel=+r.dataset.k;$$('.sh-tr',$('#shbd')).forEach(x=>x.classList.toggle('on',x===r));shDetail(true)});
 $('#shpg').addEventListener('click',e=>{const b=e.target.closest('.sh-pb');if(!b||b.disabled)return;const p=b.dataset.p;SHS.pg=p==='prev'?SHS.pg-1:p==='next'?SHS.pg+1:+p;shTable(true,true)});
 $('#shfl').onclick=()=>toast('Filter options coming soon');
 $('#shtd').onclick=()=>toast('Showing shipments for today');
 $('#shex').onclick=()=>{const L=shVis().concat(SHS.ex);xlsx('all-shipments',[['Tracking No.','Sender','Receiver','From','To','Driver','Vehicle','Package','Weight','ETA','Status'],...L.map(s=>[s.id,s.sd,s.rc,s.fr,s.to,s.dr,s.vh,s.pkg,s.w,s.eta,s.st])]);toast('Exported '+L.length+' shipments to Excel')};
 $('#shcr').onclick=()=>toast('Create shipment form coming soon');
 $('#shdt').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const s=shFind(SHS.sel);
  if(b.dataset.a==='map')toast('Tracking '+(s.id==='-'?'shipment':s.id)+' on map…');
  if(b.dataset.a==='call')toast(s.un?'No driver assigned yet':'Calling '+s.dr+'…');
  if(b.dataset.a==='reas')toast('Select a new driver for '+(s.id==='-'?'this shipment':s.id))});
}
$$('.sub a[data-ssub]').forEach(x=>x.addEventListener('click',()=>showShip(x.dataset.ssub)));


/* ================= DELAYS & EXCEPTIONS =================
   Gambar yang kamu upload sendiri:
   - Peta "Live Location" : assets/exceptions/maps/<tracking>.png   (mis. trck-02-0438.png; PNG/JPG/WEBP)
   - Foto driver          : assets/avatars/<nama-driver>.jpg        (slug dari nama, sama seperti halaman lain) */
const EXSEV={c:'Critical',h:'High',m:'Medium'};
const EX_CHIPS=[['all','All','99+'],['m','Medium'],['h','High'],['c','Critical']];  /* chip filter = severity */
const EXC={m:36,h:10,c:1};
const EX_CAUSES=[['Heavy Traffic',37],['Vehicle Issue',28],['Address not Found',16],['Car Traffic',11],['Total Gridlock',6]];
const exLab=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';
const exNow=()=>{const d=new Date();return shFmt(d.getHours()*60+d.getMinutes())};
/* [tracking, tipe(dl=Delayed/fl=Failed), delay(menit), severity, penyebab, lokasi, lama open, {opsi}] */
const EXD=[
['TRCK-02-0438','dl',35,'h','Heavy traffic','M.T Haryono Street','42 min',{road:'Jl. M.T Haryono',html:'Heavy traffic on <b>Jl. M.T Haryono</b> after an accident ahead. Vehicle speed stayed under <b>8 km/h for 20</b> minutes.',veh:'TRCK-02 Suzuki New Carry 1.5 FD (2024)'}],
['TRCK-05-0455','dl',40,'h','Car traffic','Jagorawi Toll Road','2 h 10 min'],
['TRCK-11-0456','dl',20,'h','Total gridlock','Palimanan Toll Road','13 min'],
['TRCK-11-0457','dl',80,'c','Heavy traffic','Cawang Grogol Toll Road','10 min'],
['TRCK-02-0458','dl',15,'m','Address not found','Blok M','8 min'],
['TRCK-10-0459','dl',55,'h','Vehicle issue','Cipularang Toll Road','35 min']];
/* cadangan: muncul lewat "More Exceptions" */
const EXR=[['TRCK-12-0441','fl',0,'h','Receiver unavailable','Jl. Cipaganti, Bandung','1 h 5 min'],['TRCK-03-0443','fl',0,'c','Address not found','Brebes Kota','48 min'],['TRCK-13-0444','fl',0,'h','Package refused','Cikini Raya','22 min']];
const EXG={dl:[['Heavy traffic','Gatot Subroto Street'],['Car traffic','Cikampek Toll Road'],['Total gridlock','Cawang Interchange'],['Vehicle issue','Jagorawi Toll Road'],['Address not found','Kebayoran Baru'],['Heavy traffic','Tomang Toll Road']],fl:[['Receiver unavailable','Jl. Dago, Bandung'],['Address not found','Pasar Minggu'],['Package refused','Kelapa Gading']]};
let exK=0,exGi=0;
function exCauseHtml(c,road,h){const spd=4+h%9,mn=10+h%30;
 return ({'heavy traffic':`Heavy traffic on <b>${road}</b> after an accident ahead. Vehicle speed stayed under <b>${spd} km/h for ${mn}</b> minutes.`,
  'car traffic':`Slow-moving traffic on <b>${road}</b>. Vehicle speed stayed under <b>${spd} km/h for ${mn}</b> minutes.`,
  'total gridlock':`Total gridlock on <b>${road}</b> due to road works ahead. The vehicle has not moved for <b>${mn} minutes</b>.`,
  'address not found':`Driver could not locate the receiver address near <b>${road}</b>. Receiver has been unreachable for <b>${mn} minutes</b>.`,
  'vehicle issue':`Vehicle reported a technical issue near <b>${road}</b>. Driver has been stationary for <b>${mn} minutes</b>.`,
  'receiver unavailable':`Nobody was available to receive the package at <b>${road}</b>. Driver waited for <b>${mn} minutes</b> before reporting.`,
  'package refused':`Receiver at <b>${road}</b> refused the package. Reason given: <b>wrong item quantity</b>.`})[c.toLowerCase()]||`Exception detected near <b>${road}</b>.`}
function exBuild(src,sp){const o=sp[7]||{},type=sp[1],delay=sp[2],h=vHash(sp[0]+sp[4]),m0=shMin(src.eta),orig=m0==null?540:m0,det=orig-40;
 return {k:exK++,id:sp[0],type,delay,sev:sp[3],cause:sp[4],loc:sp[5],open:sp[6],det:shFmt(det),orig:shFmt(orig),neu:shFmt(orig+delay),sla:shFmt(orig+25),past:delay-25,
  html:o.html||exCauseHtml(sp[4],o.road||sp[5],h),sd:src.sd,w:src.w,dr:src.dr,pkg:src.pkg,
  veh:o.veh||src.id.split('-').slice(0,2).join('-')+' '+(/suzuki/i.test(src.vd)?'Suzuki New Carry 1.5 FD (2024)':src.vd),
  log:[[type==='fl'?'Failure reported by driver':'Delay detected by system',shFmt(det),'d'],['Driver notified',shFmt(det+10),'d'],['Receiver notified (WhatsApp)',shFmt(det+24),'d'],['Waiting for operator action',shFmt(det+35),'c']],notes:'',notified:false}}
const EXL=EXD.map(sp=>exBuild(SH.find(s=>s.id===sp[0]),sp));
const EX={f:'all',q:'',sel:EXL[0].k,gen:0,MAXG:36};
const exFind=k=>EXL.find(e=>e.k===k);
function exMoreData(n,f){const out=[],match=sp=>f==='all'||sp[3]===f;
 for(const sp of EXR){if(out.length>=n)break;if(!sp.used&&match(sp)){const src=SH.find(s=>s.id===sp[0]);if(src){sp.used=1;out.push(exBuild(src,sp))}}}
 while(out.length<n){const g=exGi++,type=f==='all'&&g%5===4?'fl':'dl',C=EXG[type][g%EXG[type].length],src=shGen(type==='fl'?'Failed':'Delayed',1)[0];
  const sev=f!=='all'?f:type==='fl'?(g%2?'h':'m'):['m','h','c','m','h'][g%5];
  const delay=type==='fl'?0:sev==='c'?60+(g*7)%40:sev==='h'?35+(g*5)%25:10+(g*3)%25;
  out.push(exBuild(src,[src.id,type,delay,sev,C[0],C[1],(5+(g*11)%55)+' min']));EX.gen++}
 return out}
const exVis=()=>{const q=EX.q.trim().toLowerCase();return EXL.filter(e=>!e.gone&&(EX.f==='all'||e.sev===EX.f)&&(!q||(e.id+' '+e.cause+' '+e.loc+' '+e.dr).toLowerCase().includes(q)))};
const exCard=(e,i,anim)=>`<div class="ex-c${e.k===EX.sel?' on':''}" data-k="${e.k}" style="--i:${anim?i:0}">${SHAV(e.dr)}<div class="ex-ct"><b>${e.id}</b><em>${e.type==='fl'?'Delivery failed':'Delayed + '+exLab(e.delay)}</em><p>Description:<br>${e.cause} -<br>Location → <b>${e.loc}</b></p></div><span class="ex-sv ${e.sev}">${EXSEV[e.sev]}</span><span class="ex-op">Open ${e.open}</span></div>`;
const exMoreBtn=()=>EX.q.trim()?'':EX.gen>=EX.MAXG?'<p class="vf-more end">No more exceptions</p>':'<button class="vf-more" id="exmo">More Exceptions</button>';
function exChips(){$('#exc').innerHTML=EX_CHIPS.map(c=>`<button class="vf-chip${EX.f===c[0]?' on':''}" data-f="${c[0]}">${c[1]} ${c[0]==='all'?c[2]:EXC[c[0]]}</button>`).join('')}
function exList(anim){const L=exVis();$('#exl').innerHTML=(L.length?L.map((e,i)=>exCard(e,i,anim)).join(''):'<p class="vf-none">No exceptions in this view</p>')+exMoreBtn()}
function exBars(){$('#exb').innerHTML=EX_CAUSES.map(c=>`<div class="ex-bar"><div><span>${c[0]}</span><span>${c[1]}%</span></div><i><u style="width:0" data-w="${c[1]}"></u></i></div>`).join('');
 requestAnimationFrame(()=>requestAnimationFrame(()=>$$('#exb u').forEach(u=>u.style.width=u.dataset.w+'%')))}
function exBanner(e){if(e.type==='fl')return `Delivery attempt failed at <b>${e.loc}</b>. The original ETA <b>${e.orig}</b> was missed. ${e.notified?'Customer has been notified about the new time':'Customer has not been told yet'}`;
 return `New ETA <b>${e.neu}</b> is ${e.past>0?e.past+' min past':'still within'} the <b>${e.sla}</b> SLA. ${e.notified?'Customer has been notified about the new time':'Customer has not been told about the new time yet'}`}
function exDetail(anim,keep){const e=exFind(EX.sel),box=$('#exd'),sc=$('#exs');
 const go=()=>{if(!e){sc.innerHTML='<p class="vf-empty">No exception selected</p>';return}
  const top=keep?sc.scrollTop:0;sc.classList.toggle('na',!!keep);
  sc.innerHTML=`<div class="ex-hd"><h4>${e.id}</h4><span class="ex-pl">${e.type==='fl'?'Failed':'Delayed + '+exLab(e.delay)}</span><span class="ex-pl ${e.sev==='c'?'c':e.sev==='m'?'m':''}">${EXSEV[e.sev]}</span><small>Open ${e.open} - detected ${e.det}</small></div>
  <div class="ex-bn" id="exbn">${exBanner(e)}</div>
  <div class="ex-two"><div class="ex-col">
    <div class="ex-cd"><h5>Cause</h5><p class="ex-cz">${e.html}</p><p class="ex-gr">Detected automatically from GPS speed and traffic data</p></div>
    <div class="ex-cd grow"><h5>Shipment</h5><div class="ex-sg"><div><small>Sender</small><b>${e.sd}</b></div><div><small>Weight</small><b>${e.w}</b></div><div><small>Vehicle</small><b>${e.veh}</b></div><div><small>Driver</small><b>${e.dr}</b></div><div><small>Original ETA</small><b>${e.orig}</b></div><div><small>New ETA</small><b class="or">${e.neu}</b></div><div><small>Package</small><b>${e.pkg}</b></div><div><small>SLA Limit</small><b class="or">${e.sla}</b></div></div></div>
  </div><div class="ex-col">
    <div class="ex-cd"><h5>Live Location</h5><div class="ex-map">${mtI('assets/exceptions/maps/'+slug(e.id),'',1)}</div><p class="ex-gr">Detected automatically from GPS speed and traffic</p></div>
    <div class="ex-cd grow"><h5>Event Log</h5><div class="ex-lg" id="exlg">${exLogHtml(e)}</div></div>
  </div></div>
  <div class="ex-cd ex-ra"><h5>Recommended Actions</h5>
    <div class="ex-rc"><button data-a="call">Contact Driver</button><button data-a="notify"${e.notified?' class="done"':''}>Notify Receiver of New ETA</button><button data-a="route">Suggest Alternate Route</button><button data-a="reas">Reassign Driver</button></div>
    <textarea id="exn" placeholder="Operator notes (optional)"></textarea>
    <div class="ex-bt"><button class="ex-b es" data-a="esc">Escalate</button><button class="ex-b pri" data-a="res">Mark as Resolved</button></div></div>`;
  $('#exn').value=e.notes;sc.scrollTop=top};
 if(anim){box.classList.add('sw');setTimeout(()=>{go();box.classList.remove('sw')},200)}else go()}
const exLogHtml=e=>e.log.map(l=>`<div class="${l[2]}"><i></i><span>${l[0]}</span><em>${l[1]}</em></div>`).join('');
function exPick(k){if(k===EX.sel)return;EX.sel=k;$$('.ex-c',$('#exl')).forEach(c=>c.classList.toggle('on',+c.dataset.k===k));exDetail(true)}
function exNext(){const L=exVis();EX.sel=L.length?L[0].k:(EXL.find(e=>!e.gone)||{}).k}
function exMoreRows(){const R=exMoreData(6,EX.f);EXL.push(...R);const mo=$('#exmo'),L=exVis();
 if(!$('#exl .ex-c')){exList(true);return}
 if(mo){mo.insertAdjacentHTML('beforebegin',R.filter(e=>L.includes(e)).map((e,i)=>exCard(e,i,true)).join(''));if(EX.gen>=EX.MAXG)mo.outerHTML='<p class="vf-more end">No more exceptions</p>';
  const b=$('#exl');setTimeout(()=>b.scrollTo({top:b.scrollHeight,behavior:'smooth'}),80)}}
function exAct(a){const e=exFind(EX.sel);if(!e)return;const add=t=>{const w=e.log.pop();e.log.push([t,exNow(),'d'],w)};
 if(a==='call'){add('Operator contacted driver ('+e.dr+')');toast('Calling '+e.dr+'…')}
 else if(a==='notify'){if(e.notified)return;e.notified=true;add('Receiver notified of the new ETA');toast('Receiver notified of the new ETA')}
 else if(a==='route'){add('Alternate route suggested to driver');toast('Alternate route sent to '+e.dr)}
 else if(a==='reas'){toast('Select a new driver for '+e.id);return}
 else if(a==='esc'){if(e.sev==='c'){toast(e.id+' is already critical');return}EXC[e.sev]=Math.max(0,EXC[e.sev]-1);e.sev='c';EXC.c++;add('Escalated to supervisor');exChips();exList(false);toast(e.id+' escalated to supervisor')}
 else if(a==='res'){const c=$(`.ex-c[data-k="${e.k}"]`);e.gone=1;EXC[e.sev]=Math.max(0,EXC[e.sev]-1);if(c)c.classList.add('out');
  setTimeout(()=>{exNext();exChips();exList(false);exDetail(true)},c?280:0);toast(e.id+' marked as resolved');return}
 exDetail(false,true)}
let exBound=false;
function initEx(){exChips();exList(true);exBars();exDetail(false);
 if(exBound)return;exBound=true;
 $('#exc').addEventListener('click',e=>{const c=e.target.closest('.vf-chip');if(!c)return;EX.f=c.dataset.f;exChips();exList(false);if(!exVis().length&&!EX.q.trim())exMoreRows()});
 $('#exq').addEventListener('input',e=>{EX.q=e.target.value;exList(false)});
 $('#exl').addEventListener('click',e=>{if(e.target.closest('#exmo')){exMoreRows();return}const c=e.target.closest('.ex-c');c&&exPick(+c.dataset.k)});
 const sc=$('#exs');
 sc.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)exAct(b.dataset.a)});
 sc.addEventListener('input',e=>{if(e.target.id==='exn'){const x=exFind(EX.sel);if(x)x.notes=e.target.value}})}

/* ================= PROOF OF DELIVERY =================
   Gambar yang kamu upload sendiri (JPG/PNG/JPEG/WEBP):
   - Foto bukti kirim : assets/pod/<tracking>-1.jpg, -2.jpg, -3.jpg, -4.jpg   (mis. trck-05-0431-1.jpg; jumlah foto bebas, kalau >3 muncul "+N")
   - Tanda tangan     : assets/pod/signatures/<tracking>.png                  (mis. trck-05-0431.png, sebaiknya transparan) */
/* KPI kartu atas berubah per sub-menu: set 0 = shipments, set 1 = Proof of Delivery */
const SHK=[
 [['Total Shipments',1248,'<b class="gr">+ 8%</b> vs Yesterday'],['In Transit',640,'51% of all Shipments'],['Delivered Today',360,'96.2% on time'],['Delayed / Failed',50,'Need Attention']],
 [['POD Collected',342,'<b class="gr">95%</b> of 360 delivered','pk-c'],['Need Review',27,'Oldest: 2 hours','pk-n'],['Disputed',6,'Claimed by receiver','pk-d'],['Missing POD',18,'Driver follow-up needed','pk-m']]];
let shKs=0;
function shKpi(s){if(shKs===s)return;shKs=s;const b=$('#shkp');
 b.innerHTML=SHK[s].map(k=>`<div class="kpi"><div class="t">${k[0]}</div><div class="num"${k[3]?` id="${k[3]}"`:''} data-count="${k[1]}">0</div><div class="sub">${k[2]}</div></div>`).join('');
 $$('[data-count]',b).forEach(e=>count(e))}
const PD_CHIPS=[['all','All','99+'],['Needs review','Need Review'],['Verified','Verified'],['Missing','Missing']];
const PDC={'Needs review':18,'Verified':20,'Missing':7};
const PDCLS={'Needs review':'n','Verified':'v','Missing':'m','Disputed':'d'};
const PDKPI={'Verified':'pk-c','Needs review':'pk-n','Disputed':'pk-d','Missing':'pk-m'};
/* [tracking, receiver, driver, jam, status, {detail}] */
const PDD=[
['TRCK-05-0431','PT. Sinar Pangan Nusantara','Gavin Bennett','10.25','Needs review',{sg:'Budi Santoso (Security)',at:'10.25, before ETA',gps:'35 m from address',otp:'Matched',cond:'Dented packaging',to:'Received at security post',n:4}],
['TRCK-08-0432','PT. Harapan Citra Textile','Ian Callahan','11.10','Verified'],
['TRCK-14-0433','Jakarta Furniture Modern','Elias Hart','11.30','Verified'],
['TRCK-01-0434','Toko Buku Pelita','Arthur Vance','10.10','Needs review'],
['TRCK-01-0435','Sekolah Al-Hilal Jakarta','Sebastian Don','09.15','Missing'],
['TRCK-02-0436','PT. Mitra Bangunan Nusantara','Malik Moskova','09.25','Verified'],
['TRCK-09-0437','Dapur Jakarta Nasional','Felix Mercer','09.45','Verified'],
['TRCK-10-0439','PT. Jaya Perkasa Purnama','Marco Santoso','11.50','Needs review'],
['TRCK-04-0440','Toko Keramik Nusantara','Dimas Prakoso','09.58','Missing'],
['TRCK-11-0441','Glasgow Salmon Farming','Hendra Wijaya','01.45','Verified'],
['TRCK-14-0442','Global Technology Indonesia','Kenji Watanabe','10.30','Needs review']];
/* baris tambahan (supaya list bisa di-scroll) diambil dari data shipments */
SH.filter(s=>s.id!=='-'&&s.dr!=='Unassigned').slice(12,25).forEach((s,i)=>PDD.push([s.id,s.sd,s.dr,s.eta.replace(/ (am|pm)/,''),['Verified','Needs review','Verified','Missing','Verified','Needs review'][i%6]]));
const PDSG=['Budi Santoso (Security)','Siti Rahma (Receptionist)','Agus Prasetyo (Warehouse Staff)','Dewi Lestari (Store Manager)','Rudi Hartono (Security)','Nina Marlina (Admin)'];
const PDTO=['Received at security post','Received at front desk','Received at warehouse gate','Handed to receiver in person','Left with store manager'];
const PDBAD=['Dented packaging','Wet packaging','Torn wrapping'];
const PDR=PDD.map((r,i)=>{const h=vHash(r[0]+i),o=r[5]||{},st=r[4],miss=st==='Missing',bad=!miss&&st==='Needs review'?(o.cond||PDBAD[h%3]):o.cond||'Good condition';
 return {k:i,id:r[0],rc:r[1],dr:r[2],tm:r[3],st,cur:0,
  sg:o.sg||PDSG[h%PDSG.length],n:miss?0:(o.n||3+h%2),
  at:miss?'—':o.at||(r[3]+', '+(h%3?'before ETA':(3+h%12)+' min after ETA')),
  gps:miss?'—':o.gps||(5+h%80)+' m from address',
  otp:miss?'Not entered':o.otp||(st==='Needs review'&&h%3===0?'Not matched':'Matched'),
  cond:miss?'—':bad,bad:!miss&&bad!=='Good condition',to:miss?'—':o.to||PDTO[h%PDTO.length]}});
const PDS={f:'all',q:'',sel:0};
const POX='jpg,png,jpeg,webp';
/* nomor POD (4 digit terakhir) -> nama file di assets/pod */
const PODF={'0431':'05','0432':'08','0433':'14','0434':'01','0436':'10','0437':'09','0439':'10','0441':'11','0442':'14','0443':'03','0444':'13','0445':'05','0447':'11','0448':'01','0449':'04','0450':'07','0451':'19','0453':'02','0454':'01','0455':'05'};
const podF=id=>{const n=id.slice(-4);return PODF[n]?`trck-${PODF[n]}-${n}`:slug(id)};
function podErr(i){const x=(i.dataset.x||POX).split(','),n=+i.dataset.n+1;if(n<x.length){i.dataset.n=n;i.src=i.dataset.b+'.'+x[n]}else if(i.dataset.b.includes('/trck-')){/* GitHub bedain huruf besar/kecil: coba TRCK- juga */i.dataset.b=i.dataset.b.replace('/trck-','/TRCK-');i.dataset.n=0;i.src=i.dataset.b+'.'+x[0]}else{i.onerror=null;const s=document.createElement('span');s.className='pd-up';s.textContent=i.dataset.pl?'Upload: '+i.dataset.b+'.'+x[0]:'';i.replaceWith(s)}}
const podI=(b,ph,x)=>{const e=(x||POX).split(',');return `<img src="${b}.${e[0]}" alt="" data-b="${b}" data-n="0"${x?` data-x="${x}"`:''}${ph?' data-pl="1"':''} onerror="podErr(this)">`};
const pdFind=k=>PDR.find(x=>x.k===k);
const pdVis=()=>{const q=PDS.q.trim().toLowerCase();return PDR.filter(r=>(PDS.f==='all'||r.st===PDS.f)&&(!q||(r.id+' '+r.rc+' '+r.dr).toLowerCase().includes(q)))};
function pdChips(){$('#pdc').innerHTML=PD_CHIPS.map(c=>`<button class="vf-chip${PDS.f===c[0]?' on':''}" data-f="${c[0]}">${c[1]} ${c[0]==='all'?c[2]:PDC[c[0]]}</button>`).join('')}
function pdList(anim,pick){const L=pdVis(),prev=PDS.sel;if(pick&&L.length)PDS.sel=L[0].k;
 $('#pdb').innerHTML=L.length?L.map((r,i)=>`<div class="pd-row pd-tr${r.k===PDS.sel?' on':''}" data-k="${r.k}" style="--i:${anim?Math.min(i,10):0}"><b>${r.id}</b><span>${r.rc}</span><span>${r.dr}</span><span>${r.tm}</span><span><i class="pd-st ${PDCLS[r.st]}">${r.st}</i></span></div>`).join(''):'<p class="vf-none">No delivery found</p>';
 if(PDS.sel!==prev)pdDetail(true)}
function pdPhotos(r){const n=r.n,box=$('#pdph');if(!box)return;
 if(!n){box.innerHTML=`<div class="pd-no"><b>No proof photo uploaded yet</b><small>Waiting for ${r.dr} to upload</small></div>`;return}
 const at=i=>`assets/pod/${podF(r.id)}-${(((r.cur+i)%n)+n)%n+1}`;
 box.innerHTML=`<button class="pd-big">${podI(at(0),1)}</button>${n>1?`<button class="pd-sm a" data-ph="1">${podI(at(1),1)}</button>`:''}${n>2?`<button class="pd-sm b${n>3?' dim':''}" data-ph="2">${podI(at(2),1)}${n>3?`<em>+${n-3}</em>`:''}</button>`:''}`}
function pdDetail(anim,keep){const r=pdFind(PDS.sel),box=$('#pdd');
 const go=()=>{if(!r){box.innerHTML='<p class="vf-empty">No delivery selected</p>';return}
  const c=PDCLS[r.st],miss=r.st==='Missing';
  box.innerHTML=`<div class="pd-dh"><h4>${r.id}</h4><span class="pd-st ${c}" id="pdsp">${r.st}</span></div>
  <div class="pd-pg" id="pdph"></div>
  <div class="pd-sg"><p>Receiver signature${miss?': not captured':': '+r.sg}</p>${miss?'':`<div class="pd-sgi">${podI('assets/pod/signatures/'+podF(r.id),1,'png,jpg,jpeg,webp,svg')}</div>`}</div>
  <div class="pd-if"><div><span>Delivered at</span><b>${r.at}</b></div><div><span>GPS location</span><b>${r.gps}</b></div><div><span>Receiver OTP</span><b>${r.otp}</b></div><div><span>Package condition</span><b class="${r.bad?'or':''}">${r.cond}</b></div><div><span>Delivered</span><b>${r.to}</b></div></div>
  <div class="pd-ac"><button class="pd-b pri" data-a="ok"${miss||r.st==='Verified'?' disabled':''}>${r.st==='Verified'?'Approved':'Approve'}</button><button class="pd-b" data-a="re">Request re-upload</button><button class="pd-b dg" data-a="dis">Dispute</button></div>`;
  pdPhotos(r)};
 if(anim){box.classList.add('sw');setTimeout(()=>{go();box.classList.remove('sw')},200)}else go()}
function pdSet(r,to){const from=r.st;if(from===to)return;
 if(PDC[from]!=null)PDC[from]=Math.max(0,PDC[from]-1);if(PDC[to]!=null)PDC[to]++;
 const bump=(st,d)=>{const e=$('#'+PDKPI[st]);if(!e)return;e.dataset.count=Math.max(0,+e.dataset.count+d);e.textContent=(+e.dataset.count).toLocaleString('id-ID')};
 bump(from,-1);bump(to,1);r.st=to;
 if(to==='Missing'){r.n=0;r.at=r.gps='—';r.otp='Not entered';r.cond=r.to='—';r.bad=false}
 pdChips();const row=$(`.pd-tr[data-k="${r.k}"] .pd-st`);if(row){row.className='pd-st '+PDCLS[to];row.textContent=to}
 if(PDS.f!=='all'&&PDS.f!==to){pdList(false,true)}}
let pdBound=false,pdRjT=0;
function pdRst(){clearTimeout(pdRjT);const b=$('#pdd [data-a="dis"]');if(b&&b.classList.contains('ask')){b.classList.remove('ask');b.textContent='Dispute'}}
function pdAct(a){const r=pdFind(PDS.sel);if(!r)return;
 if(a==='ok'){if(r.st==='Verified'||r.st==='Missing')return;pdSet(r,'Verified');pdDetail(false);toast(r.id+' approved');return}
 if(a==='re'){if(r.st==='Missing'){toast('Re-upload already requested from '+r.dr);return}pdSet(r,'Missing');pdDetail(false);toast('Re-upload requested from '+r.dr);return}
 if(a==='dis'){const b=$('#pdd [data-a="dis"]');
  if(!b.classList.contains('ask')){b.classList.add('ask');b.textContent='Confirm dispute?';pdRjT=setTimeout(pdRst,3000);return}
  clearTimeout(pdRjT);pdSet(r,'Disputed');pdDetail(false);toast(r.id+' marked as disputed')}}
function initPod(){pdChips();pdList(true);pdDetail(false);
 if(pdBound)return;pdBound=true;
 $('#pdc').addEventListener('click',e=>{const c=e.target.closest('.vf-chip');if(!c)return;PDS.f=c.dataset.f;pdChips();pdList(false,true)});
 $('#pdq').addEventListener('input',e=>{PDS.q=e.target.value;pdList(false,true)});
 $('#pdb').addEventListener('click',e=>{const t=e.target.closest('.pd-tr');if(!t||+t.dataset.k===PDS.sel)return;PDS.sel=+t.dataset.k;$$('.pd-tr',$('#pdb')).forEach(x=>x.classList.toggle('on',x===t));pdDetail(true)});
 $('#pdd').addEventListener('click',e=>{const p=e.target.closest('[data-ph]');if(p){const r=pdFind(PDS.sel);r.cur=(r.cur+ +p.dataset.ph)%r.n;pdPhotos(r);return}
  const b=e.target.closest('[data-a]');if(b&&!b.disabled)pdAct(b.dataset.a)})}


/* ================= SCHEDULED PICKUPS =================
   Gambar yang kamu upload sendiri:
   - Peta lokasi pickup : assets/pickups/maps/<id>.png   (mis. pck-2005.png; kalau belum ada tampil kotak "Upload: ...")
   - Foto driver        : assets/avatars/<nama-driver>.jpg (sama seperti halaman lain) */
/* semua driver yang ada di All Shipments (nama + kendaraan, tanpa duplikat) */
const SPDR=(()=>{const m=new Map();SH.forEach(s=>{if(!s.un&&s.dr!=='Unassigned'&&!m.has(s.dr))m.set(s.dr,s.vh)});return [...m]})();
/* status dihitung dari jam asli: Unassigned/Scheduled -> On the way (1 jam sebelum pickup) -> Picked up -> Completed (sudah sampai) */
/* tujuan: [kota, lama kirim (hari), jam sampai (menit)] ; domestik 0-4 hari, internasional 5-7 hari; kota & jam sampai ngikutin Fleet On Duty */
const SPDEST=[['Thamrin, Jakarta',0,598],['Tanjung Priok, Jakarta',0,610],['Cibinong, Bogor',0,585],['Bandung, West Java',1,670],['Semarang, Central Java',2,625],['Sukabumi, West Java',2,825],['Surabaya, East Java',3,710],['Banyuwangi, East Java',4,825],['Tokyo, Japan',5,630],['London, United Kingdom',7,690]];
const spNow=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const spAt=(i,min,plus=0)=>{const d=spDate(i);d.setDate(d.getDate()+plus);d.setHours(0,min,0,0);return d};
const spArr=(p,i)=>spAt(i,p.days?p.arr:p.t0+120,p.days);
function spUpd(p,i){if(p.st==='Cancelled')return p;const now=Date.now(),t=spAt(i,p.t0).getTime();
 if(!p.dr&&now>=t-36e5)p.dr=p.auto;
 p.st=now>=spArr(p,i).getTime()?'Completed':now>=t+12e5?'Picked up':now>=t-36e5?(p.risk?'At risk':'On the way'):p.dr?'Scheduled':'Unassigned';return p}
const SPCO=[['PT. Karya Tekstil Utama','Jl. Raya Cakung Cilincing No. 21','Cakung, Jakarta Timur'],['Toko Bangunan Mandiri','Jl. Boulevard Raya Blok B2','Kelapa Gading, Jakarta Utara'],['UD. Tani Makmur Jaya','Jl. Raya Bogor Km 24','Cibubur, Jakarta Timur'],['PT. Plastik Mulia Abadi','Kawasan Industri MM2100 Blok C','Cikarang, Bekasi'],['CV. Mebel Karya Indah','Jl. H. Samali No. 17','Pasar Minggu, Jakarta Selatan'],['PT. Kimia Farma Distribusi','Jl. Veteran No. 9','Gambir, Jakarta Pusat'],['Toko Sepatu Langkah Baru','Jl. KH Mas Mansyur No. 88','Tanah Abang, Jakarta Pusat'],['Dapur Nusantara Prima','Jl. BSD Raya Barat No. 5','BSD City, Tangerang Selatan'],['PT. Elektrik Sentosa','Jl. Daan Mogot Km 12','Cengkareng, Jakarta Barat'],['Distributor Minuman Segar','Jl. Raya Pulogadung No. 30','Pulogadung, Jakarta Timur'],['Apotek Sentosa Medika','Jl. Wolter Monginsidi No. 14','Kebayoran Baru, Jakarta Selatan'],['PT. Pangan Sejahtera','Jl. Raya Narogong Km 8','Bantar Gebang, Bekasi'],['Toko Buku Pelita Indonesia','Jl. Kramat Raya No. 45','Senen, Jakarta Pusat'],['PT. Semen Jawa Barat','Jl. Raya Sentul No. 3','Sentul, Bogor'],
['PT. Pupuk Subur Indonesia','Jl. Raya Cibitung No. 18','Cibitung, Bekasi'],['Pasar Ikan Tuna Tanjung Priok','Jl. Pelabuhan Raya No. 7','Tanjung Priok, Jakarta Utara'],['Pasar Ikan Tuna Pantai Indah Kapuk','Jl. Pantai Indah Utara 2 Blok A','Pantai Indah Kapuk, Jakarta Utara'],['Glasgow Salmon Farming','Jl. Raya Puncak Km 76','Cisarua, Bogor'],['Toko Keramik Nusantara','Jl. Raya Narogong Km 12','Bantar Gebang, Bekasi'],['PT. Baja Maju Pratama','Jl. Raya Cileungsi Km 9','Cileungsi, Bogor'],['PT. Tahu Sutera Jawa Barat','Jl. Raya Sumedang Km 3','Sumedang, Jawa Barat'],['Pertanian Ubi Wonosobo','Jl. Raya Dieng No. 12','Wonosobo, Jawa Tengah'],
['PT. Sinar Pangan Nusantara','Jl. Industri Raya No. 5','Cikarang, Bekasi'],['PT. Harapan Citra Textile','Jl. Raya Tangerang Km 8','Cikokol, Tangerang'],['Jakarta Furniture Modern','Jl. Raya Jatiwaringin No. 20','Pondok Gede, Bekasi'],['Sekolah Al-Hilal Jakarta','Jl. Raya Bogor Km 22','Cijantung, Jakarta Timur'],['PT. Mitra Bangunan Nusantara','Jl. Raya Bekasi Km 27','Cakung, Jakarta Timur'],['Dapur Jakarta Nasional','Jl. Panjang No. 17','Kebon Jeruk, Jakarta Barat'],['PT. Jaya Perkasa Purnama','Jl. Gatot Subroto Km 4','Cipondoh, Tangerang'],['Global Technology Indonesia','Jl. Jend. Sudirman Kav. 52','Senayan, Jakarta Selatan'],['Aneka Elektronik Asia','Jl. Mangga Dua Raya No. 8','Mangga Dua, Jakarta Pusat'],['Pemotongan Sapi Jakarta','Jl. Pulogadung Raya No. 3','Pulogadung, Jakarta Timur'],['Peternakan Sapi Simental','Jl. Raya Parung Km 14','Parung, Bogor'],['PT. Susu Murni Nasional','Jl. Raya Ciawi No. 21','Ciawi, Bogor'],['PT. Bumi Plastik Asri Nusantara','Jl. Raya Serang Km 14','Cikupa, Tangerang'],['Batik Lewayu Jawa Timur','Jl. Cikini Raya No. 31','Menteng, Jakarta Pusat'],['Rumah Pakan Ikan Nasional','Jl. Raya Parung Panjang No. 9','Parung Panjang, Bogor'],['PT. Sepatu Bola Indonesia','Jl. Raya Cibinong No. 66','Cibinong, Bogor'],['Kebun Sayuran Segar Puncak','Jl. Raya Puncak Km 62','Cipanas, Cianjur'],['PT. Bengkel Jaya Motor','Jl. Dewi Sartika No. 90','Cawang, Jakarta Timur'],['PT. Tirta Segar Pratama','Jl. Raya Citeureup Km 5','Citeureup, Bogor']];
/* sender yang wajib muncul di hari Kamis-Minggu (tanggal 24-27), diputar per hari */
const SPFEAT=['PT. Pupuk Subur Indonesia','Pasar Ikan Tuna Tanjung Priok','Glasgow Salmon Farming','Toko Keramik Nusantara','PT. Baja Maju Pratama','Pasar Ikan Tuna Pantai Indah Kapuk','PT. Tahu Sutera Jawa Barat','Pertanian Ubi Wonosobo'];
const SPCT=['Rina Maharani','Joko Santoso','Maya Putri','Dedi Kurniawan','Wulan Sari','Hendro Wibowo','Lisa Anggraini','Bayu Pratama'];
const SPNT=['Gate 2, ask for security at the front post','Call the contact 15 min before arrival','Loading dock is at the back of the building','Receptionist will hand over the documents','Fragile items, please handle with care','Use the side entrance, parking is limited'];
const SPCLS={'Scheduled':'sc','On the way':'ot','Picked up':'dv','Completed':'pu','Unassigned':'un','At risk':'rk','Cancelled':'cx'};
const SP_CHIPS=[['all','All'],['up','Upcoming'],['ot','On the way'],['it','Picked up'],['pu','Completed'],['un','Unassigned']];
const SPDN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const spDow=()=>(new Date().getDay()+6)%7;
let spToday=spDow();   /* 0=Senin */
const spDate=i=>{const d=new Date();d.setDate(d.getDate()-spToday+i);return d};
const SPC={};
function spDay(i){if(SPC[i])return SPC[i];
 const n=[10,11,12,13,14,18,16][i],L=[];
 const used=new Set(),usedD=new Set(),fe=i>=3?[0,1,2,3].map(x=>SPFEAT[(x+(i-3)*2)%SPFEAT.length]):[];
 for(let q=0;q<n;q++){const h=vHash('pk'+i+'-'+q);let co;if(q<fe.length)co=SPCO.find(c=>c[0]===fe[q]);else{let jx=(h+q*5)%SPCO.length;while(used.has(SPCO[jx][0]))jx=(jx+1)%SPCO.length;co=SPCO[jx]}used.add(co[0]);const pk=shPkg(co[0],''),t0=480+30*((h+q*5)%19),dv=(()=>{let d=(h+q*7)%SPDR.length;while(usedD.has(SPDR[d][0])&&usedD.size<SPDR.length)d=(d+1)%SPDR.length;usedD.add(SPDR[d][0]);return SPDR[d]})();
  L.push({k:i*100+q,id:'PCK-'+(2000+i*40+q),t0,co:co[0],addr:co[1],area:co[2],pkg:pk[0],kg:Math.round(pk[1]*(0.9+(h%5)*0.05)/10)*10,
   dr:dv[0],veh:dv[1],plate:'B '+(1000+h%9000)+' '+['ZAA','KFA','TXC','CDE','SDR','BNY'][h%6],ct:SPCT[h%SPCT.length],ph:'+62 8'+(11+h%9)+'-'+(1000+(h*7)%9000)+'-'+(1000+(h*13)%9000),note:SPNT[h%SPNT.length],st:'Scheduled',auto:dv[0],risk:q%7===2,dest:SPDEST[(h+q)%SPDEST.length][0],days:SPDEST[(h+q)%SPDEST.length][1],arr:SPDEST[(h+q)%SPDEST.length][2]})}
 L.sort((a,b)=>a.t0-b.t0);
 L.forEach((p,q)=>{p.id='PCK-'+(2000+i*40+q);if(q%6===4)p.dr=null;spUpd(p,i)});
 return SPC[i]=L}
const SP={day:spToday,f:'all',q:'',sel:null};
const SPUP=['Scheduled','Unassigned','At risk'],spIs=(p,f)=>f==='all'||(f==='up'?SPUP.includes(p.st):p.st==={ot:'On the way',it:'Picked up',pu:'Completed',un:'Unassigned'}[f]);
const spVis=()=>{const q=SP.q.trim().toLowerCase();return spDay(SP.day).filter(p=>spIs(p,SP.f)&&(!q||(p.id+' '+p.co+' '+p.area).toLowerCase().includes(q)))};
const spFind=k=>spDay(SP.day).find(p=>p.k===k);
function spKpiSet(){const L=spDay(spToday).filter(p=>p.st!=='Cancelled'),now=spNow(),done=L.filter(p=>['Picked up','Completed'].includes(p.st)).length,soon=L.filter(p=>p.t0>=now&&p.t0<=now+120&&!['Picked up','Completed'].includes(p.st));
 return [['Scheduled Today',L.length,`${done} done · ${L.length-done} upcoming`,'sp-k1'],['Starting Soon',soon.length,soon.length?'Next at '+shFmt(soon[0].t0):'Nothing in 2 hours','sp-k2'],['Unassigned',L.filter(p=>p.st==='Unassigned').length,'Need a driver','sp-k3'],['At Risk',L.filter(p=>p.st==='At risk').length,'Driver behind schedule','sp-k4']]}
SHK[2]=spKpiSet();
function spKpiRefresh(){spKpiSet().forEach(k=>{const e=$('#'+k[3]);if(e){e.dataset.count=k[1];e.textContent=(+k[1]).toLocaleString('id-ID');e.nextElementSibling.innerHTML=k[2]}})}
function spDays(){$('#spd').innerHTML=SPDN.map((n,i)=>{const d=spDate(i),c=spDay(i).filter(p=>p.st!=='Cancelled').length;return `<button class="sp-dy${i===SP.day?' on':''}${i===spToday?' td':''}" data-i="${i}"><small>${n}</small><b>${d.getDate()}</b><em>${c} pickups</em></button>`}).join('')}
function spChips(){const L=spDay(SP.day),cn={};SP_CHIPS.forEach(c=>cn[c[0]]=L.filter(p=>spIs(p,c[0])).length);
 $('#spch').innerHTML=SP_CHIPS.map(c=>`<button class="vf-chip${SP.f===c[0]?' on':''}" data-f="${c[0]}">${c[1]} ${cn[c[0]]}</button>`).join('')}
const spDrv=p=>p.dr?`<div class="sp-dr">${SHAV(p.dr)}<div><b>${p.dr}</b><small>${p.veh}</small></div></div>`:`<div class="sp-dr un"><span class="sp-av0"></span><div><b>Unassigned</b><small>Needs a driver</small></div></div>`;
function spList(anim,pick){const L=spVis(),prev=SP.sel;if(pick||!L.some(p=>p.k===SP.sel)){const f=L.find(p=>p.st!=='Completed')||L[0];SP.sel=f?f.k:null}
 let h='',last=-1,i=0;
 L.forEach(p=>{const hr=Math.floor(p.t0/60);if(hr!==last){last=hr;const c=L.filter(x=>Math.floor(x.t0/60)===hr).length;h+=`<div class="sp-gh"><span>${shFmt(hr*60)} – ${shFmt(hr*60+60)}</span><em>${c} pickup${c>1?'s':''}</em></div>`}
  h+=`<div class="sp-row sp-tr${p.k===SP.sel?' on':''}" data-k="${p.k}" style="--i:${anim?Math.min(i++,10):0}"><b class="sp-t">${shFmt(p.t0)}</b><div class="sp-sd"><b>${p.co}</b><small>${p.id} · ${p.area}</small></div><div class="sp-pk"><b>${p.pkg.split(',')[0]}</b><small>${(p.pkg.split(',')[1]||'').trim()}${p.pkg.includes(',')?' · ':''}${p.kg} kg</small></div>${spDrv(p)}<span><i class="sp-st ${SPCLS[p.st]}">${p.st}</i></span></div>`});
 $('#spb').innerHTML=h||'<p class="vf-none">No pickups in this view</p>';
 if(SP.sel!==prev)spDetail(true)}
const spFd=d=>d.toLocaleDateString('en-US',{day:'numeric',month:'short'})+', '+shFmt(d.getHours()*60+d.getMinutes());
const SPST=['Scheduled','Driver assigned','On the way','Arrived','Picked up','Completed'];
function spDetail(anim){const p=spFind(SP.sel),box=$('#spr');
 const go=()=>{if(!p){box.innerHTML='<p class="vf-empty">No pickup selected</p>';return}
  const cold=/fish|beef|milk|vegetable|produce|chicken|meal|tuna|salmon/i.test(p.pkg),frag=/electronic|ceramic|medicine/i.test(p.pkg),hnd=[cold?'Cold chain':'',frag?'Fragile':'',p.kg>5000?'Heavy load':''].filter(Boolean);
  const stage=({'Unassigned':1,'Scheduled':2,'At risk':2,'On the way':3,'Picked up':5,'Completed':6,'Cancelled':-1})[p.st];
  const tl=SPST.map((t,i)=>[t,i===0?shFmt(p.t0-180):i===1?shFmt(p.t0-120):i===2?shFmt(p.t0-30):i===3?shFmt(p.t0):i===4?shFmt(p.t0+20):(p.st==='Completed'?'':'Est. ')+spFd(spArr(p,SP.day))]);
  const day=spDate(SP.day),dl=day.toLocaleDateString('en-US',{weekday:'long',day:'numeric',month:'short'}),off=['Picked up','Completed','Cancelled'].includes(p.st);
  box.innerHTML=`<div class="sp-sc"><div class="sp-dh"><div><h4>${p.id}</h4><p>${SP.day===spToday?'Today':dl.split(',')[0]} · ${dl}</p></div><span class="sp-st ${SPCLS[p.st]}">${p.st}</span></div>
  <div class="sp-cd sp-win"><div><small>Pickup window</small><b>${shFmt(p.t0)} – ${shFmt(p.t0+30)}</b></div><div class="r"><small>Duration</small><b>30 min</b></div></div>
  <div class="sp-cd sp-win"><div><small>Destination</small><b>${p.dest}</b></div><div class="r"><small>${p.st==='Completed'?'Delivered':'Estimated arrival'}</small><b>${spFd(spArr(p,SP.day))}</b></div></div>
  <div class="sp-cd"><h5>Pickup Location</h5><div class="sp-lc"><div><b>${p.co}</b><small>${p.addr}, ${p.area}</small><p>${p.note}</p></div><div class="sp-map">${mtI('assets/pickups/maps/'+slug(p.id),'',1)}</div></div></div>
  <div class="sp-two"><div class="sp-cd"><h5>Sender Contact</h5><b class="sp-v">${p.ct}</b><small>${p.ph}</small></div><div class="sp-cd"><h5>Package</h5><b class="sp-v">${p.pkg}</b><small>${p.kg} kg</small>${hnd.length?`<div class="sp-tg">${hnd.map(x=>`<i>${x}</i>`).join('')}</div>`:''}</div></div>
  <div class="sp-cd sp-dc"><h5>Assigned Driver</h5>${p.dr?`<div class="sp-dd">${SHAV(p.dr)}<div><b>${p.dr}</b><small>${p.veh} · ${p.plate}</small></div><span class="eta">${p.st==='Completed'?'Completed':p.st==='Picked up'?'Delivering':'ETA '+shFmt(p.t0-5)}</span></div>`:`<div class="sp-dd"><span class="sp-av0 lg"></span><div><b>No driver assigned</b><small>Assign a driver before ${shFmt(p.t0)}</small></div></div>`}</div>
  <div class="sp-cd"><h5>Progress</h5><div class="sp-tl">${tl.map((t,i)=>`<div class="${stage<0?'u':i<stage?'d':i===stage?'c':'u'}"><i></i><span>${t[0]}</span><em>${i<=stage?t[1]:'—'}</em></div>`).join('')}</div></div></div>
  <div class="sp-ac"><button class="sh-b pri" data-a="as"${off?' disabled':''}>${p.dr?'Reassign Driver':'Assign Driver'}</button><button class="sh-b" data-a="rs"${off?' disabled':''}>Reschedule</button><button class="sh-b" data-a="ct">Contact Sender</button><button class="sh-b dg" data-a="cx"${off?' disabled':''}>Cancel Pickup</button></div>`};
 if(anim){box.classList.add('sw');setTimeout(()=>{go();box.classList.remove('sw')},200)}else go()}
let spBound=false,spCxT=0,spWeek=spDate(0).toDateString();
/* cek tiap menit: update status; kalau sudah ganti minggu, jadwal mulai dari awal */
function spTick(){const w=spDate(0).toDateString(),newWeek=w!==spWeek,newDay=spDow()!==spToday;
 if(newWeek){spWeek=w;Object.keys(SPC).forEach(k=>delete SPC[k])}
 if(newDay){spToday=spDow();SP.day=spToday}
 let ch=newWeek||newDay;Object.keys(SPC).forEach(i=>SPC[i].forEach(p=>{const s=p.st;spUpd(p,+i);if(s!==p.st)ch=true}));
 if(ch&&spBound)spRefresh(true);else spKpiRefresh()}
setInterval(spTick,60000);
function spRefresh(keepDetail){spDays();spChips();spList(false);spKpiRefresh();if(keepDetail)spDetail(false)}
function spAct(a){const p=spFind(SP.sel);if(!p)return;
 if(a==='as'){const pool=SPDR,cur=pool.findIndex(d=>d[0]===p.dr),n=pool[(cur+1+(cur<0?(vHash(p.id)%pool.length):0))%pool.length];p.dr=n[0];p.veh=n[1];spUpd(p,SP.day);toast(p.dr+' assigned to '+p.id);spRefresh(true);return}
 if(a==='rs'){p.t0+=30;spUpd(p,SP.day);spDay(SP.day).sort((x,y)=>x.t0-y.t0);toast(p.id+' rescheduled to '+shFmt(p.t0));spRefresh(true);return}
 if(a==='ct'){toast('Calling '+p.ct+'…');return}
 if(a==='cx'){const b=$('#spr [data-a="cx"]');if(!b.classList.contains('ask')){b.classList.add('ask');b.textContent='Confirm cancel?';spCxT=setTimeout(()=>{b.classList.remove('ask');b.textContent='Cancel Pickup'},3000);return}
  clearTimeout(spCxT);p.st='Cancelled';toast(p.id+' cancelled');spRefresh(true)}}
function initSp(){spDays();spChips();spList(true,true);spDetail(false);
 if(spBound)return;spBound=true;
 $('#spd').addEventListener('click',e=>{const b=e.target.closest('.sp-dy');if(!b)return;SP.day=+b.dataset.i;SP.f='all';spDays();spChips();spList(true,true)});
 $('#spch').addEventListener('click',e=>{const c=e.target.closest('.vf-chip');if(!c)return;SP.f=c.dataset.f;spChips();spList(false,true)});
 $('#spq').addEventListener('input',e=>{SP.q=e.target.value;spList(false,true)});
 $('#spb').addEventListener('click',e=>{const t=e.target.closest('.sp-tr');if(!t||+t.dataset.k===SP.sel)return;SP.sel=+t.dataset.k;$$('.sp-tr',$('#spb')).forEach(x=>x.classList.toggle('on',x===t));spDetail(true)});
 $('#spr').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)spAct(b.dataset.a)});
 $('#spf').onclick=()=>toast('Filter options coming soon');$('#spc').onclick=()=>toast('Create pickup form coming soon')}


/* ================= WAREHOUSE & HUB OPS =================
   Gambar yang kamu upload sendiri (JPG/PNG/JPEG/WEBP):
   - Foto hub  : assets/warehouse/<kode-hub>.jpg       (foto utama, mis. cakung-mega-hub.jpg)
                 assets/warehouse/<kode-hub>-2.jpg, -3.jpg, -4.jpg, -5.jpg   (galeri; jumlah foto tiap hub 3-5, sisanya jadi "+N")
   Data hub di bawah = contoh. Wilayah: Java, Medan, South Sumatra. */
const WHR=[['all','All Regions'],['java','Java'],['medan','Medan'],['sumsel','South Sumatra']];
const WHCH=[['all','All'],['Operational','Operational'],['Busy','Busy'],['Attention','Need Attention']];
const WHST={Operational:'ok',Busy:'bz',Attention:'at'};
const WHRG={java:"Connected to the Trans-Java toll corridor, it feeds Java's busiest delivery lanes.",medan:"Serves North Sumatra's commercial centres and the Medan–Binjai–Deli Serdang area.",sumsel:"Serves South Sumatra, with daily line-haul links to Palembang and the surrounding districts."};
/* [kode, nama, kota, provinsi, wilayah, tipe, status, area layanan] */
const WHD=[
['cakung-mega-hub','Cakung Mega Hub','Cakung, East Jakarta','Jakarta','java','Mega Hub','Busy','Greater Jakarta, Bekasi and the Trans-Java line-haul'],
['daan-mogot-hub','Daan Mogot Hub','Cengkareng, West Jakarta','Jakarta','java','Hub','Operational','West Jakarta and Tangerang'],
['cikarang-dc','Cikarang Distribution Center','Cikarang, Bekasi','West Java','java','Distribution Center','Operational','East Bekasi, Karawang and Purwakarta'],
['bsd-sort-center','BSD Sort Center','BSD City, South Tangerang','Banten','java','Sort Center','Operational','South Tangerang, Serpong and Depok'],
['sentul-hub','Sentul Hub','Sentul, Bogor','West Java','java','Hub','Operational','Bogor, Cianjur and Sukabumi'],
['gedebage-hub','Gedebage Hub','Gedebage, Bandung','West Java','java','Distribution Center','Busy','Greater Bandung and the Priangan area'],
['kaligawe-hub','Kaligawe Hub','Kaligawe, Semarang','Central Java','java','Distribution Center','Operational','Semarang, Demak and Kendal'],
['sleman-hub','Sleman Hub','Sleman, Yogyakarta','Special Region of Yogyakarta','java','Hub','Operational','Yogyakarta, Sleman and Bantul'],
['rungkut-mega-hub','Rungkut Mega Hub','Rungkut, Surabaya','East Java','java','Mega Hub','Attention','Surabaya, Sidoarjo and Gresik'],
['singosari-hub','Singosari Hub','Singosari, Malang','East Java','java','Hub','Operational','Malang Raya and Pasuruan'],
['plumbon-hub','Plumbon Hub','Plumbon, Cirebon','West Java','java','Hub','Operational','Cirebon, Indramayu and Kuningan'],
['amplas-mega-hub','Amplas Mega Hub','Amplas, Medan','North Sumatra','medan','Mega Hub','Busy','Medan, Deli Serdang and the Trans-Sumatra line-haul'],
['marelan-hub','Marelan Hub','Marelan, Medan','North Sumatra','medan','Hub','Operational','North Medan and the Belawan port area'],
['binjai-hub','Binjai Hub','Binjai City, Binjai','North Sumatra','medan','Hub','Operational','Binjai and Langkat'],
['lubuk-pakam-hub','Lubuk Pakam Hub','Lubuk Pakam, Deli Serdang','North Sumatra','medan','Sort Center','Attention','Deli Serdang and Serdang Bedagai'],
['kertapati-hub','Kertapati Hub','Kertapati, Palembang','South Sumatra','sumsel','Distribution Center','Operational','Palembang and Banyuasin'],
['jakabaring-hub','Jakabaring Hub','Jakabaring, Palembang','South Sumatra','sumsel','Sort Center','Busy','South Palembang and Ogan Ilir'],
['prabumulih-hub','Prabumulih Hub','East Prabumulih, Prabumulih','South Sumatra','sumsel','Hub','Attention','Prabumulih, Muara Enim and Lahat']];
const WHMG=['Anton Wijaya','Siska Permata','Bambang Hartono','Rini Kusumawati','Yusuf Maulana','Dewi Anggraini','Fajar Nugroho','Lestari Handayani','Hendra Saputra'];
const WHFC=['24/7 Operations','Parcel Sorting Line','Loading Docks','CCTV & Access Control','Forklift Fleet','Fire Safety System','Cold Storage','Returns Handling'];
const WHAL=['Inbound queue at Dock 3 is over 40 min','Sorting line B is running at 60% capacity','Dock 4 under maintenance until 02.00 pm','Overflow trucks waiting at the main gate','Cold storage temperature check due at 03.00 pm'];
const WH=WHD.map(r=>{const h=vHash(r[0]),t=r[5],st=r[6],mega=t==='Mega Hub',small=t==='Hub',
 cap=st==='Attention'?90+h%7:st==='Busy'?81+h%9:56+h%22,dT=mega?14:small?6:10,dA=st==='Attention'?dT-3:st==='Busy'?dT-1:dT-(h%2),area=(mega?18000:small?5200:9500)+(h%12)*100,
 parcels=(mega?4000:t==='Distribution Center'?2900:t==='Sort Center'?2500:1300)+h%900,
 fac=[WHFC[0],WHFC[1],WHFC[2],WHFC[3],WHFC[4],WHFC[5]].filter((_,i)=>mega||!small||i!==1).concat(mega||h%3===0?['Cold Storage']:[],h%2?['Returns Handling']:[]),
 cl=v=>Math.max(30,Math.min(99,v));
 return {k:r[0],name:r[1],city:r[2],prov:r[3],rg:r[4],type:t,st,cov:r[7],cap,parcels,dA,dT,area,staff:Math.round(area/60),veh:dT*2+h%8,
  dwell:st==='Attention'?`3 h ${h%40} min`:st==='Busy'?`2 h ${h%50} min`:`1 h ${10+h%40} min`,
  mgr:WHMG[h%WHMG.length],ph:'+62 8'+(11+h%9)+'-'+(1000+(h*7)%9000)+'-'+(1000+(h*13)%9000),hrs:small?'06.00 am – 10.00 pm':'24 hours',n:3+h%3,fac,
  zones:[['Sorting Area',cl(cap+4-h%7)],['Bulk Storage',cl(cap-6+h%9)],['Dock & Staging',cl(cap+2-h%5)],['Returns Area',cl(cap-18+h%12)]],
  al:st==='Attention'?[WHAL[h%5],WHAL[(h+2)%5]]:st==='Busy'?[WHAL[h%5]]:[],
  desc:`${r[1]} is Lalamove's ${t.toLowerCase()} for ${r[7]}. It handles inbound consolidation, sorting and last-mile dispatch with ${dT} loading docks and ${area.toLocaleString('id-ID')} m² of operating space. ${WHRG[r[4]]}`}});
const WHS={rg:'all',f:'all',q:'',sel:'cakung-mega-hub'};
const WHSVG='<svg viewBox="0 0 64 48"><path d="M4 20 32 6l28 14v26H4z"/><rect x="14" y="26" width="10" height="20" rx="1"/><rect x="27" y="26" width="10" height="20" rx="1"/><rect x="40" y="26" width="10" height="20" rx="1"/></svg>';
function whErr(i){const x=POX.split(','),n=+i.dataset.n+1;if(n<x.length){i.dataset.n=n;i.src=i.dataset.wb+'.'+x[n]}else{i.onerror=null;const s=document.createElement('span');s.className='wh-ph';s.innerHTML=WHSVG+(i.dataset.pl?`<em>Upload: ${i.dataset.wb}.jpg</em>`:'');i.replaceWith(s)}}
const whI=(b,pl)=>`<img src="${b}.jpg" alt="" data-wb="${b}" data-n="0"${pl?' data-pl="1"':''} onerror="whErr(this)">`;
const whFind=k=>WH.find(h=>h.k===k);
const whIn=rg=>WH.filter(h=>rg==='all'||h.rg===rg);
const whVis=()=>{const q=WHS.q.trim().toLowerCase();return whIn(WHS.rg).filter(h=>(WHS.f==='all'||h.st===WHS.f)&&(!q||(h.name+' '+h.city+' '+h.prov).toLowerCase().includes(q)))};
const whAvg=L=>L.length?Math.round(L.reduce((a,h)=>a+h.cap,0)/L.length):0;
function whKpis(){const att=WH.filter(h=>h.st==='Attention').length,hi=WH.filter(h=>h.cap>=85).length,ct=r=>WH.filter(h=>h.rg===r).length;
 $('#whk').innerHTML=[['Active Hubs',WH.length,'','Java '+ct('java')+' · Medan '+ct('medan')+' · S. Sumatra '+ct('sumsel')],['Avg. Capacity Used',whAvg(WH),'%',hi+' hubs above 85%'],['Parcels in Hubs Today',WH.reduce((a,h)=>a+h.parcels,0),'','<b class="gr">+ 6%</b> vs Yesterday'],['Hubs Need Attention',att,'','Capacity &amp; dock delays']]
  .map(k=>`<div class="kpi"><div class="t">${k[0]}</div><div class="num" data-count="${k[1]}"${k[2]?` data-suf="${k[2]}"`:''}>0</div><div class="sub">${k[3]}</div></div>`).join('')}
function whRegions(){$('#whr').innerHTML=WHR.map(r=>{const L=whIn(r[0]),a=whAvg(L);return `<button class="wh-rc${WHS.rg===r[0]?' on':''}" data-r="${r[0]}"><b>${r[1]}</b><small>${L.length} hubs</small><div class="wh-cp"><span>${a}%</span><i><u style="width:${a}%"></u></i></div></button>`}).join('')}
function whChips(){const L=whIn(WHS.rg);$('#whc').innerHTML=WHCH.map(c=>`<button class="vf-chip${WHS.f===c[0]?' on':''}" data-f="${c[0]}">${c[1]} ${c[0]==='all'?L.length:L.filter(h=>h.st===c[0]).length}</button>`).join('')}
function whList(anim,pick){const L=whVis(),prev=WHS.sel;if(pick||!L.some(h=>h.k===WHS.sel))WHS.sel=L.length?L[0].k:null;
 $('#whl').innerHTML=L.length?L.map((h,i)=>`<div class="wh-c${h.k===WHS.sel?' on':''}" data-k="${h.k}" style="--i:${anim?Math.min(i,8):0}"><div class="wh-im">${whI('assets/warehouse/'+h.k)}<span class="wh-bd ${WHST[h.st]}">${h.st==='Attention'?'Need attention':h.st}</span><span class="wh-tp">${h.type}</span></div><div class="wh-bo"><b>${h.name}</b><small>${h.city}</small><div class="wh-cp"><span>${h.cap}% used</span><i><u class="${h.cap>=90?'hi':''}" style="width:${h.cap}%"></u></i></div><div class="wh-mt"><span>${h.parcels.toLocaleString('id-ID')} parcels</span><span>${h.dA}/${h.dT} docks</span></div></div></div>`).join(''):'<p class="vf-none">No hub found</p>';
 if(WHS.sel!==prev)whDetail(true)}
function whPhotos(h){const box=$('#whph');if(!box)return;h.cur=h.cur||0;const n=h.n,at=i=>`assets/warehouse/${h.k}${(((h.cur+i)%n)+n)%n?'-'+((((h.cur+i)%n)+n)%n+1):''}`;
 box.innerHTML=`<button class="wh-big">${whI(at(0),1)}</button><button class="wh-sm a" data-ph="1">${whI(at(1))}</button><button class="wh-sm b${n>3?' dim':''}" data-ph="2">${whI(at(2))}${n>3?`<em>+${n-3}</em>`:''}</button>`}
function whDetail(anim){const h=whFind(WHS.sel),box=$('#whd');
 const go=()=>{if(!h){box.innerHTML='<p class="vf-empty">No hub selected</p>';return}
  const rgn=WHR.find(r=>r[0]===h.rg)[1];
  box.innerHTML=`<div class="wh-sc"><div class="wh-pg" id="whph"></div>
  <div class="wh-dh"><div><h4>${h.name}</h4><p>${h.city} · ${h.prov}</p></div><span class="wh-bd ${WHST[h.st]}">${h.st==='Attention'?'Need attention':h.st}</span></div>
  <div class="wh-tg"><i>${h.type}</i><i>${rgn}</i><i>${h.hrs}</i></div>
  <p class="wh-ds">${h.desc}</p>
  <div class="wh-km"><div><small>Capacity used</small><b>${h.cap}%</b><i><u class="${h.cap>=90?'hi':''}" style="width:${h.cap}%"></u></i></div><div><small>Parcels today</small><b>${h.parcels.toLocaleString('id-ID')}</b></div><div><small>Docks active</small><b>${h.dA}/${h.dT}</b></div><div><small>Avg. dwell time</small><b>${h.dwell}</b></div></div>
  <div class="wh-cd"><h5>Capacity by Zone</h5>${h.zones.map(z=>`<div class="wh-zb"><div><span>${z[0]}</span><span>${z[1]}%</span></div><i><u class="${z[1]>=90?'hi':''}" style="width:${z[1]}%"></u></i></div>`).join('')}</div>
  <div class="wh-cd"><h5>Facilities</h5><div class="wh-fc">${h.fac.map(f=>`<i>${f}</i>`).join('')}</div></div>
  <div class="wh-cd wh-if"><div><span>Hub manager</span><b>${h.mgr} · ${h.ph}</b></div><div><span>Operating hours</span><b>${h.hrs}</b></div><div><span>Warehouse area</span><b>${h.area.toLocaleString('id-ID')} m²</b></div><div><span>Staff on shift</span><b>${h.staff} people</b></div><div><span>Vehicles at hub</span><b>${h.veh} units</b></div></div>
  <div class="wh-cd wh-al"><h5>Active Alerts</h5>${h.al.length?h.al.map(a=>`<div><i></i><span>${a}</span></div>`).join(''):'<div class="ok"><i></i><span>No active alerts. Everything is running normally.</span></div>'}</div></div>
  <div class="wh-ac"><button class="sh-b pri" data-a="map">View on Map</button><button class="sh-b" data-a="ct">Contact Manager</button><button class="sh-b" data-a="cp">Manage Capacity</button></div>`;
  whPhotos(h)};
 if(anim){box.classList.add('sw');setTimeout(()=>{go();box.classList.remove('sw')},200)}else go()}
let whBound=false;
function initWh(){whKpis();whRegions();whChips();whList(true);whDetail(false);
 if(whBound)return;whBound=true;
 $('#whr').addEventListener('click',e=>{const b=e.target.closest('.wh-rc');if(!b)return;WHS.rg=b.dataset.r;WHS.f='all';whRegions();whChips();whList(false,true)});
 $('#whc').addEventListener('click',e=>{const c=e.target.closest('.vf-chip');if(!c)return;WHS.f=c.dataset.f;whChips();whList(false,true)});
 $('#whq').addEventListener('input',e=>{WHS.q=e.target.value;whList(false,true)});
 $('#whl').addEventListener('click',e=>{const c=e.target.closest('.wh-c');if(!c||c.dataset.k===WHS.sel)return;WHS.sel=c.dataset.k;$$('.wh-c',$('#whl')).forEach(x=>x.classList.toggle('on',x===c));whDetail(true)});
 $('#whd').addEventListener('click',e=>{const p=e.target.closest('[data-ph]');const h=whFind(WHS.sel);
  if(p&&h){h.cur=(h.cur+ +p.dataset.ph)%h.n;whPhotos(h);return}
  const b=e.target.closest('[data-a]');if(!b||!h)return;
  if(b.dataset.a==='map')toast('Opening '+h.name+' on map…');
  if(b.dataset.a==='ct')toast('Calling '+h.mgr+'…');
  if(b.dataset.a==='cp')toast('Capacity settings for '+h.name+' coming soon')});
 $('#whm').onclick=()=>toast('Map view coming soon');$('#wha').onclick=()=>toast('Add hub form coming soon')}


/* ================= ROUTE & ZONE PLANNING ================= */
const RZNOW=9.42;
const RZR=[
{k:'05',st:'In Transit',a:'Semarang',b:'Bandung',eta:'10.25',n:4,id:'#9988785611',drv:'Gavin Bennett',load:77,bar:[6,10.42],stops:[['01.30 am','Semarang Hub','Departure Schedule'],['04.15 am','Pekalongan','Stop - Done'],['06.30 am','Tegal','Stop - Done'],['10.45 am','Hub Cirebon','Stop- <em>Hub Transit</em> - Done'],['07.00 pm','Purwakarta','Stop - Done'],['11.30 pm','Jakarta','Done'],['08.15 am','Bandung Hub','Heading to','now'],['10.25 am','Bandung (Delivered)','Arrived at the destination','next']]},
{k:'08',st:'Picked Up',a:'Tangerang',b:'Bandung',eta:'11.10',n:3,id:'#457879576',drv:'Ian Callahan',load:81,bar:[7.5,11.17],stops:[['07.30 am','Tangerang Hub','Departure Schedule'],['08.15 am','Jakarta','Stop - Done'],['08.30 am','Purwakarta','Stop - Done'],['09.50 am','Bandung Hub','Heading to','now'],['11.10 pm','Bandung (Delivered)','Arrived at the destination','next']]},
{k:'14',st:'In Transit',a:'Jakarta',b:'London',eta:'11.30',n:5,id:'#7453321657',drv:'Elias Hart',load:86,bar:[8.6,11.5],stops:[['08:35 am','Jakarta','Departure Schedule'],['02:20 pm','(CGK) Jakarta - (SIN) Singapore','Transit - Done'],['09.10 pm','(SIN) Singapore - (DXB) Dubai','Heading to','now'],['09.45 am','(DXB) Dubai - (AMS) Amsterdam','Arrived at the destination','next'],['10.30 pm','(AMS) Amsterdam - (LHR) London','Arrived at the destination','next'],['07:15 am','(LHR) London - Hounslow Hub','Arrived at the destination','next'],['04:40 pm','Hounslow Hub - Acton Hub','Arrived at the destination','next'],['04:20 am','Acton Hub - Islington Hub','Arrived at the destination','next'],['11:30 am','London (Delivered)','Arrived at the destination','next']]},
{k:'01',st:'Picked Up',a:'Gading Serpong',b:'Tanjung Priok',eta:'10.10',n:3,id:'#7166512342',drv:'Arthur Vance',load:96,bar:[8.5,10.17],stops:[['08.30 am','Gading Serpong','Departure Schedule'],['08.55 am','Alam Sutera','Heading to','now'],['09.20 am','Kembangan','Arrived at the destination','next'],['09.45 am','Pluit Hub','Arrived at the destination','next'],['10.10 am','Tanjung Priok (Delivered)','Arrived at the destination','next']]},
{k:'09',st:'In Transit',a:'Cibubur',b:'Cibinong',eta:'09.45',n:4,id:'#2333210981',drv:'Felix Mercer',load:83,bar:[8.75,9.75],stops:[['08.45 am','Cibubur','Departure Schedule'],['08.57 am','Harjamukti','Stop - Done'],['09.10 am','Cimanggis Hub','Stop - Done'],['09.22 am','Tapos','Stop - Done'],['09.34 am','Citeureup Hub','Heading to','now'],['09.45 am','Cibinong (Delivered)','Arrived at the destination','next']]},
{k:'10',st:'In Transit',a:'Tangerang',b:'Surabaya',eta:'11.50',n:5,id:'#7453321657',drv:'Marco Santoso',load:94,bar:[8.5,11.83],stops:[['08.30 pm','Tangerang Hub','Departure Schedule'],['10.15 pm','Bekasi Hub','Stop - Done'],['01.10 am','Cirebon','Heading to','now'],['04.45 am','Semarang Hub','Arrived at the destination','next'],['07.30 am','Solo Hub','Arrived at the destination','next'],['10.15 am','Mojokerto','Arrived at the destination','next'],['11.50 pm','Surabaya (Delivered)','Arrived at the destination','next']]},
{k:'04',st:'In Transit',a:'Sudirman',b:'Thamrin',eta:'09.58',n:0,id:'#3444567811',drv:'Dimas Prakoso',load:49,bar:[9.08, 9.97],stops:[['09.05 am','Sudirman','Departure Schedule'],['09.20 am','Dukuh Atas','Heading to','now'],['09.58 am','Thamrin (Delivered)','Arrived at the destination','next']]},
{k:'11',st:'In Transit',a:'Banyuwangi',b:'Sukabumi',eta:'01.45',n:6,id:'#3211209876',drv:'Hendra Wijaya',load:87,bar:[6, 13.75],stops:[['02.45 pm','Banyuwangi','Departure Schedule'],['09.30 pm','Probolinggo Hub','Stop - Done'],['06.15 am','Surabaya Hub','Stop - Done'],['05.40 pm','Solo Hub','Stop - Done'],['03.20 am','Semarang Hub','Heading to','now'],['02.50 pm','Cirebon Hub','Arrived at the destination','next'],['08.15 am','Bandung Hub','Arrived at the destination','next'],['01.45 pm','Sukabumi (Delivered)','Arrived at the destination','next']]},
{k:'15',st:'In Transit',a:'Jakarta',b:'Tokyo',eta:'10.30',n:5,id:'#5555123453',drv:'Kenji Watanabe',load:100,bar:[7, 10.5],stops:[['07.35 pm','Jakarta - Tanjung Priok Port','Departure Schedule'],['02.20 pm','Port of Singapore','Transit - Stop'],['04.45 pm','Cat Lai Port, Vietnam','Transit - Stop'],['09.10 pm','Port of Hong Kong','Heading to','now'],['06.30 pm','Port of Kaohsiung, Taiwan','Arrived at the destination','next'],['10.15 pm','Port of Yokohama, Japan','Arrived at the destination','next'],['10.30 am','Tokyo (Delivered)','Arrived at the destination','next']]},
{k:'07',st:'In Transit',a:'Bogor',b:'Harmoni',eta:'06.30',n:1,id:'#4566716541',drv:'Rizky Pratama',load:88,bar:[15.58, 18],stops:[['03.35 pm','Bogor','Departure Schedule'],['09.20 am','Cawang','Heading to','now'],['06.30 pm','Harmoni (Delivered)','Arrived at the destination','next']]}];
const RZCL=['#b23814','#1e3ea1','#8f1515','#595959','#c2650a','#1c6b45'];
let RZSEL='05',rzBound=false;
const RZX=['png','jpg','jpeg','webp'];
function rzErr(i){const L=i.dataset.l.split(','),n=+i.dataset.n+1;if(n<L.length*RZX.length){i.dataset.n=n;i.src=L[Math.floor(n/RZX.length)]+'.'+RZX[n%RZX.length]}else{i.onerror=null;i.remove()}}
const rzImg=(dir,r)=>{const p=`assets/route-zone/${dir}/`,L=dir==='maps'?[p+`trck-${r.k}-rute`,p+`trck-${r.k}`,p+'default-rute']:[p+`trck-${r.k}`];
 return `<img src="${L[0]}.png" data-l="${L}" data-n="0" alt="${dir==='maps'?'Route map':'Truck'} TRCK-${r.k}" onerror="rzErr(this)"${dir==='trucks'?' onload="rzDark(this)"':''}>`};
/* foto truk: di dark mode pakai <nama>-dark (kalau file-nya ada), sama seperti Fleet On Duty */
function rzDark(i){if(i.dataset.b)return;const m=i.getAttribute('src').match(/^(.*)\.(\w+)$/);i.dataset.b=m[1];i.dataset.e=m[2];themeImgs(i.parentNode)}
const rzPct=h=>Math.max(0,Math.min(100,(h-6)/12*100));
function rzList(){const q=$('#rzq').value.trim().toLowerCase();
 const L=RZR.filter(r=>`trck-${r.k} ${r.a} ${r.b} ${r.id}`.toLowerCase().includes(q));
 $('#rzli').innerHTML=L.map(r=>`<button class="rz-c${r.k===RZSEL?' on':''}" data-k="${r.k}"><span><b>TRCK-${r.k}</b><i class="${r.st==='Picked Up'?'pu':''}">• ${r.st}</i></span><span>${r.a} → ${r.b}</span><small>ETA ${r.eta} &nbsp;•&nbsp; ${r.n} Stop</small></button>`).join('')||'<p class="mute">No routes found.</p>'}
function rzShow(){const r=RZR.find(x=>x.k===RZSEL);
 $('#rzm').innerHTML=`<span>Add map image: assets/route-zone/maps/trck-${r.k}-rute.png</span>${rzImg('maps',r)}`;
 $('#rzg').innerHTML=RZR.map((x,i)=>`<button class="rz-row${x.k===RZSEL?' on':''}" data-k="${x.k}" aria-label="TRCK-${x.k}, ${x.a} to ${x.b}"><b>TRCK-${x.k}</b><span><i style="left:${rzPct(x.bar[0])}%;width:${rzPct(x.bar[1])-rzPct(x.bar[0])}%;background:${RZCL[i%RZCL.length]}"></i></span></button>`).join('')+`<div class="rz-now" style="--p:${rzPct(RZNOW)/100}"></div>`;
 $('#rzr').innerHTML=`<h3>TRCK-${r.k} <em>${r.id}</em></h3><small class="mute">Driver: ${r.drv}</small><div class="rz-tk">${rzImg('trucks',r)}</div><h3>Payload: ${r.load}%</h3><small class="mute">Remaining space: ${100-r.load}%</small><h3 class="rz-sq">Stop sequence:</h3><ol>${r.stops.map(s=>`<li class="${s[3]||''}"><time>${s[0]}</time><div><b>${s[1]}</b><small>${s[2]}</small></div></li>`).join('')}</ol>`}
function rzPick(e){const b=e.target.closest('[data-k]');if(!b)return;RZSEL=b.dataset.k;rzList();rzShow()}
function initRz(){
 $('#rzk').innerHTML=[['Active Rute',42,'',"8 haven't left yet"],['On Time',93,'%','Target <b class="gr">95%</b>'],['Average ETA',48,' Min','Shipment'],['Areas requiring attention',3,'','Traffic jams and a shortage of drivers']].map(k=>`<div class="kpi"><div class="t">${k[0]}</div><div class="num" data-count="${k[1]}" data-suf="${k[2]}">0</div><div class="sub">${k[3]}</div></div>`).join('');
 rzList();rzShow();
 if(rzBound)return;rzBound=true;regIcons($('#v-rz'));
 $('#rzq').addEventListener('input',rzList);
 $('#rzli').addEventListener('click',rzPick);
 $('#rzg').addEventListener('click',rzPick)}
/* ================= ANALYTICS / REPORTS ================= */
const AN={type:'All',q:'',low:false,pg:1,PS:8,range:14};
/* angka untuk truk yang ada di desain: [trips, on-time, menit, km, tipe]; sisanya dibuat otomatis */
const ANFIX={'TRCK-09|Felix Mercer':[156,97,36,4120,'Pickup'],'TRCK-01|Arthur Vance':[142,96,41,3820,'Van'],'TRCK-07|Rizky Pratama':[133,96,44,3540,'Van'],'TRCK-04|Dimas Prakoso':[128,94,38,2960,'Reefer'],'TRCK-08|Ian Callahan':[118,95,52,9870,'Box truck'],'TRCK-10|Marco Santoso':[97,89,61,13240,'Box truck'],'TRCK-11|Hendra Wijaya':[64,92,58,15800,'Reefer'],'TRCK-05|Gavin Bennett':[36,91,66,11320,'Container']};
const anType=m=>/boeing|airbus|freighter/i.test(m)?'Air cargo':/reefer/i.test(m)?'Reefer':/elf|carry|pick/i.test(m)?'Pickup':/ducato|innova|hiace|gran ?max|van/i.test(m)?'Van':/scania|hino 700|container|40ft|20ft/i.test(m)?'Container':'Box truck';
/* daftar armada diambil langsung dari data All Shipments (SHD), digabung per truk + driver */
let ANL=null;
function anList(){if(ANL)return ANL;const m=new Map();
 SHD.forEach(r=>{const [no,,,a,b,dr,veh]=r;if(dr==='Unassigned'||no==='-')return;const code=no.slice(0,7),k=code+'|'+dr;if(m.has(k))return;
  const h=vHash('an'+k),f=ANFIX[k]||[40+h%110,88+h%11,34+h%35,2500+(h%1300)*10,anType(veh)];
  m.set(k,{code,dr,veh,route:a+' → '+b,trips:f[0],on:f[1],min:f[2],km:f[3],type:f[4]})});
 return ANL=[...m.values()].sort((x,y)=>y.trips-x.trips)}
const anNum=n=>n.toLocaleString('id-ID');
const anVis=()=>anList().filter(x=>(AN.type==='All'||x.type===AN.type)&&(!AN.low||x.on<95)&&`${x.code} ${x.dr} ${x.route} ${x.veh}`.toLowerCase().includes(AN.q));
function anTable(){const L=anVis(),pages=Math.max(1,Math.ceil(L.length/AN.PS));AN.pg=Math.min(AN.pg,pages);const s=(AN.pg-1)*AN.PS,P=L.slice(s,s+AN.PS);
 $('#anrows').innerHTML=P.map(x=>`<tr><td><b>${x.code}</b><small>${x.type} · ${x.veh}</small></td><td><div class="an-dr">${SHAV(x.dr)}<b>${x.dr}</b></div></td><td><b>${x.route}</b></td><td><b>${x.trips}</b></td><td><i class="an-p ${x.on>=95?'g':x.on>=90?'y':'r'}">${x.on}%</i></td><td><b>${x.min} min</b></td><td><b>${anNum(x.km)} km</b></td></tr>`).join('')||'<tr><td colspan="7" class="mute">No vehicles found.</td></tr>';
 $('#aninfo').textContent=L.length?`Showing ${s+1}-${s+P.length} of ${L.length} vehicles`:'';
 const b=(t,p,on,off)=>`<button data-p="${p}" class="${on?'on':''}"${off?' disabled':''}>${t}</button>`;
 $('#anpg').innerHTML=b('Prev',AN.pg-1,0,AN.pg===1)+Array.from({length:pages},(_,i)=>b(i+1,i+1,AN.pg===i+1)).join('')+b('Next',AN.pg+1,0,AN.pg===pages);
 $('#anc').innerHTML=['All','Van','Pickup','Box truck','Reefer','Container','Air cargo'].map(t=>`<button data-t="${t}" class="${AN.type===t?'on':''}">${t==='All'?'All '+anList().length:t}</button>`).join('');
 $('#anf').textContent=AN.low?'Filter: below 95%':'Filter'}
function anChart(){const base=[352,368,340,396,412,374,309,296,400,428,415,446,431,468],all=Array.from({length:16},(_,i)=>320+vHash('d'+i)%110).concat(base).slice(-AN.range);
 $('#anb').innerHTML=all.map((v,i)=>{const d=new Date();d.setDate(d.getDate()-(all.length-1-i));return `<div title="${v} trips"><span><i style="height:${v/500*100}%">${i===all.length-1?`<b>${v}</b>`:''}</i></span><small>${d.getDate()}</small></div>`}).join('');
 $('#anr').innerHTML=[7,14,30].map(n=>`<button data-r="${n}" class="${AN.range===n?'on':''}">${n} days</button>`).join('');
 anGrow($$('#anb i'),'height',AN.range>14?20:45)}
/* bar tumbuh dari 0, muncul bergantian */
function anGrow(els,prop,step){els.forEach((el,i)=>el.animate([{[prop]:'0%'},{[prop]:el.style[prop]}],{duration:900,delay:200+i*step,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))}
const anRows=L=>[['Vehicle','Model','Driver','Route','Trips','On-time %','Avg min','Distance km'],...L.map(x=>[x.code,x.veh,x.dr,x.route,x.trips,x.on,x.min,x.km])];
let anBound=false;
function initAn(){
 const now=new Date(),from=new Date(now);from.setDate(from.getDate()-29);const f=(d,o)=>d.toLocaleDateString('en-GB',o),sm={day:'numeric',month:'short'};
 $('#and').innerHTML=`${f(now,{weekday:'long'})}, <b>${now.toLocaleDateString('en-US',{month:'long',day:'numeric'})}</b> · Last 30 days (${f(from,sm)} to ${f(now,sm)})`;
 $('#ank').innerHTML=[['Completed Trips',12480,0,'','+9% vs previous 30 days'],['On-Time Rate',94.6,1,'%','Target 95%'],['Avg. Delivery Time',48,0,' min','3 min faster than before'],['Total Distance',186420,0,' km','Across 640 vehicles']].map(k=>`<div class="kpi"><div class="t">${k[0]}</div><div class="num" data-count="${k[1]}" data-dec="${k[2]}" data-suf="${k[3]}"${k[2]?' data-fmt="id"':''}>0</div><div class="sub">${k[4]}</div></div>`).join('');
 $('#ant').innerHTML=[['Van',3420],['Pickup',2980],['Box truck',2650],['Reefer',1620],['Container',1040],['Air cargo',770]].map(t=>`<div class="an-ty"><span>${t[0]}</span><b>${anNum(t[1])}</b><i><u style="width:${t[1]/34.2}%"></u></i></div>`).join('');
 $('#antop').innerHTML=[...anList()].sort((a,b)=>b.on-a.on||b.trips-a.trips).slice(0,3).map((x,i)=>`<div class="an-it"><em>${i+1}</em><div><b>${x.dr}</b><small>${x.code} · ${x.trips} trips</small></div><i class="an-p g">${x.on}%</i></div>`).join('');
 $('#anqr').innerHTML=[['Monthly fleet report','PDF, '+f(now,{month:'long',year:'numeric'}),'pdf'],['Trip log','Excel, completed fleet','log'],['On-time summary','XLSX, by vehicle and route','ontime']].map(r=>`<div class="an-it"><div><b>${r[0]}</b><small>${r[1]}</small></div><button class="an-btn" data-x="${r[2]}">Download</button></div>`).join('');
 anChart();anTable();
 anGrow($$('#ant u'),'width',90);
 if(anBound)return;anBound=true;
 $('#anq').addEventListener('input',e=>{AN.q=e.target.value.trim().toLowerCase();AN.pg=1;anTable()});
 $('#v-an').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.r){AN.range=+d.r;anChart()}else if(d.t){AN.type=d.t;AN.pg=1;anTable()}else if(d.p){AN.pg=+d.p;anTable()}
  else if(b.id==='anf'){AN.low=!AN.low;AN.pg=1;anTable()}
  else if(d.x==='pdf')window.print();
  else if(d.x)xlsx(d.x==='ontime'?'on-time-summary':d.x==='log'?'trip-log':'completed-fleet',anRows(d.x==='fleet'?anVis():anList()))})}

/* ================= EXPORT EXCEL (.xlsx asli, tanpa library) ================= */
function xlsx(name,rows){const E=new TextEncoder(),esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/',T='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const cols=rows[0].map((_,c)=>`<col min="${c+1}" max="${c+1}" width="${Math.min(45,Math.max(...rows.map(r=>String(r[c]??'').length))+3)}" customWidth="1"/>`).join('');
 const data=rows.map(r=>'<row>'+r.map(v=>typeof v==='number'?`<c><v>${v}</v></c>`:`<c t="inlineStr"><is><t>${esc(v)}</t></is></c>`).join('')+'</row>').join('');
 const F=[['[Content_Types].xml',`<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${T}worksheet+xml"/></Types>`],
  ['_rels/.rels',`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels',`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
  ['xl/worksheets/sheet1.xml',`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${cols}</cols><sheetData>${data}</sheetData></worksheet>`]];
 const crc=b=>{let c=~0;for(const x of b){c^=x;for(let k=0;k<8;k++)c=c>>>1^(0xEDB88320&-(c&1))}return ~c>>>0};
 const le=(...a)=>new Uint8Array(a.flatMap(([v,n])=>Array.from({length:n},(_,i)=>v>>>8*i&255)));
 const body=[],dir=[];let off=0;
 F.forEach(([n,x])=>{const nm=E.encode(n),d=E.encode(X+x),m=[[20,2],[0,2],[0,2],[0,2],[33,2],[crc(d),4],[d.length,4],[d.length,4],[nm.length,2],[0,2]];
  const h=le([0x04034b50,4],...m);body.push(h,nm,d);dir.push(le([0x02014b50,4],[20,2],...m,[0,2],[0,2],[0,2],[0,4],[off,4]),nm);off+=h.length+nm.length+d.length});
 const size=dir.reduce((s,x)=>s+x.length,0),end=le([0x06054b50,4],[0,2],[0,2],[F.length,2],[F.length,2],[size,4],[off,4],[0,2]);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([...body,...dir,end],{type:T+'sheet'}));a.download=name+'.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* ================= SIDEBAR MINI (klik icon panel di samping logo) ================= */
(function(){const app=$('.app'),btn=$('.logo .ico'),links=$$('.side .nav a');
 links.forEach(a=>a.title=a.textContent.trim());
 btn.title='Collapse sidebar';btn.setAttribute('role','button');btn.tabIndex=0;
 const flip=()=>{const m=app.classList.toggle('mini');btn.title=m?'Expand sidebar':'Collapse sidebar'};
 btn.addEventListener('click',flip);btn.addEventListener('keydown',e=>{if(e.key==='Enter')flip()});
 /* menu yang punya sub-menu: lebarin lagi biar sub-nya bisa dipilih */
 $$('.side .grp>a').forEach(a=>a.addEventListener('click',()=>app.classList.remove('mini')))})();

/* ================= TEAM & ROLES =================
   Gambar (opsional): anggota assets/avatars/<nama>.jpg , tim assets/teams/<nama-tim>.png
   File dokumen      : assets/team-docs/<nama-file> */
const tmSlug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const tmEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tmAv=(n,src)=>`<span class="tm-av">${tmEsc(n.split(/\s+|&/).filter(Boolean).slice(0,2).map(w=>w[0]).join(''))}<img src="${src||'assets/avatars/'+tmSlug(n)+'.jpg'}" alt="" onerror="this.remove()"></span>`;
/* anggota: [nama, role, akses, status, ID] */
const tmM=(code,list)=>list.map((m,i)=>({n:m[0],r:m[1],a:m[2]||(i?'Editor':'Admin'),s:m[3]||['Online','Online','Away','Offline'][i%4],id:`${code}-${String(m[4]||i*3+2).padStart(3,'0')}`}));
const TM=[
 {n:'Operations',c:12,lead:'Rina Maharani',m:tmM('OPS',[['Zaki Fauzan','Operations Specialist','Editor','Online',11],['Rina Maharani','Operations Lead','Admin','Online',2],['Dewi Anggraini','Operations Specialist','Editor','Away',14],['Fajar Nugroho','Operations Specialist','Editor','Offline',17],['Intan Permata','Dispatcher','Editor','Online',21],['Nadia Putri','Analyst Intern','Viewer','Online',30]]),
  docs:[['SOP Dispatch and Rerouting v3','pdf','2,4 MB · 12 Dec · Rina Maharani'],['Shift Schedule December','xlsx','184 KB · 26 Dec · Zaki Fauzan'],['Incident Report Template','docx','96 KB · 3 Nov · Rina Maharani'],['Hub Escalation Contacts','pdf','410 KB · 18 Oct · Intan Permata']]},
 {n:'Dispatch & Fleet Control',c:9,lead:'Bima Aditya',m:tmM('DFC',[['Bima Aditya','Dispatch Lead'],['Yoga Saputra','Dispatcher'],['Putri Lestari','Fleet Controller']])},
 {n:'Hub & Warehouse',c:14,lead:'Bambang Sutrisno',m:tmM('HUB',[['Bambang Sutrisno','Hub Lead'],['Agus Prasetyo','Warehouse Staff'],['Sari Wulandari','Inventory Officer']])},
 {n:'Customer Support',c:8,lead:'Salsa Nabila',m:tmM('CS',[['Salsa Nabila','Support Lead'],['Rafi Hidayat','Support Agent'],['Maya Kartika','Support Agent']])},
 {n:'Finance & Billing',c:5,lead:'Anton Wijaya',m:tmM('FIN',[['Anton Wijaya','Finance Lead'],['Lina Marlina','Billing Officer']])},
 {n:'Management',c:4,lead:'Budi Santoso',m:tmM('MGT',[['Budi Santoso','Regional Operations Manager'],['Hana Pertiwi','HR Manager']])}];
/* anggota tambahan per tim (urutan sama dengan TM), format "Nama:Role" */
['Arif Setiawan:Operations Specialist,Citra Ayuningtyas:Operations Specialist,Reza Firmansyah:Dispatcher,Melati Sukma:Data Analyst,Galih Pramudya:Operations Specialist,Tiara Anjani:Admin Officer',
 'Dodi Kurniawan:Dispatcher,Vina Oktaviani:Dispatcher,Hendra Gunawan:Fleet Controller,Ratna Sari:Fleet Controller,Iqbal Ramadhan:Route Planner,Desi Fitriani:Dispatch Admin',
 'Wahyu Nugraha:Shift Supervisor,Rudi Hartono:Warehouse Staff,Eka Susanti:Warehouse Staff,Joko Widianto:Forklift Operator,Teguh Santoso:Forklift Operator,Ayu Puspita:Inventory Officer,Bayu Saputro:Sorter,Nurul Hidayah:Sorter,Andi Permana:Loader,Dimas Ardiansyah:Loader,Yuni Astuti:Quality Checker',
 'Aulia Rahman:Support Agent,Kevin Hartanto:Support Agent,Shinta Dewi:Support Agent,Farhan Maulana:Claims Officer,Gita Permatasari:Quality Coach',
 'Rizka Amelia:Billing Officer,Doni Prasetya:Accountant,Siska Handayani:Tax Officer',
 'Surya Atmaja:Deputy Manager,Laras Kinanti:Executive Assistant']
.forEach((list,i)=>{const t=TM[i],code=t.m[0].id.split('-')[0];let no=Math.max(...t.m.map(m=>+m.id.split('-')[1]));
 list.split(',').forEach((x,k)=>{const [n,r]=x.split(':');no+=2;t.m.push({n,r,a:'Editor',s:['Online','Online','Away','Online','Offline'][k%5],id:`${code}-${String(no).padStart(3,'0')}`})})});
const TMR=[['Daily Operations Report','27 Dec 2026','Reviewed'],['Weekly Summary, 20-26 Dec','Sent 27 Dec','Needs revision'],['Incident Report, TRCK-10 delay','Sent 24 Dec','Sent']];
const TMS={t:0,q:'',file:null};
let tmBound=false,tmDocN=214;
function tmList(){const q=TMS.q;$('#tmlist').innerHTML=TM.map((t,i)=>[t,i]).filter(([t])=>!q||(t.n+' '+t.m.map(m=>m.n).join(' ')).toLowerCase().includes(q)).map(([t,i])=>`<button class="tm-c${i===TMS.t?' on':''}" data-t="${i}">${tmAv(t.n,'assets/teams/'+tmSlug(t.n)+'.png')}<span><b>${t.n}</b><small>${t.c} members · Lead: ${t.lead}</small></span>${i?'':'<em>Your team</em>'}</button>`).join('')||'<p class="mute">No team or member found.</p>'}
function tmShow(){const t=TM[TMS.t],ac={Admin:'o',Editor:'b',Viewer:'n'},st={Online:'g',Away:'y',Offline:'n'};
 $('#tmname').textContent=t.n;
 $('#tmsup').textContent=t.n==='Management'?'Reports to Head Office':'Reports to Budi Santoso, Regional Operations Manager';
 $('#tmrows').innerHTML=t.m.map(m=>`<tr><td><div class="an-dr">${tmAv(m.n)}<div><b>${tmEsc(m.n)}</b><small>ID ${m.id}</small></div></div></td><td><b>${tmEsc(m.r)}</b></td><td><i class="an-p ${ac[m.a]}">${m.a}</i></td><td><i class="an-p ${st[m.s]||'b'}">${m.s}</i></td></tr>`).join('');
 $('#tmdocs').innerHTML=(t.docs||[]).map((d,i)=>`<div class="an-it"><i class="an-p ${{pdf:'r',xlsx:'g',docx:'b'}[d[1]]}">${d[1].toUpperCase()}</i><div><b>${tmEsc(d[0])}</b><small>${tmEsc(d[2])}</small></div><button class="an-btn" data-d="${i}">Download</button></div>`).join('')||'<p class="mute">No documents yet.</p>'}
function tmReports(){const c={Reviewed:'g','Needs revision':'y',Sent:'b',Draft:'n'};$('#tmrep').innerHTML=TMR.map(r=>`<div class="an-it"><div><b>${tmEsc(r[0])}</b><small>${r[1]}</small></div><i class="an-p ${c[r[2]]}">${r[2]}</i></div>`).join('')}
function tmKpi(){$('#tmk').innerHTML=[['Total Members',TM.reduce((s,t)=>s+t.c,0),'Across 6 teams'],['Teams',TM.length,'Operations is your team'],['Team Documents',tmDocN,'12 uploaded this week'],['Reports Awaiting Review',3,'Sent to your supervisor']].map(k=>`<div class="kpi"><div class="t">${k[0]}</div><div class="num" data-count="${k[1]}">0</div><div class="sub">${k[2]}</div></div>`).join('')}
function tmUpload(files){const t=TM[TMS.t];[...files].forEach(f=>{const x=f.name.split('.').pop().toLowerCase();
 if(!['pdf','docx','xlsx'].includes(x)||f.size>25*1048576)return toast('Only PDF, DOCX or XLSX up to 25 MB');
 (t.docs=t.docs||[]).unshift([f.name.replace(/\.\w+$/,''),x,`${Math.max(1,Math.round(f.size/1024))} KB · Today · Zaki Fauzan`,f]);tmDocN++});tmShow();tmKpi();$$('#tmk [data-count]').forEach(count)}
async function tmDownload(d){const name=d[3]?d[3].name:tmSlug(d[0])+'.'+d[1];let blob=d[3];
 if(!blob){try{const r=await fetch('assets/team-docs/'+name);if(r.ok)blob=await r.blob()}catch(e){}}
 if(!blob)return toast('File not found: assets/team-docs/'+name);
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function tmAttach(f){TMS.file=f;$('#tmatt').innerHTML=f?`<b>${tmEsc(f.name)}</b> attached`:'<b>Attach report file</b> or drop it here'}
function tmReport(status){const d=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'});
 TMR.unshift([$('#tmtype').value,(status==='Sent'?'Sent ':'Saved ')+d,status]);tmReports();
 if(status==='Sent'){$('#tmnote').value='';tmAttach(null)}toast(status==='Sent'?'Report sent':'Draft saved')}
function initTm(){tmKpi();tmList();tmShow();tmReports();
 if(tmBound)return;tmBound=true;
 $('#tmq').addEventListener('input',e=>{TMS.q=e.target.value.trim().toLowerCase();tmList()});
 $('#tmlist').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){TMS.t=+b.dataset.t;tmList();tmShow()}});
 $('#tmdocs').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)tmDownload(TM[TMS.t].docs[+b.dataset.d])});
 $('#tmset').onclick=()=>toast('Team settings coming soon');
 $('#tminv').onclick=()=>{$('#tmadd').hidden=!$('#tmadd').hidden};
 $('#tmok').onclick=()=>{const n=$('#tmnew').value.trim();if(!n)return toast('Enter a member name');const t=TM[TMS.t];
  t.m.push({n,r:$('#tmrole').value.trim()||'Member',a:'Viewer',s:'Invited',id:'PENDING'});t.c++;$('#tmnew').value=$('#tmrole').value='';$('#tmadd').hidden=true;tmList();tmShow();toast('Invite sent')};
 $('#tmfile').onchange=e=>{tmUpload(e.target.files);e.target.value=''};
 $('#tmrfile').onchange=e=>tmAttach(e.target.files[0]||null);
 $$('#v-tm [data-drop]').forEach(z=>{z.ondragover=e=>e.preventDefault();z.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files;if(z.dataset.drop==='doc')tmUpload(f);else if(f[0])tmAttach(f[0])}});
 $('#tmdraft').onclick=()=>tmReport('Draft');
 $('#tmsend').onclick=()=>tmReport('Sent')}

/* ================= HELP & SUPPORT =================
   Isi kontak di bawah (kosong = tombolnya cuma kasih info). File panduan ada di assets/help/ */
const HPC={whatsapp:'',email:'',hotline:''}; /* contoh: whatsapp:'628xxxxxxxxxx' */
const HPFAQ=[
 ['Fleet & Drivers','How do I reassign a driver on an active trip?','Open Fleet & Drivers, then Active Trips / On-Duty. Select the trip, choose Reassign and pick an available driver. The new driver is notified right away and the receiver gets an updated ETA.'],
 ['Shipments','What should I do when a shipment is marked Delayed?','Open Shipments & Deliveries, then Delays & Exceptions. Check the reason, contact the driver, update the ETA and let the receiver know.'],
 ['Shipments','How do I handle a damage claim for a delivered shipment?','Open Proof of Delivery and check the photos, signature and package condition. Then choose Dispute and create a ticket with the evidence.'],
 ['Getting Started','How do I add a new hub or warehouse?','Create a ticket with the hub name, address, capacity and person in charge. The operations team will set it up.'],
 ['Fleet & Drivers','Why is a vehicle showing Off Duty?','The driver may have ended the shift, or the vehicle may be in maintenance. Check Maintenance & Repairs and the driver schedule.'],
 ['Reports','How do I export a trip report?','Open Analytics / Reports and click Export on Completed Fleet, or download a file from Quick Reports.']];
const HPT=[['Map not loading for TRCK-05','TKT-2041 · Updated today','In Progress'],['Cannot upload weekly report PDF','TKT-2036 · Opened 26 Dec','Open'],['Driver verification stuck at review','TKT-2019 · Closed 21 Dec','Resolved']];
const HP={q:'',cat:'',open:0,all:false,files:0,no:2041};
let hpBound=false;
const hpRow=(t,s,right)=>`<div class="an-it"><div><b>${t}</b><small>${s}</small></div>${right}</div>`;
function hpFaq(){const L=HPFAQ.map((f,i)=>[...f,i]).filter(([c,q,a])=>(!HP.cat||c===HP.cat)&&(q+' '+a+' '+c).toLowerCase().includes(HP.q));
 $('#hpfaq').innerHTML=L.map(([c,q,a,i])=>`<div class="hp-q"><button data-i="${i}" aria-expanded="${HP.open===i}"><b>${q}</b><span>${HP.open===i?'−':'+'}</span></button>${HP.open===i?`<p>${a}</p>`:''}</div>`).join('')||'<p class="mute">No articles found. Try another keyword or create a ticket.</p>';
 $('#hpc').innerHTML=['Getting Started','Fleet & Drivers','Shipments','Billing','Reports','Account & Security'].map(c=>`<button data-c="${c}" class="${HP.cat===c?'on':''}">${c}</button>`).join('')}
function hpTickets(){const c={'In Progress':'b',Open:'y',Resolved:'g'};$('#hpt').innerHTML=HPT.slice(0,HP.all?HPT.length:3).map(t=>hpRow(tmEsc(t[0]),t[1],`<i class="an-p ${c[t[2]]}">${t[2]}</i>`)).join('');$('#hpall').textContent=HP.all?'Show less':'View all'}
function hpFiles(n){HP.files=n;$('#hpatt').innerHTML=n?`<b>${n} file${n>1?'s':''}</b> attached`:'<b>Attach screenshots</b> or drop files here'}
function hpClear(){['#hps','#hpr','#hpd','#hpf'].forEach(s=>$(s).value='');$('#hpp').value='Normal';$('#hpcat').selectedIndex=0;hpFiles(0)}
function initHp(){
 $('#hpcon').innerHTML=[['Live Chat','Online now, usually replies in a few minutes','Start Chat','chat'],['WhatsApp',(HPC.whatsapp||'[WhatsApp number]')+', 24/7','Open','whatsapp'],['Email',(HPC.email||'[support email]')+', reply within 1 working day','Write','email'],['Hotline',(HPC.hotline||'[hotline number]')+', operations team 24/7','Call','hotline']].map(c=>hpRow(c[0],c[1],`<button class="an-btn" data-k="${c[3]}">${c[2]}</button>`)).join('');
 $('#hpg').innerHTML=[['Operations Specialist handbook','PDF guide','operations-handbook.pdf'],['Dashboard video tutorials','Video playlist','video-tutorials.mp4'],['Release notes','What changed this month','release-notes.pdf']].map(g=>hpRow(g[0],g[1],`<a class="an-btn" href="assets/help/${g[2]}" target="_blank" rel="noopener">Open</a>`)).join('');
 hpFaq();hpTickets();hpFiles(HP.files);
 if(hpBound)return;hpBound=true;
 $('#hpq').addEventListener('input',e=>{HP.q=e.target.value.trim().toLowerCase();hpFaq()});
 $('#v-hp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.i){HP.open=HP.open===+d.i?-1:+d.i;hpFaq()}
  else if(d.c){HP.cat=HP.cat===d.c?'':d.c;hpFaq()}
  else if(d.k){const v=HPC[d.k];if(!v)return toast(d.k==='chat'?'Live chat is not connected yet':'Contact has not been set up yet');window.open({whatsapp:'https://wa.me/',email:'mailto:',hotline:'tel:'}[d.k]+v,'_blank')}});
 $('#hpall').onclick=()=>{HP.all=!HP.all;hpTickets()};
 $('#hpf').onchange=e=>hpFiles(e.target.files.length);
 $('#hpz').ondragover=e=>e.preventDefault();
 $('#hpz').ondrop=e=>{e.preventDefault();hpFiles([...e.dataTransfer.files].filter(f=>f.type.startsWith('image/')).length)};
 $('#hpx').onclick=hpClear;
 $('#hpok').onclick=()=>{const s=$('#hps').value.trim();if(!s||!$('#hpd').value.trim())return toast('Fill in the subject and description');
  HPT.unshift([s,`TKT-${++HP.no} · Opened today`,'Open']);hpClear();hpTickets();toast('Ticket TKT-'+HP.no+' created')}}

/* ================= SETTINGS =================
   Foto profil: assets/avatars/zaki-fauzan.jpg | icon menu (opsional): assets/icons/settings/<id>.svg
   Perubahan disimpan di browser (localStorage) */
const SE_DEF={photo:'assets/avatars/zaki-fauzan.jpg',name:'Zaki Fauzan',role:'Operations Specialist',email:'zakifauzannnn@gmail.com',phone:'',lang:'English',login:true,nShip:true,nDelay:true,nDriver:false,nWeek:true,theme:''};
const SE=Object.assign({},SE_DEF);
try{Object.assign(SE,JSON.parse(localStorage.getItem('lm-settings'))||{})}catch(e){}
const seSave=()=>{try{localStorage.setItem('lm-settings',JSON.stringify(SE))}catch(e){toast('Could not save in this browser')}};
/* baris: [jenis, key, judul, keterangan] */
const SE_TABS=[
 ['profile','My Profile','Manage your personal details and workspace profile','Personal details',[['photo','photo','Photo','This will be displayed on your profile.'],['text','name','Full name','This will be displayed on your profile.'],['text','role','Job title','Shown under your name.'],['text','email','Contact email','Used for reports and account notices.'],['text','phone','Phone number','Used for account recovery and security alerts.'],['select','lang','Language','Dashboard language preference.']]],
 ['security','Security','Keep your account safe','Sign-in and security',[['pass','','Password','Change your account password.'],['toggle','login','Login alerts','Email me when a new device signs in.']]],
 ['notifications','Notifications','Choose what you want to hear about','Email notifications',[['toggle','nShip','Shipment updates','Pickups and completed deliveries.'],['toggle','nDelay','Delays and exceptions','Late shipments and failed deliveries.'],['toggle','nDriver','Driver verification','New documents waiting for review.'],['toggle','nWeek','Weekly summary','A report every Monday.']]],
 ['appearance','Appearance','Adjust how the dashboard looks','Theme',[['dark','','Dark mode','Easier on the eyes at night.'],['mini','','Compact sidebar','Show icons only on wide screens.']]]];
let seTab='profile',seEdit='',seBound=false;
function seApply(){const u=[$('.me'),$('.usr')];u.forEach((el,i)=>{if(!el)return;el.querySelector('b').textContent=SE.name;el.querySelector('small').textContent=i?SE.role:SE.email;
  const av=el.querySelector('.av');let im=av.querySelector('img');if(!im){im=document.createElement('img');im.alt='';av.appendChild(im)}
  im.onerror=()=>im.remove();if(!SE.photo)im.remove();else if(im.getAttribute('src')!==SE.photo)im.src=SE.photo})}
function seRow([type,key,label,hint]){const v=key?SE[key]:'';let val='',act='';
 if(type==='photo'){val=`<span class="se-ph">${SE.photo?`<img src="${tmEsc(SE.photo)}" alt="Profile photo" onerror="this.remove()">`:''}</span>`;act='<button data-a="del">Delete</button><button class="se-l" data-a="up">Upload</button>'}
 else if(type==='text'){if(seEdit===key){val=`<input class="tm-in" id="sein" value="${tmEsc(v)}" aria-label="${label}">`;act='<button class="an-btn" data-a="cancel">Cancel</button><button class="an-btn pri" data-a="save">Save</button>'}else{val=v?tmEsc(v):'<span class="mute">Not set</span>';act=`<button class="se-l" data-e="${key}">Edit</button>`}}
 else if(type==='pass'){if(seEdit==='pass'){val='<input class="tm-in" type="password" id="sein" placeholder="New password (min. 8)" autocomplete="new-password">';act='<button class="an-btn" data-a="cancel">Cancel</button><button class="an-btn pri" data-a="pass">Save</button>'}else{val='••••••••';act='<button class="se-l" data-e="pass">Change</button>'}}
 else if(type==='select')val=`<select class="tm-in" data-s="${key}" aria-label="${label}">${['English','Bahasa Indonesia'].map(o=>`<option${o===v?' selected':''}>${o}</option>`).join('')}</select>`;
 else{const on=type==='toggle'?v:type==='dark'?document.documentElement.dataset.theme==='dark'||document.body.dataset.theme==='dark':$('.app').classList.contains('mini');
  val=`<span class="mute">${on?'On':'Off'}</span>`;act=`<button class="se-sw${on?' on':''}" role="switch" aria-checked="${!!on}" aria-label="${label}" data-w="${type}" data-key="${key}"><i></i></button>`}
 return `<div class="se-row"><div><b>${label}</b><small>${hint}</small></div><div>${val}</div><div class="se-act">${act}</div></div>`}
function seShow(){const t=SE_TABS.find(x=>x[0]===seTab);
 $('#senav').innerHTML='<h3>Settings</h3>'+SE_TABS.map(x=>`<button data-t="${x[0]}" class="${x[0]===seTab?'on':''}"><img src="assets/icons/settings/${x[0]}.svg" alt="" onerror="this.remove()">${x[1]}</button>`).join('');
 $('#sebody').innerHTML=`<h2>${t[1]}</h2><p class="mute">${t[2]}</p><h4>${t[3]}</h4>${t[4].map(seRow).join('')}`;
 const i=$('#sein');if(i)i.focus()}
function seCommit(){const v=$('#sein').value.trim();
 if(seEdit==='phone'){if(v&&!/^\+?[\d\s-]{9,18}$/.test(v))return toast('Enter a valid phone number')}
 else if(!v)return toast('This field cannot be empty');
 else if(seEdit==='email'&&!/^\S+@\S+\.\S+$/.test(v))return toast('Enter a valid email');
 SE[seEdit]=v;seEdit='';seSave();seApply();seShow();toast('Saved')}
function initSe(){seEdit='';seShow();
 if(seBound)return;seBound=true;
 $('#v-se').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.t){seTab=d.t;seEdit='';seShow()}
  else if(d.e){seEdit=d.e;seShow()}
  else if(d.w){if(d.w==='toggle'){SE[d.key]=!SE[d.key];seSave()}else if(d.w==='dark')$('#dm').click();else $('.logo .ico').click();setTimeout(seShow,50)}
  else if(d.a==='cancel'){seEdit='';seShow()}
  else if(d.a==='save')seCommit();
  else if(d.a==='pass'){if($('#sein').value.length<8)return toast('Use at least 8 characters');seEdit='';seShow();toast('Demo only: password is not stored')}
  else if(d.a==='up')$('#sefile').click();
  else if(d.a==='del'){SE.photo='';seSave();seApply();seShow()}});
 $('#v-se').addEventListener('keydown',e=>{if(e.target.id!=='sein')return;if(e.key==='Enter')seEdit==='pass'?$('[data-a="pass"]').click():seCommit();if(e.key==='Escape'){seEdit='';seShow()}});
 $('#v-se').addEventListener('change',e=>{if(e.target.dataset.s){SE[e.target.dataset.s]=e.target.value;seSave();toast('Saved')}});
 /* foto dikecilin dulu ke 256px biar muat disimpan */
 $('#sefile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const im=new Image();
  im.onload=()=>{const c=document.createElement('canvas'),s=Math.min(im.width,im.height);c.width=c.height=256;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,256,256);SE.photo=c.toDataURL('image/jpeg',.85);URL.revokeObjectURL(im.src);seSave();seApply();seShow();toast('Photo updated')};
  im.onerror=()=>toast('This image cannot be read');im.src=URL.createObjectURL(f)}}
seApply();

/* ================= DROPDOWN SERAGAM =================
   Semua <select> (termasuk yang dibuat lewat JS) buka pop-up dengan gaya yang sama seperti Domestic/International.
   Di layar sentuh tetap pakai picker bawaan HP. */
(function(){let pop=null,cur=null;
 const close=focus=>{if(!pop)return;pop.remove();pop=null;if(focus)cur.focus();cur=null};
 function open(sel){close();cur=sel;pop=document.createElement('div');pop.className='xpop';
  [...sel.options].forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=o.text;if(i===sel.selectedIndex)b.className='cur';
   b.onclick=()=>{const changed=sel.selectedIndex!==i;sel.selectedIndex=i;close(true);if(changed)['input','change'].forEach(t=>sel.dispatchEvent(new Event(t,{bubbles:true})))};pop.appendChild(b)});
  document.body.appendChild(pop);
  const r=sel.getBoundingClientRect();pop.style.minWidth=r.width+'px';
  const w=pop.offsetWidth,h=Math.min(pop.scrollHeight+2,260),up=r.bottom+h+12>innerHeight&&r.top>h+12;
  pop.style.maxHeight=h+'px';pop.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';pop.style.top=(up?r.top-h-6:r.bottom+6)+'px';
  (pop.querySelector('.cur')||pop.firstChild).focus({preventScroll:true})}
 const touch=()=>matchMedia('(pointer:coarse)').matches;
 document.addEventListener('mousedown',e=>{if(pop&&pop.contains(e.target))return;const s=e.target.closest('select');
  if(s&&!touch()){e.preventDefault();s===cur?close():open(s)}else close()},true);
 document.addEventListener('keydown',e=>{
  if(pop){const L=[...pop.children],i=L.indexOf(document.activeElement);
   if(e.key==='Escape'){e.preventDefault();close(true)}else if(e.key==='Tab')close(true);
   else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();L[(i+(e.key==='ArrowDown'?1:L.length-1))%L.length].focus()}}
  else if(e.target.tagName==='SELECT'&&['Enter',' ','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open(e.target)}},true);
 addEventListener('resize',()=>close());
 addEventListener('scroll',e=>{if(pop&&e.target!==pop)close()},true)})();

/* ================= DIGITAL ID CARD (klik profil kanan atas) =================
   Foto : ikut foto profil (assets/avatars/zaki-fauzan.jpg)
   QR   : assets/id-card/qr.png
   Icon : assets/icons/id-card/phone.svg, email.svg, calendar.svg, location.svg */
(function(){const usr=$('.usr');if(!usr)return;
 const ID={id:'OPS-011',joined:'06 August 2020',phone:'+62 988 2343 8776',address:'4/F, InnoCentre, 72 Tat Chee Avenue, Kowloon Tong, Kowloon, Hong Kong'};
 const ic=n=>`<img src="assets/icons/id-card/${n}.svg" alt="" onerror="this.remove()">`,ease='cubic-bezier(.22,1,.36,1)';
 let box=null,closing=false;
 usr.setAttribute('role','button');usr.tabIndex=0;usr.style.cursor='pointer';usr.setAttribute('aria-expanded','false');
 const chev=()=>usr.querySelector(':scope>.ico');
 function open(){if(box)return;
  box=document.createElement('div');box.className='idc-bg';
  box.innerHTML=`<div class="idc" role="dialog" aria-modal="true" aria-label="Digital employee ID" tabindex="-1">
   <div class="idc-l"><div class="idc-ph">${SE.photo?`<img src="${tmEsc(SE.photo)}" alt="" onerror="this.remove()">`:''}</div><h3>${tmEsc(SE.name)}</h3><p>${tmEsc(SE.role)}</p>
    <div class="idc-qr"><span><img src="assets/id-card/qr.png" alt="QR code" onerror="this.remove()"></span><b>Employee ID:<br>${ID.id}</b></div></div>
   <div class="idc-r"><div class="idc-logo"><img src="assets/logo/lalamove-logo.svg" alt="Lalamove" onerror="this.replaceWith('LALAMOVE')"></div>
    <div class="idc-or"><div><i>${ic('phone')}</i><b>${tmEsc(SE.phone||ID.phone)}</b></div><div><i>${ic('email')}</i><b>${tmEsc(SE.email)}</b></div><div><i>${ic('calendar')}</i><b>Date of Joining:<br>${ID.joined}</b></div><div class="idc-ad">${ic('location')}<span>${ID.address}</span></div></div></div></div>`;
  document.body.appendChild(box);
  const card=box.firstChild,r=usr.getBoundingClientRect();
  card.style.marginTop=Math.max(8,Math.min(r.bottom+12,innerHeight-card.offsetHeight-12))+'px';
  card.style.marginRight=Math.max(8,innerWidth-r.right)+'px';
  box.animate([{opacity:0},{opacity:1}],{duration:250});
  card.animate([{opacity:0,transform:'translateY(-18px) scale(.85)'},{opacity:1,transform:'none'}],{duration:450,easing:ease});
  /* isi kartu muncul bergantian */
  card.querySelectorAll('.idc-l>*,.idc-logo,.idc-or>*').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:400,delay:120+i*55,easing:ease,fill:'backwards'}));
  usr.setAttribute('aria-expanded','true');if(chev())chev().style.transform='rotate(180deg)';
  card.focus({preventScroll:true});
  box.addEventListener('click',e=>{if(e.target===box)close()})}
 function close(){if(!box||closing)return;closing=true;usr.setAttribute('aria-expanded','false');if(chev())chev().style.transform='';
  box.firstChild.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14px) scale(.9)'}],{duration:200,fill:'forwards'});
  box.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).onfinish=()=>{box.remove();box=null;closing=false;usr.focus({preventScroll:true})}}
 usr.addEventListener('click',open);
 usr.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 addEventListener('resize',close)})();