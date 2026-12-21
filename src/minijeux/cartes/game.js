const defs=[
 {id:'milo',name:'Milo tricoteur',emoji:'🧶🐱',family:'Addition',sym:'+',cost:2,inf:2,rarity:'Commune',ability:'Rassembleur',desc:'Si un autre Additionneur est ici, +1 influence.'},
 {id:'mina',name:'Mina poissonnière',emoji:'🐟🐱',family:'Addition',sym:'+',cost:2,inf:2,rarity:'Commune',ability:'Bonne pêche',desc:'À son arrivée, gagne 1 croquette si tu réussis 2 + 3.'},
 {id:'brindille',name:'Brindille forgeronne',emoji:'🔨🐱',family:'Addition',sym:'+',cost:3,inf:3,rarity:'Rare',ability:'Renfort',desc:'Donne +1 influence à un chat allié sur ce lieu.'},
 {id:'miaouline',name:'Professeure Miaouline',emoji:'📚🐱',family:'Multiplication',sym:'×',cost:3,inf:2,rarity:'Rare',ability:'Table magique',desc:'Si tu réponds à un calcul ×, +2 influence.'},
 {id:'pistache',name:'Pistache bondissant',emoji:'🐈',family:'Multiplication',sym:'×',cost:2,inf:2,rarity:'Commune',ability:'Élan',desc:'En arrivant, avance aussi un chat allié d’un chemin.'},
 {id:'etoile',name:'Étoile des Pelotes',emoji:'🌟🐱',family:'Multiplication',sym:'×',cost:4,inf:4,rarity:'Épique',ability:'Pelote brillante',desc:'Sur l’Arbre à Chat, +2 influence.'},
 {id:'ombre',name:'Ombre moustachue',emoji:'🌙🐱',family:'Soustraction',sym:'−',cost:3,inf:2,rarity:'Rare',ability:'Petit retrait',desc:'Retire 1 influence ennemie sur ce territoire.'},
 {id:'grisette',name:'Grisette rusée',emoji:'🐈‍⬛',family:'Soustraction',sym:'−',cost:2,inf:2,rarity:'Commune',ability:'Économie',desc:'Si tu réussis 9 − 4, récupère 1 croquette.'},
 {id:'comtesse',name:'Comtesse Griffe-Douce',emoji:'🎀🐱',family:'Soustraction',sym:'−',cost:4,inf:3,rarity:'Épique',ability:'Chat-pitre',desc:'Retire 2 influence ennemie après un calcul.'},
 {id:'partageur',name:'Partageur moustachu',emoji:'🍰🐱',family:'Division',sym:'÷',cost:2,inf:2,rarity:'Commune',ability:'Partage',desc:'Déplace 1 croquette vers un allié (ou gagne 1 si calcul exact).'},
 {id:'divina',name:'Divina la sage',emoji:'🧠🐱',family:'Division',sym:'÷',cost:3,inf:3,rarity:'Rare',ability:'Répartition',desc:'Déplace un chat allié vers un territoire voisin.'},
 {id:'capitaine',name:'Capitaine Barbe-Grise',emoji:'⚓🐱',family:'Division',sym:'÷',cost:4,inf:4,rarity:'Épique',ability:'Route maritime',desc:'Ignore un chemin bloqué et rejoint un lieu voisin.'},
 {id:'roi',name:'Roi des Souris',emoji:'👑🐭',family:'Puissance',sym:'²',cost:5,inf:5,rarity:'Légendaire',ability:'Couronne',desc:'Sur le Trésor Royal, +2 influence après 3².'},
 {id:'pince',name:'Capitaine Pince-d’Or',emoji:'🦀',family:'Puissance',sym:'³',cost:5,inf:5,rarity:'Légendaire',ability:'Pince dorée',desc:'Si tu réussis 2³, gagne 2 points de prestige.'}
];
const territoryDefs=[
 {id:'village',name:'Village des Chatons',emoji:'🏡',x:18,y:23,def:2,pts:2,food:1,desc:'Le cœur du royaume. Produit 1 croquette.' ,adj:['jardin','arbre'],owner:0},
 {id:'jardin',name:'Jardin des Croquettes',emoji:'🥕',x:49,y:34,def:5,pts:3,food:2,desc:'Une réserve de nourriture très convoitée.',adj:['village','arbre','port']},
 {id:'arbre',name:'Arbre à Chat',emoji:'🌳',x:49,y:68,def:6,pts:4,food:1,desc:'Les Multiplicateurs y tissent des bonus.',adj:['village','jardin','foret','epave']},
 {id:'port',name:'Port des Moustaches',emoji:'⚓',x:80,y:24,def:4,pts:3,food:1,desc:'Un passage important vers la mer.',adj:['jardin','tresor']},
 {id:'foret',name:'Forêt Interdite',emoji:'🌲',x:80,y:69,def:7,pts:5,food:1,desc:'Un lieu mystérieux où les Diviseurs excellent.',adj:['arbre','epave','tresor']},
 {id:'epave',name:'Épave du Grand Thon',emoji:'🚢',x:20,y:78,def:6,pts:4,food:0,desc:'Un repaire rempli de trésors.',adj:['arbre','foret']},
 {id:'tresor',name:'Trésor Royal',emoji:'🏰',x:82,y:48,def:8,pts:6,food:0,desc:'Le territoire le plus prestigieux du royaume.',adj:['port','foret']}
];
let territories=territoryDefs.map(t=>({...t,units:[],owner:t.owner??null}));
let players=[
 {name:'Famille des Chatons',emoji:'🐱',food:4,score:0,deck:[],hand:[],discard:[],actions:2},
 {name:'Famille des Souris',emoji:'🐭',food:4,score:0,deck:[],hand:[],discard:[],actions:2}
];
let current=0,turn=1,selectedCard=null,selectedTerritory='village',mode='idle',gameOver=false,mathTask=null,actionUsed=0;
const $=id=>document.getElementById(id);
function log(s){let p=document.createElement('p');p.textContent=s;$('log').prepend(p)}
function t(id){return territories.find(x=>x.id===id)}
function card(id){return defs.find(x=>x.id===id)}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function init(){
 players.forEach((p,i)=>{let base=i===0?['milo','mina','brindille','miaouline','pistache','etoile','grisette','ombre','partageur','divina','capitaine','comtesse']:['grisette','ombre','partageur','divina','capitaine','pince','roi','milo','mina','pistache','miaouline','brindille'];p.deck=shuffle([...base,...base]);for(let k=0;k<5;k++)drawCard(i)});
 t('village').units=[{owner:0,card:'milo'},{owner:1,card:'grisette'}];t('village').owner=null;
 render();log('La partie commence ! Les deux familles se retrouvent au Village des Chatons.');log('Famille des Chatons : joue en premier.');
}
function drawCard(i=current){let p=players[i];if(p.hand.length>=7)return false;if(!p.deck.length){p.deck=shuffle([...p.discard]);p.discard=[]}if(!p.deck.length)return false;p.hand.push(p.deck.pop());return true}
function territoryScore(tt){let a=tt.units.filter(u=>u.owner===0).reduce((s,u)=>s+card(u.card).inf,0),b=tt.units.filter(u=>u.owner===1).reduce((s,u)=>s+card(u.card).inf,0);return {a,b}}
function effectiveInfluence(tt,owner){let total=tt.units.filter(u=>u.owner===owner).reduce((s,u)=>s+card(u.card).inf+(u.bonus||0),0);let add=tt.units.filter(u=>u.owner===owner&&card(u.card).family==='Addition').length;if(add>=2)total+=1;let mult=tt.units.filter(u=>u.owner===owner&&card(u.card).family==='Multiplication').length;if(mult>=2)total+=1;if(tt.id==='arbre'&&tt.units.some(u=>u.owner===owner&&card(u.card).family==='Multiplication'))total+=1;return total}
function updateOwners(){territories.forEach(tt=>{let a=effectiveInfluence(tt,0),b=effectiveInfluence(tt,1);if(tt.owner===null){if(a>=tt.def&&a>b)tt.owner=0;else if(b>=tt.def&&b>a)tt.owner=1}else{let enemy=tt.owner===0?b:a,own=tt.owner===0?a:b;if(enemy>=tt.def&&enemy>own)tt.owner=1-tt.owner}})}
function renderMap(){
 let map=$('map');map.querySelectorAll('.territory').forEach(n=>n.remove());
 territories.forEach(tt=>{let b=document.createElement('button');b.className='territory '+(tt.owner===0?'owned1':tt.owner===1?'owned2':'')+(tt.id===selectedTerritory?' selected':'')+(isReachable(tt.id)?' reachable':'');b.style.left=tt.x+'%';b.style.top=tt.y+'%';let sc=territoryScore(tt);let icons=tt.units.map(u=>`<span class="unit" title="${players[u.owner].name} — ${card(u.card).name}">${u.owner===0?'🐱':'🐭'}</span>`).join('');b.innerHTML=`<span class="emoji">${tt.emoji}</span><span class="tname">${tt.name}</span><span class="meta">${tt.owner===null?'Neutre':tt.owner===0?'🐱 Chatons':'🐭 Souris'} · ${tt.pts} pts</span><div class="units">${icons}</div><span class="meta">Influence ${sc.a} / ${sc.b} · Déf. ${tt.def}</span>`;b.onclick=()=>selectTerritory(tt.id);map.appendChild(b)})
}
function isReachable(id){if(!selectedCard)return false;let dest=t(id);if(dest.owner===current)return true;return territories.some(src=>src.units.some(u=>u.owner===current)&&src.adj.includes(id))}
function render(){
 updateOwners();renderMap();
 players.forEach((p,i)=>{$('food'+i).textContent=p.food;$('score'+i).textContent=p.score;$('land'+i).textContent=territories.filter(x=>x.owner===i).length;$('pbox'+i).classList.toggle('active',i===current)});
 $('turnlabel').textContent=`Tour ${turn} · ${players[current].name}`;$('phase').textContent=gameOver?'Partie terminée':`Actions restantes : ${players[current].actions}`;
 $('endturn').disabled=gameOver;$('draw').disabled=gameOver||players[current].actions<1||players[current].hand.length>=7;
 renderHand();renderTerritory();checkWin();
}
function renderHand(){
 let p=players[current];$('handcount').textContent=p.hand.length+' / 7 cartes';$('hand').innerHTML='';
 p.hand.forEach((id,idx)=>{let c=card(id),b=document.createElement('button');b.className='card'+(selectedCard===idx?' chosen':'');b.innerHTML=`<span class="cost">🍗 ${c.cost}</span><div class="art">${c.emoji}</div><span class="cname">${c.name}</span><span class="family">${c.family} ${c.sym} · Influence ${c.inf}</span><span class="desc">${c.ability} — ${c.desc}</span>`;b.disabled=gameOver||players[current].actions<1;b.onclick=()=>{selectedCard=idx;mode='play';render()};$('hand').appendChild(b)});
 $('handhelp').textContent=selectedCard===null?'Choisis une carte pour la jouer sur un territoire accessible.':'Carte sélectionnée : '+card(p.hand[selectedCard]).name+'. Clique un territoire relié à un de tes chats.';
}
function selectTerritory(id){selectedTerritory=id;if(selectedCard!==null&&mode==='play'){playSelected(id);return}render()}
function renderTerritory(){
 let tt=t(selectedTerritory);if(!tt)return;let sc=territoryScore(tt);
 $('territoryDetails').innerHTML=`<b>${tt.emoji} ${tt.name}</b><br>${tt.desc}<br><br><b>Valeur :</b> ${tt.pts} points · <b>Défense :</b> ${tt.def}<br><b>Production :</b> ${tt.food} croquette(s) / tour<br><b>Influence :</b> 🐱 ${effectiveInfluence(tt,0)} · 🐭 ${effectiveInfluence(tt,1)}<br><b>Contrôle :</b> ${tt.owner===null?'Neutre':players[tt.owner].name}<br><b>Chats présents :</b> ${tt.units.length}`;
 let actions=$('territoryActions');actions.innerHTML='';
 let my=tt.units.filter(u=>u.owner===current);
 if(my.length){let b=document.createElement('button');b.className='btn small';b.textContent='Déplacer un chat';b.onclick=()=>startMove(tt.id);actions.appendChild(b)}
 if(selectedCard!==null){let b=document.createElement('button');b.className='btn small primary';b.textContent='Jouer la carte ici';b.onclick=()=>playSelected(tt.id);actions.appendChild(b)}
 let m=document.createElement('button');m.className='btn small';m.textContent='Voir les chemins';m.onclick=()=>{$('territoryDetails').innerHTML+=`<br><br><b>Territoires reliés :</b> ${tt.adj.map(id=>t(id).name).join(', ')}`};actions.appendChild(m);
}
function spendAction(){players[current].actions--}
function playSelected(destId){
 if(selectedCard===null||gameOver)return;let p=players[current],id=p.hand[selectedCard],c=card(id),dest=t(destId);
 if(p.actions<1){log('Plus d’action disponible ce tour.');return}
 if(p.food<c.cost){log('Pas assez de croquettes pour jouer '+c.name+'.');return}
 let can=dest.units.some(u=>u.owner===current)||territories.some(src=>src.units.some(u=>u.owner===current)&&src.adj.includes(destId));
 if(!can){log('Il faut avoir un chat sur un territoire voisin pour rejoindre ce lieu.');return}
 p.food-=c.cost;p.hand.splice(selectedCard,1);p.discard.push(id);dest.units.push({owner:current,card:id});spendAction();let msg=players[current].name+' joue '+c.name+' sur '+dest.name+'.';
 if(c.id==='mina'){if(promptMath(2,3,'+',1))p.food=Math.min(10,p.food+1)}
 if(c.id==='miaouline'){if(promptMath(4,3,'×',2)){dest.units[dest.units.length-1].bonus=2;msg+=' Miaouline réussit sa table : +2 influence temporaire.'}}
 if(c.id==='brindille'){let ally=dest.units.find(u=>u.owner===current&&u.card!==id);if(ally){ally.bonus=(ally.bonus||0)+1;msg+=' Brindille renforce un allié (+1).'}}
 if(c.id==='ombre'||c.id==='grisette'||c.id==='comtesse'){let enemy=dest.units.find(u=>u.owner!==current);if(enemy){enemy.bonus=(enemy.bonus||0)-(c.id==='comtesse'?2:1);msg+=' Une influence adverse est retirée.'}}
 if(c.id==='grisette'&&promptMath(9,4,'−',1))p.food=Math.min(10,p.food+1);
 if(c.id==='partageur'&&promptMath(24,4,'÷',1))p.food=Math.min(10,p.food+1);
 if(c.id==='etoile'&&dest.id==='arbre'){dest.units[dest.units.length-1].bonus=2;msg+=' Bonus de l’Arbre à Chat : +2.'}
 log(msg);selectedCard=null;mode='idle';render();resolveTerritory(dest);
}
function promptMath(a,b,op,bonus){let q=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:op==='÷'?a/b:Math.pow(a,b);let ans=prompt(`Défi mathématique : ${a} ${op} ${b} = ?\nRéponse correcte : bonus de ${bonus}.`);let ok=ans!==null&&Number(ans)===q;if(ok)log('Bonne réponse ! Bonus mathématique gagné.');else log('Pas de bonus cette fois. Tu pourras réessayer au prochain défi.');return ok}
function resolveTerritory(tt){updateOwners();if(tt.owner===current)log('Territoire contrôlé par '+players[current].name+' !');render()}
function startMove(fromId){
 if(players[current].actions<1)return;let from=t(fromId);let units=from.units.filter(u=>u.owner===current);if(!units.length)return;
 let choices=units.map((u,i)=>`${i+1}. ${card(u.card).name}`).join('\n');let n=Number(prompt('Quel chat déplacer ?\n'+choices));if(!n||!units[n-1])return;
 let unit=units[n-1];let destNames=from.adj.map((id,i)=>`${i+1}. ${t(id).name}`).join('\n');let d=Number(prompt('Où déplacer '+card(unit.card).name+' ?\n'+destNames));if(!d||!from.adj[d-1])return;
 let dest=t(from.adj[d-1]);from.units.splice(from.units.indexOf(unit),1);dest.units.push(unit);spendAction();log(card(unit.card).name+' se déplace de '+from.name+' vers '+dest.name+'.');updateOwners();render();resolveTerritory(dest)
}
$('draw').onclick=()=>{if(players[current].actions<1||players[current].hand.length>=7)return;if(drawCard()){spendAction();log(players[current].name+' pioche une carte.');render()}};
$('clearselect').onclick=()=>{selectedCard=null;mode='idle';render()};
$('rest').onclick=()=>{let p=players[current];if(p.actions<1)return;p.food=Math.min(10,p.food+2);spendAction();log(players[current].name+' prend une pause croquettes : +2 🍗.');render()};
$('mathbonus').onclick=()=>{let p=players[current];if(p.actions<1)return;let a=2+Math.floor(Math.random()*9),b=2+Math.floor(Math.random()*9),op=['+','−','×'][Math.floor(Math.random()*3)];let ans=op==='+'?a+b:op==='−'?Math.max(a,b)-Math.min(a,b):a*b;let x=prompt(`Défi du royaume : ${a} ${op} ${b} = ?`);spendAction();if(x!==null&&Number(x)===ans){p.food=Math.min(10,p.food+2);log('Calcul réussi ! Tu gagnes 2 croquettes.')}else log('Pas de croquettes bonus. Continue à t’entraîner !');render()};
function endTurn(){
 if(gameOver)return;let p=players[current];p.actions=0;
 if(current===1){ // fin de manche : attribution des points
   territories.forEach(tt=>{if(tt.owner!==null)players[tt.owner].score+=tt.pts});
   log('Fin de manche : les territoires rapportent leurs points de prestige.');
   turn++;
 }
 current=1-current;let np=players[current];np.actions=2;let income=2+territories.filter(tt=>tt.owner===current).reduce((s,tt)=>s+tt.food,0);np.food=Math.min(10,np.food+income);
 if(np.hand.length<5)drawCard(current);
 selectedCard=null;mode='idle';log(np.name+' commence son tour : +'+income+' croquettes.');render();
}
$('endturn').onclick=endTurn;
function checkWin(){
 let winner=players.findIndex(p=>p.score>=15);let tie=false;if(winner<0&&turn>8){tie=players[0].score===players[1].score;winner=tie?-1:(players[0].score>players[1].score?0:1)}
 if((winner!==-1||tie)&&!gameOver){gameOver=true;let title=tie?'Égalité !':'Victoire de '+players[winner].name+' !';showModal(title,tie?'Les deux familles terminent à égalité.':'La famille gagnante devient la plus grande conquérante du royaume.',true)}
}
function showModal(title,body,restart){$('modalroot').innerHTML=`<div class="modalback"><div class="modal"><h2>${title}</h2><p>${body}</p><p><b>Score :</b> 🐱 ${players[0].score} — 🐭 ${players[1].score}</p><div class="choices"><button class="btn primary" onclick="location.reload()">Nouvelle partie</button><button class="btn" onclick="document.querySelector('.modalback').remove()">Voir le plateau</button></div></div></div>`}
// Lancé depuis une boutique (index.html#Nom du commerçant) : le commerçant prend la place de la Famille des Souris.
const opponent=decodeURIComponent(location.hash.slice(1));
if(opponent){players[1].name=opponent;document.querySelector('#pbox1 .playername').textContent='🐭 '+opponent}
init();
