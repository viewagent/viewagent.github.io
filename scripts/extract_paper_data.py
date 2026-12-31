"""Builds src/data/paper.json from the camera-ready tables and figure source data, so no number is typed by hand.
usage: python scripts/extract_paper_data.py <viewagent_arxiv>/iclr2027_camera_ready"""
import json, re, sys
from pathlib import Path
R = Path(sys.argv[1])
def rows(p):
    out = []
    for l in (R / p).read_text().splitlines():
        if l.lstrip().startswith('%') or '&' not in l or '\\\\' not in l: continue
        l = re.sub(r'\$\^\\?[^$]*\$', '', l.split('\\\\')[0])
        l = re.sub(r'\\textbf\{([^}]*)\}', r'\1', l).replace('\\viewsuite{}', 'ViewSuite').replace('$+$', '+').replace('\\quad', '')
        out.append([c.strip() for c in l.split('&')])
    return out
num = lambda x: None if x in ('--', '-') else float(x)
isnum = lambda x: bool(re.fullmatch(r'-?[\d.]+|--?', x))
main = [dict(name=r[0], p2v=[*map(num, r[1:4])], v2p=[*map(num, r[4:7])], ivp=[*map(num, r[7:10])], overall=num(r[10]))
        for r in rows('sections/3_evaluation/tables/main_results.tex') if len(r) == 11 and isnum(r[10])]
train = [dict(name=r[0], v=[*map(num, r[1:4])]) for r in rows('sections/5_analysis/tables/training_results.tex') if isnum(r[-1])]
gen = [dict(env=r[0], backbone=r[1], schedule=r[2], base=num(r[3]), trained=num(r[4]), zero=num(r[5]))
       for r in rows('sections/5_analysis/tables/generalization_summary.tex') if isnum(r[-1])]
def env(p): return {r[0]: dict(p2v=num(r[3]), v2p=num(r[6]), ivp=num(r[9]), overall=num(r[10])) for r in rows(p) if len(r) == 11 and isnum(r[9])}
hgs, thor = env('appendix_sections/g_ai2thor/tables/habitat_gs_results.tex'), env('appendix_sections/g_ai2thor/tables/ai2thor_results.tex')
down = [dict(name=r[0], v=[*map(num, r[1:7])]) for r in rows('sections/5_analysis/tables/downstream_transfer.tex') if isnum(r[-1])]
cov = json.loads((R / 'source_data/coverage_analysis/coverage_ivp_test.json').read_text())['models']
dual = json.loads((R / 'source_data/dual_axis/dual_axis_test.json').read_text())
keep = ['ours', 'gemini31pro', 'gpt51', 'qwen25vl7b']
out = dict(main=main, train=train, gen=gen, hgs=hgs, thor=thor, down=down,
    overlap={k: [round(p['mean'], 4) for p in cov[k]['target_intersection']['survivors']] for k in keep},
    position={k: [round(100 * x, 1) for x in dual['models'][k]['position']['ivp']['rate']] for k in keep})
Path(__file__).parent.parent.joinpath('src/data/paper.json').write_text(json.dumps(out, indent=1))
print(len(main), 'models;', [t['name'] for t in train]); print(gen); print(hgs.keys(), thor.keys()); print(down, out['position'])
