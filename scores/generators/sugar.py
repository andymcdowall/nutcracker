cel = ['R:.5 G6+B5:.25 E6:.25 G6+B5:.5 F#6+A5:.5',
       'D#6+F#5:.5 E6+G5:.5 D6+G5:.25 D6+G5:.25 D6+G5:.5',
       'C#6+G5:.25 C#6+G5:.25 C#6+G5:.5 C6+F#5:.25 C6+F#5:.25 C6+F#5:.5',
       'B5+E5:.25 E6+G5:.25 C6+E5:.25 E6+G5:.25 B5+E5:.5 R:.5',
       'R:.5 G5:.25 E5:.25 G5:.5 F#5:.5',
       'C#6:.5 B5:.5 G6:.25 G6:.25 G6:.5',
       'F6:.25 F6:.25 F6:.5 E6:.25 E6:.25 E6:.5',
       'D#6:.25 F#6:.25 E6:.25 F#6:.25 D#6:.5 R:.5']
pizz = ['R:.5 E4+B3+G3:.5 R:.5 F#4+C4+A3:.5',
        'R:.5 G4+C#4+A#3:.5 R:.5 G#4+D4+B3:.5',
        'R:.5 A#4+E4+C#4:.5 R:.5 C5+F#4+D#4:.5',
        'B4+G4+B3:.5 C5+F#4+A3:.5 B4+G4+B3:.5 R:.5',
        'R:.5 C4+G3+E3:.5 R:.5 D#4+C4+F#3:.5',
        'R:.5 E4+B3+E3:.5 R:.5 C#4+A#3+F#3:.5',
        'R:.5 F4+D4+A3:.5 R:.5 E4+C#4+G3:.5',
        'D#4+A3+F#3:.5 E4+A3+F#3:.5 D#4+A3+F#3:.5 R:.5']
bcl = ['R:2', 'R:2', 'R:2', 'R:1.5 E4:.125 D4:.125 C4:.125 B3:.125', 'Bb3:1 A3:1', 'G3:1 F#3:1', 'F#3:.5 R:1.5', 'R:2']
bass = ['E3:.5 R:.5 E3:.5 R:.5'] * 3 + ['E4:.5 E4:.5 E4:.5 R:.5', 'A#2:.5 R:.5 A2:.5 R:.5', 'G2:.5 R:.5 F#2:.5 R:.5', 'B2:.5 R:.5 B1:.5 R:.5', 'B2:.5 C3:.5 B2:.5 R:.5']
hdr = """# Dance of the Sugar Plum Fairy (Danse de la Fée-Dragée), Op. 71 No. 14 Var. 2 / Op. 71a No. 3
# Source: suite score pp. 48-49 (same engraving as the full ballet score pp. 451-452, clearer). Read part by part, Dec 24.
# Every note is written at the pitch it SOUNDS, except the celesta, which sounds an octave above its written notes; the game plays it
# as written so it does not get shrill. The bass clarinet in B flat (written in treble clef) sounds a ninth lower, converted here.
# Voices:
#   cel  = Celesta right hand: the tune with its lower chord note where it has one (bars 1-4)
#   pizz = Violins I, II and violas pizzicato: the off-beat chords (bars 1-3), then their 8th notes in bars 4-8
#   bcl  = the bass clarinet's run down into bar 5 and its line in bars 5-7
#   bass = cellos and basses pizzicato on the beat
# The 4-bar pizzicato introduction (score bars 1-4) is left out of the loop; game bars 1-8 are score bars 5-12.
key: E minor
time: 2/4
tempo: Andante non troppo
bpm: 72
bars: score 5-12
voices: cel/bell/.075/-1 pizz/pluck/.05 bcl/triangle/.06 bass/pluck/.11
"""
foot = """# What changed (Dec 24): the made-up plucked accompaniment is replaced by the strings' real pizzicato chords (E minor, F sharp
# half-diminished, C sharp and D sharp diminished, F sharp 7, B7 ...), the cellos' bass and the bass clarinet's run and line;
# the celesta plays its two-note chords in bars 1-4.
# unclear: the inner celesta notes in bars 5-8 are left out (the tune alone is played); the pizzicato chords of bars 6-8 and the
# bass clarinet's run in bar 4 are read from a crowded page and may be off by a step in places.
"""
with open('/mnt/project-files/nutcracker/scores/transcribed/sugarplum.txt', 'w') as f:
    f.write(hdr)
    for i in range(8): f.write(f"{i+1} | {cel[i]} | {pizz[i]} | {bcl[i]} | {bass[i]}\n")
    f.write(foot)
