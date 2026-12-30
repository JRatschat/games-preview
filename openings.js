/* Six openings. At rest they are set exactly alike; each one breaks in its own way when touched. */
const RM=matchMedia('(prefers-reduced-motion:reduce)');
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const word=w=>`<span class="w">${[...w].map(c=>`<i>${c}</i>`).join('')}</span>`;
/* Under the sentence: what the other player says, in quotes, then what you can do, and at most one button. Over means the way into the real game lights up. */
const say=(box,text,label,fn,tip)=>{const f=$('.foot',box),end=/again|another/i.test(label||''),q=$('p',f);q.textContent=text;if(tip){const d=document.createElement('span');d.className='do';d.textContent=tip;q.append(d)}box.classList.toggle('done',end);let b=$('button',f);
  if(!label){b&&b.remove();return}if(!b){b=document.createElement('button');b.className='b';f.append(b)}b.textContent=label;b.onclick=fn};
const SAY=()=>{const d=document.createElement('div');d.style.cssText='position:absolute;height:var(--say)';document.body.append(d);const h=d.getBoundingClientRect().height;d.remove();return h};
/* biggest size, up to max, at which the text fits its box */
const fill=(p,a,max)=>{const W=a.clientWidth,H=a.clientHeight,t=p.style.transition,was=p.style.fontSize;p.style.transition='none';let lo=3,hi=max;const ok=m=>{p.style.fontSize=m+'px';return p.scrollHeight<=H+m*.1&&p.scrollWidth<=W+1};if(ok(hi))lo=hi;else for(let i=0;i<13;i++){const m=(lo+hi)/2;ok(m)?lo=m:hi=m}
  p.style.fontSize=was;void p.offsetWidth;p.style.transition=t;p.style.fontSize=lo+'px'};
const keys=(a,label,map)=>{a.tabIndex=0;a.setAttribute('role','group');a.setAttribute('aria-label',label);a.onkeydown=e=>{if(e.target==a&&map[e.key]){e.preventDefault();map[e.key]()}}};
const jolt=box=>{if(RM.matches)return;box.classList.remove('jolt');void box.offsetWidth;box.classList.add('jolt')};

/* the other player takes over: the whole opening goes dark until it is your turn again */
const theirs=(box,on=true)=>box.classList.toggle('theirs',on);

const PLAY={
/* You think. It thinks back. Nobody can read it any more. */
slamlin(box){const a=$('.act',box),N=[1,1,2,4,8,14,24,40];let k,t,over,p,timer;
  const clause=n=>{let s='';for(let i=0;i<n;i++)s+=(t++%2?' that you know':' that I know');return s};
  const add=n=>{const o=p.textContent.slice(0,-1);p.textContent=o;const s=document.createElement('span');s.className='new';s.textContent=clause(n)+'.';p.append(s);fit()};
  const fit=()=>fill(p,a,over?Math.min(a.clientWidth/3,a.clientHeight*.4):SAY());
  const start=()=>{clearTimeout(timer);k=t=0;over=false;p.textContent='I know that you know.';fit();say(box,'Tap to think about it a little longer.','Just play a card',play)};
  const play=()=>{clearTimeout(timer);over=true;p.textContent='I knew that.';fit();say(box,k?'All that thinking, and you played the card you wanted to play in the first place.':'No thinking at all. That’s exactly what I expected.','Think again',start)};
  const SAYS=['','I’ve thought of that too.','Then you’ll play the other one.','Unless that’s what you want me to think.','You know all my cards, by the way. It doesn’t help.','This is why it takes 60 to 90 minutes.','One of us has to play a card.','I can’t read it either. Please play a card.'];
  const more=()=>{if(over)return start();if(k>=N.length-1){jolt(box);return}clearTimeout(timer);k++;add(N[k]);const j=k;say(box,'…','Just play a card',play);timer=setTimeout(()=>{add(N[j]);say(box,SAYS[j],'Just play a card',play)},RM.matches?0:520)};
  a.innerHTML='<p class="txt"></p>';p=a.firstChild;a.onclick=more;keys(a,'I know that you know. Press Enter to think about it longer.',{Enter:more,' ':more});start();return fit}
};

/* The test for each opening: the words themselves have to make the move. */
const D=ms=>RM.matches?1:ms,SPRING='cubic-bezier(.3,1.5,.4,1)';
/* a piece of text falls out of the bottom of the screen */
const drop=(e,vx=0,wait=0)=>{const b=e.getBoundingClientRect(),y=innerHeight-b.top+b.height,r=(Math.random()-.5)*260;e.style.pointerEvents='none';
  return e.animate([{transform:'none',opacity:1,easing:'cubic-bezier(.2,.6,.6,1)'},{transform:`translate(${vx*.35}px,${-b.height*.35}px) rotate(${r*.25}deg)`,opacity:1,offset:.28,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${vx}px,${y}px) rotate(${r}deg)`,opacity:1,offset:.99},{transform:`translate(${vx}px,${y}px)`,opacity:0}],{duration:D(850),delay:RM.matches?0:wait,fill:'both'})};
const alive=(a,f,ms)=>setTimeout(()=>{if(a.isConnected)f()},ms);

Object.assign(PLAY,{
/* You are the Fool and nothing can stop you. The sentence does end somewhere, though.
   After that come the other moments of the game, each one a trick you finish yourself. */
jugglin(box){const a=$('.act',box);let fool,dot,gone,over,hunt,x=0,y=0,left,grab=null;
  const start=()=>{over=false;clearTimeout(hunt);hunt=0;gone=new Set;x=y=0;left=false;grab=null;a.innerHTML=`<p class="txt"><span class="l">${word('Nothing')}</span><span class="l">${word('beats')}</span><span class="l">${word('the')} <span class="w fool">Fool</span><i class="stop">.</i></span></p>`;fool=$('.fool',a);dot=$('.stop',a);say(box,'You’re the Fool. Drag yourself over the other words.')};
  const put=()=>fool.style.transform=`translate(${x}px,${y}px) rotate(${grab?-3:0}deg)`;
  const hitbox=e=>{const r=e.getBoundingClientRect();return{l:r.left+r.width*.08,r:r.right-r.width*.08,t:r.top+r.height*.3,b:r.bottom-r.height*.16}};
  const ink=()=>{const r=dot.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top+r.height*.62,b:r.bottom-r.height*.1}};
  const meet=(p,q)=>p.l<q.r&&p.r>q.l&&p.t<q.b&&p.b>q.t;
  const rest=()=>$$('.txt i',a).filter(e=>e!=dot&&!gone.has(e));
  const bowl=vx=>{const f=hitbox(fool);let n=0;const hit=rest().filter(e=>meet(f,hitbox(e)));/* without motion the Fool only lands, so the whole word goes */(RM.matches?rest().filter(e=>hit.some(h=>h.parentNode==e.parentNode)):hit).forEach(e=>{{gone.add(e);drop(e,Math.max(-260,Math.min(260,vx*9))+(Math.random()-.5)*160);n++}});
    if(n){const r=rest().length;say(box,r?r<5?'Nothing beats you. Keep going.':'Nothing beats the Fool.':'Nothing beats you.')}
    const m=meet(f,ink());if(!m&&(Math.abs(x)+Math.abs(y)>30))left=true;if(m&&left)lose();else if(!rest().length&&!hunt)hunt=alive(a,strike,1500)};
  const strike=()=>{if(over||!a.isConnected)return;grab=null;const f=fool.getBoundingClientRect(),d=dot.getBoundingClientRect(),dx=f.left+f.width/2-d.left-d.width/2,dy=f.top+f.height*.6-d.top-d.height*.72;if(RM.matches)return lose();
    say(box,'“Ahem.”');
    dot.animate([{transform:'none'},{transform:'translateY(-.45em)',offset:.13},{transform:'none',offset:.25},{transform:'translateY(-.45em)',offset:.38},{transform:'none',offset:.5},{transform:'none',offset:.68},{transform:`translate(${dx*.5}px,${dy*.5-90}px)`,offset:.86},{transform:`translate(${dx}px,${dy}px)`}],{duration:1700}).onfinish=()=>lose(f)};
  const lose=hit=>{if(over)return;over=true;grab=null;clearTimeout(hunt);const A=a.getBoundingClientRect(),q0=dot.getBoundingClientRect(),r=hit&&hit.width?{left:hit.left+hit.width/2-q0.width/2,top:hit.top+hit.height*.6-q0.height*.72,width:q0.width,height:q0.height}:q0,fs=SAY(),s=fs*.2,X=r.left+r.width*.45-A.left,Y=r.top+r.height*.76-A.top,g=document.createElement('div');
    g.className='big';g.style.cssText=`left:${X-s/2}px;top:${Y-s/2}px;width:${s}px;height:${s}px`;a.append(g);dot.style.visibility='hidden';
    const F=fool.getBoundingClientRect(),dir=F.left+F.width/2<r.left?-1:1;g.animate([{transform:'none'},{transform:'scale(1.9)',offset:.3},{transform:'none'}],{duration:D(260)});jolt(box);
    fool.style.transition='none';fool.animate([{transform:`translate(${x}px,${y}px)`,easing:'cubic-bezier(.2,.7,.5,1)'},{transform:`translate(${x+dir*120}px,${y-F.height*1.1}px) rotate(${dir*50}deg)`,offset:.35,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:`translate(${x+dir*260}px,${innerHeight}px) rotate(${dir*220}deg)`}],{duration:D(950),fill:'both'});
    rest().forEach((e,i)=>{gone.add(e);drop(e,(Math.random()-.5)*200,120+i*30)});say(box,'');
    alive(a,()=>{const p=$('.txt',a);p.innerHTML=`<span class="new">Who’s the Fool <span class="w">now<i class="q"><b>?</b><u>?</u></i></span></span>`;const u=$('u',p);u.style.visibility='hidden';const q=$('.q',p).getBoundingClientRect(),z=SAY(),tx=q.left+q.width*.45-A.left-X,ty=q.top+z*.92*.8-A.top-Y;
      g.animate([{transform:'none'},{transform:`translate(${tx*.5}px,${Math.min(0,ty)-z*.5}px) rotate(180deg)`,offset:.5},{transform:`translate(${tx}px,${ty}px) rotate(360deg)`}],{duration:D(700),fill:'both',easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>{u.style.visibility='';g.remove()};
      at=-1;say(box,'The Fool is the highest trump. Only the lowest one beats it.','Another moment',next)},D(900))};
  /* The moments of the Point game, played out one by one. You are the Declarer, so every payment is between you and them:
     their two cards, your card, what it is called, the chips and which of the cards pay for it. */
  const M=[{h:'A Queen to capture.',o:['Q♥','7♥'],y:'K♥',tip:'Your King beats the Queen. Tap it.',n:'Queen’s Ransom',c:1,pay:[0],e:'You captured the Queen. Its owner pays the ransom, 1 chip.'},
    {h:'They lead a King.',o:['K♠','8♠'],y:'2♥',tip:'You’re out of spades, but you have a trump. Tap it.',n:'Fallen King',c:1,pay:[0],e:'A 2 beats the King. Its owner pays you 1 chip.'},
    {h:'A King and a Queen.',o:['K♥','Q♥'],y:'3♠',tip:'One small trump is enough. Tap it.',n:'Two at once',c:2,pay:[0,1],e:'You captured both. They pay you 1 chip each.'},
    {h:'Almost unbeatable.',o:['A♠','4♦'],y:'★',tip:'The black Ace is the Mond. Only a Fool beats it. Tap yours.',n:'Honour Capture',c:2,pay:[0],e:'Your Fool catches the Mond. Its owner pays you 2 chips.'},
    {h:'The last trick.',o:['9♣','J♣'],y:'A♥',tip:'You saved the Pagat, your lowest trump. Tap it.',n:'Pagat Ultimo',c:2,pay:[0,1],e:'Your Pagat wins the last trick. They pay you 1 chip each.'},
    {h:'Try it again?',o:['9♣','A♠'],y:'A♥',lead:1,tip:'Another last trick, but now you lead. Tap your Pagat.',n:'Caught.',c:-4,pay:[2],e:'There’s the Mond. Your Pagat costs you 4 chips.'}];
  let at=-1,ready=false,row,refit;
  const suit=c=>card(c.length>1?`${c[0]}<sup>${c[1]}</sup>`:c);
  /* the headline and the cards share the room, both as large as they fit */
  const fitM=()=>{const p=$('.txt',a);fill(p,a,Math.min(SAY(),a.clientHeight*.3));let q=150;for(let i=0;i<3;i++){row.style.setProperty('--q',q+'px');q*=Math.min(a.clientWidth/([...row.children].reduce((n,e)=>n+e.offsetWidth,0)+18),(a.clientHeight-p.offsetHeight-44)/row.offsetHeight)*.99}row.style.setProperty('--q',Math.max(40,Math.min(q,210))+'px')};
  const next=()=>{at++;if(at>=M.length){at=-1;return start()}const m=M[at];theirs(box,false);a.innerHTML=`<p class="txt"><span class="new">${m.h}</span></p><p class="duel trick"><span class="u" data-l="${m.lead?'':'Your opponents'}">${m.lead?'':m.o.map(suit).join('')}</span><span class="m" data-l="You">${suit(m.y)}</span></p>`;
    row=a.lastChild;$('.m .c',row).classList.add('key');refit=fitM;fitM();ready=true;say(box,'','',0,m.tip);
    if(!m.lead&&!RM.matches)$$('.u .c',row).forEach((e,i)=>e.animate([{transform:'translateY(-120%)',opacity:0},{transform:'none',opacity:1}],{duration:340,delay:i*160,fill:'backwards',easing:'cubic-bezier(.3,1.25,.4,1)'}))};
  const playM=()=>{if(!ready)return;ready=false;const m=M[at],k=at,U=$('.u',row),Y=$('.m .c',row),on=(f,ms)=>alive(a,()=>{if(at==k&&Y.isConnected)f()},D(ms));Y.classList.remove('key');say(box,'');
    U.dataset.l='The trick';delete $('.m',row).dataset.l;glide([Y],()=>{U.append(Y)},380);on(()=>jolt(box),330);
    if(m.lead)m.o.forEach((c,i)=>on(()=>{U.insertAdjacentHTML('beforeend',suit(c));fitM();const e=U.lastChild;if(!RM.matches)e.animate([{transform:'translateY(-120%)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.3,1.25,.4,1)'});if(i)jolt(box)},700+i*750));
    on(()=>reveal(m),m.lead?2300:750)};
  /* its name lands on the table, and the chips move from the cards that pay to the winner */
  const reveal=m=>{const C=$$('.u .c',row),pay=m.lead?[C[0]]:m.pay.map(i=>C[i]),N=$('.m',row),lost=m.c<0;theirs(box,lost);
    N.dataset.l=lost?'You pay':'For you';N.innerHTML=`<span class="c sumc">${lost?'−':'+'}${Math.abs(m.c)}</span>`;pay.forEach(e=>e.classList.add('pays'));(lost?C.at(-1):C[2]).classList.add('wins');
    $('.txt',a).innerHTML=`<span class="new">${m.n}</span>`;fitM();jolt(box);
    if(!RM.matches){const A=a.getBoundingClientRect(),z=lost?C.at(-1):$('.sumc',N);for(let i=0;i<Math.abs(m.c);i++){const f=pay[i%pay.length].getBoundingClientRect(),t=z.getBoundingClientRect(),g=document.createElement('b');g.className='chip';g.style.cssText=`left:${f.left-A.left+f.width/2-11}px;top:${f.top-A.top+f.height/2-11}px`;a.append(g);
      const x=t.left+t.width/2-f.left-f.width/2,y=t.top+t.height/2-f.top-f.height/2;g.animate([{transform:'scale(.3)',opacity:0},{transform:'translateY(-34px)',opacity:1,offset:.3},{transform:`translate(${x*.6}px,${y-46}px)`,opacity:1,offset:.7},{transform:`translate(${x}px,${y}px) scale(.6)`,opacity:0}],{duration:900,delay:150+i*170,fill:'both',easing:'ease-in-out'}).onfinish=()=>g.remove()}
      $('.sumc',N).animate([{transform:'scale(.3)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:520,fill:'backwards',easing:SPRING})}
    const end=at==M.length-1;say(box,m.e,end?'Play again':'Another one',next)};
  a.addEventListener('click',()=>{if(ready)playM()});
  /* tapping a word sends the Fool there */
  const go=(tx,ty,then)=>{const x0=x,y0=y,t0=performance.now(),d=D(300);const step=t=>{if(over||!a.isConnected)return;const k=Math.min(1,(t-t0)/d),e=1-(1-k)**3,px=x;x=x0+(tx-x0)*e;y=y0+(ty-y0)*e;put();bowl(x-px);if(k<1&&!over)requestAnimationFrame(step)};requestAnimationFrame(step)};
  const to=r=>{const f=fool.getBoundingClientRect();go(x+r.l/2+r.r/2-f.left-f.width/2,y+r.t/2+r.b/2-f.top-f.height*.52)};
  let tap=null;a.addEventListener('pointerdown',e=>{if(over)return;const f=fool.getBoundingClientRect(),d=ink(),nd=Math.hypot(e.clientX-(d.l+d.r)/2,e.clientY-(d.t+d.b)/2);tap=null;
    if(nd<Math.max(26,SAY()*.24)&&!(e.clientX<f.right-6&&e.clientY<d.t-8)){tap={x:e.clientX,y:e.clientY,go:()=>lose()};return}
    if(e.clientX>f.left-12&&e.clientX<f.right+4&&e.clientY>f.top-6&&e.clientY<f.bottom+6){grab={x:e.clientX-x,y:e.clientY-y};a.setPointerCapture(e.pointerId);put();return}
    const w=e.target.closest('i');if(w&&w!=dot&&!gone.has(w))tap={x:e.clientX,y:e.clientY,go:()=>to(hitbox(w))}});
  a.addEventListener('pointerup',e=>{const t=tap;tap=null;if(t&&!over&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<10)t.go()});a.addEventListener('pointercancel',()=>tap=null);
  a.addEventListener('pointermove',e=>{if(!grab||over)return;const px=x;{const A=a.getBoundingClientRect(),o=fool.offsetLeft,t=fool.offsetTop;x=Math.max(-o,Math.min(A.width-o-fool.offsetWidth,e.clientX-grab.x));y=Math.max(-t,Math.min(A.height-t-fool.offsetHeight*.9,e.clientY-grab.y))}put();bowl(x-px)});
  ['pointerup','pointercancel'].forEach(t=>a.addEventListener(t,()=>{if(grab){grab=null;if(!over)put()}}));
  keys(a,'Nothing beats the Fool. Press Enter to knock over the next letter, and then the full stop.',{Enter:()=>{if(ready)return playM();if(over)return;const r=rest();r.length?to(hitbox(r[0])):lose()},' ':()=>playM()});start();return()=>{if(at>=0&&refit)refit();else if(!over)start()}},
});

/* Three openings are played with cards, set in the same type as the sentence above them. */
const card=(c,k='')=>`<span class="c ${k}">${c}</span>`;
/* the cards get the height the sentence leaves them */
const room=(a,row,max)=>{const t=$('.txt',a),beside=getComputedStyle(a).flexDirection=='row',H=a.clientHeight-(beside?0:t.offsetHeight+18)-($('[data-l]',row)?26:0),W=a.clientWidth-(beside?t.offsetWidth+40:0);row.style.setProperty('--q',Math.max(48,Math.min(beside?W:W*max,H/.92,300))+'px');
  /* and never more than fits in one line */const over=(($('.m',row)||row.lastElementChild).getBoundingClientRect().right-row.firstElementChild.getBoundingClientRect().left)/W;if(over>1)row.style.setProperty('--q',parseFloat(row.style.getPropertyValue('--q'))/over*.99+'px')};
/* change something, and let every card glide from where it was to where it is now */
const glide=(L,change,ms=420)=>{const o=L.map(e=>e.getBoundingClientRect());change();if(RM.matches)return;L.forEach((e,i)=>{if(!e.isConnected)return;const q=e.getBoundingClientRect();if(q.width)e.animate([{transform:`translate(${o[i].left-q.left}px,${o[i].top-q.top}px) scale(${o[i].height/q.height})`},{transform:'none'}],{duration:ms,easing:'cubic-bezier(.3,1.25,.4,1)'})})};

/* cards fly to the left and land on whatever lies there */
const throwIn=(box,row,L,cls)=>{const old=L.map(e=>e.getBoundingClientRect()),top=document.createElement('span');$$('.u:not(.keep) .c',row).forEach((e,i)=>{if(!e.dataset.off){e.dataset.off=1;drop(e,-120-i*40,120)}});
  $$('.won',row).forEach(w=>setTimeout(()=>w.remove(),D(850)));top.className='u won '+cls;L.forEach(e=>{e.classList.remove('key');top.append(e)});row.append(top);
  if(!RM.matches)L.forEach((e,i)=>{const q=e.getBoundingClientRect();e.animate([{transform:`translate(${old[i].left-q.left}px,${old[i].top-q.top}px) scale(${old[i].height/q.height||1})`,easing:'cubic-bezier(.4,0,.8,.5)'},{transform:'translateY(-14%) scale(1.25)',offset:.7,easing:'ease-in'},{transform:'none'}],{duration:440,delay:i*60,fill:'backwards'})});
  alive(row,()=>jolt(box),D(430))};
/* how it ended, in numbers: who won, what it was worth and why */
const verdict=(box,a,won,big,label,rest,from,text,again,fn)=>{theirs(box,!won);a.innerHTML=`<p class="txt">You ${won?'won':'lost'}.</p><p class="duel sum"><span class="u" data-l="${label}">${big}</span><span class="m"${rest.length?` data-l="${from}"`:''}>${rest.map(c=>card(c)).join('')}</span></p>`;
  const row=a.lastChild,fit=()=>room(a,row,.5);fit();jolt(box);say(box,text,again,fn);if(!RM.matches)$('.u',row).animate([{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:SPRING});return fit};

Object.assign(PLAY,{
/* You could knock right away. But every meld you show makes the deal worth one more level, for whoever wins it,
   and you may not knock in the turn you show, so each one also gives the other player another turn. */
knocklin(box){const a=$('.act',box),VAL=c=>c=='A'?1:/[JQK]/.test(c)?10:+c,NAME={K:'A King',4:'A 4',5:'A 5'},
  /* your melds, each with the card they can add to it, the card that is left over, and the meld they show */
  HANDS=[{m:[['777','7'],['456','7'],['QQQ','Q']],d:'9',o:'KKK'},{m:[['AAA','A'],['567','8'],['KKK','K']],d:'9',o:'444'},{m:[['333','3'],['678','9'],['QQQ','Q']],d:'J',o:'555'}],
  LINES=['Just one more card.','Just one more level.','Okay, one more.','Might as well.','I can feel it.','Last one. Promise.','This time for real.'],RISK=[0,.12,.2,.28,.34,.4,.45];
  let H,k,mine,op,over,busy,p,row,U,M,refit,deal=-1,run=0;
  const later=(f,ms)=>{const me=run;alive(a,()=>{if(me==run)f()},D(ms))},shown=()=>mine+op,group=(cards,cls)=>`<span class="g ${cls}">${[...cards].map(c=>card(c)).join('')}</span>`;
  /* two rows of cards on a phone, one on a laptop, always as large as they fit */
  const fit=()=>{let q=120;for(let i=0;i<3;i++){row.style.setProperty('--q',q+'px');q*=Math.min(a.clientWidth/(U.offsetWidth+M.offsetWidth+18),(a.clientHeight-p.offsetHeight-44)/Math.max(U.offsetHeight,M.offsetHeight))*.99}row.style.setProperty('--q',Math.max(40,Math.min(q,260))+'px')};
  const stakes=()=>{U.textContent=1+shown();if(!RM.matches)U.animate([{transform:'scale(1.5)'},{transform:'none'}],{duration:420,easing:SPRING})};
  const ask=q=>{busy=false;const left=$$('.g.held',M);left.forEach(e=>e.classList.add('key'));if(!left.length)$('.g.d',M).classList.add('key');
    say(box,q,'Knock',knock,!k?'Show a meld to raise the stakes, or knock now.':left.length?'Show another, or knock.':`Tap your last card. ${NAME[H.o[0]]} is Gin.`)};
  const start=()=>{run++;k=mine=op=0;deal++;H=HANDS[deal%3];over=false;theirs(box,false);a.innerHTML=`<p class="txt">${LINES[0]}</p><p class="duel greed"><span class="u keep" data-l="At stake">1</span><span class="m">${H.m.map(m=>group(m[0],'held')).join('')}${group([H.d],'d')}</span></p>`;p=a.firstChild;row=a.lastChild;U=$('.u',row);M=$('.m',row);$$('.held',M).forEach((e,i)=>e.dataset.add=H.m[i][1]);refit=fit;fit();ask('')};
  const step=()=>{busy=true;k++;p.textContent=LINES[Math.min(k,6)];$$('.key',M).forEach(e=>e.classList.remove('key'));say(box,'')};
  const show=e=>{step();mine++;e.classList.replace('held','laid');fit();stakes();jolt(box);if(!RM.matches)e.animate([{transform:'translateY(-.5em) scale(1.25)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.4,0,.6,1.4)'});later(()=>turn(e),900)};
  /* their turn: add a card to your meld, show one of their own, wait or knock */
  const turn=e=>{if(Math.random()<RISK[Math.min(k,6)])return knocked();
    if(k==1){const c=e.dataset.add;glide($$('.g',M),()=>{e.insertAdjacentHTML('beforeend',card(c,'op'));fit()});return ask(`“I’ll add my ${c}. Thanks.”`)}
    if(!op){op=1;glide($$('.g',M),()=>{M.insertAdjacentHTML('beforeend',group(H.o,'laid op'));fit()});stakes();return ask('“I’ll show one, too.”')}
    ask(['“Go on, be greedy.”','“Not yet.”','“Take your time.”'][k%3])};
  /* the last card: lay the drawn one off on their meld, discard yours, and the hand is empty */
  const draw=()=>{step();const hit=Math.random()<.3,d=$('.g.d',M),c=hit?H.o[0]:['8','2','6'][k%3];d.insertAdjacentHTML('beforeend',card(c,'fresh'));fit();const n=d.lastChild;if(!RM.matches)n.animate([{transform:'translateY(-1.2em)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'});
    if(!hit)return later(()=>{drop(n,120);later(()=>{n.remove();fit();turn()},700)},600);
    later(()=>{glide([n],()=>{$('.g.op.laid',M).append(n)},460);later(()=>{drop(d.firstChild,120);later(gin,650)},520)},500)};
  const big=(w,t)=>{a.innerHTML=`<p class="txt" style="white-space:nowrap">${w}</p>`;p=a.firstChild;refit=()=>fill(p,a,a.clientHeight*1.05);refit();jolt(box);say(box,t)};
  const end=(won,n,t)=>later(()=>{refit=verdict(box,a,won,'+'+n,won?'Levels for you':'Levels for your opponent',[],'',t,'Deal again',start)},1200);
  const gin=()=>{over=true;big('Gin.','You have Gin.');end(true,3+shown(),'“How greedy can you get?”')};
  const knock=()=>{if(over||busy)return;over=true;const you=VAL(H.d),they=rnd(7,30-3*mine),won=you<they;big('Knock.','You knocked.');end(won,(won?1:2)+shown(),(!won?'“Not low enough.” ':mine<2?'“That’s all?” ':'“You got away with that.” ')+`${you} deadwood against their ${they}.`)};
  /* they knock: everything you were saying and holding goes flying */
  const knocked=()=>{over=true;const you=VAL(H.d),they=rnd(1,10),won=you<=they;theirs(box);jolt(box);[p,U,...$$('.g',M)].forEach((e,n)=>drop(e,(Math.random()-.5)*420,n*40));
    later(()=>{big('Knock.','Your opponent knocked.');end(won,(won?2:1)+shown(),(won?'“How is that possible?” ':'“You got greedy.” ')+`${you} deadwood against their ${they}.`)},650)};
  const go=e=>{if(!e||over||busy)return;e.classList.contains('held')?show(e):draw()};
  /* the nearest cards count, so small ones are easy to hit */
  a.onclick=e=>{const L=$$('.g.key',a).map(g=>{const b=g.getBoundingClientRect();return[Math.hypot(Math.max(b.left-e.clientX,e.clientX-b.right,0),Math.max(b.top-e.clientY,e.clientY-b.bottom,0)),g]}).sort((x,y)=>x[0]-y[0])[0];if(L&&L[0]<40)go(L[1])};
  const next=()=>go($('.g.key',a));keys(a,'Just one more card. Press Enter to show a meld and raise the stakes, or K to knock.',{Enter:next,' ':next,k:knock});start();
  return()=>refit()}
});

Object.assign(PLAY,{
/* Every hand starts with a play you can't beat. Take a card away, trade yours for one on the table or turn the
   whole order around, and then you have to beat what is left. First to get rid of all cards wins.
   The hands were picked so that all three ways are open and careless play loses about as often as it wins. */
grapplin(box){const a=$('.act',box),P3='perspective(900px) ',DEALS=[['49QK','99','K3J','AK'],['568J','88','5J9','36'],['69KA','99','22A','A9'],['3457','33','54J','64'],['46QK','QQ','3KJ','K4'],['238A','88','2A9','42'],['2357','22','7J3','78'],['245A','55','A26','43']],
  RK=c=>'23456789TJQKA'.indexOf(c),FACE={J:'Jack',Q:'Queen',K:'King',A:'Ace'},NAME=c=>FACE[c]||c,ONE=c=>(/[A8]/.test(c)?'An ':'A ')+NAME(c),
  less=(h,c,n=1)=>{const o=[...h];while(n--)o.splice(o.indexOf(c),1);return o},
  sets=h=>[...new Set(h)].flatMap(c=>{const n=h.filter(x=>x==c).length;return[1,2,3].filter(k=>k<=n).map(n=>({c,n}))}),
  beats=(h,t,rev)=>sets(h).filter(s=>s.n==t.n&&(rev?RK(s.c)<RK(t.c):RK(s.c)>RK(t.c))).sort((x,y)=>(rev?-1:1)*(RK(x.c)-RK(y.c))),
  /* what a card like theirs lets you do. It only counts if you can beat the result, as the rules ask */
  tricks=(h,t,table,rev)=>{if(!h.includes(t.c))return{};const o=less(h,t.c);return{cut:t.n>1?beats(o,{c:t.c,n:t.n-1},rev).length:o.length,take:table.map((c,i)=>beats([...o,c],t,rev).length?i:-1).filter(i=>i>=0)}},
  any=k=>!!(k.cut||(k.take&&k.take.length));
  let deal=-1,me=0,them=0,op,top,rev,joker,changed,p,row,U,T,M,busy,over,refit,run=0;
  const later=(f,ms)=>{const now=run;alive(a,()=>{if(now==run)f()},D(ms))},els=()=>$$('.c:not(.j)',M),hand=()=>els().map(e=>e.textContent),table=()=>$$('.c',T).map(e=>e.textContent),CANT='<span class="nb">You can<span class="w nt">’t</span></span> <span class="w">beat this.</span>';
  /* their play and the table above your hand on a phone, all in one line on a laptop */
  const fit=()=>{let q=130;for(let i=0;i<3;i++){row.style.setProperty('--q',q+'px');const one=getComputedStyle(row).gridTemplateColumns.split(' ').length>2,u=Math.max(U?U.offsetWidth:0,q*1.25),w=one?u+T.offsetWidth+M.offsetWidth+92:Math.max(u+T.offsetWidth+24,M.offsetWidth);q*=Math.min(a.clientWidth/w,(a.clientHeight-p.offsetHeight-44)/row.offsetHeight)*.99}row.style.setProperty('--q',Math.max(44,Math.min(q,230))+'px')};
  const write=t=>{if(p.innerHTML!=t)p.innerHTML=t};
  const called=t=>t.n<2?`${ONE(t.c)}.`:`${t.n>2?'Three':'Two'} ${NAME(t.c)}s.`;
  const count=()=>op.length<3?` ${op.length>1?'Two cards':'One card'} left.`:'';
  const mark=L=>{$$('.key',row).forEach(e=>e.classList.remove('key'));L.forEach(e=>e.classList.add('key'))};
  /* your turn: everything that helps you moves */
  const ask=q=>{busy=false;const h=hand(),E=els();
    if(!top){write('Your turn.');mark(E);T.dataset.l=T.children.length?'Face-up cards':'';return say(box,q,'',0,'Play any card. Pairs go together.')}
    const B=beats(h,top,rev),k=changed?{}:tricks(h,top,table(),rev),F=joker&&!changed&&(beats(h,top,!rev).length||any(tricks(h,top,table(),!rev))),L=E.filter(e=>B.some(b=>b.c==e.textContent)),mine=E.find(e=>e.textContent==top.c),n=NAME(top.c),t=(k.take||[]).map(i=>NAME(table()[i]));
    write(rev?'Low beats high.':B.length?'<span class="nb">You can</span> <span class="w">beat this.</span>':CANT);
    if(any(k)){L.push(mine);if(k.cut)L.push(...$$('.c',U));k.take.forEach(i=>L.push($$('.c',T)[i]))}if(F)L.push($('.j',M));mark(L);T.dataset.l=t.length?`Swap your ${n} for one`:T.children.length?'Face-up cards':'';
    /* the change is only half of it: whatever is left still has to be beaten */
    U.dataset.l=changed?(top.n>1?'Beat these':'Beat this'):'';
    const L2=[k.cut?(top.n>1?`take one ${n} away`:'take it away'):'',t.length?'swap yours':'',F?'flip your Joker':''].filter(Boolean),ways=L2.length>1?L2.slice(0,-1).join(', ')+' or '+L2.at(-1):L2[0]||'',lead=k.cut&&top.n<2;
    say(box,q,changed?'':'Pass',pass,changed?(top.n>1?`Now beat both ${n}s.`:`Now beat the ${n} that’s left.`).replace('both',top.n>2?'all three':'both'):B.length?(ways?'Beat it, or change it first.':'Beat it.'):ways?!q&&k.cut&&F?`Your ${n} or your Joker can change that.`:ways[0].toUpperCase()+ways.slice(1)+(lead?'. Then play.':top.n>1&&k.cut&&L2.length<2?'. Then beat what’s left.':'. Then beat it.'):'You can’t beat it.')};
  const start=()=>{run++;deal++;const d=DEALS[deal%8];op=[...d[2]];top={c:d[1][0],n:d[1].length};rev=over=changed=false;joker=true;theirs(box,false);a.innerHTML=`<p class="txt">${CANT}</p><p class="duel clash"><span class="u op">${[...d[1]].map(c=>card(c)).join('')}</span><span class="t" data-l="Face-up cards">${[...d[3]].map(c=>card(c)).join('')}</span><span class="m mine">${card('★','j')}${[...d[0]].map(c=>card(c)).join('')}</span></p>`;
    p=a.firstChild;row=a.lastChild;U=$('.u',row);T=$('.t',row);M=$('.m',row);refit=fit;fit();ask('')};
  /* the ’t falls out of the sentence and the gap closes */
  const can=()=>{const t=$('.nt',p);if(!t)return;const w=p.lastElementChild,A=a.getBoundingClientRect(),b=t.getBoundingClientRect(),g=document.createElement('span');g.className='txt';g.textContent='’t';g.style.cssText=`position:absolute;left:${b.left-A.left}px;top:${b.top-A.top}px;font-size:${getComputedStyle(p).fontSize}`;a.append(g);drop(g,60).onfinish=()=>g.remove();glide([w],()=>t.remove())};
  /* a card that leaves makes room for the others */
  const shed=(e,vx)=>{const b=e.getBoundingClientRect(),A=a.getBoundingClientRect(),g=e.cloneNode(true),s=getComputedStyle(e);g.className='c';g.style.cssText=`position:absolute;margin:0;line-height:.8;font-weight:800;letter-spacing:-.04em;left:${b.left-A.left}px;top:${b.top-A.top}px;font-size:${s.fontSize};color:${s.color}`;const L=$$('.c',e.parentNode).filter(x=>x!=e);glide(L,()=>e.remove());a.append(g);drop(g,vx).onfinish=()=>g.remove()};
  const begin=()=>{busy=true;mark([]);say(box,'')};
  const done=()=>{changed=true;later(()=>ask('“Hey!”'),700)};
  const cut=()=>{begin();const k=els().find(e=>e.textContent==top.c),t=$$('.c',U).at(-1),hit=()=>{jolt(box);if(!rev)can();shed(k,120);if(--top.n)shed(t,-60);else{drop(t,-60);top=null}done()};if(RM.matches)return hit();
    const b=k.getBoundingClientRect(),q=t.getBoundingClientRect();k.animate([{transform:'none'},{transform:`translate(${q.right-b.left-b.width*.2}px,${q.top+q.height/2-b.top-b.height/2}px) scale(1.15)`}],{duration:300,easing:'cubic-bezier(.5,0,.9,.6)'}).onfinish=hit};
  const take=i=>{begin();const C=$$('.c',T),c=C[i];if(!rev)can();shed(els().find(e=>e.textContent==top.c),60);C.forEach(e=>e!=c&&drop(e,40,200));later(()=>{const next=els().find(e=>RK(e.textContent)>RK(c.textContent));glide([c,...els()],()=>{M.insertBefore(c,next||null);T.textContent='';T.dataset.l='';fit()});done()},260)};
  const flip=()=>{begin();joker=false;const j=$('.j',M),turn=()=>{rev=true;write('Low beats high.');glide([...$$('.c',U),...els()],()=>{j.remove();fit()},520)};if(RM.matches){turn();return ask('')}
    p.animate([{transform:P3+'rotateX(0deg)'},{transform:P3+'rotateX(90deg)'}],{duration:220,easing:'ease-in'}).onfinish=()=>{turn();p.animate([{transform:P3+'rotateX(-90deg)'},{transform:P3+'rotateX(0deg)'}],{duration:420,easing:'cubic-bezier(.2,1.4,.4,1)'});
      later(()=>{ask('“Wait, what?”');$('.foot button',box)?.remove()},620)}};
  const play=c=>{begin();const n=top?top.n:els().filter(e=>e.textContent==c).length,L=els().filter(e=>e.textContent==c).slice(0,n),rest=els().filter(e=>!L.includes(e));top={c,n};changed=false;glide([...rest,...$$('.j',M)],()=>{throwIn(box,row,L,'mine');U=$('.won.mine:last-child',row)},480);
    if(!rest.length)return later(()=>out(L),700);later(answer,1050)};
  /* they play by the same rules: beat it, take a card away, or pass */
  const lead=()=>sets(op).sort((x,y)=>y.n-x.n||(rev?-1:1)*(RK(x.c)-RK(y.c)))[0];
  const answer=()=>{const b=beats(op,top,rev)[0];if(b)return come(b);
    if(op.includes(top.c)){const o=less(op,top.c),was=top.c,c=top.n>1?beats(o,{c:top.c,n:top.n-1},rev)[0]:o.length&&1;if(c){op=o;say(box,`“I have ${ONE(was).toLowerCase().replace(NAME(was).toLowerCase(),NAME(was))} too. Nice move. I’ll take it.”`);const t=$$('.c',U).at(-1);jolt(box);if(top.n>1)shed(t,-60);else drop(t,-60);return later(()=>come(c==1?lead():c),1500)}}
    throwIn(box,row,[],'');$$('.u',row).forEach(e=>e.remove());U=null;top=null;ask(`“I pass.${count()}”`)};
  const come=s=>{op=less(op,s.c,s.n);top=s;$$('.u',row).forEach(e=>{$$('.c',e).forEach(c=>c.dataset.off||shed(c,-120));e.remove()});U=document.createElement('span');U.className='u op';U.innerHTML=card(s.c).repeat(s.n);row.prepend(U);fit();if(!RM.matches)U.animate([{transform:'translateY(-120%)',opacity:0},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.3,1.25,.4,1)'});jolt(box);
    if(!op.length){begin();say(box,`“${called(s)} And I’m out.”`);return later(lose,1400)}ask(`“${called(s)}${count()}”`)};
  const pass=()=>{if(busy||over||!top||changed)return;begin();throwIn(box,row,[],'');top=null;later(()=>come(lead()),650)};
  /* your last card fills the screen */
  const out=L=>{over=true;const o=L[0].getBoundingClientRect();a.innerHTML=`<p class="txt mine" style="white-space:nowrap">${L.map(e=>e.textContent).join('')}</p>`;p=a.firstChild;refit=()=>fill(p,a,a.clientHeight*1.15);refit();jolt(box);say(box,L.length>1?'Your last cards. You’re out.':'Your last card. You’re out.');
    if(!RM.matches)p.animate([{transform:`scale(${o.height/p.offsetHeight})`,transformOrigin:'0 60%'},{transform:'none',transformOrigin:'0 60%'}],{duration:420,easing:'cubic-bezier(.3,1.25,.4,1)'});
    later(()=>score(true),1300)};
  /* a round is worth one point, whatever is left in the other hand, and three points win the game */
  const score=won=>{over=true;won?me++:them++;const last=me>2||them>2;refit=verdict(box,a,won,me,'You',[them],'Your opponent',last?`Three points. ${won?'You win':'Your opponent wins'} the game.`:won||!joker?'One point a round. First to three wins.':'“You never flipped your Joker.”',last?'New game':'Next round',start);if(last)me=them=0};
  const lose=()=>score(false);
  /* the nearest card that can do something counts, so small ones are easy to hit */
  const go=e=>{if(e.classList.contains('j'))return flip();if(e.parentNode==T)return take($$('.c',T).indexOf(e));if(e.parentNode==U)return cut();const c=e.textContent;if(!top||beats(hand(),top,rev).some(b=>b.c==c))return play(c);const k=tricks(hand(),top,table(),rev);k.cut?cut():take(k.take[0])};
  a.onclick=e=>{if(busy||over)return;const L=$$('.key',row).map(g=>{const b=g.getBoundingClientRect();return[Math.hypot(Math.max(b.left-e.clientX,e.clientX-b.right,0),Math.max(b.top-e.clientY,e.clientY-b.bottom,0)),g]}).sort((x,y)=>x[0]-y[0])[0];if(L&&L[0]<30)go(L[1])};
  /* by keyboard: Enter plays your lowest card that works, or the first way out; F flips, T trades, P passes */
  const enter=()=>{if(busy||over)return;const k=top&&!changed?tricks(hand(),top,table(),rev):{},b=top?beats(hand(),top,rev)[0]:sets(hand())[0];b?play(b.c):k.cut?cut():k.take&&k.take.length?take(k.take[0]):$('.j.key',M)?flip():pass()};
  keys(a,'You can’t beat this. Press Enter to change what they played or to beat it, F to flip your Joker, T to trade with the table, P to pass.',{Enter:enter,' ':enter,f:()=>!busy&&!over&&$('.j.key',M)&&flip(),t:()=>{const i=$$('.c',T).findIndex(e=>e.classList.contains('key'));!busy&&!over&&i>=0&&take(i)},p:pass});start();
  return()=>refit()},

/* Eight hands, picked so that sensible play loses about half the time and every one can be won.
   A hand you can't sort, against an opponent who plays by the same rules. Lead from a side, beat from anywhere,
   pass and put one of their cards where you want it. What is left in the other hand is what it was worth. */
peelin(box){const a=$('.act',box),DEALS=[['45Q21','3','31235'],['153Q4','4','15Q31'],['3Q045','0','1Q5Q0'],['54Q23','2','2Q513'],['005Q4','4','35112'],['13Q54','0','Q2012'],['44Q43','0','50322'],['1Q345','0','55314']],
  T=w=>`<span class="nb">Right card.</span> <span class="nb"><span class="w spot">${w}</span> place.</span>`,RK=c=>c=='Q'?6:+c,PTS=h=>h.reduce((x,c)=>x+(c=='Q'?10:+c),0),NAME=c=>c=='Q'?'Queen':c;
  const combos=h=>h.flatMap((c,i)=>{const o=[{i,n:1,t:'single',r:RK(c)}],d=h[i+1];if(d!=null){if(d==c)o.push({i,n:2,t:'pair',r:RK(c)});else if(c!='Q'&&d!='Q'&&Math.abs(c-d)==1)o.push({i,n:2,t:'run',r:Math.max(c,d)})}return o});
  const legal=(h,top)=>combos(h).filter(m=>{const side=!m.i||m.i+m.n==h.length;return top?m.t==top.t&&m.r>=top.r&&(m.r<6||side):side});
  const reply=(h,top)=>legal(h,top).sort((x,y)=>top?x.r-y.r:y.n-x.n||x.r-y.r)[0];
  let deal=-1,op,top,p,row,U,M,busy,over,placing,refit,first,run=0;
  const later=(f,ms)=>{const me=run;alive(a,()=>{if(me==run)f()},D(ms))},els=()=>[...M.children],hand=()=>els().map(e=>e.textContent);
  const fit=()=>{const q=a.clientWidth/(4.05+Math.max(0,els().length-5)*.62);row.style.setProperty('--q',Math.max(38,Math.min(q,(a.clientHeight-p.offsetHeight-18)/.92,300))+'px');
    const u=$('.u.op:not(.won)',row),over=((u?u.offsetWidth+16:0)+M.offsetWidth)/a.clientWidth;if(over>1)row.style.setProperty('--q',parseFloat(row.style.getPropertyValue('--q'))/over*.98+'px')};
  /* the sentence is true at any moment: is the Queen at a side? */
  const tell=()=>{const h=hand(),i=h.indexOf('Q'),w=$('.spot',p),t=i<0||i==0||i==h.length-1?'Right':'Wrong';if(w.textContent==t)return;w.textContent=t;if(!RM.matches)w.animate([{transform:'translateY(-.5em) rotate(-6deg)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:SPRING})};
  const count=()=>op.length<3?` ${op.length>1?'Two cards':'One card'} left.`:'';
  const called=L=>L.length<2?`A ${NAME(L[0])}.`:L[0]==L[1]?`Two ${NAME(L[0])}s.`:`A run, ${L.join(' and ')}.`;
  /* your turn: what you can play is dark, the rest is faded */
  const ask=q=>{busy=false;placing=false;row.classList.remove('place');const L=legal(hand(),top),E=els();E.forEach((e,i)=>e.classList.toggle('key',L.some(m=>i>=m.i&&i<m.i+m.n)));tell();
    say(box,`“${q}”`,top?'Pass':'',pass,!top?'Play from the left or the right.':first?'Play your 4 or your 5.':L.length?'Beat it, or pass.':'You can’t beat it.');first=false};
  const play=m=>{busy=true;say(box,'');const E=els(),L=E.slice(m.i,m.i+m.n);E.forEach(e=>e.classList.remove('key'));glide(E.filter(e=>!L.includes(e)),()=>{throwIn(box,row,L,'mine');fit()},480);tell();top=m;
    if(!M.children.length)return later(()=>out(L),700);later(answer,1000)};
  const answer=()=>{const m=reply(op,top);if(!m){top=null;throwIn(box,row,[],'');return ask(`I pass.${count()}`)}const L=op.splice(m.i,m.n);top=m;theirsPlay(L)};
  const theirsPlay=L=>{throwIn(box,row,[],'');U=document.createElement('span');U.className='u op';U.innerHTML=L.map(c=>card(c)).join('');$$('.u.op',row).forEach(e=>e.remove());row.prepend(U);fit();if(!RM.matches)U.animate([{transform:'translateY(-120%)',opacity:0},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.3,1.25,.4,1)'});jolt(box);
    if(!op.length){busy=true;say(box,`“${called(L)} And I’m out.”`);return later(lose,1300)}ask(called(L)+count())};
  /* passing: their best card is yours, and you choose the place */
  const pass=()=>{if(busy||over)return;if(placing)return lead();placing=true;const C=$$('.c',U),c=C.sort((x,y)=>RK(y.textContent)-RK(x.textContent))[0];els().forEach(e=>e.classList.remove('key'));C.forEach(e=>e.classList.toggle('key',e==c));row.classList.add('place');fit();say(box,`Take the ${NAME(c.textContent)}.`,'Leave it',lead,'Tap where you want it.')};
  const lead=()=>{busy=true;placing=false;row.classList.remove('place');fit();say(box,'');throwIn(box,row,[],'');top=null;later(()=>{const m=reply(op,null),L=op.splice(m.i,m.n);top=m;theirsPlay(L)},750)};
  const put=x=>{const c=$('.key',U),E=els(),i=E.filter(e=>{const b=e.getBoundingClientRect();return b.left+b.width/2<x}).length;busy=true;row.classList.remove('place');placing=false;c.classList.remove('key');if(c.textContent=='Q')c.classList.add('queen');glide([c,...E],()=>{M.insertBefore(c,E[i]||null);fit()},520);tell();later(()=>jolt(box),500);later(lead,850)};
  const out=L=>{over=true;const c=L.at(-1),o=c.getBoundingClientRect();a.innerHTML=`<p class="txt mine" style="white-space:nowrap">${L.map(e=>e.textContent).join('')}</p>`;p=a.firstChild;refit=()=>fill(p,a,a.clientHeight*1.05);refit();jolt(box);say(box,'Your last card. You’re out.'.replace('card',L.length>1?'cards':'card'));
    if(!RM.matches)p.animate([{transform:`scale(${o.height/p.offsetHeight})`,transformOrigin:'0 60%'},{transform:'none',transformOrigin:'0 60%'}],{duration:380,easing:'cubic-bezier(.3,1.25,.4,1)'});const n=PTS(op);
    later(()=>refit=verdict(box,a,true,'+'+n,'Points for you',op,'Still in their hand',op.includes('Q')?'“My Queen never got out.”':n<5?'“That was close.”':'“I needed one more turn.”','Deal again',start),1200)};
  const lose=()=>{over=true;const h=hand(),n=PTS(h);refit=verdict(box,a,false,'+'+n,'Points for your opponent',h,'Still in your hand',h.includes('Q')?(h.filter(c=>c=='Q').length>1?'Your Queens alone cost you '+10*h.filter(c=>c=='Q').length+'.':'Your Queen alone cost you 10.'):'“Too slow.”','Deal again',start)};
  const start=()=>{run++;deal++;const d=DEALS[deal%8];op=[...d[2]];over=placing=false;first=!(deal%8);theirs(box,false);top={t:'single',r:RK(d[1]),n:1};a.innerHTML=`<p class="txt">${T('Wrong')}</p><p class="duel"><span class="u op">${card(d[1])}</span><span class="m mine">${[...d[0]].map(c=>card(c,c=='Q'?'queen':'')).join('')}</span></p>`;p=a.firstChild;row=a.lastChild;U=$('.u',row);M=$('.m',row);refit=fit;fit();ask(called([d[1]])+(first?' And your Queen is stuck.':''))};
  const stuck=e=>{if(RM.matches)return;e.animate([{transform:'none'},{transform:'translateY(-.16em) scaleY(1.1)',offset:.35},{transform:'translate(.05em,0) rotate(3deg)',offset:.55},{transform:'translate(-.04em,0) rotate(-2deg)',offset:.75},{transform:'none'}],{duration:480,easing:'ease-out'})};
  /* the nearest card counts, so small ones are easy to hit */
  const tap=e=>{if(busy||over)return;const h=M.getBoundingClientRect();if(e.clientX<h.left-24||e.clientY<h.top-50)return;if(placing)return put(e.clientX);
    const E=els(),i=E.map((x,n)=>{const b=x.getBoundingClientRect();return[Math.max(b.left-e.clientX,e.clientX-b.right,0),n]}).sort((x,y)=>x[0]-y[0])[0][1],L=legal(hand(),top).filter(m=>i>=m.i&&i<m.i+m.n).sort((x,y)=>y.n-x.n)[0];
    if(L)return play(L);stuck(E[i]);if(E[i].textContent=='Q'&&(!top||top.t=='single')){const f=$('.foot p',box);f.firstChild.textContent='The Queen only comes out at the side.'}};
  const enter=()=>{if(busy||over)return;if(placing)return put(1e9);const m=reply(hand(),top);m?play(m):pass()};
  a.onclick=tap;keys(a,'Right card, wrong place. Press Enter to play your lowest card that beats theirs, or P to pass.',{Enter:enter,' ':enter,p:()=>top&&pass()});start();return()=>refit()}
});

/* A real deal and a real hand of Dopplin by the rules sheet. HAND is fixed, the other 28 cards are shuffled.
   k is the contract, want is the result to look for. T holds every play: who, which cards, and what an Ace took. */
const DOP={HAND:[...'AA22334455JJJQQ★★♥'],RANKS:'A2345JQ☆★♥',
  combos(h){const R=DOP.RANKS,n=[...R].map(c=>h.filter(x=>x==c).length),L=[];
    n.forEach((x,v)=>{for(let i=1;i<=x;i++)L.push({t:'g'+i,v,c:R[v].repeat(i)})});
    for(let g=1;g<7;g++)for(let len=g>1?3:4;len<6;len++)for(let a=0;a+len<6;a++)if(n.slice(a,a+len).every(x=>x>=g))L.push({t:`c${g}x${len}`,v:a+len-1,c:[...R.slice(a,a+len)].map(c=>c.repeat(g)).join('')});
    return L},
  steal(h,top){const n=+top.t.slice(1)-1;return top.t[0]=='g'&&n>0&&top.v<7&&h.filter(c=>c=='A').length>=n?{t:'g'+n,v:0,c:'A'.repeat(n),take:top.c}:null},
  hand(k){const D=[...'AAAA2222333344445555JJJQQ☆☆★★♥'];D.splice(D.indexOf('★'),2);for(let i=D.length-1;i>0;i--){const j=rnd(0,i);[D[i],D[j]]=[D[j],D[i]]}
    const R=DOP.RANKS,H={me:[...DOP.HAND],op:D.slice(0,18)},T=[],got={me:[],op:[]},rest=D.slice(18,21).sort((a,b)=>R.indexOf(b)-R.indexOf(a));
    if(k==2){const j=rnd(1,2);got.op=rest.slice(0,j);got.me=rest.slice(j)}if(k==4)got.me=rest;if(got.me.includes('☆'))return null;
    H.me.push(...got.me);H.op.push(...got.op);
    let q=k==3||k==4?'op':'me',top=null,plan=null;
    /* Shutout: what nobody can beat, in any order, and the Queens at the very end */
    if(k==5)plan=['A2345','A2345','★★','♥','JJJ'].sort(()=>Math.random()-.5).concat('QQ');
    while(T.length<17){const h=H[q],me=q=='me',st=top&&DOP.steal(h,top);
      let L=DOP.combos(h).filter(m=>!top||m.t==top.t&&m.v>top.v);
      if(me&&k==1)L=L.filter(m=>!m.c.includes('A')||m.c.length==h.length);
      if(me&&k==3)L=L.filter(m=>m.c.length==h.length||!m.c.includes('♥'));
      const out=L.find(m=>m.c.length==h.length);let m=null;
      if(me&&plan)m=L.find(x=>x.c==plan[0]),plan.shift();
      else if(me&&k==1&&st)m=st;
      else if(out)m=out;
      else if(!top){if(!L.length)return null;m=L.map(x=>[x.c.length-x.v*.2+Math.random()*2,x]).sort((a,b)=>b[0]-a[0])[0][1]}
      else if(st&&(k==5||Math.random()<.6))m=st;
      else if(L.length&&(k==5||Math.random()<.75))m=L.sort((a,b)=>a.v-b.v)[0];
      T.push({q,c:m?m.c:'',take:m&&m.take||''});
      if(m){[...m.c].forEach(c=>h.splice(h.indexOf(c),1));if(m.take)h.push(...m.take)}
      const end=win=>({win,T,got,me:H.me.length,op:H.op.length});
      if(!h.length)return end(me);
      if(!me&&m&&(k==5||k==4&&!m.take&&h.length<3))return end(false);
      top=m;q=me?'op':'me'}
    return null},
  find(k,want){let g=null;for(let i=0;i<4000;i++){const x=DOP.hand(k);if(!x||k<5&&x.T.length<7||k==1&&!x.T.some(t=>t.q=='me'&&t.take))continue;g=x;if(x.win==want)break}return g}};
/* end of the deal */

Object.assign(PLAY,{
/* The six contracts, from the weakest to the boldest. Every tap promises more. The promise is the headline, the contract's name is only its label.
   Both hands of 18 cards show what the contract asks for. Then the hand is played, and it holds or explodes. */
dopplin(box){const a=$('.act',box),
  C=[{n:'Breakaway',w:15,l:10,p:.8,t:'I’ll win.',do:'You have to be out of cards first.',yes:'“Is that all?”',no:'“I’m out of cards. You’re not.”'},
    {n:'Forced Shovel',w:21,l:14,p:.7,t:'I’ll win, and steal whenever I can.',do:'One Ace takes a pair, two take three of a kind.',yes:'“Stop taking my cards.”',no:'“You shoveled too much.”'},
    {n:'Buried Treasure',w:27,l:18,p:.65,t:'I’ll win, and you pick first.',do:'Three new cards. They take one or two, you get the rest.',yes:'“I picked the wrong one.”',no:'“I picked the right one.”'},
    {n:'Red Finish',w:42,l:28,p:.5,t:'I’ll win with the Queen of Hearts.',do:'It has to be in your last play.',yes:'“You kept it all this time?”',no:'“You should have played it.”'},
    {n:'The Chase',w:54,l:36,p:.4,t:'I’ll win before you’re down to two.',do:'You also get three more cards.',yes:'“I was so close.”',no:'“Two left. I got away.”'},
    {n:'Shutout',w:84,l:56,p:.25,t:'I’ll win before you play a card.',do:'One card from your opponent and it’s over.',yes:'“Impossible.”',no:'“I just stole your Jacks.”'}];
  const N=C.length-1,{RANKS,HAND}=DOP;
  let k,p,vow,F,busy,S,refit,run=0;
  const later=(f,ms)=>{const me=run;alive(a,()=>{if(me==run)f()},D(ms))},live=q=>$$('i:not(.gone,.slot)',F[q]);
  const face=c=>c=='♥'?'<b>Q<br>♥</b>':`<b>${c}</b>`,make=(c,cls='')=>{const e=document.createElement('i');e.className=cls;if(c){e.dataset.c=c;e.innerHTML=face(c)}return e};
  /* both hands are fans, yours at the bottom and theirs across the table. Every card finds its place again when one leaves */
  const spread=q=>{const L=live(q),n=L.length,up=q=='me'?-1:1,step=Math.min(3.2,F.arc/Math.max(1,n-1));
    L.forEach((e,i)=>{const t=(i-(n-1)/2)*step;e.style.zIndex=i;e.style.setProperty('--n',L.length>1?i/(L.length-1):.5);e.style.transform=`rotate(${-t*up}deg) translateY(${e.classList.contains('up')?up*F.h*.24:0}px)`});
    $(`.lab.${q} span`,a).textContent=(q=='me'?n?'You, ':'You’re out':'Your opponent, ')+(n||q=='op'?`${n} card${n==1?'':'s'}`:'')};
  const gone=(q,L)=>{const y=q=='me'?-1:1;L.forEach((e,i)=>{e.classList.add('gone');e.style.transitionDelay=RM.matches?'0s':i*35+'ms';e.style.transform+=` translateY(${y*F.h*.9}px)`;setTimeout(()=>e.remove(),D(700))});spread(q)};
  const put=(q,c,cls='up')=>{const e=make(q=='me'?c:'',cls),after=q=='me'?live(q).find(x=>RANKS.indexOf(x.dataset.c)>RANKS.indexOf(c)):null;F[q].insertBefore(e,after||null);const y=q=='me'?-1:1;if(!RM.matches)e.animate([{translate:`0 ${y*F.h*1.6}px`,opacity:0},{translate:'0 0',opacity:1}],{duration:520,easing:'cubic-bezier(.3,1.25,.4,1)'});spread(q)};
  /* the empty places stay visible, so you see how much is gone */
  const slots=()=>HAND.map(()=>make('','slot')),slot=()=>[F.op,F.me].forEach((f,u)=>$$('.slot',f).forEach((e,i,L)=>e.style.transform=`rotate(${(i-(L.length-1)/2)*Math.min(3.2,F.arc/(L.length-1))*(u?1:-1)}deg)`));
  /* the bid comes before the first card is played, so both hands stay full until you prove it. What the promise is about stands up */
  const hands=()=>{F.op.replaceChildren(...slots(),...HAND.map(()=>make()));F.me.replaceChildren(...slots(),...HAND.map(c=>make(c)));slot();if(k==1)live('me').slice(0,2).forEach(e=>e.classList.add('up'));if(k==3)F.me.lastChild.classList.add('up');spread('op');spread('me');
    vow.textContent=C[k].n;$('.lab.op b',a).textContent=`+${C[k].l} if it breaks`;$('.lab.me b',a).textContent=`+${C[k].w} if it holds`};
  /* the fans take their share of the height, the promise gets the rest */
  const sizes=()=>{const W=F.op.clientWidth,H=a.clientHeight,h=Math.min(W*.16,H*(F.op.offsetLeft>40?.25:.155),92),w=h*.68;F.h=h;const r=Math.max(h*4,W*(F.op.offsetLeft>40?1.3:1.9));
    /* the arc is as wide as the room allows */
    F.arc=2*Math.asin(Math.min(.6,(W/2-w*.62)/(r+h)))*180/Math.PI;a.style.setProperty('--h',h+'px');a.style.setProperty('--r',r+'px');a.style.setProperty('--sag',(r+h)*(1-Math.cos(F.arc*Math.PI/360))+w*.12+'px');
    const t=document.createElement('p'),top=p.parentNode,room=H-(F.op.offsetLeft>40?0:[...a.children].reduce((n,e)=>n+(e==top?0:e.offsetHeight),0))-vow.offsetHeight-22,X=top.clientWidth;t.className='txt grow';t.style.cssText=`position:absolute;left:0;top:0;width:${X}px;visibility:hidden`;top.append(t);
    S=C.map(c=>{t.textContent=`“${c.t}”`;let f=18;for(let s=f;s<220;s+=2){t.style.fontSize=s+'px';if(t.scrollWidth>X+1||t.offsetHeight>room)break;f=s}return f});t.remove();for(let i=N-1;i>=0;i--)S[i]=Math.min(S[i],S[i+1]*.97)};
  const show=()=>{p.style.fontSize=S[k]+'px'};
  const start=()=>{run++;k=0;busy=false;theirs(box,false);a.innerHTML='<div class="fan op"></div><p class="lab op"><span>&nbsp;</span><b></b></p><div class="top"><p class="cn"></p><p class="txt grow"></p></div><p class="lab me"><span>&nbsp;</span><b></b></p><div class="fan me"></div>';p=$('.txt',a);vow=$('.cn',a);F={op:$('.fan.op',a),me:$('.fan.me',a)};vow.textContent=C[0].n;sizes();sizes();hands();p.textContent=`“${C[0].t}”`;refit=()=>{sizes();sizes();show();slot();spread('op');spread('me')};show();say(box,'“Winning isn’t enough.”','Prove it',prove,'Tap to promise more.')};
  const more=()=>{if(busy)return;if(k==N){if($('.fan',a)){jolt(box);say(box,'There’s nothing bolder than Shutout.','Prove it',prove)}return}
    if(!$('.fan',a))return;const f=S[k];run++;k++;p.textContent=`“${C[k].t}”`;show();hands();if(!RM.matches)p.animate([{transform:`scale(${f/S[k]*.85})`},{transform:'none'}],{duration:460,easing:SPRING});jolt(box);say(box,'','Prove it',prove,C[k].do)};
  /* a real hand is played, card by card. What your opponent plays turns face up */
  const lay=(q,c)=>{const L=live(q),E=q=='me'?[...c].map(x=>L.splice(L.findIndex(e=>e.dataset.c==x),1)[0]):L.slice(0,c.length);if(q=='op')E.forEach((e,i)=>{e.dataset.c=c[i];e.innerHTML=face(c[i])});gone(q,E)};
  let two='';
  const prove=()=>{if(busy)return;busy=true;run++;const g=DOP.find(k,Math.random()<C[k].p),T=g.T;two=k==4&&g.op<2?g.op?'“One left. I got away.”':C[0].no:'';hands();say(box,'“Go on, then.”');let wait=700,i=0;
    if(g.got.me.length){later(()=>{g.got.op.forEach(()=>put('op'));g.got.me.forEach(c=>put('me',c))},250);wait=1100}
    const next=()=>{if(i==T.length)return later(()=>g.win?won(g.op):burst(g.me),g.win?450:350);const{q,c,take}=T[i++];if(c)lay(q,c);
      /* the Aces leave, and what they took comes over */
      if(take){later(()=>[...take].forEach(x=>put(q,x)),120);say(box,q=='me'?(take.length==2?'“Hey, my pair!”':'“Hey, my cards!”'):k==5?'':'“I’ll take those.”');return later(next,850)}
      const near=Math.max(0,1-(T.length-i)/4);if(near&&!RM.matches)p.animate([0,1,-1,1,-1,0].map(d=>({transform:`translate(${d*near*5}px,${-d*near*2}px) rotate(${d*near*.7}deg)`})),{duration:260,iterations:2});
      later(next,c?420+near*520:200)};later(next,wait)};
  const total=(base,cards,whose)=>[base+(k==5?0:Math.min(cards,base)),k==5?'':` ${base}, plus ${Math.min(cards,base)} for ${whose} cards.`];
  const won=o=>{const c=C[k],[n,t]=total(c.w,o,'their');refit=verdict(box,a,true,'+'+n,'Points for you',[],'',c.yes+t,'Promise again',start)};
  const burst=m=>{const c=C[k],[n,t]=total(c.l,m,'your'),A=a.getBoundingClientRect(),X=A.left+A.width/2,Y=A.top+A.height*.45;say(box,two||c.no);p.innerHTML=p.textContent.split(' ').map(word).join(' ');jolt(box);
    if(!RM.matches)[...$$('i',p),...live('op'),...live('me')].forEach(e=>{const b=e.getBoundingClientRect(),dx=b.left+b.width/2-X,dy=b.top+b.height/2-Y,d=Math.hypot(dx,dy)||1,f=innerWidth*.5+innerHeight*.5+Math.random()*300,at=e.style.transform||'rotate(0deg)';e.animate([{transform:`translate(0px,0px) ${at}`,opacity:1,easing:'cubic-bezier(.3,.35,.8,.9)'},{transform:`translate(${dx/d*f}px,${dy/d*f}px) ${at} rotate(${(Math.random()-.5)*720}deg) scale(${1+Math.random()*1.6})`,opacity:1,offset:.99},{transform:`translate(${dx/d*f}px,${dy/d*f}px) ${at}`,opacity:0}],{duration:1300,fill:'both'})});
    later(()=>{refit=verdict(box,a,false,'+'+n,'Points for your opponent',[],'',(two||c.no)+t,'Promise again',start)},1050)};
  a.onclick=more;keys(a,'Breakaway. I’ll win. Press Enter to promise more.',{Enter:more,' ':more});start();
  return()=>refit()}
});

/* Until it is touched, a sentence moves twice the way it wants to be moved. */
const HINT={
  knocklin:[['.g',[{transform:'none'},{transform:'translateY(.08em) scale(.95)',offset:.4},{transform:'none'}],500]],
  jugglin:[['.fool',[{transform:'none'},{transform:'translate(-.12em,-.16em) rotate(-5deg)',offset:.4},{transform:'translate(.04em,.02em) rotate(1deg)',offset:.75},{transform:'none'}],750]],
  grapplin:[['.key',[{transform:'none'},{transform:'translate(-.3em,-.12em) rotate(-6deg)',offset:.45},{transform:'none'}],800]],
  peelin:[['.queen',[{transform:'none'},{transform:'translateY(-.1em)',offset:.3},{transform:'rotate(3deg)',offset:.55},{transform:'rotate(-2deg)',offset:.75},{transform:'none'}],800]],
  dopplin:[['.txt',[{transform:'none'},{transform:'scale(1.07)',offset:.5},{transform:'none'}],800]]};
const hint=(box,g)=>{if(RM.matches||!HINT[g])return;[1300,6500].forEach(t=>setTimeout(()=>{if(!box.isConnected||box.classList.contains('on')||scrollY>80)return;HINT[g].forEach(([q,k,d])=>{const e=$('.act '+q,box);if(e)e.animate(k,{duration:d,easing:'ease-in-out'})})},t))};

/* Until it is touched, the first line sits right under the sentence it is about. Then it moves
   down to its place below the action, where the other player answers. */
const near=box=>{const f=$('.foot',box),p=$('p',f),t=$('.act .txt',box);if(!t||box.classList.contains('on')||$('.c,.cn',box))return;box.classList.add('near');
  const F=f.getBoundingClientRect(),gap=SAY()*.2+8;p.style.top=Math.min(t.getBoundingClientRect().top+t.offsetHeight+gap-F.top,(F.height-p.offsetHeight)/2)+'px'};
const settle=box=>{if(!box.classList.contains('near'))return;box.classList.remove('near');const p=$('.foot p',box);p.style.top='';if(!RM.matches)p.animate([{opacity:0},{opacity:1}],{duration:350,easing:'ease-out'})};

/* The page comes with the sentence as plain text; here it starts to play. */
const opening=()=>{const box=$('.stage[data-play]');if(!box)return;const g=box.dataset.play;if(!PLAY[g])return;
  const draw=PLAY[g](box);near(box);hint(box,g);
  const on=e=>{if(!e.target.closest('.bar,.ess')){box.classList.add('on');settle(box)}};
  box.addEventListener('pointerdown',on,true);box.addEventListener('keydown',e=>{if(e.key!='Tab')on(e)},true);
  let w=innerWidth,h=box.offsetHeight,t;addEventListener('resize',()=>{if(innerWidth==w&&box.offsetHeight==h)return;w=innerWidth;h=box.offsetHeight;clearTimeout(t);t=setTimeout(()=>{draw&&draw();near(box)},90)})};

/* The deck: the cards you don't need leave once, and a tap on a card says what it does. */
const SUITS={s:'Spades',h:'Hearts',d:'Diamonds',c:'Clubs'};
const deck=()=>{const d=$('.deck');if(!d)return;const pack=$('.pack',d),cards=$$('.pc',pack),L=$$('.picks li',d),B=L.map(l=>$('.pick',l));d.classList.add('js');
  const place=change=>{const o=cards.map(c=>c.getBoundingClientRect());change();if(RM.matches)return;cards.forEach((c,n)=>{const q=c.getBoundingClientRect();if(q.left!=o[n].left)c.animate([{transform:`translate(${o[n].left-q.left}px,${o[n].top-q.top}px)`},{transform:'none'}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'})})};
  const pick=n=>{const m=B[n].dataset.m.split(' '),order=B[n].dataset.order||'';L.forEach((l,k)=>{l.classList.toggle('now',k==n);B[k].setAttribute('aria-pressed',k==n)});
    cards.forEach(c=>c.classList.toggle('hit',m.includes(c.dataset.c)&&!c.classList.contains('box')));
    if(order!=(pack.dataset.order||''))place(()=>pack.dataset.order=order);
    const t=$('.is-trump',d);if(t)t.textContent=SUITS[order]?SUITS[order]+' are trump':''};
  B.forEach((b,n)=>b.onclick=()=>pick(n));
  pack.onclick=e=>{const c=e.target.closest('.pc');if(!c)return;const n=B.findIndex(b=>b.dataset.m.split(' ').includes(c.dataset.c));if(n>=0&&!c.classList.contains('box'))pick(n)};
  const first=B.findIndex(b=>!b.dataset.order);pick(first);
  if(!RM.matches&&$('.box',pack)){pack.classList.add('whole');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();setTimeout(()=>pack.classList.remove('whole'),450)}},{threshold:.6}).observe(pack)}};
/* The front page: each variant's name does its one move when you get to it. */
const moves=()=>{if(RM.matches||!window.IntersectionObserver)return;const io=new IntersectionObserver(L=>L.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.remove('wait')}}),{threshold:.6,rootMargin:'0px 0px -18% 0px'});
  $$('#other-games h3,#about .lead').forEach(e=>{if(!$('[class^=act-],.tips',e)||e.getBoundingClientRect().top<innerHeight*.5)return;e.classList.add('wait');io.observe(e)})};
Promise.all(['800 20px Archivo','400 20px Mogi'].map(f=>document.fonts.load(f))).then(opening,opening);deck();moves();
