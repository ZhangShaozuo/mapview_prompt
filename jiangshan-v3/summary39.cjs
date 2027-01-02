// Aggregate the independent reports, never turn them into an art approval.
const fs=require('fs'),assert=require('node:assert/strict'),base='evidence/v39/';
const read=f=>JSON.parse(fs.readFileSync(base+f+'.json'));
const rows=read('records'),sheet=read('exam-check');
assert.equal(rows.length,6);
const out=['# 六图试游 · 自检汇总','',
'每个入口只需相应的一份 HTML。工作分支的记录可沿提交回退。表内的 P95 是本轮首组八轨中的最高值，超过 100 ms 的帧按八轨合计。首载各取一次。每项链接下有试游散列、同机三期对照和实录。','',
'| 试游 | 城郭 / 门 | 行程 / 查询 | 首载 ms | P95 ms | 长帧 | 峰值 MiB | 证据 |',
'|---|---:|---:|---:|---:|---:|---:|---|'];
let total=0,ports=0,lookups=0,trip=0;
for(const t of rows){
 const k=t.page.split('/')[0],b=read(k+'/optimized');
 assert.equal(b.sha256,t.sha);
 assert(t.defects.length+t.misses.length+t.blocked.length===0&&!t.release);
 assert(read('answers').filter(v=>v.map===k).every(v=>v.sha===t.sha));
 const puts=t.tracks.reduce((n,r)=>n+r[4],0);
 out.push('| ['+t.name+']('+t.page+') | '+t.defenses+' / '+t.gates+' | '+t.poses+' / '+t.lookups+' | '+t.openMs.toFixed(0)+' | '+Math.max(...t.tracks.map(r=>r[3])).toFixed(1)+' | '+puts+' | '+Math.round(t.peak)+' | [检查]('+k+'/CHECK.md) · [史地]('+k+'/HISTORY.md) · [地名]('+k+'/names.tsv) · [实拍]('+k+'/map/) |');
 total+=t.defenses;ports+=t.gates;lookups+=t.lookups;trip+=t.poses;
}
out.push('','按各包分别计数，跨图重复的城郭也参与测试。共 '+total+' 处城郭、'+ports+' 道城门、'+trip+' 个行程镜位和 '+lookups+' 项地名查询。外部盲辨题共 '+read('answers').length+' 幅，表单已测试，尚无外部答案。峰值为 JS 堆，未包含全部显存。','',
'北疆首组末轨曾出现 1024.5 ms 停顿。[末轨复跑](north/repeat.json)与[八轨整组复跑](north/control.json)均未复现。保留原异常，尚不能解释成因。北疆、南中旧基准有部分时段并行采样。另有[北疆 150 秒记录](north/extended.json)及[三道两堡与交替冷启动对照](speed/README.md)。三道八轨单次首载仍慢于旧基准。各机位的通行检查、逐帧时间和局部绕行筛查均不能证明全部自由镜头没有遮挡、突跳或可攀绕路径。');
fs.writeFileSync(base+'SUMMARY.md',out.join('\n')+'\n');
console.log(total,ports,trip,lookups,read('answers').length);
