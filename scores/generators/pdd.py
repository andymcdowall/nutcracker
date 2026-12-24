tune=['G4:1 F#4:.5 E4:.5 D4:.5 C4:.5 B3:.75 A3:.25','G3:1.5 R:.5 R:1 C4:.5 B3:.5','G3:1.5 A3:.5 F#3:1 C4:.5 B3:.5','G3:1.5 F#3:.5 G3:2']
ch=[('C3+E3+A3+E4','D3+A3+D4'),('G2+D3+B3+D4','G2+D3+A3+D4'),('G2+D3+C4+D4','A2+D3+D4'),('G2+D3+B3+D4','E2+B2+E4')]
pz=[('A3+C4+E4','A3+D4'),('D3+G3+D4','A3+D4'),('D3+C4','A3+D4'),('D3+B3+D4','E3+B3+E4')]
cb=[('C2','D2'),('G2','G2'),('G2','A2'),('G2','E2')]
bars=[]
for i in range(4):
    a,b=ch[i]; p,q=pz[i]; c,d=cb[i]
    bars.append((tune[i],f'{a}:1 {a}:1 {b}:1 {b}:1',f'{p}:.5 R:1.5 {q}:.5 R:1.5',f'{c}:.5 R:1.5 {d}:.5 R:1.5'))
hdr='''# Pas de deux (Intrada), Op. 71 No. 14, Act 2: the great falling-scale theme
# Source: full ballet score (Broude reprint) printed p. 419 (pdf p. 420), bars 2-5 (Andante maestoso, quarter = 69). Not in the
# suite score. Read at 600 dpi, Dec 24.
#   tune = cellos (tenor clef, ff), played at their written pitch (the earlier version played it an octave up)
#   harp = Harp II's chords on every beat (Harp I's running arpeggios are left out to keep it light)
#   pz   = violins I and II and violas, 8th notes on beats 1 and 3
#   cb   = double basses, 8th notes on beats 1 and 3
# Corrected from the earlier version: the harmony under the falling scale is C (bass C, with A and E above) going to D7, not
# G-C-D7; bar 3 sits on G then D7 over A; bar 4 goes G to E minor. The bass line is C D | G G | G A | G E.
# Not certain: the inner notes of the harp chords (the scan blurs the rolled chords), and the violas in bar 4.
key: G major
time: 4/4
tempo: Andante maestoso, quarter = 69
bpm: 66
bars: 4 (printed p. 419, bars 2-5)
voices: tune/triangle/.11 harp/harp/.03 pz/pluck/.05 cb/pluck/.09
# bar | tune | harp | pz | cb'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/pasdedeux.txt','w').write('\n'.join(lines)+'\n')
