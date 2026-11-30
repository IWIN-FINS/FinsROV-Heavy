"""Reproduce the CAD outline comparison, including trimmed circular edge extrema.

Uses the preserved STEP assembly and its known board-solid IDs. No CAD kernel,
assembly transform, mating analysis or geometry-equivalence claim is made.
Default: verify cad-comparison.json. --write: regenerate it.
"""
from pathlib import Path
from zipfile import ZipFile
import argparse
import array
import hashlib
import json
import math
import re

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
SOURCE='hardware/cad/舱内装配.step.zip'


def numbers(s):
    return tuple(map(float,re.search(r'\(([-\d.E+,\s]+)\)\)$',s).group(1).split(',')))


def refs(s):
    return list(map(int,re.findall(r'#(\d+)',s)))


def cross(a,b):
    return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])


def dot(a,b):
    return sum(x*y for x,y in zip(a,b))


def bounds(points):
    low=[min(p[k] for p in points) for k in range(3)]
    high=[max(p[k] for p in points) for k in range(3)]
    return {'min_mm':[round(v,6) for v in low],'max_mm':[round(v,6) for v in high],
            'size_mm':[round(high[k]-low[k],6) for k in range(3)]}


def inspect():
    raw=(ROOT/SOURCE).read_bytes()
    with ZipFile(ROOT/SOURCE) as z:
        member=next(n for n in z.namelist() if n.lower().endswith('.step'))
        content=z.read(member)
    text=content.decode('utf8')
    # Only offsets are retained for the ~3.2 million entities of this 197 MB STEP.
    starts=array.array('I',[0])*3200000
    ends=array.array('I',[0])*3200000
    for m in re.finditer(r'#(\d+)=([^;]*);',text):
        i=int(m.group(1))
        assert i<len(starts), 'reference STEP changed; review parser bounds'
        starts[i]=m.start(2);ends[i]=m.end(2)
    def get(i):
        assert ends[i]>starts[i],f'missing entity {i}'
        return text[starts[i]:ends[i]]
    result={'source':SOURCE,'archive_sha256':hashlib.sha256(raw).hexdigest(),
            'member':member,'member_sha256':hashlib.sha256(content).hexdigest(),
            'method':'Board solid local coordinates; LINE endpoints and trimmed CIRCLE extrema; no assembly transform or tolerance equivalence.',
            'boards':[]}
    for board,product,board_product,representation,solid,context in [
        ('EC-08',3176855,3176856,37090,69385,3168464),
        ('EC-09',3176883,3176884,37093,69388,3168492)]:
        assert f'#{solid}' in get(representation) and f'#{context}' in get(representation)
        # Follow representation units, rather than assuming STEP units from size.
        contexts=[get(i) for i in refs(get(context))]
        assert any('LENGTH_UNIT' in s and '.MILLI.,.METRE.' in s for s in contexts)
        found={};todo=[solid]
        while todo:
            i=todo.pop()
            if i in found:continue
            s=get(i);found[i]=s;todo.extend(refs(s))
        def point(v):return numbers(get(refs(get(v))[0]))
        vertices=[point(i) for i,s in found.items() if s.startswith('VERTEX_POINT')]
        extrema=[];edge_count=0
        for s in found.values():
            if not s.startswith('EDGE_CURVE'):continue
            edge_count+=1
            start,end,curve=refs(s);p,q=point(start),point(end);extrema.extend([p,q]);c=get(curve)
            assert c.startswith(('CIRCLE(','LINE(')), 'unsupported edge curve'
            if c.startswith('LINE('):continue
            radius=float(re.search(r',([-\d.E+]+)\)$',c).group(1))
            center,n,u=[numbers(get(i)) for i in refs(get(refs(c)[0]))]
            assert abs(dot(u,u)-1)<1e-8 and abs(dot(n,n)-1)<1e-8 and abs(dot(n,u))<1e-8
            v=cross(n,u)
            def angle(p):
                d=tuple(p[k]-center[k] for k in range(3))
                assert abs(math.sqrt(dot(d,d))-radius)<1e-4
                return math.atan2(dot(d,v),dot(d,u))
            a,b=angle(p),angle(q)
            sign=1 if s.endswith('.T.)') else -1
            sweep=(sign*(b-a))%math.tau if start!=end else math.tau
            for k in range(3):
                if abs(u[k])+abs(v[k])<1e-10:continue
                ang=math.atan2(v[k],u[k])
                for candidate in [ang,ang+math.pi]:
                    if (sign*(candidate-a))%math.tau<=sweep+1e-8:
                        extrema.append(tuple(center[j]+radius*(u[j]*math.cos(candidate)+v[j]*math.sin(candidate)) for j in range(3)))
        result['boards'].append({'bom_id':board,'assembly_product_definition':product,
            'board_product_definition':board_product,'shape_representation':representation,
            'manifold_solid_brep':solid,'edge_count':edge_count,
            'vertex_bounds':bounds(vertices),'edge_bounds':bounds(extrema)})
    return (json.dumps(result,ensure_ascii=False,indent=2)+'\n').encode()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    raw=inspect();path=HERE/'cad-comparison.json'
    if args.write:path.write_bytes(raw)
    else:assert path.read_bytes()==raw,'CAD comparison stale'
    for b in json.loads(raw)['boards']:
        print(b['bom_id'],'vertex:',b['vertex_bounds']['size_mm'],'edge:',b['edge_bounds']['size_mm'])
