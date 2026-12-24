tune = ['B4:.5 B4:.25 B4:.25 B4:.5 B4:.25 B4:.25 B4:.5 D5:.5 C5:1', 'C5:.5 C5:.25 C5:.25 C5:.5 C5:.25 C5:.25 C5:.5 Eb5:.5 D5:1',
        'D5:.5 D5:.25 D5:.25 D5:.5 F5:.5 E5:.5 R:.5 D5:1', 'D5:.5 D5:.25 D5:.25 D5:.5 F5:.5 E5:.5 R:.5 D5:1']
lo = ['E4+G4', 'F4+A4', 'F4+G4', 'F4+G4']; hi = ['B4+E5', 'C5+Eb5', 'B4+D5', 'B4+D5']
strings = [' '.join(f'{lo[i]}:.5 {hi[i]}:.5' for _ in range(4)) for i in range(4)]
bsn = ['G3:4', 'F3:2 A3:2', 'G3:1 B3:2 D4:1', 'G3:1 B3:2 D4:1']
bass = ['E2:1 E2:1 E2:1 E2:1', 'F2:1 F2:1 F2:1 F2:1', 'G2:1 G2:1 G2:1 G2:1', 'G2:1 G2:1 G2:1 G2:1']
hdr = """# The battle with the Mouse King, Op. 71 No. 7 (Scène), Act 1: rehearsal letter A,
# "Les souris et les soldats à pain d'épice se rangent en bataille" (the mice and the gingerbread soldiers line up for battle)
# Source: full ballet score printed p. 172, second system (Pochissimo più mosso, quarter = 152). Not in the suite score.
# Every note is written at the pitch it SOUNDS. Read part by part at high zoom, Dec 24.
# Voices:
#   tune    = Oboe I (oboes sound as written): the drumming figure of repeated notes that climbs a step each bar, B - C - D
#   strings = Violins I and II's after-beat figure: on every beat a low pair then a high pair of chord notes
#   bsn     = Bassoon I (sounding as written): G3, then F3 A3, then G3 B3 D4
#   bass    = Bassoon II, the lowest part here (E3, F3, G3), on the beat and an octave lower in the game
#   Harmony: bar 1 E minor, bar 2 F7 (the oboe's E flat is its seventh), bars 3-4 G7.
key: E minor (moving to G7)
time: 4/4
tempo: Pochissimo più mosso, quarter = 152
bpm: 152
bars: p. 172 letter A, bars 1-4, played twice
voices: tune/square/.055 strings/sine/.03 bsn/triangle/.05 bass/pluck/.1
"""
foot = """# What changed (Dec 24): bar 1 was read as C C C then B, bar 2 had the wrong notes, bars 3-4 jumped to E and G, the harmony (C, C7, F)
# was guessed, and the bass came from the horns. Now the oboe tune, the violins' after-beats, the bassoons and the bass are all read
# from the page. The long note at the end of each bar is tied into the next bar in the score; the game strikes it again.
# unclear: the violins' rhythm (read as two 8ths per beat: the printed figure is a beamed pair) and their chord notes, which are
# partly inferred from the bassoons; a flat in the violins in bar 3 could make that chord G minor rather than G7.
"""
with open('/mnt/project-files/nutcracker/scores/transcribed/battlescene.txt', 'w') as f:
    f.write(hdr)
    for rep in range(2):
        for i in range(4): f.write(f"{rep*4+i+1} | {tune[i]} | {strings[i]} | {bsn[i]} | {bass[i]}\n")
    f.write(foot)
