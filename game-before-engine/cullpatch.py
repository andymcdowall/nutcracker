"""Fix the 'objects vanish' artifacts: three.js r128 culls an InstancedMesh (and moving points or lines)
by the bounding sphere of its first copy, so whole walls, trees or tree lights pop out of view as you turn.
Also moves the camera near plane from 0.05 to 0.1 for steadier depth. Safe to run again.
Usage: python3 cullpatch.py file ..."""
import pathlib, re, sys
src = pathlib.Path(__file__).resolve().parent.parent
FIX = ("/* CULL-FIX */ let cullT = -1e9; function fixCull(now) { if (now - cullT < 500) return; cullT = now; "
       "scene.traverse(o => { if ((o.isInstancedMesh || o.isPoints || o.isLine) && o.frustumCulled) o.frustumCulled = false; "
       # flat decals lying on a floor (rugs, napkins, ice, shadow blobs) win the depth test against the floor under them
       "if (o.isMesh && !o.userData.pofs && o.geometry && /Plane|Circle|Ring/.test(o.geometry.type) && Math.abs(Math.abs(o.rotation.x) - Math.PI / 2) < .01 && o.position.y > .001 && o.position.y < .2) { o.userData.pofs = 1; for (const m of [].concat(o.material)) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -4; } } }); }\n")
for f in sys.argv[1:]:
    p = src / f; s = p.read_text(encoding='utf-8')
    if '/* CULL-FIX */' not in s:
        i = s.index('function frame(')
        s = s[:i] + FIX + s[i:]
        s = s.replace('function frame(now) {\n', 'function frame(now) {\n  fixCull(now);\n', 1)
        assert 'fixCull(now);' in s, f
    if 'logarithmicDepthBuffer' not in s:
        s = s.replace('new THREE.WebGLRenderer({ ', 'new THREE.WebGLRenderer({ logarithmicDepthBuffer: true, ', 1)
        assert 'logarithmicDepthBuffer' in s, f
    s, n = re.subn(r'new THREE\.PerspectiveCamera\(74, innerWidth / innerHeight, 0\.05, ', 'new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.1, ', s)
    p.write_text(s, encoding='utf-8'); print('cull fix ->', f, 'near plane changes', n)
