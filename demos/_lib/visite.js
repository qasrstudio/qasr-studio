/* Visite 360° : window.DEMO = { s: secteur, o: 'visite' }.
   Panoramas : Poly Haven (CC0). Les points cliquables reprennent les prestations du secteur. */
import * as THREE from './three.module.js';
import { SECTEURS } from './data.js';
import './data2.js';
import { LANG, UI, traduire, selecteur } from './i18n.js';

const { s: sid } = window.DEMO;
const S = traduire(SECTEURS.find(x => x.id === sid));
const u = UI[LANG], V = S.v[0];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TXT = {
  fr: { nuit: 'Jour · Nuit', glisser: 'Glissez pour regarder autour de vous', gyro: 'Mode téléphone', ok: 'Reprendre la visite', credit: 'Panorama : {a}, Poly Haven (CC0)', retour: 'Retour à la démo' },
  ar: { nuit: 'نهار · ليل', glisser: 'اسحب لتنظر حولك', gyro: 'وضع الهاتف', ok: 'متابعة الزيارة', credit: 'البانوراما: {a} ‏Poly Haven (CC0)', retour: 'العودة للديمو' },
  en: { nuit: 'Day · Night', glisser: 'Drag to look around', gyro: 'Phone mode', ok: 'Keep exploring', credit: 'Panorama: {a}, Poly Haven (CC0)', retour: 'Back to the demo' }
}[LANG];
/* image, cap de départ, points (u, w) = position dans l'image, de 0 à 1 */
const PANOS = {
  restaurant: { img: 'bush_restaurant', aut: 'Greg Zaal', depart: [0.345, 0.52], pts: [[0.345, 0.52], [0.48, 0.45], [0.22, 0.6]] },
  menuiserie: { img: 'carpentry_shop_01', aut: 'Greg Zaal', depart: [0.12, 0.52], pts: [[0.12, 0.62], [0.35, 0.58], [0.56, 0.54]] },
  cafe: { img: 'comfy_cafe', aut: 'Sergej Majboroda', depart: [0.18, 0.52], pts: [[0.18, 0.6], [0.56, 0.62], [0.84, 0.58]] },
  traiteur: { img: 'warm_reception_dinner', aut: 'Dimitrios Savva, Jarod Guest', depart: [0.78, 0.52], pts: [[0.78, 0.55], [0.35, 0.55], [0.62, 0.52]] },
  mariage: { img: 'marry_hall', aut: 'Sergej Majboroda', depart: [0.91, 0.52], pts: [[0.91, 0.52], [0.63, 0.58], [0.08, 0.58]] },
  voiture: { img: 'autoshop_01', aut: 'Oliksiy Yakovlyev', depart: [0.24, 0.52], pts: [[0.24, 0.5], [0.56, 0.5], [0.78, 0.5]] },
  sport: { img: 'gym_01', aut: 'Sergej Majboroda', depart: [0.4, 0.52], pts: [[0.4, 0.55], [0.7, 0.55], [0.12, 0.5]] },
  spa: { img: 'indoor_pool', aut: 'Oliksiy Yakovlyev', depart: [0.55, 0.52], pts: [[0.55, 0.6], [0.18, 0.55], [0.9, 0.5]] },
  immobilier: { img: 'small_empty_house', aut: 'Greg Zaal', depart: [0.25, 0.52], pts: [[0.25, 0.55], [0.5, 0.55], [0.8, 0.55]] },
  fleuriste: { img: 'floral_tent', aut: 'Greg Zaal', depart: [0.6, 0.52], pts: [[0.6, 0.62], [0.3, 0.55], [0.9, 0.5]] },
  btp: { img: 'interior_construction', aut: 'Sergej Majboroda', depart: [0.18, 0.52], pts: [[0.18, 0.5], [0.58, 0.5], [0.85, 0.5]] },
  ecole: { img: 'school_hall', aut: 'Dimitrios Savva, Jarod Guest', depart: [0.73, 0.52], pts: [[0.73, 0.55], [0.35, 0.5], [0.1, 0.6]] },
  voyage: { img: 'rostock_laage_airport', aut: 'Greg Zaal', depart: [0.5, 0.52], pts: [[0.5, 0.55], [0.75, 0.5], [0.2, 0.5]] },
  photo: { img: 'neon_photostudio', aut: 'Sergej Majboroda', depart: [0.42, 0.52], pts: [[0.42, 0.5], [0.27, 0.55], [0.66, 0.55]] },
  montres: { img: 'phone_shop', aut: 'Philip Modin', depart: [0.5, 0.52], pts: [[0.5, 0.52], [0.2, 0.55], [0.78, 0.5]] },
  escape: { img: 'kart_club', aut: 'Sergej Majboroda', depart: [0.3, 0.52], pts: [[0.3, 0.55], [0.65, 0.5], [0.9, 0.55]] },
  cinema: { img: 'cinema_hall', aut: 'Sergej Majboroda', depart: [0.76, 0.52], pts: [[0.76, 0.45], [0.15, 0.6], [0.5, 0.55]] },
};
const PANO = PANOS[sid];

document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
document.title = `${V.nom} — ${S.label} · 360°`;
document.body.innerHTML = `<canvas id="c"></canvas>
<div class="haut"><a class="ret" href="../1/">${LANG === 'ar' ? '→' : '←'} ${TXT.retour}</a><div class="marque"><b>${esc(V.nom)}</b><span>${esc(S.label)}</span></div></div>
<div id="pins"></div>
<div class="aide" id="aide">${TXT.glisser}</div>
<div class="bas"><label class="nuit"><span>${TXT.nuit}</span><input id="nuit" type="range" min="0" max="100" value="0" aria-label="${TXT.nuit}"></label>
<button id="gyro" type="button">${TXT.gyro}</button><a class="cta" href="../1/#contact">${esc(S.cta)}</a></div>
<div class="fiche" id="fiche" hidden role="dialog"></div>
<div class="pied">${TXT.credit.replace('{a}', PANO.aut)}</div>`;
document.querySelector('.haut').appendChild(selecteur());

const css = document.createElement('style'); css.textContent = `
*{box-sizing:border-box;margin:0}html,body{height:100%;background:#111;overflow:hidden;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;color:#fff;touch-action:none}
#c{position:fixed;inset:0;width:100%;height:100%;display:block;cursor:grab}#c:active{cursor:grabbing}
.haut{position:fixed;inset:0 0 auto;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:14px;z-index:5;background:linear-gradient(rgba(0,0,0,.55),transparent);pointer-events:none}
.haut>*{pointer-events:auto}.ret{color:#fff;text-decoration:none;font-weight:600;font-size:14px;background:rgba(0,0,0,.45);padding:9px 14px;border-radius:999px;backdrop-filter:blur(8px)}
.marque{display:flex;flex-direction:column;text-align:center}.marque b{font:600 20px Georgia,serif}.marque span{font-size:12px;opacity:.8}
.langues{display:flex;gap:2px;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:3px;background:rgba(0,0,0,.4)}.langues button{border:0;background:transparent;color:#fff;border-radius:999px;padding:7px 9px;font:700 12px system-ui;cursor:pointer}.langues button[aria-pressed=true]{background:#fff;color:#111}
.pin{position:fixed;z-index:4;transform:translate(-50%,-50%);display:flex;align-items:center;gap:8px;cursor:pointer;border:0;background:none;color:#fff;font:600 13px system-ui;padding:0;white-space:nowrap}
.pin i{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid #fff;display:grid;place-items:center;animation:pouls 2s infinite;flex:none}.pin i::after{content:"";width:10px;height:10px;border-radius:50%;background:#fff}
.pin span{background:rgba(0,0,0,.6);padding:6px 11px;border-radius:999px;backdrop-filter:blur(6px)}
@keyframes pouls{50%{box-shadow:0 0 0 12px rgba(255,255,255,.0),0 0 0 0 rgba(255,255,255,.5)}0%{box-shadow:0 0 0 0 rgba(255,255,255,.55)}100%{box-shadow:0 0 0 18px rgba(255,255,255,0)}}
.aide{position:fixed;left:50%;bottom:128px;width:max-content;max-width:86vw;text-align:center;transform:translateX(-50%);z-index:5;background:rgba(0,0,0,.55);padding:9px 16px;border-radius:999px;font-size:13px;pointer-events:none;transition:opacity .6s;backdrop-filter:blur(6px)}
.bas{position:fixed;inset:auto 0 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;padding:14px 14px 34px;z-index:5;background:linear-gradient(transparent,rgba(0,0,0,.65))}
.nuit{display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.5);padding:9px 16px;border-radius:999px;font-size:13px;backdrop-filter:blur(8px)}.nuit input{width:150px;accent-color:#ffd27a}
#gyro{display:none;border:0;border-radius:999px;padding:12px 16px;background:rgba(0,0,0,.5);color:#fff;font:600 13px system-ui;cursor:pointer}
.cta{background:#fff;color:#111;text-decoration:none;font-weight:700;font-size:14px;padding:12px 20px;border-radius:999px}
.fiche{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:8;width:min(86vw,360px);background:rgba(18,18,18,.88);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.25);border-radius:22px;padding:22px}
.fiche h2{font:600 24px Georgia,serif;margin-bottom:6px}.fiche p{opacity:.85;line-height:1.5}.fiche b{display:block;margin:12px 0;font-size:20px;color:#ffd27a}.fiche button{border:0;border-radius:999px;padding:11px 18px;background:#fff;color:#111;font:700 14px system-ui;cursor:pointer}
.pied{position:fixed;bottom:8px;left:0;right:0;text-align:center;font-size:10.5px;opacity:.55;z-index:5;pointer-events:none}
@media(max-width:600px){.marque{display:none}.pin span{display:none}}`;
document.head.appendChild(css);

/* ---- scène ---- */
const canvas = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(75, 1, .1, 100);
const tex = new THREE.TextureLoader().load(`../../../assets/panoramas/${PANO.img}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; document.body.classList.add('pret'); window.__pret = true; });
tex.colorSpace = THREE.SRGBColorSpace;
const mat = new THREE.ShaderMaterial({
  uniforms: { t: { value: tex }, nuit: { value: 0 } }, side: THREE.BackSide,
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D t;uniform float nuit;varying vec2 v;
    void main(){vec3 c=texture2D(t,v).rgb;float l=dot(c,vec3(.299,.587,.114));
      vec3 sombre=c*vec3(.38,.50,.95)*.85;vec3 lampe=c*vec3(1.25,.95,.62);
      vec3 n=mix(sombre,lampe,smoothstep(.62,.95,l));gl_FragColor=vec4(mix(c,n,nuit),1.);}`
});
const sphere = new THREE.Mesh(new THREE.SphereGeometry(10, 96, 64), mat); sphere.scale.x = -1; scene.add(sphere);

/* direction d'un point de l'image (u = gauche→droite, w = haut→bas) */
const dir = (uu, ww) => new THREE.Vector3(Math.cos(2 * Math.PI * uu) * Math.sin(Math.PI * ww), Math.cos(Math.PI * ww), Math.sin(2 * Math.PI * uu) * Math.sin(Math.PI * ww));
let lon = 0, lat = 0, cible = null;
const versPoint = ([uu, ww]) => { const d = dir(uu, ww); return [Math.atan2(d.z, d.x) * 180 / Math.PI, 90 - Math.acos(d.y) * 180 / Math.PI]; };
[lon, lat] = versPoint(PANO.depart);

/* ---- points cliquables = prestations ---- */
const pins = PANO.pts.map((p, i) => { const it = S.items[i]; const b = document.createElement('button'); b.className = 'pin'; b.type = 'button'; b.innerHTML = `<i></i><span>${esc(it[0])}</span>`; b.onclick = e => { e.stopPropagation(); ouvrir(it, p); }; document.getElementById('pins').appendChild(b); return { b, d: dir(...p) }; });
const fiche = document.getElementById('fiche');
function ouvrir(it, p) { cible = versPoint(p); fiche.innerHTML = `<h2>${esc(it[0])}</h2><p>${esc(it[1])}</p><b dir="auto">${esc(it[2])}</b><button type="button">${TXT.ok}</button>`; fiche.hidden = false; fiche.querySelector('button').onclick = () => { fiche.hidden = true; cible = null; }; }

/* ---- commandes : souris, doigt, molette, gyroscope ---- */
let glisse = null, vlon = 0, vlat = 0, actif = Date.now(), gyroOn = false;
const touche = () => { actif = Date.now(); document.getElementById('aide').style.opacity = 0; };
canvas.addEventListener('pointerdown', e => { if (gyroOn) return; glisse = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); touche(); cible = null; });
canvas.addEventListener('pointermove', e => { if (!glisse) return; const k = cam.fov / canvas.clientHeight; vlon = -(e.clientX - glisse[0]) * k; vlat = (e.clientY - glisse[1]) * k; lon += vlon; lat += vlat; glisse = [e.clientX, e.clientY]; });
const fin = () => { glisse = null; }; canvas.addEventListener('pointerup', fin); canvas.addEventListener('pointercancel', fin);
canvas.addEventListener('wheel', e => { e.preventDefault(); cam.fov = THREE.MathUtils.clamp(cam.fov + e.deltaY * .04, 35, 95); cam.updateProjectionMatrix(); touche(); }, { passive: false });
document.getElementById('nuit').oninput = e => { mat.uniforms.nuit.value = e.target.value / 100; touche(); };
if ('DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
  const g = document.getElementById('gyro'); g.style.display = 'inline-block';
  g.onclick = async () => { try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch (e) { return; }
    gyroOn = !gyroOn; g.style.background = gyroOn ? '#fff' : 'rgba(0,0,0,.5)'; g.style.color = gyroOn ? '#111' : '#fff'; touche(); };
  let a0 = null;
  addEventListener('deviceorientation', e => { if (!gyroOn || e.alpha == null) return; if (a0 === null) a0 = [e.alpha, lon];
    lon = a0[1] - (e.alpha - a0[0]); lat = THREE.MathUtils.clamp((e.beta - 90) * -1, -85, 85); if (!gyroOn) a0 = null; });
}
const taille = () => { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
addEventListener('resize', taille); taille();

const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
function boucle() {
  if (!glisse && !gyroOn) {
    if (cible) { let d = ((cible[0] - lon + 540) % 360) - 180; lon += d * .06; lat += (cible[1] - lat) * .06; }
    else if (!reduit && Date.now() - actif > 3500) lon += .06;
    else { lon += vlon; lat += vlat; vlon *= .92; vlat *= .92; }
  }
  lat = THREE.MathUtils.clamp(lat, -85, 85);
  const phi = THREE.MathUtils.degToRad(90 - lat), th = THREE.MathUtils.degToRad(lon);
  cam.lookAt(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
  cam.updateMatrixWorld(); R.render(scene, cam);
  for (const { b, d } of pins) {
    const p = d.clone().multiplyScalar(10).project(cam), vu = p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
    b.style.display = vu ? 'flex' : 'none'; if (vu) { b.style.left = (p.x + 1) / 2 * innerWidth + 'px'; b.style.top = (1 - p.y) / 2 * innerHeight + 'px'; }
  }
  requestAnimationFrame(boucle);
}
boucle();
