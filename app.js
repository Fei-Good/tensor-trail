import {icons} from './lib/icons.js'
const $ = s => document.querySelector(s)
const app = $('#app'), dialog = $('#find')
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt = s => esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replaceAll('\n','<br>')
const icon = (name,size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
const num = n => String(n).padStart(2,'0')
const image = n => `<img class="sprite" src="assets/${n}.webp" width="80" height="80" alt="">`
const phases = ['全部','基础入门','模型架构','训练优化','评估与实战']
const colors = ['#b899ff','#52e1ee','#66e5af','#ffd367','#ff8ac5','#76dff8','#ffc379','#bb9aff','#fc838c','#ffac75','#79e6aa','#81c7ff','#70ceff','#ffca85','#bdafff','#ffdc58']
const labs = [
  ['卷积滑窗','移动卷积核，逐个观察乘积怎样变成特征图。',5,3],
  ['多头注意力','修改查询与键，比较各个头把注意力分给了谁。',6,4],
  ['过拟合与早停','改变耐心值，分清最佳轮次与停止时刻。',11,4],
  ['分组五折','切换外折，观察同一组的样本怎样一起移动。',11,6],
  ['Dice 与 IoU','在网格上画出预测区域，计算重叠和误差。',12,3]
]
const labFor = {5:0,6:1,10:2,11:3,12:4}
const courses = [], lessons = []
const key = 'tensortrail.v1'
const empty = () => ({done:[],quests:[],stars:[],wrong:[],notes:{},last:''})
let state=empty(), phase=0, grid=true, current='', worker, timer, toastTimer
const has = (type,id)=>state[type].includes(id)
const getLesson = id => lessons.find(l=>l.id===id)
function clean(obj){
  const x=empty()
  for(const k of ['done','stars','wrong']) if(Array.isArray(obj[k])) x[k]=[...new Set(obj[k].filter(getLesson))]
  for(const l of lessons){
    const note=obj.notes?.[l.id]
    if(typeof note==='string' && note.trim()) x.notes[l.id]=note.slice(0,8000)
  }
  if(Array.isArray(obj.quests))x.quests=courses.filter(c=>obj.quests.includes(c.n)).map(c=>c.n)
  if(getLesson(obj.last)) x.last=obj.last
  return x
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{notify('无法保存到当前浏览器，请导出学习档案备份。')}
}
function notify(msg){
  $('#toast').textContent=msg
  $('#toast').classList.add('show')
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)
}
function download(name,content){
  const url=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}))
  const a=document.createElement('a')
  a.download=name
  a.href=url
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function progress(c){return c.lessons.filter(l=>has('done',l.id)).length}
function meter(count,total){return `<span class="meter"><i style="width:${100*count/total}%"></i></span>`}
const href = l=>`#/learn/${l.id}`
const action = (url,label,symbol='arrow-right',extra='')=>`<a class="btn ${extra}" href="${url}">${label} ${icon(symbol)}</a>`
function resume(){
  const last=getLesson(state.last)
  return last&&!has('done',last.id)?last:lessons.find(l=>!has('done',l.id))||lessons[0]
}
function bar(){
  const links=[['','课程地图'],['labs','互动实验室'],['quest','编程挑战'],['me','学习档案']]
  $('#bar').innerHTML=`<div class="wrap top">
  <a class="brand" href="#/" aria-label="TensorTrail 首页"><img src="assets/planet.svg" width="42" height="38" alt="">TensorTrail</a>
  <nav>${links.map(([url,label])=>`<a href="#/${url}" class="${(current==='labs'||current==='me'||current==='quest'?current:'')===url?'on':''}">${label}</a>`).join('')}</nav>
  <div class="tools"><button data-action="search" class="search" aria-label="搜索课程">${icon('search',19)}<span>搜索课程</span><kbd>/</kbd></button>
  <a href="#/me" class="xp" title="每课 10 XP，每道编程题 30 XP"><span class="goldstar"></span>${state.done.length*10+state.quests.length*30} XP</a>
  <a href="#/me" aria-label="我的学习档案" class="avatar"><img src="assets/avatar.svg" width="38" height="38" alt=""></a></div></div>`
}
const crumbs = (...items) => `<div class="crumbs"><a href="#/map">${icon('map',16)} 课程地图</a>${items.map(s=>icon('chevron-right',14)+s).join('')}</div>`
function home(){
  app.innerHTML=`<section class="hero">
  <div class="sky"></div><div class="wrap">
  <div class="herotxt">
  <div class="pixel eyebrow"><i></i> DEEP LEARNING QUEST</div>
  <h1>深度学习<span>大冒险</span></h1>
  <p>从第一行 Python 到训练神经网络，<br>用代码和交互实验，逐步掌握深度学习。</p>
  <div class="actions"><a href="${href(resume())}" class="btn primary"><span class="triangle"></span>${!state.last?'开始学习':state.done.length===lessons.length?'重新温习':'继续学习'}</a><a href="#/map" class="btn">${icon('book-open',20)} 浏览课程</a></div>
  </div></div></section>
  <section class="wrap catalog" id="map">
  <div class="map-head"><h2><span class="map-icon"></span>课程地图</h2><span class="count">共 ${courses.length} 个模块 <b>·</b> ${lessons.length} 节课</span>
  <div class="switch"><button data-layout="grid" aria-label="网格视图">${icon('layout-grid')}</button><button data-layout="list" aria-label="列表视图">${icon('list',20)}</button></div></div>
  <div id="filters" class="tabs"></div><div id="modules"></div>
  </section>`
  catalog()
}
function catalog(){
  $('#filters').innerHTML=phases.map((t,i)=>`<button data-phase="${i}" aria-pressed="${i===phase}">${t}</button>`).join('')
  document.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.layout==='grid')===grid))
  $('#modules').className=grid?'cards':'rows'
  $('#modules').innerHTML=courses.filter(c=>!phase||c.phase===phase).map(c=>{
    const done=progress(c)
    return `<a href="#/module/${c.n}" class="card" style="--color:${colors[c.n-1]}">
    <div class="art">${image(c.n)}</div>
    <div class="pixel number">MODULE ${num(c.n)}</div>
    <h3>${esc(c.title)}</h3><p>${esc(c.intro)}</p>
    <div class="meta">${icon('book-open',16)} ${c.lessons.length} 节课 ${meter(done,c.lessons.length)}<span>${Math.round(100*done/c.lessons.length)}%</span></div>
    </a>`
  }).join('')
}
function row(l,full=true){
  return `<a class="row" href="${href(l)}"><span class="ordinal ${has('done',l.id)?'ok':''}">${has('done',l.id)?icon('check'):num(l.j)}</span><div><strong>${esc(l.title)}</strong><p>${full?esc(l.c.title):fmt(l.lead)}</p></div>${has('stars',l.id)?icon('bookmark-check'):''}${icon('chevron-right')}</a>`
}
function modulePage(c){
  const next=c.lessons.find(l=>!has('done',l.id))||c.lessons[0]
  const prev=courses[c.n-2],after=courses[c.n]
  const lab=labs[labFor[c.n]]
  app.innerHTML=`<section class="narrow">
    ${crumbs(phases[c.phase])}
    <div class="moduleTitle" style="--color:${colors[c.n-1]}">${image(c.n)}
    <div><div class="number pixel">MODULE ${num(c.n)}</div><h1>${esc(c.title)}</h1><p>${esc(c.intro)}</p></div>
    </div>
    <div class="moduleBtns">${action(href(next),progress(c)?'继续学习':'开始学习','arrow-right','primary')}
    <div class="meta">已完成 ${progress(c)} / ${c.lessons.length} ${meter(progress(c),c.lessons.length)}</div>
    ${lab?action('#/labs/'+labFor[c.n],lab[0],'flask-conical'):''}</div>
    ${taskLink(c)}
    <div class="lessonList">${c.lessons.map(l=>row(l,false)).join('')}</div>
    <div class="spread">${prev?action('#/module/'+prev.n,'上一模块','arrow-left'):''}${after?action('#/module/'+after.n,'下一模块'):''}</div></section>`
}
function search(){
  dialog.innerHTML=`<div class="searchhead">${icon('search',22)}<input type="search" id="query" placeholder="搜索课程、知识点或代码" aria-label="搜索课程、知识点或代码"><button aria-label="关闭" data-action="close">${icon('x',22)}</button></div>
  <div class="quick">${['数据预处理','卷积','多头注意力','早停','五折','消融'].map(s=>`<button data-key="${s}">${s}</button>`).join('')}</div><div id="results"></div>`
  dialog.showModal()
  const q=$('#query')
  q.oninput=()=>{
    const term=q.value.trim().toLowerCase()
    const terms=term.split(/\s+/)
    const found=term?lessons.filter(l=>terms.every(t=>l.text.includes(t))).sort((a,b)=>Number(b.title.toLowerCase().includes(term))-Number(a.title.toLowerCase().includes(term))):[]
    $('#results').innerHTML=term?`<p class="meta">找到 ${found.length} 节相关课程</p>${found.map(l=>row(l)).join('')}`:''
    $('#results').scrollTop=0
  }
  q.onkeydown=e=>{if(e.key==='Enter') $('#results a')?.click()}
  q.focus()
}
const native = code => /\b(torch|torchvision|scipy|cv2|skimage|pandas|sklearn|matplotlib|PIL)\b/.test(code)
let activeQuest=null
const editor = (local,nb)=>`    <div class="editor">
    <div class="edhead"><span>${icon('code-xml')} main.py</span><div>
    <button data-action="reset" title="还原代码" aria-label="还原代码">${icon('rotate-ccw',16)}</button>
    <button data-action="copy" aria-label="复制代码" title="复制代码">${icon('copy',16)}</button>
    <button data-action="download" aria-label="下载代码" title="下载代码">${icon('download',16)}</button>
    </div></div>
    <div class="edit"><pre aria-hidden="true"><code></code></pre><textarea id="code" spellcheck="false" wrap="off" autocorrect="off" autocapitalize="off" aria-label="Python 代码"></textarea></div>
    <div class="runrow">${local?`<small>本课需本地 Python 环境或 Colab，<a href="#/guide">查看配置</a>。Notebook 含本章原始示例。</small><a class="btn primary" target="_blank" rel="noopener" href="${nb}">打开 Colab ${icon('external-link',15)}</a>`:`<small>Python 3 · 浏览器内运行<br>首次需加载运行环境</small><button data-action="run" id="run" class="btn primary">${icon('play',15)} 运行代码</button>`}</div>
    <pre id="console" class="output" aria-live="polite" hidden></pre></div>
`
function taskLink(c){
  return `<a class="labjump challenge" href="#/quest/${c.n}">${icon('terminal')} 编程挑战 · ${esc(c.quest.title)} ${icon('arrow-right')}</a>`
}
function quests(c){
  if(!c){
    app.innerHTML=`<section class="narrow space"><h1>编程挑战</h1>
    <p class="lead">每个模块都有一道可以在线运行的编程题。通过全部测试用例即可获得 30 XP。</p>
    <div class="lessonList">${courses.map(m=>`<a href="#/quest/${m.n}" class="row"><span class="ordinal ${has('quests',m.n)?'ok':''}">${has('quests',m.n)?icon('check'):num(m.n)}</span>
    <div><strong>${esc(m.quest.title)}</strong><p>${esc(m.title)} · ${m.quest.tests.length} 个测试用例</p></div>${icon('chevron-right')}</a>`).join('')}</div></section>`
    return
  }
  const q=c.quest
  activeQuest=c
  app.innerHTML=`<article class="narrow guide">
  ${crumbs('<a href="#/quest">编程挑战</a>',`<a href="#/module/${c.n}">${esc(c.title)}</a>`)}
  <div class="spread"><span class="number pixel">QUEST ${num(c.n)}</span><span id="bonus">${has('quests',c.n)?'已通过':'+30 XP'}</span></div>
  <h1>${esc(q.title)}</h1><p class="lead">${fmt(q.prompt)}</p>
  <h2>补全函数</h2>
  ${editor(false,'')}
  <details class="fold"><summary>测试用例 · ${q.tests.length} 组 ${icon('chevron-down')}</summary>
  <pre class="answer">${q.tests.map(([args,y])=>esc('solve('+args.map(x=>JSON.stringify(x)).join(', ')+') → '+JSON.stringify(y))).join('\n')}</pre></details>
  <details class="fold"><summary>提示 ${icon('lightbulb')}</summary><p>${fmt(q.hint)}</p></details>
  <details class="fold"><summary>参考解法 ${icon('code-xml')}</summary><pre class="answer">${window.highlight(q.answer)}</pre></details>
  <div class="spread next">${action('#/module/'+c.n,'复习本章','book-open')}${c.n<courses.length?action('#/quest/'+(c.n+1),'下一题','arrow-right','primary'):action('#/me','学习档案','trophy','primary')}</div></article>`
  bindEditor(q.starter,false)
}

function lessonPage(l){
  const c=l.c, prev=lessons[l.idx-1], next=lessons[l.idx+1], lab=labFor[c.n]
  state.last=l.id
  save()
  const local=native(l.code)
  const nb=`https://colab.research.google.com/github/Fei-Good/tensor-trail/blob/main/notebooks/${num(c.n)}.ipynb`
  app.innerHTML=`<section class="wrap read">
    ${crumbs(`<a href="#/module/${c.n}">${esc(c.title)}</a>`,`第 ${l.j} / ${c.lessons.length} 课`)}
    <div class="reader">
    <aside><details id="side" ${matchMedia('(min-width:1050px)').matches?'open':''}><summary>${icon('list')} 本章目录 ${icon('chevron-down',16)}</summary>
    ${c.lessons.map(x=>`<a href="${href(x)}" class="${x===l?'active':''}"><span data-status="${x.id}">${has('done',x.id)?icon('check',15):num(x.j)}</span>${esc(x.title)}</a>`).join('')}
    <a href="#/quest/${c.n}">${icon('terminal',16)} 本章编程挑战</a>
    <a href="notebooks/${num(c.n)}.ipynb" download>${icon('download',16)} 本章 Notebook</a>
    <a href="#/module/${c.n}" class="back">${icon('arrow-left',16)} 返回模块</a></details></aside>
    <article>
    <div class="spread"><span class="number pixel">LESSON ${num(c.n)}.${num(l.j)}</span><button data-action="star" id="star"></button></div>
    <h1>${esc(l.title)}</h1><p class="lead">${fmt(l.lead)}</p>
    ${l.parts.map(([h,t])=>`<h2>${fmt(h)}</h2><p>${fmt(t)}</p>`).join('')}
    <div class="callout"><strong>${icon('lightbulb')} 易错点</strong><p>${fmt(l.pitfall)}</p></div>
    ${lab!==undefined?`<a class="labjump" href="#/labs/${lab}">${icon('flask-conical')} 互动实验 · ${labs[lab][0]} ${icon('arrow-right')}</a>`:''}
    <h2>动手写代码</h2>
    ${editor(local,nb)}
    <details class="fold"><summary>预期输出与解读 ${icon('chevron-down')}</summary><p>${fmt(l.output)}</p></details>
    <h2>试一试</h2><p>${fmt(l.task)}</p>
    <details class="fold"><summary>查看参考解法 ${icon('chevron-down')}</summary><p>${fmt(l.solution)}</p></details>
    <section class="quiz"><div class="spread"><h2>${icon('target',22)} 随堂挑战</h2><span id="bonus"></span></div>
    <p>${fmt(l.quiz[0])}</p>${l.quiz.slice(1,4).map((t,i)=>`<button data-answer="${i}"><b>${'ABC'[i]}</b><span>${fmt(t)}</span></button>`).join('')}
    <div id="feedback" aria-live="polite"></div></section>
    <details class="fold note"><summary>我的笔记 · 自动保存在此浏览器 ${icon('sticky-note')}</summary><textarea placeholder="写下你的理解、运行结果或待解决的问题…" maxlength="8000" id="note" aria-label="我的笔记"></textarea></details>
    ${l.j===c.lessons.length?taskLink(c):''}
    <div class="spread next">${prev?action(href(prev),'上一课','arrow-left'):`<span></span>`}${next?action(href(next),next.c===c?'下一课':'进入下一模块','arrow-right','primary'):action('#/me','学习档案','trophy','primary')}</div>
    </article>
    <aside class="contents"><h3>本课导航</h3>
    ${[...l.parts.map(p=>p[0]),'动手写代码','试一试','随堂挑战'].map((t,i)=>`<button data-scroll="${i}">${fmt(t)}</button>`).join('')}
</aside>
    </div></section>`
  updateStar(l)
  $('#bonus').textContent=has('done',l.id)?'已通过':'+10 XP'
  $('#note').value=state.notes[l.id]||''
  $('#note').oninput=e=>{
    if(e.target.value.trim()) state.notes[l.id]=e.target.value
    else delete state.notes[l.id]
    save()
  }
  bindEditor(l.code,local)
}
function bindEditor(initial,local){
  const code=$('#code'), pre=$('.edit pre')
  code.value=initial
  code.oninput=()=>{
    pre.firstChild.innerHTML=window.highlight( code.value )+'\n'
    code.style.height=Math.min(520,Math.max(142,code.value.split('\n').length*23+52))+'px'
    code.onscroll()
  }
  code.onscroll=()=>{pre.scrollTop=code.scrollTop;pre.scrollLeft=code.scrollLeft}
  code.onkeydown=e=>{
    if(e.key==='Enter' && (e.ctrlKey||e.metaKey) && !local){e.preventDefault();$('#run').click()}
  }
  code.oninput()
}
function updateStar(l){
  const yes=has('stars',l.id)
  $('#star').innerHTML=icon(yes?'bookmark-check':'bookmark')+(yes?'已收藏':'收藏')
  $('#star').setAttribute('aria-pressed',yes)
}
function answer(l,btn){
  const ok=Number(btn.dataset.answer)===l.quiz[4]
  document.querySelectorAll('[data-answer]').forEach(b=>b.classList.remove('bad','good'))
  btn.classList.add(ok?'good':'bad')
  if(ok){
    if(!has('done',l.id)){
      state.done.push(l.id)
      notify('挑战通过！获得 10 XP')
      bar()
    }
    state.wrong=state.wrong.filter(x=>x!==l.id)
    $('#bonus').textContent='已通过'
    $('[data-status="'+l.id+'"]').innerHTML=icon('check',15)
  }else if(!has('wrong',l.id))state.wrong.push(l.id)
  $('#feedback').innerHTML=ok?`<strong>回答正确</strong><p>${fmt(l.quiz[5])}</p>`:'<span>再想一想。已加入错题，答对后自动移除。</span>'
  save()
}
function stop(){
  worker?.terminate()
  worker=null
  clearTimeout(timer)
}
function run(){
  const out=$('#console'), btn=$('#run')
  const finish=(message,err=false)=>{
    stop()
    out.textContent=message
    out.classList.toggle('error',err)
    btn.innerHTML=icon('play',15)+' 运行代码'
  }
  if(worker)return finish('运行已停止。')
  out.hidden=false
  out.textContent='正在准备 Python 环境…'
  out.classList.remove('error')
  btn.textContent='停止运行'
  worker=new Worker('./worker.js')
  worker.onmessage=e=>{
    const {error,output,passed}=e.data
    finish(error||output,!!error||passed===false)
    if(activeQuest&&passed&&!has('quests',activeQuest.n)){
      state.quests.push(activeQuest.n)
      save()
      bar()
      $('#bonus').textContent='已通过'
      notify('全部用例通过！获得 30 XP')
    }
  }
  worker.onerror=()=>finish('运行环境未载入，请检查网络或下载代码在本地运行。',true)
  worker.postMessage({code:$('#code').value,tests:activeQuest?.quest.tests})
  timer=setTimeout(()=>finish('已超时，请检查网络或代码中是否有无限循环。',true),60000)
}
function profile(view='stars'){
  const list=view==='notes'?Object.keys(state.notes):state[view]||[]
  const ids={stars:'我的收藏',wrong:'错题复习',notes:'我的笔记',done:'已通过'}
  app.innerHTML=`<section class="narrow space"><h1>学习档案</h1>
    <div class="profile">${image(16)}
      <div><h2>${state.done.length*10+state.quests.length*30} XP</h2>
      <p>已通过 ${state.done.length} / ${lessons.length} 节课 · 完成 ${courses.filter(c=>progress(c)===c.lessons.length).length} 个模块 · 编程挑战 ${state.quests.length} / 16</p>
      ${meter(state.done.length,lessons.length)}</div>
      ${action(href(resume()),state.last?'继续学习':'开始学习','arrow-right','primary')}
    </div>
    <div class="tabs">${Object.keys(ids).map(k=>`<a aria-pressed="${k===view}" href="#/me/${k}">${ids[k]} ${k==='notes'?Object.keys(state.notes).length:state[k].length}</a>`).join('')}</div>
    <div class="lessonList">${list.length?list.slice().reverse().map(id=>row(getLesson(id))+(view==='notes'?`<p class="noteText">${esc(state.notes[id])}</p>`:'')).join(''):`<p class="empty">${({stars:'点击课文上方的「收藏」，就能在这里找到它。',wrong:'暂时没有错题。挑战答错后可在这里复习。',notes:'在课程末尾写下笔记，就能在这里回顾。',done:'通过课末挑战，即可点亮课程并获得 10 XP。'})[view]}</p>`}</div>
    <div class="backup"><p>进度与笔记仅保存在此浏览器。换设备或清理缓存前，请先导出备份。</p>
    <button class="btn" data-action="export">${icon('download')}导出档案</button>
    <button class="btn" data-action="import">${icon('upload')}导入档案</button><input type="file" id="file" hidden accept=".json"></div>
    </section>`
    $('#file').onchange=async e=>{
      const file=e.target.files[0]
      if(!file)return
      try{
        const json=JSON.parse(await file.text())
        if(!Array.isArray(json.done)||!Array.isArray(json.stars)||!json.notes)throw Error()
        const checked=clean(json)
        if(confirm('导入将替换现有记录。要载入这份包含 '+checked.done.length+' 节已通过课程的档案吗？')){
          state=checked
          save()
          route()
        }
      }catch{notify('无法识别该档案，请选择从本站导出的 JSON 文件。')}
      e.target.value=''
    }
}
function guide(){
  app.innerHTML=`<article class="narrow guide">${crumbs('学习指南')}<h1>怎样使用这套课程</h1>
  <p>课程从显微成像中的配对预测、失焦恢复、多模态融合与下游分类问题出发。所有演算均为教学示例。先猜结果，再运行代码，修改一个条件，最后用自己的话解释变化。</p>
  <h2>三条推荐路线</h2>
  ${[['第一次接触深度学习',[1,2,3,4,5,9,10,11]],['研究图像生成与动态融合',[3,5,6,7,8,9,12,16]],['准备评估实验与复现',[11,12,13,14,15,16]]].map(([name,path])=>`<h3>${name}</h3><p>${path.map(n=>`<a href="#/module/${n}">${courses[n-1].title}</a>`).join(' → ')}</p>`).join('')}
  <h2>如何执行示例</h2>
  <p>带有「运行代码」的示例使用本地浏览器内的 Python 3 与 NumPy。首次运行时会按需下载解释器，运行之间不共享变量。代码可直接编辑，也可以还原、复制和下载。请在离开本课前下载想保留的修改。</p>
  <p>含 PyTorch 的例子可在 Colab 打开本章 Notebook，选择对应标题的单元格执行。Colab 是外部服务，可能需要登录。也可以在本机安装 Python 3.12，在独立虚拟环境里执行 <code>python -m pip install numpy torch</code>，再下载代码并运行 <code>python main.py</code>。示例使用合成数据，无需采集文件或预训练权重。</p>
  <h2>如何记录进度</h2>
  <p>答对一节课的挑战得 10 XP，每个模块的编程题通过全部用例可得 30 XP。重复答题不会累加。收藏与笔记可在学习档案中找到。档案只保存在此浏览器，不会在设备间自动同步。</p>
  <h2>参考资料与延伸阅读</h2>
  <p>编程与模型实现可查阅 <a href="https://docs.python.org/zh-cn/3/tutorial/">Python 教程</a>、<a href="https://numpy.org/doc/stable/user/basics.broadcasting.html">NumPy 广播</a>、<a href="https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html">PyTorch 自动微分</a>、<a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.MultiheadAttention.html">多头注意力</a> 和 <a href="https://docs.pytorch.org/docs/stable/notes/amp_examples.html">混合精度示例</a>。</p>
  <p>验证与评估可对照 <a href="https://scikit-learn.org/stable/modules/cross_validation.html">scikit-learn 交叉验证指南</a>、<a href="https://scikit-image.org/docs/stable/api/skimage.metrics.html">scikit-image 图像指标</a>、<a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_rel.html">SciPy 配对检验</a>。</p>
  <p>原始论文可从 <a href="https://arxiv.org/abs/1505.04597">U-Net</a>、<a href="https://arxiv.org/abs/1611.07004">pix2pix</a> 和 <a href="https://arxiv.org/abs/1706.03762">Attention Is All You Need</a> 开始。像素风格和短练习设计参考了 <a href="https://www.codedex.io/">Codédex</a>。</p></article>`
}
async function labPage(i){
  const [name,intro,c,j]=labs[i]
  app.innerHTML=`<section class="narrow labPage space"><h1>互动实验室</h1>
  <div class="tabs">${labs.map(([n],k)=>`<a aria-pressed="${k===i}" href="#/labs/${k}">${n}</a>`).join('')}</div>
  <h2>${name}</h2><p class="lead">${intro}</p>
  <div id="lab"></div>
  <div class="spread"><a class="btn" href="${href(courses[c-1].lessons[j-1])}">${icon('book-open')} 配套课程</a>
  ${action('#/labs/'+((i+1)%labs.length),'下一个实验')}</div></section>`
  const el=$('#lab')
  const {renderLab}=await import('./labs.js')
  if(el.isConnected)renderLab(el,i)
}
function route(){
  stop()
  dialog.close()
  dialog.replaceChildren()
  activeQuest=null
  const [,dest,arg]=location.hash.split('/')
  current=dest||''
  const mod=courses[Number(arg)-1], lesson=getLesson(arg)
  if(dest==='module'&&mod) modulePage(mod)
  else if(dest==='learn'&&lesson) lessonPage(lesson)
  else if(dest==='quest')quests(mod)
  else if(dest==='labs')labPage(labs[+arg]?+arg:0)
  else if(dest==='me')profile(['stars','wrong','notes','done'].includes(arg)?arg:'stars')
  else if(dest==='guide')guide()
  else home()
  bar()
  document.title=(app.querySelector('h1')?.textContent||'课程地图')+' · TensorTrail'
  scrollTo(0,0)
  if(dest==='map')$('#map').scrollIntoView()
}
document.addEventListener('click',async e=>{
  if(e.target===dialog)dialog.close()
  const item=e.target.closest('button,a')
  if(!item)return
  if(item.hash&&item.hash===location.hash){
    e.preventDefault()
    if(item.hash==='#/map') $('#map')?.scrollIntoView({behavior:'smooth'})
    else {dialog.close();scrollTo(0,0)}
  }
  const d=item.dataset, l=getLesson(state.last)
  if(d.phase!==undefined){phase=Number(d.phase);catalog()}
  if(d.layout){grid=d.layout==='grid';catalog()}
  if(d.key){$('#query').value=d.key;$('#query').oninput();$('#query').focus()}
  if(d.answer!==undefined)answer(l,item)
  if(d.scroll!==undefined)document.querySelectorAll('article h2')[+d.scroll].scrollIntoView({behavior:'smooth'})
  switch(d.action){
    case 'search':search();break
    case 'close':dialog.close();break
    case 'star':
      if(has('stars',l.id)) state.stars=state.stars.filter(id=>id!==l.id)
      else state.stars.push(l.id)
      updateStar(l);save();break
    case 'export':download('tensortrail.json',JSON.stringify(state,null,2)); break
    case 'import':$('#file').click();break
    case 'run':run();break
    case 'copy':
      try{await navigator.clipboard.writeText($('#code').value);notify('代码已复制')}
      catch{$('#code').select();notify('请使用系统快捷键复制')}
      break
    case 'reset':$('#code').value=activeQuest?.quest.starter??l.code;$('#code').oninput();stop();$('#console').hidden=true;if($('#run'))$('#run').innerHTML=icon('play',15)+' 运行代码';break
    case 'download':download('main.py',$('#code').value);break
  }
})
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')||dialog.open)return
  if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k')){e.preventDefault();search()}
})
async function start(){
  const names=Array.from({length:16},(_,i)=>num(i+1))
  const [challenges,...all]=await Promise.all(['challenges',...names].map(name=>fetch('courses/'+name+'.json').then(r=>r.json())))
  all.forEach((c,i)=>{
    c.quest=challenges[i]
    c.n=i+1
    c.phase=i<4?1:i<8?2:i<11?3:4
    courses.push(c)
    c.lessons.forEach((l,j)=>{
      l.text=(c.title+' '+JSON.stringify(l)).toLowerCase()
      Object.assign(l,{id:num(c.n)+'-'+num(j+1),j:j+1,idx:lessons.length,c})
      lessons.push(l)
    })
  })
  try{state=clean(JSON.parse(localStorage.getItem(key))||{})}catch{}
  window.addEventListener('hashchange',route)
  route()
}
start().catch(e=>{
  console.error(e)
  app.innerHTML='<div class="wrap space">课程没有加载成功，请检查连接后刷新。离线预览请通过本地 HTTP 服务打开。</div>'
})
