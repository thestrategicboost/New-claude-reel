#!/usr/bin/env python3
"""« Les 10 formats viraux » — blurred-LIST version (her ask, 3 Dec, like her « 10 hooks » reel that did 5.2K):
hook title (brown block + white pill) while she says the intro, then a numbered list 1-10 in white pills under the
« Reels d'essai » band, all blurred, each format coming sharp on the word she says. CTA « abonne-toi » pill, one-word
captions on the hook and the CTA only, face-protected lilac + retouch 1.3.     PY build_list.py"""
import json
import re
import subprocess

DUR = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'assets/aroll.mp4'],
                           capture_output=True, text=True).stdout)
SEGS = json.load(open('work/segs.json'))
DARK = '#523301'
TOP = 345


def ct(t):
    out = 0.0
    for a, b in SEGS:
        if t >= b:
            out += b - a
        else:
            return out + max(0.0, t - a)
    return out


ITEMS = [(7.36, 'Facecam'), (8.40, 'POV'), (9.48, 'Storytelling'), (10.74, 'Fond vert'), (11.84, 'Écran scindé'),
         (13.20, 'Tier list'), (14.46, 'Tableau'), (15.60, 'La série'), (16.80, 'La FAQ'), (17.98, 'La réaction')]
T_LIST, T_CTA = ct(7.10), ct(18.92)
FIX = {'tchuss': 'tchus'}


def build():
    H, T = [], []
    H.append('<div id="hk" class="hk"><div class="blk">LES 10 FORMATS VIRAUX</div><br/><div class="pill">pour gagner des abonnés</div></div>')
    T += ["gsap.set('#hk',{autoAlpha:0});",
          "tl.fromTo('#hk',{autoAlpha:0,y:-20},{autoAlpha:1,y:0,duration:.25,ease:'back.out(1.8)',immediateRender:false},.03);",
          f"tl.to('#hk',{{autoAlpha:0,duration:.15}},{T_LIST - .15:.3f});"]
    H.append('<div id="lst" class="lst">')
    for k, (raw, name) in enumerate(ITEMS):
        H.append(f'<div class="lr"><span class="ln">{k + 1}</span><i class="ld"></i><span id="lp{k}" class="lp">{name}</span></div>')
    H.append('</div>')
    T += ["gsap.set('#lst',{autoAlpha:0});",
          f"tl.fromTo('#lst',{{autoAlpha:0}},{{autoAlpha:1,duration:.2,immediateRender:false}},{T_LIST - .1:.3f});",
          f"tl.to('#lst',{{autoAlpha:0,duration:.2}},{T_CTA - .2:.3f});"]
    for k, (raw, name) in enumerate(ITEMS):
        t = ct(raw)
        T += [f"gsap.set('#lp{k}',{{filter:'blur(9px)',opacity:.85}});",
              f"tl.to('#lp{k}',{{filter:'blur(0px)',opacity:1,duration:.18}},{t - .05:.3f});",
              f"tl.fromTo('#lp{k}',{{scale:1}},{{scale:1.12,duration:.12,yoyo:true,repeat:1,immediateRender:false}},{t - .05:.3f});"]
    H.append('<div id="cta" class="cta"><span class="pill">abonne-toi pour plus de conseils</span></div>')
    T += ["gsap.set('#cta',{autoAlpha:0});",
          f"tl.fromTo('#cta',{{autoAlpha:0,scale:.7}},{{autoAlpha:1,scale:1,duration:.28,ease:'back.out(2)',immediateRender:false}},{T_CTA:.3f});"]
    # one-word captions: hook and CTA only
    ws, out = json.load(open('work/raw_words.json')), []
    for w in ws:
        t = w['w'].strip()
        if (t.startswith('-') or t.startswith("'")) and out:
            out[-1]['t'] += t
            out[-1]['e'] = w['e']
            continue
        k = re.sub(r'[,.!?…]', '', t).strip().lower()
        if k and (w['s'] < 7.1 or w['s'] >= 18.9):
            out.append({'t': FIX.get(k, k), 's': ct(w['s']), 'e': ct(w['e'])})
    for n, w in enumerate(out):
        nxt = out[n + 1]['s'] if n + 1 < len(out) else DUR
        stop = min(nxt if nxt - w['e'] < .5 else w['e'] + .3, nxt, DUR, T_LIST if w['s'] < T_LIST else DUR)
        if stop <= w['s']:
            continue
        H.append(f'<div id="w{n}" class="cap">{w["t"]}</div>')
        T += [f"gsap.set('#w{n}',{{autoAlpha:0}});", f"tl.set('#w{n}',{{autoAlpha:1}},{w['s']:.3f});",
              f"tl.fromTo('#w{n}',{{scale:.8}},{{scale:1,duration:{min(.12, stop - w['s']):.3f},ease:'back.out(2.5)',immediateRender:false}},{w['s']:.3f});",
              f"tl.set('#w{n}',{{autoAlpha:0}},{stop:.3f});"]
    nl = '\n'
    return f'''<!doctype html>
<html lang="fr" data-resolution="portrait"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link rel="stylesheet" href="assets/fonts/fonts.css" /><script src="assets/vendor/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:1080px;height:1920px;overflow:hidden;background:#000}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}} .full{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}
.hk{{position:absolute;left:0;right:0;top:{TOP}px;z-index:20;text-align:center}}
.blk{{display:inline-block;background:{DARK};color:#fff;font:400 74px/1.15 Anton;letter-spacing:.04em;padding:8px 30px 2px}}
.pill{{display:inline-block;background:#fff;border-radius:40px;color:{DARK};font:italic 800 42px/1.3 Poppins;letter-spacing:-.03em;padding:6px 32px 10px;
  box-shadow:0 4px 16px rgba(0,0,0,.22)}}
.hk .pill{{margin-top:-6px}}
.lst{{position:absolute;left:150px;width:780px;top:{TOP}px;z-index:20}}
.lr{{position:relative;height:44px;display:flex;align-items:center;margin-bottom:2px}}
.ln{{flex:none;width:44px;height:44px;border-radius:50%;background:{DARK};color:#fff;font:400 28px/44px Anton;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.25)}}
.ld{{position:absolute;left:62px;width:640px;top:26px;border-bottom:4px dotted rgba(255,255,255,.95);filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}}
.lp{{position:absolute;left:56px;top:0;white-space:nowrap;background:#fff;border-radius:22px;color:{DARK};font:italic 800 34px/44px Poppins;letter-spacing:-.03em;
  padding:0 18px;box-shadow:0 3px 10px rgba(0,0,0,.22);transform-origin:0 50%}}
.cta{{position:absolute;left:0;right:0;top:{TOP + 20}px;z-index:22;text-align:center}}
.cap{{position:absolute;left:40px;right:40px;top:1400px;z-index:25;text-align:center;font:700 66px/1 Poppins;color:#fff;
  text-shadow:0 3px 2px rgba(0,0,0,.35),0 6px 18px rgba(0,0,0,.55)}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR:.3f}" data-width="1080" data-height="1920">
  <audio id="voice" src="assets/voice.m4a" data-start="0" data-media-start="0" data-duration="{DUR:.3f}" data-track-index="2" data-volume="1"></audio>
  <video id="bgv" class="full" src="assets/aroll.mp4" muted playsinline data-start="0" data-media-start="0" data-duration="{DUR:.3f}" data-track-index="0"></video>
{nl.join(H)}
</div>
<script>const tl = gsap.timeline({{ paused: true }});
{nl.join(T)}
tl.set({{}}, {{}}, {DUR:.3f});
window.__timelines["main"] = tl;</script></body></html>
'''


if __name__ == '__main__':
    open('index.html', 'w', encoding='utf-8').write(build())
    print(f'wrote index.html {DUR:.2f}s list@{T_LIST:.2f} cta@{T_CTA:.2f}')
