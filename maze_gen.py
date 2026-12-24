import random, collections, sys, json
SEED=int(sys.argv[1]) if len(sys.argv)>1 else 7
rng=random.Random(SEED)
H,W=53,65
g=[['#']*W for _ in range(H)]
def carve_maze(allowed, braid):
    cells=[(r,c) for r in range(1,H-1,2) for c in range(1,W-1,2) if allowed(r,c)]
    cs=set(cells)
    for r,c in cells: g[r][c]='.'
    start=rng.choice(cells); seen={start}; st=[start]
    while st:
        r,c=st[-1]; nb=[(r+a,c+b) for a,b in((2,0),(-2,0),(0,2),(0,-2)) if (r+a,c+b) in cs and (r+a,c+b) not in seen]
        if not nb: st.pop(); continue
        rr,cc=rng.choice(nb); g[(r+rr)//2][(c+cc)//2]='.'; seen.add((rr,cc)); st.append((rr,cc))
    # braid: knock through some dead ends to make loops
    for r,c in cells:
        op=[(a,b) for a,b in((1,0),(-1,0),(0,1),(0,-1)) if g[r+a][c+b]=='.']
        if len(op)==1 and rng.random()<braid:
            cand=[(a,b) for a,b in((1,0),(-1,0),(0,1),(0,-1)) if g[r+a][c+b]=='#' and (r+2*a,c+2*b) in cs]
            if cand: a,b=rng.choice(cand); g[r+a][c+b]='.'
    return cs
def rect(r0,r1,c0,c1,ch='.'):
    for r in range(r0,r1+1):
        for c in range(c0,c1+1): g[r][c]=ch
inf=carve_maze(lambda r,c: c<=39, .45)
esc=carve_maze(lambda r,c: (c>=55 and r<=13) or (r>=15 and c>=41), .3)
# rooms of different sizes
rooms={'barracks':(41,45,3,11),'rathall':(21,27,15,25),'pantry':(33,35,27,31),'nook':(9,11,5,9),'loft':(13,15,29,35),'crawl':(45,47,21,25),
       'store':(31,37,45,53),'cellar':(19,21,57,61),'den':(43,45,55,61)}
for k,(a,b,c,d) in rooms.items(): rect(a,b,c,d)
CH=(2,12,41,53); rect(*CH)
g[7][40]='.'   # chamber door (west)
g[7][54]='X'   # the back gate (east)
# widen a few corridor stretches to two tiles for variety
for zone,count in ((inf,10),(esc,6)):
    zl=sorted(zone); n=0; tries=0
    while n<count and tries<500:
        tries+=1; r,c=rng.choice(zl)
        if rng.random()<.5:  # horizontal run, widen downward
            if all(g[r][c+i]=='.' for i in range(5)) and all(g[r+1][c+i]=='#' for i in range(5)) and r+1<H-2 and all(((r+1,c+i) in () or True) for i in range(5)):
                if all(0<c+i<W-1 for i in range(5)) and (c+4<=39 if zone is inf else c>=41): 
                    for i in range(5): g[r+1][c+i]='.'
                    n+=1
        else:
            if all(g[r+i][c]=='.' for i in range(5) if r+i<H-1) and r+5<H-1 and all(g[r+i][c+1]=='#' for i in range(5)) and (c+1<=39 if zone is inf else c+1>=41 and not (r<=13 and c+1<55)):
                for i in range(5): g[r+i][c+1]='.'
                n+=1
for r in range(H):
    g[r][0]=g[r][W-1]='#'
for c in range(W):
    g[0][c]=g[H-1][c]='#'
def bfs(s,openX=False):
    D={s:0};q=collections.deque([s])
    while q:
        r,c=q.popleft()
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            rr,cc=r+a,c+b
            if not(0<=rr<H and 0<=cc<W): continue
            ch=g[rr][cc]
            if ch=='#' or (ch=='X' and not openX) or (rr,cc) in D: continue
            D[(rr,cc)]=D[(r,c)]+1;q.append((rr,cc))
    return D
def path(D,t):
    p=[t]
    while D[p[-1]]>0:
        r,c=p[-1]; p.append(min(((r+a,c+b) for a,b in((1,0),(-1,0),(0,1),(0,-1)) if (r+a,c+b) in D),key=lambda x:D[x]))
    return p[::-1]
S=(51,1); assert g[51][1]=='.'
C=(7,47)
D0=bfs(S); assert C in D0, 'chamber unreachable'
main=path(D0,(7,40))
# sealed?
assert not any(k[1]>=55 or (k[0]>=14 and k[1]>=41) for k in D0), 'escape zone leaks'
DG=bfs((7,55),True)
cands=[(abs(d-int(sys.argv[2] if len(sys.argv)>2 else 115)),k) for k,d in DG.items() if k[0]==51 and k[1]>=41]
E=min(cands)[1]; esc_path=path(DG,E)
marks=collections.defaultdict(list)
used=set()
def put(ch,p):
    r,c=p
    if g[r][c]!='.' or p in used: return False
    g[r][c]=ch; used.add(p); return True
def near(p,maxoff=2,room=None):
    r,c=p; opts=[(r+a,c+b) for a in range(-maxoff,maxoff+1) for b in range(-maxoff,maxoff+1) if 0<r+a<H-1 and 0<c+b<W-1 and g[r+a][c+b]=='.' and (r+a,c+b) not in used]
    rng.shuffle(opts); return opts
put('S',S); g[52][1]='O'
put('C',C); [used.add((C[0]+a,C[1]+b)) for a in(-1,0,1) for b in(-1,0,1)]
put('1',(4,44)); put('2',(5,51)); put('3',(11,45)); put('W',(8,51))
put('d',(7,40))
for p in [(3,48),(10,50)]: put('m',p)
put('g',(2,53)); put('r',(12,42)); put('P',(12,49)); put('H',(2,41)); put('H',(12,53))
put('E',E)
pi=lambda f: main[int(len(main)*f)]
put('G',pi(.33))
# rooms
def room_tiles(k):
    a,b,c,d=rooms[k]; t=[(r,cc) for r in range(a,b+1) for cc in range(c,d+1)]; rng.shuffle(t); return t
def fill(k,items):
    t=[x for x in room_tiles(k) if g[x[0]][x[1]]=='.']
    for ch in items:
        while t:
            x=t.pop()
            # spools only away from the room edge so they never plug a doorway
            if ch=='k':
                a,b,c,d=rooms[k]
                if not (a<x[0]<b and c<x[1]<d): continue
            if put(ch,x): break
fill('barracks','zzzzzzPLT')
fill('rathall','rrgmmkkkLP')
fill('pantry','mgk')
fill('nook','zzm')
fill('loft','smg')
fill('crawl','mms')
fill('store','grrmkkLP')
fill('cellar','mgs')
fill('den','rm')
# along the way in: a mixed patrol every 9-12 tiles, sometimes tucked into a side tunnel
cyc='mgmsrmgmrsgm'; i=6; k=0
while i<len(main)-6:
    for p in [main[i]]+near(main[i],2):
        if put(cyc[k%len(cyc)],p): break
    k+=1; i+=rng.randint(9,12)
# side-tunnel loiterers away from the main path
inf_floor=[p for p in D0 if g[p[0]][p[1]]=='.' and min(abs(p[0]-q[0])+abs(p[1]-q[1]) for q in main[::3])>4]
rng.shuffle(inf_floor)
for ch in 'mgmsrm': 
    if inf_floor: put(ch,inf_floor.pop())
# the way out: rats and friends, burrows that pour out more
cyc2='rmgmrsmgr'; i=8; k=0
while i<len(esc_path)-4:
    for p in near(esc_path[i],2):
        if put(cyc2[k%len(cyc2)],p): break
    k+=1; i+=rng.randint(10,13)
i=6
while i<len(esc_path)-3:
    put('H',esc_path[i]) or any(put('H',p) for p in near(esc_path[i],1)); i+=12
for f in (.2,.45,.7): put('P',pi(f)) or any(put('P',p) for p in near(pi(f),2))
for f in (.35,.7):
    q=esc_path[int(len(esc_path)*f)]; put('P',q) or any(put('P',p) for p in near(q,2))
for f in (.55,): any(put('L',p) for p in [pi(f)]+near(pi(f),2))
any(put('L',p) for p in [esc_path[len(esc_path)//3]]+near(esc_path[len(esc_path)//3],2))
info={'main':len(main),'escape':len(esc_path),'E':E,'G':pi(.33),'chamber':CH,'counts':{ch:sum(row.count(ch) for row in g) for ch in 'mgsrzWkLPH'}}
print(json.dumps(info),file=sys.stderr)
print(',\n'.join("  '"+''.join(row)+"'" for row in g))
