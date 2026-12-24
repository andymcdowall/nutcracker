E=lambda s:' '.join(f'{n}:.5' for n in s.split())
S=lambda s:' '.join(f'{n}:.25' for n in s.split())
b1=('Bb4:.5 R:.5 Eb5:.5 R:.25 D5:.25','F4:.5 R:.5 Bb4:.5 R:.25 A4:.25','D4:.5 R:.5 G4:.5 R:.25 F4:.25','R:2','Bb3:.5 R:.5 Bb3:.5 R:.25 Bb3:.25','R:2')
bars=[b1,
(E('C5 G5 F5 Bb4'),E('G4 A4 Bb4 F4'),E('E4 Eb4 D4 D4'),'R:.5 C5:.5 D5:.5 R:.5',E('Bb3 Bb3 Bb3 Ab3'),'R:1.5 Bb3:.5'),
(E('Eb5> D5 C5 Bb4'),E('Eb4> Bb4 G4 G4'),'Bb4>:.5 F4:.5 R:1','R:2',E('G3> Bb3 Eb4 Eb4'),'Bb3:.5 Bb3:.25 R:.25 R:1'),
('D5>:1 C5:.5 R:.5','G4>:1 A4:.5 R:.5','Bb4>:1 A4:.5 R:.5','R:2','C4>:1 F4:.5 R:.5','E4>:1 F4:.5 R:.5'),
b1,
(E('C5 G5 F5 Bb5>'),E('G4 A4 Bb4 F5>'),E('E4 Eb4 D4 Bb4>'),'R:.5 C5:.5 D5:.5 R:.5',E('Bb3 Bb3 Bb3 D4>'),'R:1.5 F4>:.5'),
(E('G5 F5 Eb5 D5'),'Eb5:.5 D5:.5 R:1','Bb4:.5 Bb4:.5 Bb4:.5 R:.5','R:2',E('Eb4 F4 G4 Bb4'),'G4:.5 R:1.5'),
('C5:.5 D5:.5 Bb4:.5 R:.5','A4:.5 A4:.5 F4:.5 R:.5','Eb4:.5 Eb4:.5 D4:.5 R:.5','R:2','F4:.5 F4:.5 Bb3:.5 R:.5','R:1.5 F3:.1667 G3:.1667 A3:.1666'),
(b1[0],b1[1],'R:2','R:2',S('D4 D4 C4 Bb3 G4 G4 Gb4 F4'),b1[4]),
(E('C5 G5 F5 Bb4'),E('G4 A4 Bb4 F4'),'R:1.5 Bb3:.5','R:.5 C5:.5 D5:.5 R:.5',S('E4 E4 Eb4 Eb4 D4 D4 C#4 D4'),E('Bb3 Bb3 Bb3 Ab3')),
(E('Eb5> D5 C5 Bb4'),E('Eb4> Bb4 G4 G4'),'Bb4>:1 Eb4:.5 Eb4:.5','R:2',S('Eb4 Eb4 E4 F4 G4 G4 F#4 G4'),'G3>:.5 Bb3:.5 R:1'),
('D5>:1 C5:.5 R:.5','G4>:1 A4:.5 R:.5','E4>:1 F4:.5 R:.5','R:2',S('G4 G4 F#4 G4 A4 A4 G#4 A4'),'E4>:1 F4:.5 R:.5'),
(b1[0],b1[1],'R:2','R:2',S('D4 D4 C4 Bb3 G4 G4 Gb4 F4'),b1[4]),
(E('C5 G5 F5 Bb5>'),E('G4 A4 Bb4 F5>'),E('E4 Eb4 D4 Bb4>'),'R:.5 C5:.5 D5:.5 R:.5',S('E4 E4 Eb4 Eb4 D4 D4 C#4 D4'),E('Bb3 Bb3 Bb3 F4>')),
(E('G5 F5 Eb5 D5'),'Eb5:.5 D5:.5 R:1','Bb4:.5 Bb4:.5 Bb4:.5 R:.5','R:2',S('Eb4 Eb4 F4 F4 G4 G4 Bb4 Bb4'),'G4:.5 R:1.5'),
('C5:.5 D5:.5 Bb4:.5 R:.5','A4:.5 A4:.5 F4:.5 R:.5','Eb4:.5 Eb4:.5 D4:.5 R:.5','R:2','F4:.25 F4:.25 G4:.25 F4:.25 Bb3:.5 R:.5','Eb4:.5 Eb4:.5 D4:.5 R:.5'),
]
hdr='''# Miniature Overture (Ouverture miniature), Op. 71 Overture / Op. 71a No. 1
# Source: suite score pp. 3-4 (same engraving as the full ballet score pp. 3-4). Read part by part at 500 dpi, Dec 24.
# The overture has no cellos, basses or brass: only divided violins and violas, all strings at sounding pitch (no transposition).
#   vln1  = Violins I, upper divisi (the tune)          vln1b = Violins I, lower divisi
#   vln2  = Violins II, upper divisi                    vln2b = Violins II, lower divisi (the short C-D answer in bars 2, 6, 10, 14)
#   vla   = Violas, upper divisi (8ths in bars 1-8, running 16ths from bar 9)
#   vlab  = Violas, lower divisi, the lowest line (it carries the bass)
# Bars 1-8 are the first statement; bars 9-16 repeat it with the violas in 16ths. Bar 8 ends with the violas' three-note pickup
# (printed as quick notes after an 8th rest, played here as a triplet) into bar 9.
# Checked against the earlier one-tune version: the tune was right; bar 3's harmony was a guess, now read from the parts.
key: Bb major
time: 2/4
tempo: Allegro giusto
bpm: 132
bars: 1-16 (suite pp. 3-4)
voices: vln1/triangle/.08 vln1b/sine/.04 vln2/sine/.035 vln2b/sine/.03 vla/sine/.035 vlab/triangle/.06
# bar | vln1 | vln1b | vln2 | vln2b | vla | vlab'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/overture.txt','w').write('\n'.join(lines)+'\n')
