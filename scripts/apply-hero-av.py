from pathlib import Path
p=Path("index.html")
h=p.read_text(encoding="utf-8")
edits=[
    ("#sx24 .v20-hero-feedback .v20-power-art g{animation:none}", "#sx24 .v20-hero-feedback:not([data-v21]) .v20-power-art g{animation:none!important}"),
    ("#sx24.sx-move-off .v350-boji-lab.is-firing *,", "#sx24.sx-move-off .v350-boji-lab.is-firing,#sx24.sx-move-off .v350-boji-lab.is-firing *,"),
    ("#sx24 .v350-boji-lab.is-firing *,#sx24 #v80Beam.is-boji-hit *{animation:none!important}", "#sx24 .v350-boji-lab.is-firing,#sx24 .v350-boji-lab.is-firing *,#sx24 #v80Beam.is-boji-hit *{animation:none!important}"),
    ("sound();go('quests')", "go('quests');sound()"),
    ("sound();go('companions')", "go('companions');sound()"),
    ("sound();go('skills')", "go('skills');sound()"),
    ("sound();go('play')", "go('play');sound()"),
    ("sound();go('map')", "go('map');sound()"),
    ("sound();go('shop')", "go('shop');sound()"),
]
for a,b in edits:
    assert h.count(a)==1, a
    h=h.replace(a,b,1)
p.write_text(h,encoding="utf-8")
