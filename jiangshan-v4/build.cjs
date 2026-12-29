// node build.cjs. No dependencies or HTTP server needed for the portable file.
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8')
 .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,file)=>'<script>\n'+fs.readFileSync(file,'utf8')+'\n</script>')
 .replace(/readImage\('(relief.webp|elevation.png)'\)/g,(_,file)=>'readImage("data:image/'+file.split('.')[1]+';base64,'+fs.readFileSync(file).toString('base64')+'")');
fs.writeFileSync('江山行-天下.html',html);
