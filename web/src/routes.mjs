export function parseRoute(hash){
 const path=hash.replace(/^#\/?/,'').split('/').filter(Boolean);
 if(path.length===0 || (path[0]==='robot'&&path.length===1))return {page:'scene',scene:'robot'};
 if(path[0]==='equipment' && path.length===1)return {page:'scene',scene:'equipment'};
 if(path[0]==='device' && path.length===2){
  try{return {page:'device',scene:'equipment',device:decodeURIComponent(path[1])};}
  catch{return {page:'missing',scene:'robot'};}
 }
 if(path[0]==='wiring' && path.length===1)return {page:'wiring',scene:'equipment'};
 return {page:'missing',scene:'robot'};
}
export function isClick(start,end){return Math.hypot(start.x-end.x,start.y-end.y)<6 && end.time-start.time<600;}
