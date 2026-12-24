"""Build the game's music from the plain-text transcriptions in scores/transcribed/*.txt.

File format (one file per piece):
  header lines   key: value        (key, time, tempo, bpm, bars are required; # lines are comments)
  voices line    voices: name/sound/volume[/octave] ...   e.g.  voices: tune/triangle/.09 inner/sine/.035 bass/triangle/.11/-1
                 sound is triangle, sine, square (played soft) or bell (celesta); octave shifts that voice when played.
  bar lines      bar | voice 1 | voice 2 | ... | voice N      (one column per voice, in the order of the voices line)
  Notes are NAME:BEATS with beats in quarter notes, R = rest, + joins notes sounding together and > marks an accent: "E4+G4>:1 R:.5 F#5:.5".
  Sounds: triangle, sine, square (soft), bell (celesta), pluck (pizzicato), harp, brass (horns and trumpets: brighter, with the
  printed swell or fade on long notes).
  Every note is written at the pitch it SOUNDS (transposing instruments already converted).
The script checks that every voice fills every bar, lists sharp clashes (minor 2nds / major 7ths / tritones against the bass on
beat starts) as a reading aid, writes the data block between the SCORE-DATA markers in game/music.js and rewrites INDEX.md.
Each piece may also have a looping version, NAME.loop.txt, in the same format: arranged so its end leads back to its start, with
a "# Loop:" comment saying what was changed from the score. It is built as NAME_loop; the game plays the loop version when
there is one (music.js preferLoop), and the faithful version stays available under its own name.
Usage: python3 build_music.py [--check] [--clashes]"""
import json, pathlib, re, sys
here = pathlib.Path(__file__).resolve().parent
tdir = pathlib.Path(__import__('os').environ.get('TX_DIR', str(here / 'transcribed')))
music = pathlib.Path(__import__('os').environ.get('MUSIC_JS', str(here.parent / 'game' / 'music.js')))
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
ORDER = ['overture', 'march', 'sugarplum', 'trepak', 'arabian', 'chinese', 'flowers',
         'snowflakes', 'broken', 'battlescene', 'pine', 'pasdedeux', 'reedflutes']

ALL = [x for n in ORDER for x in ([n, n + '_loop'] if (tdir / (n + '.loop.txt')).exists() else [n])]

def midi(n):
    m = re.fullmatch(r'([A-G])(##|bb|#|b)?(-?\d)', n)
    if not m: raise ValueError('bad note ' + n)
    return NOTE[m.group(1)] + {'#': 1, '##': 2, 'b': -1, 'bb': -2, None: 0}[m.group(2)] + (int(m.group(3)) + 1) * 12

QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], '9': [0, 4, 7, 10, 14], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11],
        'dim': [0, 3, 6], 'dim7': [0, 3, 6, 9], 'm7b5': [0, 3, 6, 10], '5': [0, 7]}
def chord_notes(c):  # old format chord name -> notes between G3 and F5
    m = re.fullmatch(r'([A-G])(#|b)?(maj7|m7b5|dim7|dim|m7|m|7|9|5)?', c)
    r = NOTE[m.group(1)] + {'#': 1, 'b': -1, None: 0}[m.group(2)]
    lo = 55 + (r - 55) % 12
    if lo > 62: lo -= 12
    return [lo + i for i in QUAL[m.group(3) or '']]
def events(s, chords=False):
    out = []
    for t in s.split():
        name, d = t.rsplit(':', 1)
        if name == 'R': out.append([[], float(d)])
        elif chords: out.append([chord_notes(name), float(d)])
        else:
            acc = name.endswith('>')  # > after a note (or chord) marks an accent, as printed
            out.append([[midi(x) for x in name.rstrip('>').split('+')], float(d)] + ([1] if acc else []))
    return out

def parse(path):
    hdr, bars, notes = {}, [], []
    for line in path.read_text(encoding='utf-8').splitlines():
        s = line.strip()
        if not s: continue
        if s.startswith('#'):
            notes.append(s.lstrip('# ').strip()); continue
        if '|' in s:
            parts = [p.strip() for p in s.split('|')]
            bars.append((parts[0], parts[1:]))
        elif ':' in s:
            k, v = s.split(':', 1); hdr[k.strip()] = v.strip()
    voices = []
    if 'voices' not in hdr:  # older one-tune format: bar | melody | bass | harmony  -> three voices (harmony as soft held chords)
        voices = [{'name': 'tune', 'type': hdr.get('lead', 'triangle'), 'v': float(hdr.get('lv', .1)), 'oct': int(hdr.get('melOct', 0))},
                  {'name': 'bass', 'type': 'triangle', 'v': .12, 'oct': int(hdr.get('bassOct', 0))},
                  {'name': 'chords', 'type': 'sine', 'v': .03, 'oct': 0}]
        return hdr, voices, [(no, [events(c[0]), events(c[1]), events(c[2], True)]) for no, c in bars], notes
    for v in hdr['voices'].split():
        f = v.split('/')
        voices.append({'name': f[0], 'type': f[1], 'v': float(f[2]), 'oct': int(f[3]) if len(f) > 3 else 0})
    return hdr, voices, [(no, [events(c) for c in cols]) for no, cols in bars], notes

def barlen(time):
    n, d = time.split('/'); return int(n) * 4 / int(d)

def clashes(name, voices, bars, L):
    out = []
    for no, cols in bars:
        # sounding notes at each 8th-note position
        for q in range(int(L * 2)):
            t = q / 2; sounding = []
            for vi, ev in enumerate(cols):
                pos = 0
                for e in ev:
                    ns, d = e[0], e[1]
                    if pos <= t + 1e-6 < pos + d - 1e-6:
                        if abs(pos - t) < 1e-6 or True: sounding += [(n + 12 * voices[vi]['oct'], vi) for n in ns]
                        break
                    pos += d
            ms = sorted(set(n for n, _ in sounding))
            for i in range(len(ms)):
                for j in range(i + 1, len(ms)):
                    iv = (ms[j] - ms[i]) % 12
                    if iv in (1, 11) and q % 2 == 0:
                        out.append(f'{name} bar {no} beat {t + 1:g}: {ms[i]}-{ms[j]} ({"m2" if iv == 1 else "M7"})')
    return out

def build():
    pieces, problems, index, cl = {}, [], [], []
    for name in ALL:
        p = tdir / (name[:-5] + '.loop.txt' if name.endswith('_loop') else name + '.txt')
        hdr, voices, bars, notes = parse(p)
        L = barlen(hdr['time'])
        for no, cols in bars:
            if len(cols) != len(voices): problems.append(f'{name} bar {no}: {len(cols)} columns, {len(voices)} voices'); continue
            for vi, ev in enumerate(cols):
                tot = sum(e[1] for e in ev)
                if abs(tot - L) > .02: problems.append(f'{name} bar {no}: voice {voices[vi]["name"]} has {tot:g} beats, bar needs {L:g}')
        cl += clashes(name, voices, bars, L)
        vs = []
        for vi, v in enumerate(voices):
            ev = [[[n + 12 * v['oct'] for n in e[0]], round(e[1], 4)] + e[2:] for _, cols in bars for e in cols[vi]]
            vs.append({'name': v['name'], 'type': v['type'], 'v': v['v'], 'n': ev})
        pieces[name] = {'bpm': float(hdr['bpm']), 'bar': L, 'voices': vs}
        index.append((name, notes[0] if notes else name, hdr, len(bars), [n for n in notes if n.lower().startswith(('unclear', 'what was wrong', 'changed', 'corrected', 'not certain', 'loop'))], voices))
    return pieces, problems, index, cl

def src_line(p):
    for line in p.read_text(encoding='utf-8').splitlines():
        if line.startswith('# Source:'): return line[len('# Source:'):].strip()
    return ''

if __name__ == '__main__':
    pieces, problems, index, cl = build()
    for pr in problems: print('PROBLEM', pr)
    if problems: sys.exit(1)
    if '--clashes' in sys.argv:
        for c in cl: print('clash', c)
    print('all voices fill every bar:', ', '.join(f'{n} ({len(pieces[n]["voices"])} voices)' for n in ALL))
    if '--check' in sys.argv: sys.exit(0)
    # compact form for phones: each voice's notes as one string, "60+64:.5>" = MIDI notes 60 and 64 for half a beat, accented,
    # "R:1" = a rest; music.js unpacks it once at load. A loop version identical to its faithful version is shared, not copied.
    def pack(ev):
        return ' '.join(('+'.join(map(str, e[0])) or 'R') + ':' + (f'{e[1]:g}'.lstrip('0') if e[1] < 1 else f'{e[1]:g}') + ('>' if len(e) > 2 and e[2] else '') for e in ev)
    alias, out = {}, {}
    for n, P in pieces.items():
        if n.endswith('_loop') and json.dumps(P) == json.dumps(pieces[n[:-5]]): alias[n] = n[:-5]; continue
        out[n] = {'bpm': P['bpm'], 'bar': P['bar'], 'voices': [{**{k: v for k, v in vc.items() if k != 'n'}, 'n': pack(vc['n'])} for vc in P['voices']]}
    data = ('const SCORES = ' + json.dumps(out, separators=(',', ':')) + ';\n  const SCORE_ALIAS = ' + json.dumps(alias, separators=(',', ':')) + ';')
    s = music.read_text(encoding='utf-8')
    B, E = '/* SCORE-DATA-BEGIN */', '/* SCORE-DATA-END */'
    a, b = s.index(B) + len(B), s.index(E)
    music.write_text(s[:a] + '\n  ' + data + '\n  ' + s[b:], encoding='utf-8')
    md = ['# Nutcracker music: transcriptions from the score', '',
          "Each piece is written out once from the scores Andy sent, as plain text: one line per bar, one column per voice "
          "(the tune, the inner parts and the bass), every note at the pitch it sounds.",
          'Run `python3 scores/build_music.py` after editing a file; it checks the bars and rewrites the data block in game/music.js.', '',
          'Scores: (1) Tchaikovsky, Casse-Noisette Suite Op. 71a, full orchestral score (scan, 120 pp.); (2) Tchaikovsky, The Nutcracker Op. 71, '
          'complete ballet, full score (Broude Bros. reprint, scan, 512 pp.). Both are public-domain editions. Mutopia has no Nutcracker scores, '
          'and IMSLP could not be reached from here.', '',
          'Each piece has a faithful version (NAME.txt, played as written) and, where it needed one, a looping version '
          '(NAME.loop.txt, built as NAME_loop) whose end leads back to its start; the game plays the looping version. '
          'Each loop file says what it changed from the score.', '',
          '| Game key | Piece | Key, time, tempo | Bars | Voices | Score pages |', '|---|---|---|---|---|---|']
    for name, title, hdr, n, notes, voices in index:
        md.append(f'| {name} | {title} | {hdr.get("key")}, {hdr.get("time")}, {hdr.get("tempo")} | {hdr.get("bars")} ({n} bars) | '
                  f'{", ".join(v["name"] for v in voices)} | {src_line(tdir / (name[:-5] + ".loop.txt" if name.endswith("_loop") else name + ".txt"))} |')
    md += ['', '## Notes on each piece: what changed and which bars could not be read clearly', '']
    for name, title, hdr, n, notes, voices in index:
        if notes: md.append(f'- **{name}:** ' + ' '.join(notes))
    (tdir / 'INDEX.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print('wrote', music, 'and', tdir / 'INDEX.md')
