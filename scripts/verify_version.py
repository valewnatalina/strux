#!/usr/bin/env python3
"""Check release labels without executing code or contacting the network."""
from html.parser import HTMLParser
from pathlib import Path
import argparse, json, re, sys

class ReleaseError(ValueError):
    pass

class Portal(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta=[]; self.titles=[]; self.labels=[]; self.runtimes=[]
        self.title=False; self.account=0; self.paragraph=False; self.script=False
        self.buf=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='meta' and a.get('name')=='strux-release': self.meta.append(a.get('content',''))
        elif tag=='title':
            self.title=True; self.buf=[]
        elif tag=='section':
            if self.account: self.account+=1
            elif a.get('id')=='account': self.account=1
        elif tag=='p' and self.account:
            self.paragraph=True; self.buf=[]
        elif tag=='script' and 'src' not in a and (a.get('type') or '') in ('','text/javascript','application/javascript','module'):
            self.script=True; self.buf=[]
    def handle_data(self, text):
        if self.title or self.paragraph or self.script: self.buf.append(text)
    def handle_endtag(self, tag):
        if tag=='title' and self.title:
            self.titles.append(''.join(self.buf).strip()); self.title=False
        elif tag=='p' and self.paragraph:
            text=''.join(self.buf).strip()
            if re.fullmatch(r'STRUX V[0-9]+ · Crônicas da Convergência',text): self.labels.append(text)
            self.paragraph=False
        elif tag=='section' and self.account: self.account-=1
        elif tag=='script' and self.script:
            self.runtimes += re.findall(r"(?m)^const STRUX_RELEASE=['\"]V([0-9]+)['\"];[ \t]*$",''.join(self.buf))
            self.script=False

def unique(items, label):
    if len(items)!=1: raise ReleaseError(f'{label}: esperado um único registro')
    return items[0]

def number(text, pattern, label):
    m=re.fullmatch(pattern,text)
    if not m: raise ReleaseError(f'{label}: formato inesperado')
    return int(m.group(1))

def check(portal, readme, model):
    p=Portal(); p.feed(portal); p.close()
    v=number(unique(p.runtimes,'runtime'),r'([0-9]+)','runtime')
    labels={
        'meta':number(unique(p.meta,'meta'),r'([0-9]+)\.0','meta'),
        'título':number(unique(p.titles,'título'),r'STRUX · A lenda de Axel · V([0-9]+)','título'),
        'conta':number(unique(p.labels,'conta'),r'STRUX V([0-9]+) · Crônicas da Convergência','conta'),
        'badge README':int(unique(re.findall(r'badge/Vers%C3%A3o-V([0-9]+)%20Beta-',readme),'badge README')),
        'estado README':int(unique(re.findall(r'(?m)^\*\*Versão auditada: V([0-9]+) \(beta\)\.\*\*',readme),'estado README')),
        'modelagem':int(unique(re.findall(r'(?m)^> Referência histórica de esquema:[^\n]*?Portal auditado: runtime V([0-9]+) \(',model),'modelagem')),
    }
    mismatches={k:f'V{n}' for k,n in labels.items() if n!=v}
    if mismatches: raise ReleaseError(f'runtime V{v}; divergências: '+', '.join(f'{k}={n}' for k,n in mismatches.items()))
    return {'release':f'V{v}','labels':len(labels),'status':'consistent'}

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--root',type=Path,default=Path('.'));a=parser.parse_args()
    try:
        print(json.dumps(check((a.root/'index.html').read_text(),(a.root/'README.md').read_text(),(a.root/'docs/modelagem.md').read_text()),ensure_ascii=False))
    except (OSError,ReleaseError) as e:
        print('Falha de versionamento: '+str(e),file=sys.stderr);return 1
    return 0
if __name__=='__main__':sys.exit(main())
