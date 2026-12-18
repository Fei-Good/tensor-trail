
const css = `
.lab{--mint:#64e7d1;--lilac:#b195ff;--sun:#ffd354;--dim:#aab4cf;--edge:#323954;color:#f2f5ff;background:#13172b;border:1px solid var(--edge);border-radius:16px;padding:clamp(13px,3vw,28px);container-type:inline-size;font-size:15px;line-height:1.7;margin:22px 0}
.lab .ltop,.lab .lrow{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
.lab .ltop{justify-content:space-between;padding-bottom:18px;border-bottom:1px solid var(--edge);margin-bottom:20px}
.lab .ltop>div{flex:1 1 12em}
.lab .llabel{display:block;color:var(--dim);font-size:13px;margin-bottom:8px}
.lab .lchoices{display:flex;flex-wrap:wrap;gap:6px}
.lab button{border:1px solid var(--edge);border-radius:7px;font-size:14px;min-height:36px;padding:4px 12px;background:#1c223c;line-height:1.4;color:inherit}
.lab button[aria-pressed=true]{border-color:var(--mint);background:#18363d;color:var(--mint)}
.lab button:hover{border-color:white}
.lab button:focus-visible,.lab input:focus-visible{outline:2px solid #fff;outline-offset:2px;z-index:1}
.lab .lreset{color:var(--dim);background:none}
.lab .ltiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:18px}
.lab .lbox{padding:16px;border-radius:12px;border:1px solid var(--edge);background:#0e1224}
.lab .lnum,.lab .lmatrix{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-variant-numeric:tabular-nums}
.lab .lnum{font-weight:600;color:var(--mint)}
.lab .lmatrix{display:grid;gap:4px;margin:auto;width:100%}
.lab .lmatrix>*{display:grid;place-items:center;background:#222943;border:1px solid transparent;border-radius:5px;aspect-ratio:1;min-width:0;min-height:0;padding:0}
.lab .lmatrix .lhot{color:var(--sun);border-color:var(--sun);background:#433b2b}
.lab .lmatrix .lpos{background:#203f45;color:var(--mint)}
.lab .lmatrix .lneg{background:#382d58;color:#d8c5ff}
.lab .lfoot{margin-top:23px;color:var(--dim);font-size:14px}
.lab .lfoot>div{padding-top:14px;border-top:1px solid var(--edge);margin-top:14px}
.lab strong{color:var(--sun)}
.lab .lsuccess{color:var(--mint)}
.lab .lrange{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:14px;margin-bottom:14px}
.lab .lrange>span{flex:0 0 auto}
.lab .lrange input{accent-color:var(--mint);flex:1;min-width:0}
.lab .lrange output{min-width:3em;text-align:right}
.lab .lweight{display:grid;grid-template-columns:2.5em 1fr 4em 4em;gap:6px;align-items:center;text-align:right;font-size:13px;margin:12px 0}
.lab .lweight i{height:15px;background:#29304c;border-radius:4px;overflow:hidden}
.lab .lweight i span{display:block;height:100%;background:var(--mint)}
.lab .lbar{display:flex;gap:4px;margin-top:4px}
.lab .lbar span{background:currentColor;height:5px;border-radius:2px;flex:1 1 0}
.lab .lfold{display:grid;gap:8px;grid-template-columns:repeat(5,1fr);margin:20px 0}
.lab .lfold>div{display:grid;gap:6px;text-align:center;min-width:0;font-size:14px}
.lab .lfold article{padding:8px;border-radius:6px;background:#222943}
.lab .llegend{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;margin-bottom:12px}
.lab .lgraph{display:block;width:100%;height:auto}
.lab .lscore{font-size:24px;line-height:1.25}
.lab .lmetric{display:flex;gap:20px;flex-wrap:wrap;margin:18px 0}
.lab .lmetric span{display:block;color:var(--dim);font-size:13px}
@container(max-width:530px){.lab .lfold{gap:4px}.lab .lfold article{padding:4px;font-size:12px}.lab .lbar{gap:2px}.lab .lbox{padding:11px}.lab .lmetric{gap:14px}}
@container(max-width:610px){
  .lab .lconv{grid-template-columns:1fr 1fr;gap:14px}
  .lab .lconv>div:first-child{grid-column:1/-1}
  .lab .lconv .llabel{text-align:center}
  .lab #lsum{font-size:13px}
  .lab .ltop:has(.lchoices){align-items:flex-start}
  .lab .lchoices button{padding-inline:8px}
}
`
const range = (n, fn) => Array.from({length:n}, (_, i)=>fn(i)).join('')
const slider = (name, label, min, max, value, step=1) =>
  `<label class="lrange"><span>${label}</span><input type="range" name="${name}" min="${min}" max="${max}" value="${value}" step="${step}"><output class="lnum">${value}</output></label>`
const matrix = (n, data, size=36) =>
  `<div class="lmatrix" style="grid-template-columns:repeat(${n},1fr);max-width:${size*n}px">${data}</div>`
const choices = (labels, active=0) =>
  `<div class="lchoices">${labels.map((label,i)=>`<button aria-pressed="${i===active}" data-index="${i}">${label}</button>`).join('')}</div>`
const metric = (label, value) => `<div><span>${label}</span><b class="lnum lscore">${value}</b></div>`

export function renderLab(el, index){
  const demo = [conv, attention, stopping, folds, masks][index]
  if(!demo) return
  el.innerHTML=`<style>${css}</style><div class="lab">
    <div class="ltop"><div></div><button class="lreset">↺ 重置</button></div>
    <div class="lmain"></div><div class="lfoot"><p></p><div role="status"></div></div></div>`
  const $ = selector=>el.querySelector(selector)
  const goal = (done, text)=>{
    $('.lfoot>div').innerHTML = `<strong class="${done?'lsuccess':''}">${done?'✓ 已达成':'试一试'}　</strong>${text}`
  }
  const init = (controls, main, explanation)=>{
    $('.ltop>div').innerHTML=controls
    $('.lmain').innerHTML=main
    $('.lfoot p').innerHTML=explanation
  }
  const select = (fn)=>{
    const buttons = el.querySelectorAll('[data-index]')
    buttons.forEach((b,i)=>b.onclick=()=>{
      buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
      fn(i)
    })
  }
  const sliders = (update)=>{
    el.querySelectorAll('.lrange input').forEach(input=>{
      input.oninput=()=>{
        input.nextElementSibling.textContent=input.value
        update()
      }
    })
  }
  $('.lreset').onclick=()=>{
    renderLab(el,index)
    $('.lreset').focus({preventScroll:true})
  }
  demo({$,init,goal,sliders,select})
}

function conv({$,init,goal,select}){
  const pixels=[0,0,1,2,2, 0,0,1,3,3, 0,0,1,3,3, 0,0,1,2,2, 0,0,1,1,1]
  const kernels=[[-1,0,1,-1,0,1,-1,0,1],[-1,-1,-1,0,0,0,1,1,1],[0,-1,0,-1,5,-1,0,-1,0]]
  let type=0, at=0
  init(choices(['竖直边缘','水平边缘','锐化']),
    `<div class="ltiles lconv">
    <div><span class="llabel">输入 · 5 × 5</span><div id="limage"></div></div>
    <div><span class="llabel">卷积核 · 3 × 3</span><div id="lkernel"></div></div>
    <div><span class="llabel">输出 · 点选移动</span>${matrix(3,range(9,i=>`<button data-cell="${i}"></button>`),60)}</div></div>
    <div class="lbox" style="margin-top:22px"><span class="llabel">窗口内逐项相乘，按行求和</span><div class="lnum" id="lsum"></div></div>`,
    '这里按深度学习中常用的互相关计算，不翻转卷积核。步幅为 1，不填充，不加偏置。每条边可放下 5 − 3 + 1 = 3 个窗口。竖直边缘核的响应等于右列之和减左列之和。')
  const paint=()=>{
    const kernel=kernels[type]
    const patch=i=>kernel.map((_,j)=>(Math.floor(i/3)+Math.floor(j/3))*5+i%3+j%3)
    const product=i=>patch(i).map((p,j)=>pixels[p]*kernel[j])
    const values=kernel.map((_,i)=>product(i).reduce((a,b)=>a+b))
    $('#limage').innerHTML=matrix(5,range(25,i=>`<span class="${patch(at).includes(i)?'lhot':''}">${pixels[i]}</span>`))
    $('#lkernel').innerHTML=matrix(3,range(9,i=>`<span class="${kernel[i]<0?'lneg':kernel[i]>0?'lpos':''}">${kernel[i]}</span>`),60)
    values.forEach((v,i)=>{
      const btn=$(`[data-cell="${i}"]`)
      btn.textContent=v
      btn.setAttribute('aria-pressed',String(i===at))
      btn.setAttribute('aria-label',`第 ${Math.floor(i/3)+1} 行第 ${i%3+1} 列，值 ${v}`)
      btn.onclick=()=>{at=i; paint()}
    })
    const terms=product(at)
    const rowSums=[0,3,6].map(i=>terms[i]+terms[i+1]+terms[i+2])
    const factor=v=>v<0?`(${v})`:v
    $('#lsum').innerHTML=range(3,r=>`<div>${range(3,c=>{const j=r*3+c;return `${c?' + ':''}${pixels[patch(at)[j]]}×${factor(kernel[j])}`})} = ${rowSums[r]}</div>`)+`<strong>合计 ${values[at]}</strong>`
    goal(type===0 && values[at]===Math.max(...values),'用竖直边缘核，找出左右亮度差最大的窗口。')
  }
  select(i=>{type=i; paint()})
  paint()
}

function attention({$,init,goal,sliders}){
  init('<b>两组查询 · 三个位置</b>',
    `<div class="ltiles">
      <div>${slider('q1','头 1 的 Q',-3,3,1,.1)}${slider('q2','头 2 的 Q',-3,3,-1,.1)}</div>
      <div>${slider('k','位置 B 的 K',-3,3,0,.1)}<small class="llabel">固定 Kₐ = 1，K꜀ = −1，V = [2, 4, 8]</small></div></div>
      <div class="ltiles" id="lheads"></div>
      <div id="lout" class="lnum" style="margin-top:16px"></div>`,
    '这里直接调整投影后的查询。两个头共用同一组键和值，键的维度为 1，缩放因子 √1 = 1。每个头用 Q × K 得到三个分数，分别取指数再除以指数之和，得到 Softmax 权重。用权重对 V 加权求和后，把两个头的输出拼接，实际网络还会做输出投影。')
  const update=()=>{
    const keys=[1,+$('[name=k]').value,-1], values=[2,4,8]
    const heads=[1,2].map(n=>{
      const q=+$(`[name=q${n}]`).value
      const scores=keys.map(k=>q*k)
      const exp=scores.map(v=>Math.exp(v-Math.max(...scores)))
      const weights=exp.map(v=>v/exp.reduce((a,b)=>a+b))
      const out=weights.reduce((a,b,i)=>a+b*values[i],0)
      return {scores,weights,out}
    })
    $('#lheads').innerHTML=heads.map(({scores,weights,out},h)=>`
      <div class="lbox">
        <b style="color:${h?'var(--lilac)':'var(--mint)'}">注意力头 ${h+1}</b>
        <div class="lweight" style="color:var(--dim)"><span>位置</span><span></span><span>权重</span><span>分数</span></div>
        ${weights.map((w,i)=>`<div class="lweight"><b>${'ABC'[i]}</b><i><span style="width:${100*w}%;background:${h?'var(--lilac)':'var(--mint)'}"></span></i><span>${(w*100).toFixed(1)}%</span><span>${scores[i].toFixed(2)}</span></div>`).join('')}
        <div class="lnum">输出 ${out.toFixed(3)}</div>
      </div>`).join('')
    $('#lout').textContent=`拼接结果 [${heads.map(h=>h.out.toFixed(3)).join(', ')}]`
    goal(heads[0].weights[1]>.8 && heads[1].weights[1]<.1,'让头 1 分给 B 的权重超过 80%，同时让头 2 分给 B 的权重低于 10%。')
  }
  sliders(update)
  update()
}

function stopping({$,init,goal,sliders}){
  init('<b>模拟训练 · 最多 20 轮</b>',
    `<div class="ltiles">${slider('wait','耐心值',1,8,3)}${slider('delta','最小改进',0,0.1,0,.01)}</div>
    <div class="lbox">
      <div class="llegend"><b style="color:var(--mint)">● 训练损失</b><b style="color:var(--lilac)">● 验证损失</b><b style="color:var(--sun)">┆ 保存轮次</b><b>┆ 停止轮次</b></div>
      <div id="lplot"></div>
    </div><div class="lmetric" id="lrecord"></div><p id="lresult"></p>`,
    '验证损失必须比上次保存的值低，且降幅严格大于最小改进，才会保存参数并清零计数。连续未改进的次数达到耐心值就停止，并恢复所保存的参数。淡色部分是模拟的后续走势，真实早停时看不到它。曲线仅用于演示，测试集不参与早停。')
  const valid=[92,76,64,57,49,44,46,45,39,36,38,37,41,45,43,52,56,61,64,69]
  const train=[88,72,59,47,41,37,33,30,27,24,21,19,17,15,13,12,11,10,9,8]
  const update=()=>{
    const wait=+$('[name=wait]').value, delta=Math.round(100*+$('[name=delta]').value)
    let saved=0, stop=valid.length-1
    for(let i=1;i<valid.length;i++){
      if(valid[saved]-valid[i]>delta) saved=i
      if(i-saved>=wait){stop=i;break}
    }
    const x=i=>40+21*i, y=v=>198-1.8*v
    const line=(arr,color,from,to,opacity)=>`<polyline fill="none" stroke="${color}" stroke-width="2.5" opacity="${opacity}" points="${arr.slice(from,to+1).map((v,i)=>`${x(i+from)},${y(v)}`).join(' ')}"/>`
    $('#lplot').innerHTML=`<svg class="lgraph" role="img" aria-label="第${saved+1}轮保存，第${stop+1}轮停止" viewBox="0 0 455 231" font-size="15" fill="var(--dim)">
      ${[0,25,50,75,100].map(v=>`<text x="1" y="${y(v)+5}">${v/100}</text><path d="M40 ${y(v)}H439" stroke="var(--edge)"/>`).join('')}
      ${[1,5,10,15,20].map(v=>`<text text-anchor="middle" x="${x(v-1)}" y="221">${v}</text>`).join('')}
      ${[train,valid].map((a,i)=>{const c=i?'var(--lilac)':'var(--mint)';return line(a,c,0,stop,1)+line(a,c,stop,19,.27)}).join('')}
      ${[saved,stop].map((v,i)=>`<g stroke="${i?'white':'var(--sun)'}"><path d="M${x(v)} 18V198" stroke-dasharray="4 4"/><circle cx="${x(v)}" cy="${y(valid[v])}" r="5" fill="${i?'white':'var(--sun)'}"/></g>`).join('')}
    </svg>`
    $('#lrecord').innerHTML=metric('保存轮次',saved+1)+metric('停止轮次',stop+1)+metric('保存时验证损失',(valid[saved]/100).toFixed(2))+metric('停止时验证损失',(valid[stop]/100).toFixed(2))
    $('#lresult').textContent=stop<9?'早停发生在短暂波动期，错过了后续的下降。试着增大耐心值。':saved!==9?'最小改进过滤掉了部分微小下降。保存的轮次可能与观测到的最低点不同。':'第 10 轮后，训练损失继续降低，验证损失整体回升，出现了过拟合迹象。'
    goal(saved===9 && stop===13,'调整参数，在第 10 轮保存，连续 4 轮没有有效改进后停止。')
  }
  sliders(update)
  update()
}

function folds({$,init,goal,select}){
  const groups=[[4,2],[2,5],[3,3],[1,4],[3,4]]
  const seen=new Set()
  init(choices(['第 1 折','第 2 折','第 3 折','第 4 折','第 5 折']),
    `<div class="llegend"><b style="color:var(--mint)">● 外层训练</b><b style="color:var(--sun)">● 外层留出</b><span>每条短线代表一个样本</span></div>
    <div class="lfold" id="lsplit"></div>
    <div class="lmetric" id="lcounts"></div>
    <div class="lbox"><span class="llabel">留出记录 · 每组只在一折被评估</span><div class="lrow" id="lseen"></div></div>`,
    'A 到 J 是 10 个独立来源，每个来源有 1 到 5 个样本。预先把来源分到 5 个互斥的桶，每次整桶留出，其余桶用于训练。每折都要重新初始化模型，仅用训练部分估计标准化参数。调参和早停需要从训练部分另划内层验证组。')
  const names='ABCDEFGHIJ'
  const update=fold=>{
    seen.add(fold)
    $('#lsplit').innerHTML=groups.map((counts,i)=>`
      <div style="color:${fold===i?'var(--sun)':'var(--mint)'}">
        <b>${fold===i?'留出':'训练'}</b>
        ${counts.map((n,j)=>`<article>${names[2*i+j]} · ${n}<div class="lbar">${range(n,()=>'<span></span>')}</div></article>`).join('')}
      </div>`).join('')
    const count=groups[fold].reduce((a,b)=>a+b), total=groups.flat().reduce((a,b)=>a+b)
    $('#lcounts').innerHTML=metric('训练样本',total-count)+metric('留出样本',count)+metric('来源交集','0')+metric('已查看折数',`${seen.size}/5`)
    $('#lseen').innerHTML=range(5,i=>`<span style="color:${seen.has(i)?'var(--mint)':'var(--dim)'}">${seen.has(i)?'✓':'○'} ${names[2*i]}、${names[2*i+1]}</span>`)
    goal(seen.size===5,'依次查看全部五折，确认每个来源只留出一次。留出组数相同，样本数仍可不同。')
  }
  select(update)
  update(0)
}

function masks({$,init,goal}){
  const truth=new Set([8,9,10,15,16,17,18,22,23,24,25,30,31,32,38])
  const pred=new Set([...truth].map(i=>i+1))
  init('<b>点按方格，添加或移除预测像素</b>',
    `<div class="ltiles">
      <div>${matrix(7,range(49,i=>`<button data-pixel="${i}"></button>`),45)}</div>
      <div class="lbox">
        <div class="llegend"><b style="color:var(--mint)">✓ 重叠</b><b style="color:var(--sun)">＋ 多画</b><b style="color:var(--lilac)">○ 漏画</b></div>
        <button id="lclear">清空预测</button>
        <div class="lmetric" id="lvalues"></div>
        <div id="lformula"></div>
      </div>
    </div>`,
    '参考区域固定，预测由你绘制。TP 是正确覆盖的像素数，FP 是多画的像素数，FN 是漏画的像素数。IoU 用交集除以并集，Dice 用两倍交集除以两张掩膜的面积之和。对同一对掩膜，Dice = 2 × IoU / (1 + IoU)。两者都不奖励正确预测的背景。')
  const update=()=>{
    let tp=0
    for(let i=0;i<49;i++){
      const cell=$(`[data-pixel="${i}"]`)
      const ref=truth.has(i), on=pred.has(i)
      if(ref && on) tp++
      cell.textContent=ref?(on?'✓':'○'):(on?'＋':'')
      cell.style.background=ref?(on?'#204643':'#393158'):(on?'#4a3e26':'#242b44')
      cell.style.color=ref?(on?'var(--mint)':'var(--lilac)'):'var(--sun)'
      cell.setAttribute('aria-pressed',String(on))
      cell.setAttribute('aria-label',`第 ${Math.floor(i/7)+1} 行第 ${i%7+1} 列，参考${ref?'前景':'背景'}，预测${on?'前景':'背景'}`)
      cell.onclick=()=>{
        if(on) pred.delete(i)
        else pred.add(i)
        update()
      }
    }
    const fp=pred.size-tp, fn=truth.size-tp
    $('#lvalues').innerHTML=metric('TP',tp)+metric('FP',fp)+metric('FN',fn)
    $('#lformula').innerHTML=`<div>Dice = ${2*tp} / ${pred.size+truth.size}</div><div class="lnum lscore">${(2*tp/(pred.size+truth.size)).toFixed(3)}</div>
      <div style="margin-top:12px">IoU = ${tp} / ${tp+fp+fn}</div><div class="lnum lscore">${(tp/(tp+fp+fn)).toFixed(3)}</div>`
    goal(fp===0 && fn===0,'修正所有多画和漏画的像素，让两个分数同时达到 1。')
  }
  $('#lclear').onclick=()=>{pred.clear(); update()}
  update()
}
