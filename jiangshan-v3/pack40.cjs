// Recreate both prior and current Three Roads workbench trials. Do not
// update the public release. Stop before replacing the trial on any error.
const {execFileSync}=require('node:child_process');
function step(file,...args){
 execFileSync(process.execPath,[file+'.cjs',...args],{stdio:'inherit'})
}
for(const mode of ['--prior','--garrison']){
 step('town39','map',mode);
 step('compact39',mode,'--apply');
 step('fast40',mode);
 step('match40','three',mode);
}
step('lanes40');
step('bastion40');
step('promote40');
