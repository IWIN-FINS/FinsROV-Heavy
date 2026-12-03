export const photoIds=['motor-layout','motor-panel','motor-socket','motor-esc'];
export const guideAssets=Object.fromEntries([
 ...photoIds.map(id=>[`../assets/device-guides/${id}.jpg`,`docs/assets/device-guides/${id}.jpg`]),
 ['../assets/device-guides/manifest.json','docs/assets/device-guides/manifest.json'],
 ...['terminal-18.jpg','terminal-20.jpg','manifest.json'].map(name=>[`../assets/terminal-guides/${name}`,`docs/assets/terminal-guides/${name}`]),
 ...['image_01.jpg','image_02.png','image_03.jpg','image_04.jpg','image_05.jpg','image_06.jpg','image_07.png','image_08.png','image_09.png'].map(name=>[`../assets/jetson/${name}`,`docs/assets/jetson/${name}`]),
 ...['3131198342Modbus通讯协议 - FD.pdf','protocol-manifest.json'].map(name=>[`../../hardware/electrical/references/pressure-rs485/${name}`,`hardware/electrical/references/pressure-rs485/${name}`]),
]);
export const assetPath=source=>`guide/${source}`;
export const guideLinks={
 ...Object.fromEntries(Object.entries(guideAssets).map(([link,source])=>[link,assetPath(source)])),
 '../README.zh-CN.md':'#/wiring',
 'terminal-identification.zh-CN.md':'#/device/terminal-20/guide/terminal-identification',
 '05-pressure-sensors.zh-CN.md':'#/device/terminal-20/guide/pressure-modbus',
};
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=path=>path.startsWith('<')&&path.endsWith('>')?path.slice(1,-1):path;
function inline(s){
 const token=/(!?)\[([^\]]+)\]\((<[^>]+>|[^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g;
 let result='',offset=0;
 for(const m of s.matchAll(token)){
  result+=escape(s.slice(offset,m.index));offset=m.index+m[0].length;
  if(m[4])result+=`<code>${escape(m[4])}</code>`;
  else if(m[5])result+=`<strong>${escape(m[5])}</strong>`;
  else{const path=normalize(m[3]),url=guideLinks[path];
   if(m[1]){if(!guideAssets[path]||!/\.(jpg|png)$/.test(path))throw Error(`Unreviewed guide image: ${path}`);result+=`<a href="${escape(url)}" target="_blank" rel="noopener"><img src="${escape(url)}" alt="${escape(m[2])}" loading="lazy"></a>`;}
   else result+=url?`<a href="${escape(url)}">${escape(m[2])}</a>`:escape(m[2]);
  }
 }
 return result+escape(s.slice(offset));
}
export function renderGuide(markdown){
 const lines=markdown.trim().split(/\r?\n/),out=[];
 for(let i=0;i<lines.length;){
  if(!lines[i].trim()){i++;continue;}
  if(lines[i].startsWith('```')){const code=[];i++;while(i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i++]);if(i===lines.length)throw Error('Unclosed code fence');i++;out.push(`<pre><code>${escape(code.join('\n'))}</code></pre>`);continue;}
  const block=[];while(i<lines.length&&lines[i].trim()&&!lines[i].startsWith('```'))block.push(lines[i++]);
  const text=block.join('\n');
  if(/^#{1,2} /.test(text)){const level=text.startsWith('##')?'h4':'h3';out.push(`<${level}>${inline(text.replace(/^#+ /,''))}</${level}>`);}
  else if(text.startsWith('|')){const rows=block.filter(row=>!/^\|\s*:?-{3}/.test(row)).map(row=>row.split('|').slice(1,-1).map(cell=>inline(cell.trim())));out.push(`<div class="table-scroll"><table><thead><tr>${rows[0].map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);}
  else if(/^(- |\d+\. )/.test(text)){const tag=text.startsWith('-')?'ul':'ol';out.push(`<${tag}>${block.map(row=>`<li>${inline(row.replace(/^(- |\d+\. )/,''))}</li>`).join('')}</${tag}>`);}
  else if(text.startsWith('![')){const caption=text.match(/^!\[([^\]]+)\]/)?.[1]??'';out.push(`<figure>${inline(text)}<figcaption>${escape(caption)}</figcaption></figure>`);}
  else out.push(`<p>${inline(text)}</p>`);
 }
 return out.join('\n');
}
