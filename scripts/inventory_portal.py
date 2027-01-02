#!/usr/bin/env python3
"""Produce a conservative, offline inventory of STRUX portal symbols."""
import argparse
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re

class Scripts(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts=[]; self.parts=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="script" and "src" not in a and (a.get("type") or "") in {"","module","text/javascript","application/javascript"}:
            self.parts=[]
    def handle_data(self, data):
        if self.parts is not None: self.parts.append(data)
    def handle_endtag(self, tag):
        if tag=="script" and self.parts is not None:
            self.scripts.append("".join(self.parts)); self.parts=None

# Lexical signatures only: strings inside script literals and unreachable code may
# match, dynamic names may not. Never emit payloads, endpoints, values or source.
PATTERNS={
 "named_iifes":r"\bconst\s+([A-Z][A-Za-z0-9_]{3,})\s*=\s*\(\(\)\s*=>",
 "window_exports":r"\bwindow\.(__strux[A-Za-z0-9_]+)\s*=",
 "strux_functions":r"\b(?:function|async function)\s+(strux(?:Cover|V[0-9]+|Game|Open)[A-Za-z0-9_]*)\s*\(",
 "literal_rpc_names":r"\.rpc\(\s*['\"]([A-Za-z0-9_]+)['\"]",
 "literal_table_names":r"\.from\(\s*['\"]([A-Za-z0-9_]+)['\"]",
 "literal_event_names":r"\.addEventListener\(\s*['\"]([A-Za-z0-9_:-]+)['\"]",
 "literal_bridge_types":r"\.postMessage\(\s*\{\s*(?:type|kind|action)\s*:\s*['\"]([A-Za-z0-9_:-]+)['\"]",
}
def inventory(data):
    parser=Scripts(); parser.feed(data.decode("utf-8")); parser.close()
    scripts="\n".join(parser.scripts)
    result={"schema":1,"sha256":hashlib.sha256(data).hexdigest(),"inline_scripts":len(parser.scripts)}
    for name,pattern in PATTERNS.items():
        result[name]=sorted(set(re.findall(pattern,scripts)))
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("html",type=Path,nargs="?",default=Path("index.html"))
    p.add_argument("--output",type=Path)
    a=p.parse_args()
    out=json.dumps(inventory(a.html.read_bytes()),ensure_ascii=False,indent=2)+"\n"
    if a.output: a.output.write_text(out,encoding="utf-8")
    else: print(out,end="")
if __name__=="__main__":main()
