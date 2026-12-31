// 교사용 빌드. Node.js 내장 기능만 쓰며 배포 HTML은 네트워크에 연결하지 않습니다.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read = file=>readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const common=['core/drawing','assets/scenes','assets/sports','core/physics','core/character','core/sfx','core/effects'];
const controls=['core/project','core/input','core/engine','ui/characters','ui/workshop'];
const list={A:['config','levels','rules'],B:['config','levels','skills','rules'],C:['config','levels','rules'],
  D:['config','levels','rules'],E:['config','levels','dialogues','rules']};
const notices='<pre hidden id="licenses">'+['zzfx','lucide'].map(n=>read('vendor/'+n+'/LICENSE')).join('\n')
  .replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre>';
const icons=Object.fromEntries(readdirSync('vendor/lucide/icons').filter(n=>n.endsWith('.svg')).sort().map(file=>{
  const svg=read('vendor/lucide/icons/'+file);
  if(!/^[a-z0-9-]+\.svg$/.test(file)||/<(?!\/?(?:svg|path|circle|ellipse|rect|line|polyline|polygon|g)\b)|\bon\w+=|href=|url\(/i.test(svg))throw Error(file);
  return [file.slice(0,-4),svg];
}));
// 소스의 따옴표 안에 이름이 적힌 아이콘만 넣습니다. 새 스킬 카드의 아이콘도 자동으로 들어갑니다.
const words=new Set([...controls,...Object.entries(list).flatMap(([k,files])=>files.map(file=>'games/'+k+'/'+file))]
  .flatMap(f=>read(f+'.js').split(/["'`]/)));
const used=Object.fromEntries(Object.entries(icons).filter(([name])=>words.has(name)));
const loader='const icons='+JSON.stringify(used)+';\n';
mkdirSync('dist',{recursive:true});mkdirSync('tools',{recursive:true});
const results=new Map();
for (const [dest,keys,view] of [
  ['index.html','ABCDE','edit'],...Object.keys(list).map(k=>['dist/'+k+'.html',k,'edit']),
  ['dist/festival.html','ABC','play'],['tools/character-prep.html','A','prep']
]){
  const scripts=[...common,...[...keys].flatMap(k=>list[k].map(file=>'games/'+k+'/'+file)),...controls];
  const js=loader+scripts.map(f=>'// '+f+'.js\n'+read(f+'.js')).join('\n')
    .replace('/*vendor-synth*/',()=>read('vendor/zzfx/ZzFXMicro.js'));
  if (/<\/script/i.test(js)) throw Error('스크립트 종료 문자열을 이스케이프하세요.');
  new Function('"use strict";\n'+js);
  const html=read('ui/shell.html').replace('/*css*/',()=>read('ui/style.css'))
   .replace('/*js*/',()=>js).replace('{}<!--mode-->',()=>JSON.stringify({view}))
   .replace('<!--external-notices-->',()=>notices);
  results.set(dest,html);
}
results.set("tools/icon-catalog.html",read("ui/catalog.html").replace("<!--items-->",()=>Object.entries(icons)
  .map(([name,svg])=>'<figure>'+svg+'<figcaption>'+name+'.svg</figcaption></figure>').join('\n')).replace('<!--licenses-->',()=>notices));
for (const [dest,html] of results){
  if(process.argv.includes('--check')){
    if(read(dest)!==html)throw Error(dest+' 파일을 다시 빌드하세요.');
  }else writeFileSync(dest,html);
}
console.log('배포 파일 '+results.size+'개 '+(process.argv.includes('--check')?'일치':'생성'));
