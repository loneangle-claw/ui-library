/* MO-19 3D 特效素材庫：16 個擬真特效，每個都有「沒有／有」對照，挑幾個複製成提示詞
   原片：be.ai.curator〈這片清晨的湖沒有去拍，也沒有用生影片的模型〉。16 個小場景全部用 three.js 現場算，沒有圖片素材。 */
const VQ_FX = [
  ['漣漪和尾流', 'Ripples & Wake', '東西劃過水面，留下一圈圈和一條尾巴', '物體劃過水面的地方要有往外擴散的波紋，後面拖一條慢慢散掉的痕跡。'],
  ['菲涅耳反射', 'Fresnel Reflection', '近看透明，遠看像鏡子', '視線往下看時，水面要透出水底的細節。視線越貼近水面，倒影就越清楚。'],
  ['體積光', 'Volumetric Lighting', '光穿過霧和樹葉，看得到一束一束', '光穿過縫隙時，讓空氣裡的薄霧或灰塵照出一道道光束，越遠越淡。'],
  ['次表面散射', 'Subsurface Scattering', '光鑽進蠟、皮膚、玉裡面再透出來', '蠟、皮膚、葉片這類半透明材質，光要能鑽進去再從裡面透出來，薄的地方透得最亮，邊緣帶暖色。'],
  ['全域光照', 'Global Illumination', '光會在牆和桌面之間彈來彈去', '光照到牆面、桌面後要再反彈照亮旁邊的東西，暗處不是死黑，靠近有色牆面的那一側要染上牆的顏色。'],
  ['景深', 'Depth of Field', '對焦的清楚，前後的糊成光點', '只有對焦的那一段距離是清楚的，前面和後面依距離越來越模糊，遠處的小亮點要糊成圓形光斑。'],
  ['低角度逆光', 'Low-Angle Backlight', '太陽壓低在主體後面，輪廓鑲一圈光', '太陽放在主體後方、接近地平線，主體變成剪影並鑲一圈亮邊，影子朝鏡頭拉長，畫面帶暖色光暈。'],
  ['色調映射', 'Tone Mapping', '太亮的地方不會整片死白', '很亮的區域（窗外、光源）要保留層次和顏色，不可以整片變成純白；暗處也要看得到細節。'],
  ['焦散', 'Caustics', '水底那些晃動的亮紋', '光穿過水面後，在水底和水裡的物體上投出一條條會晃動、交織成網的亮紋。'],
  ['飛濺粒子', 'Splash Particles', '東西掉進水裡，水花炸開', '物體撞到水面時噴出一批水珠，往上往外飛、受重力落下，同時水面擴散一圈波紋。'],
  ['大氣透視', 'Aerial Perspective', '山一層一層往遠處淡掉', '越遠的景物越淡、越偏向天空的顏色、對比越低，讓一層一層的山看得出前後距離。'],
  ['貼地薄霧', 'Ground Mist', '一層霧貼著地面慢慢流', '地面上方有一層薄薄、不均勻的霧慢慢飄動，只蓋住物體的下半截，靠近光源的霧會被照亮。'],
  ['PBR 材質', 'Physically Based Rendering', '金屬像金屬、橡膠像橡膠', '每種材質用粗糙度和金屬度描述：金屬要映出環境、橡膠是霧面柔和高光、木頭幾乎不反光，不要全部同一種塑膠感。'],
  ['置換貼圖', 'Displacement Map', '磚縫是真的凹下去', '磚牆、石頭這類表面的凹凸要真的改變形狀，側光照過去時縫隙有陰影、邊緣輪廓不是一條直線。'],
  ['布料模擬', 'Cloth Simulation', '布會垂、會被風吹起來', '布料被固定的地方不動，其餘部分受重力下垂、被風吹出一波波皺褶，皺褶會沿著布面傳下去。'],
  ['動態模糊', 'Motion Blur', '轉得快的東西拖出殘影', '移動或旋轉得快的物體，沿著運動方向拖出模糊的殘影，速度越快拖得越長；靜止的部分保持清楚。']
];
const VQ_PRESET = [['清晨湖面', '清晨的湖，空拍機貼著水面飛', [0, 1, 6, 10]], ['午後房間', '午後的房間，陽光從窗戶斜斜照進來', [2, 4, 7, 12]], ['雨夜街口', '下過雨的夜晚街口，路面還是濕的', [5, 11, 12, 15]]];
const vqPrompt = (scene, ids) => `用程式碼做一個擬真的場景，全部用程式畫出來，不要用圖片或影片素材：${scene || '（在這裡寫下你想要的畫面）'}。\n效果只加這幾個，其他不要加：\n${ids.length ? ids.map(i => `・${VQ_FX[i][0]}：${VQ_FX[i][3]}`).join('\n') : '・（還沒挑效果）'}\n做完自己截圖，一個一個對，看不出差別的就重做。`;
const VQ_HERO = [['先用色塊擺好', 'Blockout', '湖、樹、山、空拍機，先用純色塊把位置擺對'], ['PBR 材質', 'PBR Materials', '表面有了粗糙和光澤，東西開始像真的'], ['菲涅耳反射', 'Fresnel Reflection', '越遠的水，越像鏡子'], ['漣漪和尾流', 'Ripples & Wake', '飛過去，水面就留下痕跡'], ['大氣透視', 'Aerial Perspective', '山一層一層淡掉，湖一下子變得好大'], ['低角度逆光', 'Low-angle Backlight', '太陽低低照過來']];
function vqHTML(name){
  return `<div class="vqx" aria-label="${name}"><div class="vqhd"><b>特效素材庫</b><span>16 個特效</span><button type="button" data-a="pause">暫停動畫</button></div>
<h4 class="vqq">你腦中那個畫面，<br>叫得出名字嗎<i>？</i></h4>
<div class="vqst"><canvas></canvas><img class="vqwipe" alt=""><i class="vqline"></i><p class="vqload">載入 3D 場景…</p><span class="vqnum"></span><div class="vqseg"><i></i><button type="button" data-a="on" data-v="0">沒有</button><button type="button" data-a="on" data-v="1">有</button></div></div>
<div class="vqinfo"><h5></h5><em></em><p></p></div>
<div class="vqacts"><button type="button" data-a="add"></button><button type="button" data-a="copy1">⧉ 複製這一個</button></div>
<div class="vqhero"><p>同一個湖，特效一個一個疊上去</p><div>${VQ_HERO.map((h, i) => `<button type="button" data-a="hero" data-v="${i}"><i>${i || '·'}</i>${i ? h[0] : '色塊'}</button>`).join('')}</div></div>
<div class="vqgrid">${VQ_FX.map((f, i) => `<button type="button" data-a="pick" data-v="${i}"><span></span><b>${f[0]}</b></button>`).join('')}</div>
<div class="vqmake"><p class="vqstep"><i>1</i>寫下畫面</p><div class="vqpre">${VQ_PRESET.map((p, i) => `<button type="button" data-a="preset" data-v="${i}">${p[0]}</button>`).join('')}</div>
<input type="text" class="vqin" placeholder="例如：清晨的湖，空拍機貼著水面飛" value="清晨的湖，空拍機貼著水面飛">
<p class="vqstep"><i>2</i>挑效果<u class="vqcnt"></u></p><div class="vqsel"></div>
<p class="vqstep"><i>3</i>貼給 Claude Code</p><pre class="vqout"></pre>
<button type="button" class="vqcopy" data-a="copy">⧉ 複製完整提示詞</button></div><div class="vqtoast"></div></div>`;
}
/* 場景在 mo19s.js（vqScenes），共用工具在 mo19k.js（vqKit） */
function initVqs(){
  document.querySelectorAll('.vqx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], cv = q('canvas'), stg = q('.vqst'), wipe = q('.vqwipe'), line = q('.vqline');
    const S = {i: 0, h: 0, on: 1, sel: new Set([0, 1, 2]), pause: false, auto: true, idle: 0, cur: null};
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; })).observe(x);
    const ui = () => { const hm = S.h != null, f = hm ? VQ_HERO[S.h] : VQ_FX[S.i]; x.classList.toggle('vqhm', hm); q('.vqinfo h5').textContent = f[0]; q('.vqinfo em').textContent = f[1]; q('.vqinfo p').textContent = f[2]; q('.vqnum').textContent = hm ? (S.h ? `${S.h} / 5` : '起點') : `${S.i + 1} / 16`; q('.vqseg').dataset.on = S.on;
      const ad = q('[data-a="add"]'); ad.textContent = S.sel.has(S.i) ? '✓ 已加入' : '＋ 加進來'; ad.classList.toggle('vqact', S.sel.has(S.i)); qa('.vqgrid button').forEach((b, i) => { b.classList.toggle('vqcur', !hm && i === S.i); b.classList.toggle('vqin2', S.sel.has(i)); }); qa('.vqhero button').forEach((b, i) => { b.classList.toggle('vqcur', hm && i === S.h); b.classList.toggle('vqdone', hm && i < S.h); });
      q('.vqcnt').textContent = `已挑 ${S.sel.size} 個`; q('.vqsel').innerHTML = [...S.sel].sort((a, b) => a - b).map(i => `<button type="button" data-a="drop" data-v="${i}">${VQ_FX[i][0]} ×</button>`).join('') || '<small>在上面點「加進來」</small>'; q('.vqout').textContent = vqPrompt(q('.vqin').value.trim(), [...S.sel].sort((a, b) => a - b)); };
    const toast = m => { const t = q('.vqtoast'); t.textContent = m; t.classList.add('vqshow'); clearTimeout(S.tt); S.tt = setTimeout(() => t.classList.remove('vqshow'), 1600); };
    const copy = (txt, m) => { const done = () => toast(m); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => toast('複製失敗，請長按文字手動複製')); else { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('複製失敗，請長按文字手動複製'); } ta.remove(); } };
    let load = () => {}; const manual = () => { S.idle = Date.now(); S.auto = false; };
    x.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = +b.dataset.v; manual();
      if (a === 'on') { S.on = v; load(); } else if (a === 'pick') { S.h = null; S.i = v; S.on = 1; load(); if (!thumb) stg.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } else if (a === 'hero') { const w = S.h != null && v === S.h + 1; S.h = v; load(w); if (!thumb) stg.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
      else if (a === 'add') { S.sel.has(S.i) ? S.sel.delete(S.i) : S.sel.add(S.i); } else if (a === 'drop') S.sel.delete(v);
      else if (a === 'preset') { q('.vqin').value = VQ_PRESET[v][1]; S.sel = new Set(VQ_PRESET[v][2]); } else if (a === 'pause') { S.pause = !S.pause; b.textContent = S.pause ? '繼續動畫' : '暫停動畫'; }
      else if (a === 'copy1') copy(`・${VQ_FX[S.i][0]}：${VQ_FX[S.i][3]}`, '已複製這一個'); else if (a === 'copy') copy(q('.vqout').textContent, '已複製完整提示詞');
      ui(); });
    x.addEventListener('input', e => { if (e.target.classList.contains('vqin')) { manual(); ui(); } });
    ui();
    rgThree().then(T => { let R; try { R = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); } catch (e) { q('.vqload').textContent = '這個裝置無法顯示 3D 場景'; return; }
      const dpr = Math.min(window.devicePixelRatio || 1, thumb ? 1.5 : 2); R.setPixelRatio(dpr); R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.type = T.PCFSoftShadowMap;
      const K = vqKit(T, R); K.q = thumb ? .45 : .85; const SC = vqScenes(K), bs = new T.Vector2();
      let rt = null, post = null, pcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pscene = new T.Scene(), W = 0, H = 0;
      const mkPost = () => { rt = new T.WebGLRenderTarget(W * dpr, H * dpr, {depthTexture: new T.DepthTexture(W * dpr, H * dpr)}); post = new T.ShaderMaterial({uniforms: {tC: {value: rt.texture}, tD: {value: rt.depthTexture}, uF: {value: 7}, uPx: {value: new T.Vector2(1 / W, 1 / H)}, uN: {value: .1}, uFar: {value: 600}}, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;varying vec2 v;uniform sampler2D tC;uniform sampler2D tD;uniform float uF,uN,uFar;uniform vec2 uPx;float lin(float d){float z=d*2.-1.;return 2.*uN*uFar/(uFar+uN-z*(uFar-uN));}float coc(float z){return clamp(abs(z-uF)/uF,0.,1.)*clamp(abs(z-uF)*.9,0.,9.);}void main(){float r=coc(lin(texture2D(tD,v).x));vec3 c=texture2D(tC,v).rgb;float w=1.;float jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832;for(int i=1;i<44;i++){float a=float(i)*2.39996+jt,rr=sqrt((float(i)+fract(jt*.37))/44.)*r;vec2 uv=v+vec2(cos(a),sin(a))*rr*uPx*1.9;vec3 s=texture2D(tC,uv).rgb;float rs=coc(lin(texture2D(tD,uv).x));float k=(1.+dot(s,vec3(1.))*2.)*smoothstep(.0,1.,rs/max(rr,.02)+.02);c+=s*k;w+=k;}gl_FragColor=vec4(c/w,1.);\n#include <colorspace_fragment>\n}'}); pscene.add(new T.Mesh(new T.PlaneGeometry(2, 2), post)); };
      const kill = o => { try { o.dispose && o.dispose(); } catch (e) {} o.s.traverse(m => { if (m.geometry) m.geometry.dispose(); const ms = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []; ms.forEach(a => { ['map', 'emissiveMap', 'displacementMap', 'bumpMap'].forEach(k => a[k] && a[k].dispose()); a.dispose(); }); if (m.dispose && m.isInstancedMesh) m.dispose(); }); if (o.s.environment && o.s.environment.dispose) o.s.environment.dispose(); if (o.s.background && o.s.background.dispose) o.s.background.dispose(); };
      const draw = (o, t) => { o.tick(t); const useDof = o.dof && !thumb; R.toneMapping = o.tone === 'none' || o.dof != null ? T.NoToneMapping : T.ACESFilmicToneMapping; R.toneMappingExposure = o.exp || 1; R.shadowMap.enabled = !!o.shadow; R.getDrawingBufferSize(bs); if (o.pre) o.pre(bs.x, bs.y);
        if (useDof) { if (!rt) mkPost(); post.uniforms.uF.value = o.dof; R.setRenderTarget(rt); R.render(o.s, o.cam); R.setRenderTarget(null); R.render(pscene, pcam); } else R.render(o.s, o.cam); };
      const size = () => { const w = stg.clientWidth, h = Math.round(w / 1.6); if (w === W || !w) return; W = w; H = h; R.setSize(W, H, false); cv.style.height = H + 'px'; if (rt) { rt.setSize(W * dpr, H * dpr); post.uniforms.uPx.value.set(1 / W, 1 / H); } };
      new ResizeObserver(size).observe(stg); size();
      let tt = 0; const build = () => { const o = S.h != null ? K.lake(S.h) : SC[S.i](!!S.on); o.cam.aspect = 1.6; o.cam.updateProjectionMatrix(); return o; };
      /* 換場。w＝true 時先把舊畫面截成圖蓋在上面，再用一條直線由左往右擦掉 */
      load = w => { if (w && S.cur && W) { draw(S.cur, tt); wipe.src = cv.toDataURL('image/jpeg', .88); x.classList.remove('vqwp'); x.classList.add('vqwp0'); } if (S.cur) kill(S.cur); S.cur = build(); if (w && W) { draw(S.cur, tt); void wipe.offsetWidth; requestAnimationFrame(() => { x.classList.add('vqwp'); x.classList.remove('vqwp0'); }); } else x.classList.remove('vqwp', 'vqwp0'); };
      load(); q('.vqload').remove();
      /* 縮圖：每格算一次「有」的畫面存成圖 */
      if (!thumb) { let k = 0; const ths = qa('.vqgrid span'); setTimeout(function next(){ if (!x.isConnected || k >= 16) return; if (!x._vis || !W) { setTimeout(next, 500); return; } const o = SC[k](true); o.cam.aspect = 1.6; o.cam.updateProjectionMatrix(); R.setPixelRatio(1); R.setSize(192, 120, false); o.dof = o.dof != null ? 0 : undefined; draw(o, 2.2); ths[k].style.backgroundImage = `url(${cv.toDataURL('image/jpeg', .82)})`; kill(o); R.setPixelRatio(dpr); R.setSize(W, H, false); if (S.cur) draw(S.cur, tt); k++; setTimeout(next, 220); }, 900); }
      let last = 0, autoT = 0; (function loop(now){ if (!x.isConnected) { if (S.cur) kill(S.cur); K.pm && K.pm.dispose(); R.dispose(); R.forceContextLoss && R.forceContextLoss(); return; } requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!x._vis || !W) return; if (!S.pause) tt += dt;
        if (S.auto || thumb) { autoT += dt;
          if (S.h != null) { if (autoT >= (S.h ? 3.6 : 2.4)) { autoT = 0; if (S.h < 5) { S.h++; load(true); } else { S.h = null; S.i = 0; S.on = 0; load(); } ui(); } }
          else { const want = autoT < 2.6 ? 0 : 1; if (want !== S.on) { S.on = want; load(); ui(); } if (autoT >= 7) { autoT = 0; if (S.i < 15) { S.i++; S.on = 0; } else { S.h = 0; S.on = 1; } load(); ui(); } } }
        else if (Date.now() - S.idle > 20000) { S.auto = true; autoT = S.h != null ? 0 : 2.6; }
        draw(S.cur, tt); })(0); });
  });
}
