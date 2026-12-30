/* The chapters beyond Home and Planner, plus calendar files. */
const MORE=['category','year','health','meal','money','budget','saving','note','trip','inspo'];
const HORIZONS=['Daily','Weekly','Monthly','Quarterly','Yearly','Custom'];
const YEARKINDS=['Aspiration','Goal','Person who inspires me','Place to visit','Experience','Intention'];
const HEALTH=['Workout','Gym visit','Steps','Sleep','Weight'];
const UNIT={Workout:'minutes','Gym visit':'',Steps:'steps',Sleep:'hours',Weight:'lb'};
const SPEND=['Home','Food','Transport','Beauty and self-care','Health','Education','Shopping','Fun','Travel','Savings','Income','Other'];
const NOTEKINDS=['Note','Idea','Quote','Aspiration','To buy','To try','Recipe','Recommendation','Thought'];
const INSPO=['Quote','Women I admire','Video','Interview','Personal development','Link'];
const areas=()=>[...AREAS,...S.category.map(c=>c.title)];
const forms=()=>({
 goal:['goal',[['title','Goal'],['area','Area','select',false,areas()],['horizon','Time frame','select',false,HORIZONS],['repeat','Repeat this goal','check',true],['due','Deadline (optional)','date',true],['track','Track this goal with a percentage','check',true],['progress','Progress, percent','number',true]]],
 category:['category',[['title','Category name']]],
 year:['to your year',[['title','Name it'],['kind','Kind','select',false,YEARKINDS],['year','Year','number'],['note','Why it matters','long',true]]],
 health:['health entry',[['kind','What','select',false,HEALTH],['value','Amount (minutes, steps, hours or lb; blank for a gym visit)','number',true],['date','Date','date'],['note','Note','text',true]]],
 meal:['meal or food idea',[['title','Food'],['slot','Meal','select',false,['Breakfast','Lunch','Dinner','Snack','Idea']],['date','Date','date'],['note','Notes','long',true]]],
 money:['transaction',[['title','Description'],['kind','Type','select',false,['Expense','Income']],['amount','Amount, $','number'],['category','Category','select',false,SPEND],['date','Date','date']]],
 budget:['budget',[['title','Category','select',false,SPEND.filter(x=>x!=='Income')],['amount','Monthly limit, $','number'],['month','Month','month']]],
 saving:['savings goal',[['title','Saving for'],['target','Target, $','number'],['saved','Saved so far, $','number']]],
 note:['to your collection',[['title','Title'],['kind','Kind','select',false,NOTEKINDS],['folder','Collection name','text',true],['body','Write here','long',true]]],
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
 YEARKINDS.map(k=>{const g=S.year.filter(x=>x.kind===k&&+x.year===y);return title({Aspiration:'Aspirations',Goal:'Goals','Person who inspires me':'People who inspire me','Place to visit':'Places to visit',Experience:'Things to experience',Intention:'Intentions'}[k],add('year','Add',{kind:k,year:y}))+(g.length?`<div class="scroll">${g.map((x,i)=>`<div class="card">${frame(x,i,x.title)}<button data-edit="year:${x.id}"><h3>${esc(x.title)}</h3><span class="sub">${esc(x.note)}</span></button></div>`).join('')}</div>`:none('Waiting for you.'))}).join('')+'</section>';
}
function water(){const n=S.water[ago(0)]||0;return title('Water today')+`<div class="row"><span class="main"><span class="num" style="width:auto">${n}</span> glasses</span><button class="chip" data-x="water:-1" aria-label="One glass fewer">−</button><button class="chip" data-x="water:1">+ Glass</button></div>`}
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
 const bar=monthBar(),m=ui.mm,all=S.health.filter(x=>x.date.startsWith(m)).sort((a,b)=>b.date.localeCompare(a.date));
 const of=k=>all.filter(x=>x.kind===k),avg=k=>{const a=of(k).filter(x=>x.value!=='');return a.length?Math.round(sum(a,'value')/new Set(a.map(x=>x.date)).size*10)/10:'–'};
 const wt=S.health.filter(x=>x.kind==='Weight'&&x.value!=='').sort((a,b)=>a.date.localeCompare(b.date)).slice(-30);
 const glasses=Object.entries(S.water).filter(([d,n])=>d.startsWith(m)&&n>0).map(x=>x[1]);
 return masthead('My Health')+`<button class="big" data-add="health">Log health</button>`+water()+title('Monthly summary')+bar+`<div class="stats">${tile(of('Workout').length,'workouts')}${tile(new Set(of('Gym visit').map(x=>x.date)).size,'gym days')}${tile(avg('Steps'),'average steps')}${tile(avg('Sleep'),'average hours slept')}${tile(glasses.length?Math.round(glasses.reduce((a,b)=>a+b,0)/glasses.length*10)/10:'–','glasses a day, when logged')}${tile(wt.length?wt.at(-1).value+' lb':'–','latest weight')}</div>${spark(wt.map(x=>x.value))}`+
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
 const q=ui.q.toLowerCase(),list=S.note.filter(x=>(ui.nk==='All'||x.kind===ui.nk)&&[x.title,x.body,x.folder,x.kind].join(' ').toLowerCase().includes(q)).reverse();
 return list.length?`<div class="mason">${list.map(x=>`<article class="${S.photos[x.id]?'':'plain'}">${optionalPic(x)}<button data-edit="note:${x.id}" style="width:100%"><h3>${esc(x.title)}</h3><p class="clip">${esc(x.body)}</p><span class="sub">${esc(x.kind)}${x.folder?', '+esc(x.folder):''}</span></button>${S.photos[x.id]?'':addPic(x)}</article>`).join('')}</div>`:none(S.note.length?'Nothing matches.':'Pin your first idea, recipe or wish.');
}
function collectionsPage(){return masthead('My Collections')+`<button class="big" data-add="note">New entry</button><label for="q">Search</label><input id="q" class="field" value="${esc(ui.q)}">`+chips('nk',['All',...NOTEKINDS])+`<div id="cards">${noteCards()}</div></section>`}
function travelPage(){
 return masthead('My Travel')+`<button class="big" data-add="trip">Add a destination</button>`+['Booked','Planning','Bucket list','Visited'].map(s=>{const g=S.trip.filter(x=>x.status===s);return g.length?title(s)+`<div class="scroll">${g.map(x=>`<article class="${S.photos[x.id]?'':'plain'}" style="flex:0 0 150px;min-width:0;scroll-snap-align:start;overflow-wrap:anywhere">${optionalPic(x,'aspect-ratio:2/3;border-radius:16px')}<button data-edit="trip:${x.id}" style="width:100%"><h3 style="font-size:17px">${esc(x.title)}${x.country?', '+esc(x.country):''}</h3><span class="sub">${x.start?fmt(x.start,{month:'short',day:'numeric',year:'numeric'}):'Someday'}</span>${x.cost?`<span class="sub">Estimated ${usd(x.cost)}</span>`:''}${x.budget?`<span class="sub">Budget ${usd(x.budget)}</span>`:''}<p class="clip" style="-webkit-line-clamp:2">${esc(x.activities)}</p></button>${S.photos[x.id]?'':addPic(x)}</article>`).join('')}</div>`:''}).join('')+(S.trip.length?'':none('Where would you love to go?'))+'</section>';
}
function pins(list){return `<div class="scroll" style="margin-top:8px">${list.map((x,i)=>`<article style="flex:0 0 150px;min-width:0;scroll-snap-align:start;overflow-wrap:anywhere"><div class="frame" style="aspect-ratio:2/3;border-radius:16px">${pic(x.id,art(...[['#5b4a52','#e8c9b8'],['#687064','#e9e6cf'],['#4d5668','#d9dbe6'],['#8c7b6b','#efe2cc']][i%4],-45*(i%3)),x.title)}</div><button data-edit="inspo:${x.id}" style="width:100%"><h3 style="font-size:17px">${esc(x.title)}</h3><span class="sub">${esc(x.by)}</span><p class="clip" style="-webkit-line-clamp:2">${esc(x.note)}</p></button>${/^https:\/\//i.test(x.url)?`<a class="link" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open link</a>`:''}</article>`).join('')}</div>`}
function inspirationPage(){
 S.inspo.forEach(x=>{if(x.kind==='Woman I admire')x.kind='Women I admire'});
 const match=S.inspo.filter(x=>ui.ik==='All'||x.kind===ui.ik).reverse(),now=match.filter(x=>!x.archived),women=now.filter(x=>x.kind==='Women I admire'),list=now.filter(x=>x.kind!=='Women I admire');
 const old=match.filter(x=>x.archived).map((x,i)=>`<div style="padding:18px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere">${S.photos[x.id]?`<div style="max-width:140px">${frame(x,i,x.title)}</div>`:''}<button data-edit="inspo:${x.id}"><h3>${esc(x.title)}</h3><span class="sub">${esc(x.kind)}, archived ${fmt(x.archived,{month:'long',day:'numeric',year:'numeric'})}</span><p>${esc(x.note)}</p></button></div>`).join('');
 return masthead('My Inspiration','Your quotes also appear on Home.')+`<button class="big" data-add="inspo">Save something</button>`+chips('ik',['All',...INSPO])+
 (women.length?title('Women I admire')+pins(women):'')+(list.map((x,i)=>`<div style="padding:18px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere">${S.photos[x.id]?`<div style="max-width:240px">${frame(x,i,x.title)}</div>`:''}<button data-edit="inspo:${x.id}"><h3>${esc(x.title)}</h3><span class="sub">${esc(x.kind)}${x.by?', '+esc(x.by):''}</span><p>${esc(x.note)}</p></button>${/^https:\/\//i.test(x.url)?`<a class="link" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open link</a>`:''}</div>`).join('')||(women.length?'':none('Save a video, an interview or a woman you admire.')))+(old?title('Archive')+'<p class="sub">What inspired you before.</p>'+old:'')+'</section>';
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
 else if(act==='copybudget'){const last=S.budget.map(x=>x.month).filter(x=>x<a).sort().at(-1);S.budget.push(...S.budget.filter(x=>x.month===last).map(x=>({...x,id:uid(),month:a})));save()}
 render();
});
document.addEventListener('input',e=>{
 if(e.target.id==='q'){ui.q=e.target.value;$('#cards').innerHTML=noteCards()}
 if(e.target.dataset.vision){S.vision[e.target.dataset.vision]=e.target.value;save()}
});
