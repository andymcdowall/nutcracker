src=open('/mnt/project-files/nutcracker/scores/generators/overture_bars1-16_record.txt').read().splitlines()
isbar=lambda l: l[:2].strip().isdigit() and '|' in l and not l.startswith('#')
head=[l for l in src if not isbar(l)]
rows={int(l.split('|')[0]):[c.strip() for c in l.split('|')[1:]] for l in src if isbar(l)}
R='R:2'
s16=lambda ns: ' '.join(f'{n}:.25' for n in ns.split())
e8=lambda a,b: f'{a}:.5 R:.5 {b}:.5 R:.5'
for k in (17,18,19): rows[k]=rows[k-3][:]          # the cadence of bars 14-16 again (p. 4, second system)
new={
20:[s16('C5 D5 D5 D5 Bb4 D5 F5 Bb5'),R,e8('C5','Bb4'),e8('A4','G4'),e8('D4','D4'),e8('F#3','G3')],
21:[s16('Bb5 E5 F#5 A5 A5 D5 A5 G5'),R,e8('D5','D5'),'F#4:.5 R:.5 F4:.75 G4:.25',e8('D4','D4'),e8('C4','B3')],
22:[s16('F5 C5 F5 Eb5 Eb5 Bb4 Eb5 D5'),R,'C5:.5 R:1.5','Ab4:.75 A4:.25 Bb4:.5 R:.5',e8('G4','G4'),e8('C4','D4')],
23:['Bb4:.25 D5:.25 A4:.25 D5:.25 A4:.25 G4:.25 R:.5','R:1.5 D4:.25 D4:.25',R,'C5:1 Bb4:.5 R:.5','F#4:1 D4:.5 R:.5','D4:1 G3:.5 R:.5'],
24:[s16('C4 D4 D4 D4 C4 D4 F4 A4'),R,e8('Bb4','A4'),e8('G4','F4'),R,e8('E3','F3')],
25:[s16('A4 D4 E4 G4 G4 C4 G4 F4'),R,'C5:.5 R:.5 C5:.75 C#5:.25',e8('C4','C4'),R,e8('Bb3','A3')],
26:[s16('E4 Bb3 Eb4 D4 D4 A3 D4 C4'),R,'D5:.75 F5:.25 A4:.5 R:.5','Bb4:.5 R:1.5',e8('F4','F4'),e8('Bb3','C4')],
27:['C4:.25 D4:.25 Bb3:.25 C4:.25 A3:.5 R:.5','R:1.5 F5:.1667 F5:.1667 F5:.1666',e8('C5','C5'),e8('G4','C4'),e8('E4','F4'),e8('C4','F3')],
28:['Eb5:1 C5:.3333 Bb4:.3333 A4:.3334','R:1.75 F6:.0833 F6:.0833 F6:.0834','Bb4:1 A4:.5 R:.5','Bb3:1 C4:.5 R:.5','Eb4:1 F4:.5 R:.5','Gb3:1 F3:.5 R:.5'],
29:['F6:.1 Eb6:.1 D6:.1 C6:.1 Bb5:.1 A5:.5 R:.5 R:.5','F5:.1 Eb5:.1 D5:.1 C5:.1 Bb4:.1 A4:.5 R:.5 R:.5','Bb5:1 A5:.5 R:.5','Bb4:1 C5:.5 R:.5','Eb5:1 F5:.5 R:.5','G4:1 F4:.5 R:.5'],
}
new[30]=new[28][:]; new[31]=new[29][:]
new[29][0]=new[29][0].rsplit(' R:.5',1)[0]+' F5:.1667 F5:.1667 F5:.1666'
new[31][0]=new[29][0]
new.update({
32:[s16('C5 F5 F5 F5 D5 G5 G5 G5'),'C5:1 D5:1','A4:1 D5:1','F4:1 Gb4:1','R:2','G4:1 F#4:1'],
33:[s16('D5 G5 G5 G5 E5 A5 A5 A5'),'D5:1 E5:1','B4:1 C5:1','G4:1 Ab4:1','R:2','E4:1 D4:1'],
34:[s16('E5 Bb5 Bb5 Bb5 F5 C6 C6 C6'),'E5:.5 F5:.5 F5:.5 G5:.5','C#5:.5 D5:.5 D#5:.5 E5:.5','A4:.5 Bb4:.5 B4:.5 C5:.5','F4:.5 E4:.5 R:1','R:1 A4:.5 G4:.5'],
35:['Ab5:.5 A5:.5 Bb5:.5 C6:.5',R,'F5:.5 F#5:.5 G5:.5 A5:.5','C#5:.5 D5:.5 Eb5:.5 F5:.5','C5:.5 Bb4:.5 R:1',R],
})
up=lambda s: ' '.join((t if t.startswith('R') else (lambda n,d: n[:-1]+str(int(n[-1])+1)+':'+d)(*t.split(':'))) for t in s.split())
for k in range(36,44):                                 # letter B: the theme on the winds an octave up (see the notes)
    b=rows[k-35][:]; b[0]=up(b[0].replace('>','')); new[k]=b
for k,v in new.items(): rows[k]=v
for k in range(44,52): rows[k]=list(rows[k-35])      # p. 15: the return with the violas' 16ths = bars 9-16
for k in range(52,71): rows[k]=list(rows[k-35])      # pp. 15-17: the second theme and the call and answer again = bars 17-35
out=[]
for l in head:
    if l.startswith('# Source'): out.append('# Source: suite score pp. 3-6 (same engraving as the full ballet score). Read part by part at 500 dpi, Dec 24.')
    elif l.startswith('bars:'): out.append('bars: 1-70 (suite pp. 3-6 and 14-17)')
    elif l.startswith('# The overture has no cellos'):
        out.append(l)
    elif l.startswith('# bar |'):
        out.append('''# Bars 17-19: the cadence of bars 14-16 again. Bars 20-27 (letter A): the second theme in 16ths, first on Flute I (bars
#   20-23: C D D D B flat D F B flat, then B flat E F sharp A ...), then a tone lower on Clarinet I in B flat (bars 24-27, played
#   at sounding pitch), over the violins' and violas' 8ths (D7 to G minor, C7 to F). In these bars vln1 carries the flute or the
#   clarinet and vln1b the clarinets' pickup (bar 23) and the violins' three-note pickup (bar 27).
# Bars 28-31 (p. 5): the strings (E flat minor to F) and the winds (E flat to F, the flutes' falling run) answer each other; the
#   winds' chords (oboes, clarinets) are in vln2/vln2b/vla/vlab in bars 29 and 31. Bars 32-35: the violins' 16ths climb (C-F,
#   D-G, E-A ...) over chromatically rising inner parts, crescendo to f.
# Bars 36-43 (letter B, p. 6): the winds play the theme of bars 1-8 an octave above bars 1-8 (Flute I read: B flat, E flat, D | C G F B flat | E flat D C B flat | D ...); the harmony
#   under it is taken from bars 1-8, because the winds' chords were not read note by note (the strings rest except a 16th figure
#   in Violins I, left out). This is the one passage not read part by part.
# Bars 44-51 (pp. 14-15): the theme returns with the violas' running 16ths; Violins I (C B flat ... checked bar by bar from
#   the third bar: E flat D C B flat, D C, B flat E flat D, C G F B flat, G F E flat D, C D B flat) and the violas' lowest line
#   match bars 9-16, so those bars are repeated. Bars 52-70 (pp. 15-17): the second theme comes back in the same key
#   (Flute I C D D D B flat D F B flat ..., the clarinet's answer, the strings' and winds' call and answer, the violins' climb),
#   checked note by note in its first six bars and by eye after that, so bars 17-35 are repeated. The pages between (7-14, the cantabile theme and the build-up) are left out.
# Not certain: Violins I in bars 28 and 35 (bar 35's top line is spelled a third above Violins II), the violas in bar 35, the
#   clarinet's notes in bars 24 and 27 (read as written C D D D C D F A, sounding a tone lower than written).''')
        out.append(l)
    else: out.append(l)
out+= [f'{k:<2} | '+' | '.join(rows[k]) for k in sorted(rows)]
open('/mnt/project-files/nutcracker/scores/transcribed/overture.txt','w').write('\n'.join(out)+'\n')
print(len(rows))
