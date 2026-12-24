src=open('/mnt/project-files/nutcracker/scores/generators/pine_bars1-8_record.txt').read().splitlines()
isbar=lambda l: l[:2].strip().isdigit() and '|' in l and not l.startswith('#')
head=[l for l in src if not isbar(l)]
rows={int(l.split('|')[0]):[c.strip() for c in l.split('|')[1:]] for l in src if isbar(l)}
def arp(a,b,c,d,e,f,g): return f'{a}:.0833 {b}:.0833 {c}:.0834 {d}:.125 {e}:.125 {f}:.125 {g}:.375'
C=arp('C3','E3','G3','C4','E4','G4','C5'); B7=arp('B2','D#3','F#3','A3','B3','D#4','F#4'); Bd=arp('B2','D3','F3','A3','B3','D4','F4')
Ad=arp('A#2','C#3','E3','G3','A#3','C#4','E4'); E7=arp('E2','G#2','B2','D3','E3','G#3','B3')
S={}
S[9]=rows[1][:]; S[10]=rows[2][:]; S[11]=rows[3][:]
S[12]=['E4:1.5 E4:.5 F4:.5 D4:.5','E4:2 D4:1','C4+G3:2 A3+F3:1',' '.join([C,C,Bd]),'C2+C3:.5 C2+C3:.5 B1+B2:1 B1+B2:1']
S[13]=['E4:1.5 E4:.5 G4:.5 D4:.5','E4:2 B3:1','A3+D4:2 A3+D#4:1',' '.join([C,C,B7]),'C2+C3:.5 C2+C3:.5 B1+B2:1 B1+B2:1']
S[14]=['E4:1.5 E4:.5 B4:.5 D4:.5','C4:1 B3:1 D#4:1','A3+F3:2 A3+F#3:1',' '.join([Ad,Ad,B7]),'A#1+A#2:.5 A#1+A#2:.5 B1+B2:1 B1+B2:1']
S[15]=['E4:.5 G4:.5 A4:.5 B4:.5 C5:.5 D4:.5','E4+G4:2 D#4:1','B3+E3:2 A3+G#3:1',' '.join([B7,B7,B7]),'B1+B2:1 R:1 B1+B2:1']
S[16]=['E4:3','D4:3','G#3+B3:3',' '.join([E7,E7,E7]),'E2+E3:.5 E2+E3:.5 E1+E2:1 E2+E3:1']
Fc=arp('C3','F3','A3','C4','F4','A4','C5'); G7=arp('G2','D3','F3','G3','B3','D4','F4')
A1=['F4:1 G4:1 A4:1','C4+A3:3','A3+F3:3',' '.join([Fc,Fc,Fc]),'C2+C3:.5 C2+C3:.5 R:.5 C2+C3:.5 C2+C3:.5 C2+C3:.5']
A2=['A4:.75 D4:.25 D4:2','B3+G3:.75 B3+G3:.25 B3+D4:2','F3+G3:3',' '.join([G7,G7,G7]),'B1+B2:.5 B1+B2:.5 R:.5 G1+G2:.5 G2+G3:.5 G1+G2:.5']
A1b=['G4:.5 G4:.5 G4:.5 G4:.5 A4:1']+A1[1:]
for k,b in zip(range(17,23),[A1,A2,A1b,A2,A1,A2]): S[k]=list(b)
Am=arp('C3','E3','A3','C4','E4','A4','C5'); E7b=arp('E2','G#2','B2','D3','E3','G#3','B3')
S[23]=['F4:.75 G4:.25 G#4:1 A4:.5 C5:.5','R:3','A3+C4+E4:3',' '.join([Fc,Am,Am]),'C2+C3:.5 C2+C3:.5 C2+C3:1 R:1']
S[24]=['B4:.5 A4:.5 F5:.5 E5:.5 D5:.5 C5:.5','R:1 G#4+D5:2','E4+B4:3',' '.join([E7b,E7b,E7b]),'R:3']
rows.update(S)
out=[]
for l in head:
    if l.startswith('# Source'): out.append('# Source: full ballet score printed pp. 197-203 (Andante, quarter = 72): the 8-bar phrase from p. 198 bar 1 to p. 200 bar 2, then its second statement, p. 200 bar 3 to p. 203 bar 1, then letter A (p. 203 bar 2 to p. 205 bar 1). Not in the suite.')
    elif l.startswith('bars:'): out.append('bars: 24 (pp. 198-205, the phrase, its second statement, letter A and the crescendo)')
    elif l.startswith('# What changed'):
        out.append('''# Bars 9-16, the second statement (pp. 200-203): bars 9-11 are bars 1-3 again (tune, counter-line, inner parts and bass checked);
#   from bar 12 the harmony is new and the crescendo builds: the basses fall C C B B, A# A# B B, B, to an E pedal in bar 16; the
#   tune's 8ths climb (E E F D, E E G D, E E B D), and bar 15 (f) runs E G A B C D over a B7 chord, leading to letter A.
# Not certain in bars 12-16: Violins I's half notes in bars 13 and 15 (read by eye), the inner parts of bars 13-16, the tune's B
#   in bar 14 (written F sharp for the cor anglais and horns; a natural would make it B flat), and all of bar 16 except the bass
#   (the held E7 chord is inferred from the E pedal; the horns' and clarinets' notes there were not read). Harp arpeggios in bars
#   12-16 follow the chords (C, B half-diminished, B7, A# diminished, E7).
# Bars 17-22 (letter A, f, pp. 203-205): the violins sul G with the flutes and oboes take a new tune, F G A, then A (dotted) D D,
#   two bars that alternate over the basses' C C - C C C and B B - G G G (F over C, then G7, which leads back to C in bar 1);
#   bar 19 has the violins' repeated G 8ths, then A. Bars 23-24 (p. 205): the crescendo, F G sharp A C over the basses' last C, then ff on E7: B A, F E D C
#   falling (flutes and violins), the basses silent. The climax that follows is not done yet.
#   Not certain: the inner chords of letter A (taken from the violas' and horns' notes as F A C and G B D F), and bar 19.''')
        out.append(l)
    else: out.append(l)
out+= [f'{k:<2} | '+' | '.join(rows[k]) for k in sorted(rows)]
open('/mnt/project-files/nutcracker/scores/transcribed/pine.txt','w').write('\n'.join(out)+'\n')
print(len(rows))
