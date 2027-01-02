// Only update the work-branch Three Roads trial, never the release HTML.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root='evidence/v39/speed/',result='evidence/v39/three/三道整肃试游.html';
const read=f=>JSON.parse(fs.readFileSync(root+f+'.json','utf8'));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const old=read('three-geometry'),current=read('garrison-geometry'),lanes=read('lanes'),views=read('after/three-after');
assert.deepEqual(old.stages,current.stages);
for(const field of Object.keys(old.fields)){
 if(!['maps','wallRecords','circuits','log39'].includes(field))assert.equal(old.fields[field],current.fields[field],field)
}
assert.equal(hash(root+'prior.html'),old.before);
assert.equal(read('before/three-before').sha,old.before);
assert.equal(current.before,hash(root+'garrison.html'));
assert.equal(current.after,hash(root+'fast.html'));
assert.deepEqual(current.mismatch,[]);
assert.equal(current.count,old.count);
assert.equal(current.after,views.sha);
assert.equal(current.after,lanes.sha);
assert.equal(lanes.rows.length,14);
assert(lanes.rows.every(r=>r.gap>=.017));
assert.equal(Object.keys(views.shots).length,12);
assert.equal(views.test.length,2);
assert(views.test.every(r=>r.checks.length===9&&r.checks.every(c=>c.gap>=.017)));
assert([old.before,current.after].includes(hash(result)));
fs.copyFileSync(root+'fast.html',result);
console.log(result,hash(result));
