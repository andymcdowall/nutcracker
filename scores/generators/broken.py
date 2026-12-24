tune = ['Ab5:1 Bb5:1', 'Ab5:1 Bb5:1', 'Ab5:.5 Db6:.25 Bb5:.25 Ab5:.5 Bb5:.25 G5:.25', 'Ab5:1 Ab5:.75 G5:.0833 Ab5:.0833 Bb5:.0834',
        'Ab5:1 Bb5:1', 'Ab5:1 Bb5:1', 'Ab5:.5 Db6:.25 Bb5:.25 Ab5:.5 Bb5:.25 G5:.25', 'Ab5:1 Ab5:.2 Bb5:.2 Ab5:.2 G5:.2 Ab5:.2']
rock = 'R:.25 Ab4:.25 G4:.25 Ab4:.25 R:.25 Ab4:.25 G4:.25 Ab4:.25'
clar = 'F5+Db5:1 Gb5+C5:1'
bsn = 'F4+Db4:1 Eb4+Ab3:1'
hdr = """# The broken nutcracker: Clara's lullaby ("La berceuse"), Op. 71 No. 5 (Scène et danse du Gross-Vater), Act 1
# Source: full ballet score printed p. 128: "La berceuse. Elle est par deux fois interrompue par Fritz et ses amis avec leur
# vacarme de tambours, trompettes etc." (L'istesso tempo, quarter = 72). This is where Clara rocks the broken nutcracker. Not in the suite.
# Every note is written at the pitch it SOUNDS. Read part by part at high zoom, Dec 24. The score has no key signature here.
# Voices:
#   tune = Flute I, "dolce cantabile"
#   rock = Flute II's rocking 16ths (16th rest, then A flat, G, A flat on every beat)
#   clar = Clarinets I and II in A, converted to concert pitch (written A flat / B double-flat and F flat / E flat, sounding a minor
#          third lower: F5 / G flat 5 and D flat 5 / C5)
#   bsn  = Bassoons I and II (tenor clef, sounding as written): F4 + D flat 4, then E flat 4 + A flat 3. They are the lowest part here,
#          so they are also the bass.
#   Beat 1 is D flat major and beat 2 is an A flat dominant ninth, the rocking under the whole lullaby.
# Bars 1-4 = system 1 bars 2-5 (after the pickup bar); bars 5-8 = system 1 bar 6 and system 2 bars 1-3, the same phrase with a new ending.
key: Db major
time: 2/4
tempo: L'istesso tempo, quarter = 72
bpm: 72
bars: p. 128, 8 bars after the pickup
voices: tune/sine/.1 rock/sine/.035 clar/sine/.035 bsn/triangle/.06
"""
foot = """# What changed (Dec 24): the second note of each bar is B flat 5, not G flat 5, and the harmony is D flat / A flat 9, read from the
# clarinets (converted from A clarinet pitch) and the bassoons. The old version guessed D flat 7 / G flat. Flute II's rocking figure,
# the clarinets and the bassoons are now played as written.
# unclear: bar 4's three quick notes (read as a triplet G5 A flat 5 B flat 5) and bar 8's last beat (five notes read as a turn);
# the G in bars 3 and 7 and in Flute II has no flat in the score, so it is played as G natural.
"""
with open('/mnt/project-files/nutcracker/scores/transcribed/broken.txt', 'w') as f:
    f.write(hdr)
    for i in range(8): f.write(f"{i+1} | {tune[i]} | {rock} | {clar} | {bsn}\n")
    f.write(foot)
