// node pack.cjs — combine the local scripts and the first-frame preview.
const fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8').replaceAll('\r\n','\n');
if(process.argv[2]&&process.argv[2]!=='three'){
  require('./editions.cjs').build(process.argv[2]);
  return
}
const poster=fs.readFileSync('views/autumn.jpg').toString('base64');
const output=read('index.html')
  .replace('views/autumn.jpg','data:image/jpeg;base64,'+poster)
  .replace(/<script defer src="([a-z]+\.js)"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>');
fs.writeFileSync('江山行-三道.html',output);

