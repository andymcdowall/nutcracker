# harp.py img trebletop treblebot basstop bassbot x_beat1 [x_beat2 ...]: reads one arpeggio per beat with fixed offsets
import sys, subprocess
offs_b = [0, 35, 73]; offs_t = [128, 156, 182, 213]
img = sys.argv[1]; tt, tb, bt, bb = sys.argv[2:6]
for xs in sys.argv[6:]:
    x = int(xs)
    def rd(clef, a, b, xx):
        out = subprocess.run(['python3', '/tmp/tools/rd.py', img, clef, str(int(float(a)) - 40), str(int(float(b)) + 40), str(x - 30), str(x + 230)] + [str(x + o) for o in xx], capture_output=True, text=True).stdout
        return out
    print('beat at', x); print(rd('bass', bt, bb, offs_b)); print(rd('treble', tt, tb, offs_t))
