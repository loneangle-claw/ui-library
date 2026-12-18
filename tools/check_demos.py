#!/usr/bin/env python3
"""把靈感庫每一筆有示範的條目開一次，抓出壞掉的。
用法：python3 tools/check_demos.py [輸出.json]   （在 repo 根目錄執行；需要 playwright 與 Chrome）
判定為異常：示範區顯示「只有文字規格」但條目有 preview、開啟時有 JavaScript 錯誤、示範區沒有大小、或畫面幾乎是單一顏色。
只讀不改：不會動任何檔案，只輸出一份 JSON（total / ok / fail[{code,name,why}]）。"""
import io, json, os, sys, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else None

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve():
    h = functools.partial(Quiet, directory=ROOT)
    s = socketserver.TCPServer(('127.0.0.1', 0), h); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, s.server_address[1]

def flat(png):
    try:
        from PIL import Image, ImageStat
        im = Image.open(io.BytesIO(png)).convert('L'); return ImageStat.Stat(im).stddev[0] < 1.5
    except Exception: return False

def main():
    entries = [e for e in json.load(open(os.path.join(ROOT, 'entries.default.json'), encoding='utf-8'))['entries'] if e.get('preview')]
    only = set(filter(None, os.environ.get('CHECK_IDS', '').split(',')))  # 測試用：只查指定 id
    if only: entries = [e for e in entries if e['id'] in only]
    srv, port = serve(); fails = []; errs = []
    with sync_playwright() as p:
        kw = dict(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
        if os.path.exists('/usr/bin/google-chrome'): kw['executable_path'] = '/usr/bin/google-chrome'
        b = p.chromium.launch(**kw); pg = b.new_page(viewport={'width': 1280, 'height': 900})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(2500)
        for e in entries:
            errs.clear(); why = None
            try:
                pg.evaluate("h => { location.hash = '#' + h }", e['id']); pg.wait_for_timeout(1100)
                info = pg.evaluate("""() => { const pv = document.querySelector('.detail .pv.big'); if (!pv) return null;
                    const c = pv.firstElementChild, r = c ? c.getBoundingClientRect() : {width: 0, height: 0};
                    return {noprev: !!pv.querySelector('.noprev'), w: r.width, h: r.height}; }""")
                if not info: why = '示範頁沒有打開'
                elif info['noprev']: why = '有 preview 但顯示成「只有文字規格」'
                elif info['w'] < 30 or info['h'] < 30: why = '示範區沒有大小'
                elif errs: why = 'JavaScript 錯誤：' + errs[0][:120]
                elif flat(pg.locator('.detail .pv.big > *').first.screenshot()): why = '畫面幾乎是單一顏色'
            except Exception as ex:
                why = '開啟失敗：' + str(ex).splitlines()[0][:120]
            if why: fails.append({'code': e['code'], 'name': e['name'], 'why': why})
        b.close()
    srv.shutdown()
    res = {'total': len(entries), 'ok': len(entries) - len(fails), 'fail': fails}
    s = json.dumps(res, ensure_ascii=False, indent=1)
    if OUT: open(OUT, 'w', encoding='utf-8').write(s + '\n')
    print(s)

if __name__ == '__main__': main()
