# Outlander PX 2012 tailgate latch cam ("klip bagasi") replacement.
# Outline traced from photo IMG_9631 (outline_mm.csv). Other sizes estimated from photos: re-measure with a caliper.
import os
import numpy as np
from manifold3d import CrossSection, Manifold, JoinType

HERE = os.path.dirname(os.path.abspath(__file__))
SCALE     = 1.0    # scale the traced outline if the caliper says the part is bigger/smaller (measured: 25.6 x 16.3 mm)
THICK     = 6.0    # plate thickness (user measured)
HOLE_D    = 3.0    # through hole
SQ        = 7.6    # square socket width incl. ~0.2 clearance (square side = bottom)
SQ_DEPTH  = 2.5
SQ_ROT    = 10     # square rotation (deg); key notch faces away from the tail
SQ_FILLET = 0.6    # rounded corners: the original cracked from the square corners
KEY_W     = 2.0    # keying notch on the square pocket
KEY_D     = 1.0
KEY_OFF   = -0.6   # offset along the edge from center
CB_D      = 6.9    # round counterbore on the top side
CB_DEPTH  = 1.0
CLAW_C    = (14.1, -3.9)  # "kuku": round knob at the tail tip
CLAW_R    = 3.3
CLAW_H    = 2.0    # knob stands 2 mm above the 6 mm plate, 8 mm total (user measured)
SEG = 96

outline = np.loadtxt(os.path.join(HERE, "outline_mm.csv"), delimiter=",") * SCALE
# CrossSection drops clockwise polygons, so try both windings
body = max(CrossSection([outline]), CrossSection([outline[::-1]]), key=lambda c: c.area())
part = body.extrude(THICK)

claw = CrossSection.circle(CLAW_R * SCALE, SEG).translate(tuple(np.array(CLAW_C) * SCALE)) ^ body
part += claw.extrude(CLAW_H).translate((0, 0, THICK))

part -= Manifold.cylinder(THICK + 2, HOLE_D / 2, HOLE_D / 2, SEG).translate((0, 0, -1))
sq = CrossSection.square((SQ - 2 * SQ_FILLET,) * 2, True).offset(SQ_FILLET, JoinType.Round)
sq += CrossSection.square((KEY_D + 0.5, KEY_W), True).translate((-SQ / 2 - KEY_D / 2 + 0.25, KEY_OFF))
part -= sq.rotate(SQ_ROT).extrude(SQ_DEPTH + 1).translate((0, 0, -1))
part -= Manifold.cylinder(CB_DEPTH + 1, CB_D / 2, CB_D / 2, SEG).translate((0, 0, THICK - CB_DEPTH))

assert part.status().name == "NoError" and part.genus() == 1, "expected one through-hole, watertight"
m = part.to_mesh()
v, f = np.asarray(m.vert_properties)[:, :3], np.asarray(m.tri_verts)
with open(os.path.join(HERE, "outlander_tailgate_cam.stl"), "w") as o:
    o.write("solid cam\n")
    for t in f:
        a, b, c = v[t]
        n = np.cross(b - a, c - a); n /= np.linalg.norm(n) or 1
        o.write(f"facet normal {n[0]} {n[1]} {n[2]}\nouter loop\n" + "".join(f"vertex {p[0]} {p[1]} {p[2]}\n" for p in (a, b, c)) + "endloop\nendfacet\n")
    o.write("endsolid cam\n")
lo, hi = part.bounding_box()[:3], part.bounding_box()[3:]
print("bbox mm:", [round(h - l, 2) for l, h in zip(lo, hi)], "volume mm3:", round(part.volume(), 1))
