'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const gallery = $('#reel'), chart = $('#chart');
const two = number => String(number).padStart(2,'0');
const langKey = 'guard-language';
let language = 'en', filter = 0, slide = 0, unit = 'percent';
try { if (localStorage.getItem(langKey)==='zh') language='zh'; } catch {}
const t = (en,zh) => language==='zh' ? zh : en;
const {clips, categories, leads, performanceRows, routeRows, transitions} = guardStudy;
const modes = [['No push','无推扰'], ['Six-axis · 0.5','六轴 · 0.5'], ['Six-axis · 1.0','六轴 · 1.0'], ['Horizontal · 0.5 m/s','水平 · 0.5 m/s'], ['Horizontal · 1.0 m/s','水平 · 1.0 m/s']];
const featured = leads.map(id=>clips.find(item=>item.id===id));
const mark = '<svg aria-hidden="true" viewBox="0 0 24 24" class="i"><path fill="currentColor" stroke="none" d="M6 3.9c0-.8.9-1.24 1.6-.82l13 8.1c.6.37.6 1.27 0 1.64l-13 8.1a1.04 1.04 0 0 1-1.6-.82Z"/></svg>';
const media = item => 'media/'+item.id;
const visible = () => clips.filter(item=>!filter || item.group===filter);
const playLabel = item => t('Play ','播放')+t(...item.name);
const setPress = (selector,key,value) => $$(selector).forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset[key]===String(value))));
function feature(delta=0) {
  slide = (slide + delta + featured.length) % featured.length;
  const item = featured[slide], name=t(...item.name);
  const image = $('#lead-image');
  image.src = 'media/sequence-'+item.id+'.webp';
  image.alt = t('A sequence of G1 poses during the '+name.toLowerCase(),'宇树 G1 的连续动作，'+name);
  $('#stills').setAttribute('aria-label',playLabel(item));
  $('#lead-title').textContent = name;
  $('#lead-index').textContent = two(slide+1);
  $$('.strips i').forEach((el,n)=>el.classList.toggle('on',n===slide));
}
$('#lead-prev').onclick = ()=>feature(-1);
$('#lead-next').onclick = ()=>feature(1);
$('#feature-play').onclick = $('#stills').onclick = ()=>openPlayer(featured[slide],clips);
function setCategory(id) {
  filter=id;
  setPress('[data-filter]','filter',id);
  $$('.series').forEach((el,index)=>el.hidden=!!filter && index+1!==filter);
}
function drawGallery() {
  $('#categories').replaceChildren(...categories.map((label,i)=>{
    const button = document.createElement('button');
    button.dataset.filter=i;
    button.setAttribute('aria-controls','reel');
    button.innerHTML=t(...label)+'<sup>'+clips.filter(x=>!i || x.group===i).length+'</sup>';
    button.onclick=()=>{
      const pinned=gallery.getBoundingClientRect().top<0;
      setCategory(i);
      if(pinned)$('#simulations').scrollIntoView({block:'start',behavior:'instant'});
    };
    return button;
  }));
  const groups=categories.slice(1).map((label,i)=>{
    const section=document.createElement('section');
    section.className='series';
    section.setAttribute('aria-labelledby','family-'+i);
    const title=i===0?t('Clean runs','无推扰路线'):i===5?t('Multi-obstacle courses','连续障碍路线'):t(...label);
    section.innerHTML='<h3 id="family-'+i+'">'+title+'</h3><div class="samples"></div>';
    return section;
  });
  gallery.replaceChildren(...groups);
  clips.forEach((item,i)=>{
    const card=document.createElement('button');
    card.className='clip';
    card.dataset.id=item.id;
    card.setAttribute('aria-label',playLabel(item)+', '+t(...modes[item.mode])+', '+item.duration+t(' seconds',' 秒'));
    card.innerHTML='<span class="cover"><img src="'+media(item)+'.webp" width="1152" height="648" loading="'+(i<3?'eager':'lazy')+'" alt=""><span class="play-dot">'+mark+'</span><span class="duration mono">'+item.duration.toFixed(1)+' s</span></span>'+
      '<span class="copyline"><strong>'+t(...item.name)+'</strong><span>'+t(...modes[item.mode])+'</span></span>';
    card.onclick=()=>openPlayer(item,visible());
    groups[item.group-1].lastElementChild.append(card);
  });
  setCategory(filter);
}
const player=$('#player'), film=$('#film'), events=$('#events');
let queue=[], current=0, rate=1;
const filmArea=$('.viewport'), seek=$('#seek');
const togglePlay=$('#toggle-play');
let total=1, resume=false;
film.controls=false;
// Recorded GUARD weights at the same control step as each displayed pose.
const weights=$('#weights'), weightsButton=$('#weights-toggle'), traceSeek=$('#trace-seek');
const weightValues=$$('.weight-values output');
let trace=[];
function plotWeights(item) {
  trace=item.weights;
  const end=trace.length-1;
  traceSeek.max=String(end);
  $('#trace-end').textContent=(end/50).toFixed(2)+' s';
  const coord=i=>(1000*i/end).toFixed(3);
  const lines=['alpha','beta'].map((name,j)=>{
    const d=trace.map((w,i)=>coord(i)+','+((1-w[j])*100).toFixed(3)).join(' ');
    return '<polyline class="'+name+'" points="'+d+'" />';
  });
  const stamps=item.events.map(push=>'<path d="M'+coord(Math.round(push.time*50))+' 0v100" class="impact"/>');
  $('#trace-svg').innerHTML='<path class="ticks" d="M0 0h1000M0 50h1000M0 100h1000"/>'+stamps.join('')+lines.reverse().join('');
  syncWeights(0);
}
function syncWeights(index) {
  if(weights.hidden||!trace[index])return;
  const label=(index/50).toFixed(2)+' s';
  $('#trace-clock').textContent=label;
  traceSeek.value=String(index);
  traceSeek.setAttribute('aria-valuetext',label);
  $('.trace-cursor').style.left=(100*index/(trace.length-1))+'%';
  weightValues.forEach((el,j)=>el.value=trace[index][j].toFixed(2));
}
weightsButton.onclick=()=>{
  weights.hidden=!weights.hidden;
  weightsButton.setAttribute('aria-expanded',String(!weights.hidden));
  syncWeights(Number(seek.value));
};
traceSeek.oninput=()=>selectFrame(Number(traceSeek.value));
traceSeek.onpointerdown=()=>film.pause();

function setupControls(item) {
  plotWeights(item);
  const clean=!item.events.length;
  $('#weight-note span').hidden=clean;
  if(!$('#clean-note')) {
    const note=document.createElement('span');
    note.id='clean-note';
    $('#weight-note').append(note);
  }
  const cleanNote=$('#clean-note');
  cleanNote.hidden=!clean;
  cleanNote.textContent=trace.some(([a,b])=>a>0||b>0)
    ? t('There is no external push. GUARD briefly reacts to the robot’s own motion.','这段没有外加推扰。GUARD 对机器人自身的运动做出了短暂响应。')
    : t('There is no external push. Both correction weights stay at zero throughout the clip.','这段没有外加推扰。两类修正的权重始终为零。');
  total=Math.round(item.duration*50);
  seek.max=String(total-1);
  seek.value='0';
  $('#pips').replaceChildren(...item.events.map(push=>{
    const pip=document.createElement('i');
    pip.style.left=100*push.time*50/(total-1)+'%';
    return pip;
  }));
  $$('.transport button').forEach(b=>b.title=b.getAttribute('aria-label'));
  syncClock(0);
}
function syncClock(seconds=film.currentTime) {
  const index=Math.min(total-1,Math.max(0,Math.floor(50*seconds+0.00001)));
  seek.value=String(index);
  $('.slider').style.setProperty('--filled',(index*100/(total-1))+'%');
  $('.clock').textContent=(index/50).toFixed(2)+' s';
  seek.setAttribute('aria-valuetext',$('.clock').textContent);
  syncWeights(index);
}
function indicatePlaying(){
  togglePlay.classList.toggle('playing',!film.paused);
  const label=film.paused?t('Play','播放'):t('Pause','暂停');
  togglePlay.setAttribute('aria-label',label);
  togglePlay.title=label;
}
function selectFrame(i){
  film.pause();
  const f=Math.max(0,Math.min(total-1,i));
  film.currentTime=(f+.02)/50;
  syncClock(f/50);
  markPush();
}
seek.onpointerdown=(e)=>{
  seek.setPointerCapture(e.pointerId);
  resume=!film.paused;
  film.pause();
};
seek.oninput=()=>selectFrame(Number(seek.value));
seek.onpointerup=seek.onpointercancel=()=>{if(resume)play();resume=false;};
togglePlay.onclick=film.onclick=()=>film.paused?play():film.pause();
$('#back-step').onclick=()=>selectFrame(Number(seek.value)-1);
$('#forward-step').onclick=()=>selectFrame(Number(seek.value)+1);
$('#enlarge').onclick=async()=>{
  try {
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(filmArea.requestFullscreen)await filmArea.requestFullscreen();
    else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();
    else film.controls=true;
  } catch { if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();else film.controls=true; }
};
film.addEventListener('play',indicatePlaying);
film.addEventListener('pause',indicatePlaying);
film.addEventListener('loadedmetadata',()=>{syncClock();indicatePlaying();});
document.addEventListener('fullscreenchange',()=>{
  const label=document.fullscreenElement?t('Exit full screen','退出全屏'):t('Full screen','全屏');
  $('#enlarge').setAttribute('aria-label',label);$('#enlarge').title=label;
});
function openPlayer(item,list) {
  queue=list; current=queue.indexOf(item);
  if(!player.open) player.showModal();
  selectClip(0);
}
function play() { film.play().catch(()=>{}); }
function selectClip(delta, jump=0, autoplay=true) {
  current=(current+delta+queue.length)%queue.length;
  const item=queue[current];
  film.pause();
  setupControls(item);
  film.poster=media(item)+'.webp';
  film.preload='auto';
  film.onloadedmetadata=()=>{ if(jump>0) { film.currentTime=jump; syncClock(jump); } };
  film.src=media(item)+'.mp4';
  film.defaultPlaybackRate=rate;
  film.playbackRate=rate;
  film.setAttribute('aria-label',t(...item.name)+t(' · Baseline on the left, GUARD on the right',' · 左侧 Baseline，右侧 GUARD'));
  $('#player-title').textContent=t(...item.name);
  $('#film-prev').disabled=$('#film-next').disabled=queue.length<2;
  $('#player-info').textContent=[t(...modes[item.mode]),item.duration.toFixed(1)+'\u00a0s'].join('   /   ');
  $('#pos').textContent=two(current+1)+' / '+two(queue.length);
  $('.timebox').hidden=!item.events.length;
  $('#observation span').textContent=t(...item.read);
  const alt=clips.find(other=>other.id===item.pair);
  const pairButton=$('#paired-run');
  pairButton.hidden=!alt;
  if(alt) {
    pairButton.textContent=alt.mode===0?t('Watch without pushes','观看同路线无推扰演示'):t('Watch with pushes','观看同路线受扰演示');
    pairButton.onclick=()=>{
      const jump=Math.round((film.currentTime + item.offset - alt.offset)*50)/50;
      queue=clips;
      current=queue.indexOf(alt);
      selectClip(0, jump>0&&jump<alt.duration?jump:0, !film.paused);
    };
  }
  events.replaceChildren(...item.events.map((push,i)=>{
    const button=document.createElement('button');
    const label=push.time.toFixed(2)+' s';
    const dir='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" stroke-opacity=".28"/><path d="M6 16h20m-7-7 7 7-7 7" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="2.6" transform="rotate('+push.az+' 16 16)"/></svg>';
    button.innerHTML=dir+'<span><b>'+label+'</b><small>'+push.norm.toFixed(2)+' m/s</small></span>';
    const title=t('Replay push ','回看推扰 ')+(i+1)+' · '+label+' · |Δv| '+push.norm.toFixed(2)+' m/s · Δvz '+push.z.toFixed(2)+' m/s';
    button.title=title;
    button.setAttribute('aria-label',title);
    button.onclick=()=>{film.currentTime=Math.max(0,push.time-.42);play();};
    return button;
  }));
  markPush();
  player.scrollTop=0;
  if(autoplay)play();
}
film.addEventListener('error',()=>{
  if(player.open&&film.getAttribute('src')) {
    $('#observation span').textContent=t('This video could not be loaded. Try another browser or reopen the clip.','视频加载失败，请重新打开短片或换一个浏览器。');
  }
});
let frame;
const precise=typeof film.requestVideoFrameCallback==='function';
function stopFrame(){
 if(frame==null)return;
 if(precise)film.cancelVideoFrameCallback(frame);
 else cancelAnimationFrame(frame);
 frame=null;
}
function markPush(time){
  const elapsed=typeof time==='number'?time:film.currentTime;
  syncClock(elapsed);
  if(!queue.length)return;
  queue[current].events.forEach((push,i)=>{
    const active=elapsed+0.0001>=push.time && elapsed<push.time+.5;
    events.children[i]?.classList.toggle('active',active);
  });
}
function tick(stamp,metadata){
  if(!player.open || film.paused)return;
  markPush(metadata?.mediaTime);
  frame=precise?film.requestVideoFrameCallback(tick):requestAnimationFrame(tick);
}
film.onplaying=()=>{stopFrame();tick();};
film.onseeked=markPush;
film.onpause=markPush;
$$('[data-speed]').forEach(btn=>btn.onclick=()=>{
  rate=Number(btn.dataset.speed);
  film.playbackRate=rate; setPress('[data-speed]','speed',rate);
});
$('#film-prev').onclick=()=>selectClip(-1);
$('#film-next').onclick=()=>selectClip(1);
$('#dismiss').onclick=()=>player.close();
player.addEventListener('click',event=>{
  if(event.target!==player)return;
  const r=player.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)player.close();
});
player.addEventListener('close',()=>{
  stopFrame();
  film.pause();
  film.onloadedmetadata=null;
  film.preload='none';
  film.removeAttribute('src'); film.removeAttribute('poster'); film.load();
  trace=[];
  weights.hidden=true;
  weightsButton.setAttribute('aria-expanded','false');
  rate=1; setPress('[data-speed]','speed',rate);
});
player.addEventListener('keydown',event=>{
  if(event.target===seek||event.target===traceSeek)return;
  if(event.key===',' || event.key==='.'){
    event.preventDefault();selectFrame(Number(seek.value)+(event.key===','?-1:1));return;
  }
  if(event.code==='Space' && (event.target===player || event.target===$('#dismiss'))){event.preventDefault();togglePlay.click();return;}
  if(queue.length>1&&(event.key==='ArrowLeft'||event.key==='ArrowRight')){
    event.preventDefault();selectClip(event.key==='ArrowLeft'?-1:1);
  }
});
// Intervals are paired by entire route, with all conditions and seeds retained.
let breakdown='push';
const sign = n => (n>0?'+':'')+n.toFixed(2).replace('-','−');
const count = n => n.toLocaleString('en-US');
function drawResults() {
  const byTask = breakdown==='route';
  const titles=[byTask?t('Route type','路线类别'):t('Condition','条件'),'Baseline','GUARD',
    t('Δ (pp)','Δ (百分点)'),'<div><span>−5</span><span>0</span><span>+15</span></div>',t('95% CI (pp)','95% 置信区间')];
  const table=(byTask ? routeRows : performanceRows).map(row=>{
    const {label,base,guard,n,interval:[lo,hi]}=row;
    const value=x=>unit==='percent'?(100*x/n).toFixed(2)+'%':count(x);
    const delta=100*(guard-base)/n;
    const limits='['+sign(lo)+', '+sign(hi)+']';
    const style='--l:'+((lo+5)*5)+'%;--w:'+((hi-lo)*5)+'%;--mid:'+((delta+5)*5)+'%';
    const name=t(...label);
    const tone=row.key==='disturbed'?'aggregate':['horiz_1.00','course_basic'].includes(row.key)?'emphasis':'';
    return '<tr class="'+tone+'"><th scope="row">'+name+'</th>'+
      '<td>'+value(base)+'</td><td>'+value(guard)+'</td><td>'+sign(delta)+'</td>'+
      '<td class="plot-cell" aria-hidden="true"><div class="plot" style="'+style+'"></div></td>'+
      '<td class="ci"><span class="small-ci">'+t('95% CI','95% 置信区间')+' </span>'+limits+'</td></tr>';
  }).join('');
  chart.innerHTML='<table aria-label="'+t('Paired course completion','配对试验完赛结果')+'"><thead><tr>'+titles.map((title,i)=>'<th scope="col"'+(i===4?' class="plothead" aria-hidden="true"':'')+'>'+title+'</th>').join('')+'</tr></thead><tbody>'+table+'</tbody></table>';
  const caption=byTask?t(
    'Of 2,220 trials with pushes, 996 used single obstacles, 456 used basic sequences and 768 used hard sequences. ',
    '2,220 次受扰试验中，单项障碍有 996 次，基础组合 456 次，复杂连续路线 768 次。'):t(
    'Each condition includes 555 trials. The four conditions with pushes total 2,220 trials. ',
    '每种条件各 555 次试验，四种受扰条件共 2,220 次。');
  $('#chart-caption').textContent=caption+t(
    'Δ is the completion rate of GUARD minus that of Baseline in percentage points. We estimated 95% confidence intervals from 5,000 paired resamples of whole routes.',
    'Δ 是 GUARD 与 Baseline 的完赛率之差，单位为百分点。95% 置信区间由整条路线配对重采样 5,000 次得到。');
  setPress('[data-unit]','unit',unit);
  setPress('[data-breakdown]','breakdown',breakdown);
}
function drawStability(){
  const head=transitions.map((_,idx)=>'<th scope="col">'+idx+'</th>').join('');
  const cells=transitions.map((row,i)=>{
    const values=row.map((n,j)=>{
      const tone=j>i?'up-count':j<i?'down-count':'equal-count';
      const label=t('Baseline finishes '+i+', GUARD finishes '+j+'. '+n+' combinations.','Baseline 通过 '+i+' 次，GUARD 通过 '+j+' 次。共 '+n+' 组。');
      return '<td class="'+tone+'" title="'+label+'">'+n+'</td>';
    }).join('');
    return '<tr><th scope="row">'+i+'</th>'+values+'</tr>';
  }).join('');
  $('#matrix').innerHTML='<table aria-label="'+t('Completions in three attempts. Rows for Baseline, columns for GUARD.','三次尝试中的完赛数。行表示 Baseline，列表示 GUARD。')+'">'+
    '<thead><tr><th scope="col" class="axes">Baseline ↓</th><th colspan="4" scope="colgroup" class="axes">'+t('GUARD finishes','GUARD 完赛次数')+'</th></tr><tr><th aria-hidden="true"></th>'+head+'</tr></thead><tbody>'+cells+'</tbody></table>';
}
$$('[data-breakdown]').forEach(btn=>btn.onclick=()=>{breakdown=btn.dataset.breakdown;drawResults();});
$$('[data-unit]').forEach(btn=>btn.onclick=()=>{unit=btn.dataset.unit;drawResults();});
const menu=$('.menu');
function showMenu(show){
  menu.setAttribute('aria-expanded',String(show));
  $('nav').classList.toggle('visible',show);
}
menu.onclick=()=>showMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('nav').classList.contains('visible')){showMenu(false);menu.focus();}});
const originalTitle=document.title;
function translate(){
  document.documentElement.lang=t('en','zh-CN');
  document.title=t(originalTitle,'GUARD：基于视觉的人形机器人跑酷抗扰恢复');
  $$('[data-zh]').forEach(el=>{if(!el.dataset.en)el.dataset.en=el.textContent;el.textContent=t(el.dataset.en,el.dataset.zh);});
  $$('[data-label]').forEach(el=>{if(!el.dataset.original)el.dataset.original=el.getAttribute('aria-label');el.setAttribute('aria-label',t(el.dataset.original,el.dataset.label));});
  setPress('[data-lang]','lang',language);
  feature();drawGallery();drawResults();drawStability();displayStudies();
}
$$('[data-lang]').forEach(btn=>btn.onclick=()=>{
  language=btn.dataset.lang;
  try { localStorage.setItem(langKey,language); } catch {}
  translate();
});

// The benchmark, ablations and first-alert runs use different paired trials.
let ablated='fixed',amount='percent',endpoint='course';
const fmtCI = ([lo,hi])=>'['+sign(lo)+', '+sign(hi)+']';
function effects(id,data,scale){
  const rows=data.map((d,i)=>{
    const [lo,hi]=d.ci;
    const position=v=>100*v/scale+'%';
    const s='--right:'+position(d.pct)+';--lo:'+position(lo)+';--width:'+position(hi-lo);
    return '<div class="effect-row" style="'+s+'"><span>'+t(...d.label)+'</span><div class="effect-line" aria-hidden="true"><i></i></div>'+
      '<div class="effect-value">'+d.pct.toFixed(2)+'% <span>['+lo.toFixed(2)+', '+hi.toFixed(2)+']</span></div></div>';
  });
  $(id).innerHTML=rows.join('')+'<div class="effect-axis" aria-hidden="true"><span>0</span><span>'+scale/2+'%</span><span>'+scale+'%</span></div>';
}
function tableStudy(which,rows,other,label,asCounts,axis,highlight){
  const header=[label,other,'GUARD',t('Δ (pp)','Δ (百分点)'),t('95% CI (pp)','95% 置信区间')];
  const cells=rows.map((r,i)=>{
    const x=100*(r.guard-r.other)/r.n;
    const [lo,hi]=r.interval;
    const value=n=>asCounts?count(n):(100*n/r.n).toFixed(2)+'%';
    const text=n=>value(n)+(which==='branch'?'<small>'+count(n)+' / '+count(r.n)+'</small>':'');
    const s='--l:'+50*(lo/axis+1)+'%;--w:'+50*(hi-lo)/axis+'%;--mid:'+50*(x/axis+1)+'%';
    return '<tr'+(highlight===i?' class="important"':'')+'><th scope="row">'+t(...r.label)+(which==='ablation'?'<small>n = '+count(r.n)+'</small>':'')+'</th><td>'+text(r.other)+'</td><td>'+text(r.guard)+'</td><td>'+sign(x)+'</td>'+
      '<td class="ci-chart" aria-hidden="true"><div class="ci-line" style="'+s+'"></div></td>'+
      '<td class="limits"><span>95% CI　</span>'+fmtCI(r.interval)+'</td></tr>';
  }).join('');
  header.splice(4,0,'<div class="ci-axis"><span>−'+axis+'</span><span>0</span><span>+'+axis+'</span></div>');
  $('#'+which+'-table').innerHTML='<table aria-label="'+label+'"><thead><tr>'+header.map((v,i)=>'<th'+(i===4?' class="ci-chart" aria-hidden="true"':' scope="col"')+'>'+v+'</th>').join('')+'</tr></thead><tbody>'+cells+'</tbody></table>';
}
function displayAblations(){
  const fixed=ablated==='fixed';
  tableStudy('ablation',studyChecks.benchmark[ablated],fixed?t('Fixed J₀','固定 J₀'):t('No first offset','去首步'),t('Trials','试验'),amount==='count',8,3);
  $('#ablation-help').textContent=(fixed?t('Fixed J₀ replaces the learned response with its constant matrix. Both models use the same drift estimate. ','固定 J₀ 组只保留响应矩阵的常量部分。两组共用同一偏移估计。'):t('We removed the initial action offset and kept the ongoing feedback. ','去首步组取消首步动作偏置，保留后续反馈。'))+t(
    'Δ is GUARD minus this comparison in percentage points. Weak and strong pushes use scales 0.5 and 1.0. The last three rows group trials with pushes by route type.',
    'Δ 是 GUARD 减去对照组的完赛率差，单位为百分点。弱推为 0.5 档，强推为 1.0 档。末三行按路线类别汇总受扰试验。');
  setPress('[data-ablated]','ablated',ablated);
  setPress('[data-amount]','amount',amount);
}
function displayBranches(){
  tableStudy('branch',studyChecks.alert[endpoint],t('Equal mix','固定等权'),t('Outcome','结局'),false,12,2);
  $('#branch-help').textContent=(endpoint==='course'?t('The two PPO runs disagreed in 63 of the 739 trials with a push and an alert. ','739 组受扰报警中有 63 组 PPO 复跑结果不同。'):t('We could score the next outstanding obstacle in 710 trials. The two PPO runs disagreed in 35. ','710 组可以判定最近尚未通过的障碍，35 组 PPO 复跑结果不同。'))+t(
    'Δ is GUARD minus the equal mix in percentage points. A lower loss rate and a higher rescue rate are better.',
    'Δ 是 GUARD 减去等权混合的差值，单位为百分点。损害率越低越好，挽回率越高越好。');
  setPress('[data-endpoint]','endpoint',endpoint);
}
function displayStudies(){
  effects('#model-effect',studyChecks.model,16);
  effects('#mix-effect',studyChecks.mix,50);
  displayAblations();displayBranches();
}
for(const [key,fn] of Object.entries({ablated:v=>{ablated=v;displayAblations()},amount:v=>{amount=v;displayAblations()},endpoint:v=>{endpoint=v;displayBranches()}})){
  $$('[data-'+key+']').forEach(b=>b.onclick=()=>fn(b.dataset[key]));
}
const tabs=$$('.study-nav [role="tab"]');
function selectStudy(id){
  tabs.forEach(tab=>{
    const active=tab.getAttribute('aria-controls')===id;
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
    $('#'+tab.getAttribute('aria-controls')).hidden=!active;
  });
}
function goStudy(id,scroll){
  selectStudy(id);
  if(location.hash!=='#'+id){
    try { history.replaceState(null,'','#'+id); } catch {}
  }
  if(scroll)$('#results').scrollIntoView({block:'start'});
}
tabs.forEach((tab,i)=>{
  tab.onclick=()=>goStudy(tab.getAttribute('aria-controls'),false);
  tab.onkeydown=ev=>{
    const j={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[ev.key];
    if(j===undefined)return;
    ev.preventDefault();
    const target=tabs[(j+tabs.length)%tabs.length];
    target.click();target.focus({preventScroll:true});
  };
});
$$('.study-link').forEach(a=>a.onclick=ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
  ev.preventDefault();goStudy(a.hash.slice(1),true);$('#tab-'+a.hash.slice(1)).focus({preventScroll:true});
});
function selectedHash(){
  const id=location.hash.slice(1);
  if(tabs.some(el=>el.getAttribute('aria-controls')===id))goStudy(id,true);
  if(id==='results')selectStudy('benchmark');
}
window.addEventListener('hashchange',selectedHash);
translate();
selectedHash();
