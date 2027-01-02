// Mix all six editions into one transportable offline sheet. Answers never enter the sheet.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('url'),{chromium}=require('playwright');
const root=process.env.RESULT_DIR||'evidence/v37/',keys=['three','south','north','heluo','han','jing'];
const items=[],codes=new Set(),answer=[],questions=[];
for(const map of keys){
 const dir=root+map+'/review/',sha=require('./'+root+map+'/offline.json').sha256;
 const rows=JSON.parse(fs.readFileSync(dir+'key.json'));
 assert(rows.length>=6);
 for(const t of rows){
  assert.equal(sha,t.sha);assert.deepEqual(t.v.slice(2,5),[6.3,.295,.79]);
  const jpeg=fs.readFileSync(dir+'exam/'+t.code+'.jpg');
  items.push({...t,map,jpeg})
 }
}
for(const group of ['A','B']){
 const pool=items.filter(t=>t.code.startsWith(group));
 for(const id of ['汉城','乐城','南郑','沔阳','成固','长安','洛阳','成都','襄阳','江陵'])assert(pool.some(t=>t.id===id));
 const i0=answer.length;
 while(pool.length){
  const [{map,id,answers,code:source,v,sha,jpeg}]=pool.splice(crypto.randomInt(pool.length),1);
  const code=group+String(answer.length-i0+1).padStart(2,'0');
  answer.push({code,map,id,answers,source,v,sha});questions.push({code,src:'data:image/jpeg;base64,'+jpeg.toString('base64')});
  assert(!codes.has(code));codes.add(code)
 }
}
const html=`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>聚落观察</title>
<style>*{box-sizing:border-box}body{margin:auto;padding:1rem 3vw;background:#17211e;color:#efe7d4;max-width:1480px;font:17px/1.6 system-ui}header,nav{display:flex;align-items:center;gap:.7em;flex-wrap:wrap}header{justify-content:space-between;border-bottom:1px solid #7c745a}h1{font:600 24px serif;letter-spacing:.14em}main{display:grid;grid-template-columns:minmax(0,3fr) minmax(16rem,1fr);gap:1.4rem;align-items:start;margin:1.3rem auto}img{display:block;width:100%;cursor:zoom-in}button,select{font:inherit;color:inherit;background:#324c40;padding:.4rem .8rem;border-radius:4px;border:1px solid #9f9c82}button:hover{background:#4e6459}button:disabled{opacity:.4}textarea{display:block;width:100%;background:#fbf3de;color:#1d2c23;font:inherit;border-radius:4px;resize:vertical;padding:.5em;margin:.24em 0 .65em}small{color:#cfbea2}img.big{position:fixed;inset:0;height:100%;object-fit:contain;background:#101010;cursor:zoom-out}progress{width:10rem;accent-color:#caae73}@media(max-width:940px){main{display:block}aside{margin-top:1rem}}</style>
<header><h1>聚落观察</h1><nav><b id="group"></b><progress></progress><span id="counter"></span></nav></header>
<main><div><img alt="观察画面"><p id="hint"></p><nav><button id="prev">上一幅</button><select aria-label="题号"></select><button id="next">下一幅</button></nav></div>
<aside><label>大致地域<textarea rows="1"></textarea></label><label>聚落等级与主要用途<textarea rows="2"></textarea></label><label>观察依据、疑点与把握程度<textarea rows="4"></textarea></label><button id="save">保存匿名记录</button><p><small>无需姓名。可以留空。输入只在当前页面保留，关闭或刷新前请保存。点击图片放大或返回。</small></p></aside></main>
<script>
const q=${JSON.stringify(questions)},answers=q.map(({code})=>({code,notes:['','','']})),el=s=>document.querySelector(s),pic=el('img'),fields=[...document.querySelectorAll('textarea')],menu=el('select');let i=0;
q.forEach(({code},j)=>menu.add(new Option(code,j)));
function update(){let n=answers.filter(r=>r.notes.some(t=>t.trim())).length;el('progress').max=q.length;el('progress').value=n;el('#counter').textContent='已记 '+n+' / '+q.length}
function show(j){if(j<0||j>=q.length)return;i=j;pic.src=q[i].src;menu.selectedIndex=i;el('#prev').disabled=!i;el('#next').disabled=i===q.length-1;el('#group').textContent=q[i].code;
el('#hint').textContent=q[i].code.startsWith('A')?'先按建筑、院落和布局判断。完成 A 组后再看 B 组。':'请再说明主要生计、用水和运输关系。';
fields.forEach((f,k)=>f.value=answers[i].notes[k]);update()}
fields.forEach((f,k)=>f.oninput=()=>{answers[i].notes[k]=f.value;update()});
el('#prev').onclick=()=>show(i-1);el('#next').onclick=()=>show(i+1);menu.onchange=()=>show(menu.selectedIndex);pic.onclick=()=>pic.classList.toggle('big');
onkeydown=e=>{if(e.key==='Escape')pic.classList.remove('big');if(['SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)};
el('#save').onclick=()=>{const a=document.createElement('a');a.download='聚落观察.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(answers,null,1)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};show(0)
</script></html>`;
(async()=>{
 const b=await chromium.launch({channel:'chrome'}),file=root+'exam.html';
 try{
  if(fs.existsSync(file)&&!process.env.NEW_EXAM)throw Error('保留已有题序。如需新一轮请先归档题本与答案，再设 NEW_EXAM=1');
  fs.writeFileSync(file,html);fs.writeFileSync(root+'answers.json',JSON.stringify(answer,null,1));
  const p=await b.newPage({offline:true});await p.goto(pathToFileURL(file).href);
  const log=await p.evaluate(async()=>{
   const sizes=[];
   for(let k=0;k<q.length;k++){
    await pic.decode();sizes.push([pic.naturalWidth,pic.naturalHeight]);if(k!==i||el('#group').textContent!==q[k].code)throw Error('题序');
    el('#next').click()
   }
   return sizes
  });
  assert(log.every(([w,h])=>w===1280&&h===720));
  const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
  const blank=JSON.parse(fs.readFileSync(await dl.path()));assert.deepEqual(blank,questions.map(({code})=>({code,notes:['','','']})));
  const hash=name=>crypto.createHash('sha256').update(fs.readFileSync(root+name)).digest('hex');
  const meta={images:log.length,size:log[0],blankExport:true,exam:hash('exam.html'),key:hash('answers.json')};
  fs.writeFileSync(root+'exam-check.json',JSON.stringify(meta,null,1));console.log(meta)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
