# Tao so khai cuoc book.json: python3 book.py red red.json 1200 ; python3 book.py black black.json 1200 ; roi gop hai file
import subprocess, json, sys, time
import os
ENG=os.environ.get('PIKAFISH', './pikafish')  # Pikafish ban chay tren may tinh, can pikafish.nnue cung thu muc
class E:
    def __init__(s):
        s.p=subprocess.Popen([ENG],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1,cwd=os.path.dirname(os.path.abspath(ENG)))
        s.send('uci'); s.wait('uciok'); s.send('setoption name Threads value 4'); s.send('setoption name Hash value 512'); s.send('isready'); s.wait('readyok')
    def send(s,c): s.p.stdin.write(c+'\n'); s.p.stdin.flush()
    def wait(s,t):
        while True:
            l=s.p.stdout.readline()
            if not l: raise RuntimeError('engine died')
            if l.startswith(t): return l
    def fen(s,pos):
        s.send(pos); s.send('d')
        while True:
            l=s.p.stdout.readline()
            if not l: raise RuntimeError('engine died')
            if l.startswith('Fen:'):
                f=l.split()[1:3]; s.send('isready'); s.wait('readyok'); return f[0]+' '+f[1]
    def go(s,pos,cmd,mpv=1):
        s.send('setoption name MultiPV value %d'%mpv); s.send(pos); s.send(cmd); res={}
        while True:
            l=s.p.stdout.readline()
            if not l: raise RuntimeError('engine died')
            l=l.strip()
            if l.startswith('info') and ' pv ' in l and ' score ' in l:
                t=l.split(); k=int(t[t.index('multipv')+1]) if 'multipv' in t else 1
                i=t.index('score'); v=int(t[i+2]); v = (30000-abs(v))*(1 if v>0 else -1) if t[i+1]=='mate' else v
                res[k]=(v,l.split(' pv ')[1].split()[0],int(t[t.index('depth')+1]))
            if l.startswith('bestmove'): return res
CAPS=[5,3,3,2,2,1,1,1,1]  # so nuoc tra loi cua nguoi choi duoc xet o moi tang (ben Den dung [4,3,2,2,2,1,1,1,1])
def run(eng_red, out, ms):
    e=E(); book={}; seen=set(); stack=[([],0)]; n=0; t0=time.time()
    while stack:
        moves,hi=stack.pop()
        pos='position startpos'+(' moves '+' '.join(moves) if moves else '')
        ply=len(moves); red_to_move = ply%2==0
        key=e.fen(pos)
        if key in seen: continue
        seen.add(key)
        if red_to_move==eng_red:
            if ply>19: continue
            r=e.go(pos,'go movetime %d'%ms); b=r.get(1)
            if not b: continue
            book[key]=b[1]; n+=1
            if n%20==0: print(n, len(stack), int(time.time()-t0), key, b, flush=True)
            stack.append((moves+[b[1]],hi))
        else:
            if hi>=len(CAPS): continue
            r=e.go(pos,'go depth 14',6)
            if not r: continue
            top=r[1][0]
            cand=[r[k][1] for k in sorted(r) if r[k][0]>=top-50][:CAPS[hi]]
            for m in cand: stack.append((moves+[m],hi+1))
    json.dump(book,open(out,'w'),separators=(',',':'))
    print('done',len(book),int(time.time()-t0))
if __name__=='__main__':
    run(sys.argv[1]=='red', sys.argv[2], int(sys.argv[3]))
