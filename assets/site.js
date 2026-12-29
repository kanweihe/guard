'use strict';
(()=>{
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const {tables:D,trace:curves,impact,timing}=window.STUDY;
 const models=['base','ppo','final'],doses=['clean','push16','push32','pendulum'],sets=['single','course_basic','course_hard'];
 let en=false, spread='var', frame=100, clip=2, take=0, rate=1, figureURL;
 try {en=localStorage.getItem('guard.story')==='en'}catch{}
 const tr=(zh,eng)=>en?eng:zh;
 const fmt=(v,n=2)=>Number(v).toFixed(n), pct=v=>fmt(v)+'%', sign=v=>(v>0?'+':'')+fmt(v), get=(m,k='all')=>D[m][k]?.pct, delta=(m,k='all')=>get('final',k)-get(m,k);
 const pp=v=>fmt(v)+tr(' 个百分点',' pp');
 const sections=[
   ['abstract','摘要','Abstract',abstract],
   ['architecture','架构','Methods',architecture],
   ['training','训练','Training',training],
   ['evaluation','评测','Tests',evaluation],
   ['results','结果','Results',results],
   ['efficiency','效率','Efficiency',efficiency],
   ['replays','回放','Replays',replays],
   ['explore','探索','More',explore]
 ];
 const seq=sections.map(([id])=>id);
 const names=()=>({base:'Baseline',ppo:'Residual PPO',final:'GUARD',no_drift:tr('阻断漂移输入','No Drift → K'),no_impact:tr('阻断冲击直连','No direct Impact → K')});
 const doseNames=()=>tr(['无推','轻推','重推','碰撞'],['No push','Light push','Heavy push','Collision']);
 const sub=['','16 N·s','32 N·s','4 kg'];
 const groups=()=>tr(['单障碍','多障碍','高难障碍'],['Single obstacle','Basic sequences','Advanced sequences']);
 const glyph={
   home:'M3 10L12 2.5L21 10V20A1 1 0 0 1 20 21H15V14H9V21H4A1 1 0 0 1 3 20Z',
   arrow:'M4 12H20M13 5L20 12L13 19',down:'M12 3V20M5 13L12 20L19 13',
   dl:'M12 2V15M6 9L12 15L18 9M3 15V21H21V15',
   play:'M6 4L19 12L6 20Z', menu:'M3 7H21M3 16H21',top:'M12 21V4M5 11L12 4L19 11',
   bring:'M3 12H21M12 3V21M5 12A7 7 0 1 0 19 12A7 7 0 1 0 5 12',
   close:'M5 5L19 19M5 19L19 5',pause:'M8 5V19M16 5V19',full:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',
   back:'M5 4V20M19 5L9 12L19 19Z',next:'M19 4V20M5 5L15 12L5 19Z',check:'M4 13L10 19L21 5',
   chart:'M2 18L9 11L14 14L22 4M15 4H22V11',
   loc:'M7 22V13M17 22V13M5 17H19M12 2A3 3 0 1 1 12 8A3 3 0 1 1 12 2M12 8V16M3 10L12 13L21 10',
   cam:'M2 5H22V19H2ZM3 18L9 11L13 15L16 11L22 17M15 8H17', imu:'M1 12H5L9 3L13 20L16 8L18 12H23',
   cmd:'M21 3L13 21L10 14L3 11ZM10 14L21 3',code:'M2 5H7L11 12L7 19H2M11 12H22M18 8L22 12L18 16'
 };
 const ic=(name,w=18)=>`<svg class="icon" aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='pause'?4:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[name]}"/></svg>`;
 const logo=()=>`<a class="brand" href="#abstract"><img src="assets/mark.svg" alt="" width="38" height="32">GUARD</a>`;
 const eyebrow=(n,label)=>`<div class="eyebrow">0${n} <i></i> ${label}</div>`;
 const dl=(url,caption,file='')=>`<a download="${file}" class="dl" href="${url}">${ic('dl',16)}${caption}</a>`;
 const sec=(id,k,title,body,extra='')=>`<section id="${id}"><div class="wrap block">${eyebrow(seq.indexOf(id)+1,k)}<div class="title"><h2>${title}</h2>${extra}</div>${body}</div></section>`;
 function shell(){
  const homeLabel=tr('返回个人主页','Back to personal homepage');
  $('#head').innerHTML=`<div class="wrap bar">${logo()}<nav id="nav">${sections.map(([id,zh,eng])=>`<a href="#${id}">${tr(zh,eng)}</a>`).join('')}</nav>
   <div class="tools">
    <a class="homeLink" href="https://kanweihe.github.io/" title="${homeLabel}" aria-label="${homeLabel}">${ic('home',16)}<span>${tr('个人主页','Homepage')}</span></a>
    <div class="langs"><button data-lang="zh" aria-pressed="${!en}">中文</button><span>/</span><button data-lang="en" aria-pressed="${en}">EN</button></div><button class="menu" aria-controls="nav" aria-expanded="false" aria-label="${tr('章节导航','Navigation')}">${ic('menu',23)}</button></div></div>`;
  $('footer').innerHTML=`<div class="wrap end">${logo()}<span>Unitree G1 &nbsp; / &nbsp; ${tr('MuJoCo 仿真研究','MuJoCo simulation study')}</span><a href="#abstract">${tr('回到顶部','Top')}${ic('top',16)}</a></div>`;
 }
 function abstract(){
   const p=pct(get('final')),a=pct(get('base')),b=pct(get('ppo'));
   return `<section id="abstract"><div class="wrap intro">
    <div class="lead">${eyebrow(1,'Abstract')}
      <h1>${tr('高速跑酷中受推，<br>如何踏准下一步<span>？</span>','After a push, can the robot still make the next jump<span>?</span>')}</h1>
      <p>${tr('机器人在跑酷等高速运动中，很容易受到外部扰动的影响。即使是轻微的推搡，也可能让机器人失去平衡，使下一步的落脚点偏移，从而无法完成既定任务。在我们的测试中，重推（冲量 32&nbsp;N·s，持续 100&nbsp;ms）使 Baseline 的跑酷完赛率从无推时的 '+pct(get('base','clean'))+' 降至 '+pct(get('base','push32'))+'。为了抵抗外部干扰，机器人必须学会在高速运动中及时微调动作。','Robots are vulnerable to external disturbances during high-speed tasks like parkour. Even a slight push can throw a robot off balance, shift its next footfall and prevent it from finishing the course. In our tests, a heavy push (32&nbsp;N·s over 100&nbsp;ms) reduced the Baseline completion rate from '+pct(get('base','clean'))+' without a push to '+pct(get('base','push32'))+'. To stay on course, the robot must learn to make small, timely adjustments while moving at speed.')}</p>
      <p>${tr('<b>GUARD</b> 估计受推后的漂移，让原策略重新协调全身动作。四种条件下，Baseline 和 Residual PPO 的总完赛率分别为 '+a+' 和 '+b+'，<b>GUARD 达到 '+p+'</b>。','<b>GUARD</b> estimates drift and reuses the original policy to coordinate the whole body. Across four conditions, completion reaches <b>'+p+'</b>, compared with '+a+' for Baseline and '+b+' for Residual PPO.')}</p>
      <div class="actions"><a class="primary" href="#results">${tr('查看结果','See results')}${ic('down',17)}</a><a class="secondary" href="#replays">${ic('play',15)}${tr('对比回放','Watch replays')}</a></div>
    </div>
    <figure class="hero"><img src="media/hero.webp" fetchpriority="high" width="1500" height="1000" alt="${tr('G1 受推后重新跨越栏架的连续动作','Sequence of a G1 clearing the next hurdle after a push')}"><figcaption><i></i>UNITREE G1 &nbsp; / &nbsp; MUJOCO</figcaption></figure>
   </div>
   <div class="wrap headline">
    <div class="pushCondition"><h2>${tr('重推测试','Heavy push test')}</h2><span>${tr('躯干冲量 32 N·s，持续 100 ms','32 N·s impulse to the torso over 100 ms')}</span></div>
    <dl>${['final','base','ppo'].map(m=>`<div><dt>${m==='final'?tr('GUARD 完赛率 · 三种子均值','GUARD completion · 3-seed mean'):tr('比 '+names()[m]+' 提高','Gain over '+names()[m])}</dt><dd>${m==='final'?fmt(get(m,'push32')):sign(delta(m,'push32'))}<small>${m==='final'?'%':tr(' 个百分点',' pp')}</small></dd></div>`).join('')}</dl>
   </div></section>`;
 }
 function architecture(){
   let figs=guardFigures(en);
   if(figureURL)URL.revokeObjectURL(figureURL);
   figureURL=URL.createObjectURL(new Blob([figs.file()],{type:'image/svg+xml;charset=utf-8'}));
   let ins=tr(['深度图','本体历史','运动指令','PPO 读取编码器输出'],['Depth','Body history','Command','Encoder output to PPO']);
   return sec('architecture','Architecture',tr('三种策略，在哪里修正动作？','Where does the correction happen?'),
    `<p class="introText">${tr('三种策略共用 Baseline 的视觉编码器和解码器。Residual PPO 修改编码并叠加关节动作，GUARD 保留编码，只调整解码器看到的姿态与角速度。','All three share the same visual encoder and decoder. Residual PPO adjusts the code and joint targets. GUARD keeps the code fixed and changes the posture and angular velocity seen by the decoder.')}</p>
    <div class="inputs">${['cam','imu','cmd','code'].map((n,i)=>`<span>${ic(n,20)} ${ins[i]} <code>${['d · 87 × 58','h · 10 × 93','c · 15','u · 32'][i]}</code></span>`).join('')}</div>
    <div class="schema">${figs.names.map((s,i)=>`<article><div><h3>${s}</h3><p>${figs.notes[i]}</p></div><div class="scheme">${figs.fig(i)}${figs.fig(i,true)}</div></article>`).join('')}</div>`,
    dl(figureURL,tr('下载架构图 SVG','Architecture SVG'),'GUARD-'+(en?'en':'zh')+'.svg'));
 }
 const pair=window.GUARD_PAIR;
 let target=1,tickIndex=10;
 function trainingExample(){
   const labels=tr(['前向位置差','侧向位置差','前向速度差','侧向速度差'],['Forward position','Lateral position','Forward velocity','Lateral velocity']);
   return `<div class="supervision">
    <h3>${tr('GUARD 怎样识别一次冲击？','How does GUARD recognize a push?')}</h3>
    <p>${tr('Onset 和 Impact 是两个独立的轻量网络（MLP）。它们根据最近 10 帧的本体状态、帧间变化和运动指令捕捉冲击。Onset 决定何时介入，Impact 估计受推有多重。两者都用仿真中随机施加的躯干速度突变进行离线监督训练。','Onset and Impact are two lightweight multilayer perceptrons (MLPs). Both use the last ten frames of body state, changes between frames and the movement command. Onset decides when to intervene. Impact estimates the severity of a push. Both learn offline from random changes in torso velocity applied in simulation.')}</p>
    <div class="sensors">
      <div><h4>${tr('Onset · 何时介入？','Onset · When to intervene')}</h4>
        <p>${tr('按受推后经过的时间给每帧打标签，让 Onset 学习识别刚受推的状态。推理时，如果“最近 9 帧内发生冲击”的概率连续两帧达到阈值，就开启或刷新恢复窗口。','Each frame is labeled by the time elapsed since a push. Onset learns to recognize a recent impact. If the probability of a push in the last nine frames meets the threshold for two consecutive frames, the recovery window opens or resets.')}</p></div>
      <div><h4>${tr('Impact · 改变了多少？','Impact · How much changed?')}</h4>
        <p>${tr('Impact 在机身坐标系下回归三轴线速度变化 Δv 和三轴角速度变化 Δω，同时对齐分量、大小与方向。推理时，网络按自身置信度缩放这 6 个估计值，再送入反馈矩阵 K。','Impact estimates three components each of the changes in linear velocity Δv and angular velocity Δω in the body frame. Training penalizes errors in components, magnitude and direction. At inference it scales the six estimates by its confidence before passing them to K.')}</p></div>
    </div>
   </div>
   <article id="pairExample">
     <h3>${tr('Drift 的训练标签从哪里来？','Where do the training targets for Drift come from?')}</h3>
     <p>${tr('我们从同一状态启动三个 Baseline 副本。一条轨迹无推，作为参照。另两条轨迹 A、B 在同一时刻各受推一次，推力水平作用于躯干质心，呈半正弦波形。两条轨迹各自随机抽取方向和冲量（16、24 或 32 N·s）。A 持续 100 ms，B 按批次交替使用 25 ms 和 100 ms。','Three copies of Baseline start in the same state. One runs undisturbed as the reference. A and B each receive one horizontal half-sine push at the torso’s center of mass, starting together. Each push has an independently sampled direction and impulse (16, 24 or 32 N·s). A lasts 100 ms. B alternates between 25 and 100 ms across batches.')}</p>
     <div class="pairStudy">
       <div class="pairPlot">
         <div class="pairControls"><label for="target">${tr('相对无推轨迹','Relative to the unpushed run')}</label>
           <select id="target">${labels.map((name,j)=>`<option value="${j}" ${j===target?'selected':''}>${name}</option>`).join('')}</select>
         </div>
         <div id="pairGraph"></div>
         <input id="pairTime" aria-label="${tr('施推开始后的时间','Time after push onset')}" type="range" min="0" max="${pair.branches[0].labels.length-1}" step="1" value="${tickIndex}">
       </div>
       <div class="pairReadout"><h4>${tr('训练样本 · 猫扑越障','Training example · Cat vault')}</h4>
         <p>${tr('片段开始 '+fmt(pair.start)+' 秒后施推，图中从施力时刻开始计时。拖动滑块可查看 A、B 各自相对无推轨迹的差值。','Both pushes begin '+fmt(pair.start)+' s into the clip. The plot starts at push onset. Drag the slider to compare A and B with the unpushed reference.')}</p>
         <table aria-label="${tr('单组训练轨迹的漂移标签','Drift targets for one set of runs')}"><thead>
           <tr><th scope="col">${tr('轨迹','Run')}</th><th scope="col">${tr('冲量 / 时长 / 方向','Impulse / duration / angle')}</th><th scope="col" id="pairNow"></th></tr></thead>
           <tbody>${[null,...pair.branches].map((v,j)=>`<tr class="run${j}"><th scope="row"><i></i>${j?['A','B'][j-1]:tr('无推','Ref.')}</th><td>${v?v.impulse+' N·s / '+v.ms+' ms / '+v.angle+'°':'—'}</td><td id="pairValue${j}"></td></tr>`).join('')}</tbody>
         </table>
         <p class="pairNote">${tr('角度从世界坐标系的 +x 轴逆时针量起。图中是仿真真值，训练时用它监督 Drift 的四个输出。','Angles are counterclockwise from the world +x axis. These simulator measurements supervise the four outputs of Drift.')}</p>
       </div>
     </div>
   </article>`;
 }
 function drawExample(){
   const svg=$('#pairGraph'),slider=$('#pairTime'),selector=$('#target');
   const data=pair.branches.map(v=>v.labels.map(row=>row[target]));
   const unit=target<2?'cm':'cm/s',end=+slider.max;
   const step=[15,15,70,60][target];
   const min=step*Math.floor(Math.min(0,...data.flat())/step),max=step*Math.ceil(Math.max(0,...data.flat())/step);
   const X=j=>57+460*j/end,Y=y=>212-185*(y-min)/(max-min);
   let lines='';
   for(let v=min;v<=max;v+=step)lines+=`<path d="M57 ${Y(v)}H517" stroke="${v?'#dce3e6':'#536571'}" ${v?'':'stroke-dasharray="5 4" stroke-width="1.7"'}/><text x="46" y="${Y(v)+5}" text-anchor="end">${v}</text>`;
   for(let j=0;j<=end;j+=5)lines+=`<text x="${X(j)}" y="239" text-anchor="middle">${fmt(j/pair.hz,1)}${j===end?' s':''}</text>`;
   data.forEach((arr,i)=>{lines+=`<polyline points="${arr.map((y,j)=>X(j)+','+Y(y)).join(' ')}" class="run${i+1}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`});
   svg.innerHTML=`<svg role="img" aria-label="${selector.selectedOptions[0].text} (${unit})" viewBox="0 0 548 252"><text x="8" y="15">${unit}</text>${lines}<g id="pairMarker"></g></svg>`;
   function update(j){
     tickIndex=Math.max(0,Math.min(j,end));
     slider.value=tickIndex;
     slider.style.setProperty('--ratio',100*tickIndex/end+'%');
     const time=fmt(tickIndex/pair.hz)+' s';
     $('#pairNow').textContent=time;
     slider.setAttribute('aria-valuetext',time);
     let mark=`<path d="M${X(tickIndex)} 22V217" stroke="#637681" stroke-width="1.3"/>`;
     [0,...data.map(arr=>arr[tickIndex])].forEach((v,i)=>{
       $('#pairValue'+i).textContent=sign(v)+' '+unit;
       mark+=`<circle class="run${i}" cx="${X(tickIndex)}" cy="${Y(v)}" r="5" stroke="white" stroke-width="1.5" fill="currentColor"/>`;
     });
     $('#pairMarker').innerHTML=mark;
   }
   slider.oninput=()=>update(+slider.value);
   svg.onclick=e=>{const rect=svg.querySelector('svg').getBoundingClientRect();update(Math.round(((e.clientX-rect.left)*548/rect.width-57)*end/460))};
   selector.onchange=()=>{target=+selector.value;drawExample()};
   update(tickIndex);
 }
 let phase=0;
 function feedback(){
   const K=window.GUARD_K;
   const rows=tr(['投影重力 x','投影重力 y','角速度 x','角速度 y'],['Gravity x','Gravity y','Angular rate x','Angular rate y']);
   const cols=['dx','dy','vx','vy','Δvx','Δvy','Δvz','Δωx','Δωy','Δωz'];
   const idx=['₁','₂','₃','₄','₅','₆','₇','₈','₉','₁₀'];
   const blocks=tr(['估计值 e','相位加权 s·e'],['Estimates e','Phase terms s·e']);
   // Scale each output over all 20 weights, including both halves on small screens.
   const peaks=K.map(row=>Math.max(...row.map(Math.abs)));
   const grid=blocks.map((heading,i)=>`<div class="matrixBlock">
     <div class="blockName">${heading}</div>
     <div class="matrixLine groups"><span>Drift</span><span>Impact</span></div>
     <div class="matrixLine colNames">${cols.map(c=>`<span>${c}</span>`).join('')}</div>
     ${K.map((row,r)=>{
       const cells=cols.map((col,j)=>{
         const v=row[10*i+j],tint=v<0?'18,102,172':'221,68,21';
         const title=`${rows[r]} × ${col} (${i?'s·':''}e${idx[j]}) = ${v>0?'+':''}${fmt(v,6)}`;
         return `<span class="weight${r===1&&j===1?' picked':''}" style="background:rgba(${tint},${.06+.94*Math.abs(v)/peaks[r]})" title="${title}"></span>`;
       }).join('');
       return `<span class="rowName">${rows[r]}</span><div class="matrixLine weights">${cells}</div>`;
     }).join('')}
   </div>`).join('');
   return `<article id="feedback">
     <h3>${tr('反馈矩阵 K 怎样把漂移变成动作修正？','How does the feedback matrix K turn drift into a correction?')}</h3>
     <p>${tr('K 是一张在仿真中学到的 <b>4 × 20 权重表</b>。训练结束后，80 个系数保持不变。每个控制周期，GUARD 用最新的漂移、冲击和步态信息算出 4 个偏置，让 Baseline 的解码器重新协调全身动作。','K is a <b>4 × 20 matrix of weights</b> learned in simulation. Its 80 coefficients stay fixed after training. Each control step, GUARD uses the latest drift, impact and gait estimates to compute four offsets that guide the Baseline decoder.')}</p>
     <div class="feedbackBody">
       <div class="feedbackSteps">
         <div><h4>${tr('20 个输入从哪来？','Where do the 20 inputs come from?')}</h4>
         <p>${tr('Drift 估计前向和侧向的位置差、速度差，共 4 项。加上 Impact 估计的 6 项速度变化，得到 10 维向量 e。用左右膝的角度差估算步态相位 s，再把 e 和 s·e 拼起来，就有了 20 项输入。','Drift estimates forward and lateral errors in position and velocity. These four values and six velocity changes from Impact form a 10-element vector e. GUARD estimates gait phase s from the difference between knee angles and joins e with s·e to get 20 inputs.')}</p>
         <code>s = tanh(3 · (q<sub>${tr('左膝','left knee')}</sub> − q<sub>${tr('右膝','right knee')}</sub>))</code></div>
         <div><h4>${tr('4 个输出改了什么？','What do the four outputs change?')}</h4>
         <p>${tr('K 的每一行对 20 个输入加权求和。前两行调整前后、左右倾角感知（投影重力 x、y），后两行调整横滚、俯仰角速度（角速度 x、y）。偏置只写入本体观测的临时副本，原始观测、视觉编码和指令保持不变。','Each row of K takes a weighted sum of the 20 inputs. The first two offset perceived pitch and roll (projected gravity x, y). The last two offset roll and pitch rates (ωx, ωy). Only a temporary copy of proprioception changes. Raw sensor readings, visual code and commands stay untouched.')}</p>
         <code>b = K [e, s·e]</code></div>
         <div><h4>${tr('怎样得到 29 个关节的动作？','How do we get 29 joint targets?')}</h4>
         <p>${tr('把这份带偏置的副本再送入 Baseline 解码器。解码器“以为”机身略微倾倒，便自动给出协调的全身迈步纠偏动作。GUARD 取新旧动作之差，经限幅和恢复窗口权重缩放后加回原动作。窗口关闭时，直接执行 Baseline 的原动作。','Running the Baseline decoder on this adjusted copy makes it react as if the torso tilted slightly, automatically generating a coordinated whole-body recovery step. GUARD clips the action difference, scales it by the recovery gate and adds it back to the original action. Outside the window, Baseline runs unchanged.')}</p>
         <code>a = a₀ + g · clip(a′ − a₀)</code></div>
       </div>
       <figure class="weightFigure">
         <div class="weightTitle"><b>${tr('反馈矩阵 K','Feedback matrix K')}</b>
           <div class="colorKey"><span>${tr('负','Negative')}</span><i>0</i><span>${tr('正','Positive')}</span></div>
         </div>
         <div class="weightGrid" role="img" aria-label="${tr('矩阵 K 有四行、二十列。框出第二行的第 2 和第 12 列，分别是侧向位置差及其相位项对应的权重。','K has four rows and 20 columns. The outlines in row two highlight columns 2 and 12 for lateral position error and its phase term.')}">
           ${grid}
         </div>
         <figcaption>${tr('从全零学出的 K 自发形成了前后→俯仰、侧向→横滚的解耦结构（前 4 列漂移权重最深）。橙色为正，蓝色为负，同一行内按绝对值着色。','Learned from zero, K naturally decouples fore-aft drift to pitch and lateral drift to roll (strongest in the first 4 drift columns). Orange is positive, blue is negative, scaled within each row.')}</figcaption>
         <div class="phaseDemo">
           <h4>${tr('同样的侧偏，迈步阶段不同会怎样？','Same drift, different gait phase?')}</h4>
           <p>${tr('假设机器人向左偏出 3.1 cm（归一化侧偏 0.10）。拖动滑块切换左右腿迈步相位 s，看框出的两个系数如何按步态动态调节投影重力 y 偏置（两端相差超过 4 倍）。','Suppose the robot drifts +3.1 cm laterally (0.10 normalized). Drag the slider to change gait phase s and see how the two outlined weights scale the gravity-y offset by over 4× across the stride.')}</p>
           <div class="phaseLine">
             <label for="phase">${tr('步态相位','Gait phase')} <span id="phaseValue"></span></label>
             <input type="range" id="phase" min="-0.95" max="0.95" step="0.05" value="${phase}" aria-describedby="phaseLabels">
             <div id="phaseLabels">
               <button aria-controls="phase" data-phase="-0.95">${tr('右膝屈曲 (−)','Right knee bent (−)')}</button>
               <button aria-controls="phase" data-phase="0" title="${tr('左右膝弯曲程度相同','Both knees bent equally')}">${tr('双腿齐平 (0)','Level (0)')}</button>
               <button aria-controls="phase" data-phase="0.95">${tr('左膝屈曲 (+)','Left knee bent (+)')}</button>
             </div>
           </div>
           <div id="phaseCalc" class="phaseCalc"><code>0.10 × (${fmt(K[1][1],5)} − ${fmt(-K[1][11],5)} × s)</code><output id="phaseResult" for="phase"></output></div>
           <div class="phaseMeter">
             <label for="phaseRatio">${tr('侧偏对重力 y 偏置的贡献','Lateral contribution to gravity y')} <small>${tr('相对 s = 0','relative to s = 0')} (${fmt(.10*K[1][1],5)})</small></label>
             <output id="phaseRatio" for="phase"></output>
             <div class="meterTrack" aria-hidden="true"><span></span></div>
           </div>
         </div>
       </figure>
     </div>
   </article>`;
 }
 function bindFeedback(){
   const slider=$('#phase'),weights=window.GUARD_K[1];
   const stops=all('#phaseLabels button');
   const meter=$('.meterTrack'),neutral=.10*weights[1];
   const peak=1+Math.max(slider.min*weights[11],slider.max*weights[11])/weights[1];
   meter.style.setProperty('--reference',100/peak+'%');
   function update(){
     phase=+slider.value;
     slider.style.setProperty('--ratio',100*(phase-slider.min)/(slider.max-slider.min)+'%');
     $('#phaseValue').textContent='s = '+sign(phase);
     const contribution=.10*(weights[1]+phase*weights[11]),ratio=contribution/neutral;
     $('#phaseResult').textContent='= '+fmt(contribution,5);
     $('#phaseRatio').textContent=fmt(ratio)+'×';
     meter.style.setProperty('--strength',100*ratio/peak+'%');
     slider.setAttribute('aria-valuetext',sign(phase)+' · '+stops[Math.sign(phase)+1].textContent);
     for(const stop of stops)stop.setAttribute('aria-pressed',String(+stop.dataset.phase===phase));
   }
   slider.oninput=update;
   for(const stop of stops)stop.onclick=()=>{slider.value=stop.dataset.phase;update()};
   update();
 }
 function training(){
   const paths=[
     [
       [tr('跟踪跑酷示范','Track a demonstration'),tr('跟踪器读取参考动作，视觉策略读取深度图、本体历史和运动指令。','A tracker reads reference motions. The visual policy sees depth, body history and movement commands.')],
       [tr('对齐运动编码','Align the motion codes'),tr('在相同的身体状态下，训练视觉策略，让它的运动编码接近跟踪器给出的编码。','For the same body state, the visual policy learns to produce a motion code close to the tracker’s code.')],
       [tr('共同学习全身动作','Learn whole-body control'),tr('两者共用一个解码器，在学到的动力学模型中预演动作，根据跟踪效果一起更新。','Both policies share a decoder. They practice in a learned dynamics model and update together based on how closely they follow the reference.')]
     ],
     [
       [tr('先学编码修正','Learn a code correction'),tr('先训练一个分支修正 Baseline 的运动编码。训练关节残差时，这个分支保持不变。','A separate branch learns to adjust the Baseline motion code. We hold that branch fixed while training joint corrections.')],
       [tr('识别速度突变','Detect a velocity change'),tr('部分回合随机改变躯干速度，其余回合无推。用仿真标签训练网络，估计速度、速度变化和受推概率。','We randomly change torso velocity in some trials and leave others undisturbed. Simulator labels teach a network to estimate velocity, its change and the probability of a push.')],
       [tr('用奖励学习关节修正','Learn from rewards'),tr('PPO 学习 29 个关节各调多少。跟上参考动作、保持直立、越障和完赛能获得奖励，修正过大则扣分。','PPO learns how much to adjust each of 29 joints. It rewards tracking, staying upright, clearing obstacles and finishing, and penalizes large corrections.')]
     ],
     [
       [tr('识别冲击','Detect and measure a push'),tr('用仿真中速度突变的时刻训练 Onset 分类器，判断是否刚受推。用突变量训练 Impact 回归网络，估计线速度和角速度的变化。','The timing of simulated velocity changes trains the Onset classifier to recognize a recent push. The changes themselves train the Impact regressor to estimate linear and angular velocity changes.')],
       [tr('用配对轨迹训练 Drift','Train Drift on paired runs'),tr('同一起点同步跑三条轨迹。一条无推作参照，另外两条在同一时刻各推一次。Drift 学习预测受推后相对参照的位置差和速度差。','Three copies start together. One runs undisturbed. The other two each receive one push at the same instant. Drift learns to predict position and velocity errors relative to the undisturbed run.')],
       [tr('从零优化反馈矩阵 K','Optimize K from zero'),tr('固定所有网络，在相同推力下对 K 做正反两种微调。比较漂移、失稳和动作修正幅度，向总代价更低的方向更新 80 个系数。','With all networks fixed, we test opposite changes to K under identical pushes. We update its 80 coefficients toward a lower combined cost for drift, instability and action changes.')]
     ]
   ];
   return sec('training','Training',tr('三种策略如何训练？','How do the three policies learn?'),
   `<p class="introText">${tr('我们采用 SuperVisualMimic 公开的视觉策略作为 Baseline。Residual PPO 和 GUARD 在相同的 368 条训练路线上分别学习抗扰恢复，两者都保持 Baseline 的权重不变。','We use the released SuperVisualMimic visual policy as Baseline. Residual PPO and GUARD learn recovery separately on the same 368 training courses. Both keep the Baseline weights fixed.')}</p>
   <div class="trainingPaths">${models.map((m,i)=>`<article class="${m}"><h3>${names()[m]}</h3>
     ${paths[i].map(([title,text])=>`<div class="stage"><h4>${title}</h4><p>${text}</p></div>`).join('')}</article>`).join('')}</div>
   ${trainingExample()}
   ${feedback()}
   <details id="trainingDetails"><summary>${tr('训练数据与优化细节','Training data and optimization')}</summary>
     <div class="trainingNotes">
       <div><h4>Baseline</h4><p>${tr('直接使用 SuperVisualMimic 公开的预训练权重，全程冻结，不作微调。','We use the public pretrained SuperVisualMimic weights and keep them fixed throughout training.')}</p></div>
       <div><h4>Residual PPO</h4><p>${tr('三个随机种子均从同一份预训练残差策略与价值网络起步。前 15 轮热身仅更新扰动估计器与价值网络，随后联合优化至第 150 轮，统一取该轮权重评测。每轮运行 256 个并行环境 × 32 步，每个种子在本阶段累计 1,228,800 个环境步，不含预训练。','All three seeds start from the same pretrained residual policy and value network. The first 15 warm-up iterations update only the disturbance estimator and value network. Joint optimization follows, and all runs are evaluated at iteration 150. Each iteration covers 32 steps in 256 parallel environments, totaling 1,228,800 steps per seed for this stage, excluding pretraining.')}</p></div>
       <div><h4>${tr('GUARD · 三阶段训练','GUARD · Three training stages')}</h4>
         <div><p>${tr('三个训练种子共用第一阶段的 Onset、Impact 和同一批配对数据，各自独立训练 Drift 与 K。','All three seeds share the first-stage Onset and Impact networks and the paired data. Each run independently trains Drift and K.')}</p>
         <ol>
           <li><b>${tr('冲击估计（Onset 与 Impact）','Impact sensing (Onset and Impact)')}</b><p>${tr('两个网络使用 387,072 帧仿真记录，各自读取 591 维本体与指令特征。Onset 用加权交叉熵做五分类，将受推后的第 0、1–2、3–5、6–8 帧分为四个冲击类，其余归为近期无冲击类。Impact 拟合随时间衰减的速度突变标签，并对冲击最初几帧加大权重。','Both networks train on 387,072 simulation frames with 591 body and command features. Onset uses weighted cross-entropy for five classes. Four cover frames 0, 1–2, 3–5 and 6–8 after a push. All other frames fall into the no-recent-impact class. Impact fits time-decaying velocity changes, giving extra weight to the first few frames after impact.')}</p></li>
           <li><b>${tr('漂移估计（Drift）','Drift estimation (Drift)')}</b><p>${tr('采集 12 批受推与无推配对仿真，每段 2.8 秒，共 1,854,720 帧。推力为水平半正弦脉冲，方向在 0–360° 均匀抽取。16、24、32 N·s 的采样概率分别为 15%、20%、65%。Drift 使用加权 Smooth L1 损失和 AdamW 优化 22 轮。','We collect 12 batches of paired pushed and unpushed runs. The 2.8-second clips contain 1,854,720 frames. Each horizontal half-sine push has a uniformly sampled direction from 0° to 360°. Impulses of 16, 24 and 32 N·s have probabilities of 15%, 20% and 65%. Drift trains for 22 epochs using a weighted Smooth L1 loss and AdamW.')}</p></li>
           <li><b>${tr('反馈矩阵（K）','Feedback matrix (K)')}</b><p>${tr('从全零矩阵起步，采用镜像采样进化策略优化 32 轮。每轮成对比较 K + ε 与 K − ε 的仿真代价。每个种子使用 2,119,680 个受推环境步，另共用 1,059,840 个无推参照步。无推参照步仅用于训练期计算参照代价，推理时无需无推轨迹。','Starting from zero, we optimize K for 32 iterations with a mirrored-sampling evolution strategy. Each iteration compares simulation costs for K + ε and K − ε in pairs. Each seed uses 2,119,680 pushed steps. The runs share 1,059,840 unpushed steps for computing the training cost. Inference requires no reference run.')}</p></li>
         </ol></div>
       </div>
     </div>
   </details>`);
 }
 function evaluation(){
   let figs=guardFigures(en);
   let cases=tr(['按原路线跑完，不施加外力。','对躯干施加 100 ms 的半正弦推力。','持续时间不变，冲量加倍。','4 kg 摆锤撞击躯干，实际冲量由接触过程决定。'],
    ['Run the course without external forces.','A 100 ms half-sine push to the torso.','Double the impulse over the same duration.','A 4 kg pendulum strikes the torso. Impulse depends on contact.']);
   let terrain=tr(['只跨越一道障碍，例如猫扑越障或翻滚上台。','连续通过两到三道基础障碍，例如先上高台阶再下低台阶。','组合两到四道障碍，例如直腿越障、跨栏后再侧撑越障。'],
    ['One obstacle, such as a cat vault or a high roll.','Two or three basic obstacles, such as a high step followed by a low step.','Two to four obstacles that include advanced skills, such as a dash vault, hurdle and speed vault in sequence.']);
   return sec('evaluation','Evaluation',tr('185 条路线，四种测试条件','185 courses, four test conditions'),
    `<p class="introText">${tr('我们让模拟的 Unitree G1 在相同路线上接受四种测试。每条路线每种条件各跑 4 次，受扰方向覆盖前、后、左、右。每份策略权重共测试 2,960 场。','A simulated Unitree G1 runs every course four times per condition. Disturbances come from the front, back, left and right. Each checkpoint is evaluated on 2,960 trials.')}</p>
    <div class="conditions">${doses.map((k,i)=>`<div><h3>${doseNames()[i]} <span>${sub[i]}</span></h3><p>${cases[i]}</p></div>`).join('')}</div>
    <div class="terrain">${sets.map((k,i)=>`<div>${figs.terrain(i)}<h3>${groups()[i]} <span>${[83,38,64][i]} ${tr('条','routes')}</span></h3><p>${terrain[i]}</p></div>`).join('')}</div>
    <div class="rule"><h3>${tr('怎样才算完赛？','What counts as a finish?')}</h3><div><p>${tr('在规定时间内越过全部障碍，并在末帧满足两项要求。相对参考动作，根部高度误差不超过 0.25 m，直立度误差不超过 0.8。直立度用躯干竖轴与世界竖轴的点积衡量。','The robot must clear every obstacle on time. At the final frame, root height must be within 0.25 m of the reference and uprightness within 0.8. Uprightness is the dot product of the body and world vertical axes.')}</p><b>${tr('完赛率 = 完赛场次 ÷ 全部场次','Completion rate = finishes ÷ all trials')}</b></div></div>`,dl('assets/routes.csv',tr('路线清单 CSV','Course list CSV')));
 }

 const cols=[...doses,'all'];
 function heads(keys){
   let group=keys===sets;
   return keys.map((k,i)=>`<th scope="col">${group?groups()[i]:i===4?tr('总完赛率','Overall'):doseNames()[i]}<small>${group?[83,38,64][i]+tr(' 条',' routes'):sub[i]||''}</small></th>`).join('');
 }
 function sheet(keys,methods,caption){
   let label=names();
   const values=(m,k,i)=>{
    const cell=D[m][k],single=cell?.sd==null;
    const extra=single?'':spread==='var'?`<small>(${fmt(cell.var,3)})</small>`:`<small>± ${fmt(cell.sd)}</small>`;
    return `<td>${cell?'<strong>'+pct(cell.pct)+'</strong>'+extra:'—'}</td>`;
   };
   return `<div class="tableWrap"><table class="stats ${keys===sets?'subset':''}" aria-label="${caption}"><thead><tr><th scope="col">${tr('方法','Method')}</th>${heads(keys)}</tr></thead><tbody>${methods.map(m=>`<tr class="${m==='final'?'our':''}"><th scope="row">${label[m]}</th>${keys.map((k,i)=>values(m,k,i)).join('')}</tr>`).join('')}</tbody></table></div>`;
 }
 function dataTables(){
  const note=spread==='var'?tr('括号内为三个训练种子的样本方差（百分点²）。','Parentheses show sample variance across three training seeds (pp²).'):tr('± 后为三个训练种子的样本标准差（百分点）。','± gives the sample standard deviation across three training seeds (pp).');
  const what=tr(['主结果 · 四种条件的完赛率','消融实验 · 哪些信号影响恢复？','不同地形的总完赛率'],['Main results by condition','Ablations · Which signals matter?','Completion by terrain']);
  let title=i=>`<h3><small>0${i+1}</small>${what[i]}</h3>`;
  const ab=delta('no_drift','push32');
  const d=window.STUDY.direct;
  const direct=d?tr(' 完整版比阻断直连版高 '+pp(d.difference_pp)+'，95% 配对区间 ['+sign(d.low95_pp)+', '+sign(d.high95_pp)+'] 包含零。',' GUARD gains '+pp(d.difference_pp)+' over the direct-input ablation. The paired 95% interval ['+sign(d.low95_pp)+', '+sign(d.high95_pp)+'] includes zero.'):'';
  return `<div class="tablebar"><div class="switch">${['var','sd'].map((k,i)=>`<button data-stat="${k}" aria-pressed="${k===spread}">${tr(['均值（方差）','均值 ± 标准差'],['Mean (variance)','Mean ± SD'])[i]}</button>`).join('')}</div>
   <p>${note}${tr('Baseline 为固定策略。',' Baseline is fixed.')}</p></div>
   <article id="mainTable">${title(0)}${sheet(cols,models,what[0])}
   <p class="reading">${tr('总完赛率对四种条件等权，先算各训练种子的总完赛率，再计算均值与波动。GUARD 比 Baseline 高 <b>'+pp(delta('base'))+'</b>，比 Residual PPO 高 <b>'+pp(delta('ppo'))+'</b>。','The four conditions have equal weight. We compute totals per seed before averaging. GUARD gains <b>'+pp(delta('base'))+'</b> over Baseline and <b>'+pp(delta('ppo'))+'</b> over Residual PPO.')}</p></article>
   <article id="ablations">${title(1)}${sheet(cols,['final','no_drift','no_impact'],what[1])}
   <p class="reading">${tr('将 K 中对应输入及其相位项置零，保持其余权重不变。阻断漂移输入后，重推完赛率下降 <b>'+pp(ab)+'</b>。阻断冲击直连时，Drift 仍可使用 Impact 的估计。','We zero the matching columns of K and their phase terms, keeping all other weights fixed. Removing drift from K costs <b>'+pp(ab)+'</b> under heavy pushes. Blocking the direct Impact input still lets Drift use Impact features.')}${direct} <a href="#explore">${tr('移除整个 Impact 网络','Remove the entire Impact network')} ${ic('arrow',15)}</a></p></article>
   <article id="byTerrain">${title(2)}${sheet(sets,models,what[2])}
   <p class="reading">${tr('每一列合并该类路线的无推、轻推、重推和碰撞结果。每份权重分别测试 1,328、608 和 1,024 场。','Each column pools all four conditions within one terrain group. Group sizes are 1,328, 608 and 1,024 trials per checkpoint, respectively.')}</p></article>`;
 }
 function results(){
  const gap=curves.base.cm-curves.final.cm;
  const rep=window.STUDY.repeats;
  return sec('results','Results',tr('谁能跑完全程？','Who finishes the course?'),`<div id="tables">${dataTables()}</div>
   <article id="drift"><h3><small>04</small>${tr('重推后的横向偏移','Lateral drift after a heavy push')} <em>32 N·s</em></h3>
    <div class="trajectory"><div class="plot"><div id="graph"></div>
      <input id="time" type="range" min="0" max="100" value="${frame}" step="1" aria-label="${tr('推力开始后的时刻','Time since push onset')}"></div>
     <div class="plotNote"><span>${tr('平均绝对横移','Mean absolute lateral drift')}</span>
     <table aria-label="${tr('横移随时间变化','Lateral drift over time')}"><thead><tr><th>cm</th><th id="now"></th><th>${tr('两秒均值','2 s mean')}</th></tr></thead>
     <tbody>${models.map(m=>`<tr class="${m}"><th><i></i>${names()[m]}</th><td id="v_${m}"></td><td>${fmt(curves[m].cm)}</td></tr>`).join('')}</tbody></table>
     <p>${tr('推后两秒内，GUARD 比 Baseline 平均少偏移 <b>'+fmt(gap)+' cm</b>。','Over the first two seconds, GUARD drifts <b>'+fmt(gap)+' cm</b> less than Baseline on average.')}</p></div>
    </div>
    <div class="legendRow"><p>${tr('拖动滑块读数。每个策略与自身的无推轨迹比较，沿路线法向取绝对值，含全部未完赛试次。','Drag to read values. Drift is absolute cross-track displacement relative to each policy’s own unpushed run, including failures.')}</p>${dl('assets/drift.csv',tr('曲线 CSV','Curve CSV'))}</div>
   </article>
   <details><summary>${tr('如何核对这些结果？','How to verify these results')}</summary>
   <p>${tr('每份权重、每种条件有 740 场。推力和摆锤共用路线与施扰安排，分批仿真。碰撞强度取决于实际接触。所有均值和差值均在舍入前计算。三个训练种子沿用相同的测试路线，种子方差只反映这三次训练的波动。','Each checkpoint has 740 trials per condition. Push and pendulum batches share the course and disturbance schedule. Actual collision impulse depends on contact. All differences use unrounded rates. Seed variance measures variation across three training runs on the same courses.')}</p>
   <p>${tr('全部结果来自 MuJoCo 仿真，控制频率 50 Hz，物理仿真频率 200 Hz。这些测试路线在此前的研究中也曾使用。','All results come from MuJoCo with 50 Hz control and 200 Hz physics. The test courses have also been used in earlier experiments.')}</p>
   <p>${tr('差值的 95% 配对区间按整条路线重采样 10,000 次，每次保留该路线的所有方向、条件和训练种子。区间反映路线间的差异，未覆盖重复训练的全部不确定性。','The paired 95% intervals use 10,000 bootstrap samples of whole courses. Each draw preserves directions, conditions and training seeds. These intervals quantify variation across courses only.')}</p>
   ${rep?'<p>'+tr('补测沿用主评测的初态、施力日程和传感器噪声。重复运行 Baseline 和一份 GUARD 做核对，'+rep.n.toLocaleString('en-US')+' 场中有 '+rep.changed+' 场完赛判定发生变化，单个条件的完赛率变化至多 '+fmt(rep.maxpp)+' 个百分点。重复记录只用于核对。','The additional runs reused initial states, push schedules and sensor noise. Repeating Baseline and one GUARD checkpoint changed '+rep.changed+' of '+rep.n.toLocaleString('en-US')+' outcomes. The largest rate change within any condition was '+fmt(rep.maxpp)+' pp. The repeat trials are excluded from reported rates.')+'</p>':''}
   <div class="actions">${rep?dl('assets/repeats.csv',tr('复跑核对 CSV','Repeat check CSV')):''}${dl('assets/paired.csv',tr('配对差值 CSV','Paired differences CSV'))}${dl('assets/trials.csv',tr('逐场记录 CSV','Trial records CSV'))}</div></details>`,dl('assets/completion.csv',tr('下载结果 CSV','Results CSV')));
 }
 function seedSheet(m){
   const rows=Object.keys(D[m].push32.seeds);
   return `<div class="tableWrap"><table class="seeds" aria-label="${names()[m]}"><thead><tr><th scope="col">${tr('训练种子','Seed')}</th>${heads(cols)}</tr></thead><tbody>${rows.map(s=>`<tr><th scope="row">${s}</th>${cols.map(k=>`<td>${D[m][k]?.seeds[s]!=null?pct(D[m][k].seeds[s]):'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 }
 function efficiency(){
  return sec('efficiency','Control & efficiency',tr('用四个偏置协调 29 个关节','Four offsets for 29 joints'),
  `<div class="design"><article><h3>Residual PPO</h3><div class="ratio">29 <span>${tr('维关节残差','joint corrections')}</span></div><p>${tr('扰动估计器提供速度和冲击信息。除了修正视觉编码，策略还要学习双腿、腰和手臂如何同时调整。关节残差分支连同共享特征层和门控共 225,632 个参数。','A disturbance estimator supplies velocity and impact cues. In addition to adapting the visual code, the policy learns how to coordinate legs, waist and arms. The joint branch, including its feature layers and gates, has 225,632 parameters.')}</p></article>
  <article><h3>GUARD</h3><div class="ratio">4 <span>${tr('维惯性偏置','inertial offsets')}</span></div><p>${tr('GRU 和 MLP 用 832,567 个参数估计冲击、漂移与介入时机。控制矩阵 K 只有 <b>4 × 20 = 80 个系数</b>。四个输出分别调整两个方向的投影重力和角速度，29 个关节的协调交给 Baseline 解码器。','The GRU and MLPs use 832,567 parameters to estimate drift, impact and onset. The control matrix has <b>4 × 20 = 80 coefficients</b>. It offsets two components each of projected gravity and angular velocity. The Baseline decoder coordinates all 29 joints.')}</p></article></div>
  <div class="caveat">${tr('简化的是动作生成。计入估计器等所有附加模块，GUARD 共 832,647 个参数，Residual PPO 共 573,257 个参数，均不含共享的 Baseline。','The simplification is in action generation. Including all estimators and other additions, GUARD has 832,647 parameters and Residual PPO has 573,257, excluding the shared Baseline.')}</div>
  <div class="profile"><div><h3>${tr('GUARD 的三个训练种子','GUARD across training seeds')}</h3>${seedSheet('final')}
   <p class="reading">${tr('三次训练共用配对数据和冲击检测网络，在 368 条训练路线上分别训练 Drift 与 K。','The three runs share paired data and impact detectors. Each fits Drift and K on 368 training courses.')}</p></div>
   <div class="cpu"><h3>${tr('CPU 推理时间','CPU inference')}</h3>${timing.map((v,i)=>`<div><span>${['Baseline','Baseline + GUARD'][i]}</span><b>${fmt(v)} ms</b><i style="width:${v/timing[1]*100}%"></i></div>`).join('')}<p>${tr('Ryzen 7 9700X 单线程，分别统计 1,920 次调用的中位数。仅计推理和状态更新。','Medians of 1,920 calls each on one Ryzen 7 9700X CPU thread. Inference and state updates only.')}</p></div></div>`);
 }
 function explore(){
  const {orig,bare,diff}=impact;
  const ppoRuns=Object.values(D.ppo.push32.seeds);
  const range=arr=>pct(Math.min(...arr))+'–'+pct(Math.max(...arr));
  return sec('explore','Further experiments',tr('换个训练种子，移除一个网络','Training seeds and a smaller controller'),
   `<h3>${tr('Residual PPO 对训练种子敏感吗？','How does Residual PPO vary across seeds?')}</h3>
   <p>${tr('我们保持初始权重和训练配置不变，用两个新种子各训练一次。三次实验统一比较第 150 轮的策略。','We repeated training with two new seeds, keeping the initialization and training setup fixed. We compare all three policies at iteration 150.')}</p>${seedSheet('ppo')}
   <p class="reading">${tr('重推下，Residual PPO 三个种子的完赛率范围为 '+range(ppoRuns)+'，GUARD 为 '+range(Object.values(D.final.push32.seeds))+'。','Under heavy pushes, the three training seeds span '+range(ppoRuns)+' for Residual PPO and '+range(Object.values(D.final.push32.seeds))+' for GUARD.')}</p>
   <div class="cut"><h3>${tr('如果彻底移除 Impact 呢？','What if we remove Impact entirely?')}</h3>
   <p>${tr('这次把 Impact 从 Drift 和 K 两处都移除，保留 Onset，重训 Drift 和 4 × 8 的控制矩阵。恢复层参数减少 <b>'+pct(100*(1-bare.params/orig.params))+'</b>。我们在相同的 185 条路线上更换施力时刻、方向和传感器随机种子，同批测试两版 GUARD。','We remove Impact from both Drift and K, keep Onset and retrain Drift and a 4 × 8 controller. This removes <b>'+pct(100*(1-bare.params/orig.params))+'</b> of the recovery parameters. We test both variants together on the same 185 routes with new push times, directions and sensor noise.')}</p>
    <div class="tableWrap"><table class="cutTable"><thead><tr>${tr(['方法','附加参数','重推完赛率','种子标准差','两秒横移'],['Method','Added parameters','32 N·s rate','Seed SD','2 s drift']).map(v=>'<th>'+v+'</th>').join('')}</tr></thead><tbody>${[orig,bare].map((v,i)=>`<tr class="${i?'':'our'}"><th scope="row">${i?tr('移除 Impact','Without Impact'):'GUARD'}</th><td>${v.params.toLocaleString('en-US')}</td><td>${pct(v.pct)}</td><td>${fmt(v.sd)} pp</td><td>${fmt(v.cm)} cm</td></tr>`).join('')}</tbody></table></div>
    <p class="reading">${tr('32 N·s 下，移除版平均横移增加 '+fmt(diff.lat_cm)+' cm，三个训练种子间的波动更大。完赛率变化为 '+fmt(diff.pp)+' 个百分点，按路线配对的 95% 区间为 ['+sign(diff.pp_lo)+', '+sign(diff.pp_hi)+']，仍包含零。','At 32 N·s, removal adds '+fmt(diff.lat_cm)+' cm of lateral drift and increases variation across the three seeds. The completion change is '+fmt(diff.pp)+' pp. Its route-paired 95% interval ['+sign(diff.pp_lo)+', '+sign(diff.pp_hi)+'] includes zero.')}</p></div>`);
 }

 const films=window.GUARD_FILMS;
 const filmGroups=doses.map(kind=>films.filter(f=>f.kind===kind));
 function filmLabel(f){
   const label={
     184:['快速侧撑越障','Speed vault'],114:['直腿越障','Dash vault'],98:['跨栏接低台','Hurdle to low step'],
     103:['连续跨栏','Double hurdle'],158:['单栏跨越','Single hurdle'],42:['三连障碍','Triple obstacle'],
     139:['高台翻滚','High roll'],6:['猫扑越障','Cat vault'],31:['连续登台','Two steps'],
     118:['直腿越障','Dash vault'],128:['右转攀台','Right turn and climb'],135:['左转攀台','Left turn and climb']
   }[f.route];
   return tr(...label);
 }
 function filmNote(f){
   if(f.kind==='pendulum'){
     const [left,right]=f.impulses.map(v=>fmt(v));
     return tr(`碰撞附近以四分之一速回放。Baseline 和 GUARD 的接触冲量分别为 ${left} 和 ${right} N·s。`,`Playback slows to quarter speed around contact. The measured impulses are ${left} N·s for Baseline and ${right} N·s for GUARD.`);
   }
   const note={
     184:['无外力时，两者都顺利通过。','Both controllers clear the obstacle.'],
     114:['两者都完成了正面助跑和直腿越障。','Both controllers run straight in and clear the obstacle with a dash vault.'],
     98:['两者都在跨栏落地后继续登上低台。','Both controllers land the hurdle and continue onto the low step.'],
     103:['Baseline 越过第二道栏架后未能站稳。GUARD 落地后继续跑完全程。','Baseline loses balance after clearing the second hurdle. GUARD keeps running after landing.'],
     158:['向左的轻推改变了助跑方向。GUARD 仍然越过栏架并完赛。','A leftward push deflects the approach. GUARD clears the hurdle and finishes.'],
     42:['完成直腿越障和跨栏后，机器人受到向后的轻推。GUARD 继续完成最后的快速侧撑越障。','A backward push comes after the dash vault and hurdle. GUARD completes the final speed vault.'],
     139:['机器人被向右推偏，GUARD 调整落脚点后翻上高台。箭头表示施力方向。','GUARD recovers from a rightward push and rolls onto the platform. The arrow marks the push direction.'],
     6:['GUARD 在向左的重推后完成猫扑越障。蓝色箭头标出施力方向。','GUARD completes a cat vault after a strong leftward push. The blue arrow shows the push direction.'],
     31:['向后的重推发生在两段平台之间。GUARD 继续登上第二段平台并完赛。','A strong backward push comes between platforms. GUARD gets onto the second platform and finishes.']
   }[f.route];
   return tr(...note);
 }
 function replays(){
  return sec('replays','Replays',tr('同一次扰动，两种反应','One disturbance, two responses'),
   `<p class="introText">${tr('每种条件选取 3 条路线，左侧为 Baseline，右侧为 GUARD。两侧从同一初态出发。无推时双方都完赛，受推和碰撞时选取仅 GUARD 完赛的试次。仿真复跑的完赛结果与评测一致，运动轨迹可能有差异。','Each condition features three courses. Baseline (left) and GUARD (right) start from the same state. Both finish in the unpushed examples. Only GUARD finishes in the selected push and collision clips. The simulation reruns match the scored outcomes, though trajectories may differ.')} <a href="#results">${tr('查看全部试次的统计','See all results')} ${ic('arrow',15)}</a></p>
   <div id="clips" class="switch" role="group" aria-label="${tr('扰动条件','Disturbance condition')}"></div>
   <div id="takes" role="group" aria-label="${tr('选择回放路线','Choose a course')}"></div>
   <div id="player">
    <div class="sides"><span>Baseline</span><span>GUARD</span></div>
    <div class="screen"><video id="movie" playsinline muted preload="metadata"></video><button id="cover" aria-label="${tr('播放回放','Play replay')}">${ic('play',22)}</button></div>
    <div class="movieTools"><input type="range" aria-label="${tr('回放进度','Playback position')}" min="0" step="1" value="0" id="seek">
     <div><button id="play"></button><button id="prev" aria-label="${tr('上一帧','Previous frame')}">${ic('back')}</button><button id="next" aria-label="${tr('下一帧','Next frame')}">${ic('next')}</button>
     <span id="duration"></span><button id="hit">${ic('bring',16)}${tr('冲击回看','Impact')}</button><button id="speed" aria-label="${tr('播放速度','Speed')}">1×</button><button id="full" aria-label="${tr('全屏','Fullscreen')}">${ic('full')}</button></div>
    </div>
   </div>
   <div id="caption" aria-live="polite"></div>`);
 }
 function playControls(restore){
  const v=$('#movie'), seek=$('#seek'),box=$('#player');
  const options=filmGroups[clip],f=options[take];
  const steps=f.frames;
  const label=filmLabel(f),note=filmNote(f);
  $('#clips').innerHTML=doses.map((_,j)=>`<button data-clip="${j}" aria-pressed="${j===clip}">${doseNames()[j]} ${sub[j]}</button>`).join('');
  $('#takes').innerHTML=options.map((opt,j)=>`<button data-take="${j}" aria-pressed="${j===take}" aria-controls="player">
    <img src="media/${opt.id}.webp" alt="" width="70" height="70">
    <span><b>${filmLabel(opt)}</b><small>${tr('路线','Course')} ${opt.route} <i>· ${fmt(opt.frames/50,1)} s</i></small></span>
  </button>`).join('');
  v.setAttribute('aria-label',`${doseNames()[clip]} · ${label} · Baseline / GUARD`);
  $('#caption').innerHTML=`<div><h3>${label} <small>${tr('路线','Course')} ${f.route}</small></h3><p>${note}</p></div><div class="outcomes">${f.passed.map((y,i)=>`<span class="${y?'ok':'miss'}">${ic(y?'check':'close',15)}${i?'GUARD':'Baseline'} · ${y?tr('完赛','Finished'):tr('未完赛','Did not finish')}</span>`).join('')}</div>`;
  seek.max=steps-1;
  const change=()=>{$('#play').innerHTML=ic(v.paused?'play':'pause');$('#play').setAttribute('aria-label',v.paused?tr('播放','Play'):tr('暂停','Pause'));$('#cover').hidden=!v.paused||(v.currentTime>0&&!v.ended)};
  function update(){
    seek.value=Math.min(steps-1,Math.round(v.currentTime*50));
    seek.style.setProperty('--ratio',(seek.value*100/(steps-1))+'%');
    $('#duration').textContent=fmt(v.currentTime,1)+' / '+fmt(steps/50,1)+' s';
  }
  let animation;
  const tick=()=>{update();if(!v.paused&&v.isConnected)animation=requestAnimationFrame(tick)};
  function go(){v.play().catch(e=>{if(e.name!=='AbortError')change()})}
  function seekFrame(i){v.pause();v.currentTime=(Math.max(0,Math.min(steps-1,i))+.05)/50;update()}
  v.onplay=()=>{change();cancelAnimationFrame(animation);tick()};
  v.onpause=()=>{change();cancelAnimationFrame(animation);update()};
  v.onended=change;v.onseeked=()=>{change();update()};
  v.onloadedmetadata=()=>{if(restore?.time){v.currentTime=restore.time}if(restore?.play)go();update()};
  v.poster='media/'+f.id+'.webp';v.src='media/'+f.id+'.mp4';v.muted=true;
  $('#play').onclick=$('#cover').onclick=v.onclick=()=>v.paused?go():v.pause();
  $('#next').onclick=()=>seekFrame(+seek.value+1);$('#prev').onclick=()=>seekFrame(+seek.value-1);
  seek.oninput=()=>seekFrame(+seek.value);
  $('#hit').hidden=f.event==null;
  $('#hit').onclick=()=>{seekFrame(f.event-25);go()};
  const speed=()=>{v.playbackRate=rate;$('#speed').textContent=rate+'×'};
  $('#speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;speed()};
  $('#full').onclick=async()=>{try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(box.requestFullscreen)await box.requestFullscreen();
    else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
    else box.classList.toggle('max');
  }catch{box.classList.toggle('max')}};
  speed();change();update();
 }
 function graph(){
   let X=j=>42+5.2*j,Y=cm=>244-4.4*cm;
   let p=`<svg viewBox="0 0 582 282" role="img" aria-label="${tr('平均横移，单位厘米','Mean drift in centimetres')}">`;
   for(let n=0;n<=50;n+=10)p+=`<path d="M42 ${Y(n)}H562" stroke="#d7dfe3"/><text x="29" y="${Y(n)+5}" text-anchor="end">${n}</text>`;
   p+='<text x="28" y="14">cm</text>';
   for(let j=0;j<=100;j+=25)p+=`<text x="${X(j)}" y="269" text-anchor="${j===100?'end':j===0?'start':'middle'}">${fmt(j/50,1)}${j===100?' s':''}</text>`;
   for(const m of models)p+=`<polyline points="${curves[m].points.map((y,i)=>X(i)+','+Y(y)).join(' ')}" class="${m}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${m==='final'?3.8:2.7}" ${m==='ppo'?'stroke-dasharray="6 5"':''}/>`;
   const svg=$('#graph');
   svg.innerHTML=p+'<g id="marker"></g></svg>';
   const marker=()=>{
    let dots=`<path d="M${X(frame)} 20V244" stroke="#667781"/>`;
    for(let m of models){
      let val=curves[m].points[frame];
      dots+=`<circle cx="${X(frame)}" cy="${Y(val)}" r="4.5" stroke="white" fill="currentColor" stroke-width="1.5" class="${m}"/>`;
      $('#v_'+m).textContent=fmt(val);
    }
    $('#now').textContent=fmt(frame/50)+' s';$('#marker').innerHTML=dots;
    $('#time').value=frame;$('#time').style.setProperty('--ratio',frame+'%');
    $('#time').setAttribute('aria-valuetext',fmt(frame/50)+' s');
   };
   $('#time').oninput=e=>{frame=+e.target.value;marker()};
   svg.onpointermove=svg.onpointerdown=e=>{
     const rect=svg.querySelector('svg').getBoundingClientRect();
     frame=Math.max(0,Math.min(100,Math.round(((e.clientX-rect.left)*582/rect.width-42)/5.2)));marker();
   };
   marker();
 }
 function mobileTitles(){
   for (const table of all('.tableWrap table')) {
     const titles=Array.from(table.querySelectorAll('thead th'),th=>th.firstChild.textContent);
     for(const row of table.tBodies[0].rows)
       for(const td of Array.from(row.cells).slice(1))td.dataset.title=titles[td.cellIndex];
   }
 }
 function highlight(){
   const top=window.innerHeight*.26;
   let current=seq.filter(id=>$('#'+id)?.getBoundingClientRect().top<=top).at(-1)||'abstract';
   if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current='explore';
   all('#nav a').forEach(a=>{if(a.hash==='#'+current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 }
 function render(restore){
  document.documentElement.lang=en?'en':'zh-CN';
  document.title=tr('GUARD · 人形机器人视觉跑酷抗扰恢复','GUARD · Push recovery for visual humanoid parkour');
  shell();
  $('#page').innerHTML=sections.map(([, , ,content])=>content()).join('');
  mobileTitles();graph();drawExample();bindFeedback();playControls(restore);highlight();
 }
 function menu(open){$('#nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',String(open));$('.menu').innerHTML=ic(open?'close':'menu',23)}
 document.addEventListener('click',e=>{
   const b=e.target.closest('button,a');
   if(!b||!b.classList.contains('menu'))menu(false);
   if(!b)return;
   if(b.classList.contains('menu'))menu(!$('#nav').classList.contains('open'));
   if(b.dataset.lang){
     if((b.dataset.lang==='en')===en)return;
     const v=$('#movie'),restore={time:v.currentTime,play:!v.paused};v.pause();
     const focusY=innerHeight*.26;
     const active=['.phaseDemo','.weightFigure','#feedback'].find(sel=>{
       const {top,bottom}=$(sel).getBoundingClientRect();
       return top<=focusY&&bottom>focusY;
     })||$('#nav [aria-current]').hash;
     const expanded=all('details').map(d=>d.open);
     en=b.dataset.lang==='en';try{localStorage.setItem('guard.story',b.dataset.lang)}catch{}
     render(restore);all('details').forEach((d,i)=>d.open=expanded[i]);
     $(active).scrollIntoView({behavior:'instant'});highlight();
   }else if(b.dataset.stat){
     spread=b.dataset.stat;$('#tables').innerHTML=dataTables();mobileTitles();$('#tables [aria-pressed=true]').focus({preventScroll:true});
   }else if(b.dataset.clip!==undefined||b.dataset.take!==undefined){
     const byCondition=b.dataset.clip!==undefined;
     $('#movie').pause();
     if(byCondition){clip=+b.dataset.clip;take=0}else take=+b.dataset.take;
     playControls({play:true});
     $((byCondition?'#clips':'#takes')+' [aria-pressed=true]').focus({preventScroll:true});
   }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);$('#player').classList.remove('max')}});
 window.addEventListener('scroll',highlight,{passive:true});
 window.addEventListener('resize',highlight);
 render();
})();
