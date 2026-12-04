"""THE MOCKUP's recorder (R2 over R3) as static pages for WebKit, one per state, for the look's measure
(tests/measure/native-recording-screen_look.md).

Today's app has no recording screen, so the beta's is read beside the board's own markup
(https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH, AllTogether, the recorder): its styles and its template are typed
here from the board, part for part, with each state's words filled in by hand as the beta draws them, and drawn in
the app's own face (Helvetica Neue, for which WebKit draws the board's 600 and 800 with its Bold). The foot's buttons
stand in the page's flow under the cards, since Safari's own bars would cover a foot fixed to the screen.

usage: python3 native-recording-screen_reference.py <out dir>     (writes ref-<state>.html there; serve the folder)
"""
import os
import sys

ACCENT = '#E2622B'
CSS = """
body{margin:0;background:#0B0B0B;color:#FFFFFF;font-family:'Helvetica Neue',sans-serif;--accent:%s}
button{font-family:inherit}
.cardx{background:#161616;border-radius:24px}
.pill{height:40px;padding:0 16px;border-radius:20px;border:1.5px solid #3A3A3A;background:none;color:#FFFFFF;font-size:15px;font-weight:600}
.prim{height:56px;border:0;border-radius:28px;background:var(--accent);color:#FFFFFF;font-size:19px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:10px}
.ghostb{height:48px;border:1.5px solid #3A3A3A;border-radius:24px;background:none;color:#FFFFFF;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px}
.quietb{height:48px;border:0;background:none;color:#8E8E8E;font-size:16px;font-weight:600}
.lbl{font-size:13px;font-weight:500;color:#8E8E8E}
.num{margin-top:4px;font-size:30px;font-weight:800;letter-spacing:-0.03em;line-height:1;font-variant-numeric:tabular-nums}
.cols{display:grid;grid-template-columns:1.1fr 1fr 1fr;align-items:center}
.range{width:100%%;accent-color:var(--accent)}
.pulse{display:inline-block;width:9px;height:9px;border-radius:50%%;background:var(--accent)}
""" % ACCENT

PLAY = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z"></path></svg>'
BARS = '<svg width="14" height="16" viewBox="0 0 14 16"><rect x="0" y="0" width="5" height="16" rx="1" fill="currentColor"></rect><rect x="9" y="0" width="5" height="16" rx="1" fill="currentColor"></rect></svg>'
SQUARE = '<svg width="14" height="14" viewBox="0 0 14 14"><rect x="0" y="0" width="14" height="14" rx="3" fill="currentColor"></rect></svg>'
PIN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"></path><circle cx="12" cy="10" r="2"></circle></svg>'

PILLS = {
    'waiting': ('Waiting', '#262626', '#8E8E8E'), 'ready': ('Ready', 'rgba(124,197,106,0.15)', '#7CC56A'),
    'recording': ('● Recording', 'color-mix(in srgb, var(--accent) 18%, transparent)', ACCENT), 'paused': ('Paused', '#262626', '#FFFFFF'),
    'finished': ('Finished', 'rgba(124,197,106,0.15)', '#7CC56A'),
}


def guard(g):
    cap = ''
    if g.get('cap'):
        cap = '<span style="position: absolute; left: %s; top: -18px; transform: translateX(-50%%); font-size: 11px; font-weight: 700; color: %s">%s</span>' % (g['capAt'], ACCENT, g['cap'])
    mark = ''
    if g.get('mark'):
        mark = '<span style="position: absolute; left: %s; top: -5px; width: 22px; height: 22px; box-sizing: border-box; transform: translateX(-50%%); border-radius: 50%%; background: #FFFFFF; border: 4px solid #161616"></span>' % g['mark']
    return """
          <div class="cardx" style="padding: 16px 20px 16px">
            <div style="display: flex; justify-content: space-between; align-items: baseline">
              <span class="lbl">%s</span>
              <span style="font-size: 22px; font-weight: 800; letter-spacing: -0.03em; font-variant-numeric: tabular-nums">%s</span>
            </div>
            <div style="position: relative; margin-top: 24px">
              <div style="display: flex; height: 12px; border-radius: 999px; overflow: hidden">
                <span style="width: %s; background: color-mix(in srgb, var(--accent) 30%%, transparent)"></span>
                <span style="flex: 1; background: rgba(124,197,106,0.18)"></span>
              </div>
              %s
              <span style="position: absolute; left: 50%%; top: -18px; transform: translateX(-50%%); font-size: 11px; font-weight: 700; color: #7CC56A">%s</span>
              <span style="position: absolute; left: 50%%; top: -3px; width: 2px; height: 18px; transform: translateX(-50%%); background: #7CC56A"></span>
              %s
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px; font-weight: 700"><span style="color: %s">%s</span><span style="color: #7CC56A">Easy</span></div>
            <p style="margin: 8px 0 0; font-size: 15px; line-height: 1.4; color: #8E8E8E">%s</p>
          </div>""" % (g['label'], g['pace'], g.get('capAt', '0%'), cap, g['tgt'], mark, ACCENT, 'Too fast' if g.get('cap') else 'Faster', g['line'])


def rows(st):
    out = ''
    for i, r in enumerate(st.get('rows', [])):
        live = r.get('live')
        sep = 'none' if (live or i == 0) else '1px solid #262626'
        dot = '<span class="pulse" style="margin-right: 8px"></span>' if live else ''
        bar = '<div style="height: 4px; margin: -6px 0 10px; border-radius: 999px; background: #262626; overflow: hidden"><div style="width: %s; height: 100%%; background: var(--accent)"></div></div>' % r.get('prog', '0%') if live else ''
        out += """
            <div style="margin: 0 -10px; padding: 0 10px; border-radius: 14px; background: %s; border-top: %s">
              <div class="cols" style="min-height: 48px; font-size: 16px; font-weight: 700; font-variant-numeric: tabular-nums">
                <span>%s%s</span><span>%s</span><span style="text-align: right; font-size: 14px; color: %s">%s</span>
              </div>%s
            </div>""" % ('#262626' if live else 'transparent', sep, dot, r['m'], r['t'], r.get('vc', '#7CC56A'), r.get('v', ''), bar)
    if not st.get('rows'):
        out += '<div style="padding: 10px 0 14px; font-size: 15px; color: #8E8E8E">Splits land here, one row a mile.</div>'
    return out


def foot(st):
    k = st['state']
    if k == 'waiting':
        return '<div style="display: flex; padding: 10px 20px 32px"><button type="button" style="flex: 1; height: 56px; border: 0; border-radius: 28px; background: #262626; color: #8E8E8E; font-size: 19px; font-weight: 700">Start</button></div>'
    if k == 'ready':
        return '<div style="display: flex; padding: 10px 20px 32px"><button type="button" class="prim" style="flex: 1">%sStart</button></div>' % PLAY
    if k == 'recording':
        return '<div style="display: flex; gap: 10px; padding: 10px 20px 32px"><button type="button" class="ghostb" style="flex: 2; height: 56px; border-radius: 28px; font-size: 18px">%sPause</button><button type="button" class="prim" style="flex: 3">%sFinish</button></div>' % (BARS, SQUARE)
    if k == 'paused':
        return '<div style="display: flex; gap: 10px; padding: 10px 20px 32px"><button type="button" class="ghostb" style="flex: 2; height: 56px; border-radius: 28px; font-size: 18px">Finish</button><button type="button" class="prim" style="flex: 3">%sResume</button></div>' % PLAY
    return '<div style="display: flex; gap: 8px; padding: 10px 20px 32px"><button type="button" class="quietb" style="height: 56px; padding: 0 8px; color: #E5675A">Delete</button><button type="button" class="ghostb" style="flex: 2; height: 56px; border-radius: 28px">Share</button><button type="button" class="prim" style="flex: 3; font-size: 17px">%s</button></div>' % st['save']


def page(st):
    text, bg, fg = PILLS[st['state']]
    back = '<button type="button" class="pill">%s</button>' % st['back'] if st.get('back') else ''
    middle = guard(st['guard']) if st.get('guard') else ''
    if st.get('totals'):
        middle = """
          <div class="cardx" style="padding: 16px 20px">
            <div style="font-size: 16px; font-weight: 700">Totals only</div>
            <p style="margin: 6px 0 0; font-size: 15px; line-height: 1.4; color: #8E8E8E">A speed session records the whole run. Effort by effort comes later.</p>
          </div>"""
    effort = ''
    if st['state'] == 'finished':
        effort = """
          <div class="cardx" style="padding: 16px 20px 18px">
            <div style="display: flex; justify-content: space-between; align-items: baseline">
              <span style="font-size: 17px; font-weight: 700">Effort</span>
              <span style="font-size: 22px; font-weight: 800; color: #8E8E8E">Not set</span>
            </div>
            <input class="range" type="range" min="1" max="10" step="1" value="5">
            <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: #8E8E8E"><span>1 easy</span><span>10 all out</span></div>
          </div>"""
    dash = '%.1f 552.9' % (min(1.0, st.get('ring', 0)) * 552.9)
    return """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>%s</title><style>%s</style></head><body>
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 22px 20px 0; min-height: 44px">
      %s
      <span style="margin-left: auto; padding: 8px 14px; border-radius: 999px; background: %s; color: %s; font-size: 14px; font-weight: 700">%s</span>
    </div>
    <div style="padding: 0 16px 8px">
      <div style="display: flex; justify-content: space-between; align-items: flex-end; padding: 14px 4px 0">
        <div>
          <div style="font-size: 15px; font-weight: 600; color: #8E8E8E">%s</div>
          <div style="margin-top: 2px; font-size: 30px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05">%s</div>
        </div>
        <span style="display: flex; align-items: center; gap: 5px; font-size: 14px; font-weight: 600; color: #8E8E8E">%s%s</span>
      </div>
      <div style="position: relative; width: 200px; height: 200px; margin: 14px auto 0">
        <svg width="200" height="200" viewBox="0 0 200 200" style="transform: rotate(-90deg)">
          <circle cx="100" cy="100" r="88" fill="none" stroke-width="12" style="stroke: #262626"></circle>
          <circle cx="100" cy="100" r="88" fill="none" stroke-width="12" stroke-linecap="round" style="stroke: var(--accent); stroke-dasharray: %s"></circle>
        </svg>
        <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: %s">
          <div style="font-size: 54px; font-weight: 800; letter-spacing: -0.05em; line-height: 0.95; font-variant-numeric: tabular-nums">%s</div>
          <div style="margin-top: 6px; font-size: 14px; font-weight: 600; color: #8E8E8E">%s</div>
        </div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 16px">
        <div class="cardx" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 16px 20px 18px">
          <div><div class="lbl">Miles</div><div class="num">%s</div></div>
          <div><div class="lbl">Avg pace</div><div class="num">%s</div></div>
        </div>%s
        <div class="cardx" style="padding: 14px 20px 8px">
          <div class="cols" style="padding-bottom: 8px; font-size: 12px; font-weight: 700; color: #8E8E8E"><span>Split</span><span>Time</span><span style="text-align: right">%s</span></div>%s
        </div>%s
      </div>
      <p style="margin: 12px 4px 0; font-size: 15px; line-height: 1.4; color: #8E8E8E">%s</p>
    </div>
    %s
    </body></html>""" % (st['name'], CSS, back, bg, fg, text, st['over'], st['title'], PIN, st['gps'], dash, '0.45' if st['state'] == 'paused' else '1', st['time'], st['of'],
                        st['miles'], st['avg'], middle, st.get('vs', ''), rows(st), effort, st.get('coach', ''), foot(st))


# The states, each with the words the beta drew for it on the simulator (the look's measure names the run).
G = {'tgt': '13:20', 'cap': '12:40', 'capAt': '25%'}
STATES = [
    {'name': 'ready', 'state': 'ready', 'back': '‹ Back', 'over': 'Today · Thursday', 'title': 'Recovery Run', 'gps': 'GPS ±5 m', 'time': '0:00', 'of': 'of 30:00', 'ring': 0, 'miles': '0.00', 'avg': '—',
     'guard': dict(G, label='This mile · Mile 1', pace='—', line='Your pace shows here once you start.'), 'vs': 'vs 13:20', 'coach': 'Start when you are ready.'},
    {'name': 'recording', 'state': 'recording', 'back': 'Minimize', 'over': 'Friday, Nov 27', 'title': 'Recovery Run', 'gps': 'GPS ±5 m', 'time': '1:23', 'of': 'of 3.1 mi', 'ring': 0.032, 'miles': '0.10', 'avg': '13:52',
     'guard': dict(G, label='This mile · Mile 1', pace='13:52', mark='70%', line='Easy, right where it should be. Keep talking.'), 'vs': 'vs 13:20',
     'rows': [{'m': 'Mile 1', 't': '0.10 mi', 'v': '13:52 pace', 'vc': ACCENT, 'live': True, 'prog': '10%'}], 'coach': ''},
    {'name': 'paused', 'state': 'paused', 'back': 'Minimize', 'over': 'Today · Thursday', 'title': 'Recovery Run', 'gps': 'GPS ±5 m', 'time': '16:40', 'of': 'of 30:00', 'ring': 0.555, 'miles': '1.25', 'avg': '13:20',
     'guard': dict(G, label='This mile · Mile 2', pace='13:20', mark='50%', line='Paused. The clock waits for you.'), 'vs': 'vs 13:20',
     'rows': [{'m': 'Mile 1', 't': '13:20', 'v': '±0:00'}, {'m': 'Mile 2', 't': '0.25 mi', 'v': 'Paused', 'vc': ACCENT, 'live': True, 'prog': '25%'}], 'coach': ''},
    {'name': 'finished', 'state': 'finished', 'back': '', 'over': 'Friday, Nov 27', 'title': 'Recovery Run', 'gps': 'GPS ±5 m', 'time': '3:12', 'of': 'of 3.1 mi', 'ring': 0.077, 'miles': '0.24', 'avg': '13:27',
     'guard': dict(G, label='Your average', pace='13:27', mark='54.4%', line='Every mile slower than 12:40. Easy, done right.'), 'vs': 'vs 13:20',
     'rows': [{'m': '0.24 mi', 't': '3:12', 'v': '13:27 pace', 'vc': '#8E8E8E'}], 'coach': 'Save it to Friday. The miles and the time fill in for you.', 'save': 'Save to Friday'},
    {'name': 'totals', 'state': 'ready', 'back': '‹ Back', 'over': 'Today · Thursday', 'title': 'Speed Run', 'gps': 'GPS ±5 m', 'time': '0:00', 'of': 'Totals only', 'ring': 0, 'miles': '0.00', 'avg': '—',
     'totals': True, 'vs': '', 'coach': 'Start when you are ready.'},
]

if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for st in STATES:
        with open(os.path.join(out, 'ref-' + st['name'] + '.html'), 'w', encoding='utf-8') as f:
            f.write(page(st))
        print('wrote ref-' + st['name'] + '.html')
