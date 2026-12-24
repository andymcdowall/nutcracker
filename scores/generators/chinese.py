R4='R:4'
bsn=' '.join(['F2+D2:.5 Bb1+D2:.5']*4)
cb='Bb1:.5 R:1.5 Bb1:.5 R:1.5'
run_up='Bb5:.1429 C6:.1429 D6:.1429 Eb6:.1429 F6:.1429 G6:.1429 A6:.1426'
b3='Bb6:1 A6:.5 G6:.5 F6:1.5 E6:.25 F6:.25'
b4='G6:.5 R:.5 F6:1.2 D6:.2 Bb5:.2 F5:.2 D5:.2 Bb4:.5 R:.5'
F5v='R:.5 C6+C5:.5 R:.5 A5+A4:.5 R:.5 F5+F4:.5 R:.5 C6+C5:.5'
F5l='C5+C4:.5 R:.5 A4+A3:.5 R:.5 F4+F3:.5 R:.5 C5+C4:.5 R:.5'
B6v='R:.5 D6+D5:.5 R:.5 Bb5+Bb4:.5 R:.5 F5+F4:.5 R:1'
B6l='D5+D4:.5 R:.5 Bb4+Bb3:.5 R:.5 F4+F3:.5 R:.5 R:1'
pkv=lambda n:f'R:3.5 {n}:.5'; pkl=lambda n:f'R:3 {n}:.5 R:.5'
fl={1:R4,2:'R:3 '+run_up,3:b3,4:b4,5:R4,6:'R:3 '+run_up,7:b3,8:b4,9:R4,
    10:'R:3 G6:.1667 F6:.1667 Eb6:.1667 D6:.1667 C6:.1667 Bb5:.1665',
    11:'A5:1 G5:.5 A5:.5 F5:.1111 G5:.1111 F5:.1111 G5:.1111 F5:.1111 G5:.1111 F5:.1111 E5:.1111 F5:.1112 G5:.5 A5:.5',
    12:'Bb5:.5 R:.5 Bb4:1.2 D5:.2 F5:.2 Bb5:.2 D6:.2 F6:.5 R:.5'}
vln={4:pkv('Bb5+Bb4'),5:F5v,6:B6v,8:pkv('Bb5+Bb4'),9:F5v,10:B6v,12:pkv('F5+F4')}
lo={4:pkl('Bb4+Bb3'),5:F5l,6:B6l,8:pkl('Bb4+Bb3'),9:F5l,10:B6l,12:pkl('F4+F3')}
bars=[(fl[i], fl[i] if i>=10 else R4, vln.get(i,R4), lo.get(i,R4), bsn, cb) for i in range(1,13)]
hdr='''# Chinese Dance (Le The / Danse chinoise), Op. 71 No. 12c / Op. 71a No. 6
# Source: suite score pp. 72-73 (same engraving as the full ballet score pp. 337-338). Read part by part at 500 dpi, Dec 24;
# the flute's high notes were read by counting ledger lines.
#   fl   = Flute I                         picc = piccolo, written with the flute from bar 10 (it sounds an octave higher)
#   vln  = Violins I and II pizzicato, an octave apart, on the off-beats
#   lo   = violas and cellos pizzicato, an octave apart, on the beats
#   bsn  = the bassoons' ostinato: Bassoon I alternates F2 and B flat 1, Bassoon II repeats D2 (the earlier version missed the D,
#          which makes the B flat chord)        cb = double basses pizzicato, low B flat on beats 1 and 3
# Bassoons and basses play an octave up in the game (the /1 on their voices) so small speakers can hear them.
# Strings: bar 5 and 9 spell F major (C A F C), bars 6 and 10 B flat (D B flat F), each led in by a pickup on beat 4 of the bar
# before. Bar 12 ends with the pickup into bar 13, as written.
# Corrected from the earlier version: bar 10's falling run is G F E flat D C B flat (it was read a step high, without the C).
key: Bb major
time: 4/4
tempo: Allegro moderato
bpm: 112
bars: 1-12 (suite pp. 72-73)
voices: fl/triangle/.08 picc/triangle/.025/1 vln/pluck/.05 lo/pluck/.06 bsn/triangle/.045/1 cb/pluck/.07/1
# bar | fl | picc | vln | lo | bsn | cb'''
lines=[hdr]+[f'{i+1:<2} | '+' | '.join(b) for i,b in enumerate(bars)]
open('/mnt/project-files/nutcracker/scores/transcribed/chinese.txt','w').write('\n'.join(lines)+'\n')
