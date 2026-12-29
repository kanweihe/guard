'use strict';
// All coordinates are local to the figure, including downloaded SVGs.
window.guardFigures = function(english) {
 const t=(zh,en)=>english?en:zh;
 const colors=['#374955','#1266ac','#c13c12'];
 const shades=['#f2f5f6','#f0f7ff','#fff2e9'];
 const names=['Baseline','Residual PPO','GUARD'];
 const notes=[
   t('视觉编码器融合深度、本体历史和指令。解码器将视觉编码与本体历史转成 29 维动作。','The encoder fuses depth, body history and commands. The decoder maps that code and body history to 29 joint targets.'),
   t('编码器从观测和指令得到 u。PPO 修正 u 后再解码，并根据扰动估计给 29 个关节分别加上残差。','The encoder maps observations and commands to u. PPO adjusts u before decoding and adds a correction for each joint using disturbance estimates.'),
   t('Baseline 先生成原动作 a₀。GUARD 保留视觉编码 z，根据冲击和漂移调整观测副本，再用同一解码器算出动作差 Δa。','Baseline produces the original action a₀. GUARD keeps z, adjusts a copy of the observations using impact and drift estimates, then reuses the decoder to compute the change Δa.')
 ];
 const heights=[86,169,239];
 function fig(i,compact=false) {
   const col=colors[i], w=compact?332:980;
   const h=compact?[177,316,398][i]:heights[i];
   const suffix='ax'+i+(compact?'m':'d');
   const n='#25333d';
   function txt(x,y,a,b,align='middle',c=n,bold=true){
      return `<text text-anchor="${align}" fill="${c}" x="${x}" y="${y}" font-size="${b}" font-weight="${bold?600:400}">${a}</text>`;
   }
   function arrow(d,hot=false,no=false){
     return `<path d="${d}" fill="none" stroke="${hot?col:'#687984'}" stroke-width="1.6" ${no?'':'marker-end="url(#'+suffix+(hot?1:0)+')"'} />`
   }
   function node(x,y,width,label,sub,style=0){
     const ink=style===2?'#fff':style?col:n;
     return `<rect x="${x}" y="${y}" width="${width}" height="56" rx="7" fill="${style===2?col:style?shades[i]:'#fff'}" stroke="${style?col:'#a8b7bf'}" stroke-width="1.1"/>`+
        txt(x+width/2,y+23,label,compact?13:16,'middle',ink)+txt(x+width/2,y+42,sub,compact?11.7:13.5,'middle',style?ink:'#4a5b67',false);
   }
   let a='';
   const enc=t('编码器','Encoder'), dec=t('解码器','Decoder'),act=t('关节动作','Joint targets');
   const obs=t('观测与指令','Obs. + command'),z=t('视觉编码','Visual code'), orig=t('原动作','Original action');
   const res=t('编码残差','Latent residual'),joint=t('关节残差','Joint residual');
   const est=t('冲击与漂移','Impact + Drift'), K=t('线性反馈 K','Feedback K');
   const detect=t('扰动估计器','Push estimator'), second=t('再次解码','Decode again');
   const gate=t('受推检测','Push detection');
   const input=[obs,'h, d, c'],encoder=[enc,'u = E(h, d, c)'],base=['Baseline',t('编码器 + 解码器','Encoder + decoder')];
   const latent=[res,'z′ = tanh(u + δu)',1],motor=[joint,'PPO · δa ∈ ℝ²⁹',1];
   const original=[orig,'a₀ = D(z, h)'],output=[act,'a₀ + g · Δa',2];
   const estimates=[est,t('Impact + Drift','6 + 4 signals'),1],feedback=[K,'4 × 20 → b ∈ ℝ⁴',1];
   const again=[second,'D(z, h + Pb)'],onset=[gate,'Onset · h, c → g',1];
   if(!compact){
     // Align shared stages across all three rows. Arrows show the main signal paths.
     const cols=[[2,165],[208,144],[393,162],[596,170],[807,171]];
     const box=(j,y,parts)=>node(cols[j][0],y,cols[j][1],...parts);
     const first=(y,model)=>box(0,y,input)+arrow('M167 '+(y+28)+'H207')+box(1,y,model);
     if(i===0){
       a=first(15,encoder)+arrow('M352 43H392')+box(2,15,[z,'z = tanh(u)'])+arrow('M555 43H595')+
         box(3,15,[dec,'D(z, h)'])+arrow('M766 43H806')+box(4,15,[orig,'a₀ ∈ ℝ²⁹',2]);
     }else if(i===1){
       a=first(7,encoder)+arrow('M352 35H392',true)+box(2,7,latent)+arrow('M555 35H595')+
         box(3,7,[dec,'D(z′, h)'])+arrow('M766 35H806')+box(4,7,[act,'D(z′, h) + δa',2])+
         arrow('M84 63V130H207',true)+box(1,102,[detect,'h, c',1])+
         arrow('M352 130H595',true)+txt(474,152,t('速度、速度变化、受推概率','Velocity, change, push score'),13.5,'middle',col,false)+
         arrow('M474 130V64',true)+box(3,102,motor)+arrow('M766 130H892V64',true)+txt(909,99,'δa',15,'middle',col);
     }else{
       a=first(7,base)+arrow('M352 35H392')+box(2,7,original)+arrow('M555 35H806')+
         txt(681,25,'a₀',15)+box(4,7,output)+
         arrow('M84 63V119H207',true)+arrow('M84 119V202H207',true)+
         arrow('M247 63V90')+arrow('M474 63V77H317V90')+
         box(1,91,estimates)+arrow('M352 119H392',true)+box(2,91,feedback)+
         arrow('M555 119H595',true)+box(3,91,again)+arrow('M766 119H855V64',true)+
         txt(835,96,'Δa',15,'middle',col)+
         box(1,174,onset)+arrow('M352 202H931V64',true)+
         txt(642,191,t('恢复权重 g 控制动作差的幅度','Recovery weight g scales the action change'),14.5,'middle',col,false);
     }
   }else{
     const pair=(y,left,right)=>node(2,y,144,...left)+arrow('M146 '+(y+28)+'H185')+node(186,y,144,...right);
     if(i===0)a=pair(8,input,encoder)+arrow('M258 64V84H74V105')+
       pair(106,[z,'z = tanh(u)'],[dec,'a₀ = D(z, h)',2]);
     if(i===1)a=pair(5,input,encoder)+arrow('M74 61V87',true)+arrow('M258 61V87',true)+
       node(2,88,144,detect,'h, c',1)+arrow('M146 116H185',true)+node(186,88,144,...latent)+
       arrow('M74 144V170',true)+arrow('M258 144V170')+
       node(2,171,144,...motor)+node(186,171,144,dec,'D(z′, h)')+
       arrow('M74 227V256',true)+arrow('M258 227V256')+
       node(34,257,264,act,'D(z′, h) + δa',2);
     if(i===2){
       const box=(x,y,parts)=>node(x,y,134,...parts);
       a=box(16,5,input)+arrow('M150 33H181')+box(182,5,base)+
         arrow('M249 61V86')+box(182,87,original)+
         arrow('M83 61V86',true)+arrow('M182 115H151')+box(16,87,estimates)+
         arrow('M83 143V168',true)+box(16,169,feedback)+arrow('M150 197H181',true)+box(182,169,again)+
         arrow('M16 33H4V279H15',true)+box(16,251,onset)+
         arrow('M83 307V334',true)+arrow('M249 225V334',true)+txt(263,283,'Δa',13,'middle',col)+
         arrow('M316 115H328V363H317')+txt(307,319,'a₀',13)+node(16,335,300,...output);
     }
   }
   const defs=['#687984',col].map((c,j)=>`<marker id="${suffix}${j}" markerWidth="6" markerHeight="6" refX="5.6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('');
   return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${names[i]} · ${notes[i]}" viewBox="0 0 ${w} ${h}" font-family="Arial, Microsoft YaHei, sans-serif" class="${compact?'compact':'wide'}"><defs>${defs}</defs><rect width="100%" height="100%" fill="white"/>${a}</svg>`;
 }
 function file(){
    let y=46;
    const content=names.map((s,i)=>{
      const top=y;
      y+=heights[i]+72;
      return `<g transform="translate(30 ${top})"><text font-family="Arial" font-size="22" font-weight="700" fill="${colors[i]}">${s}</text><svg x="0" y="16" width="980" height="${heights[i]}" `+fig(i).slice(5)+'</g>';
    }).join('');
    const height=y-24;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 ${height}" width="1560" height="${height*1.5}"><rect width="1040" height="${height}" fill="white"/>${content}</svg>`;
 }
 function terrain(idx){
    // Schematic profiles for a vault, a stepped course and a vault + hurdle + vault.
    const block=(x,width,height,top='#fd7446',front='#eb481c')=>{
       let y=89-height;
       return `<path d="M${x} 89h${width}l22 -11h-${width}z" fill="#ced6da"/><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${front}"/><path d="M${x} ${y}l22 -11h${width}l-22 11z" fill="${top}"/><path d="M${x+width} ${y}l22 -11v${height}l-22 11z" fill="#ad3211"/>`
    };
    const obstacles=[block(97,42,42),block(58,73,37)+block(152,48,21),block(33,35,43)+block(123,9,32)+block(187,34,36)];
    const course=['M13 74C57 74 77 15 129 16S191 75 247 75','M13 74C34 67 38 30 80 30S143 52 179 50S213 62 247 74','M6 78Q46 -32 90 60Q126 -9 155 59Q202 -25 249 75'];
    const dots=[[129,16],[80,30],[124,26]];
    return `<svg viewBox="0 0 262 108" aria-hidden="true"><path d="M3 89H239L261 78H25Z" fill="#e8ecee"/><path d="M3 89H239" stroke="#b3bdc2"/>${obstacles[idx]}<path d="${course[idx]}" stroke="#344953" fill="none" stroke-width="1.45" stroke-dasharray="4 4"/><circle r="3.6" cx="${dots[idx][0]}" cy="${dots[idx][1]}" fill="#344953"/></svg>`;
 }
 return {names,fig,notes,terrain,file};
};
