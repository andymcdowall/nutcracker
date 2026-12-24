E=lambda s:' '.join(f'{n}:.5' for n in s.split())
T=lambda a,b,c,d,e,f:f'{a}:.5 {b}:.25 {c}:.25 {d}:.5 {e}:.25 {f}:.25'   # 8th 16th 16th, twice
off=lambda n:f'R:.5 {n}:.5 R:.5 {n}:.5'
drone=lambda:(off('D3'),off('D2+G2'),off('G1'))
def ph(last):  # bars 1-7 (or 9-15); last = True for the second time (bar 15 differs)
    b=[]
    b.append(('G3+D4+B4+G5:.5 G5:.25 F#5:.25 G5:.5 G5:.5','G3+D4+B4+G5:.5 R:1.5','R:2','R:2','B3+G4+D5:.5 R:1.5','G2+D3+B3:.5 R:1.5','G2:.5 R:1.5'))
    b.append((E('E5 D5 C5 E5'),E('C5 B4 A4 C5'),'R:2','R:2','C4:.5 D4:.5 E4:.5 R:.5','A3:.5 B3:.5 C4:.5 R:.5','R:2'))
    b.append(('D5:.5 D5:.25 C#5:.25 D5:.5 D5:.5','B3+G4+D5:.5 R:1.5','R:2','R:2','G3+D4+B4:.5 R:1.5','G2+D3+B3:.5 R:1.5','G2:.5 R:1.5'))
    b.append(('B4:.5 A4:.5 G4:.5 B4:.25 D5:.25','C#4:.5 C4:.5 B3:.5 G4:.25 B4:.25','R:1.5 B4+G4:.5','E3:.5 F#3:.5 G3:.5 R:.5',E('G3 A3 B3 D3'),'E3:.5 F#3:.5 G3:.5 D2+G2:.5','R:1.5 G1:.5'))
    b.append((T('A4','A4','D5','G4','G4','D5'),T('F#4','F#4','A4','E4','E4','G4'),'A4+F#4:1 G4+E4:1','C4:1 B3:1')+drone())
    b.append((T('F#4','F#4','D5','A4','A4','D5'),T('D4','D4','F#4','F#4','F#4','A4'),'F#4+D4:1 A4+F#4:1','A3:1 C4:1')+drone())
    if last: b.append((T('B4','B4','D5','A4','A4','D5'),T('G4','G4','B4','F#4','F#4','A4'),'B4+G4:1 A4+F#4:1','D4:1 C4:1')+drone())
    else: b.append((T('B4','B4','D5','G4','G4','D5'),T('G4','G4','B4','E4','E4','G4'),'B4+G4:1 G4+E4:1','D4:1 B3:1')+drone())
    return b
bars=ph(False)+[('A4:.5 G4:.5 A4:.25 D5:.25 E5:.25 F#5:.25',E('F#4 E4 F#4 R'),'A4:.5 G4:.5 A4:.25 D5:.25 E5:.25 F#5:.25','R:2','R:.5 D3:.5 D3:.5 R:.5','R:.5 D2+G2:.5 D2+G2:.5 R:.5','R:.5 G1:.5 G1:.5 R:.5')]
b9=ph(True); b9[0]=(b9[0][0],b9[0][1],'G5:.5 R:1.5')+b9[0][3:]
bars+=b9+[('G4:.5 G3+E4:.5 G3+G4:.5 R:.5','G4:.5 G3+E4:.5 G3+G4:.5 R:.5','G4:.5 R:1.5','R:2','R:.5 C3:.5 D3:.5 R:.5','R:.5 C2+G2:.5 D2+G2:.5 R:.5','R:.5 C2:.5 G1:.5 R:.5')]
hdr='''# Russian Dance (Trepak), Op. 71 No. 12d / Op. 71a No. 4
# Source: suite score pp. 55-56 (same engraving as the full ballet score pp. 343-345). Read part by part at 500 dpi, Dec 24.
# All notes at sounding pitch: cor anglais in F sounds a fifth lower, clarinets in A a minor third lower, bass clarinet in B flat a
# ninth lower, double basses an octave lower than written.
#   vln1  = Violins I (the tune), with the opening chords        vln2 = Violins II
#   fl    = Flutes I and II: the held answering line in bars 5-7 and 13-15, the run in bar 8 (Flute I doubles the violins)
#   winds = cor anglais, clarinets and bass clarinet in unison (they all sound the same line), bar 4 doubles the cellos
#   vla   = violas, vc = cellos, cb = double basses
# Bars 5-8 and 13-15 are over a drone on G and D (violas D, cellos G and D together, basses low G), played on the off-beats; the
# earlier one-tune version wrongly had a D pedal there.
# Bar 15 differs from bar 7: the second half goes to A (violins B B D, A A D; flutes B, A) to close on G in bar 16.
# Bar 16: violins G, then the C chord (G and E) and the G chord over violas, cellos and basses C, then D and G.
# Not certain: the winds in bars 8 and 16 (the wind 8ths there were left out), and the inner winds of bar 15 (read from the flutes).
key: G major
time: 2/4
tempo: Tempo di trepak, molto vivace
bpm: 152
bars: 1-16 (suite pp. 55-56)
voices: vln1/square/.055 vln2/triangle/.035 fl/triangle/.04 winds/sine/.035 vla/sine/.03 vc/triangle/.05 cb/pluck/.1
# bar | vln1 | vln2 | fl | winds | vla | vc | cb'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/trepak.txt','w').write('\n'.join(lines)+'\n')
