ost='G2+D3:.25 G3+D4:.25 G3+D4:.25 G2+D3:.25 G2+D3:.25 G3+D4:.25'
turn=lambda a,b,c,d,e: f'{a}:.5 {b}:.1 {c}:.1 {b}:.1 {c}:.1 {b}:.1 {d}:.5' if e is None else ''
def T(first,x,y,last): return f'{first}:.5 {x}:.1 {y}:.1 {x}:.1 {y}:.1 {x}:.1 {last}:.5'
R='R:1.5'
bars=[]
for i in range(1,30):
    v1=v2=c1=c2=ca=R
    if i in (5,6,9,10): c1='F4:1 D4:.5'; c2='A3:1 Bb3:.5'; ca='C4:1 D4:.5'
    if i in (7,11): c1=T('F4','Eb4','F4','D4'); c2='A3:1 Bb3:.5'; ca='C4:1 D4:.5'
    if i in (8,12,13,14): c1='D4:1.5'; c2='Bb3:1.5'
    if i>=15: c1='D4:1.5'; c2='G3:1.5'
    tune={14:('Bb4:1 C5:.5','G4:1 A4:.5'),15:('D5:.5 D5:1','Bb4:.5 Bb4:1'),16:('D5:.75 R:.125 C5:.125 D5:.5','Bb4:.75 R:.125 A4:.125 Bb4:.5'),
      17:('C5:.5 Bb4:1','A4:.5 G4:1'),18:('C5:1 D5:.5','A4:1 Bb4:.5'),19:(T('Bb4','A4','Bb4','G4'),T('G4','F#4','G4','G4')),
      20:('G4:1.5','G4:1.5'),21:('G4:.5 R:1','G4:.5 R:1'),22:('Bb4:1 C5:.5','G4:1 A4:.5')}
    tune.update({23:tune[15],24:tune[16],25:tune[17],26:tune[18],27:(T('Eb5','Eb5','F5','D5'),T('C5','C5','D5','Bb4')),
      28:('D5:.5 C5:.25 D5:.25 C5:.25 Bb4:.25','Bb4:.5 A4:.25 Bb4:.25 A4:.25 G4:.25'),29:tune[17]})
    if i in tune: v1,v2=tune[i]
    bars.append((v1,v2,c1,c2,ca,ost))
hdr='''# Arabian Dance (Le Cafe / Danse arabe), Op. 71 No. 12b / Op. 71a No. 5
# Source: suite score pp. 65-66 (same engraving as the full ballet score pp. 331-333). Read part by part at 500 dpi, Dec 24.
# Bars 1-29: the cello and viola ostinato alone (bars 1-4), the clarinets' and cor anglais' answering figure (bars 5-13), then the
# violins' theme from bar 14 over the clarinets' held notes.
# All notes at sounding pitch: clarinets in B flat sound a tone lower, cor anglais in F a fifth lower. So the clarinets' written
# G-E / B-C sound F-D / A-B flat, and their long written E and A from bar 15 on sound D and G: the winds hold the same G-D drone
# as the ostinato.
#   vln1 = Violins I (con sordini, the tune)      vln2 = Violins II, a third or sixth below
#   cl1, cl2 = Clarinets I and II                  ca = cor anglais (bars 5-11)
#   ost  = cellos G2-G3 with violas D3-D4 a fifth above, in even 16ths
# Corrected from the earlier one-tune version: bar 28 ends on B flat, not A (Violins II have G under it).
# Not certain: Violins II in bar 21 (taken as the violins' G), and the clarinets' entry note in bar 15 (G taken, as in bars 16-29).
key: G minor
time: 3/8
tempo: Allegretto
bpm: 54
bars: 1-29 (suite pp. 65-66)
voices: vln1/sine/.09 vln2/sine/.05 cl1/sine/.035 cl2/sine/.03 ca/triangle/.035 ost/triangle/.05
# bar | vln1 | vln2 | cl1 | cl2 | ca | ost'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/arabian.txt','w').write('\n'.join(lines)+'\n')
