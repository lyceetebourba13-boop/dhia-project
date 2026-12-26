const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(tag,html,parent,cls='')=>{const e=document.createElement(tag);e.innerHTML=html;e.className=cls;parent.append(e);return e};
function tab(id){$$('section').forEach(s=>s.classList.toggle('on',s.id===id));$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===id))}
$$('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.t));tab('learn');

[['🧠 ESP32','متحكم بمنطق 3.3V مع Wi-Fi وBluetooth. هو عقل السيارة.'],['🔊 HC-SR04','يقيس المسافة بالصدى. يعمل بـ 5V لذا يلزم مقسم جهد على ECHO.'],['🎛️ L298N','تتحكم في اتجاه وسرعة المحركات.'],['⚙️ محركات DC','تدير العجلات.'],['🔋 البطارية','تغذي المحركات واللوحة بجهد مناسب، مع حماية.'],['🧱 الهيكل','يحمل كل القطع والعجلات.']]
.forEach(([n,d])=>el('details',`<summary>${n}</summary><p>${d}</p>`,$('#cards')));
$('#copy').onclick=()=>{const ok=()=>$('#copy').textContent='Copied ✓',old=()=>{getSelection().selectAllChildren($('#code'));if(document.execCommand('copy'))ok()};navigator.clipboard?navigator.clipboard.writeText($('#code').textContent).then(ok,old):old()};

// غرفة التصنيع: [اسم الزر، سبب الترتيب، الرسم]
const rect=(x,y,w,h,c,t='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/><text x="${x+w/2}" y="${y+h/2+4}" fill="#fff" font-size="11" text-anchor="middle">${t}</text>`;
const wire=d=>`<path d="${d}" fill="none" stroke="#facc15" stroke-width="3"/>`;
const steps=[
['🧱 الهيكل','الهيكل أساس كل شيء.',rect(70,20,160,180,'#1e3a5f')],
['⚙️ المحركات','تثبّت المحركات على الهيكل.',rect(74,140,35,25,'#eab308','M')+rect(191,140,35,25,'#eab308','M')],
['🛞 العجلات','تركب العجلات على المحركات.',rect(45,125,25,55,'#475569')+rect(230,125,25,55,'#475569')],
['🎛️ L298N','دارة القيادة قرب المحركات.',rect(120,135,60,35,'#b91c1c','L298N')],
['🧠 ESP32','الآن نضيف العقل.',rect(115,75,70,42,'#0f766e','ESP32')],
['🔊 HC-SR04','الحساس في المقدمة.',rect(115,25,70,25,'#2563eb','● HC-SR04 ●')],
['🔌 التوصيلات','IN إلى 25,26,27,14 وTRIG إلى 18 وECHO عبر مقسم إلى 19، مع GND مشترك.',wire('M135 117V135M165 117V135M150 75V50M120 150H109M180 150H191')],
['🔋 البطارية','تُوصل أخيراً بعد مراجعة الأسلاك.',rect(125,178,50,20,'#16a34a','🔋')],
['💻 رفع الكود','نرفع الكود من Arduino IDE عبر USB.','<circle cx="150" cy="62" r="7" fill="#4ade80"/>']];
let step=0;
function shop(){$('#prog').value=step;$('#task').textContent=step<9?`الخطوة ${step+1} من 9: ما القطعة أو العملية التالية؟`:'🎉 اكتملت سيارتك! جرّبها في المحاكاة.';
$('#bot').innerHTML=steps.slice(0,step).map(s=>`<g>${s[2]}</g>`).join('');$('#bin').innerHTML='';
[4,7,1,8,0,5,2,6,3].forEach(i=>{const b=el('button',steps[i][0],$('#bin'));b.disabled=i<step;b.onclick=()=>{if(i===step){$('#note').textContent='✅ '+steps[i][1];step++;shop()}else $('#note').textContent='❌ ليس بعد. فكّر: ما الذي يجب تجهيزه قبلها؟'}})}
$('#rebuild').onclick=()=>{step=0;$('#note').textContent='';shop()};shop();

// المحاكاة
const cv=$('#map'),g=cv.getContext('2d'),goal={x:640,y:60};
let car,obs=[{x:250,y:300},{x:350,y:190},{x:500,y:120},{x:480,y:330}],on=false,auto=true,noisy=false,key=0,last=0,hits=0,wins=0,escape=0,dir=1,d=[150,150,150],tick=0,trail=[];
const start=()=>{car={x:60,y:390,a:-.5};trail=[];escape=0};
const blocked=(x,y,r)=>x<r||y<r||x>700-r||y>450-r||obs.some(o=>Math.hypot(o.x-x,o.y-y)<25+r);
const ray=off=>{let k=12;while(k<150&&!blocked(car.x+Math.cos(car.a+off)*k,car.y+Math.sin(car.a+off)*k,4))k+=3;return Math.max(0,Math.min(150,k-12+(noisy?(Math.random()-.5)*16:0)))};
const log=m=>{const s=$('#serial');s.textContent=(s.textContent+m+'\n').split('\n').slice(-6).join('\n');s.scrollTop=s.scrollHeight};
function loop(t){const dt=Math.min((t-last)/1000,.05);last=t;d=[ray(-.6),ray(0),ray(.6)];let state='متوقفة';
if(on){let v=+$('#spd').value;const safe=+$('#safe').value;
 if(auto){
  if(escape>0){escape-=dt;car.a+=dir*2.6*dt;v=0;state='تدور'}
  else if(d[1]<safe){dir=d[2]>d[0]?1:-1;escape=.3+Math.random()*.3;v=0;state='عائق!';log(`obstacle ${Math.round(d[1])} -> turn ${dir>0?'right':'left'}`)}
  else{const want=Math.atan2(goal.y-car.y,goal.x-car.x);let diff=Math.atan2(Math.sin(want-car.a),Math.cos(want-car.a));
   if(d[0]<safe)diff=1;else if(d[2]<safe)diff=-1;car.a+=Math.max(-1,Math.min(1,diff))*2*dt;state='تتقدم نحو العلم'}
 }else{car.a+=key*2.5*dt;state='يدوي'}
 const x=car.x+Math.cos(car.a)*v*dt,y=car.y+Math.sin(car.a)*v*dt;
 if(blocked(x,y,14)){hits++;dir=Math.random()<.5?-1:1;if(auto)escape=.5}else{car.x=x;car.y=y}
 if((tick+=dt)>.15){tick=0;trail.push([car.x,car.y]);if(trail.length>200)trail.shift()}
 if(Math.hypot(goal.x-car.x,goal.y-car.y)<35){wins++;log('GOAL reached!');start()}}
g.clearRect(0,0,700,450);g.fillStyle='#a855f7';obs.forEach(o=>{g.beginPath();g.arc(o.x,o.y,25,0,7);g.fill()});
g.fillStyle='#64748b';trail.forEach(p=>g.fillRect(p[0],p[1],3,3));g.font='32px sans-serif';g.fillText('🏁',goal.x-16,goal.y+10);
g.save();g.translate(car.x,car.y);g.rotate(car.a);[-.6,0,.6].forEach((a,i)=>{g.strokeStyle=d[i]<+$('#safe').value?'#ef4444':'#22d3ee';g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*(d[i]+12),Math.sin(a)*(d[i]+12));g.stroke()});
g.fillStyle='#22d3ee';g.fillRect(-18,-12,36,24);g.fillStyle='#0f172a';[[-14,-17],[4,-17],[-14,11],[4,11]].forEach(p=>g.fillRect(p[0],p[1],11,6));g.restore();
$('#stats').innerHTML=`<span>📏 ${Math.round(d[1])}</span><span>⚙️ ${state}</span><span>🏁 ${wins}</span><span>💥 ${hits}</span>`;requestAnimationFrame(loop)}
$('#run').onclick=e=>{on=!on;e.target.textContent=on?'⏸️ إيقاف':'▶️ تشغيل'};
$('#mode').onclick=e=>{auto=!auto;escape=0;e.target.textContent=auto?'🤖 ذاتي':'🕹️ يدوي'};
$('#noise').onclick=e=>{noisy=!noisy;e.target.textContent='📡 ضجيج: '+(noisy?'نعم':'لا')};
$('#rand').onclick=()=>{obs=[];while(obs.length<7){const o={x:100+Math.random()*500,y:50+Math.random()*350};if(Math.hypot(o.x-60,o.y-390)>90&&Math.hypot(o.x-goal.x,o.y-goal.y)>90)obs.push(o)}start()};
cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*700/r.width,y=(e.clientY-r.top)*450/r.height,i=obs.findIndex(o=>Math.hypot(o.x-x,o.y-y)<28);if(i>=0)obs.splice(i,1);else if(Math.hypot(car.x-x,car.y-y)>50)obs.push({x,y})};
$$('[data-k]').forEach(b=>{b.onpointerdown=()=>key=+b.dataset.k;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>key=0});
addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k&&!auto&&e.target.tagName!=='INPUT'){key=k;e.preventDefault()}});addEventListener('keyup',()=>key=0);
start();requestAnimationFrame(loop);

// اللعبة: الخيار الأول هو الصحيح
const Q=[['ما «عقل» سيارتنا؟','ESP32','L298N','البطارية'],['ماذا يقيس HC-SR04؟','المسافة','الحرارة','السرعة'],['ما منطق الجهد في ESP32؟','3.3V','12V','220V'],['لماذا مقسم الجهد على ECHO؟','لحماية ESP32 من إشارة 5V','لزيادة السرعة','لشحن البطارية'],['من يقود المحركات؟','L298N','HC-SR04','كابل USB'],['ما ترتيب دورة العمل؟','استشعار ثم قرار ثم حركة','حركة ثم قرار','قرار ثم حركة ثم استشعار'],['في الكود، متى تغيّر السيارة اتجاهها؟','عندما تقل المسافة عن 20 سم','كل ساعة','عند زيادتها عن 100 سم'],['ماذا نوصل أخيراً قبل رفع الكود؟','البطارية','الهيكل','العجلات']];
let n=0,life=3;
function ask(){const box=$('#quiz');$('#racer').innerHTML='<b>🚗</b>';$('#racer').style.left=`calc(${n/Q.length} * (100% - 80px))`;box.innerHTML='';
if(n===Q.length||!life){el('h3',life?`🏆 وصلت! بقي لك ${life} ❤️`:'💥 انتهت المحاولات. راجع قسم «تعرّف» وأعد السباق.',box);el('button','🔁 العب مجدداً',box).onclick=()=>{n=0;life=3;ask()};return}
const [q,...o]=Q[n];el('p','❤️'.repeat(life),box);el('h3',q,box);
o.map((t,i)=>[t,i,Math.random()]).sort((a,b)=>a[2]-b[2]).forEach(([t,i])=>{const b=el('button',t,box,'opt');b.dataset.i=i;b.onclick=()=>{$$('#quiz .opt').forEach(x=>{x.disabled=true;if(x.dataset.i==='0')x.classList.add('good')});if(i){b.classList.add('bad');life--}else n++;setTimeout(ask,1300)}})}
ask();