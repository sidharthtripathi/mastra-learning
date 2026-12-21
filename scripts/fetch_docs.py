#!/usr/bin/env python3
import argparse, json, urllib.request, hashlib, concurrent.futures
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; CACHE=ROOT/'references/cache';CACHE.mkdir(parents=True,exist_ok=True)
M=json.loads((ROOT/'curriculum/manifest.json').read_text());a=argparse.ArgumentParser();a.add_argument('module',choices=['all']+[m['id'] for m in M]);a.add_argument('--refresh',action='store_true');x=a.parse_args()
urls=sorted(set(u for m in M if x.module in ('all',m['id']) for u in m['refs']))
def fetch(url):
    if not url.endswith('.md'): return 'LINK ONLY '+url
    dest=CACHE/(url.removeprefix('https://mastra.ai/').replace('/','__'))
    if dest.exists() and not x.refresh: return 'CACHED '+str(dest.relative_to(ROOT))
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'mastra-learning-doc-cache/1.0','Accept':'text/markdown,text/plain,*/*'})
        with urllib.request.urlopen(req,timeout=15) as response: data=response.read(5_000_001)
        if len(data)>5_000_000 or not data.strip() or data.lstrip().lower().startswith((b'<!doctype html',b'<html')): raise ValueError('unexpected/oversized response')
        dest.write_bytes(data);return 'OK '+str(dest.relative_to(ROOT))+' sha256='+hashlib.sha256(data).hexdigest()[:12]
    except Exception as e: return 'FAILED '+url+' '+str(e)+'; use official index or installed package docs'
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(fetch,urls))
for line in results: print(line)
if any(line.startswith('FAILED') for line in results): raise SystemExit(1)
