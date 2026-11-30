import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { transcodeSpz } from '@sparkjsdev/spark';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const destination=resolve(root,'web/public/models');
await mkdir(destination,{recursive:true});
const hash=(bytes)=>createHash('sha256').update(bytes).digest('hex');
const models=[['robot','gaussian-exterior','robot.ply',172079],['equipment','gaussian-equipment','equipment.ply',309212]];
const provenance=[];
for(const [id,folder,file,count] of models){
  const source=resolve(root,'build',folder,'isolated',file);
  const bytes=await readFile(source);
  const converted=await transcodeSpz({inputs:[{fileBytes:new Uint8Array(bytes),pathOrUrl:file}],maxSh:3,fractionalBits:16,version:3});
  const output=Buffer.from(converted.fileBytes);
  const header=gunzipSync(output);
  if(header.readUInt32LE(8)!==count || header[12]!==3) throw new Error(`${id}: SPZ count or SH degree changed`);
  await writeFile(resolve(destination,`${id}.spz`),output);
  provenance.push({id,source:`build/${folder}/isolated/${file}`,sourceSha256:hash(bytes),sourceBytes:bytes.length,asset:`models/${id}.spz`,sha256:hash(output),bytes:output.length,splats:count,shDegree:3,fractionalBits:16,spzVersion:3,converter:'@sparkjsdev/spark 2.4.0',sourceChanged:hash(await readFile(source))!==hash(bytes)});
  console.log(id,count,output.length,'bytes, SH3 preserved');
}
await writeFile(resolve(destination,'provenance.json'),JSON.stringify(provenance,null,2)+'\n');
