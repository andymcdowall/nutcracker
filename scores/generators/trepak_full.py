import re
def sh(seq, k):  # transpose a note string by k semitones (only note names)
    N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}; NAMES=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B']
    def tr(m):
        n=m.group(0); mm=re.fullmatch(r'([A-G])(#|b)?(-?\d)',n); v=N[mm.group(1)]+{'#':1,'b':-1,None:0}[mm.group(2)]+12*(int(mm.group(3))+1)+k
        return NAMES[v%12]+str(v//12-1)
    return re.sub(r'[A-G](#|b)?-?\d', tr, seq)
E=lambda s:' '.join(f'{n}:.5' for n in s.split())
T=lambda a,b,c,d,e,f:f'{a}:.5 {b}:.25 {c}:.25 {d}:.5 {e}:.25 {f}:.25'
off=lambda n:f'R:.5 {n}:.5 R:.5 {n}:.5'
R='R:2'
# ---- section A (bars 1-16), as transcribed before (suite pp. 55-56) ----
tune=['G5:.5 G5:.25 F#5:.25 G5:.5 G5:.5', E('E5 D5 C5 E5'), 'D5:.5 D5:.25 C#5:.25 D5:.5 D5:.5', 'B4:.5 A4:.5 G4:.5 B4:.25 D5:.25',
      T('A4','A4','D5','G4','G4','D5'), T('F#4','F#4','D5','A4','A4','D5'), T('B4','B4','D5','G4','G4','D5'), 'A4:.5 G4:.5 A4:.25 D5:.25 E5:.25 F#5:.25',
      'G5:.5 G5:.25 F#5:.25 G5:.5 G5:.5', E('E5 D5 C5 E5'), 'D5:.5 D5:.25 C#5:.25 D5:.5 D5:.5', 'B4:.5 A4:.5 G4:.5 B4:.25 D5:.25',
      T('A4','A4','D5','G4','G4','D5'), T('F#4','F#4','D5','A4','A4','D5'), T('B4','B4','D5','A4','A4','D5'), 'G4:.5 G3+E4:.5 G3+G4:.5 R:.5']
A=[]
def drone(): return (off('D3'),off('D2+G2'),off('G1'))
def ph(last):
    b=[]
    b.append(('G3+D4+B4+G5:.5 G5:.25 F#5:.25 G5:.5 G5:.5','G3+D4+B4+G5:.5 R:1.5',R,R,'B3+G4+D5:.5 R:1.5','G2+D3+B3:.5 R:1.5','G2:.5 R:1.5'))
    b.append((E('E5 D5 C5 E5'),E('C5 B4 A4 C5'),R,R,'C4:.5 D4:.5 E4:.5 R:.5','A3:.5 B3:.5 C4:.5 R:.5',R))
    b.append(('D5:.5 D5:.25 C#5:.25 D5:.5 D5:.5','B3+G4+D5:.5 R:1.5',R,R,'G3+D4+B4:.5 R:1.5','G2+D3+B3:.5 R:1.5','G2:.5 R:1.5'))
    b.append(('B4:.5 A4:.5 G4:.5 B4:.25 D5:.25','C#4:.5 C4:.5 B3:.5 G4:.25 B4:.25','R:1.5 B4+G4:.5','E3:.5 F#3:.5 G3:.5 R:.5',E('G3 A3 B3 D3'),'E3:.5 F#3:.5 G3:.5 D2+G2:.5','R:1.5 G1:.5'))
    b.append((T('A4','A4','D5','G4','G4','D5'),T('F#4','F#4','A4','E4','E4','G4'),'A4+F#4:1 G4+E4:1','C4:1 B3:1')+drone())
    b.append((T('F#4','F#4','D5','A4','A4','D5'),T('D4','D4','F#4','F#4','F#4','A4'),'F#4+D4:1 A4+F#4:1','A3:1 C4:1')+drone())
    if last: b.append((T('B4','B4','D5','A4','A4','D5'),T('G4','G4','B4','F#4','F#4','A4'),'B4+G4:1 A4+F#4:1','D4:1 C4:1')+drone())
    else: b.append((T('B4','B4','D5','G4','G4','D5'),T('G4','G4','B4','E4','E4','G4'),'B4+G4:1 G4+E4:1','D4:1 B3:1')+drone())
    return b
A=ph(False)+[('A4:.5 G4:.5 A4:.25 D5:.25 E5:.25 F#5:.25',E('F#4 E4 F#4 R'),'A4:.5 G4:.5 A4:.25 D5:.25 E5:.25 F#5:.25',R,'R:.5 D3:.5 D3:.5 R:.5','R:.5 D2+G2:.5 D2+G2:.5 R:.5','R:.5 G1:.5 G1:.5 R:.5')]
b9=ph(True); b9[0]=(b9[0][0],b9[0][1],'G5:.5 R:1.5')+b9[0][3:]
CAD=('G4:.5 G3+E4:.5 G3+G4:.5 R:.5','G4:.5 G3+E4:.5 G3+G4:.5 R:.5','G4:.5 R:1.5',R,'R:.5 C3:.5 D3:.5 R:.5','R:.5 C2+G2:.5 D2+G2:.5 R:.5','R:.5 C2:.5 G1:.5 R:.5')
A+=b9+[CAD]
# ---- section A' (bars 17-32, pp. 57-58): the same strings, ff, with the flutes an octave above the violins and the basses
#      joining the answer in bars 18 and 26 ----
A2=[]
for i,b in enumerate(A):
    b=list(b)
    b[2]=sh(tune[i] if i!=15 else 'G5:.5 R:1.5',12) if i!=15 else 'G6:.5 R:1.5'
    if i in (1,9): b[6]='E3:.5 E3:.5 E3:.5 R:.5'
    A2.append(tuple(b))
# ---- section B (letter B, pp. 58-60): 16 bars. Cellos and violas in unison with the basses an octave below, a running figure
#      on D, then A, E, G; flutes leap by octaves; violins I on the beats and violins II off the beats with chords; oboes and cor
#      anglais answer the strings a bar later ----
LOW={1:'D4:.5 D4:.25 C#4:.25 D4:.5 C4:.5',2:'B3>:1 E3>:1',3:'A3:.5 A3:.25 G#3:.25 A3:.5 G3:.5',4:'F#3>:1 B2>:1',
     5:'E3:.5 E3:.25 D3:.25 F#3:.5 F#3:.25 E3:.25',6:'G3:.5 G3:.25 F#3:.25 G#3:.5 G#3:.25 E3:.25',
     7:'A3:.25 B3:.25 C#4:.25 D4:.25 E4:.25 D#4:.25 E4:.25 E#4:.25',8:'F#4:.5 F#4:.25 E4:.25 A3>:1',
     15:'A3:.5 A3:.25 G3:.25 B3:.5 B3:.25 A3:.25',16:'C#4:.5 C#4:.25 B3:.25 D4:.5 R:.5'}
VLA={4:'F#3>:1 B3>:1'}
FL={1:'D5 D6 D5 D6',2:'E5 E6 E5 E6',3:'E5 E6 E5 E6',4:'F#5 F#6 F#5 F#6',5:'G5 G6 F#5 F#6',6:'E5 E6 D5 D6',7:'C#5 C#6 B4 B5',
    8:'A4 A5 C#5 C#6',15:'C5 C6 B4 B5',16:'A4 A5 A4 A5'}
CH={1:('D5+A4+F#4','D5+A4+F#4'),2:('E5+B4+G4','E5+B4+G4'),3:('E5+C#5+A4','E5+C#5+A4'),4:('F#5+C#5+A#4','F#5+D5+B4'),
    5:('G5+E5+B4','F#5+C#5+A#4'),6:('E5+B4+G4','E5+B4+G#4'),7:('C#5+A4+E4','C#5+G4+E4'),8:('A4+F#4+D4','C#5+G4+E4'),
    15:('C5+A4+E4','B4+G4+D4'),16:('C#5+G4+E4','D5+A4+F#4')}
WIN={1:'R:1 D4:1',2:'E4:.5 E4:.25 D#4:.25 E4:.5 D4:.5',3:'C#4:1 E4:1',4:'F#4:.5 F#4:.25 E#4:.25 F#4:.25 E4:.25 D4:.25 C#4:.25',
     5:'D4+G4:1 C#4+F#4:1',6:'E4+B3:.5 R:1.5',7:R,8:R,15:R,16:R}
order=[1,2,3,4,5,6,7,8,1,2,3,4,5,6,15,16]
B=[]
for k in order:
    low=LOW[k]; a,b_=CH[k]
    B.append((f'{a}:.5 R:.5 {b_}:.5 R:.5', f'R:.5 {a}:.5 R:.5 {b_}:.5', E(FL[k]), WIN[k], VLA.get(k,low), low, sh(low,-12)))
# ---- section C (pp. 60-61): 8 bars over A half-diminished, A7 and D, rising to the reprise ----
C1=('R:.5 G4:.25 F#4:.25 G4:.5 C#5:.25 B#4:.25','R:.5 C4:1 C#4:.25 B#3:.25',R,R,'R:.5 A3:1 G4:.5','R:.5 Eb3:1 E3+A3:.5','R:1.5 A2:.5')
C2=('C#5:.5 D5:.25 C#5:.25 D5:.5 R:.5','C#4:.5 D4:.25 C#4:.25 D4:.5 R:.5',R,R,'G4:.5 D3:.25 C#3:.25 D3:.5 R:.5','E3+A3:.5 F#3+A3:1 R:.5','A2:.5 F#2:1 R:.5')
C5=('R:.5 G4:.25 F#4:.25 G4:.5 R:.5','R:.5 C4:.5 C4:.5 R:.5',R,R,'R:.5 A3:.5 A3:.5 R:.5','R:.5 Eb3:.5 Eb3:.5 R:.5',R)
C6=('R:.5 G4:.25 F#4:.25 G4:.5 A5:.5','R:.5 C4:.5 C4:.5 A4+F#5:.5',R,R,'R:.5 A3:.5 A3:.5 D4+D5:.5','R:.5 Eb3:.5 Eb3:.5 D3:.5','R:1.5 D2:.5')
C7=(E('C6 A5 C6 A5'),'G5:.5 A4+F#5:.5 G5:.5 A4+F#5:.5',R,R,'C5:.5 D4+D5:.5 C5:.5 D4+D5:.5','Eb3:.5 D3+A3:.5 Eb3:.5 D3+A3:.5',E('Eb2 D2 Eb2 D2'))
C8=('C6:.5 A5:.5 D6:.5 D6:.1667 E6:.1667 F#6:.1666','G5:.5 A4+F#5:.5 A4+A5:.5 D5:.1667 E5:.1667 F#5:.1666',R,R,
    'C5:.5 D4+D5:.5 D4+F#5:.5 D4:.1667 E4:.1667 F#4:.1666','Eb3:.5 D3+A3:.5 F#3+A3:.5 R:.5','Eb2:.5 D2:.5 D3:.5 R:.5')
C=[C1,C2,C1,C2,C5,C6,C7,C8]
# ---- reprise (pp. 61-62): bars 1-12 of the tune, ff, violins I an octave up, every string on the tune in bars 4-7 ----
REP=[]
for i in range(12):
    t=tune[i%8] if i<8 else tune[i-8]
    j=i if i<8 else i-8
    vc,cb={0:('G2+D3+B3:.5 R:1.5','G1:.5 R:1.5'),1:('G4:.5 G4:.5 G4:.5 R:.5','G3:.5 G3:.5 G3:.5 R:.5'),2:('G2+D3+B3:.5 R:1.5','G1:.5 R:1.5'),
           3:(sh(t,-12),'R:2'),4:(sh(t,-12),off('G1')),5:(sh(t,-12),off('G1')),6:(sh(t,-12),off('G1')),7:('A3:.5 G3:.5 R:1','R:.5 G1:.5 G1:.5 R:.5')}[j]
    vla=sh(t,-12) if j<3 else (t if j<7 else 'A3:.5 G3:.5 A3:.25 D4:.25 E4:.25 F#4:.25')
    REP.append((sh(t,12),t,R,R,vla,vc,cb))
# ---- coda (pp. 63-64): the four-bar figure over a G drone, then Prestissimo two-bar and one-bar figures, and the last chord ----
V1=[T('A5','A5','D6','G5','G5','D6'),T('F#5','F#5','D6','A5','A5','D6'),T('B5','B5','D6','A5','A5','D6'),T('G5','G5','D6','B5','B5','D6')]
V2=[T('F#5','F#5','A5','E5','E5','G5'),T('D5','D5','F#5','F#5','F#5','A5'),T('E5','E5','G5','D5','D5','F#5'),T('D5','D5','G5','G5','G5','B5')]
VL=[E('A4 A4 G4 G4'),E('F#4 F#4 A4 A4'),E('B4 B4 A4 A4'),E('G4 G4 B4 B4')]
VC=[E('F#4 F#4 E4 E4'),E('D4 D4 F#4 F#4'),E('G4 G4 F#4 F#4'),E('E4 E4 G4 G4')]
CO=[]
for r in range(2):
    for i in range(4): CO.append((V1[i],V2[i],R,R,VL[i],VC[i],off('G1')))
P1=[T('A5','A5','D6','C6','C6','D6'),T('B5','B5','D6','G5','G5','D6')]
P2=[T('F#5','F#5','A5','F#5','F#5','C6'),T('G5','G5','B5','E5','E5','G5')]
for r in range(2):
    for i in range(2): CO.append((P1[i],P2[i],R,R,[E('A4 A4 C5 C5'),E('B4 B4 G4 G4')][i],[E('F#4 F#4 F#4 F#4'),E('G4 G4 E4 E4')][i],off('G1')))
for r in range(3): CO.append((T('A5','A5','D6','G5','G5','D6'),T('F#5','F#5','A5','E5','E5','G5'),R,R,E('A4 A4 G4 G4'),E('F#4 F#4 E4 E4'),off('G1')))
CO.append(('A5:.5 D6:.5 G6:.5 R:.5','F#5:.5 A4+F#5:.5 D5+G5:.5 R:.5',R,R,'A4:.5 A3+A4:.5 D4+D5:.5 R:.5','F#4:.5 G4:.5 G4:.5 R:.5','R:.5 G1:.5 G1:.5 R:.5'))
bars=A+A2+B+C+REP+CO
hdr='''# Russian Dance (Trepak), Op. 71 No. 12d / Op. 71a No. 4 - the whole dance
# Source: suite score pp. 55-64 (same engraving as the full ballet score pp. 343-350). Read part by part at 500 dpi, Dec 24.
# All notes at sounding pitch: cor anglais in F a fifth lower, clarinets in A a minor third lower, double basses an octave lower.
#   vln1 = Violins I (the tune)      vln2 = Violins II        fl = flutes        winds = oboes with cor anglais (in unison)
#   vla = violas      vc = cellos      cb = double basses
# Bars 1-16 (pp. 55-56): the tune, p, over the off-beat drone on G and D (bars 5-7, 13-15).
# Bars 17-32 (pp. 57-58): the same, ff. The flutes play the tune an octave above the violins, and the basses join the strings'
#   answer in bars 18 and 26 (E, E, E).
# Bars 33-48 (letter B, pp. 58-60): cellos and violas in unison with the basses an octave below play the running figure (D D C# D C,
#   then A, E, G, a rising run, and A A G B B A, C# C# B D at the end); the flutes leap by octaves; violins I strike chords on the
#   beats and violins II off the beats; oboes and cor anglais answer the low strings a bar later.
# Bars 49-56 (pp. 60-61): over A half-diminished (cellos E flat), A7 and D, the violins G F# G figure, twice, then rising to the reprise.
# Bars 57-68 (pp. 61-62): the tune again, ff, violins I an octave up, and in bars 60-63 every string on the tune.
# Bars 69-84 (pp. 63-64): the coda over the basses' off-beat G: the four-bar figure twice, then (Prestissimo in the score) the
#   two-bar figure twice, the one-bar figure three times, and the last chord (fermata on the rest).
# Not certain: the inner notes of the violins' chords in bars 33-48 (top notes measured, inner notes spelled to the harmony),
#   the cellos' chord
#   on beat 2 of bars 50 and 52, and the last chord's inner notes. The winds in the C section, reprise and coda are left out
#   (they double the strings), and the Prestissimo is played at the same tempo.
key: G major
time: 2/4
tempo: Tempo di trepak, molto vivace
bpm: 152
bars: 1-84 (suite pp. 55-64, the whole dance)
voices: vln1/square/.055 vln2/triangle/.035 fl/triangle/.04 winds/sine/.035 vla/sine/.03 vc/triangle/.05 cb/pluck/.1
# bar | vln1 | vln2 | fl | winds | vla | vc | cb'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/trepak.txt','w').write('\n'.join(lines)+'\n')
print(len(bars),'bars')
