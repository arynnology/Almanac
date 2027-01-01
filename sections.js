/* The chapters beyond Home and Planner, plus calendar files. */
const MORE=['category','year','health','meal','money','budget','saving','note','trip','inspo','board','pin','media','log'];
const HORIZONS=['Daily','Weekly','Monthly','Quarterly','Yearly','Custom'];
const YEARKINDS=['Aspiration','Goal','Person who inspires me','Place to visit','Experience','Intention'];
const HEALTH=['Workout','Gym visit','Steps','Sleep','Weight'];
const UNIT={Workout:'minutes','Gym visit':'',Steps:'steps',Sleep:'hours',Weight:'lb'};
const SPEND=['Home','Food','Transport','Beauty and self-care','Health','Education','Shopping','Fun','Travel','Savings','Income','Other'];
const NOTEKINDS=['Note','Idea','Quote','Aspiration','To buy','To try','Recipe','Recommendation','Thought'];
const INSPO=['Quote','Women I admire','Video','Interview','Personal development','Link'];
const areas=()=>[...AREAS,...S.category.map(c=>c.title)];
const forms=()=>({
 log:['log sheet',[['title','Name of this log'],['options','Options','options',true],['shape','Shape','shapes']]],
 media:['to your library',[['title','Title'],['kind','Type','select',false,['Movie','Book']],['now','I’m reading this now','check',true],['by','Director or author','text',true],['rating','Your rating','stars',true],['date','Date finished','date',true],['review','Your thoughts','long',true]]],
 board:['board',[['title','Board name'],['note','About this board','long',true]]],
 pin:['picture',[['title','Title','text',true],['note','The story behind it','long',true]]],
 goal:['goal',[['title','Goal'],['area','Area','select',false,areas()],['horizon','Time frame','select',false,HORIZONS],['repeat','Repeat this goal','check',true],['due','Deadline (optional)','date',true],['track','Track this goal with a percentage','check',true],['progress','Progress, percent','number',true]]],
 category:['category',[['title','Category name']]],
 year:['to your year',[['title','Name it'],['kind','Kind','select',false,YEARKINDS],['year','Year','number'],['note','Why it matters','long',true]]],
 health:['health entry',[['kind','What','select',false,HEALTH],['value','Amount (minutes, steps, hours or lb; blank for a gym visit)','number',true],['date','Date','date'],['note','Note','text',true]]],
 meal:['meal or food idea',[['title','Food'],['slot','Meal','select',false,['Breakfast','Lunch','Dinner','Snack','Idea']],['date','Date','date'],['note','Notes','long',true]]],
 money:['transaction',[['title','Description'],['kind','Type','select',false,['Expense','Income']],['amount','Amount, $','number'],['category','Category','select',false,SPEND],['date','Date','date']]],
 budget:['budget',[['title','Category','select',false,SPEND.filter(x=>x!=='Income')],['amount','Monthly limit, $','number'],['month','Month','month']]],
 saving:['savings goal',[['title','Saving for'],['target','Target, $','number'],['saved','Saved so far, $','number']]],
 note:['to your collection',[['title','Title'],['kind','Kind','select',false,NOTEKINDS],['folder','Collection','folder',true],['body','Write here','long',true]]],
 trip:['destination',[['title','City or place'],['country','Country','text',true],['status','Stage','select',false,['Bucket list','Planning','Booked','Visited']],['start','Travel date','date',true],['budget','Trip budget, $','number',true],['cost','Estimated cost, $','number',true],['activities','Activities and plans','long',true]]],
 inspo:['inspiration',[['title','Title, name or quote','long'],['kind','Kind','select',false,INSPO],['by','Who said or made it','text',true],['url','Link (https)','url',true],['note','Your notes','long',true]]],
 achievement:['achievement',[['title','What did you achieve?'],['on','Date','date']]]
});

const usd=n=>Number(n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
const sum=(a,k)=>a.reduce((t,x)=>t+Math.round((+x[k]||0)*100),0)/100;
const ui={hz:'All',yr:null,mm:null,nk:'All',q:'',ik:'All'};
const add=(type,word,preset)=>`<button class="link" data-add="${type}" ${preset?`data-preset="${esc(JSON.stringify(preset))}"`:''}>${word}</button>`;
const title=(t,a='')=>`<div class="head" style="margin-top:30px"><h2>${t}</h2>${a}</div>`;
const none=t=>`<p class="empty">${t}</p>`;
const line=(type,x,main,sub,right='')=>`<div class="row"><button class="main" data-edit="${type}:${x.id}">${esc(main)}<span class="sub">${esc(sub)}</span></button><span>${esc(right)}</span></div>`;
const chips=(key,list)=>`<div class="scroll" style="gap:8px;margin-top:14px">${list.map(v=>`<button class="chip" data-x="set:${key}:${v}" aria-pressed="${ui[key]===v}">${v}</button>`).join('')}</div>`;
const meter=(p)=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p||0))}%"></i></div>`;
const tile=(n,l)=>`<div class="stat"><b>${esc(n)}</b><span class="sub">${l}</span></div>`;
const frame=(x,i,label)=>`<div class="frame">${pic(x.id,art(...[['#5b4a52','#e8c9b8'],['#687064','#e9e6cf'],['#4d5668','#d9dbe6'],['#8c7b6b','#efe2cc']][i%4],-45*(i%3)),label)}</div>`;
const monthBar=()=>{ui.mm=ui.mm||month();return `<div class="head" style="margin-top:8px"><button class="link" data-x="month:-1">Previous</button><span class="small">${noon(ui.mm+'-01').toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span><button class="link" data-x="month:1">Next</button></div>`};

function deadline(g){if(!g.due)return'';const n=Math.round((noon(g.due)-noon(ago(0)))/864e5);return ', due '+fmt(g.due,{month:'short',day:'numeric',year:'numeric'})+(n<0?' (past deadline)':n===0?' (today)':' ('+n+(n===1?' day':' days')+' left)')}
/* A repeating goal rests after you achieve it, then returns on its `back` date */
const isDue=g=>!(g.back>ago(0));
function nextBack(h){const d=noon(ago(0)),y=d.getFullYear(),m=d.getMonth();
 if(h==='Daily')return shift(ago(0),1);
 if(h==='Weekly')return shift(ago(0),7-d.getDay());
 return iso(h==='Monthly'?new Date(y,m+1,1):h==='Quarterly'?new Date(y,m-m%3+3,1):new Date(y+1,0,1))}
function goalsPage(){
 const mine=S.goal.filter(g=>ui.hz==='All'||(g.horizon||'Yearly')===ui.hz),list=mine.filter(isDue),resting=mine.filter(g=>!isDue(g));
 return masthead('My Goals')+`<button class="big" data-add="goal">Set a goal</button>`+chips('hz',['All',...HORIZONS])+
 areas().map(a=>{const g=list.filter(x=>x.area===a).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));return g.length?title(esc(a))+g.map(x=>`<div class="row"><button class="main" data-edit="goal:${x.id}">${esc(x.title)}<span class="sub">${esc(x.horizon||'Yearly')}, ${x.track===false?'':', '+(+x.progress||0)+'%'}${deadline(x)}</span>${x.track===false?'':meter(+x.progress)}</button>${check('x','achieve:'+x.id,false,'Mark achieved: '+x.title)}</div>`).join(''):''}).join('')+
 (list.length?'':none(resting.length?'All done for now.':'No goals here yet.'))+(resting.length?title('Coming back')+resting.map(g=>line('goal',g,g.title,(g.horizon||'Yearly')+', returns '+fmt(g.back))).join(''):'')+title('Your categories',add('category','New category'))+S.category.map(c=>line('category',c,c.title,'Custom')).join('')+'</section>';
}
function yearPage(){
 const now=new Date();ui.yr=ui.yr||now.getFullYear()+(now.getMonth()===11?1:0);const y=ui.yr;
 return masthead('My '+y)+`<div class="head"><button class="link" data-x="year:-1">${y-1}</button><button class="link" data-x="year:1">${y+1}</button></div>
 <label for="vision">Your vision for ${y}</label><textarea id="vision" data-vision="${y}" placeholder="Describe the year you want to live." style="min-height:150px;font:italic 400 21px/1.5 var(--display)">${esc(S.vision[y]||'')}</textarea>`+
 YEARKINDS.map(k=>{const g=S.year.filter(x=>x.kind===k&&+x.year===y);return title({Aspiration:'Aspirations',Goal:'Goals','Person who inspires me':'People who inspire me','Place to visit':'Places to visit',Experience:'Things to experience',Intention:'Intentions'}[k],add('year','Add',{kind:k,year:y}))+(g.length?`<div class="scroll">${g.map(x=>`<article class="${S.photos[x.id]?'':'plain'}" style="flex:0 0 140px;min-width:0;scroll-snap-align:start;overflow-wrap:anywhere">${optionalPic(x,'aspect-ratio:1;border-radius:12px')}<button data-edit="year:${x.id}" style="width:100%"><h3 style="font-size:16px;line-height:1.25">${esc(x.title)}</h3><p class="clip" style="-webkit-line-clamp:3;font-size:13px;color:var(--muted)">${esc(x.note)}</p></button>${S.photos[x.id]?'':addPic(x)}</article>`).join('')}</div>`:none('Waiting for you.'))}).join('')+'</section>';
}
function water(){const n=S.water[ago(0)]||0,oz=+S.oz||16.9,liters=(n*oz*0.0295735).toFixed(1);return title('Water today')+`<div class="row"><span class="main"><span class="num" style="width:auto">${n}</span> ${n===1?'bottle':'bottles'}<span class="sub">${liters} liters total · <button class="link" data-bottle>${oz} oz each</button></span></span><button class="chip" data-x="water:-1" aria-label="One bottle fewer">−</button><button class="chip" data-x="water:1">+ Bottle</button></div>`}
function best(h){let top=0,run=0,prev='';[...new Set(h.log)].sort().forEach(d=>{run=prev&&shift(prev,1)===d?run+1:1;prev=d;top=Math.max(top,run)});return top}
function habitsPage(){
 const t=ago(0),days=[6,5,4,3,2,1,0].map(ago),m=month(),dim=new Date(+m.slice(0,4),+m.slice(5),0).getDate();
 const week=S.habit.reduce((n,h)=>n+days.filter(d=>h.log.includes(d)).length,0);
 return masthead('My Habits')+`<div class="stats">${tile(week,'check-ins, last 7 days')}${tile(S.habit.filter(h=>h.log.includes(t)).length+' of '+S.habit.length,'done today')}</div>`+water()+title('Your rituals',add('habit','New habit'))+
 (S.habit.map(h=>`<div style="padding:14px 0;border-bottom:1px solid var(--line)"><button data-edit="habit:${h.id}"><h3>${esc(h.title)}</h3><span class="sub">${streak(h)} day streak, best ${best(h)}. ${h.log.filter(d=>d.startsWith(m)).length} days this month.</span></button>
 <div class="week">${days.map(d=>`<button data-x="tick:${h.id}:${d}" aria-pressed="${h.log.includes(d)}" aria-label="${fmt(d)}"><span>${fmt(d,{weekday:'narrow'})}</span>${noon(d).getDate()}</button>`).join('')}</div>
 <div class="month" aria-label="This month">${Array.from({length:dim},(_,i)=>`<i class="${h.log.includes(m+'-'+String(i+1).padStart(2,'0'))?'on':''}"></i>`).join('')}</div></div>`).join('')||none('Add water, reading, exercise or any ritual of your own.'))+'</section>';
}
function spark(points){if(points.length<2)return'';const v=points.map(Number),lo=Math.min(...v),r=Math.max(...v)-lo||1;return `<svg viewBox="0 0 300 80" style="width:100%" role="img" aria-label="Weight from ${v[0]} to ${v.at(-1)} pounds"><polyline fill="none" stroke="var(--accent)" stroke-width="1.5" points="${v.map((n,i)=>`${5+i*290/(v.length-1)},${70-(n-lo)/r*60}`).join(' ')}"/></svg>`}
function healthPage(){
 const sheet=openSheet('health');if(sheet)return logView(sheet,'My Health');
 const bar=monthBar(),m=ui.mm,all=S.health.filter(x=>x.date.startsWith(m)).sort((a,b)=>b.date.localeCompare(a.date));
 const of=k=>all.filter(x=>x.kind===k),avg=k=>{const a=of(k).filter(x=>x.value!=='');return a.length?Math.round(sum(a,'value')/new Set(a.map(x=>x.date)).size*10)/10:'–'};
 const wt=S.health.filter(x=>x.kind==='Weight'&&x.value!=='').sort((a,b)=>a.date.localeCompare(b.date)).slice(-30);
 const glasses=Object.entries(S.water).filter(([d,n])=>d.startsWith(m)&&n>0).map(x=>x[1]);
 return masthead('My Health')+`<button class="big" data-add="health">Log health</button>`+water()+title('Mind and wellness',add('log','New sheet',{area:'health'}))+sheetList('health','Track your mood, stress, symptoms or anything about how you feel.')+title('Monthly summary')+bar+`<div class="stats">${tile(of('Workout').length,'workouts')}${tile(new Set(of('Gym visit').map(x=>x.date)).size,'gym days')}${tile(avg('Steps'),'average steps')}${tile(avg('Sleep'),'average hours slept')}${tile(glasses.length?Math.round(glasses.reduce((a,b)=>a+b,0)/glasses.length*10)/10:'–','bottles a day, when logged')}${tile(wt.length?wt.at(-1).value+' lb':'–','latest weight')}</div>${spark(wt.map(x=>x.value))}`+
 title('Log')+(all.map(x=>line('health',x,x.kind,fmt(x.date)+(x.note?', '+x.note:''),x.value===''?'':x.value+' '+UNIT[x.kind])).join('')||none('Nothing logged this month.'))+
 title('Meal plan',add('meal','Plan a meal'))+(S.meal.filter(x=>x.slot!=='Idea'&&x.date>=ago(0)).sort((a,b)=>a.date.localeCompare(b.date)).map(x=>line('meal',x,x.title,fmt(x.date)+', '+x.slot)).join('')||none('Plan what you would enjoy eating.'))+
 title('Food ideas',add('meal','Add idea',{slot:'Idea'}))+(S.meal.filter(x=>x.slot==='Idea').map(x=>line('meal',x,x.title,x.note||'')).join('')||none('Save meals you want to try.'))+'</section>';
}
function moneyPage(){
 const bar=monthBar(),m=ui.mm,t=S.money.filter(x=>x.date.startsWith(m)).sort((a,b)=>b.date.localeCompare(a.date));
 const out=t.filter(x=>x.kind==='Expense'),inc=sum(t.filter(x=>x.kind==='Income'),'amount'),spent=sum(out,'amount'),b=S.budget.filter(x=>x.month===m);
 const cats=[...new Set([...b.map(x=>x.title),...out.map(x=>x.category)])];
 return masthead('My Money')+bar+`<div class="stats">${tile(usd(inc),'income')}${tile(usd(spent),'spent')}${tile(usd(inc-spent),'left over')}${tile(usd(sum(b,'amount')),'budgeted')}</div><button class="big" data-add="money">Add income or expense</button>`+
 title('By category',add('budget','Set budget',{month:m}))+(cats.map(c=>{const s=sum(out.filter(x=>x.category===c),'amount'),l=b.find(x=>x.title===c);return `<${l?`button data-edit="budget:${l.id}"`:'div'} class="goal"><span><strong>${esc(c)}</strong><span>${usd(s)}</span></span><span class="sub">${l?(s>+l.amount?usd(s-l.amount)+' over':usd(l.amount-s)+' left')+' of '+usd(l.amount):'No budget set'}</span>${l?meter(s/l.amount*100):''}</${l?'button':'div'}>`}).join('')||none('Set a monthly limit for a category.'))+
 (!b.length&&S.budget.some(x=>x.month<m)?`<button class="link" data-x="copybudget:${m}">Copy the last budget</button>`:'')+
 title('Savings goals',add('saving','New goal'))+(S.saving.map(x=>`<button class="goal" data-edit="saving:${x.id}"><span><strong>${esc(x.title)}</strong><span>${usd(x.saved)}</span></span><span class="sub">of ${usd(x.target)}</span>${meter(x.saved/x.target*100)}</button>`).join('')||none('What are you saving for?'))+
 title('History')+(t.map(x=>line('money',x,x.title,fmt(x.date)+', '+x.category,(x.kind==='Income'?'+':'')+usd(x.amount))).join('')||none('No transactions this month.'))+'</section>';
}
function noteCards(){
 const q=ui.q.toLowerCase(),list=S.note.filter(x=>(ui.nk==='All'||x.kind===ui.nk)&&(!ui.folder||x.folder===ui.folder)&&[x.title,x.body,x.folder,x.kind].join(' ').toLowerCase().includes(q)).reverse();
 return list.length?`<div class="mason">${list.map(x=>`<article class="${S.photos[x.id]?'':'plain'}">${optionalPic(x)}<button data-edit="note:${x.id}" style="width:100%"><h3>${esc(x.title)}</h3><p class="clip">${esc(x.body)}</p><span class="sub">${esc(x.kind)}${x.folder?', '+esc(x.folder):''}</span></button>${S.photos[x.id]?'':addPic(x)}</article>`).join('')}</div>`:none(S.note.length?'Nothing matches.':'Pin your first idea, recipe or wish.');
}
function collectionsPage(){
 const names=folders();if(!names.includes(ui.folder))ui.folder='';
 const tiles=ui.folder||!names.length?'':`<details class="cols"><summary>Your collections (${names.length})</summary><div>${names.map(n=>`<button class="chip" data-folder="${esc(n)}">${esc(n)} <span style="color:var(--muted)">${S.note.filter(x=>x.folder===n).length}</span></button>`).join('')}</div></details>`;
 return masthead(ui.folder?esc(ui.folder):'My Collections')+(ui.folder?'<button class="link" data-folder="" style="margin-bottom:16px">All collections</button>':'')+`<button class="big" data-add="note" ${ui.folder?`data-preset="${esc(JSON.stringify({folder:ui.folder}))}"`:''}>New entry</button><label for="q">Search</label><input id="q" class="field" value="${esc(ui.q)}">`+chips('nk',['All',...NOTEKINDS])+tiles+`<div id="cards">${noteCards()}</div></section>`}
function travelPage(){
 return masthead('My Travel')+`<button class="big" data-add="trip">Add a destination</button>`+['Booked','Planning','Bucket list','Visited'].map(s=>{const g=S.trip.filter(x=>x.status===s);return g.length?title(s)+`<div class="scroll">${g.map(x=>`<article class="${S.photos[x.id]?'':'plain'}" style="flex:0 0 150px;min-width:0;scroll-snap-align:start;overflow-wrap:anywhere">${optionalPic(x,'aspect-ratio:2/3;border-radius:16px')}<button data-edit="trip:${x.id}" style="width:100%"><h3 style="font-size:17px">${esc(x.title)}${x.country?', '+esc(x.country):''}</h3><span class="sub">${x.start?fmt(x.start,{month:'short',day:'numeric',year:'numeric'}):'Someday'}</span>${x.cost?`<span class="sub">Estimated ${usd(x.cost)}</span>`:''}${x.budget?`<span class="sub">Budget ${usd(x.budget)}</span>`:''}<p class="clip" style="-webkit-line-clamp:2">${esc(x.activities)}</p></button>${S.photos[x.id]?'':addPic(x)}</article>`).join('')}</div>`:''}).join('')+(S.trip.length?'':none('Where would you love to go?'))+'</section>';
}
function pins(list){return `<div class="scroll" style="margin-top:8px">${list.map((x,i)=>`<article style="flex:0 0 150px;min-width:0;scroll-snap-align:start;overflow-wrap:anywhere"><div class="frame" style="aspect-ratio:2/3;border-radius:16px">${pic(x.id,art(...[['#5b4a52','#e8c9b8'],['#687064','#e9e6cf'],['#4d5668','#d9dbe6'],['#8c7b6b','#efe2cc']][i%4],-45*(i%3)),x.title)}</div><button data-edit="inspo:${x.id}" style="width:100%"><h3 style="font-size:17px">${esc(x.title)}</h3><span class="sub">${esc(x.by)}</span><p class="clip" style="-webkit-line-clamp:2">${esc(x.note)}</p></button>${/^https:\/\//i.test(x.url)?`<a class="link" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open link</a>`:''}</article>`).join('')}</div>`}
const sorter=list=>`<p class="sub">Hold a picture and drag it. Or tap one, then tap where it should go.</p><div class="sortgrid" data-list="women">${list.map(x=>`<div class="tile" data-id="${x.id}" role="button" tabindex="0" aria-label="${esc(x.title)}">${S.photos[x.id]?`<img src="${S.photos[x.id]}" alt="" draggable="false" style="${framing(S.crop?.[x.id])}">`:esc(x.title)}</div>`).join('')}</div>`;
function inspirationPage(){
 S.inspo.forEach(x=>{if(x.kind==='Woman I admire')x.kind='Women I admire'});
 const match=S.inspo.filter(x=>ui.ik==='All'||x.kind===ui.ik).reverse(),now=match.filter(x=>!x.archived),women=now.filter(x=>x.kind==='Women I admire'),list=now.filter(x=>x.kind!=='Women I admire');
 const old=match.filter(x=>x.archived).map((x,i)=>`<div style="padding:18px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere">${S.photos[x.id]?`<div style="max-width:140px">${frame(x,i,x.title)}</div>`:''}<button data-edit="inspo:${x.id}"><h3>${esc(x.title)}</h3><span class="sub">${esc(x.kind)}, archived ${fmt(x.archived,{month:'long',day:'numeric',year:'numeric'})}</span><p>${esc(x.note)}</p></button></div>`).join('');
 return masthead('My Inspiration','Your quotes also appear on Home.')+`<button class="big" data-add="inspo">Save something</button>`+chips('ik',['All',...INSPO])+
 (women.length?title('Women I admire',women.length>1?`<button class="link" data-x="arrange:${ui.arr==='women'?'':'women'}">${ui.arr==='women'?'Done':'Reorder'}</button>`:'')+(ui.arr==='women'&&women.length>1?sorter(women):pins(women)):'')+(list.map((x,i)=>`<div style="padding:18px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere">${S.photos[x.id]?`<div style="max-width:240px">${frame(x,i,x.title)}</div>`:''}<button data-edit="inspo:${x.id}"><h3>${esc(x.title)}</h3><span class="sub">${esc(x.kind)}${x.by?', '+esc(x.by):''}</span><p>${esc(x.note)}</p></button>${/^https:\/\//i.test(x.url)?`<a class="link" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open link</a>`:''}</div>`).join('')||(women.length?'':none('Save a video, an interview or a woman you admire.')))+(old?title('Archive')+'<p class="sub">What inspired you before.</p>'+old:'')+'</section>';
}
function accomplishmentsPage(){
 const wk=monday(ago(0)),all=[...S.done].sort((a,b)=>b.on.localeCompare(a.on));
 const miles=S.habit.flatMap(h=>[7,30,100,365].filter(n=>best(h)>=n).map(n=>`<div class="row"><span class="main">${esc(h.title)}</span><span>${n} days in a row</span></div>`));
 const groups=[['This week',x=>x.on>=wk],['Earlier this month',x=>x.on<wk&&x.on.startsWith(month())],['Before this month',x=>x.on<wk&&!x.on.startsWith(month())]];
 return masthead('My Accomplishments')+`<div class="stats">${tile(all.filter(x=>x.on>=wk).length,'this week')}${tile(all.filter(x=>x.on.startsWith(month())).length,'this month')}</div><button class="big" data-add="achievement">Record an achievement</button>`+
 (miles.length?title('Habit milestones')+miles.join(''):'')+groups.map(([n,f])=>{const g=all.filter(f);return g.length?title(n)+g.map(x=>`<div class="row"><span class="main">${esc(x.title)}<span class="sub">${fmt(x.on)}, ${x.from||'priority'}</span></span>${x.from==='achievement'?`<button class="link" data-x="forget:${x.id}">Remove</button>`:`<button class="link" data-undo="${x.id}">Restore</button>`}</div>`).join(''):''}).join('')+(all.length?'':none('Finished priorities, tasks and goals will gather here.'))+'</section>';
}
const PAGES={year:yearPage,goals:goalsPage,habits:habitsPage,health:healthPage,money:moneyPage,collections:collectionsPage,travel:travelPage,inspiration:inspirationPage,accomplishments:accomplishmentsPage};

/* Calendar file: Apple Calendar reads this and rings the alert itself */
function calendarFile(type,x){
 const clean=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n'),d=(type==='task'?x.due:x.date).replace(/-/g,'');
 const when=type==='task'?[`DTSTART;VALUE=DATE:${d}`,`DTEND;VALUE=DATE:${shift(x.due,1).replace(/-/g,'')}`]:[`DTSTART:${d}T${x.time.replace(':','')}00`,'DURATION:PT1H'];
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Almanac//EN','BEGIN:VEVENT',`UID:${x.id}@almanac`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),...when,'SUMMARY:'+clean(x.title),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+clean(x.title),'TRIGGER:'+(type==='task'?'PT9H':'-PT30M'),'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-x]');if(!b)return;const [act,a,c]=b.dataset.x.split(':');
 if(act==='set')ui[a]=c;
 else if(act==='year')ui.yr+=+a;
 else if(act==='month'){const d=noon(ui.mm+'-15');d.setMonth(d.getMonth()+ +a);ui.mm=iso(d).slice(0,7)}
 else if(act==='water'){S.water[ago(0)]=Math.max(0,(S.water[ago(0)]||0)+ +a);save()}
 else if(act==='tick'){const h=S.habit.find(x=>x.id===a);h.log=h.log.includes(c)?h.log.filter(d=>d!==c):[...h.log,c];save()}
 else if(act==='achieve'){const g=S.goal.find(x=>x.id===a);if(!g)return;if(!isDue(g))return;let done={...g,on:ago(0),from:'goal'};
  if(g.repeat){done={...done,id:uid(),src:g.id};g.back=nextBack(g.horizon||'Yearly');g.progress='0'}else S.goal=S.goal.filter(x=>x!==g);
  S.done.push(done);save();toast(g.repeat?'Done. Back '+fmt(g.back):'Goal achieved',done.id)}
 else if(act==='forget'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again';return}S.done=S.done.filter(x=>x.id!==a);save()}
 else if(act==='arrange')ui.arr=a||null;
 else if(act==='copybudget'){const last=S.budget.map(x=>x.month).filter(x=>x<a).sort().at(-1);S.budget.push(...S.budget.filter(x=>x.month===last).map(x=>({...x,id:uid(),month:a})));save()}
 render();
});
document.addEventListener('input',e=>{
 if(e.target.id==='q'){ui.q=e.target.value;$('#cards').innerHTML=noteCards()}
 if(e.target.dataset.vision){S.vision[e.target.dataset.vision]=e.target.value;save()}
});

/* Picture boards: a yearly vision board, a closet and free-form idea boards */
const visionYear=()=>Math.max(2027,new Date().getFullYear()); // 2027 is the first board, so it never resets on 1 Jan 2027
ui.board={closet:null,boards:null};ui.vy=null;ui.space='boards';
function pinCard(p){const src=S.photos[p.id];return `<button data-x="pin:${p.id}" data-pin="${p.id}" class="pin">${src?`<div class="frame"><img src="${src}" alt="${esc(p.title||'Saved picture')}" style="${framing(S.crop?.[p.id])}">${p.achieved?'<span class="badge">Achieved</span>':''}</div>`:'<div class="plain">No photo</div>'}${p.title?`<h3>${esc(p.title)}</h3>`:''}${p.note?`<p class="clip">${esc(p.note)}</p>`:''}</button>`}
const shot=id=>`<img src="${S.photos[id]}" alt="" style="${framing(S.crop?.[id])}">`;
/* A cover is, in order: a photo you uploaded, a picture you chose from the board, or the board's own pictures */
const boardShots=id=>S.pin.filter(p=>p.board===id&&!p.archived&&S.photos[p.id]).reverse();
function coverOf(id){
 const b=S.board.find(x=>x.id===id),shots=boardShots(id);
 if(S.photos[id])return {src:id};
 if(b?.coverPin&&shots.some(p=>p.id===b.coverPin))return {src:b.coverPin};
 if(shots.length>=3)return {collage:shots.slice(0,3)};
 return shots.length?{src:shots[0].id}:null;
}
/* A board's own positioning only applies to the picture it was made for */
const coverCrop=(id,src)=>src===id||S.board.find(x=>x.id===id)?.cropFor===src?S.crop?.[id]:S.crop?.[src];
function coverInner(id){
 const c=coverOf(id);if(!c)return '';
 if(c.collage)return `<span class="collage">${c.collage.map(p=>`<span>${shot(p.id)}</span>`).join('')}</span>`;
 return `<img src="${S.photos[c.src]}" alt="" style="${framing(coverCrop(id,c.src))}">`;
}
const boardCard=(id,name,attrs)=>{const n=S.pin.filter(p=>p.board===id&&!p.archived).length;return `<button class="bcover" ${attrs}><div class="frame">${coverInner(id)}</div><h3>${esc(name)}</h3><span class="sub">${n} ${n===1?'picture':'pictures'}</span></button>`};
function coverMenu(id){
 const b=S.board.find(x=>x.id===id),d=$('#sheet'),c=coverOf(id),custom=S.photos[id]||b.coverPin;
 d.innerHTML=`<h2>Board cover</h2><div class="frame bframe" style="max-width:260px;margin:14px auto">${coverInner(id)}</div>
 <div style="display:flex;flex-direction:column;align-items:flex-start;gap:14px">${c?.src?`<button class="link" data-crop="${id}">Move and crop</button>`:''}${boardShots(id).length?`<button class="link" data-coverpick="${id}">Choose a picture from this board</button>`:''}<label class="addpic" style="margin:0">Upload a different photo<input type="file" accept="image/*" data-photo="${id}"></label>${custom?`<button class="link" data-coverauto="${id}">Back to automatic</button>`:''}</div>
 <div class="actions"><button class="big" data-shut>Done</button></div>`;
 if(!d.open)d.showModal();
}
function clearCover(b){delete S.photos[b.id];if(S.crop)delete S.crop[b.id];delete b.coverPin;delete b.cropFor}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-covermenu],[data-coverpick],[data-coverauto],[data-coverset]');if(!b)return;const a=b.dataset,d=$('#sheet');
 if(a.covermenu)return coverMenu(a.covermenu);
 if(a.coverpick){d.innerHTML=`<h2>Choose the cover</h2><div class="pickgrid">${boardShots(a.coverpick).map(p=>`<button data-coverset="${a.coverpick}:${p.id}" aria-label="${esc(p.title||'Use this picture')}">${shot(p.id)}</button>`).join('')}</div><div class="actions"><button class="link" data-covermenu="${a.coverpick}">Back</button></div>`;return}
 const [id,pin]=(a.coverset||a.coverauto).split(':'),board=S.board.find(x=>x.id===id);
 clearCover(board);if(pin)board.coverPin=pin;save();keepPhotos();render();
 if(pin)openCrop(id);else coverMenu(id);
});
/* Three columns, filled in turn so the newest pictures sit across the top */
const grid=items=>`<div class="masonry">${[0,1,2].map(c=>`<div>${items.filter((_,i)=>i%3===c).join('')}</div>`).join('')}</div>`;
function pinBoard(id){
 const all=S.pin.filter(p=>p.board===id).reverse(),now=all.filter(p=>!p.archived),old=all.filter(p=>p.archived);
 if(ui.arr===id&&now.length>1)return `<button class="big" data-x="arrange:">Done arranging</button><p class="sub" style="margin-top:10px">Hold a picture and drag it. Or tap one, then tap where it should go.</p><div class="sortgrid" data-board="${id}">${now.map(p=>`<div class="tile" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(p.title||'Picture')}">${S.photos[p.id]?`<img src="${S.photos[p.id]}" alt="" draggable="false" style="${framing(S.crop?.[p.id])}">`:esc(p.title||'No photo')}</div>`).join('')}</div>`;
 return `<label class="big addmany">Add pictures<input type="file" accept="image/*" multiple data-pins="${id}"></label>
 <p class="sub" style="margin:10px 0">${now.length?now.length+(now.length===1?' picture':' pictures')+'. Tap one to read or write its story.':'Choose one or several photos to start.'} ${now.length>1?`<button class="link" data-x="arrange:${id}">Arrange pictures</button>`:''}</p>`+
 grid(now.map(pinCard))+(old.length?title('Archived pictures')+grid(old.map(pinCard)):'');
}
function visionPage(){
 const cur=visionYear(),y=ui.vy||cur;
 const past=[...new Set([2026,...S.pin.filter(p=>/^v\d{4}$/.test(p.board)).map(p=>+p.board.slice(1))])].filter(n=>n!==cur).sort((a,b)=>b-a);
 return masthead(y+' Vision Board',y===cur?'What you are calling in this year.':'From your archive.')+(y===cur?'':`<button class="link" data-x="vy:${cur}">Back to ${cur}</button>`)+pinBoard('v'+y)+
 title('Archive')+past.filter(n=>n!==y).map(n=>`<div class="row"><button class="main" data-x="vy:${n}">${n} board<span class="sub">${S.pin.filter(p=>p.board==='v'+n).length} saved</span></button></div>`).join('')+'</section>';
}
function boardsPage(space,name,intro){
 ui.space=space;const open=S.board.find(b=>b.id===ui.board[space]);
 if(open)return masthead(esc(open.title),open.archived?'Archived board.':'')+`<div class="head"><button class="link" data-x="open:${space}:">All boards</button><button class="link" data-edit="board:${open.id}">Edit or archive</button></div>`+(open.note?`<p style="white-space:pre-wrap;overflow-wrap:anywhere;margin-bottom:14px">${esc(open.note)}</p>`:'')+`<p style="margin-bottom:14px;display:flex;gap:18px"><button class="link" data-covermenu="${open.id}">Edit cover</button>${open.note?'':`<button class="link" data-edit="board:${open.id}">Add a description</button>`}</p>`+pinBoard(open.id)+'</section>';
 const mine=S.board.filter(b=>b.space===space);
 const covers=list=>`<div class="boards">${list.map(b=>boardCard(b.id,b.title,`data-x="open:${space}:${b.id}"`)).join('')}</div>`;
 const live=mine.filter(b=>!b.archived),old=mine.filter(b=>b.archived);
 return masthead(name,intro)+`<button class="big" data-add="board">New board</button><div style="margin-top:20px">${live.length?covers(live):none(space==='closet'?'Make a board for a mood, a season or an occasion.':'Make your first board.')}</div>`+(old.length?title('Archived boards')+covers(old):'')+'</section>';
}
Object.assign(PAGES,{vision:visionPage,closet:()=>boardsPage('closet','My Closet','Outfits and the aesthetic you are growing into.'),boards:()=>boardsPage('boards','My Boards','Ideas and pictures that inspire you.')});

function showPin(id){
 const p=S.pin.find(x=>x.id===id),d=$('#sheet');if(!p)return d.close();
 d.innerHTML=`${S.photos[id]?`<img src="${S.photos[id]}" alt="" style="display:block;margin:auto;max-height:52vh;border-radius:16px">`:''}
 <h2 style="margin-top:16px;overflow-wrap:anywhere">${esc(p.title)}</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px">${esc(p.note)||'<span class="sub">No story written yet.</span>'}</p>
 <div class="actions" style="flex-wrap:wrap"><button class="link" id="pwrite">${p.note?'Edit words':'Write its story'}</button>${S.photos[id]?'<button class="link" id="pcrop">Move and crop</button>':''}${p.board[0]==='v'&&/^v\d/.test(p.board)?`<button class="link" id="pdone">${p.achieved?'Not achieved yet':'Mark achieved'}</button>`:''}<button class="link" id="pdel">Delete</button><button class="link" id="pclose">Close</button></div>`;
 $('#pwrite').onclick=()=>{d.close();openForm('pin',id)};
 if($('#pcrop'))$('#pcrop').onclick=()=>openCrop(id);
 if($('#pdone'))$('#pdone').onclick=()=>{if(p.achieved)delete p.achieved;else p.achieved=ago(0);save();render();showPin(id)};
 $('#pdel').onclick=e=>removeEntry('pin',id,e.target);
 $('#pclose').onclick=()=>d.close();
 if(!d.open)d.showModal();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-x]');if(!b)return;const [act,a,c]=b.dataset.x.split(':');
 if(act==='pin')showPin(a);
 else if(act==='vy'){ui.vy=+a;render();scrollTo(0,0)}
 else if(act==='open'){ui.board[a]=c||null;ui.arr=null;render();scrollTo(0,0)}
});
function shrink(file){return new Promise((ok,no)=>{const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.72))};
 img.onerror=()=>{URL.revokeObjectURL(url);no()};img.src=url})}
document.addEventListener('change',async e=>{
 const board=e.target.dataset.pins;if(!board)return;const files=[...e.target.files],added=[];let failed=0;
 for(const [i,f] of files.entries()){toast(`Adding ${i+1} of ${files.length}`);try{const id=uid();S.photos[id]=await shrink(f);added.push(id)}catch(err){failed++}}
 S.pin.push(...added.map(id=>({id,board,title:'',note:''})));
 if(await keepPhotos()&&save())toast(failed?`${added.length} added, ${failed} couldn’t be opened`:added.length+' added');
 else{S.pin=S.pin.filter(p=>!added.includes(p.id));added.forEach(id=>delete S.photos[id]);save();toast('Couldn’t save those. Storage may be full.')}
 render();
});

/* Library: films and books, with half-star ratings */
ui.lk='All';
const stars=r=>+r?`<span class="stars" style="--r:${+r*20}%" role="img" aria-label="${+r} out of 5 stars">★★★★★</span>`:'';
const starPicker=(k,v)=>`<div id="ratebox"><label>Your rating</label><div class="pick"><span class="stars" style="--r:${(+v||0)*20}%" aria-hidden="true">★★★★★</span><div>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button type="button" data-star="${n/2}" aria-label="${n/2} stars"></button>`).join('')}</div></div><input type="hidden" id="f-${k}" name="${k}" value="${esc(v)}"><p class="sub"><span id="starword">${+v?+v+' out of 5':'Tap the left or right half of a star'}</span> <button type="button" class="link" data-star="">Clear</button></p></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-star]');if(!b)return;const v=b.dataset.star;
 $('#f-rating').value=v;$('#sheet .pick .stars').style.setProperty('--r',(+v||0)*20+'%');$('#starword').textContent=v?v+' out of 5':'No rating'});
/* Two taps to delete, from a picture or library screen */
function removeEntry(list,id,button){if(!button.dataset.sure){button.dataset.sure=1;button.textContent='Tap again to delete';return}
 S[list]=S[list].filter(x=>x.id!==id);delete S.photos[id];if(S.crop)delete S.crop[id];save();keepPhotos();$('#sheet').close();render();toast('Deleted')}
function libraryPage(){
 const list=S.media.filter(x=>ui.lk==='All'||x.kind+'s'===ui.lk).sort((a,b)=>!!b.now-!!a.now||(b.date||'').localeCompare(a.date||''));
 const year=String(new Date().getFullYear()),count=k=>S.media.filter(x=>x.kind===k&&(x.date||'').startsWith(year)).length;
 const card=x=>`<button class="pin" data-x="media:${x.id}" data-pin="${x.id}">${S.photos[x.id]?`<div class="frame"><img src="${S.photos[x.id]}" alt="" style="${framing(S.crop?.[x.id])}"></div>`:`<div class="plain" style="aspect-ratio:auto"><h3>${esc(x.title)}</h3></div>`}${S.photos[x.id]?`<h3>${esc(x.title)}</h3>`:''}<span class="sub">${esc(x.by)}</span><span class="sub">${x.now?'Reading now':stars(x.rating)}</span></button>`;
 return masthead('My Library','What you have watched and read.')+`<div class="stats">${tile(count('Movie'),'movies in '+year)}${tile(count('Book'),'books in '+year)}</div><button class="big" data-add="media">Log a movie or book</button>`+chips('lk',['All','Movies','Books'])+
 `<div style="margin-top:18px">${list.length?grid(list.map(card)):none('Log the last thing you loved.')}</div></section>`;
}
PAGES.library=libraryPage;
function showMedia(id){
 const x=S.media.find(m=>m.id===id),d=$('#sheet');if(!x)return d.close();
 d.innerHTML=`${S.photos[id]?`<img src="${S.photos[id]}" alt="" style="display:block;margin:auto;max-height:45vh;border-radius:14px">`:`<label class="addpic">Add ${x.kind==='Book'?'cover':'poster'}<input type="file" accept="image/*" data-photo="${id}"></label>`}
 <h2 style="margin-top:14px;overflow-wrap:anywhere">${esc(x.title)}</h2><p class="sub">${[x.kind,esc(x.by),x.now?'reading now':x.date?fmt(x.date,{month:'long',day:'numeric',year:'numeric'}):''].filter(Boolean).join(', ')}</p>
 <p style="font-size:26px">${stars(x.rating)}</p><p style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px">${esc(x.review)||'<span class="sub">No thoughts written yet.</span>'}</p>
 <div class="actions" style="flex-wrap:wrap">${x.now?'<button class="link" id="mfinish">Finished — rate it</button>':''}<button class="link" id="medit">${x.now?'Edit':'Edit rating and thoughts'}</button>${S.photos[id]?'<button class="link" id="mcrop">Move and crop</button>':''}<button class="link" id="mdel">Delete</button><button class="link" id="mclose">Close</button></div>`;
 if($('#mfinish'))$('#mfinish').onclick=()=>finishBook(id);
 $('#medit').onclick=()=>{d.close();openForm('media',id)};
 if($('#mcrop'))$('#mcrop').onclick=()=>openCrop(id);
 $('#mdel').onclick=e=>removeEntry('media',id,e.target);
 $('#mclose').onclick=()=>d.close();
 if(!d.open)d.showModal();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-x^="media:"]');if(b)showMedia(b.dataset.x.split(':')[1])});

/* Logs: one-year tracker sheets */
const TONES={Olive:'#6f7350',Sage:'#a7ab8f',Charcoal:'#55575c','Warm gray':'#b5ada3',Taupe:'#8a7763',Cream:'#d6c7a6',Plum:'#6a4064',Mauve:'#b49aae',Burgundy:'#7d2b3b',Rose:'#a9607f',Navy:'#34466b',Slate:'#9aa5bb'};
const SHAPES={Circle:'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18z',Square:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z',Arch:'M4 21V11a8 8 0 0 1 16 0v10z',Star:'M12 2l2.9 6.4 7 .7-5.2 4.7 1.5 6.9L12 17.2l-6.2 3.5 1.5-6.9L2.1 9.1l7-.7z',Heart:'M12 21C5 16 2 12.5 2 8.5A5 5 0 0 1 12 6a5 5 0 0 1 10 2.5c0 4-3 7.5-10 12.5z',Diamond:'M12 2l8.5 10L12 22 3.5 12z'};
const shapeIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPES[k]||SHAPES.Circle}"/></svg>`;
const tone=n=>{const c=TONES[n]||TONES.Olive;return dark()?`color-mix(in srgb,${c} 78%,white)`:c};
ui.log=null;ui.ly=null;
const logChoices=(k,v)=>`<fieldset class="choice"><legend>Shape</legend>${Object.keys(SHAPES).map(n=>`<label><input type="radio" name="${k}" value="${n}" ${n===v?'checked':''} aria-label="${n}">${shapeIcon(n)}<span>${n}</span></label>`).join('')}</fieldset>`;
/* Each sheet has its own options. days[date] holds an option id. */
function fixLog(l){if(!l.options){l.options=[{id:'1',label:'Done',color:l.color||'Olive'},{id:'0',label:'Missed',color:l.off||'Cream'}];delete l.color;delete l.off}l.days=l.days||{};l.area=l.area||'logs'}
const optionRow=o=>`<div class="opt-row" data-id="${esc(o.id)}" data-color="${esc(o.color)}"><button type="button" class="dot" data-dot style="background:${TONES[o.color]||TONES.Olive}" aria-label="Choose color"></button><input value="${esc(o.label)}" placeholder="Name this option" aria-label="Option name" maxlength="30"><button type="button" class="link" data-rm>Remove</button><div class="tones" hidden>${Object.entries(TONES).map(([n,c])=>`<button type="button" class="dot" data-tone="${n}" style="background:${c}" aria-label="${n}"></button>`).join('')}</div></div>`;
const blankRows=()=>['Olive','Cream'].map(color=>optionRow({id:uid(),label:'',color})).join('');
const optionEditor=v=>`<p class="sub" style="margin:18px 0 6px">${v?'Your options. Removing one clears the days marked with it.':'Name your options and tap a circle to pick its color.'}</p><div id="opts">${v?v.map(optionRow).join(''):blankRows()}</div><button type="button" class="link" data-addopt style="margin-top:10px">Add an option</button>`;
const readOptions=()=>[...document.querySelectorAll('#opts .opt-row')].map(r=>({id:r.dataset.id,color:r.dataset.color,label:r.querySelector('input').value.trim()})).filter(o=>o.label);
document.addEventListener('click',e=>{const b=e.target.closest('#sheet button');if(!b)return;const a=b.dataset,row=b.closest('.opt-row');
 if('addopt'in a){if(document.querySelectorAll('#opts .opt-row').length>=12)return toast('Twelve options is the limit.');const names=Object.keys(TONES),n=document.querySelectorAll('#opts .opt-row').length;$('#opts').insertAdjacentHTML('beforeend',optionRow({id:uid(),label:'',color:names[n%names.length]}))}
 else if('rm'in a)row.remove();
 else if('dot'in a)row.querySelector('.tones').hidden^=1;
 else if(a.tone){row.dataset.color=a.tone;row.querySelector('[data-dot]').style.background=TONES[a.tone];row.querySelector('.tones').hidden=true}
});
/* A day can hold several options; older sheets saved a single value */
const idsOf=(l,d)=>[].concat(l.days[d]??[]).map(String);
const picksOf=(l,d)=>{const ids=idsOf(l,d);return l.options.filter(o=>ids.includes(o.id))};
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(SHAPES).map(([n,d])=>`<clipPath id="clip-${n}"><path d="${d}"/></clipPath>`).join('')}</defs></svg>`);
/* One color fills the shape; several split it into equal stripes */
function glyph(l,list){
 if(list.length<2)return shapeIcon(l.shape);
 const name=SHAPES[l.shape]?l.shape:'Circle',w=18/list.length;
 return `<svg viewBox="0 0 24 24" class="multi" aria-hidden="true"><g clip-path="url(#clip-${name})">${list.map((o,i)=>{const a=i?3+i*w:0,b=i===list.length-1?24:3+(i+1)*w;return `<rect x="${a}" y="0" width="${b-a}" height="24" style="fill:${tone(o.color)}"/>`}).join('')}</g></svg>`}
const cellStyle=list=>list.length===1?`style="--c:${tone(list[0].color)}"`:'';
const mark=(l,list)=>`<b class="day ${list.length===1?'on':''}" ${cellStyle(list)}>${glyph(l,list)}</b>`;
const words=list=>list.map(o=>o.label).join(', ');
function logStreak(l){let n=0,i=picksOf(l,ago(0)).length?0:1;while(picksOf(l,ago(i)).length){n++;i++}return n}
const pickButtons=(l,d)=>{const now=picksOf(l,d);return `<div class="picks">${l.options.map(o=>`<button class="chip" data-mark="${l.id}:${d}:${esc(o.id)}" aria-pressed="${now.includes(o)}">${mark(l,[o])}${esc(o.label)}</button>`).join('')}</div>`};
const sheetList=(area,empty)=>S.log.filter(x=>x.area===area).map(x=>`<button class="sheetrow" data-x="log:${x.id}"><h3>${esc(x.title)}</h3><span class="sub">${picksOf(x,ago(0)).length?'Today: '+esc(words(picksOf(x,ago(0)))):'Not logged today'}</span><span class="strip">${[13,12,11,10,9,8,7,6,5,4,3,2,1,0].map(n=>mark(x,picksOf(x,ago(n)))).join('')}</span></button>`).join('')||none(empty);
const openSheet=area=>S.log.find(x=>x.id===ui.log&&x.area===area);
function logView(l,back){
 const t=ago(0),y=ui.ly||+t.slice(0,4),inYear=Object.keys(l.days).filter(d=>d.startsWith(y+'-'));
 let h=masthead(esc(l.title))+`<div class="head"><button class="link" data-x="logback">${back}</button><button class="link" data-edit="log:${l.id}">Edit sheet</button></div>
 <p class="sub">Log today. Pick as many as apply.</p>${pickButtons(l,t)}
 <div class="legend">${l.options.map(o=>`<span>${mark(l,[o])}${esc(o.label)} ${inYear.filter(d=>idsOf(l,d).includes(o.id)).length}</span>`).join('')}</div>
 <p class="sub">${logStreak(l)} day logging streak. Tap any day to add or change it.</p>
 <div class="head" style="margin:14px 0 6px"><button class="link" data-x="logyear:${y-1}">${y-1}</button><h2>${y}</h2><button class="link" data-x="logyear:${y+1}">${y+1}</button></div>
 <div class="tracker"><span></span>${[...'JFMAMJJASOND'].map(m=>`<span>${m}</span>`).join('')}`;
 for(let day=1;day<=31;day++){h+=`<span>${day}</span>`;for(let m=0;m<12;m++){const date=new Date(y,m,day,12);if(date.getMonth()!==m){h+='<i></i>';continue}const d=iso(date),o=picksOf(l,d);
  h+=`<button class="day ${o.length===1?'on':''} ${d===t?'now':''}" ${cellStyle(o)} data-cell="${d}" ${d>t?'disabled':''} aria-label="${fmt(d,{month:'long',day:'numeric'})}, ${o.length?esc(words(o)):'not logged'}">${glyph(l,o)}</button>`}}
 return h+'</div></section>';
}
function logsPage(){
 const l=openSheet('logs');if(l)return logView(l,'All logs');
 return masthead('My Logs','A year at a glance, one mark a day.')+`<button class="big" data-add="log">New log sheet</button>`+sheetList('logs','Start one for reading, movement, journaling or anything else.')+'</section>';
}
PAGES.logs=logsPage;
function openDay(l,d){
 const sheet=$('#sheet');
 sheet.innerHTML=`<h2>${fmt(d,{weekday:'long',month:'long',day:'numeric'})}</h2><p class="sub">Pick as many as apply.</p>${pickButtons(l,d)}<div class="actions"><button class="big" data-shut>Done</button>${picksOf(l,d).length?`<button class="link" data-mark="${l.id}:${d}:">Clear this day</button>`:''}</div>`;
 if(!sheet.open)sheet.showModal();
}
document.addEventListener('click',e=>{
 const cell=e.target.closest('[data-cell]');
 if(cell)return openDay(S.log.find(x=>x.id===ui.log),cell.dataset.cell);
 const pick=e.target.closest('[data-mark]');
 if(pick){const [id,d,opt]=pick.dataset.mark.split(':'),l=S.log.find(x=>x.id===id);const ids=idsOf(l,d),next=!opt?[]:ids.includes(opt)?ids.filter(x=>x!==opt):[...ids,opt];if(next.length)l.days[d]=next;else delete l.days[d];save();
  const inSheet=pick.closest('#sheet');render();if(inSheet){if(opt)openDay(l,d);else $('#sheet').close()}return}
 if(e.target.closest('[data-shut]'))return $('#sheet').close();
 if(e.target.closest('[data-go]')){ui.arr=null;ui.log=null;ui.ly=null;return render()}
 const b=e.target.closest('[data-x]');if(!b)return;const [act,a]=b.dataset.x.split(':');
 if(act==='log'){ui.log=a;ui.ly=null}else if(act==='logback')ui.log=null;else if(act==='logyear')ui.ly=+a;else return;
 render();scrollTo(0,0);
});

/* Collections: reusable names, each opening its own page */
ui.folder='';
const folders=()=>[...new Set(S.note.map(n=>n.folder).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
const folderPicker=(k,v)=>`<label for="f-folder">Collection</label><select id="f-folder" name="${k}"><option value="">None</option>${folders().map(n=>`<option value="${esc(n)}" ${n===v?'selected':''}>${esc(n)}</option>`).join('')}<option value="__new">+ New collection</option></select><input id="f-newfolder" name="newfolder" placeholder="Name your new collection" aria-label="New collection name" maxlength="60" hidden>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-folder]');if(!b)return;ui.folder=b.dataset.folder;ui.q='';ui.nk='All';render();scrollTo(0,0)});

/* Home blocks: the originals plus a brief view of any section. Hiding one never deletes anything. */
const HOME_DEFAULT=['cover','quote','favorites','focus','priority','due','schedule','routine','habit','now','goal','ahead'];
const HOME_NAMES={cover:'Cover and greeting',quote:'Daily quote',focus:'Monthly focus',priority:'Top three',due:'Due soon',schedule:'Today’s schedule',habit:'Daily rituals',routine:'Routines',favorites:'Favorites',now:'Current consumptions',goal:'Goals in progress',ahead:'Looking forward to',
 logs:'Quick log',vision:'Vision board',closet:'Closet',boards:'Boards',library:'Library',year:'Year vision',health:'Water and health',money:'Money this month',collections:'Collections',travel:'Travel',inspiration:'Women I admire',accomplishments:'Accomplishments'};
const homeKeys=()=>(Array.isArray(S.home)?S.home:HOME_DEFAULT).filter(k=>Object.hasOwn(HOME_NAMES,k));
const peek=(key,go,body)=>`<section class="pad"><div class="head"><h2>${HOME_NAMES[key]}</h2><button class="link" data-go="${go}">Open</button></div>${body}</section>`;
function extraParts(){
 const row=(cards,empty)=>cards.length?`<div class="scroll row-boards">${cards.join('')}</div>`:none(empty);
 const boards=(space,empty)=>row(S.board.filter(b=>b.space===space&&!b.archived).map(b=>boardCard(b.id,b.title,`data-fav="b:${b.id}"`)),empty);
 const visions=()=>{const cur=visionYear(),years=[cur,...new Set(S.pin.filter(p=>/^v\d{4}$/.test(p.board)&&!p.archived).map(p=>+p.board.slice(1)).filter(y=>y!==cur).sort((a,b)=>b-a))];return row(years.map(y=>boardCard('v'+y,y+' Vision Board',`data-vy="${y}"`)),'')};
 const words2=(list,empty)=>list.length?list.map(([a,b])=>`<div class="row"><span class="main">${esc(a)}<span class="sub">${esc(b)}</span></span></div>`).join(''):none(empty);
 return {
  logs:()=>peek('logs','logs',S.log.length?`<div class="qlog">${S.log.map(l=>{const o=picksOf(l,ago(0));return `<button data-quick="${l.id}" aria-label="${esc(l.title)}, today: ${o.length?esc(words(o)):'not logged'}"><b class="day ${o.length===1?'on':''}" ${cellStyle(o)}>${glyph(l,o)}</b><span>${esc(l.title)}</span></button>`}).join('')}</div>`:none('Make a log sheet and you can mark it from here.')),
  routine:routineBlock,now:nowBlock,favorites:favoritesBlock,
  vision:()=>peek('vision','vision',visions()),
  closet:()=>peek('closet','closet',boards('closet','Make a board in your closet.')),
  boards:()=>peek('boards','boards',boards('boards','Make your first board.')),
  library:()=>peek('library','library',words2(S.media.slice(-3).reverse().map(x=>[x.title,[x.kind,x.by,x.now?'reading now':+x.rating?x.rating+' stars':''].filter(Boolean).join(', ')]),'Log a movie or book.')),
  year:()=>peek('year','year',S.vision[visionYear()]?`<p style="font:italic 400 20px/1.5 var(--display);white-space:pre-wrap;overflow-wrap:anywhere">${esc(S.vision[visionYear()])}</p>`:none('Write your vision in My Year.')),
  health:()=>peek('health','health',water().replace(/^<div class="head"[\s\S]*?<\/h2><\/div>/,'')+'<button class="link" data-add="health" style="margin-top:12px">Log health</button>'),
  money:()=>{const t=S.money.filter(x=>x.date.startsWith(month())),inc=sum(t.filter(x=>x.kind==='Income'),'amount'),out=sum(t.filter(x=>x.kind==='Expense'),'amount');return peek('money','money',`<div class="stats">${tile(usd(out),'spent')}${tile(usd(inc-out),'left over')}</div><button class="link" data-add="money">Add income or expense</button>`)},
  collections:()=>peek('collections','collections',words2(S.note.slice(-3).reverse().map(x=>[x.title,x.folder||x.kind]),'Save your first idea.')),
  travel:()=>peek('travel','travel',words2(S.trip.filter(x=>x.status!=='Visited').slice(-3).reverse().map(x=>[x.title,x.status]),'Add a destination.')),
  inspiration:()=>{const w=S.inspo.filter(x=>x.kind==='Women I admire'&&!x.archived).reverse();return peek('inspiration','inspiration',w.length?pins(w):none('Add women you admire.'))},
  accomplishments:()=>peek('accomplishments','accomplishments',words2([...S.done].sort((a,b)=>b.on.localeCompare(a.on)).slice(0,3).map(x=>[x.title,fmt(x.on)]),'Finished things will show here.'))
 };
}
PAGES.customize=()=>{const on=homeKeys(),off=Object.keys(HOME_NAMES).filter(k=>!on.includes(k));
 return masthead('Your Home','Choose what you see and in what order. Removing something here keeps everything you saved.')+title('On Home')+
 (on.map((k,i)=>`<div class="arrange"><span>${HOME_NAMES[k]}</span><button data-hb="up:${k}" aria-label="Move ${HOME_NAMES[k]} up" ${i?'':'disabled'}>↑</button><button data-hb="down:${k}" aria-label="Move ${HOME_NAMES[k]} down" ${i<on.length-1?'':'disabled'}>↓</button><button data-hb="off:${k}" aria-label="Remove ${HOME_NAMES[k]}">×</button></div>`).join('')||none('Nothing yet.'))+
 title('Tucked away')+(off.map(k=>`<div class="arrange"><span>${HOME_NAMES[k]}</span><button data-hb="on:${k}" aria-label="Add ${HOME_NAMES[k]}">+</button></div>`).join('')||none('Everything is on Home.'))+'</section>'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-hb]');if(!b)return;const [act,k]=b.dataset.hb.split(':'),on=homeKeys(),i=on.indexOf(k);
 if(act==='on')on.push(k);else if(act==='off')on.splice(i,1);else{const n=i+(act==='up'?-1:1);if(n<0||n>=on.length)return;[on[i],on[n]]=[on[n],on[i]]}
 S.home=on;save();render()});

/* Home extras: folding blocks, routines, quick log, reading and listening */
function foldable(k,html){
 if(k==='cover'||k==='quote'||!html)return html;
 const shut=!!S.folded[k],attrs=`class="fold" data-fold="${k}" aria-expanded="${!shut}"`;
 const inner=k==='focus'?html.replace('<div class="focus pad">',`<div class="focus pad"><button ${attrs} aria-label="Show or hide monthly focus"><i></i></button>`)
  :html.replace(/<h2>([^<]*)<\/h2>/,(m,name)=>`<h2><button ${attrs}>${name}<i></i></button></h2>`);
 return `<div class="hb${shut?' folded':''}">${inner}</div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fold]');if(!b)return;const k=b.dataset.fold,shut=!S.folded[k];
 if(shut)S.folded[k]=true;else delete S.folded[k];save();b.setAttribute('aria-expanded',!shut);b.closest('.hb').classList.toggle('folded',shut)});

function routineBlock(){
 const t=ago(0),groups=['Morning','Evening'].map(w=>[w,S.routine.filter(x=>x.when===w)]).filter(g=>g[1].length);
 return `<section class="pad">${head('Routines','routine','Add step')}`+(groups.map(([w,g])=>`<p class="small" style="margin-top:12px">${w} · ${g.filter(x=>x.log.includes(t)).length} of ${g.length}</p>`+
  `<div class="rtgrid" style="grid-template-rows:repeat(${Math.ceil(g.length/2)},auto)">`+g.map(x=>`<button class="rt" data-routine="${x.id}" aria-pressed="${x.log.includes(t)}"><i>${tick}</i><span>${esc(x.title)}</span></button>`).join('')+'</div>').join('')||'<p class="empty">Add the steps of your morning or evening.</p>')+'</section>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-quick]');if(b){const l=S.log.find(x=>x.id===b.dataset.quick);if(l)openDay(l,ago(0))}});

/* Bottle size, used for the liters total */
document.addEventListener('click',e=>{if(!e.target.closest('[data-bottle]'))return;const d=$('#sheet');
 d.innerHTML=`<form><h2>Your water bottle</h2><label for="f-oz">Size in fluid ounces</label><input id="f-oz" type="number" min="1" max="200" step="any" inputmode="decimal" value="${+S.oz||16.9}" required><div class="actions"><button class="big" type="submit">Save</button><button type="button" class="link" data-shut>Cancel</button></div></form>`;
 d.querySelector('form').onsubmit=ev=>{ev.preventDefault();S.oz=+$('#f-oz').value||16.9;save();d.close();render()};d.showModal()});

/* Reading: the same entries as My Library */
function readingFields(d){
 const now=d.querySelector('#f-now'),kind=d.querySelector('#f-kind');
 const show=()=>{now.parentElement.hidden=kind.value!=='Book';const on=kind.value==='Book'&&now.checked;['#ratebox','#f-date','label[for=f-date]'].forEach(q=>d.querySelector(q).hidden=on)};
 now.onchange=kind.onchange=show;show();
}
function finishBook(id){
 const x=S.media.find(m=>m.id===id),d=$('#sheet');if(!x)return;
 d.innerHTML=`<form><h2 style="overflow-wrap:anywhere">Finished ${esc(x.title)}</h2><p class="sub">${esc(x.by)}</p>${starPicker('rating',x.rating||'')}<label for="f-review">Your thoughts (optional)</label><textarea id="f-review" name="review" maxlength="4000">${esc(x.review)}</textarea><div class="actions"><button class="big" type="submit">Save to library</button><button type="button" class="link" data-shut>Not yet</button></div></form>`;
 d.querySelector('form').onsubmit=e=>{e.preventDefault();x.now=false;x.rating=$('#f-rating').value;x.review=$('#f-review').value.trim();x.date=ago(0);save();d.close();render();toast('Added to your library')};
 if(!d.open)d.showModal();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-finish]');if(b)finishBook(b.dataset.finish)});

ui.ri=0;
function readingColumn(){
 const books=S.media.filter(x=>x.now).reverse(),b=books[ui.ri%(books.length||1)],label='<span class="small">Reading</span>';
 if(!b)return label+`<div class="art"><button class="frame" data-add="media" data-preset="${esc(JSON.stringify({kind:'Book',now:true}))}">+ Add your book</button></div><span class="sub">Title, author and cover.</span>`;
 return label+`<div class="art" data-pin="${b.id}">${S.photos[b.id]?`<button class="frame" data-x="media:${b.id}" aria-label="Open ${esc(b.title)}">${shot(b.id)}</button>`:`<label class="frame">+ Add cover<input type="file" accept="image/*" data-photo="${b.id}"></label>`}</div>
 <button data-edit="media:${b.id}"><h3>${esc(b.title)}</h3><span class="sub">${esc(b.by||'Add the author')}</span></button><button class="chip" data-finish="${b.id}">Finished — rate it</button>${books.length>1?`<button class="link" data-nextbook>Next book (${ui.ri%books.length+1} of ${books.length})</button>`:''}`;
}
const nowBlock=()=>{setTimeout(refreshListening);return `<section class="pad"><div class="head"><h2>Current consumptions</h2></div><div class="duo"><div>${readingColumn()}</div><div id="listen">${listeningColumn()}</div></div></section>`};
document.addEventListener('click',e=>{if(e.target.closest('[data-nextbook]')){ui.ri++;render()}});

/* Listening: Spotify sign-in (PKCE, no secret) in the installed app, or type it in.
   Sign-in details stay under their own key, so they are never part of a backup. */
const SPOT='almanac-spotify';
const spot=()=>{try{return JSON.parse(localStorage.getItem(SPOT))||{}}catch(e){return {}}};
const spotSave=v=>{try{localStorage.setItem(SPOT,JSON.stringify(v))}catch(e){}};
const spotBack=()=>location.origin+location.pathname.replace(/index\.html$/,'');
let spotAt=0,spotBusy=false,spotNote='';
function listeningColumn(){
 const s=spot(),label='<span class="small">Listening</span>',note=`<div class="frame" style="cursor:default;font:italic 400 44px var(--display)" aria-hidden="true">♪</div>`;
 if(s.refresh){const t=s.track,link=t&&/^https:\/\/open\.spotify\.com\//.test(t.url);
  return label+`<div class="art">${t?.art?`<div class="frame square" style="cursor:default"><img src="${esc(t.art)}" alt=""></div>`:note}</div>`+
  (t?`<div><h3>${esc(t.title)}</h3><span class="sub">${esc(t.by)}</span><span class="sub">${t.playing?'Playing now':'Last played'} on Spotify</span></div>${link?`<a class="link" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">Open in Spotify</a>`:''}`:'<span class="sub">Nothing playing right now.</span>')+
  (spotNote?`<span class="sub">${esc(spotNote)}</span>`:'')+`<span style="display:flex;gap:14px"><button class="link" data-spot="refresh">Refresh</button><button class="link" data-spot="off">Disconnect</button></span>`}
 const m=S.listen;
 return label+`<div class="art">${m?note:`<button class="frame" data-spot="setup">Connect Spotify</button>`}</div>`+
 (m?`<button data-spot="write"><h3>${esc(m.title)}</h3><span class="sub">${esc(m.by)}</span></button><button class="link" data-spot="write">Change</button><button class="link" data-spot="setup">Connect Spotify</button>`:'<button class="link" data-spot="write">Or write it in</button>');
}
const paintListening=()=>{const el=document.querySelector('#listen');if(el)el.innerHTML=listeningColumn()};
async function spotToken(fields){
 const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error_description||'Sign-in failed'),{code:j.error});return j;
}
async function refreshListening(force){
 let s=spot();if(!s.refresh||spotBusy||!force&&Date.now()-spotAt<20000)return;
 spotBusy=true;spotAt=Date.now();spotNote='';
 try{
  if(!s.access||Date.now()>s.exp-60000){const j=await spotToken({grant_type:'refresh_token',refresh_token:s.refresh,client_id:s.id});s={...s,access:j.access_token,refresh:j.refresh_token||s.refresh,exp:Date.now()+j.expires_in*1000};spotSave(s)}
  const r=await fetch('https://api.spotify.com/v1/me/player/currently-playing?additional_types=episode',{headers:{Authorization:'Bearer '+s.access},cache:'no-store'});
  if(r.status===204){if(s.track)s.track.playing=false}
  else if(r.ok){const j=await r.json(),i=j.item;if(i){const img=(i.album?.images||i.images||[]);s.track={title:i.name,by:i.artists?i.artists.map(a=>a.name).join(', '):i.show?.name||'',art:(img[1]||img[0])?.url||'',url:i.external_urls?.spotify||'',playing:!!j.is_playing}}}
  else if(r.status===401){s.exp=0;spotAt=0}
  else spotNote=r.status===403?'Spotify said no. Check that your account is Premium.':'Spotify is busy. Try again soon.';
  if(spot().refresh)spotSave(s);
 }catch(e){if(e.code==='invalid_grant'){spotSave({id:s.id});toast('Spotify signed you out. Connect again.')}else spotNote='Couldn’t reach Spotify.'}
 spotBusy=false;paintListening();
}
async function spotConnect(id){
 const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
 const random=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>chars[x%chars.length]).join('');
 const verifier=random(64),state=random(16),hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
 const challenge=btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 spotSave({id,verifier,state});
 location.assign('https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:id,response_type:'code',redirect_uri:spotBack(),scope:'user-read-currently-playing',code_challenge_method:'S256',code_challenge:challenge,state}));
}
addEventListener('load',async()=>{
 const q=new URLSearchParams(location.search),code=q.get('code'),error=q.get('error'),s=spot();
 if(!q.get('state')||!code&&!error)return;
 history.replaceState(null,'',location.pathname+location.hash);
 if(error)return toast('Spotify wasn’t connected.');
 if(!s.verifier||q.get('state')!==s.state)return toast('Sign-in didn’t carry over. Try Connect from the app again.');
 try{const j=await spotToken({grant_type:'authorization_code',code,redirect_uri:spotBack(),client_id:s.id,code_verifier:s.verifier});
  spotSave({id:s.id,access:j.access_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1000});toast('Spotify connected');render();refreshListening(true)}
 catch(e){toast('Spotify sign-in didn’t work. Check your Client ID.')}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-spot]');if(!b)return;const act=b.dataset.spot,d=$('#sheet');
 if(act==='refresh')return void refreshListening(true);
 if(act==='off'){spotSave({id:spot().id});render();return toast('Spotify disconnected')}
 if(act==='write'){
  d.innerHTML=`<form><h2>Listening to</h2><label for="f-song">Song, album or podcast</label><input id="f-song" value="${esc(S.listen?.title)}" maxlength="200"><label for="f-artist">Artist</label><input id="f-artist" value="${esc(S.listen?.by)}" maxlength="200"><div class="actions"><button class="big" type="submit">Save</button><button type="button" class="link" data-shut>Cancel</button></div></form>`;
  d.querySelector('form').onsubmit=ev=>{ev.preventDefault();const title=$('#f-song').value.trim();if(title)S.listen={title,by:$('#f-artist').value.trim()};else delete S.listen;save();d.close();render()};return d.showModal()}
 if(window.claude)return toast('Spotify connects in your Home Screen app, not in this preview.');
 d.innerHTML=`<form><h2>Connect Spotify</h2><p class="sub">Spotify needs you to have Premium for this. You only set it up once.</p>
 <p style="margin-top:12px;font-size:15px">1. Open <a class="link" href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener noreferrer">developer.spotify.com/dashboard</a>, log in and choose Create app.<br>2. Give it any name. Under Redirect URIs, add exactly:</p>
 <p class="plain" style="margin:8px 0;padding:10px;font-size:14px;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all">${esc(spotBack())}</p>
 <p style="font-size:15px">3. Tick Web API and save.<br>4. Copy the app’s Client ID (not the secret) and paste it here.</p>
 <label for="f-client">Client ID</label><input id="f-client" value="${esc(spot().id)}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" required>
 <div class="actions"><button class="big" type="submit">Connect</button><button type="button" class="link" data-shut>Cancel</button></div></form>`;
 d.querySelector('form').onsubmit=ev=>{ev.preventDefault();const id=$('#f-client').value.trim();if(!/^[A-Za-z0-9]{20,64}$/.test(id))return toast('That doesn’t look like a Client ID.');spotConnect(id).catch(()=>toast('Couldn’t start sign-in here.'))};
 d.showModal();
});
const listenTick=()=>{if(!document.hidden&&document.querySelector('#listen'))refreshListening()};
setInterval(listenTick,30000);document.addEventListener('visibilitychange',listenTick);

/* Rearranging a board: hold and drag, or tap a picture and then its new spot */
let drag=null,press=null,picked=null,lastTouch=0,noClick=false;
const tileAt=e=>e.target.closest?.('.sortgrid .tile');
function saveOrder(grid){
 const board=grid.dataset.board,women=grid.dataset.list==='women',list=women?S.inspo:S.pin,slots=[];
 list.forEach((p,i)=>{if(!p.archived&&(women?p.kind==='Women I admire':p.board===board))slots.push(i)});
 const items=[...grid.children].map(t=>list.find(p=>p.id===t.dataset.id)).reverse();
 if(items.length!==slots.length||items.some(x=>!x))return;
 slots.forEach((i,n)=>list[i]=items[n]);save();
}
function place(tile,over){const list=[...over.parentElement.children];over.parentElement.insertBefore(tile,list.indexOf(tile)<list.indexOf(over)?over.nextSibling:over)}
function lift(tile,x,y){
 const r=tile.getBoundingClientRect(),ghost=tile.cloneNode(true);ghost.classList.add('ghost');ghost.classList.remove('picked');
 Object.assign(ghost.style,{width:r.width+'px',height:r.height+'px',left:r.left+'px',top:r.top+'px'});
 document.body.append(ghost);tile.classList.add('lifted');picked?.classList.remove('picked');picked=null;
 drag={tile,ghost,grid:tile.parentElement,dx:x-r.left,dy:y-r.top,x,y};
 drag.timer=setInterval(()=>{const step=drag.y<90?-9:drag.y>innerHeight-150?9:0;if(step){scrollBy(0,step);hover()}},16);
}
function hover(){const over=document.elementFromPoint(drag.x,drag.y)?.closest('.sortgrid .tile');if(over&&over!==drag.tile&&over.parentElement===drag.grid)place(drag.tile,over)}
function carry(x,y){drag.x=x;drag.y=y;drag.ghost.style.left=x-drag.dx+'px';drag.ghost.style.top=y-drag.dy+'px';hover()}
function drop(){clearInterval(drag.timer);drag.ghost.remove();drag.tile.classList.remove('lifted');saveOrder(drag.grid);drag=null}
const forget=()=>{clearTimeout(press?.timer);press=null};
document.addEventListener('touchstart',e=>{lastTouch=Date.now();const t=tileAt(e);if(!t||e.touches.length>1)return;const {clientX:x,clientY:y}=e.touches[0];
 forget();press={x,y,timer:setTimeout(()=>{press=null;lift(t,x,y)},220)}},{passive:true});
document.addEventListener('touchmove',e=>{const {clientX:x,clientY:y}=e.touches[0];if(drag){e.preventDefault();carry(x,y)}else if(press&&Math.hypot(x-press.x,y-press.y)>8)forget()},{passive:false});
const release=e=>{lastTouch=Date.now();forget();if(drag){if(e.cancelable)e.preventDefault();drop()}};
document.addEventListener('touchend',release,{passive:false});document.addEventListener('touchcancel',release);
document.addEventListener('mousedown',e=>{const t=tileAt(e);if(t&&Date.now()-lastTouch>800){e.preventDefault();press={x:e.clientX,y:e.clientY,tile:t}}});
document.addEventListener('mousemove',e=>{if(press?.tile&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>6){lift(press.tile,press.x,press.y);press=null}if(drag&&Date.now()-lastTouch>800)carry(e.clientX,e.clientY)});
document.addEventListener('mouseup',()=>{if(press?.tile)press=null;if(drag&&Date.now()-lastTouch>800){drop();noClick=true;setTimeout(()=>noClick=false)}});
document.addEventListener('contextmenu',e=>{if(tileAt(e))e.preventDefault()});
function choose(t){
 if(!picked?.isConnected){picked=t;t.classList.add('picked');return}
 picked.classList.remove('picked');if(picked!==t){place(picked,t);saveOrder(t.parentElement)}picked=null;
}
document.addEventListener('click',e=>{const t=tileAt(e);if(t&&!noClick)choose(t)});
document.addEventListener('keydown',e=>{const t=tileAt(e);if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choose(t)}});

/* Favorites: up to ten pairs of peacock wings, each a shortcut to a place you choose */
const WINGS=(()=>{
 /* long pointed feathers lifting from the centre, each with a peacock eye near its tip */
 const feather=([x,y],width,bend)=>{const rx=22.5,ry=24,dx=x-rx,dy=y-ry,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,at=(k,off)=>[rx+dx*k+nx*off,ry+dy*k+ny*off].map(n=>n.toFixed(1)).join(' '),eye=at(.74,bend*.75);
  return `<path d="M${rx} ${ry}Q${at(.55,bend+width)} ${x} ${y}Q${at(.62,bend-width)} ${rx} ${ry}Z"/><g transform="translate(${eye}) rotate(${(Math.atan2(dy,dx)*180/Math.PI+90).toFixed(0)})"><ellipse class="eye" rx="1.9" ry="2.9"/><ellipse class="pupil" rx=".9" ry="1.3"/></g>`};
 const wing=feather([1,2],5.2,2.6)+feather([1,12],4.4,1.8)+feather([4,21],3.9,1.1)+feather([10,28],3.4,.5);
 return `<svg viewBox="0 0 48 30" aria-hidden="true">${wing}<g transform="matrix(-1 0 0 1 48 0)">${wing}</g></svg>`})();
const favGroups=()=>[['Sections',SECTIONS.filter(x=>x[0]!=='home').map(([k,t])=>['s:'+k,t.replace(/^My /,'')])],
 ['Log sheets',S.log.map(l=>['l:'+l.id,l.title])],
 ['Boards',S.board.filter(b=>b.space==='boards'&&!b.archived).map(b=>['b:'+b.id,b.title])],
 ['Closet boards',S.board.filter(b=>b.space==='closet'&&!b.archived).map(b=>['b:'+b.id,b.title])],
 ['Collections',folders().map(n=>['f:'+n,n])]].filter(g=>g[1].length);
/* Shortcuts to something since deleted simply drop away */
const favList=()=>{const all=new Map(favGroups().flatMap(g=>g[1]));for(const b of S.board)if(b.archived)all.set('b:'+b.id,b.title);return S.favs.filter(v=>all.has(v)).map(v=>[v,all.get(v)])};
function favoritesBlock(){
 setTimeout(()=>{const row=document.querySelector('.favs');if(row)row.scrollLeft=ui.favx||0});
 const list=favList();
 return `<section class="pad favsec"><div class="head"><h2>Favorites</h2>${list.length?'<button class="link" data-favedit>Edit</button>':''}</div><div class="favs">${list.map(([v,n])=>`<button data-fav="${esc(v)}">${WINGS}<span>${esc(n)}</span></button>`).join('')}${list.length<10?`<button class="more" data-favedit aria-label="Add a favorite">${WINGS}<span>Add</span></button>`:''}</div></section>`;
}
function openFav(v){
 ui.favx=document.querySelector('.favs')?.scrollLeft||0;
 const what=v.slice(0,1),id=v.slice(2);
 ui.log=null;ui.ly=null;ui.folder='';ui.board.closet=ui.board.boards=null;ui.vy=null;ui.arr=null;
 if(what==='s')return go(id);
 if(what==='f'){ui.folder=id;ui.q='';ui.nk='All';return go('collections')}
 if(what==='l'){const l=S.log.find(x=>x.id===id);if(l){ui.log=id;go(l.area==='health'?'health':'logs')}return}
 const b=S.board.find(x=>x.id===id);if(b){ui.board[b.space]=id;go(b.space)}
}
function editFavorites(){
 const d=$('#sheet'),list=favList();S.favs=list.map(x=>x[0]);
 d.innerHTML=`<h2>Your favorites</h2><p class="sub">${list.length} of 10 used.</p>${list.map(([v,n],i)=>`<div class="arrange"><span>${esc(n)}</span><button data-favdo="up:${i}" aria-label="Move ${esc(n)} up" ${i?'':'disabled'}>↑</button><button data-favdo="down:${i}" aria-label="Move ${esc(n)} down" ${i<list.length-1?'':'disabled'}>↓</button><button data-favdo="off:${i}" aria-label="Remove ${esc(n)}">×</button></div>`).join('')}
 ${list.length<10?`<label for="favpick">Add a favorite</label><select id="favpick"><option value="">Choose a place</option>${favGroups().map(([g,items])=>`<optgroup label="${g}">${items.filter(([v])=>!S.favs.includes(v)).map(([v,n])=>`<option value="${esc(v)}">${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>`:''}
 <div class="actions"><button class="big" data-shut>Done</button></div>`;
 const pick=d.querySelector('#favpick');
 if(pick)pick.onchange=()=>{if(!pick.value||S.favs.length>=10)return;S.favs.push(pick.value);save();render();editFavorites()};
 if(!d.open)d.showModal();
}
document.addEventListener('click',e=>{
 const vy=e.target.closest('[data-vy]');if(vy){ui.vy=+vy.dataset.vy===visionYear()?null:+vy.dataset.vy;ui.arr=null;return go('vision')}
 const fav=e.target.closest('[data-fav]');if(fav)return openFav(fav.dataset.fav);
 if(e.target.closest('[data-favedit]'))return editFavorites();
 const b=e.target.closest('[data-favdo]');if(!b)return;const [act,i]=b.dataset.favdo.split(':'),n=+i;
 if(act==='off')S.favs.splice(n,1);else{const m=n+(act==='up'?-1:1);[S.favs[n],S.favs[m]]=[S.favs[m],S.favs[n]]}
 save();render();editFavorites();
});
