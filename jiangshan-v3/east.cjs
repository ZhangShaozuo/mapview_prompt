// An x-offset edition. Reuse the parent road, river and model generators.
// Preserve the whole western strip, including both Tongguan approaches.
exports.source=read=>{
 let helpers=read('region.js').split('function farmstead')[1];
 helpers='function farmstead'+helpers.replaceAll('inherited(z)','eastKeep(x)').replace('if(water[k]<.54','if(pad[k]<.24||water[k]<.54');
 const model=read('model.js').replace('let c=cos(angle)','let c=cos(angle)').replace('wet=z>7||z>0&&x<47&&x>22','wet=!eastern&&(z>7||z>0&&x<47&&x>22)').replace('||height[i]>(x>34','||!eastern&&height[i]>(x>34');
 return ['let eastern=false;',read('land.js'),model,read('stories.js'),read('plains.js'),read('passes.js'),read('heluo.js'),read('east.js'),'const standHistory='+read('trees-heluo.json')+';',helpers,read('detail.js')].join('\n')
}
