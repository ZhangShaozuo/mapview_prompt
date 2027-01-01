const fs=require('fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const keys=['three','north','south','heluo','han','jing'],table=[];
for(const key of keys){
 const file='江山行-'+require('./'+key+'.cjs').name+'.html',before=fs.readFileSync(file);
 execFileSync(process.execPath,['pack.cjs',key],{stdio:'inherit'});
 const after=fs.readFileSync(file);
 const row={key,file,sha:require('crypto').createHash('sha256').update(after).digest('hex'),bytes:after.length,unchanged:before.equals(after)};
 console.log(key,row.unchanged);table.push(row);
 assert(row.unchanged,'重新打包内容有变，需重新验证 '+key)
}
fs.writeFileSync('evidence/v37/packed.json',JSON.stringify(table,null,1))
