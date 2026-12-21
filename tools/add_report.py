#!/usr/bin/env python3
"""월간 리포트 등록: PDF → 페이지 이미지 + 목록(reports/index.json) 갱신
사용: python3 tools/add_report.py <PDF> [--meta 정보.json]
- 파일명의 'YYYY년 M월'로 호수를 정합니다 (예: 분양시장_월간리포트_2027년1월호.pdf → 2027-01)
- 같은 이름의 .json(또는 --meta)이 있으면 제목·한 줄 요약·핵심지표 등을 덧붙입니다
- reports/inbox/ 에 올린 PDF는 GitHub Actions가 이 스크립트로 자동 등록합니다
"""
import sys,re,json,shutil,subprocess,datetime,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
REP=ROOT/'reports'; IDX=REP/'index.json'
def run(*a): subprocess.run(a,check=True)
def main():
    args=sys.argv[1:]
    if not args: print(__doc__); sys.exit(1)
    pdf=pathlib.Path(args[0]); meta={}
    side=pdf.with_suffix('.json')
    if '--meta' in args: side=pathlib.Path(args[args.index('--meta')+1])
    if side.exists(): meta=json.loads(side.read_text(encoding='utf8'))
    m=re.search(r'(\d{4})\s*년\s*(\d{1,2})\s*월',pdf.stem) or re.search(r'(\d{4})[-_.](\d{1,2})',pdf.stem)
    if m: y,mo=int(m.group(1)),int(m.group(2))
    else:
        t=datetime.date.today(); y,mo=(t.year+(t.month==12),1 if t.month==12 else t.month+1)
    no=meta.get('no') or f'{y}-{mo:02d}'
    py,pm=(y-1,12) if mo==1 else (y,mo-1)
    d=REP/no
    if d.exists(): shutil.rmtree(d)
    d.mkdir(parents=True)
    out=d/f'WENEW_Report_{no}.pdf'; shutil.copyfile(pdf,out)
    run('pdftoppm','-jpeg','-jpegopt','quality=82,progressive=y','-scale-to-x','1600','-scale-to-y','-1',str(out),str(d/'p'))
    pages=sorted(d.glob('p-*.jpg'))
    for i,p in enumerate(pages,1): p.rename(d/f'p{i:02d}.jpg')
    run('pdftoppm','-jpeg','-jpegopt','quality=84','-f','1','-l','1','-scale-to-x','720','-scale-to-y','-1','-singlefile',str(out),str(d/'cover'))
    shutil.copyfile(d/'cover.jpg',REP/'latest-cover.jpg') if True else None
    entry={'no':no,'title':f'분양시장 월간 리포트 {y}년 {mo}월호','period':f'{py}년 {pm}월 시장 정리',
           'date':datetime.date.today().isoformat(),'pages':len(pages),'dir':f'reports/{no}',
           'pdf':f'reports/{no}/{out.name}','download':f'분양시장_월간리포트_{y}년{mo}월호.pdf','headline':''}
    entry.update({k:v for k,v in meta.items() if v not in (None,'')})
    lst=json.loads(IDX.read_text(encoding='utf8')) if IDX.exists() else []
    lst=[e for e in lst if e.get('no')!=no]+[entry]
    lst.sort(key=lambda e:e['no'],reverse=True)
    if lst and lst[0]['no']!=no: shutil.copyfile(REP/lst[0]['no']/'cover.jpg',REP/'latest-cover.jpg')
    IDX.write_text(json.dumps(lst,ensure_ascii=False,indent=1),encoding='utf8')
    print('등록',no,len(pages),'쪽')
main()
