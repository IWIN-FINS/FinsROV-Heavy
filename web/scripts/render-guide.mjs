export const guideLinks = {
 '../assets/device-guides/manifest.json':'guide/manifest.json',
};
export const photoIds=['motor-layout','motor-panel','motor-socket','motor-esc'];
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inline(s){return escape(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,path)=>guideLinks[path]?`<a href="${guideLinks[path]}">${label}</a>`:label).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');}
export function renderGuide(markdown){
 return markdown.trim().split(/\r?\n\s*\r?\n/).map(block=>{
  if(/^# /.test(block))return `<h3>${inline(block.slice(2))}</h3>`;
  if(/^## /.test(block))return `<h4>${inline(block.slice(3))}</h4>`;
  const image=block.match(/^!\[([^\]]+)\]\(\.\.\/assets\/device-guides\/([\w-]+)\.jpg\)$/);
  if(image){if(!photoIds.includes(image[2]))throw Error('Unreviewed guide image');return `<figure><a href="guide/${image[2]}.jpg" target="_blank" rel="noopener"><img src="guide/${image[2]}.jpg" alt="${escape(image[1])}" loading="lazy"></a><figcaption>${escape(image[1])}</figcaption></figure>`;}
  if(block.startsWith('|')){const rows=block.split(/\r?\n/).filter(row=>!/^\|\s*---/.test(row)).map(row=>row.split('|').slice(1,-1).map(cell=>inline(cell.trim())));return `<div class="table-scroll"><table><thead><tr>${rows[0].map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
  if(block.startsWith('- '))return `<ul>${block.split(/\r?\n/).map(row=>`<li>${inline(row.slice(2))}</li>`).join('')}</ul>`;
  return `<p>${inline(block)}</p>`;
 }).join('\n');
}
