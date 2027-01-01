#!/usr/bin/env python3
"""Verify real loader's generated HTML offline; never execute the generated scripts."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from verify_release import syntax, VerificationError

def verify(root):
    with tempfile.TemporaryDirectory(prefix='strux-transform-') as temp:
        tmp=Path(temp)
        proc=subprocess.run(['node','--max-old-space-size=4096',str(Path(__file__).with_name('transform_game.cjs')),str(root.resolve()),temp],capture_output=True,text=True,timeout=210)
        if proc.returncode:
            # Only the fixture emits bounded diagnostics, no script source.
            raise VerificationError('transformação offline falhou: '+proc.stderr.strip()[:180])
        result=json.loads(proc.stdout)
        result['transformed_scripts']=syntax((tmp/'transformed.html').read_text(encoding='utf-8'),'jogo transformado')
        result['nested_torsion_scripts']=syntax((tmp/'torsion.html').read_text(encoding='utf-8'),'Torção transformada')
        return result

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);a=p.parse_args()
    try: print(json.dumps(verify(a.root),ensure_ascii=False))
    except (OSError,ValueError,VerificationError,subprocess.TimeoutExpired) as e:
        print('FALHA: '+str(e)[:250],file=sys.stderr);return 1
    return 0
if __name__=='__main__':sys.exit(main())
