// Export the same control points used by the offline scene.
const fs=require('node:fs');
const {X,Z,S,W,H,ways,rivers,places}=Function(fs.readFileSync('land.js','utf8')+'\nconnectPlains();return {X,Z,S,W,H,ways,rivers,places}')();
const point=([x,z])=>'('+[x,z].map(v=>Number(v.toFixed(4))).join(', ')+')';
const lines=[
 '# 三道 · 既有坐标与扩展接点',
 '',
 '由 land.js 生成，沿用 V3 的局部场景单位。下列坐标为 (x, z)，x 向东，z 向南，y 为高度。原点在场景内部，无经纬度基准。主网格 x 从 −'+X+' 到 '+X+'，z 从 −'+Z+' 到 '+Z+'，每单位 '+S+' 格，含端点共 '+W+' × '+H+' 个样本。渲染地块每边 8 单位。远山只用于延长天际线。相机焦点的可移动范围另限 x ∈ [−76, 119]、z ∈ [−86, 83]。',
 '',
 '距离经过非等比压缩。秦岭两侧、陇山、汉中至剑阁、阴平至江由和成都平原各段不能共用公里换算。河宽、城郭、建筑与人物也有独立放大。向外衔接时应保持原有近景机位与节点，用多点分段拟合新区域。勿把这些数字直接当作经纬度或等比例里程。',
 '',
 '## 城点',
 '',
 '| 既有节点 | 中心 | 局部半宽 |',
 '|---|---|---:|',
 ...Object.entries(places).map(([k,p])=>'| '+k+' | '+point(p)+' | '+p[2]+' |'),
 '',
 '## 既有道路两端',
 '',
 '按控制点顺序列出两端及相邻控制点，供接线时判断方向。道路均可双向观察。当前道路端点均在主网格内，不能把地图边缘的空地视为已存在的干道。',
 '',
 '| 段名 | 首端 | 次点 | 倒数第二点 | 末端 |',
 '|---|---|---|---|---|',
 ...Object.entries(ways).map(([k,p])=>'| '+k+' | '+[p[0],p[1],p.at(-2),p.at(-1)].map(point).join(' | ')+' |'),
 '',
 '## 水系控制线',
 '',
 '编号从零起，与 rivers 数组一致，顺序自上游向下游。接边为末段控制点折线与主网格边界的交点，实际曲线略有偏离。第三项为局部半宽，未按古河岸测量。内接表示控制线在格内结束，也可能是支流与干流相接。',
 '',
 '| 编号 | 起点 | 末段起点 | 控制线终点 | 末宽 | 接边与半宽 |',
 '|---|---|---|---|---:|---|'
];
rivers.forEach((p,i)=>{
 const a=p.at(-2),b=p.at(-1);
 let t=1;
 for(const [axis,limit] of [[0,X],[1,Z]])if(Math.abs(b[axis])>limit)t=Math.min(t,(Math.sign(b[axis])*limit-a[axis])/(b[axis]-a[axis]));
 const c=a.map((v,k)=>v+t*(b[k]-v));
 const edge=Math.abs(c[0])>=X-.00001||Math.abs(c[1])>=Z-.00001;
 lines.push('| '+[i,point(p[0]),point(a),point(b),b[2],edge?point(c)+' · '+c[2].toFixed(3):'内接'].join(' | ')+' |')
});
fs.writeFileSync(process.env.CONTACT_SHEET||'LINKS.md',lines.concat('','## 独立分图','', '[北疆同点采样](evidence/v36/north/JOINS.md) · 北疆全局 z = 局部 z − 136。局部 z 为 49 至 96 时沿用三道地表，40 至 49 向新地形过渡。','','[南中同点采样](evidence/v36/south/JOINS.md) · 南中全局 z = 局部 z + 160。局部 z 为 −96 至 −72 时沿用三道地表，−72 至 −64 向新地形过渡。泸水水位 y = 0，滇池水面 y = 3.27，高差压缩。').join('\n')+'\n')
