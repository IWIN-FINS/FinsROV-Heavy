"""Calibrate website anchors against real undistorted frames and Gaussian centers."""
import json
from pathlib import Path
import numpy as np
import pycolmap as pc
from plyfile import PlyData
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]
WEB=ROOT/'web';OUT=WEB/'public/media';OUT.mkdir(parents=True,exist_ok=True)
(WEB/'src/generated').mkdir(parents=True,exist_ok=True)
scenes={};anchors={};evidence=[]
config={
'equipment':{'folder':'gaussian-equipment','file':'equipment.ply','view':'frame_000000.jpg','plane':'table-cleanup.json','points':{
 'nx':('frame_000000.jpg',(370,628),.24),
 'mcu':('frame_000900.jpg',(390,710),.25),
 'power':('frame_000900.jpg',(286,376),.20),
 'esc-1':('frame_000360.jpg',(351,817),.18),
 'esc-2':('frame_000360.jpg',(347,972),.18),
 'rs485':('frame_000900.jpg',(286,645),.14),
 'terminal-20':('frame_000000.jpg',(365,449),.18),
 'terminal-18':('frame_000000.jpg',(371,752),.17),
 'aux-board':('frame_000000.jpg',(372,815),.32),
 }},
'robot':{'folder':'gaussian-exterior','file':'robot.ply','view':'frame_000000.jpg','plane':'body-plane.json','points':{
 'equipment':('frame_000000.jpg',(487,111),.22)
 }}
}
for scene,cfg in config.items():
 folder=ROOT/'build'/cfg['folder'];rec=pc.Reconstruction(folder/'dataset/sparse')
 images={im.name:im for im in rec.images.values()}
 v=PlyData.read(folder/'isolated'/cfg['file'])['vertex'].data
 xyz=np.column_stack([v[k] for k in ['x','y','z']]).astype(float)
 opacity=1/(1+np.exp(-np.clip(v['opacity'],-80,80)))
 up=np.array(json.loads((folder/'isolated'/cfg['plane']).read_text())['normal'])
 center=(np.percentile(xyz,1,axis=0)+np.percentile(xyz,99,axis=0))/2
 radius=np.percentile(np.linalg.norm(xyz-center,axis=1),99)
 im=images[cfg['view']];camera=np.array(im.projection_center())
 direction=(camera-center)/np.linalg.norm(camera-center)
 scenes[scene]={'id':scene,'asset':f'models/{scene}.spz','poster':f'media/{scene}-poster.jpg','center':center.tolist(),'up':up.tolist(),'radius':float(radius),'direction':direction.tolist(),'splats':len(v)}
 # Native Gaussian render is the poster; its dimensions remain intact.
 render=folder/'isolated'/('check-clean' if scene=='equipment' else 'check-carved')/'eval_30000'/'frame_000000.png'
 im_p=Image.open(render).convert('RGB');im_p.thumbnail((1280,1280));im_p.save(OUT/f'{scene}-poster.jpg',quality=92)
 for id,(name,pixel,size) in cfg['points'].items():
  im=images[name];cam=rec.cameras[im.camera_id];cx=im.cam_from_world()*xyz;uv=cam.img_from_cam(cx)
  dist=np.linalg.norm(uv-np.array(pixel),axis=1)
  valid=np.isfinite(dist)&(dist<9)&(cx[:,2]>0)&(opacity>.3)
  ids=np.flatnonzero(valid)
  assert len(ids)>0,(id,'no surface samples')
  near=np.percentile(cx[ids,2],20)
  ids=ids[np.abs(cx[ids,2]-near)<.12]
  if not len(ids):ids=np.flatnonzero(valid)
  idx=ids[np.argmin(dist[ids])];point=xyz[idx]
  view=np.array(im.projection_center())-point;view/=np.linalg.norm(view)
  anchors[id]={'scene':scene,'position':point.tolist(),'normal':view.tolist(),'radius':size,'viewDirection':view.tolist(),'frame':name,'pixel':list(pixel)}
  photo=Image.open(folder/'dataset/images'/name).convert('RGB')
  # Preserve the recorded evidence frame; the website overlays markers separately.
  photo.thumbnail((640,960));photo.save(OUT/f'{id}-photo.jpg',quality=90)
  evidence.append({'id':id,'frame':name,'pixel':pixel,'source_gaussian':int(idx),'candidate_count':int(valid.sum())})
 # Back face of the auxiliary mounting plate: preserve video evidence, no invented image.
 if scene=='equipment':
  back=images['frame_000240.jpg'];point=np.array(anchors['aux-board']['position'])
  direction=np.array(back.projection_center())-point;direction/=np.linalg.norm(direction)
  anchors['aux-board']['backDirection']=direction.tolist()
  photo=Image.open(folder/'dataset/images'/'frame_000240.jpg');photo.thumbnail((640,960));photo.save(OUT/'aux-board-back.jpg',quality=90)
(WEB/'src/generated/scenes.json').write_text(json.dumps(scenes,indent=2))
(WEB/'src/generated/anchors.json').write_text(json.dumps(anchors,indent=2))
(WEB/'public/media/anchor-evidence.json').write_text(json.dumps(evidence,indent=2))
print('Scenes:',[(k,v['splats']) for k,v in scenes.items()]);print('Anchors:',list(anchors))
