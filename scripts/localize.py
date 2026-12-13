import pathlib,re,json
root=pathlib.Path(__file__).resolve().parents[1]/'public'
for p in (root/'assets').glob('*.js'):
 s=p.read_text().replace('https://lichvietvn.com/api','/api')
 if p.name.startswith('index-'):
  if 'function cs(){return true;' not in s: s=s.replace('function cs(){','function cs(){return true;')
  s=s.replace('hs();Yt.createRoot','Yt.createRoot')
 p.write_text(s)
p=root/'index.html';s=p.read_text()
s=re.sub(r'    <!-- Google Analytics 4.*?(?=    <link rel="preconnect")','',s,flags=re.S)
if '/local-runtime.js' not in s: s=s.replace('<head>','<head>\n    <script src="/local-runtime.js"></script>')
p.write_text(s)
p=root/'manifest.json';m=json.loads(p.read_text());m['prefer_related_applications']=False;m.pop('related_applications',None);p.write_text(json.dumps(m,ensure_ascii=False,indent=2))
