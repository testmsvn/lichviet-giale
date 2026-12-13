"""Download the publicly served application and its transitive static resources."""
import subprocess, concurrent.futures, json, pathlib, re, urllib.request, urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]/'public'
BASE='https://lichvietvn.com'
seen=set(); failures=[]; records=[]
queue=['/','/manifest.json','/favicon.png','/apple-touch-icon.png','/icon-192.png','/icon-512.png','/og-banner.png']
pattern=re.compile(r'''["'`(]((?:\.?\.?/)?(?:assets/|data/)?[\w./@-]+\.(?:js|css|json|png|jpg|jpeg|webp|svg|mp3|wav|woff2|ico))(?:["'`)\s?])''')
def download(path):
 try:
  result=subprocess.run(['curl','-fsSL','--max-time','40',BASE+path],capture_output=True,check=True)
  data=result.stdout; mime='text/html' if data.lstrip().lower().startswith(b'<!doctype html') else ''
  if path!='/' and 'text/html' in mime: return path,None,'Not a static resource'
  return path,data,None
 except Exception as e:return path,None,str(e)
while queue:
 batch=sorted(set(queue)-seen);queue=[];seen.update(batch)
 if not batch:break
 with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
  for path,data,error in pool.map(download,batch):
   if error:failures.append({'path':path,'error':error});continue
   dest=ROOT/('index.html' if path=='/' else path.lstrip('/'));dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
   records.append({'path':path,'bytes':len(data)})
   if path=='/' or dest.suffix in ['.js','.css','.json']:
    text=data.decode('utf-8')
    for ref in pattern.findall(text):
     if ref.startswith(('assets/','data/')): ref='/'+ref
     ref=urllib.parse.urljoin(path,ref)
     if ref.startswith('/assets/') or ref.startswith('/data/') or ref in ['/icon-192.png','/icon-512.png','/vietqr-ung-ho-bidv.jpg']:queue.append(ref)
 print('Downloaded',len(records),'resources; queued',len(set(queue)-seen),flush=True)
(ROOT.parent/'scripts'/'mirror-manifest.json').write_text(json.dumps({'source':BASE,'resources':records,'failures':failures},ensure_ascii=False,indent=2))
print('Failures:',failures)
