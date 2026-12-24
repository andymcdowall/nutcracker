R4='R:4'
BB=' '.join(['F2+D2:.5 Bb1+D2:.5']*4)                                   # bassoon ostinato over B flat
FF='F2+E2:.5 A1+C2:.5 F2+E2:.5 Bb1+C2:.5 F2+E2:.5 Bb1+C2:.5 F2+E2:.5 Bb1+C2:.5'   # in the bars where the strings spell F
cb='Bb1:.5 R:1.5 Bb1:.5 R:1.5'
run_up='Bb5:.1429 C6:.1429 D6:.1429 Eb6:.1429 F6:.1429 G6:.1429 A6:.1426'
b3='Bb6:1 A6:.5 G6:.5 F6:1.5 E6:.25 F6:.25'
b4='G6:.5 R:.5 F6:1.2 D6:.2 Bb5:.2 F5:.2 D5:.2 Bb4:.5 R:.5'
fall='R:3 G6:.1667 F6:.1667 Eb6:.1667 D6:.1667 C6:.1667 Bb5:.1665'
nine='A5:1 G5:.5 A5:.5 F5:.1111 G5:.1111 F5:.1111 G5:.1111 F5:.1111 G5:.1111 F5:.1111 E5:.1111 F5:.1112 G5:.5 A5:.5'
up12='Bb5:.5 R:.5 Bb4:1.2 D5:.2 F5:.2 Bb5:.2 D6:.2 F6:.5 R:.5'
off=lambda a,b,c,d: ' '.join(f'R:.5 {n}:.5' if n!='R' else 'R:1' for n in (a,b,c,d))   # violins: off-beat 8ths
on=lambda a,b,c,d: ' '.join(f'{n}:.5 R:.5' if n!='R' else 'R:1' for n in (a,b,c,d))    # violas and cellos: on the beats
oc=lambda n: n+'+'+n[:-1]+str(int(n[-1])-1)                                            # a note with its octave below
def V(*ns): return off(*[oc(n) if n!='R' else 'R' for n in ns])
def Lo(*ns): return on(*[oc(n) if n!='R' else 'R' for n in ns])
pkv=lambda n:f'R:3.5 {oc(n)}:.5'; pkl=lambda n:f'R:3 {oc(n)}:.5 R:.5'
tri=lambda a,b,c:f'{a}:.333 {b}:.333 {c}:.334'
coda=' '.join([tri('F6','F5','F5'),tri('A4','F5','F5'),tri('F5','F6','F6'),tri('F5','F6','F6')])
# clarinets (bars 19-32): 16th-note arpeggios, up and down, two beats to a chord (sounding pitch)
ARP={'Bb':'Bb3 D4 F4 Bb4 D5 Bb4 F4 D4','F':'C4 F4 A4 C5 F5 C5 A4 F4','Gm':'F3 Bb3 D4 G4 D5 Bb4 G4 D4',
     'Dm':'A3 D4 F4 A4 D5 A4 F4 D4','Gm7':'A3 D4 F4 Bb4 D5 Bb4 F4 D4','Cm7':'G3 C4 Eb4 Bb4 D5 Bb4 F4 D4'}
def cl(a,b): return ' '.join(n+':.25' for n in (ARP[a]+' '+ARP[b]).split())
CL={19:('Bb','Bb'),20:('Bb','Bb'),21:('F','F'),22:('Bb','Bb'),23:('Bb','Bb'),24:('Gm7','Bb'),25:('F','F'),26:('Bb','Bb'),
    27:('F','F'),28:('Bb','F'),29:('Gm','Dm'),30:('Gm','Dm'),31:('Cm7','Bb')}
fl,picc,vln,lo,bsn,gl={},{},{},{},{},{}
for i in range(1,33): fl[i]=R4; picc[i]=R4; vln[i]=R4; lo[i]=R4; bsn[i]=BB; gl[i]=R4
fl.update({2:'R:3 '+run_up,3:b3,4:b4,6:'R:3 '+run_up,7:b3,8:b4,10:fall,11:nine,12:up12,14:fall,15:nine,16:up12,
           18:'R:3 '+run_up,19:b3,20:b4,22:'R:3 '+run_up,23:b3,24:b4,26:'R:3 '+tri('F5','F6','F6'),
           27:coda,28:coda,29:coda,30:coda,31:coda,32:tri('F6','F5','F5')+' '+tri('A4','F5','F5')+' R:.5 F6:.5 F6:.5 R:.5'})
for i in (10,11,12,14,15,16): picc[i]=fl[i]
CAFC,DBF=('C6','A5','F5','C6'),('D6','Bb5','F5','R')
VAR1,VAR2=('G5','G#5','A5','D6'),('C6','Bb5','F5','R')
for i,(a,b) in {5:(CAFC,DBF),9:(CAFC,DBF),13:(VAR1,VAR2),17:(VAR1,VAR2),21:(CAFC,DBF)}.items():
    vln[i]=V(*a); vln[i+1]=V(*b)
    lo[i]=Lo(*[n[:-1]+str(int(n[-1])-1) if n!='R' else 'R' for n in a]); lo[i+1]=Lo(*[n[:-1]+str(int(n[-1])-1) if n!='R' else 'R' for n in b])
for i,n in {4:'Bb5',8:'Bb5',12:'F5',16:'F5',20:'Bb5'}.items(): vln[i]=pkv(n); lo[i]=pkl(n[:-1]+str(int(n[-1])-1))
vln[24]=pkv('D6'); lo[24]=pkl('D5')
for i,ns in {25:CAFC,26:('D6','Bb5','F5','Bb5'),27:CAFC,28:('D6','Bb5','F5','C6'),29:('D6','Bb5','F5','C6'),30:('D6','Bb5','F5','C6'),
             31:('D6','Bb5','D6','Bb5')}.items():
    vln[i]=V(*ns); lo[i]=Lo(*[n[:-1]+str(int(n[-1])-1) for n in ns])
vln[32]='R:.5 D6+D5:.5 R:.5 Bb5+Bb4:.5 R:.5 F5+Bb4+D4:.5 R:1'; lo[32]='D5+D4:.5 R:.5 Bb4+Bb3:.5 R:1 Bb3+Bb2:.5 R:1'
for i in (5,9,11,13,15,17,21,25,27): bsn[i]=FF
bsn[24]='F2+D2:.5 Bb1+D2:.5 G2+F2:.5 Bb1+F2:.5 G2+F2:.5 Bb1+F2:.5 G2+F2:.5 C2+F2:.5'
bsn[29]='D2:.5 G1+D2:.5 D2:.5 G1+D2:.5 D2+E2:.5 G1+C2:.5 E2:.5 G1+C2:.5'
bsn[30]='E2+D2:.5 A1+D2:.5 E2+D2:.5 A1+D2:.5 E2:.5 A1+C2:.5 E2:.5 A1+C2:.5'
bsn[31]='F2+D2:.5 A1+D2:.5 F2+D2:.5 Bb1+D2:.5 F2+D2:.5 A1+D2:.5 F2+D2:.5 A1+D2:.5'
bsn[32]='F2+D2:.5 Bb1+D2:.5 F2+D2:.5 Bb1+D2:.5 R:.5 Bb2+F3:.5 R:1'
gl.update({19:'Bb5:1 A5:.5 G5:.5 F5:2',20:'G5:.5 R:.5 F5:1 R:2',23:'Bb5:1 A5:.5 G5:.5 F5:2',24:'G5:.5 R:.5 F5:1 R:2',26:'R:3 Bb5:1',
           27:'C6:1 A5:1 F5:1 C6:1',28:'D6:1 Bb5:1 F5:1 C6:1',29:'D6:1 Bb5:1 F5:1 C6:1',30:'D6:1 Bb5:1 F5:1 C6:1',31:'D6:1 Bb5:1 D6:1 Bb5:1'})
cbs={i:cb for i in range(1,33)}; cbs[32]='Bb1:.5 R:1.5 R:.5 Bb1:.5 R:1'
bars=[(fl[i],picc[i],cl(*CL[i]) if i in CL else R4,gl[i],vln[i],lo[i],bsn[i],cbs[i]) for i in range(1,33)]
hdr='''# Chinese Dance (Le The / Danse chinoise), Op. 71 No. 12c / Op. 71a No. 6 - the whole dance
# Source: suite score pp. 72-77 (same engraving as the full ballet score pp. 337-341). Read part by part at 500 dpi, Dec 24;
# the flute's high notes were read by counting ledger lines.
# All notes at sounding pitch: clarinets in B flat a tone lower, double basses an octave lower; the glockenspiel is written an
# octave up here (/1) of its written notes.
#   fl   = Flute I        picc = piccolo (bars 10-12, 14-16, with the flute; it sounds an octave higher)
#   cl   = Clarinet I: 16th-note arpeggios, up and down, from bar 19 to the end, two beats to a chord
#   glock = glockenspiel: the flute's tune in bars 19-20 and 23-24, quarter notes in the coda
#   vln  = Violins I and II pizzicato, an octave apart, on the off-beats     lo = violas and cellos pizzicato, on the beats
#   bsn  = the bassoons' ostinato (I: F and B flat, II: D; in the bars where the strings spell F, II plays E and C)
#   cb   = double basses pizzicato, low B flat on beats 1 and 3
# Form: bars 1-12 as before; bars 13-16 repeat 9-12 with the strings' second figure (G G# A D, then C B flat F); bars 17-24 the
# tune again with clarinets and glockenspiel; bars 25-32 the coda: violins on the off-beats and glockenspiel on the beats over
# the flutes' triplets (F6 F5 F5, A4 F5 F5, F5 F6 F6, F5 F6 F6), ending ff on B flat.
# Corrected from the earlier version: the bassoons' E and C in the F bars (5, 9, 11, 13, 17, 21, 25, 27), which the earlier
# version played as D.
# Not certain: the glockenspiel's rhythm in bars 19-20 and 23-24 (taken from the flute), the bassoons in bars 29-32 and the
# last chord's inner notes; the second clarinet, bass clarinet and the piccolo's coda notes are left out.
key: Bb major
time: 4/4
tempo: Allegro moderato
bpm: 112
bars: 1-32 (suite pp. 72-77, the whole dance)
voices: fl/triangle/.08 picc/triangle/.025/1 cl/sine/.025 glock/bell/.035/1 vln/pluck/.05 lo/pluck/.06 bsn/triangle/.045/1 cb/pluck/.07/1
# bar | fl | picc | cl | glock | vln | lo | bsn | cb'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/chinese.txt','w').write('\n'.join(lines)+'\n')
print(len(bars),'bars')
