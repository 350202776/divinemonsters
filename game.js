const TYPES=['fire','water','grass','electric','rock','ground','flying','dragon','fairy','normal'];
const TYPE_COLORS={fire:'#ed5d66',water:'#4d94dc',grass:'#55ad61',electric:'#eccb48',rock:'#9a8150',ground:'#be9561',flying:'#79aee0',dragon:'#6a58b8',fairy:'#df83be',normal:'#aaa391'};
const $=s=>document.querySelector(s); const $$=s=>[...document.querySelectorAll(s)];
const seedNames=['Ember','Aqua','Moss','Volt','Pebble','Dust','Gale','Drake','Glimmer','Flora','Frost','Lumen','Rune','Nova','Bramble','Blaze','Tide','Storm','Terra','Moon','Solar','Shadow','Dusk','Dawn','Crystal','Wisp','Fang','Scale','Claw','Wing','Iron','Mystic','Cinder','Comet','Petal','Vapor','Dune','Ridge','Bloom','Echo'];
const areaDefs=[
 {name:'Sunnyvale',color:'#87c96c',ground:'#79b95f',types:['normal','grass','fire'],level:[2,5]},
 {name:'Brook Coast',color:'#73b7dc',ground:'#61a4ce',types:['water','grass','electric'],level:[5,8]},
 {name:'Thunder Plains',color:'#b6b774',ground:'#caaa59',types:['electric','flying','ground'],level:[8,12]},
 {name:'Ember Caves',color:'#bd7955',ground:'#4f4040',types:['fire','rock','ground'],level:[12,16]},
 {name:'Sky Peaks',color:'#98bfd0',ground:'#8fa4b5',types:['flying','dragon','fairy'],level:[16,22]},
 {name:'Verdant Wilds',color:'#69a95d',ground:'#4f8d52',types:['grass','fairy','normal'],level:[20,26]},
 {name:'Dragon Sanctuary',color:'#7279a8',ground:'#5b5a83',types:['dragon','fire','electric'],level:[26,32]}
];
let state={player:null,team:[],money:600,balls:{pocket:12,great:3,ultra:1},stones:{},badges:0,area:0,x:240,y:250,seen:new Set(),caught:new Set(),wins:0};
try{const s=JSON.parse(localStorage.getItem('divineSave'));if(s&&s.team&&s.team.length){Object.assign(state,s);state.seen=new Set(s.seen||[]);state.caught=new Set(s.caught||[]);} }catch(e){}

function makeMonster(id,name,type1,type2,level=1,legendary=false){
 const hp=22+level*5+(legendary?25:0),atk=6+level*2+(legendary?5:0),def=5+level*1.6;
 const moves=[`${type1} Strike`, type2?`${type2} Burst`:'Quick Attack','Tackle','Guard'];
 return {id,name,type1:type1||'normal',type2:type2||null,level,hp,maxHp:hp,atk:Math.round(atk),def:Math.round(def),exp:0,nextExp:level*12,moves,legendary,stage:1};
}
const starters={fire:makeMonster('firedragon','Pyrodrake','fire','dragon',5),grass:makeMonster('grasslizard','Leafvern','grass','',5),water:makeMonster('waterturtle','Aquamoss','water','',5)};
const startersData=[{key:'fire',name:'Pyrodrake',types:['Fire','Dragon']},{key:'grass',name:'Leafvern',types:['Grass']},{key:'water',name:'Aquamoss',types:['Water']}];

function generateRoster(){
 const ro=[];
 const special=[
 ['SOLARIA','fire','dragon',true],['NYMPHARE','fairy','grass',true],['VOLTARUS','electric','dragon',true],['AQUAFIN','water','fairy',true],['TERRAVOR','ground','rock',true],['SKYWARD','flying','fairy',true]
 ];
 special.forEach((v,i)=>ro.push(makeMonster(`legend${i}`,v[0],v[1],v[2],26+i,true)));
 let n=6;
 for(let i=0;i<184;i++,n++){
  let a=TYPES[(i*3+n)%TYPES.length], b=null;
  if(i%3===0)b=TYPES[(i*7+2)%TYPES.length]; if(b===a)b=null;
  const name=seedNames[i%seedNames.length]+(i>=seedNames.length?' '+Roman(i%12+1):'');
  ro.push(makeMonster(`wild${i}`,name,a,b,1+(i%30)));
 }
 return ro;
}
const roster=generateRoster();
function Roman(n){return ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n-1]||''}

function drawMonster(canvas,mon,flip=false){
 if(!canvas)return; const c=canvas.getContext('2d'); c.clearRect(0,0,canvas.width,canvas.height); c.imageSmoothingEnabled=false;
 const colors={fire:'#e85d50',water:'#4a98dc',grass:'#58ad5f',electric:'#efd34d',rock:'#947e58',ground:'#ba8b59',flying:'#72a9d3',dragon:'#6654ad',fairy:'#d97fac',normal:'#aaa58f'};
 const col=colors[mon.type1]||colors.normal, dark=colors[mon.type2]||'#31466b';
 c.save(); if(flip)c.translate(canvas.width,0),c.scale(-1,1); c.fillStyle='#0004'; c.beginPath(); c.ellipse(80,140,58,12,0,0,Math.PI*2); c.fill();
 c.fillStyle=dark;c.fillRect(42,70,76,62);c.fillStyle=col;c.fillRect(52,78,56,54);c.fillStyle=dark;c.fillRect(60,62,40,22);c.fillRect(38,82,16,40);c.fillRect(106,82,16,40);
 c.fillStyle='#fff';c.fillRect(60,84,10,10);c.fillRect(90,84,10,10);c.fillStyle='#17233b';c.fillRect(64,88,5,5);c.fillRect(94,88,5,5);
 c.fillStyle=mon.legendary?'#ffd86b':dark;c.fillRect(68,55,24,10);c.fillRect(45,50,12,18);c.fillRect(103,50,12,18);
 c.fillStyle='#17233b';c.fillRect(58,125,10,16);c.fillRect(92,125,10,16);c.restore();
}

function renderStarters(){
 $('#starterChoices').innerHTML=startersData.map(s=>`<div class="starter-card"><canvas id="start_${s.key}" width="160" height="160"></canvas><h3>${s.name}</h3><div>${s.types.map(t=>`<span class="type" style="background:${TYPE_COLORS[t.toLower]} ">${t}</span>`).join(' ')}</div><br><button data-starter="${s.key}">Choose ${s.name}</button></div>`).join('');
 startersData.forEach(s=>drawMonster($('#start_'+s.key),{...makeMonster('',s.name,s.key==='fire'?'fire':s.key==='grass'?'grass':'water',s.key==='fire'?'dragon':null,5),legendary:false}));
 $$('[data-starter]').forEach(b=>b.onclick=()=>chooseStarter(b.dataset.starter));
}
function chooseStarter(k){const m=JSON.parse(JSON.stringify(starters[k])); m.id=k+m.level;m.hp=m.maxHp;state.team=[m];state.player=m;state.seen.add(m.id);state.caught.add(m.id);switchScreen('worldScreen');save();}

function switchScreen(id){$$('.screen').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active');}
function save(){localStorage.setItem('divineSave',JSON.stringify({...state,seen:[...state.seen],caught:[...state.caught]}));}

const canvas=$('#world'),ctx=canvas.getContext('2d');
function resizeWorld(){const r=canvas.getBoundingClientRect();canvas.width=480;canvas.height=320;}
function renderWorld(){const a=areaDefs[state.area];ctx.imageSmoothingEnabled=false;ctx.fillStyle=a.color;ctx.fillRect(0,0,480,320);ctx.fillStyle=a.ground;
 for(let y=0;y<320;y+=32)for(let x=0;x<480;x+=32){if((x/32+y/32)%3!==0)ctx.fillRect(x,y,32,32)}
 ctx.fillStyle='#c6a85a';ctx.fillRect(0,304,480,16);ctx.fillRect(232,0,16,320);
 ctx.fillStyle='#31534a';ctx.fillRect(0,0,480,18);ctx.fillRect(0,302,480,18);
 ctx.fillStyle='#31534a';ctx.fillRect(0,0,18,320);ctx.fillRect(462,0,18,320);
 ctx.fillStyle='#ffe7a3';ctx.fillRect(236,4,8,16);ctx.fillRect(236,300,8,16);
 ctx.fillStyle='#31466b';ctx.fillRect(state.x-10,state.y-14,20,26);ctx.fillStyle='#ffd5b6';ctx.fillRect(state.x-7,state.y-11,14,10);ctx.fillStyle='#ec5d66';ctx.fillRect(state.x-10,state.y-16,20,5);
 $('#areaName').textContent=' | '+a.name+'  💰 '+state.money;
}
function move(dx,dy){state.x=Math.max(20,Math.min(460,state.x+dx));state.y=Math.max(24,Math.min(298,state.y+dy));renderWorld();
 if(state.y<25&&state.area>0){state.area--;state.y=290;renderWorld();return}if(state.y>295&&state.area<areaDefs.length-1){state.area++;state.y=25;renderWorld();return}
 if(Math.random()<.035)startWildBattle();}

function startWildBattle(){const a=areaDefs[state.area];let pool=roster.filter(m=>a.types.includes(m.type1)||a.types.includes(m.type2));if(!pool.length)pool=roster;let base=pool[Math.floor(Math.random()*pool.length)];let mon=JSON.parse(JSON.stringify(base));mon.level=rand(a.level[0],a.level[1]);mon.maxHp=22+mon.level*5+(mon.legendary?25:0);mon.hp=mon.maxHp;mon.atk=6+mon.level*2+(mon.legendary?5:0);mon.def=5+mon.level*1.6;state.seen.add(mon.id);startBattle(mon,false);}
const trainers=[['Ranger Oak',['ground','normal'],['Scout','Wisp']],['Ace Mira',['fire','dragon'],['Cinder','Drake']],['Captain Cove',['water','grass'],['Tide','Flora']],['Volt Master',['electric','flying'],['Storm','Gale']],['Dragon Sage',['dragon','fairy'],['Rune','Nova']]];
function actionAt(){const a=areaDefs[state.area];const chance=.45; if(Math.random()<chance){const t=trainers[state.area%trainers.length];const mons=t[1].map((tp,i)=>makeMonster('t'+i,t[2][i]||tp,t[0]||tp,null,rand(a.level[0],a.level[1])));startBattle(mons[0],true,t)}else{openMenu();}}

function startBattle(enemy,trainer=false,trainerData=null){if(!state.team.length)return;state.battle={enemy,trainer,trainerData,turn:'player'};switchScreen('battleScreen');$('#enemyName').textContent=`${enemy.name} Lv.${enemy.level}`;$('#battleLog').textContent=`A wild ${enemy.name} appeared!`;updateBattle();drawMonster($('#enemyArt'),enemy,false);drawMonster($('#playerArt'),state.team[0],true);renderBattleActions();}
function updateBattle(){let p=state.team[0],e=state.battle.enemy;$('#playerName').textContent=`${p.name} Lv.${p.level}`;$('#enemyName').textContent=`${e.name} Lv.${e.level}`;$('#playerHp').style.width=Math.max(0,p.hp/p.maxHp*100)+'%';$('#enemyHp').style.width=Math.max(0,e.hp/e.maxHp*100)+'%';}
function renderBattleActions(){let p=state.team[0];$('#battleActions').innerHTML=p.moves.map((m,i)=>`<button data-move="${i}">${m}</button>`).join('')+(state.battle.trainer?'':'<button id="catchBtn">Throw Ball</button><button id="runBtn">Run</button>');$$('[data-move]').forEach(b=>b.onclick=()=>playerMove(+b.dataset.move));const c=$('#catchBtn');if(c)c.onclick=catchMonster;const r=$('#runBtn');if(r)r.onclick=()=>{switchScreen('worldScreen');};}
function effectiveness(attacker,defender){const chart={fire:{grass:2,water:.5,rock:.5,fire:.5,dragon:.5,ground:1,flying:1,electric:1,fairy:1,normal:1},water:{fire:2,ground:2,rock:2,grass:.5,water:.5,dragon:.5},grass:{water:2,ground:2,rock:2,fire:.5,grass:.5,dragon:.5,flying:.5,bug:.5},electric:{water:2,flying:2,ground:0,grass:.5,electric:.5,dragon:.5,rock:1},rock:{fire:2,flying:2,ice:2,ground:.5,rock:.5},ground:{fire:2,electric:2,rock:2,grass:.5,bug:.5,flying:0},flying:{grass:2,electric:.5,rock:.5,ground:0,fighting:2},dragon:{dragon:2,fire:1,water:1,grass:1,electric:1,fairy:0},fairy:{dragon:0,fire:.5,water:1,grass:1,electric:1,flying:1,rock:1,ground:1,fairy:.5,normal:1},normal:{rock:.5,ghost:0}};
 let mult=chart[attacker]?.[defender.type1]??1;if(defender.type2)mult*=chart[attacker]?.[defender.type2]??1;return mult;
}
function playerMove(i){if(state.battle.turn!=='player')return;const p=state.team[0],e=state.battle.enemy;state.battle.turn='enemy';let type=i===1&&p.type2?p.type2:p.type1,damage=Math.max(1,Math.round(p.atk*(i===3?.35:1)*effectiveness(type,e)*(rand(8,12)/10)-e.def*.25));
 if(i===3){$('#battleLog').textContent=`${p.name} guards.`;p.hp=Math.min(p.maxHp,p.hp+6);}else{e.hp=Math.max(0,e.hp-damage);$('#battleLog').textContent=`${p.name} used ${p.moves[i]}! ${e.name} lost ${damage} HP.`;}
 updateBattle();if(e.hp<=0){setTimeout(winBattle,650);return}setTimeout(enemyMove,750);}
function enemyMove(){const b=state.battle;if(!b||b.enemy.hp<=0)return;const p=state.team[0],e=b.enemy,type=e.type1;let mult=effectiveness(type,p),damage=Math.max(1,Math.round(e.atk*mult*(rand(8,12)/10)-p.def*.25));p.hp=Math.max(0,p.hp-damage);$('#battleLog').textContent+=`<br>${e.name} attacked for ${damage} damage!`;updateBattle();if(p.hp<=0){setTimeout(()=>{alert(`${p.name} fainted and was rescued!`);p.hp=p.maxHp;switchScreen('worldScreen');},600)}else b.turn='player';renderBattleActions();}
function winBattle(){const b=state.battle,p=state.team[0],e=b.enemy;const reward=b.trainer?rand(80,180):rand(20,55);state.money+=reward;p.exp+=e.level*5;let text=b.trainer?`Trainer defeated! You won $${reward}.`:`${e.name} fainted! Won $${reward}.`;
 if(p.exp>=p.nextExp){p.exp-=p.nextExp;p.level++;p.nextExp=p.level*12;p.maxHp+=8;p.hp=p.maxHp;p.atk+=2;p.def+=1;text+=` ${p.name} reached level ${p.level}!`;evolveStarter(p)}
 $('#battleLog').innerHTML=text;state.wins++;save();setTimeout(()=>switchScreen('worldScreen'),900);}
function evolveStarter(p){if(p.id.startsWith('fire')){if(p.level>=16&&p.stage===1){p.name='Dracopyre';p.stage=2;p.type2='dragon'}if(p.level>=32&&p.stage===2)p.name='Solarwyrm';}
 if(p.id.startsWith('grass')){if(p.level>=14&&p.stage===1){p.name='Lushizard';p.stage=2;p.type2='dragon'}if(p.level>=30&&p.stage===2)p.name='Verdantclaw';}
 if(p.id.startsWith('water')){if(p.level>=14&&p.stage===1){p.name='Shellara';p.stage=2;p.type2='rock'}if(p.level>=30&&p.stage===2)p.name='Leviatortle';}
}
function catchMonster(){const b=state.battle,e=b.enemy;if(!state.balls.pocket&&!state.balls.great&&!state.balls.ultra){$('#battleLog').textContent='You have no Poké Balls.';return}let kind=state.balls.pocket?'pocket':'great',priceKind=kind;if(state.balls.great&&kind==='pocket'&&e.legendary)kind='great';if(!state.balls[kind])kind='pocket';state.balls[kind]--;let chance=e.legendary?.08:.45;if(kind==='great')chance+=.18;if(kind==='ultra')chance+=.35;chance*=1-e.hp/e.maxHp*.35;
 if(Math.random()<chance){state.team.push(JSON.parse(JSON.stringify(e)));e.hp=e.maxHp;state.caught.add(e.id);$('#battleLog').textContent=`Gotcha! ${e.name} joined your team!`;save();setTimeout(()=>switchScreen('worldScreen'),900)}else{$('#battleLog').textContent=`${e.name} broke free!`;renderBattleActions();setTimeout(enemyMove,650)} }

function openMenu(){const modal=$('#modal');modal.classList.remove('hidden');$('#modalTitle').textContent='Trainer Menu';$('#modalBody').innerHTML=`<div class="menu-grid"><button data-panel="team">Team</button><button data-panel="shop">Shop</button><button data-panel="stones">Mega Stones</button><button data-panel="save">Save</button></div>`;$$('[data-panel]').forEach(b=>b.onclick=()=>openPanel(b.dataset.panel));}
function openPanel(panel){if(panel==='team'){$('#modalTitle').textContent='Your Team';$('#modalBody').innerHTML=`<div class="team-grid">${state.team.map(m=>`<div class="mon-card"><canvas id="team_${m.id}" width="100" height="100"></canvas><b>${m.name}</b><br>Lv.${m.level}<br><small>${m.hp}/${m.maxHp} HP</small></div>`).join('')}</div>`;state.team.forEach(m=>{let c=$('#team_'+m.id);if(c)drawMonster(c,m)});}
 if(panel==='shop'){$('#modalTitle').textContent='Shop';const items=[['pocket','Pocket Ball','50'],['great','Great Ball','150'],['ultra','Ultra Ball','500'],['heal','Potion','80']];$('#modalBody').innerHTML=`<p>Money: <b>$${state.money}</b></p><div class="shop-grid">${items.map(i=>`<button data-buy="${i[0]}" data-cost="${i[2]}">${i[1]}<br>$${i[2]}</button>`).join('')}</div>`;$$('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy,+b.dataset.cost));}
 if(panel==='stones'){$('#modalTitle').textContent='Mega Stones';$('#modalBody').innerHTML=`<div class="shop-grid"><button data-stone="Fire" data-cost="900">Dragon Stone<br>$900</button><button data-stone="Grass" data-cost="900">Verdant Stone<br>$900</button><button data-stone="Water" data-cost="900">Tidal Stone<br>$900</button></div>`;$$('[data-stone]').forEach(b=>b.onclick=()=>{let cost=+b.dataset.cost;if(state.money>=cost){state.money-=cost;state.stones[b.dataset.stone]=true;save();openPanel('stones')}else alert('Not enough money')});}
 if(panel==='save'){save();$('#modalBody').innerHTML='<p>Progress saved on this device!</p>';}
}
function buy(k,cost){if(state.money<cost)return alert('Not enough money');state.money-=cost;if(k==='heal'){let p=state.team[0];p.hp=p.maxHp}else state.balls[k]=(state.balls[k]||0)+1;save();openPanel('shop')}
$('#closeModal').onclick=()=>$('#modal').classList.add('hidden');$('#menuBtn').onclick=openMenu;

function rand(a,b){return Math.floor(Math.random()*(b-a+1))+a}
window.addEventListener('keydown',e=>{const k=e.key;if($('#worldScreen').classList.contains('active')){if(k==='ArrowUp'||k.toLowerCase()==='w')move(0,-16);if(k==='ArrowDown'||k.toLowerCase()==='s')move(0,16);if(k==='ArrowLeft'||k.toLowerCase()==='a')move(-16,0);if(k==='ArrowRight'||k.toLowerCase()==='d')move(16,0);if(k===' '||k==='Enter')actionAt();}});
$$('[data-dir]').forEach(b=>{const start=()=>{const d=b.dataset.dir;move(d==='up'?0:d==='down'?0:d==='left'?-16:16,d==='up'?-16:d==='down'?16:0)};b.onclick=start});$('#actionBtn').onclick=actionAt;

renderStarters();resizeWorld();if(state.team.length){switchScreen('worldScreen');renderWorld();}else switchScreen('starterScreen');
