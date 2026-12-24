import re
src=open('/mnt/project-files/nutcracker/scores/generators/march_bars1-8_record.txt').read().splitlines()
hdr0=[l for l in src if l.startswith('#') or (':' in l and '|' not in l)]
rows=[[c.strip() for c in l.split('|')][1:] for l in src if '|' in l and not l.startswith('#')]
A=rows[:8]   # bars 1-8 as already checked (top, horn, low, tune, bsn, bass)
R='R:4'
pair=lambda *ns: ' '.join(f'{ns[i]}:.5 R:.25 {ns[i+1]}:.25' for i in range(0,len(ns),2))
e8=lambda *ns: ' '.join(f'{n}:.5 R:.5' for n in ns)
# bars 9-16: fanfare again on the winds (as bars 1-4), then the strings' answer rising to the B major chord
A2=[list(r) for r in rows[:4]]
A2+= [[R,R,R,pair('C5','D5','C5','B4','A4','G4','F#4','A4'),'E4:3 B3:.5 R:.5',' '.join(n+':.5' for n in 'A2 G#2 A2 B2 C3 C#3 D3 C3'.split())],
      [R,R,R,pair('D5','E5','D5','C5','B4','A4','G4','B4'),'F#4:3 B3:.5 R:.5',' '.join(n+':.5' for n in 'B2 A#2 B2 C3 D3 D#3 E3 D3'.split())],
      [R,R,R,pair('E5','D5','C5','E5','F#5','E5','D5','F#5'),'G4:1 A4:2 B4:1',' '.join(n+':.5' for n in 'C3 B2 A2 C3 D3 C3 B2 D3'.split())],
      ['R:3 B5>:.5 R:.5','R:3 F#5>:.5 R:.5','R:3 D#5+B4>:.5 R:.5','G5:.5 R:.25 F#5:.25 E5:.5 R:.25 F#5:.25 D#5:.5 R:1.5','B4:1 C5:1 F#4:.5 R:1.5','E3:.5 G3:.5 A3:.5 A#3:.5 B3:.5 R:1.5']]
# bars 17-24 (letter B): trumpets' and trombones' triplet chords, the flutes' and clarinets' grace-note figure, the violas' and
# cellos' pizzicato line, and the run into the D7 chord that leads back to the fanfare
T3=lambda n: f'{n}:.3333 {n}:.3333 {n}:.3334'
b17=['B4>:.5 R:.5 '+T3('B4')+' G4:.5 R:.5 E4:.5 R:.5', 'B3>:.5 R:.5 '+T3('B3')+' B3:.5 R:.5 R:1',
     'F#4+A3>:.5 R:.5 '+T3('F#4+A3')+' G4+A3:.5 R:.5 C4+A3+A2:.5 R:.5', R, R, R]
b18=['C4:.5 R:3.5', R, 'C4+A3+A2:.5 R:.5 B3+F#3+A2:.5 R:.5 B3+G2:1.5 R:.5', 'R:3.5 B5+E5:.5', R, 'R:2.5 B2:.5 C#3:.5 D#3:.5']
b19=[R,R,R, e8('G5+B4','E5+B4','C5+E4','A4+E4'), R, ' '.join(n+':.5' for n in 'E3 F#3 G3 G#3 A3 B3 C4 B3'.split())]
b20=[R,R,R, 'C5+F#4:.5 R:.5 E5+C5:.5 R:.5 F#5+B4:.5 R:.5 B5+D#5>:.5 R:.5', R, 'A3:.5 G3:.5 F#3:.5 E3:.5 D3:.25 C#3:.25 B2>:.5 R:1']
b22=list(b18); b22[3]='R:3.5 B5:.1667 A#5:.1667 A5:.1666'; b22[5]='R:3 B2:.5 R:.5'
b23=[R,R,R,'R:1 E5:.5 D5:.5 C5:.5 R:1 A4:.5',R,'B2:.5 R:.5 G2:.5 R:.5 A2:.5 R:.5 C3:.5 R:.5']
b24=['R:2 D6>:.5 R:1.5','R:2 A5>:.5 R:1.5','R:2 F#5+D5>:.5 R:.5 C5+F#4+D4:.1667 C5+F#4+D4:.1667 C5+F#4+D4:.1666 R:.5',
     'D5:.5 R:.5 F#5:.5 R:.5 A5>:.5 R:1.5','R:.5 F#4:.5 E4:.5 D4:.5 B3:.5 A3:.5 G3:.5 F#3:.5','A3:.5 R:.5 D3+A3:.5 R:.5 D4>:.5 R:1.5']
B=[b17,b18,b19,b20,b17,b22,b23,b24]
bars=A+A2+B+[list(b) for b in A]
head=[l for l in hdr0 if not l.startswith('bars:')]
head=[l for l in head if not l.startswith('# March (Marche)')]
note='''# March (Marche), Op. 71 No. 2 / Op. 71a No. 2 - the march's first part (bars 1-24) and letter C (bars 25-32)
# Bars 9-16 (suite pp. 26-27): the fanfare again on the winds, then the violins' answer rising (crescendo) to the whole band's
#   B major chord (flutes B5, oboes F#5 and D#5, horns, trumpets, timpani) on beat 4 of bar 16; the clarinets hold E, F#, then
#   G A B under it (bsn voice); cellos and basses pizzicato A G# A B C C# D C, B A# B C D D# E D, C B A C D C B D, E G A A# B.
# Bars 17-24 (letter B, pp. 27-29): trumpets B over B, then the triplet, G, E (top/horn), trombones F# over A, then the A minor
#   chords (low); flutes with clarinets: G E C A, then C E F# B, each with a grace note (left out here); violas and cellos
#   pizzicato E F# G G# A B C B, A G F# E D C# B; bars 21-22 repeat 17-18 and the clarinets' B A# A leads into bar 23; bar 24
#   rises D F# A to the ff D chord, with the bassoons' falling run and the brass triplet, which leads back to the fanfare.
# Not certain: bars 23-24 (only the clarinets' E D C and the violins' A in bar 23 could be read; the bassoons' bar 23 is left out), the
#   trombones' third chord in bar 17.
# Bars 25-32 (letter C, pp. 29-30): the fanfare and the violins' answer come back note for note (clarinets written F5 F5-F5-F5
#   G5 G5 again, violins C D C B A G F# D, basses A G# A B C C# D), so bars 1-8 are repeated. Letter D (p. 31) also starts
#   like bars 9-14 but turns elsewhere in its last two bars; it and the trio (p. 33 on) are not transcribed yet.'''
lines=[note]+head+['bars: 1-32 (suite pp. 24-30)']
out=[]
for l in lines:
    if l.startswith('voices:'): out.append(l); out.append('# bar | top | horn | low | tune | bsn | bass')
    elif l.startswith('# bar |'): continue
    else: out.append(l)
out+=[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/march.txt','w').write('\n'.join(out)+'\n')
