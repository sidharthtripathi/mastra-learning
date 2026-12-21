#!/usr/bin/env python3
import argparse, json, os, sys, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/'state/progress.json'
M=json.loads((ROOT/'curriculum/manifest.json').read_text())
def read(): return json.loads(P.read_text())
def save(s):
    fd,tmp=tempfile.mkstemp(dir=P.parent,prefix='.progress-')
    with os.fdopen(fd,'w') as f: json.dump(s,f,indent=2); f.write('\n')
    os.replace(tmp,P)
def current(s): return next((m for m in M if s['modules'][m['id']]['outcome']=='pending'),None)
def evidence_path(raw):
    p=(ROOT/raw).resolve()
    if not p.is_relative_to(ROOT/'evidence') or not p.is_file() or not p.read_text().strip(): sys.exit('Evidence must be a nonempty file under evidence/.')
    return str(p.relative_to(ROOT))
def report(s):
    d=s['modules']; print('Coverage:',sum(v['outcome']!='pending' for v in d.values()),'/',len(M))
    for o in ['pass','partial','blocked','pending']: print(o, sum(v['outcome']==o for v in d.values()))
    print('Independent or higher:',sum(v['level']>=4 for v in d.values()),'/',len(M))
    print('ID  outcome   level  title')
    for m in M:
        v=d[m['id']]; print(f"{m['id']}  {v['outcome']:8}  {v['level']}/5  {m['title']}"+(f" — {v['note']}" if v['note'] else ''))
a=argparse.ArgumentParser(); sub=a.add_subparsers(dest='cmd',required=True)
sub.add_parser('status');sub.add_parser('report')
f=sub.add_parser('finish'); f.add_argument('id');f.add_argument('--outcome',required=True,choices=['pass','partial','blocked']); f.add_argument('--level',type=int,choices=range(6),required=True);f.add_argument('--evidence',required=True);f.add_argument('--note',required=True)
v=sub.add_parser('review');v.add_argument('id');v.add_argument('--level',type=int,choices=range(6),required=True);v.add_argument('--evidence',required=True);v.add_argument('--note',required=True)
x=a.parse_args();s=read();c=current(s)
if x.cmd=='status':
    print('Attempted',sum(v['outcome']!='pending' for v in s['modules'].values()),'/',len(M))
    if c: print(f"Current {c['id']} — {c['title']} ({c['minutes']} min), stage {c['stage']}. Read curriculum/modules/{c['id']}.md and state/resume.md")
    else: print('All modules attempted. Run report; inspect gaps before claiming completion.')
elif x.cmd=='report': report(s)
elif x.cmd=='finish':
    if not c or c['id']!=x.id: sys.exit('Out-of-order checkpoint rejected. Current: '+(c['id'] if c else 'none'))
    ep=evidence_path(x.evidence)
    s['modules'][x.id].update(outcome=x.outcome,level=x.level,evidence=ep,note=x.note);save(s);print('Checkpoint saved. Update state/resume.md before next lesson.')
elif x.cmd=='review':
    if x.id not in s['modules'] or s['modules'][x.id]['outcome']=='pending': sys.exit('Only attempted modules can be reviewed.')
    ep=evidence_path(x.evidence); v=s['modules'][x.id];v.setdefault('reviews',[]).append({'old_level':v['level'],'level':x.level,'evidence':ep,'note':x.note});v['level']=x.level;save(s);print('Review saved; coverage unchanged.')
