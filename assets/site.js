'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const gallery = $('#reel'), chart = $('#chart');
const two = number => String(number).padStart(2,'0');
const langKey = 'parkour-language';
let language = 'en', filter = 0, slide = 0, unit = 'percent';
try { if (localStorage.getItem(langKey)==='zh') language='zh'; } catch {}
const t = (en,zh) => language==='zh' ? zh : en;
const categories = [
  ['All','全部'], ['Vaults','腾越'], ['Jumps & steps','跳跃与踏步'], ['Climbs & rolls','攀爬与翻滚']
];
// One stereo layout per MP4. Both halves share every 20 ms simulation step.
// "az" is clockwise from screen-right on a top-down view. Velocities are in m/s.
const timings = {
  "speed": {
    "duration": 4.6,
    "mode": 3,
    "events": [
      {
        "time": 0.62,
        "az": 16.68,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 2.12,
        "az": -159.6,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 3.62,
        "az": -26.99,
        "norm": 0.5,
        "z": 0.0
      }
    ]
  },
  "ascent": {
    "duration": 4.8,
    "mode": 2,
    "events": [
      {
        "time": 0.38,
        "az": -151.84,
        "norm": 1.166,
        "z": -0.125
      },
      {
        "time": 2.62,
        "az": -22.99,
        "norm": 0.705,
        "z": 0.048
      },
      {
        "time": 4.32,
        "az": 149.44,
        "norm": 0.709,
        "z": 0.189
      }
    ]
  },
  "gap": {
    "duration": 7.2,
    "mode": 1,
    "events": [
      {
        "time": 0.38,
        "az": -53.91,
        "norm": 0.554,
        "z": -0.175
      },
      {
        "time": 2.3,
        "az": -82.19,
        "norm": 0.431,
        "z": -0.069
      },
      {
        "time": 3.52,
        "az": 158.31,
        "norm": 0.224,
        "z": -0.119
      },
      {
        "time": 5.22,
        "az": 13.28,
        "norm": 0.566,
        "z": 0.102
      },
      {
        "time": 6.7,
        "az": 3.9,
        "norm": 0.549,
        "z": -0.075
      }
    ]
  },
  "cat": {
    "duration": 3.6,
    "mode": 2,
    "events": [
      {
        "time": 0.98,
        "az": 23.24,
        "norm": 0.935,
        "z": -0.244
      },
      {
        "time": 2.16,
        "az": 21.08,
        "norm": 1.323,
        "z": 0.099
      }
    ]
  },
  "step": {
    "duration": 4.0,
    "mode": 1,
    "events": [
      {
        "time": 1.32,
        "az": -3.72,
        "norm": 0.2,
        "z": 0.18
      },
      {
        "time": 2.86,
        "az": -44.38,
        "norm": 0.505,
        "z": -0.029
      }
    ]
  },
  "roll": {
    "duration": 7.2,
    "mode": 3,
    "events": [
      {
        "time": 0.48,
        "az": 90.91,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 1.98,
        "az": -43.2,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 3.48,
        "az": -106.7,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 4.98,
        "az": -102.47,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 6.48,
        "az": 87.29,
        "norm": 0.5,
        "z": 0.0
      }
    ]
  },
  "dash": {
    "duration": 3.8,
    "mode": 2,
    "events": [
      {
        "time": 0.82,
        "az": 25.92,
        "norm": 1.05,
        "z": -0.374
      },
      {
        "time": 2.26,
        "az": 6.43,
        "norm": 0.887,
        "z": 0.035
      }
    ]
  },
  "hurdle": {
    "duration": 3.2,
    "mode": 2,
    "events": [
      {
        "time": 1.62,
        "az": -6.68,
        "norm": 0.326,
        "z": -0.132
      }
    ]
  },
  "climb": {
    "duration": 6.4,
    "mode": 3,
    "events": [
      {
        "time": 0.86,
        "az": -36.77,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 2.36,
        "az": -63.46,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 3.86,
        "az": -87.97,
        "norm": 0.5,
        "z": 0.0
      },
      {
        "time": 5.36,
        "az": 169.69,
        "norm": 0.5,
        "z": 0.0
      }
    ]
  }
};
const clips = [
  {id:'speed', name:['Speed vault','快速腾越'], group:1,
    read:['Both clear the box. After the second push, the baseline tumbles on landing. Our robot runs on.','两边都越过了箱子。第二次推扰后，基线在落地时摔倒，我们的机器人继续跑动。']},
  {id:'gap', name:['Linked jumps','连续跳台'], group:2,
    read:['The baseline gets back up but misses the next platforms. Our robot stays on the approach line and links both jumps.','基线摔倒后重新起身，但偏离了后续跳台。我们的机器人沿原路线连续起跳。']},
  {id:'ascent', name:['94 cm climb','94 cm 攀爬'], group:3,
    read:['Both reach the top. The baseline falls off the far edge. Our robot finds its footing on the platform.','两边都爬上了高台。基线从另一侧跌落，我们的机器人在台面站稳。']},
  {id:'cat', name:['Cat vault','猫跳腾越'], group:1,
    read:['Watch the approach from above. The baseline runs past the side of the box. Our robot crosses it.','从上方观察助跑路线。基线从箱子旁边跑过，我们的机器人越过了箱子。']},
  {id:'step', name:['Raised walkway','台阶穿越'], group:2,
    read:['Both reach the walkway. Compare where the feet land at the far edge after the second push.','两边都踏上了台阶。注意第二次推扰后，两边离开台阶时的落脚位置。']},
  {id:'roll', name:['Drop and roll','高台落地翻滚'], group:3,
    read:['The baseline slips back during the climb. Our robot reaches the top, rolls on landing and gets back up.','攀爬时基线滑落。我们的机器人爬上高台，落地后翻滚起身。']},
  {id:'dash', name:['Dash vault','坐撑腾越'], group:1,
    read:['Both cross the box. Watch how the two robots place their feet as they return to a run.','两边都翻过了箱子。注意落地后重新跑动时，两边的落脚位置。']},
  {id:'hurdle', name:['Hurdle clearance','跨栏'], group:2,
    read:['The push arrives just as the legs clear the hurdle. Both robots land and keep running.','双腿刚越过栏板时受到推扰。两边均顺利落地并继续奔跑。']},
  {id:'climb', name:['76 cm climb','76 cm 攀爬'], group:3,
    read:['The robots climb side by side. As they stand, the baseline tips backwards while our robot stays on top.','攀爬阶段两边动作接近。起身时基线向后倾倒，我们的机器人留在台面上。']}
].map(item=>({...item,...timings[item.id]}));
const modes = [['No push','无推扰'], ['Six-axis · 0.5','六轴 · 0.5'], ['Six-axis · 1.0','六轴 · 1.0'], ['Horizontal · 0.5 m/s','水平 · 0.5 m/s']];
const featured = ['speed','hurdle','gap'].map(id=>clips.find(item=>item.id===id));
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
  $$('.clip').forEach((el,index)=>el.hidden=!!filter && clips[index].group!==filter);
}
function drawGallery() {
  $('#categories').replaceChildren(...categories.map((label,i)=>{
    const button = document.createElement('button');
    button.dataset.filter=i;
    button.setAttribute('aria-controls','reel');
    button.innerHTML=t(...label)+'<sup>'+clips.filter(x=>!i || x.group===i).length+'</sup>';
    button.onclick=()=>setCategory(i);
    return button;
  }));
  gallery.replaceChildren(...clips.map((item,i)=>{
    const card=document.createElement('button');
    card.className='clip';
    card.dataset.id=item.id;
    card.setAttribute('aria-label',playLabel(item)+', '+t(...modes[item.mode])+', '+item.duration+t(' seconds',' 秒'));
    card.innerHTML='<span class="cover"><img src="'+media(item)+'.webp" width="1152" height="648" loading="'+(i<3?'eager':'lazy')+'" alt=""><span class="play-dot">'+mark+'</span><span class="duration mono">'+item.duration.toFixed(1)+' s</span></span>'+
      '<span class="copyline"><strong>'+t(...item.name)+'</strong><span>'+t(...modes[item.mode])+'</span></span>';
    card.onclick=()=>openPlayer(item,visible());
    return card;
  }));
  setCategory(filter);
}
const player=$('#player'), film=$('#film'), events=$('#events');
let queue=[], current=0, rate=1;
const filmArea=$('.viewport'), seek=$('#seek');
const togglePlay=$('#toggle-play');
let total=1, resume=false;
film.controls=false;
function setupControls(item) {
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
seek.onpointerdown=()=>{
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
function selectClip(delta) {
  current=(current+delta+queue.length)%queue.length;
  const item=queue[current];
  film.pause();
  setupControls(item);
  film.poster=media(item)+'.webp';
  film.src=media(item)+'.mp4';
  film.defaultPlaybackRate=rate;
  film.playbackRate=rate;
  film.setAttribute('aria-label',t(...item.name)+t(' · Baseline left, ours right',' · 左侧基线，右侧我们的方法'));
  $('#player-title').textContent=t(...item.name);
  $('#player-info').textContent=[t(...categories[item.group]),t(...modes[item.mode]),item.duration.toFixed(1)+' s'].join('   /   ');
  $('#pos').textContent=two(current+1)+' / '+two(queue.length);
  $('.timebox').hidden=!item.events.length;
  $('#observation').textContent=t(...item.read);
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
  play();
}
let frame;
function markPush(){
  const elapsed=film.currentTime;
  syncClock(elapsed);
  if(!queue.length)return;
  queue[current].events.forEach((push,i)=>{
    const active=elapsed+0.0001>=push.time && elapsed<push.time+.5;
    events.children[i]?.classList.toggle('active',active);
  });
}
function tick(){
  if(!player.open || film.paused)return;
  markPush();
  frame=requestAnimationFrame(tick);
}
film.onplaying=()=>{cancelAnimationFrame(frame);tick();};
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
  cancelAnimationFrame(frame);
  film.pause();
  film.removeAttribute('src'); film.removeAttribute('poster'); film.load();
  rate=1; setPress('[data-speed]','speed',rate);
});
player.addEventListener('keydown',event=>{
  if(event.target===seek)return;
  if(event.key===',' || event.key==='.'){
    event.preventDefault();selectFrame(Number(seek.value)+(event.key===','?-1:1));return;
  }
  if(event.code==='Space' && (event.target===player || event.target===$('#dismiss'))){event.preventDefault();togglePlay.click();return;}
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();selectClip(event.key==='ArrowLeft'?-1:1);
  }
});
// Conditions, paired completion counts, and 95% clip bootstrap limits (percentage points).
const rows = [
  [['No push','无推扰'],491,498,-.90,3.60],
  [['Horizontal · 0.5 m/s','水平 · 0.5 m/s'],362,360,-3.60,2.88],
  [['Horizontal · 1.0 m/s','水平 · 1.0 m/s'],125,142,.36,5.77],
  [['Six-axis · 0.5','六轴 · 0.5'],430,426,-3.60,2.16],
  [['Six-axis · 1.0','六轴 · 1.0'],252,244,-5.41,2.34],
  [['Overall','全部条件'],1660,1670,-1.08,1.87]
];
const sign = n => (n>0?'+':'')+n.toFixed(2).replace('-','−');
function drawResults() {
  const titles=[t('Condition','条件'),t('Base','基线'),t('Residual','残差'),t('Δ (pp)','Δ (百分点)'),'<div><span>−6</span><span>0</span><span>+6</span></div>',t('95% CI (pp)','95% 置信区间')];
  const table=rows.map(([label,base,res,lo,hi],i)=>{
    const total=i===rows.length-1?2775:555;
    const value=n=>unit==='percent'?(100*n/total).toFixed(2)+'%':n.toLocaleString('en-US');
    const delta=100*(res-base)/total;
    const limits='['+sign(lo)+', '+sign(hi)+']';
    const style='--l:'+((lo+6)/12*100)+'%;--w:'+((hi-lo)/12*100)+'%;--mid:'+((delta+6)/12*100)+'%';
    return '<tr'+(i===2?' class="emphasis"':'')+'><th scope="row">'+t(...label)+'<span class="small-ci">'+t('95% CI','95% 置信区间')+'</span></th>'+
      '<td>'+value(base)+'</td><td>'+value(res)+'</td><td>'+sign(delta)+'<span class="small-ci">'+limits+'</span></td>'+
      '<td class="plot-cell" aria-hidden="true"><div class="plot" style="'+style+'"></div></td><td class="ci">'+limits+'</td></tr>';
  }).join('');
  chart.innerHTML='<table aria-label="'+t('Paired course completion','配对试验完赛结果')+'"><thead><tr>'+titles.map((title,j)=>'<th scope="col"'+(j===4?' class="plothead" aria-hidden="true"':'')+'>'+title+'</th>').join('')+'</tr></thead><tbody>'+table+'</tbody></table>';
  setPress('[data-unit]','unit',unit);
}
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
  document.title=t(originalTitle,'潜变量与关节残差控制下的人形机器人跑酷推扰恢复');
  $$('[data-zh]').forEach(el=>{if(!el.dataset.en)el.dataset.en=el.textContent;el.textContent=t(el.dataset.en,el.dataset.zh);});
  $$('[data-label]').forEach(el=>{if(!el.dataset.original)el.dataset.original=el.getAttribute('aria-label');el.setAttribute('aria-label',t(el.dataset.original,el.dataset.label));});
  setPress('[data-lang]','lang',language);
  feature();drawGallery();drawResults();
}
$$('[data-lang]').forEach(btn=>btn.onclick=()=>{
  language=btn.dataset.lang;
  try { localStorage.setItem(langKey,language); } catch {}
  translate();
});
translate();

