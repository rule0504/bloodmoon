/* ============================================================
   블러드문: 월식의 성채 (BLOODMOON: CITADEL OF THE ECLIPSE) — 프로토타입 엔진
   ============================================================ */
'use strict';
(function () {
  // ---------------------------------------------------------- helpers
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const choice = arr => arr[Math.floor(Math.random() * arr.length)];
  const sign = v => v < 0 ? -1 : 1;
  const cx = (x, y, w, h) => ({ x, y, w, h });
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const fmt = n => Math.round(n).toLocaleString('en-US');

  // ---------------------------------------------------------- DOM refs
  const frame = $('frame'), cv = $('cv'), ctx = cv.getContext('2d');
  const overlay = $('overlay'), fadeEl = $('fade'), hudEl = $('hud'), controlsEl = $('controls');
  const miniCv = $('minimap'), miniCtx = miniCv.getContext('2d');

  let W = 640, H = 360;

  // v1.4.0 — skill tree indexes (node by id · fx key → nodes contributing to it)
  const SKILL_TREE_NODE = {}; SKILL_TREE.nodes.forEach(n => { SKILL_TREE_NODE[n.id] = n; });
  const SK_FX_INDEX = {}; SKILL_TREE.nodes.forEach(n => { for (const k in n.fx) { (SK_FX_INDEX[k] = SK_FX_INDEX[k] || []).push(n); } });

  // ---------------------------------------------------------- images
  const IMG = {};
  // single-file bundle map (defined only in mini-bundle/index.html); plain multi-file app uses raw relative paths
  const A = (p) => (typeof __bmsA === 'function') ? __bmsA(p) : p;
  const IMG_LIST = ['assets/hero.png', 'assets/boss1.png', 'assets/boss2.png', 'assets/boss3.png', 'assets/boss4.png',
    'assets/npc0.png', 'assets/npc1.png', 'assets/npc2.png',
    'assets/enemy0.png', 'assets/enemy1.png', 'assets/enemy2.png', 'assets/enemy3.png', 'assets/enemy4.png', 'assets/enemy5.png',
    // v1.0 dot animation atlases (idle · walk0 · walk1 · wind · act) for the 6 enemies and 4 bosses
    'assets/enemy0_anim.png', 'assets/enemy1_anim.png', 'assets/enemy2_anim.png', 'assets/enemy3_anim.png', 'assets/enemy4_anim.png', 'assets/enemy5_anim.png',
    'assets/boss1_anim.png', 'assets/boss2_anim.png', 'assets/boss3_anim.png', 'assets/boss4_anim.png',
    'assets/bg_village.webp', 'assets/bg_temple.webp', 'assets/bg_act1.webp', 'assets/bg_act2.webp', 'assets/bg_act3.webp', 'assets/bg_act4.webp', 'assets/opening.webp', 'assets/loading_bg.webp',
    'assets/armor_basic.png', 'assets/armor_assassin.png', 'assets/armor_heavy.png', 'assets/armor_blood.png', 'assets/armor_dawn.png',
    'assets/portal_dawn.png', 'assets/gate_castle.png', 'assets/altar_memory.png', 'assets/exit_door.png',
    // v1.4.5 — 고퀄 32-bit 도트 오브젝트(마을·신전·전리품 4 + 비밀방·제단·감옥 6) + 감옥 철문 분해(문틀·철창)
    'assets/bonfire.webp', 'assets/anvil.webp', 'assets/stall.webp', 'assets/chest.webp',
    'assets/prop_soul_cage.webp', 'assets/prop_soul_cage_empty.webp', 'assets/prop_blood_altar.webp', 'assets/prop_slab_altar.webp',
    'assets/prop_prison_gate.webp', 'assets/prop_prison_gate_frame.webp', 'assets/prop_prison_gate_bars.webp', 'assets/prop_lever.webp', 'assets/prop_crate.webp',
    'assets/held_w0.png', 'assets/held_w1.png', 'assets/held_w2.png', 'assets/held_w3.png', 'assets/held_w4.png', 'assets/held_w5.png',
    'assets/held_w6.png', 'assets/held_w7.png', 'assets/held_w8.png', 'assets/held_w9.png', 'assets/held_w10.png', 'assets/held_w11.png', 'assets/held_w12.png',
    // v1.4.0 — weapon evolution T2(고딕 제련)·T3(각성 성유물) handheld sprites + forge/HUD icons
    'assets/held_w0_t2.png', 'assets/held_w1_t2.png', 'assets/held_w2_t2.png', 'assets/held_w3_t2.png', 'assets/held_w4_t2.png', 'assets/held_w5_t2.png', 'assets/held_w6_t2.png', 'assets/held_w7_t2.png', 'assets/held_w8_t2.png', 'assets/held_w9_t2.png', 'assets/held_w10_t2.png', 'assets/held_w11_t2.png', 'assets/held_w12_t2.png', 'assets/held_w0_t3.png', 'assets/held_w1_t3.png', 'assets/held_w2_t3.png', 'assets/held_w3_t3.png', 'assets/held_w4_t3.png', 'assets/held_w5_t3.png', 'assets/held_w6_t3.png', 'assets/held_w7_t3.png', 'assets/held_w8_t3.png', 'assets/held_w9_t3.png', 'assets/held_w10_t3.png', 'assets/held_w11_t3.png', 'assets/held_w12_t3.png',
    'assets/weapon0_t2.png', 'assets/weapon1_t2.png', 'assets/weapon2_t2.png', 'assets/weapon3_t2.png', 'assets/weapon4_t2.png', 'assets/weapon5_t2.png', 'assets/weapon6_t2.png', 'assets/weapon7_t2.png', 'assets/weapon8_t2.png', 'assets/weapon9_t2.png', 'assets/weapon10_t2.png', 'assets/weapon11_t2.png', 'assets/weapon12_t2.png', 'assets/weapon0_t3.png', 'assets/weapon1_t3.png', 'assets/weapon2_t3.png', 'assets/weapon3_t3.png', 'assets/weapon4_t3.png', 'assets/weapon5_t3.png', 'assets/weapon6_t3.png', 'assets/weapon7_t3.png', 'assets/weapon8_t3.png', 'assets/weapon9_t3.png', 'assets/weapon10_t3.png', 'assets/weapon11_t3.png', 'assets/weapon12_t3.png',
    'assets/fx_slash_teal.webp', 'assets/fx_slash_red.webp', 'assets/fx_slash_x.webp', 'assets/fx_slash_scythe.webp', 'assets/fx_thrust.webp',
    'assets/fx_arrow.webp', 'assets/fx_hit.webp', 'assets/fx_q.webp', 'assets/fx_swap.webp', 'assets/fx_dash.webp', 'assets/fx_djump.webp',
    'assets/fx_swap_rift.webp', 'assets/fx_swap_circle.webp', 'assets/fx_q_slash.webp', 'assets/fx_q_wave.webp', 'assets/fx_q_flurry.webp',
    'assets/fx_enemy_slash.webp', 'assets/fx_enemy_slam.webp', 'assets/fx_enemy_orb.webp', 'assets/fx_enemy_bolt.webp', 'assets/fx_enemy_hit.webp',
    'assets/fx_boss_warn.webp', 'assets/fx_boss_aoe.webp',
    'assets/fx_rock_erupt.webp', 'assets/fx_shield_bash.webp', 'assets/fx_whirl.webp', 'assets/fx_whip_lash.webp', 'assets/fx_blood_mark.webp',
    'assets/fx_dagger_spin.webp', 'assets/fx_chain_hook.webp', 'assets/fx_spear_throw.webp', 'assets/fx_muzzle_flash.webp', 'assets/fx_bullet.webp',
    // v1.1.0 new enemies (static + dot-animation atlases), new biome backgrounds, secret-wall / trap / sanctuary props
    'assets/enemy6.png', 'assets/enemy7.png', 'assets/enemy8.png', 'assets/enemy9.png', 'assets/enemy10.png', 'assets/enemy11.png',
    'assets/enemy6_anim.png', 'assets/enemy7_anim.png', 'assets/enemy8_anim.png', 'assets/enemy9_anim.png', 'assets/enemy10_anim.png', 'assets/enemy11_anim.png',
    'assets/bg_aqueduct.webp', 'assets/bg_torture.webp', 'assets/bg_balcony.webp',
    // v1.3.1 — 3~4층 복층 넓은 방 4:3 고퀄 도트 배경 (막별 4종, 1280×960 타일 · 1 bg px = 0.5 world)
    'assets/bg_wide_act1.webp', 'assets/bg_wide_act2.webp', 'assets/bg_wide_act3.webp', 'assets/bg_wide_act4.webp',
    // v1.3.2 — 복층 방 구조물 도트 아틀라스(석조 회랑·난간·나무 다리·계단·기둥·깃발, 막별 팔레트 4종)
    'assets/wide_struct_act1.webp', 'assets/wide_struct_act2.webp', 'assets/wide_struct_act3.webp', 'assets/wide_struct_act4.webp',
    'assets/jar.png', 'assets/npc3.png'];

  // pixel-dot VFX sprite sheets (horizontal strip: frames x [cw x ch], 1 cell px = 1 dot = 0.75 logical px)
  // — drawn frame-by-frame with imageSmoothingEnabled=false (true 16/32-bit dot grid, baked by tools/process_fx.py)
  const FXS = {
    fx_slash_teal: { src: 'assets/fx_slash_teal.webp', frames: 5, cw: 94, ch: 134 },
    fx_slash_red: { src: 'assets/fx_slash_red.webp', frames: 4, cw: 147, ch: 61 },
    fx_slash_x: { src: 'assets/fx_slash_x.webp', frames: 4, cw: 93, ch: 65 },
    fx_slash_scythe: { src: 'assets/fx_slash_scythe.webp', frames: 5, cw: 115, ch: 161 },
    fx_thrust: { src: 'assets/fx_thrust.webp', frames: 4, cw: 128, ch: 69 },
    fx_arrow: { src: 'assets/fx_arrow.webp', frames: 4, cw: 109, ch: 62 },
    fx_hit: { src: 'assets/fx_hit.webp', frames: 4, cw: 69, ch: 69 },
    fx_q: { src: 'assets/fx_q.webp', frames: 5, cw: 128, ch: 128 },
    fx_swap: { src: 'assets/fx_swap.webp', frames: 4, cw: 109, ch: 110 },
    fx_dash: { src: 'assets/fx_dash.webp', frames: 4, cw: 115, ch: 68 },
    fx_djump: { src: 'assets/fx_djump.webp', frames: 5, cw: 101, ch: 77 },
    // v0.5 swap / Q-skill signature slashes (dot sheets replacing the old procedural arcs / rings / thrust lines)
    fx_swap_rift: { src: 'assets/fx_swap_rift.webp', frames: 5, cw: 166, ch: 168 },     // violet+teal crossed dimensional slash
    fx_swap_circle: { src: 'assets/fx_swap_circle.webp', frames: 5, cw: 144, ch: 145 }, // arcane rune magic circle burst
    fx_q_slash: { src: 'assets/fx_q_slash.webp', frames: 5, cw: 200, ch: 251 },         // colossal crescent great-sword slash
    fx_q_wave: { src: 'assets/fx_q_wave.webp', frames: 5, cw: 176, ch: 81 },            // piercing thrust / lance wave (faces right)
    fx_q_flurry: { src: 'assets/fx_q_flurry.webp', frames: 4, cw: 104, ch: 102 },       // rapid crossing twin-slashes
    // v0.9 enemy / boss attack dot sheets (every procedural enemy slash/orb/ring/beam/spike is replaced by these)
    fx_enemy_slash: { src: 'assets/fx_enemy_slash.webp', frames: 5, cw: 117, ch: 104 }, // blood-red + black afterglow monster slash
    fx_enemy_slam: { src: 'assets/fx_enemy_slam.webp', frames: 5, cw: 171, ch: 134 },   // red cracks + rock debris + dark shockwave
    fx_enemy_orb: { src: 'assets/fx_enemy_orb.webp', frames: 4, cw: 35, ch: 39 },        // burning crimson moon mana orb (flicker loop)
    fx_enemy_bolt: { src: 'assets/fx_enemy_bolt.webp', frames: 4, cw: 77, ch: 17 },      // cursed bone spear / ghost bolt (loop, flies right)
    fx_enemy_hit: { src: 'assets/fx_enemy_hit.webp', frames: 4, cw: 69, ch: 72 },        // cursed red impact explosion
    fx_boss_warn: { src: 'assets/fx_boss_warn.webp', frames: 4, cw: 163, ch: 163 },      // gothic crimson blood-moon rune telegraph (pulse loop)
    fx_boss_aoe: { src: 'assets/fx_boss_aoe.webp', frames: 5, cw: 101, ch: 299 },        // blood pillar + crimson sword aura eruption
    // v1.2.0 new weapon signature dot sheets (tools/process_fx.py V12_FX)
    fx_rock_erupt: { src: 'assets/fx_rock_erupt.webp', frames: 5, cw: 149, ch: 172 },     // w0 Q 지면 파쇄: rock pillars erupting from cracked earth
    fx_shield_bash: { src: 'assets/fx_shield_bash.webp', frames: 5, cw: 139, ch: 159 },   // w0 swap 방패 밀치기: shield shock arc
    fx_whirl: { src: 'assets/fx_whirl.webp', frames: 5, cw: 155, ch: 156 },               // w2 Q 피의 소용돌이 (crimson scythe vortex; gold/teal tints for w9/w7)
    fx_whip_lash: { src: 'assets/fx_whip_lash.webp', frames: 5, cw: 155, ch: 147 },       // w8 teal-flame whip lash
    fx_blood_mark: { src: 'assets/fx_blood_mark.webp', frames: 4, cw: 61, ch: 59 },       // w1 Q crimson mark / delayed blood burst
    fx_dagger_spin: { src: 'assets/fx_dagger_spin.webp', frames: 4, cw: 48, ch: 39 },     // w1 swap venom dagger projectile
    fx_chain_hook: { src: 'assets/fx_chain_hook.webp', frames: 4, cw: 69, ch: 40 },       // w2 swap prison chain hook projectile
    fx_spear_throw: { src: 'assets/fx_spear_throw.webp', frames: 4, cw: 112, ch: 51 },    // w7 Q chain spear projectile
    fx_muzzle_flash: { src: 'assets/fx_muzzle_flash.webp', frames: 4, cw: 83, ch: 65 },   // w10 musket muzzle flash
    fx_bullet: { src: 'assets/fx_bullet.webp', frames: 3, cw: 53, ch: 16 },               // w10 silver bullet tracer
  };
  // hue-shifted variants built once at boot from the dot sheets above (keeps white cores white, just rotates hue)
  const FX_TINTS = {
    fx_q_slash: { crimson: 170, rose: 145, violet: 78, ice: 12, teal: -18 },   // v1.4.20 — teal: w6 거대 대검 T1 Q(평타·스왑의 얼음-청록과 같은 179° 청록)
    fx_q_wave: { crimson: 170, rose: 145, violet: 78, ice: 12 },
    fx_q_flurry: { crimson: 170, rose: 145, violet: 78, ice: 12 },
    fx_swap_circle: { crimson: 130, teal: -42 },
    fx_swap_rift: { crimson: 172, teal: -26 },
    // v0.9 enemy-boss sheets tinted per boss/attack element (hue rotation, white-hot cores kept)
    fx_enemy_orb: { gold: 46, teal: 178 },
    fx_enemy_bolt: { gold: 46 },
    fx_enemy_hit: { gold: 42, teal: 178 },
    fx_enemy_slam: { teal: 178, gold: 46 },
    fx_boss_warn: { teal: 178, gold: 46, violet: -78 },
    fx_boss_aoe: { teal: 178, gold: 46 },
    // v1.2.0 — new weapon skill hues (hue rotate; white cores kept)
    fx_enemy_orb: { gold: 46, teal: 178, violet: -80 },            // w12 curse orb / wraith (violet)
    fx_enemy_hit: { gold: 42, teal: 178, violet: -80 },            // w12 curse burst
    fx_enemy_bolt: { gold: 46, teal: 178, violet: -80 },           // v1.3.0 사도·인형술사 뼈창 변형
    fx_hit: { crimson: -46, teal: 140, violet: 232 },              // w11 blood gauntlet impact (crimson) — fx_hit base is gold (~40°)
    fx_swap_circle: { crimson: 130, teal: -42, violet: 8, gold: 130, rose: 68, ice: 12 },
    fx_slash_red: { ice: 190, violet: 262, teal: 180, gold: 40 },  // w3 Q space-cut (ice) / w2 chain counter
    fx_slash_scythe: { teal: 185, gold: 45, ice: 190 },            // w7 spear whirl (teal) / w6 greatsword display (gold? steel-ice)
    fx_whirl: { gold: 55, teal: 175 },                             // w9 hammer storm (gold) / w7 (teal)
    // v1.3.0 — 적 다중 공격 모션용 도트 시트 색 변형 (기존 도트 시트를 색상 회전만 한다)
    fx_whip_lash: { gold: 50, violet: 80 },                        // 쇠사슬 채찍(혈홍, 기본) · 화염 채찍(청록)
    fx_shield_bash: { gold: 42, teal: 180 },                       // 방패 성전사 방패 돌진 (청금빛 방패 충격)
    fx_spear_throw: { gold: 45, teal: 180 },                       // 성전사 도끼창
    fx_chain_hook: { gold: 45, teal: 180 },                        // 죄수 사슬 갈고리
    fx_blood_mark: { gold: 50, teal: 180, violet: -80 },           // 인형 폭발 / 혈진 표식
    fx_dagger_spin: { gold: 45, teal: 175 },                       // 붉은 실 인형술사 단검
    fx_thrust: { gold: 60, violet: 80 },                           // 도끼창 찌르기(기본 청록 → 혈홍/금)
  };
  function hueRotateCanvas(img, dhDeg) {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), a = d.data, dh = dhDeg / 360;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 8) continue;
      const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dd = mx - mn;
      if (dd < 0.02) continue;   // near-white / near-grey core stays untouched
      const s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
      let h;
      if (mx === r) h = ((g - b) / dd + (g < b ? 6 : 0)) / 6;
      else if (mx === g) h = ((b - r) / dd + 2) / 6;
      else h = ((r - g) / dd + 4) / 6;
      h = (h + dh + 1) % 1;
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      const h2 = (t) => { t = (t + 1) % 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 0.5) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
      a[i] = Math.round(h2(h + 1 / 3) * 255); a[i + 1] = Math.round(h2(h) * 255); a[i + 2] = Math.round(h2(h - 1 / 3) * 255);
    }
    x.putImageData(d, 0, 0); return c;
  }
  function buildFxTints() {
    for (const key in FX_TINTS) {
      const S = FXS[key]; if (!S) continue;
      const img = IMG[S.src]; if (!img) continue;
      for (const v in FX_TINTS[key]) {
        const vk = key + '_' + v;
        if (FXS[vk]) continue;
        FXS[vk] = { frames: S.frames, cw: S.cw, ch: S.ch, canvas: hueRotateCanvas(img, FX_TINTS[key][v]) };
      }
    }
    // v1.4.2 — 진화 스킬 전용 도트 팔레트 변환: T2 은빛(silver) · T3 혈월(blood) · T3 월식(eclipse).
    // v1.4.3 — 용암(flame) · 심연(abyss) 램프 추가: 13종 무기 이름·정체성에 1:1 매칭되는 T3 테마색.
    // 기존 도트 시트의 명암을 그대로 두고 팔레트 램프만 바꿔 굽는다(도트 픽셀·알파 유지, 벡터 0).
    for (const key of Object.keys(FXS)) {
      if (/_(silver|blood|eclipse|flame|abyss)$/.test(key)) continue;
      const S = FXS[key]; if (!S) continue;
      const img = S.canvas || (S.src && IMG[S.src]); if (!img) continue;
      for (const rk in EVO_RAMPS) {
        const vk = key + '_' + rk;
        if (FXS[vk]) continue;
        FXS[vk] = { frames: S.frames, cw: S.cw, ch: S.ch, canvas: evoRampCanvas(img, EVO_RAMPS[rk]) };
      }
    }
  }
  // v1.4.2 — 명암 → 색 램프 매핑(어두운 테두리 → 밝은 코어). 흰 코어는 흰색으로 남는다.
  // v1.4.3 — flame(용암 주황 → 진홍) · abyss(심연 자색 → 혈홍) 램프 추가.
  const EVO_RAMPS = {
    silver:  [[255, 255, 255], [226, 240, 255], [150, 180, 212], [72, 96, 130]],
    blood:   [[255, 234, 224], [255, 108, 112], [208, 38, 56], [96, 12, 28]],
    eclipse: [[234, 255, 252], [108, 242, 230], [28, 166, 174], [10, 66, 90]],
    flame:   [[255, 250, 216], [255, 190, 72], [238, 96, 36], [104, 22, 16]],
    abyss:   [[250, 232, 255], [186, 110, 255], [126, 42, 190], [48, 10, 76]],
  };
  // 명암(0~255 정수) → 색 룩업 테이블. 램프별로 1회만 만들어 픽셀 루프는 인덱싱만 한다(5종 램프 × 96시트 부팅 비용 절감).
  const EVO_LUT = {};
  function evoRampLUT(ramp) {
    const key = ramp.join('|');
    if (EVO_LUT[key]) return EVO_LUT[key];
    const lut = new Uint8Array(256 * 3), st = [0.10, 0.40, 0.72, 1.0];
    for (let l = 0; l < 256; l++) {
      const lum = l / 255;
      let k = 0; while (k < 2 && lum > st[k + 1]) k++;
      const u = clamp((lum - st[k]) / (st[k + 1] - st[k]), 0, 1);
      const c0 = ramp[k], c1 = ramp[k + 1];
      lut[l * 3] = Math.round(c0[0] + (c1[0] - c0[0]) * u);
      lut[l * 3 + 1] = Math.round(c0[1] + (c1[1] - c0[1]) * u);
      lut[l * 3 + 2] = Math.round(c0[2] + (c1[2] - c0[2]) * u);
    }
    return (EVO_LUT[key] = lut);
  }
  function evoRampCanvas(img, ramp) {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), a = d.data, lut = evoRampLUT(ramp);
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 8) continue;
      const l = Math.round(0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]);
      a[i] = lut[l * 3]; a[i + 1] = lut[l * 3 + 1]; a[i + 2] = lut[l * 3 + 2];
    }
    x.putImageData(d, 0, 0); return c;
  }
  // weapons held in the hero's hand (drawn over the weaponless hero base, rotating with the pose)
  const HELD = {
    w0: { src: 'assets/held_w0.png', len: 48, grip: 0.13, rest: -0.62 },   // rusty iron sword
    w1: { src: 'assets/held_w1.png', len: 32, grip: 0.12, rest: -0.52 },   // blood dagger (drawn twice)
    w2: { src: 'assets/held_w2.png', len: 64, grip: 0.10, rest: -0.95 },   // crimson scythe
    w3: { src: 'assets/held_w3.png', len: 56, grip: 0.10, rest: 0.22 },    // iaido katana (sheathed at hip when idle)
    w4: { src: 'assets/held_w4.png', len: 44, grip: 0.5, rest: -0.1, vertical: true }, // rampart longbow
    w5: { src: 'assets/held_w5.png', len: 50, grip: 0.10, rest: -0.26 },   // duelist rapier
    w6: { src: 'assets/held_w6.png', len: 52, grip: 0.09, rest: -0.60 },   // colossal greatsword
    w7: { src: 'assets/held_w7.png', len: 58, grip: 0.16, rest: -0.30 },   // iron chain spear
    w8: { src: 'assets/held_w8.png', len: 44, grip: 0.07, rest: -0.55 },   // teal-flame whip
    w9: { src: 'assets/held_w9.png', len: 45, grip: 0.12, rest: -0.85 },   // forge destroyer hammer
    w10: { src: 'assets/held_w10.png', len: 54, grip: 0.17, rest: -0.12 }, // gothic musket
    w11: { src: 'assets/held_w11.png', len: 20, grip: 0.5, rest: 0.15 },   // spiked blood gauntlet
    w12: { src: 'assets/held_w12.png', len: 22, grip: 0.5, rest: -0.30 },  // forbidden grimoire
  };
  for (let i = 0; i < 25; i++) IMG_LIST.push('assets/relic' + i + '.png');
  for (let i = 0; i < 13; i++) IMG_LIST.push('assets/weapon' + i + '.png');
  // unified one-piece hero pose atlases (5 armor palettes x all pose frames) baked by tools/make_hero_sprites.py
  for (const a of ['basic', 'assassin', 'heavy', 'blood', 'dawn']) IMG_LIST.push('assets/hs_' + a + '.png');

  function loadImages(onProgress) {
    let done = 0; const total = IMG_LIST.length;
    return Promise.all(IMG_LIST.map(src => new Promise(res => {
      const im = new Image();
      im.onload = () => { IMG[src] = im; done++; if (onProgress) onProgress(done, total); res(); };
      im.onerror = () => { console.warn('img fail', src); done++; if (onProgress) onProgress(done, total); res(); };
      im.src = src;
    })));
  }

  // hero sprite variants per armor set (cape recolor + body tint), built offscreen
  const HERO_VAR = {};
  const HERO_SIL = {};
  const HERO_RIM = {};
  function buildHeroVariants() {
    const src = IMG['assets/hero.png']; if (!src) return;
    // dash afterimage silhouettes (teal dash / crimson swap-dash) + warm rim-light silhouettes
    for (const [k, col] of [['teal', [77, 227, 210]], ['crimson', [212, 60, 60]], ['rim', [255, 138, 104]]]) {
      const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
      const x = c.getContext('2d'); x.drawImage(src, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 20) { a[i + 3] = 0; continue; } a[i] = col[0]; a[i + 1] = col[1]; a[i + 2] = col[2]; }
      x.putImageData(d, 0, 0); HERO_SIL[k] = c;
      if (k === 'rim') HERO_RIM._src = c;
    }
    const variants = {
      basic: { cape: [118, 34, 30], mul: [1.0, 1.0, 1.0], add: [0, 0, 0] },
      assassin: { cape: [22, 58, 70], mul: [0.78, 0.84, 0.92], add: [0, 6, 10] },
      heavy: { cape: [92, 98, 112], mul: [1.16, 1.18, 1.22], add: [10, 12, 16] },
      blood: { cape: [160, 26, 26], mul: [1.02, 0.9, 0.9], add: [12, 0, 0] },
      dawn: { cape: [30, 118, 120], mul: [1.02, 1.1, 1.12], add: [0, 14, 16] },
    };
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    for (const k in variants) {
      x.clearRect(0, 0, c.width, c.height);
      x.drawImage(src, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), a = d.data, v = variants[k];
      for (let i = 0; i < a.length; i += 4) {
        if (a[i + 3] < 20) continue;
        const r = a[i], g = a[i + 1], b = a[i + 2];
        const lum = 0.3 * r + 0.59 * g + 0.11 * b;
        if (r > g * 1.32 && r > b * 1.28 && r > 42) {
          // cape / red cloth → recolor by luminance
          const t = clamp(lum / 110, 0.35, 1.5);
          a[i] = clamp(v.cape[0] * t * 1.1, 0, 255);
          a[i + 1] = clamp(v.cape[1] * t * 1.05, 0, 255);
          a[i + 2] = clamp(v.cape[2] * t * 1.05, 0, 255);
        } else {
          a[i] = clamp(r * v.mul[0] + v.add[0], 0, 255);
          a[i + 1] = clamp(g * v.mul[1] + v.add[1], 0, 255);
          a[i + 2] = clamp(b * v.mul[2] + v.add[2], 0, 255);
        }
      }
      x.putImageData(d, 0, 0);
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
      o.getContext('2d').drawImage(c, 0, 0);
      HERO_VAR[k] = o;
      if (HERO_RIM._src) { const r = document.createElement('canvas'); r.width = c.width; r.height = c.height; r.getContext('2d').drawImage(HERO_RIM._src, 0, 0); HERO_RIM[k] = r; }
    }
  }

  // tinted silhouette cache (rim light on enemies / bosses / NPCs)
  const SIL_CACHE = {};
  function getSil(src, rgb) {
    const key = src + '|' + rgb.join(',');
    if (SIL_CACHE[key]) return SIL_CACHE[key];
    const im = IMG[src]; if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    try {
      const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 16) { a[i + 3] = 0; continue; } a[i] = rgb[0]; a[i + 1] = rgb[1]; a[i + 2] = rgb[2]; }
      x.putImageData(d, 0, 0);
    } catch (e) { return null; }
    SIL_CACHE[key] = c; return c;
  }

  // ---------------------------------------------------------- save / meta
  const SAVE_KEY = 'bms_meta_v1';
  let meta = null;
  function defaultMeta() {
    return {
      v: 1, regressions: 0, ash: 0, unlockedWeapons: ['w0', 'w1'], startWeapon: 'w0', startWeapon2: 'w1', enhance: 0,
      designs: { weapon: [], armor: [] },
      // v1.4.8 — 방어구 제작서 16종(4세트 × 4파츠 = 'set:part') · armorCraftedParts 제작 완료 파츠 목록 · armorCrafted[set] = 제작한 파츠 수(호환용 미러)
      armorCrafted: { assassin: 0, heavy: 0, blood: 0, dawn: 0 }, armorCraftedParts: [], activeArmor: 'basic',
      // v1.4.7 — 유물 기억하기: discoveredRelics(판 중 한 번이라도 획득한 유물) · unlockedRelics(파편으로 영구 해금) · startRelic(시작 유물 1슬롯)
      discoveredRelics: [], unlockedRelics: [], startRelic: null,
      passives: { hp: 0, atk: 0, aspd: 0, crit: 0, slot7: 0, dash: 0, mp: 0, swap: 0, greed: 0, focus: 0 },
      // v1.4.0 — 스킬 트리(5갈래 × 6단 50노드) + SP 경제: meta.sp = 보유 SP, meta.spBought = 지금까지 구매한 SP 누계(가격 곡선용)
      tree: { nodes: {} }, sp: 0, spBought: 0,
      bloodstone: 0, grade: { weapons: {}, armor: {} }, truths: [],
      // v1.3.0 — 보스별 "실제 도달 횟수" (1~4 막 보스 + m1~m4 중간보스). 보스 대사는 총 회귀 횟수가 아니라 이 값으로 바뀐다.
      bossReach: { 1: 0, 2: 0, 3: 0, 4: 0, m1: 0, m2: 0, m3: 0, m4: 0 },
      stats: { kills: 0, deaths: 0, bestAct: 0, bossKills: 0, ending: false, runs: 0 },
      flags: { openingSeen: false },
    };
  }
  function loadMeta() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      const rawSaved = raw ? JSON.parse(raw) : null;
      meta = rawSaved ? Object.assign(defaultMeta(), rawSaved) : defaultMeta();
      if (!meta.designs) meta.designs = { weapon: [], armor: [] };
      if (!meta.stats) meta.stats = defaultMeta().stats;
      meta.passives = Object.assign(defaultMeta().passives, meta.passives || {});
      // v1.4.0 — 스킬 트리 초기화 · 구 세이브 이관 · 레거시 패시브 미러
      if (!meta.tree || typeof meta.tree !== 'object') meta.tree = { nodes: {} };
      if (!meta.tree.nodes || typeof meta.tree.nodes !== 'object') meta.tree.nodes = {};
      if (typeof meta.sp !== 'number') meta.sp = 0;
      if (typeof meta.spBought !== 'number') meta.spBought = 0;
      migrateLegacyPassives();
      meta.grade = Object.assign({ weapons: {}, armor: {} }, meta.grade || {});
      if (!meta.truths) meta.truths = [];
      meta.bloodstone = meta.bloodstone || 0;
      if (meta.enhance == null) meta.enhance = 0;
      meta.bossReach = Object.assign(defaultMeta().bossReach, meta.bossReach || {});   // v1.3.0 구 저장 호환: 보스별 도달 횟수
      for (const k in defaultMeta().bossReach) if (typeof meta.bossReach[k] !== 'number') meta.bossReach[k] = 0;
      // v1.4.5 — 출발 무기 2슬롯(meta.startWeapon · meta.startWeapon2): 구 세이브는 startWeapon 기준으로 보조 무기를 채우고, 같은 무기가 겹치지 않게 고친다
      if (!meta.startWeapon || !WEAPONS.some(w => w.id === meta.startWeapon)) meta.startWeapon = 'w0';
      if (!meta.startWeapon2 || meta.startWeapon2 === meta.startWeapon || !WEAPONS.some(w => w.id === meta.startWeapon2)) meta.startWeapon2 = meta.startWeapon === 'w1' ? 'w0' : 'w1';
      // v1.4.7 — 유물 기억하기 이관: 구 세이브 relicUnlocked → discoveredRelics + unlockedRelics (시작 유물 1슬롯 유지)
      migrateRelicMemory();
      // v1.4.8 — 방어구 제작서 파츠별 분리 이관: 옛 세트 설계도 → 파츠 설계도 4장 · armorCrafted[n] → 0..n-1 파츠 제작 완료
      // (구세이브 판별: 저장된 원본 JSON 에 armorCraftedParts 키가 아예 없으면 구세이브 · defaultMeta 의 [] 가 메워지므로 raw 로 판정)
      migrateArmorParts(!(rawSaved && Array.isArray(rawSaved.armorCraftedParts)));
    } catch (e) { meta = defaultMeta(); }
  }
  // ---------------------------------------------------------- v1.4.8 armor part blueprints (4세트 × 4파츠 = 16종)
  const ARMOR_SET_IDS = ['assassin', 'heavy', 'blood', 'dawn'];
  const ARMOR_PART_KEY_RE = /^(assassin|heavy|blood|dawn):([0-3])$/;
  function armorPartKey(setId, part) { return setId + ':' + part; }
  function armorPartName(setId, part) { const a = ARMORS.find(x => x.id === setId); return (a ? a.name : setId) + ' ' + ARMOR_PARTS[part]; }
  function armorHasPartDesign(setId, part) { return setId === 'basic' || meta.designs.armor.includes(armorPartKey(setId, part)); }
  function armorIsPartCrafted(setId, part) { return setId === 'basic' || (meta.armorCraftedParts || []).includes(armorPartKey(setId, part)); }
  function armorCraftedCount(setId) { return setId === 'basic' ? 4 : (meta.armorCraftedParts || []).filter(k => k.indexOf(setId + ':') === 0).length; }
  function armorDesignCount(setId) { return setId === 'basic' ? 4 : (meta.designs.armor || []).filter(k => k.indexOf(setId + ':') === 0).length; }
  function addArmorPartDesign(setId, part) { const k = armorPartKey(setId, part); if (!meta.designs.armor.includes(k)) meta.designs.armor.push(k); return k; }
  // 아직 설계도가 없는(미발견 · 미제작) 방어구 파츠 목록 — 상자·보스·제단 보상은 이 중에서 1파츠씩 나온다
  function lockedArmorParts() {
    const out = [];
    for (const a of ARMORS) {
      if (a.id === 'basic') continue;
      for (let p = 0; p < 4; p++) {
        if (!armorHasPartDesign(a.id, p) && !armorIsPartCrafted(a.id, p)) out.push({ armor: a, part: p, key: armorPartKey(a.id, p), name: a.name + ' ' + ARMOR_PARTS[p] });
      }
    }
    return out;
  }
  // v1.4.8 — 방어구 제작서 1파츠를 뽑는다 (아직 없는 파츠 중 무작위 · 다 모으면 null) · commit === false 면 기록하지 않고 후보만 뽑는다
  function rollArmorPartDesignItem(commit) {
    const locked = lockedArmorParts();
    if (!locked.length) return null;
    const pick = choice(locked);
    if (commit !== false) addArmorPartDesign(pick.armor.id, pick.part);
    return { kind: 'bprint', armor: pick.armor, part: pick.part };
  }
  function armorPartLabel(a, part) { return (a ? a.name : '?') + ' ' + (ARMOR_PARTS[part] || ''); }
  function migrateArmorParts(legacyCounts) {
    if (!meta || typeof meta !== 'object') return;
    if (!meta.designs || typeof meta.designs !== 'object') meta.designs = { weapon: [], armor: [] };
    if (!Array.isArray(meta.designs.weapon)) meta.designs.weapon = [];
    if (!Array.isArray(meta.designs.armor)) meta.designs.armor = [];
    const des = [];
    for (const e of meta.designs.armor) {
      if (typeof e !== 'string') continue;
      if (ARMOR_SET_IDS.includes(e)) { for (let p = 0; p < 4; p++) { const k = armorPartKey(e, p); if (!des.includes(k)) des.push(k); } }
      else if (ARMOR_PART_KEY_RE.test(e) && !des.includes(e)) des.push(e);
    }
    meta.designs.armor = des;
    if (!meta.armorCrafted || typeof meta.armorCrafted !== 'object') meta.armorCrafted = {};
    // v1.4.8 — armorCraftedParts(신 세이브)가 있으면 그 목록이 진본(순서 무관 제작: 예) blood:2만 제작).
    // 없던 구 세이브에서만 armorCrafted[id]=n 을 '0..n-1 파츠 제작 완료'로 풀어준다.
    const parts = (!legacyCounts && Array.isArray(meta.armorCraftedParts)) ? meta.armorCraftedParts.filter(k => typeof k === 'string' && ARMOR_PART_KEY_RE.test(k)) : [];
    for (const id of ARMOR_SET_IDS) {
      if (legacyCounts) {
        const n = Math.max(0, Math.min(4, Math.floor(Number(meta.armorCrafted[id]) || 0)));
        for (let p = 0; p < n; p++) { const k = armorPartKey(id, p); if (!parts.includes(k)) parts.push(k); }
      }
      meta.armorCrafted[id] = parts.filter(k => k.indexOf(id + ':') === 0).length;
    }
    meta.armorCraftedParts = [...new Set(parts)];
    // 제작된 파츠에는 설계도를 보장한다 (구 세이브가 설계도 없이 제작했을 리는 없지만 안전하게)
    for (const k of meta.armorCraftedParts) { if (!meta.designs.armor.includes(k)) meta.designs.armor.push(k); }
    if (!ARMOR_SET_IDS.includes(meta.activeArmor)) meta.activeArmor = 'basic';
    if (meta.activeArmor !== 'basic' && !(meta.armorCrafted[meta.activeArmor] > 0)) meta.activeArmor = 'basic';
  }
  // v1.4.7 — 구 세이브의 relicUnlocked 는 '발견해서 해금해 둔 유물' 목록이었다: 발견(discoveredRelics)과 영구 해금(unlockedRelics)으로 나눠 옮긴다
  function migrateRelicMemory() {
    const ints = (arr) => (Array.isArray(arr) ? arr : []).map(Number).filter(i => Number.isInteger(i) && i >= 0 && i < RELICS.length);
    const legacy = Array.isArray(meta.relicUnlocked) ? ints(meta.relicUnlocked) : [];
    const discovered = ints(meta.discoveredRelics), unlocked = ints(meta.unlockedRelics);
    for (const i of legacy) { if (!discovered.includes(i)) discovered.push(i); if (!unlocked.includes(i)) unlocked.push(i); }
    meta.discoveredRelics = [...new Set(discovered)];
    meta.unlockedRelics = [...new Set(unlocked.filter(i => meta.discoveredRelics.includes(i)))];
    delete meta.relicUnlocked;
    if (meta.startRelic == null || !meta.unlockedRelics.includes(meta.startRelic)) meta.startRelic = null;
  }
  let saveT = 0;
  function saveMeta() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(meta)); } catch (e) { }
  }

  // ---------------------------------------------------------- v1.4.0 skill tree helpers
  // SP economy: buy SP with memory fragments on a rising curve; investing spends SP; RESET refunds every invested SP.
  function skTreeNodes() { return (meta && meta.tree && meta.tree.nodes) || {}; }
  function sk(id) { const n = SKILL_TREE_NODE[id]; if (!n) return 0; return clamp(skTreeNodes()[id] || 0, 0, n.max); }
  function skVal(key) { let s = 0; const arr = SK_FX_INDEX[key]; if (!arr) return 0; for (const n of arr) { const lv = sk(n.id); if (lv > 0) s += lv * n.fx[key]; } return s; }
  function skOwned(id) { return sk(id) > 0; }
  // a node is unlocked when it has no prerequisite, or ANY of its listed prerequisites (parent OR adjacent-branch chain) is owned;
  // an awakening node additionally needs its capstone (tier 5) at max level.
  function skUnlocked(id) {
    const n = SKILL_TREE_NODE[id]; if (!n) return false;
    if (!n.req || !n.req.length) return true;
    let any = false; for (const r of n.req) { if (skOwned(r)) { any = true; break; } }
    if (!any) return false;
    if (n.awaken) { const cap = SKILL_TREE_NODE[n.req[0]]; if (cap && sk(cap.id) < cap.max) return false; }
    return true;
  }
  function skInvestedSp() { let t = 0; for (const n of SKILL_TREE.nodes) t += sk(n.id) * n.sp; return t; }
  function skInvestedCount() { let t = 0; for (const n of SKILL_TREE.nodes) t += sk(n.id); return t; }
  function skNextSpCost() { return spBuyCost(meta.spBought || 0); }
  function skBuySp(n) {
    let bought = 0; n = n || 1;
    for (let i = 0; i < n; i++) {
      const c = skNextSpCost();
      if (meta.ash < c) break;
      meta.ash -= c; meta.sp = (meta.sp || 0) + 1; meta.spBought = (meta.spBought || 0) + 1; bought++;
    }
    if (bought) { saveMeta(); hudDirty = true; }
    return bought;
  }
  function skCanInvest(id) {
    const n = SKILL_TREE_NODE[id]; if (!n) return false;
    if (!skUnlocked(id)) return false;
    if (sk(id) >= n.max) return false;
    return (meta.sp || 0) >= n.sp;
  }
  function skInvest(id) {
    const n = SKILL_TREE_NODE[id]; if (!n) return false;
    if (!skUnlocked(id) || sk(id) >= n.max) return false;
    if ((meta.sp || 0) < n.sp) return false;
    meta.sp -= n.sp; meta.tree.nodes[id] = sk(id) + 1;
    syncLegacyMirror(); recalcStats(); saveMeta(); hudDirty = true;
    return true;
  }
  // RESET: every invested SP comes back to unspent SP (bought SP never disappears — only the node levels clear)
  function skReset() {
    const refund = skInvestedSp();
    meta.tree.nodes = {}; meta.sp = (meta.sp || 0) + refund;
    syncLegacyMirror(); recalcStats(); saveMeta(); hudDirty = true;
    return refund;
  }
  // legacy mirror: meta.passives[legacyId] always equals the level of its mapped tree node (old APIs / old saves)
  function syncLegacyMirror() {
    if (!meta.passives) meta.passives = defaultMeta().passives;
    for (const k in SKILL_TREE.legacyMap) { const nid = SKILL_TREE.legacyMap[k]; meta.passives[k] = sk(nid); }
  }
  // v1.4.0 save migration: old PASSIVES levels move into their mapped tree nodes; surplus or unknown levels are refunded as SP
  function migrateLegacyPassives() {
    if (!meta.passives) meta.passives = {};
    if (!meta.tree.nodes) meta.tree.nodes = {};
    let refund = 0;
    for (const k in meta.passives) {
      const lv = Math.max(0, meta.passives[k] | 0); if (!lv) continue;
      const nid = SKILL_TREE.legacyMap[k];
      if (!nid) { refund += lv; meta.passives[k] = 0; continue; }   // unknown legacy passive → equivalent SP refunded
      const n = SKILL_TREE_NODE[nid];
      const cur = meta.tree.nodes[nid] || 0;
      if (cur < lv) {
        const put = Math.min(n.max, lv) - cur;
        if (put > 0) meta.tree.nodes[nid] = cur + put;
        const extra = lv - Math.min(n.max, lv);
        if (extra > 0) refund += extra;   // legacy level beyond the node's max → equivalent SP refunded
      }
    }
    if (refund > 0) meta.sp = (meta.sp || 0) + refund;
    syncLegacyMirror();
  }

  // ---------------------------------------------------------- layout
  // The game is always landscape: on a portrait phone the whole #frame is turned 90deg so it
  // fills the screen with no letterbox and no rotate hint. World coordinates stay 360 units tall;
  // the canvas backing store is rendered at device-pixel resolution (2x..3.5x) for crisp output.
  let isRotated = false, renderScale = 2;
  function layout() {
    const sw = window.innerWidth, sh = window.innerHeight;
    const portrait = sh > sw;
    isRotated = portrait;
    frame.classList.toggle('rotated', portrait);
    let fw = portrait ? sh : sw, fh = portrait ? sw : sh;
    const asp = clamp(fw / fh, 1.25, 2.4);
    W = Math.round(360 * asp / 2) * 2; H = 360;
    if (fw / fh > asp) fw = fh * asp; else if (fw / fh < asp) fh = fw / asp;
    frame.style.width = Math.floor(fw) + 'px'; frame.style.height = Math.floor(fh) + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    renderScale = Math.min(3.5, Math.max(2, (fh * dpr) / 360));
    cv.width = Math.round(W * renderScale); cv.height = Math.round(H * renderScale);
    ctx.imageSmoothingEnabled = false;
  }
  // screen-space vector -> frame-local vector (undoes the 90deg clockwise portrait rotation)
  function rotateDelta(sx, sy) { return isRotated ? { x: sy, y: -sx } : { x: sx, y: sy }; }
  function frameLocalDelta(clientX, clientY) {
    const fr = frame.getBoundingClientRect();
    const sx = clientX - (fr.left + fr.width / 2), sy = clientY - (fr.top + fr.height / 2);
    return rotateDelta(sx, sy);
  }

  // ---------------------------------------------------------- audio engine (v0.8 dark-gothic synth: BGM + SFX)
  // Dark fantasy soundscape: C# Phrygian / D harmonic minor / A Phrygian.  No bright square blips:
  //   BGM  = low-passed saw-string ostinato · pipe-organ chords · inharmonic cathedral bells ·
  //          choir pads · war drums / timpani · low brass braams · howling wind drone, through a
  //          convolution reverb (synthetic stone-cathedral impulse) + compressor.
  //   SFX  = low-mid filtered noise sweeps, inharmonic metal clangs, sub-bass thuds, stone clicks.
  let AC = null, audio = null, BGM_WANT = null;
  const BGM_TRACKS = ['village', 'temple', 'combat', 'boss', 'eclipse'];
  const BGM_META = {
    village: { key: 'D natural minor', root: 38, bpm: 50, layers: ['wind drone', 'ash pad', 'sparse cathedral bells', 'far heartbeat drum'] },
    temple: { key: 'A Phrygian', root: 45, bpm: 46, layers: ['hollow wind', 'pipe-organ pedal', 'choir swell', 'distant bells'] },
    combat: { key: 'C# Phrygian (act roots C#/D/C/B)', root: 37, bpm: 100, layers: ['low string ostinato 16ths', 'war drums', 'dark pad', 'low brass braam'] },
    boss: { key: 'D harmonic minor', root: 38, bpm: 112, layers: ['pipe organ chords', 'choir', 'timpani + war drums', 'cathedral bell', 'brass braam'] },
    eclipse: { key: 'D harmonic minor', root: 38, bpm: 124, layers: ['pipe organ lead melody', 'full organ chords + pedal', 'choir', '16th war-drum drive', 'brass + bells'] },
  };
  const SFX_KINDS = ['slash', 'hit', 'crit', 'boom', 'die', 'hurt', 'jump', 'dash', 'q', 'swap', 'ui', 'clang', 'parry', 'crumble', 'lever', 'crate', 'soul_free', 'bind', 'step', 'land'];

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function makeReverbIR(sec, decay) {
    const sr = AC.sampleRate, len = Math.max(1, Math.floor(sr * sec));
    const buf = AC.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        const n = Math.random() * 2 - 1; lp += (n - lp) * 0.22;   // darkened tail — stone nave, not a bright plate
        d[i] = lp * env * 1.6;
      }
    }
    return buf;
  }
  function makeNoiseBuf() {
    const sr = AC.sampleRate, len = Math.floor(sr * 2);
    const buf = AC.createBuffer(1, len, sr); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function initAudio() {
    if (AC) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) { AC = null; return; }
      AC = new C();
      const master = AC.createGain(); master.gain.value = 0.8;
      const comp = AC.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.24;
      const analyser = AC.createAnalyser(); analyser.fftSize = 2048;
      master.connect(comp); comp.connect(analyser); analyser.connect(AC.destination);
      const music = AC.createGain(); music.gain.value = 0.55; music.connect(master);
      const sfxBus = AC.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
      // v1.3.2 — heavy weapon SFX bus: soft tanh saturation (WaveShaper) before the SFX bus, so stacked sub/steel layers thicken instead of clipping
      const heavy = AC.createGain(); heavy.gain.value = 0.95;
      const satIn = AC.createGain(); satIn.gain.value = 1.12;
      const shaper = AC.createWaveShaper(); shaper.curve = makeSatCurve(1.7); shaper.oversample = '2x';
      heavy.connect(satIn); satIn.connect(shaper); shaper.connect(sfxBus);
      const conv = AC.createConvolver(); conv.buffer = makeReverbIR(2.4, 2.6);
      const wet = AC.createGain(); wet.gain.value = 0.55; conv.connect(wet); wet.connect(master);
      const revSend = AC.createGain(); revSend.gain.value = 1.0; revSend.connect(conv);
      audio = { master, comp, analyser, music, sfxBus, heavy, satIn, shaper, conv, wet, revSend, noiseBuf: makeNoiseBuf(),
        bgm: null, bgmAct: 0, step: 0, nextT: 0, timer: null, layer: null, layerG: null,
        voices: 0, sfxCount: 0, noteCount: 0, lastSfx: null, lastSfxGroup: null,
        metalCount: 0, subCount: 0, bodyCount: 0, clashCount: 0, groupCount: {},
        levels: { master: 0.8, music: 0.55, sfx: 0.9, reverbSend: 1.0, reverbWet: 0.55, compThreshold: -14, compRatio: 5, heavy: 0.95, satDrive: 1.7 } };
      if (BGM_WANT) { const w = BGM_WANT; BGM_WANT = null; setBgm(w.name, w.act); }
    } catch (e) { AC = null; audio = null; }
  }

  // ---- voice bookkeeping
  function voice(osc, endT) {
    if (!audio) return;
    audio.voices++;
    try {
      osc.onended = () => { audio && audio.voices--; try { osc.disconnect(); } catch (e) { } };
    } catch (e) { }
  }
  function adsr(g, t, a, d, peak, sus, dur, rel) {
    const p = g.gain, pk = Math.max(0.0003, peak), sp = Math.max(0.0003, peak * sus);
    p.setValueAtTime(0.0001, t);
    p.exponentialRampToValueAtTime(pk, t + Math.max(0.003, a));
    p.exponentialRampToValueAtTime(sp, t + Math.max(a + 0.004, a + d));
    p.setValueAtTime(sp, t + Math.max(a + d, dur));
    p.exponentialRampToValueAtTime(0.0001, t + Math.max(a + d, dur) + rel);
  }
  function musicBusOut(g, send) {
    g.connect(audio.music);
    if (send) { const s = AC.createGain(); s.gain.value = send; g.connect(s); s.connect(audio.revSend); }
  }

  // ---- BGM instruments
  function lowString(t, midi, dur, vel) {   // bowed low string (detuned saw pair → lowpass)
    const f = mtof(midi);
    const o1 = AC.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f; o1.detune.value = -7;
    const o2 = AC.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f; o2.detune.value = 8;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(1300, 320 + f * 3.0); lp.Q.value = 1.1;
    const g = AC.createGain();
    o1.connect(lp); o2.connect(lp); lp.connect(g); musicBusOut(g, 0.55);
    adsr(g, t, 0.012, 0.12, 0.15 * vel, 0.38, dur, 0.12);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.25); o2.stop(t + dur + 0.25);
    voice(o1); voice(o2);
  }
  function organ(t, midi, dur, vel) {      // pipe organ: saw fundamental + triangle octave/fifth partials
    const f = mtof(midi);
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(3000, 800 + f * 3.6); lp.Q.value = 0.6;
    const g = AC.createGain(); lp.connect(g); musicBusOut(g, 0.8);
    const parts = [[1, 1.0, 'sawtooth'], [2, 0.55, 'triangle'], [3, 0.28, 'triangle'], [4, 0.20, 'triangle'], [6, 0.09, 'triangle']];
    for (const [h, amp, type] of parts) {
      if (f * h > 6500) continue;
      const o = AC.createOscillator(); o.type = type; o.frequency.value = f * h; o.detune.value = (h % 2 ? 4 : -5);
      const pg = AC.createGain(); pg.gain.value = amp;
      o.connect(pg); pg.connect(lp); o.start(t); o.stop(t + dur + 0.6);
      voice(o);
    }
    adsr(g, t, 0.04, 0.18, 0.055 * vel, 0.82, dur, 0.4);
  }
  function bell(t, midi, dur, vel) {       // cathedral bell: inharmonic partial stack incl. hum tone (0.5×)
    const f = mtof(midi);
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = 0.4;
    const g = AC.createGain(); lp.connect(g); musicBusOut(g, 1.0);
    const ratios = [0.5, 1.0, 1.19, 1.56, 2.0, 2.74, 3.0, 3.76, 4.07];
    ratios.forEach((r, i) => {
      const o = AC.createOscillator(); o.type = 'sine'; o.frequency.value = f * r;
      const og = AC.createGain(); const amp = (0.30 / (1 + i * 0.85)) * vel;
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(Math.max(0.0002, amp), t + 0.006 + i * 0.002);
      og.gain.exponentialRampToValueAtTime(0.0001, t + dur * (1 - i * 0.055));
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.1);
      voice(o);
    });
  }
  function warDrum(t, vel, deep) {         // timpani / war drum: pitched sine drop + low skin noise
    const o = AC.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(deep ? 86 : 112, t);
    o.frequency.exponentialRampToValueAtTime(deep ? 30 : 43, t + (deep ? 0.28 : 0.16));
    const g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.42 * vel, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + (deep ? 0.55 : 0.26));
    o.connect(g); musicBusOut(g, 0.5); o.start(t); o.stop(t + 0.7); voice(o);
    const s = AC.createBufferSource(); s.buffer = audio.noiseBuf; s.loop = true;
    const nf = AC.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = deep ? 200 : 340;
    const ng = AC.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.20 * vel, t + 0.004); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    s.connect(nf); nf.connect(ng); musicBusOut(ng, 0.3); s.start(t, Math.random()); s.stop(t + 0.2);
  }
  function brassBraam(t, midi, dur, vel) { // low brass swell: saw pair with opening lowpass
    const f = mtof(midi);
    const o1 = AC.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f; o1.detune.value = -6;
    const o2 = AC.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f; o2.detune.value = 7;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.0;
    lp.frequency.setValueAtTime(150, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.16); lp.frequency.exponentialRampToValueAtTime(240, t + Math.max(0.4, dur));
    const g = AC.createGain(); adsr(g, t, 0.05, 0.18, 0.14 * vel, 0.55, dur, 0.4);
    o1.connect(lp); o2.connect(lp); lp.connect(g); musicBusOut(g, 0.7);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.55); o2.stop(t + dur + 0.55);
    voice(o1); voice(o2);
  }
  function choir(t, midi, dur, vel) {      // dark choir pad: vibrato saw → bandpass formant
    const f = mtof(midi);
    const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const lfo = AC.createOscillator(); lfo.frequency.value = 4.4; const lg = AC.createGain(); lg.gain.value = 5; lfo.connect(lg); lg.connect(o.detune);
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(1150, f * 2.3); bp.Q.value = 1.3;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    const g = AC.createGain(); adsr(g, t, 0.32, 0.5, 0.075 * vel, 0.85, dur, 0.7);
    o.connect(bp); bp.connect(lp); lp.connect(g); musicBusOut(g, 0.9);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.95); lfo.stop(t + dur + 0.95);
    voice(o);
  }
  function darkPad(t, notes, dur, vel) {   // ash-grey drone pad (lowpassed detuned saws)
    for (const m of notes) {
      const f = mtof(m);
      const o1 = AC.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f; o1.detune.value = -9;
      const o2 = AC.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 1.003; o2.detune.value = 5;
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(700, 220 + f * 2.4); lp.Q.value = 0.5;
      const g = AC.createGain(); adsr(g, t, Math.min(1.6, dur * 0.3), dur * 0.3, 0.075 * vel, 0.8, dur, 1.2);
      o1.connect(lp); o2.connect(lp); lp.connect(g); musicBusOut(g, 0.8);
      o1.start(t); o2.start(t); o1.stop(t + dur + 1.5); o2.stop(t + dur + 1.5);
      voice(o1); voice(o2);
    }
  }
  function windLayer(level) {              // howling wind: looped noise → resonant lowpass with wandering LFOs
    if (audio.layer) { try { audio.layer.stop(); } catch (e) { } audio.layer = null; }
    if (!AC) return;
    const s = AC.createBufferSource(); s.buffer = audio.noiseBuf; s.loop = true;
    const bp = AC.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 320; bp.Q.value = 2.2;
    const lfo = AC.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.07;
    const lg = AC.createGain(); lg.gain.value = 150; lfo.connect(lg); lg.connect(bp.frequency);
    const lfo2 = AC.createOscillator(); lfo2.type = 'sine'; lfo2.frequency.value = 0.115;
    const g = AC.createGain(); g.gain.value = level;
    const l2g = AC.createGain(); l2g.gain.value = level * 0.5; lfo2.connect(l2g); l2g.connect(g.gain);
    s.connect(bp); bp.connect(g); musicBusOut(g, 0.4);
    s.start(); lfo.start(); lfo2.start();
    audio.layer = s; audio.layerG = g;
  }

  // ---- BGM compositions (step fn(t, i, stepDur)) — every theme stays in a dark minor / Phrygian mode
  function bgmVillage(t, i, sd) {          // 폐허 마을: 쓸쓸한 바람 + 잿빛 드론 + 드문드문 무거운 종소리
    if (i === 0) { darkPad(t, [38, 45, 53], sd * 32, 0.75); lowString(t, 38, sd * 14, 0.45); }
    if (i === 16) { darkPad(t, [38, 44, 50], sd * 16, 0.5); }        // b6 colour (Ab) — hollow
    const bells = { 2: [50, 5.6, 0.62], 10: [57, 4.6, 0.48], 19: [53, 5.2, 0.55], 27: [45, 6.0, 0.6] };
    if (bells[i]) bell(t, bells[i][0], bells[i][1], bells[i][2]);
    if (i === 8) warDrum(t, 0.22, true);
    if (i === 10) warDrum(t, 0.13, true);
    if (i === 24) { lowString(t, 36, sd * 6, 0.3); }
  }
  function bgmTemple(t, i, sd) {           // 기억의 신전: A 프리지안 오르간 페달 + 합창 스웰 + 먼 종
    if (i === 0) { organ(t, 33, sd * 30, 0.55); organ(t, 45, sd * 30, 0.32); darkPad(t, [45, 52], sd * 32, 0.45); }
    if (i === 16) { choir(t, 57, sd * 14, 0.55); choir(t, 60, sd * 14, 0.32); }
    const bells = { 4: [57, 5.0, 0.5], 13: [52, 4.2, 0.42], 20: [53, 5.2, 0.52], 28: [50, 5.6, 0.46] };
    if (bells[i]) bell(t, bells[i][0], bells[i][1], bells[i][2]);
    if (i === 9) warDrum(t, 0.16, true);
    if (i === 11) warDrum(t, 0.1, true);
    if (i === 6) lowString(t, 45, sd * 3, 0.3);
  }
  const COMBAT_OST = [0, 0, 12, 0, 0, 1, 0, 0, 0, 0, 12, 0, 3, 0, 1, 0];   // Phrygian b2 (semitone 1) ostinato
  function bgmCombat(t, i, sd) {           // 성채 1~4막: 저음 현악 오스티나토 + 전쟁 북
    const root = [0, 37, 38, 36, 35][audio.bgmAct || 1] || 37;   // act1 C#2, act2 D2, act3 C2, act4 B1
    const j = i % 16;
    lowString(t, root + COMBAT_OST[j], sd * 0.95, j % 4 === 0 ? 1.0 : 0.62);
    if (j === 0) lowString(t, root + 12, sd * 3.6, 0.5);
    if (j === 0 && (i % 32 === 0)) brassBraam(t, root + 12, sd * 10, 0.55);
    if (j === 0) darkPad(t, [root + 12, root + 19, root + 24], sd * 16, 0.5);
    if (j === 8) darkPad(t, [root + 12, root + 15, root + 19], sd * 16, 0.42);
    if (j === 0) warDrum(t, 0.95, true);
    if (j === 8) warDrum(t, 0.75, false);
    if (j === 4 || j === 12) warDrum(t, 0.48, false);
    if (j === 14) warDrum(t, 0.36, false);
    if (j === 6) bell(t, root + 24, 1.8, 0.26);
  }
  const BOSS_CHORDS = [[50, 57, 62, 65], [46, 53, 58, 62], [45, 52, 57, 61], [50, 57, 62, 65]];   // Dm · Bb · A(M) · Dm
  function bgmBoss(t, i, sd) {             // 보스전: 파이프오르간 합주 + 합창 + 팀파니 + 대성당 종
    const bar = Math.floor(i / 8) % 4;
    if (i % 8 === 0) {
      const ch = BOSS_CHORDS[bar];
      for (const m of ch) organ(t, m, sd * 7.6, 0.95);
      organ(t, ch[0] - 12, sd * 7.8, 0.7);                       // pedal
      if (bar % 2 === 0) choir(t, ch[2], sd * 15, 0.6);
      brassBraam(t, ch[0] - 12, sd * 8, 0.6);
    }
    if (i === 0) bell(t, 50, 5.0, 0.75);
    if (i === 16) bell(t, 45, 4.0, 0.55);
    if (i % 4 === 0) lowString(t, 38 + (bar === 2 ? 0 : 0), sd * 2.2, 0.7);
    if (i % 16 === 0) warDrum(t, 1.0, true);
    if (i % 8 === 0) warDrum(t, 0.8, false);
    if (i % 4 === 2) warDrum(t, 0.42, false);
    if (i % 16 === 14 || i % 16 === 15) warDrum(t, i % 16 === 14 ? 0.5 : 0.66, false);
  }
  const ECLIPSE_MELODY = [74, 0, 73, 74, 0, 77, 76, 74, 73, 0, 70, 69, 0, 73, 74, 0, 74, 0, 76, 77, 0, 76, 74, 73, 0, 70, 69, 70, 73, 0, 69, 0];
  function bgmEclipse(t, i, sd) {          // 월식의 군주: 오르간 리드 멜로디 + 풀 오케스트라
    const bar = Math.floor(i / 8) % 4;
    if (i % 8 === 0) {
      const ch = BOSS_CHORDS[bar];
      for (const m of ch) organ(t, m, sd * 7.6, 1.0);
      organ(t, ch[0] - 12, sd * 7.8, 0.8);
      organ(t, ch[3] + 12, sd * 7.6, 0.5);
      choir(t, ch[2], sd * 15, 0.72);
      choir(t, ch[3], sd * 15, 0.5);
      brassBraam(t, ch[0] - 12, sd * 8, 0.78);
    }
    const mel = ECLIPSE_MELODY[i % 32];
    if (mel) { organ(t, mel, sd * 1.7, 0.62); }
    if (i === 0) bell(t, 50, 4.6, 0.85);
    if (i === 16) { bell(t, 45, 3.8, 0.6); bell(t, 62, 2.4, 0.4); }
    if (i % 4 === 0) lowString(t, 38, sd * 2.0, 0.82);
    if (i % 2 === 1) lowString(t, 38 + (i % 8 < 4 ? 0 : 12), sd * 0.9, 0.42);
    if (i % 16 === 0) warDrum(t, 1.0, true);
    if (i % 8 === 0) warDrum(t, 0.85, false);
    if (i % 4 === 2) warDrum(t, 0.5, false);
    if (i % 16 >= 12) warDrum(t, 0.34 + (i % 16) * 0.03, false);
  }
  const BGM = {
    village: { bpm: 50, div: 2, loop: 32, fn: bgmVillage, layer: 0.14 },
    temple: { bpm: 46, div: 2, loop: 32, fn: bgmTemple, layer: 0.09 },
    combat: { bpm: 100, div: 4, loop: 32, fn: bgmCombat, layer: 0.04 },
    boss: { bpm: 112, div: 4, loop: 32, fn: bgmBoss, layer: 0 },
    eclipse: { bpm: 124, div: 4, loop: 32, fn: bgmEclipse, layer: 0 },
  };

  function bgmTick() {
    if (!AC || !audio || !audio.bgm || AC.state !== 'running') return;
    const tr = BGM[audio.bgm]; if (!tr) return;
    const now = AC.currentTime, sd = 60 / tr.bpm / tr.div;
    if (audio.nextT < now - 0.35) audio.nextT = now + 0.08;
    while (audio.nextT < now + 0.3) {
      const i = audio.step % tr.loop;
      try { tr.fn(audio.nextT, i, sd); } catch (e) { }
      audio.noteCount++;
      audio.step++;
      audio.nextT += sd;
    }
  }
  function setBgm(name, act) {
    if (!AC || !audio) { BGM_WANT = { name: name, act: act || 0 }; return; }
    if (audio.bgm === name && (audio.bgmAct || 0) === (act || 0)) return;
    const tr = BGM[name]; if (!tr) return;
    audio.bgm = name; audio.bgmAct = act || 0; audio.step = 0;
    const t = AC.currentTime;
    audio.nextT = t + 0.12;
    const g = audio.music.gain;
    try {
      g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t);
      g.linearRampToValueAtTime(0.0001, t + 0.18); g.setValueAtTime(0.0001, t + 0.18);
      g.exponentialRampToValueAtTime(0.55, t + 0.9);
    } catch (e) { }
    if (tr.layer > 0) windLayer(tr.layer); else if (audio.layer) { try { audio.layer.stop(); } catch (e) { } audio.layer = null; }
    if (!audio.timer) audio.timer = setInterval(bgmTick, 55);
  }
  function stopBgm() {
    if (!audio) { BGM_WANT = null; return; }
    audio.bgm = null; audio.bgmAct = 0;
    if (audio.layer) { try { audio.layer.stop(); } catch (e) { } audio.layer = null; }
  }

  // ---- SFX (v1.3.2): heavy forged-steel palette — inharmonic metallic partials, sub-bass punch,
  //      weighted 180~380Hz body and soft saturation. No bright blip oscillators.
  //   Layers:  sfxSteel  = inharmonic modal partials 1.0 : 1.48 : 2.17 : 2.91 : 3.74 (+ high bright stack)
  //            sfxSub    = 55~115Hz pitch-drop sub punch      (target 32~48Hz)
  //            sfxBody   = 180~380Hz triangle+saw chest body
  //            sfxClash  = gothic steel-on-steel ring (guard block / parry)
  //            sfxSwing/sfxImpact = per weapon-group swing & hit voices (WPN_SFX_GROUP w0~w12)
  const METAL_RATIOS = [1.0, 1.48, 2.17, 2.91, 3.74];              // forged steel inharmonic partials
  const METAL_RATIOS_BRIGHT = [1.0, 1.48, 2.17, 2.91, 3.74, 4.62]; // sharp blade ring (extra upper partial)
  const WPN_SFX_GROUP = { w0: 'sword', w1: 'dagger', w2: 'scythe', w3: 'katana', w4: 'bow', w5: 'rapier', w6: 'greatsword',
    w7: 'chain', w8: 'whip', w9: 'hammer', w10: 'musket', w11: 'gauntlet', w12: 'grimoire' };
  const SFX_GROUPS = ['sword', 'dagger', 'scythe', 'katana', 'bow', 'rapier', 'greatsword', 'chain', 'whip', 'hammer', 'musket', 'gauntlet', 'grimoire'];

  function makeSatCurve(drive) {          // tanh soft-clip curve for stacked heavy layers (prevents hard clipping)
    const n = 1024, c = new Float32Array(n), d = drive || 1.8, k = Math.tanh(d);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(x * d) / k; }
    return c;
  }
  function sfxRoute(g, bus, send) {
    g.connect(bus || audio.sfxBus);
    if (send) { const s = AC.createGain(); s.gain.value = send; g.connect(s); s.connect(audio.revSend); }
  }
  function sfxNoise(t, dur, type, f0, f1, q, peak, bus, send) {
    const s = AC.createBufferSource(); s.buffer = audio.noiseBuf; s.loop = true;
    const f = AC.createBiquadFilter(); f.type = type; f.Q.value = q || 1;
    f.frequency.setValueAtTime(Math.max(30, f0), t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0003, peak), t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); sfxRoute(g, bus, send);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.06);
  }
  function sfxTone(t, type, f0, f1, dur, peak, lpHz, bus, send) {
    const o = AC.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0003, peak), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (lpHz) { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lpHz; lp.Q.value = 0.8; o.connect(lp); lp.connect(g); } else o.connect(g);
    sfxRoute(g, bus, send); o.start(t); o.stop(t + dur + 0.06);
  }
  // v1.4.0 어두운 단조 강철 스택 — A안(낮고 묵직한 215~690Hz 금속 모달) + 감쇠를 짧게 끊은 윗배음.
  //   >1.2kHz '팅팅' 장시간 링잉은 0.07s 이하의 짧은 클릭-배음으로 눌러 담고, 0.5×(1.0·1.48) 저역 모달을 더한다.
  function sfxSteel(t, base, dur, peak, opts) {
    opts = opts || {};
    const ratios = opts.ratios || METAL_RATIOS, send = opts.send == null ? 0.12 : opts.send;
    const bus = opts.bus || audio.heavy;
    const fall = opts.fall || 0.58;                    // upper partials fade much faster / quieter than v1.3.2
    const ring = opts.ring == null ? 0.74 : opts.ring; // total ring shortened from v1.3.2
    const D = dur * ring;
    ratios.forEach((ra, i) => {
      const f = base * ra * (1 + (Math.random() - 0.5) * 0.016);
      if (f > 5200) return;
      const hi = f > 1200;                             // above 1.2kHz → short damped click-partial, no long ring
      const o = AC.createOscillator(); o.type = (i === 0 && opts.body) ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f * 1.012, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
      const d = hi ? Math.min(0.07, D * 0.34) : D * (1 - i * 0.15) + 0.02;
      const g = AC.createGain(); const p = peak * Math.pow(fall, i) * (hi ? 0.40 : 1);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0003, p), t + 0.0025 + i * 0.0012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = opts.q || 2.6;
      o.connect(g); g.connect(bp); sfxRoute(bp, bus, send * (i < 2 ? 1 : 0.28));
      o.start(t); o.stop(t + d + 0.06);
    });
    // 저역 모달(0.5× · 0.74×) — 은은하게 깔리는 강철의 속바닥 (215~690Hz 대역 무게중심)
    if (opts.low !== false) {
      for (let li = 0; li < 2; li++) {
        const lf = base * 0.5 * (li ? 1.48 : 1);
        const o = AC.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(lf * 1.01, t); o.frequency.exponentialRampToValueAtTime(lf, t + 0.05);
        const d = D * (li ? 0.68 : 0.96) + 0.03;
        const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0003, peak * (li ? 0.40 : 0.58)), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); sfxRoute(g, bus, send * 0.45); o.start(t); o.stop(t + d + 0.05);
      }
    }
    // strike transient: short dark crack as blade/armour bites (no 3~6k hiss)
    if (opts.crack !== false) {
      const cp = opts.crackPeak == null ? peak * 0.9 : opts.crackPeak;
      sfxNoise(t, 0.022, 'bandpass', Math.min(2600, base * 4.2), Math.min(1400, base * 2.2), 1.4, cp, bus, send * 0.5);
      sfxNoise(t, 0.05, 'bandpass', 1500, 520, 0.9, cp * 0.32, bus);
    }
    if (audio) audio.metalCount = (audio.metalCount || 0) + 1;
  }
  // legacy-compatible metal ring (gong, bells, bells-like kinds) — now with per-partial decay + optional bus
  function sfxMetal(t, base, dur, peak, ratios, bus, send) {
    const r = ratios || METAL_RATIOS;
    r.forEach((ra, i) => {
      const f = base * ra * (1 + (Math.random() - 0.5) * 0.012);
      const o = AC.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, t);
      const g = AC.createGain(); const p = peak / (1 + i * 0.8);
      const d = dur * (1 - i * 0.11) + 0.02;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, p), t + 0.003 + i * 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(7800, f); bp.Q.value = 2.4;
      o.connect(g); g.connect(bp); sfxRoute(bp, bus, send);
      o.start(t); o.stop(t + d + 0.08);
    });
    if (audio) audio.metalCount = (audio.metalCount || 0) + 1;
  }
  // 55~115Hz pitch-drop sub punch — the concrete "weight" under every blow
  function sfxSub(t, f0, f1, dur, peak, bus, send) {
    const o = AC.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(Math.max(30, f0), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(24, f1), t + dur * 0.85);
    const g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0003, peak), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); sfxRoute(g, bus || audio.heavy, send);
    o.start(t); o.stop(t + dur + 0.06);
    if (audio) audio.subCount = (audio.subCount || 0) + 1;
  }
  // 180~380Hz weighted body (triangle fundamental + low saw sub-octave → lowpass)
  function sfxBody(t, f0, f1, dur, peak, lpHz, bus) {
    const o = AC.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const o2 = AC.createOscillator(); o2.type = 'sawtooth';
    o2.frequency.setValueAtTime(f0 * 0.5, t); o2.frequency.exponentialRampToValueAtTime(f1 * 0.5, t + dur);
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lpHz || 460; lp.Q.value = 0.8;
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0003, peak), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = AC.createGain(); g2.gain.value = 0.34;
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); sfxRoute(g, bus || audio.heavy);
    o.start(t); o.stop(t + dur + 0.06); o2.start(t); o2.stop(t + dur + 0.06);
    if (audio) audio.bodyCount = (audio.bodyCount || 0) + 1;
  }
  // gothic steel-on-steel clash — guard block (clang) / parry ring.
  // v1.4.0: bases pulled down into 352~472Hz so the 1.0:1.48:2.17:2.91:3.74 ladder sits in the dark steel band
  //         and only the top partials poke past 1.2kHz (short, damped).
  function sfxClash(t, bright) {
    const H = audio.heavy;
    const base = (bright ? 472 : 352) * (0.95 + Math.random() * 0.1);
    sfxSteel(t, base, bright ? 0.34 : 0.26, bright ? 0.38 : 0.32, { ratios: bright ? METAL_RATIOS_BRIGHT : METAL_RATIOS, send: 0.24, crackPeak: bright ? 0.40 : 0.34, q: 3.0 });
    sfxSteel(t + 0.005, base * 1.51, 0.16, bright ? 0.16 : 0.12, { ratios: METAL_RATIOS, send: 0.14, crack: false, q: 2.6, ring: 0.6 });
    sfxNoise(t, 0.06, 'bandpass', bright ? 2400 : 2000, 700, 1.6, bright ? 0.34 : 0.30, H);
    sfxSub(t, bright ? 104 : 100, 44, bright ? 0.2 : 0.24, bright ? 0.42 : 0.56, H);
    sfxTone(t, 'sine', bright ? 228 : 198, 92, 0.12, bright ? 0.24 : 0.22, null, H);
    if (audio) audio.clashCount = (audio.clashCount || 0) + 1;
  }

  // ---- per weapon-group swing voices — v1.4.0 A안+B안: 어두운 단조 강철(215~690Hz) + 거친 피의 참격(70~105Hz 서브 드롭 · 파열 노이즈)
  function sfxSwing(group, t) {
    const H = audio.heavy;
    if (group === 'scythe' || group === 'greatsword' || group === 'hammer') {
      const d = group === 'hammer' ? 0.36 : group === 'scythe' ? 0.30 : 0.32;
      sfxNoise(t, d, 'bandpass', 520, 84, 0.9, 0.62, H);            // heavy low air pressure
      sfxNoise(t, d * 0.8, 'lowpass', 320, 64, 0.7, 0.46, H);
      sfxSub(t + d * 0.55, group === 'hammer' ? 88 : 96, 44, d * 0.8, 0.34, H);   // weight drops as the arc completes
      sfxTone(t, 'triangle', 128, 50, d * 0.9, 0.24, 380, H);
      sfxSteel(t + d * 0.32, group === 'hammer' ? 112 : 136, 0.24, 0.14, { ratios: METAL_RATIOS, send: 0.12, crack: true, crackPeak: 0.14, q: 2.2 });
      sfxNoise(t + d * 0.30, 0.08, 'bandpass', 900, 300, 1.2, 0.20, H);            // rough torn-air rasp
    } else if (group === 'sword' || group === 'katana' || group === 'rapier' || group === 'dagger') {
      const sharp = group === 'katana' ? 1.14 : group === 'rapier' ? 1.10 : group === 'dagger' ? 1.22 : 1.0;
      const d = group === 'dagger' ? 0.12 : group === 'rapier' ? 0.13 : 0.17;
      sfxNoise(t, d, 'bandpass', 1500 * sharp, 360 * sharp, 1.8, 0.44, H);   // dark "쉭-" blade edge (was a bright 2.9k hiss)
      sfxNoise(t, d * 0.85, 'lowpass', 760, 240, 1.0, 0.34, H);
      sfxNoise(t, d * 0.7, 'bandpass', 2100, 900, 1.0, 0.10);                // faint air shimmer only
      sfxTone(t, 'triangle', 178 * sharp, 70, d * 0.8, group === 'dagger' ? 0.26 : 0.32, 420, H);
      sfxSub(t + d * 0.30, group === 'dagger' ? 92 : 100, 62, d * 0.62, group === 'dagger' ? 0.20 : 0.28, H);   // 70~105Hz blood-cut sub drop
      sfxSteel(t + 0.012, 248 * sharp, 0.085, 0.07, { ratios: METAL_RATIOS, send: 0.10, crack: false, q: 3.2, ring: 0.5, low: false });   // dark low steel bite (was 2050Hz ping)
    } else if (group === 'chain') {
      for (let i = 0; i < 5; i++) sfxSteel(t + i * 0.028 + Math.random() * 0.01, 380 + Math.random() * 230, 0.055, 0.09 + Math.random() * 0.04, { ratios: METAL_RATIOS, send: 0.08, crack: false, q: 3.0, ring: 0.5, low: false });
      sfxNoise(t + 0.02, 0.20, 'bandpass', 1100, 220, 1.4, 0.34, H);
      sfxSub(t + 0.03, 96, 48, 0.16, 0.30, H);
      sfxTone(t + 0.03, 'triangle', 158, 58, 0.14, 0.24, 460, H);
    } else if (group === 'whip') {
      sfxNoise(t, 0.22, 'bandpass', 520, 160, 0.9, 0.36, H);
      sfxTone(t, 'triangle', 168, 64, 0.18, 0.24, 440, H);
      sfxSub(t + 0.06, 98, 50, 0.16, 0.26, H);
      sfxNoise(t + 0.11, 0.09, 'bandpass', 2200, 700, 2.2, 0.40, H);     // whip snap (darker)
      sfxNoise(t + 0.11, 0.10, 'lowpass', 1300, 420, 1.0, 0.26, H);
      sfxSteel(t + 0.11, 330, 0.08, 0.07, { ratios: METAL_RATIOS, crack: false, send: 0.08, q: 3.0, ring: 0.5, low: false });
    } else if (group === 'bow') {
      sfxTone(t, 'sawtooth', 202, 88, 0.13, 0.34, 480, H);               // string twang
      sfxTone(t, 'triangle', 300, 140, 0.08, 0.20, 780, H);
      sfxNoise(t, 0.07, 'bandpass', 1250, 480, 1.4, 0.30, H);
      sfxNoise(t + 0.02, 0.16, 'bandpass', 560, 900, 1.2, 0.14);
      sfxSub(t, 92, 56, 0.10, 0.18, H);
    } else if (group === 'musket') {
      sfxSteel(t - 0.02, 360, 0.04, 0.10, { ratios: METAL_RATIOS, crack: false, q: 3.0, ring: 0.5, low: false });   // hammer lock click (dark)
      sfxNoise(t, 0.24, 'lowpass', 2200, 220, 0.8, 0.78, H);            // black-powder blast
      sfxNoise(t, 0.05, 'bandpass', 1800, 700, 1.2, 0.32, H);
      sfxSub(t, 98, 38, 0.30, 0.64, H);
      sfxTone(t, 'triangle', 220, 100, 0.12, 0.32, 560, H);
      sfxNoise(t + 0.08, 0.30, 'bandpass', 700, 240, 0.8, 0.22, H);
    } else if (group === 'gauntlet') {
      sfxNoise(t, 0.16, 'bandpass', 460, 116, 0.9, 0.44, H);
      sfxNoise(t, 0.12, 'lowpass', 520, 150, 0.8, 0.30, H);
      sfxSub(t + 0.03, 102, 50, 0.15, 0.30, H);
      sfxTone(t, 'triangle', 170, 66, 0.12, 0.20, 420, H);
    } else {                       // grimoire — dark iron page-ring + spectral whoosh
      sfxSteel(t, 232, 0.28, 0.20, { ratios: METAL_RATIOS, send: 0.18, crack: false, ring: 0.7 });
      sfxNoise(t, 0.30, 'bandpass', 460, 1500, 1.6, 0.28, H);
      sfxSub(t, 92, 44, 0.26, 0.34, H);
      sfxTone(t, 'sine', 84, 40, 0.26, 0.30, null, H);
    }
    if (audio) audio.groupCount[group + ':swing'] = (audio.groupCount[group + ':swing'] || 0) + 1;
  }

  // ---- per weapon-group impact voices — v1.4.0: 어두운 단조 강철 모달 + 70~105Hz 서브 피치 드롭 + 갑주/육질 파열
  function sfxImpact(group, t, crit) {
    const H = audio.heavy, c = crit ? 1 : 0;
    if (group === 'scythe' || group === 'greatsword' || group === 'hammer') {
      sfxSub(t, c ? 105 : 98, 32, c ? 0.36 : 0.30, c ? 0.90 : 0.80, H);
      sfxBody(t, 290, 116, 0.22, c ? 0.60 : 0.48, 480, H);
      sfxSteel(t, group === 'hammer' ? 112 : 126, c ? 0.44 : 0.34, c ? 0.40 : 0.32, { ratios: METAL_RATIOS, send: 0.20, body: true, crackPeak: 0.32, q: 2.4 });
      sfxNoise(t, c ? 0.18 : 0.14, 'bandpass', 980, 220, 1.2, 0.46, H);    // armour / flesh rupture
      sfxNoise(t, 0.12, 'lowpass', 620, 140, 0.8, 0.38, H);
      sfxNoise(t + 0.02, 0.10, 'bandpass', 1700, 520, 1.6, 0.20, H);       // wet rip
    } else if (group === 'sword' || group === 'katana' || group === 'rapier' || group === 'dagger') {
      const base = group === 'rapier' ? 392 : group === 'katana' ? 318 : group === 'dagger' ? 352 : 296;
      sfxSub(t, c ? 104 : 96, c ? 38 : 44, c ? 0.24 : 0.19, c ? 0.78 : 0.66, H);
      sfxBody(t, 244, 112, c ? 0.16 : 0.12, c ? 0.44 : 0.34, 440, H);
      sfxSteel(t, base * (0.94 + Math.random() * 0.12), c ? 0.26 : 0.18, c ? 0.32 : 0.24, { ratios: METAL_RATIOS, send: 0.16, crackPeak: 0.24, q: 2.6 });
      sfxNoise(t, c ? 0.12 : 0.09, 'bandpass', 1050, 240, 1.4, c ? 0.46 : 0.36, H);   // cut + flesh/plate tear
      sfxNoise(t, 0.08, 'lowpass', 600, 150, 0.8, 0.30, H);
      if (c) sfxSteel(t + 0.02, base * 1.28, 0.10, 0.11, { ratios: METAL_RATIOS, send: 0.14, crack: false, q: 2.8, ring: 0.55, low: false });
    } else if (group === 'gauntlet') {
      sfxSub(t, c ? 104 : 100, 34, 0.24, c ? 0.84 : 0.70, H);
      sfxBody(t, 300, 124, 0.18, c ? 0.54 : 0.42, 480, H);
      sfxSteel(t, 268, 0.13, c ? 0.22 : 0.16, { ratios: METAL_RATIOS, send: 0.10, crackPeak: 0.22 });
      sfxNoise(t, 0.11, 'bandpass', 900, 240, 1.3, c ? 0.44 : 0.34, H);
    } else if (group === 'chain') {
      sfxSub(t, 98, 40, 0.22, 0.62, H);
      sfxSteel(t, 138, 0.26, 0.30, { ratios: METAL_RATIOS, send: 0.18, crackPeak: 0.28 });
      for (let i = 0; i < 3; i++) sfxSteel(t + 0.02 + i * 0.03, 420 + Math.random() * 220, 0.055, 0.09, { ratios: METAL_RATIOS, crack: false, send: 0.08, q: 3.0, ring: 0.5, low: false });
      sfxNoise(t, 0.11, 'bandpass', 980, 240, 1.3, 0.38, H);
    } else if (group === 'whip') {
      sfxSub(t, 96, 42, 0.18, 0.50, H);
      sfxNoise(t, 0.11, 'bandpass', 2000, 520, 1.8, 0.42, H);
      sfxSteel(t + 0.01, 346, 0.16, 0.17, { ratios: METAL_RATIOS, send: 0.14, crackPeak: 0.22 });
      sfxNoise(t + 0.04, 0.24, 'bandpass', 1050, 360, 1.4, 0.22, H);
    } else if (group === 'bow') {
      sfxSub(t, 100, 46, 0.16, 0.60, H);                          // arrow thunk
      sfxBody(t, 236, 116, 0.10, 0.32, 440, H);
      sfxNoise(t, 0.09, 'bandpass', 680, 200, 1.3, 0.38, H);
      sfxSteel(t, 322, 0.08, 0.10, { ratios: METAL_RATIOS, crackPeak: 0.16 });
    } else if (group === 'musket') {
      sfxSub(t, 102, 42, 0.20, 0.64, H);
      sfxSteel(t, 304, 0.16, 0.22, { ratios: METAL_RATIOS, send: 0.14, crackPeak: 0.24 });
      sfxNoise(t, 0.11, 'bandpass', 980, 240, 1.4, 0.38, H);
    } else {                       // grimoire
      sfxSub(t, 88, 40, 0.26, 0.54, H);
      sfxSteel(t, 222, 0.30, 0.22, { ratios: METAL_RATIOS, send: 0.2, crackPeak: 0.18 });
      sfxNoise(t, 0.16, 'bandpass', 780, 200, 1.2, 0.30, H);
    }
    if (audio) { const k = group + (crit ? ':crit' : ':hit'); audio.groupCount[k] = (audio.groupCount[k] || 0) + 1; }
  }

  function sfx(kind, wid) {
    if (!AC) return;
    if (AC.state === 'suspended') { try { AC.resume(); } catch (e) { } }
    if (!audio || AC.state !== 'running') return;
    try {
      const t = AC.currentTime + 0.005;
      const grp = wid ? WPN_SFX_GROUP[wid] : null;
      if (kind === 'slash') {
        if (grp) { sfxSwing(grp, t); audio.lastSfxGroup = grp; }
        else { sfxNoise(t, 0.16, 'bandpass', 1250, 280, 1.3, 0.42, audio.heavy); sfxNoise(t, 0.11, 'lowpass', 880, 170, 0.7, 0.32, audio.heavy); sfxSub(t, 100, 52, 0.12, 0.26, audio.heavy); }
      } else if (kind === 'hit') {
        if (grp) { sfxImpact(grp, t, false); audio.lastSfxGroup = grp; }
        else { sfxSub(t, 102, 42, 0.19, 0.58, audio.heavy); sfxBody(t, 240, 110, 0.13, 0.34, 480, audio.heavy); sfxSteel(t, 190 + Math.random() * 30, 0.13, 0.18, { ratios: METAL_RATIOS, send: 0.2, crackPeak: 0.24 }); sfxNoise(t, 0.07, 'lowpass', 700, 180, 0.8, 0.28, audio.heavy); }
      } else if (kind === 'crit') {
        if (grp) { sfxImpact(grp, t, true); audio.lastSfxGroup = grp; }
        else { sfxSub(t, 112, 36, 0.26, 0.72, audio.heavy); sfxBody(t, 280, 120, 0.18, 0.42, 500, audio.heavy); sfxSteel(t, 236, 0.26, 0.26, { ratios: METAL_RATIOS_BRIGHT, send: 0.26, crackPeak: 0.34 }); sfxNoise(t, 0.13, 'bandpass', 1500, 280, 1.5, 0.32, audio.heavy); }
      } else if (kind === 'boom') {  // 폭발·대형 충격
        sfxSub(t, 92, 28, 0.46, 0.80, audio.heavy); sfxNoise(t, 0.36, 'lowpass', 520, 80, 0.7, 0.44, audio.heavy); sfxSteel(t, 115, 0.30, 0.13, { ratios: [1, 1.48, 2.17, 3.2], send: 0.2, crackPeak: 0.18 });
      } else if (kind === 'die') {   // 적 소멸: groaning fall + ash breath
        sfxTone(t, 'sawtooth', 165, 34, 0.46, 0.36, 520); sfxNoise(t, 0.42, 'lowpass', 620, 90, 0.8, 0.34);
      } else if (kind === 'hurt') {  // 피격
        sfxTone(t, 'sawtooth', 190, 52, 0.24, 0.36, 600); sfxSub(t, 110, 38, 0.22, 0.46, audio.heavy); sfxNoise(t, 0.12, 'lowpass', 700, 150, 0.8, 0.3, audio.heavy);
      } else if (kind === 'jump') {  // 도약: rising air whoosh + plate rattle
        sfxNoise(t, 0.17, 'bandpass', 320, 950, 1.1, 0.26); sfxMetal(t, 300, 0.06, 0.07, [1, 2.7, 5.2]); sfxTone(t, 'sine', 120, 70, 0.09, 0.14);
      } else if (kind === 'dash') {  // 대시: cutting whoosh falling away + air punch
        sfxNoise(t, 0.26, 'bandpass', 950, 140, 0.9, 0.42, audio.heavy); sfxNoise(t, 0.22, 'lowpass', 420, 90, 0.7, 0.30, audio.heavy); sfxSub(t, 112, 44, 0.2, 0.28, audio.heavy);
      } else if (kind === 'q') {     // Q 필살기·획득: dark gong + sub drop
        sfxMetal(t, 92, 1.15, 0.38, [0.5, 1, 1.19, 1.56, 2.0, 2.74, 3.76], audio.heavy, 0.3); sfxSub(t, 100, 30, 0.62, 0.60, audio.heavy); sfxNoise(t, 0.46, 'bandpass', 1200, 170, 1.0, 0.32, audio.heavy);
      } else if (kind === 'swap') {  // 교대: steel ring + airy wisp
        sfxSteel(t, 205, 0.36, 0.22, { ratios: [1, 1.48, 2.17, 2.91, 4.1], send: 0.26, crack: false, q: 3 }); sfxNoise(t, 0.2, 'bandpass', 400, 1400, 1.6, 0.28, audio.heavy); sfxSub(t, 128, 58, 0.15, 0.24, audio.heavy);
      } else if (kind === 'clang') {    // steel-on-steel guard block / weapon trade (gothic ring)
        sfxClash(t, false);
      } else if (kind === 'parry') {    // sharp guard-break steel ring
        sfxClash(t, true);
      } else if (kind === 'crumble') {  // secret wall collapsing — deep stone rumble + falling gravel
        sfxSub(t, 80, 30, 0.56, 0.58, audio.heavy); sfxNoise(t, 0.5, 'lowpass', 420, 70, 0.8, 0.48, audio.heavy); sfxNoise(t, 0.16, 'bandpass', 1500, 260, 1.3, 0.40, audio.heavy);
        sfxNoise(t + 0.12, 0.2, 'bandpass', 1900, 300, 1.4, 0.32, audio.heavy); sfxNoise(t + 0.26, 0.3, 'lowpass', 700, 120, 0.8, 0.34, audio.heavy); sfxMetal(t + 0.05, 140, 0.2, 0.12, [1, 1.8, 3.1]);
      } else if (kind === 'lever') {    // rusty chain + iron ratchet of the jail portcullis
        sfxMetal(t, 165, 0.12, 0.22, [1, 2.2, 3.6]); sfxNoise(t, 0.09, 'bandpass', 1200, 420, 2.4, 0.30); sfxMetal(t + 0.13, 120, 0.16, 0.26, [1, 1.6, 2.9, 4.3]);
        sfxNoise(t + 0.13, 0.2, 'bandpass', 700, 240, 2.2, 0.32); sfxTone(t + 0.02, 'sawtooth', 96, 58, 0.34, 0.20, 420);
      } else if (kind === 'crate') {    // dry wood / clay shattering
        sfxNoise(t, 0.08, 'bandpass', 1100, 300, 1.2, 0.46); sfxTone(t, 'sine', 135, 62, 0.09, 0.34); sfxNoise(t + 0.03, 0.14, 'bandpass', 2400, 700, 1.6, 0.26); sfxMetal(t + 0.01, 380, 0.06, 0.08, [1, 2.3]);
      } else if (kind === 'soul_free') { // serene teal glass bell + lingering shimmer
        sfxMetal(t, 784, 1.5, 0.20, [1, 1.5, 2.0, 2.67, 4.0]); sfxTone(t + 0.04, 'sine', 659, 988, 0.9, 0.16); sfxNoise(t, 0.9, 'bandpass', 2400, 4200, 3.0, 0.10); sfxMetal(t + 0.18, 1046, 1.2, 0.12, [1, 1.5, 2.2]);
      } else if (kind === 'bind') {     // 청록 잔불 안식·회복 — low heartbeat throb + blood resonance
        sfxTone(t, 'sine', 64, 40, 0.20, 0.50); sfxTone(t + 0.2, 'sine', 58, 36, 0.24, 0.42); sfxNoise(t, 0.5, 'lowpass', 220, 90, 1.2, 0.26); sfxTone(t, 'sine', 96, 132, 0.55, 0.12, 500); sfxMetal(t, 130, 0.3, 0.06, [1, 1.5, 2.2]);
      } else if (kind === 'step') {     // tiny boot-on-stone tap with a speck of plate rattle
        sfxNoise(t, 0.05, 'bandpass', 520, 240, 1.4, 0.12); sfxTone(t, 'sine', 100, 62, 0.05, 0.10); sfxMetal(t, 300 + Math.random() * 60, 0.04, 0.03, [1, 2.4]);
      } else if (kind === 'land') {     // heavier landing thud + armour settle
        sfxSub(t, 112, 42, 0.16, 0.42, audio.heavy); sfxNoise(t, 0.14, 'lowpass', 560, 120, 0.8, 0.34, audio.heavy); sfxMetal(t, 260, 0.08, 0.09, [1, 2.2, 3.6]);
      } else {                        // ui: low stone/iron click (menu, dialog, panels)
        sfxNoise(t, 0.035, 'bandpass', 800, 480, 2.2, 0.32); sfxTone(t, 'sine', 168, 88, 0.055, 0.22); sfxMetal(t, 400, 0.05, 0.045, [1, 2.4]);
      }
      audio.sfxCount++; audio.lastSfx = kind || 'ui';
    } catch (e) { }
  }
  function audioInfo() {
    const o = { engine: 'webaudio', hasCtx: !!AC, apiVersion: 8, state: AC ? AC.state : 'none', bgm: audio ? audio.bgm : null, bgmAct: audio ? audio.bgmAct : 0,
      want: BGM_WANT, tracks: BGM_TRACKS, meta: BGM_META, sfxKinds: SFX_KINDS,
      voices: audio ? audio.voices : 0, sfxCount: audio ? audio.sfxCount : 0, noteCount: audio ? audio.noteCount : 0, lastSfx: audio ? audio.lastSfx : null,
      lastSfxGroup: audio ? audio.lastSfxGroup : null, metalCount: audio ? audio.metalCount : 0, subCount: audio ? audio.subCount : 0, bodyCount: audio ? audio.bodyCount : 0,
      clashCount: audio ? audio.clashCount : 0, groupCount: audio ? Object.assign({}, audio.groupCount) : {}, hasSat: !!(audio && audio.shaper && audio.shaper.curve),
      heavyGain: audio ? +audio.heavy.gain.value.toFixed(3) : 0, satDrive: audio && audio.levels ? audio.levels.satDrive : 0,
      levels: audio ? Object.assign({}, audio.levels) : null, hasReverb: !!(audio && audio.conv && audio.conv.buffer), windLayer: !!(audio && audio.layer),
      musicGain: audio ? +audio.music.gain.value.toFixed(3) : 0, sfxGain: audio ? +audio.sfxBus.gain.value.toFixed(3) : 0, masterGain: audio ? +audio.master.gain.value.toFixed(3) : 0 };
    if (audio && audio.analyser) {
      const buf = new Float32Array(audio.analyser.fftSize); audio.analyser.getFloatTimeDomainData(buf);
      let pk = 0, sum = 0; for (let i = 0; i < buf.length; i++) { const v = buf[i], a = v < 0 ? -v : v; if (a > pk) pk = a; sum += v * v; }
      o.peak = +pk.toFixed(4); o.rms = +Math.sqrt(sum / buf.length).toFixed(4);
    }
    return o;
  }

  // ---------------------------------------------------------- game state
  const G = {
    scene: 'boot', overlay: null, time: 0, hitstop: 0, shake: 0, shakeT: 0, zoom: 1, castDim: 0,
    camX: 0, camY: 0, room: null, enemies: [], boss: null, strikes: [], hazards: [], projs: [], rains: [], pickups: [],
    fx: [], particles: [], texts: [], timers: [], amb: [], wispT: 0,
    combo: 0, comboT: 0, toastT: 0, fadeOn: false, transition: null, roomClearT: 0,
    bossDefeatT: 0, killSlowT: 0, flashCol: null, flashT: 0, dmgTakenFlash: 0,
    dlg: null, sceneT: 0, endingT: 0, introT: 0, eliteTint: 0, roomGraceT: 0,
    checkpoint: { openedActs: [] }, revealed: {}, mapRevealT: 0, fromRun: false,
    v11: { wallsBroken: 0, crates: 0, pogo: 0, cages: 0, guards: 0 },
  };

  const P = {
    x: 200, y: 280, vx: 0, vy: 0, w: 15, h: 32, dir: 1, onGround: true, prevGround: true,
    coyote: 0, jumpBuf: 0, jumpsLeft: 2, jumpHeld: false, jumpCut: false, djumpT: 0, minJumpT: 0, jumpLock: 0, stopT: 0, qWindT: 0, qWindSlot: 0, bowTwangT: 0,
    hp: 120, maxHp: 120, mp: 45, maxMp: 60, mpRegen: 4,
    dashT: 0, dashCd: 0, dashDir: 1, dashCharges: 1, dashMax: 1, dashChargeT: 0, dashSkill: false,
    dashBuf: 0, dashDur: 0.19, dashV0: 1340, dashV1: 240, atkBuf: 0, ghostT: 0, atkToken: 0,
    invuln: 0, hurtT: 0, dead: false, deadT: 0, state: 'idle', wakeT: 0, animT: 0,
    capeA1: -0.36, capeA2: -0.55, capeV1: 0, capeV2: 0,
    atkCd: 0, comboStep: 0, comboT: 0, charging: false, chargeT: 0, attackAnimT: 0, attackAnimMax: 0.16, attackHitK: 0.28, attackKind: '', stepT: 0.1, lastAtkStep: 0, atkCount: 0, atkSeq: [], swingHist: [],
    qcd: [0, 0], qcdMax: [1, 1], swapCd: 0,
    aw: 0, awT: 0, superArmorT: 0, dmgReduceT: 0, shieldReady: false, reviveUsed: false,
    relics: [], weapons: ['w0', 'w1'], cur: 0, maxRelics: 6,
    souls: 0, fragments: 0, armor: 'basic', armorParts: 0,
    trail: [], swapBuffT: 0, swapAspdT: 0, swapCritT: 0, dashFirstHit: false, bleedFxCd: 0,
    counterCd: 0, pulseT: 0, hitCount5: 0, hitCount10: 0, runeHits: 0, shadowCd: 0, riposteT: 0, parryT: 0,
    statCache: null, level: 1, chestOpened: false, altarUsed: false,
    sharpen: {}, engrave: {}, pogoCd: 0, pogoCount: 0, bowGlowT: 0, bowGlowMax: 0.2, bowGlowPow: 1, bowGlowPose: null, landV: 0, stepN: 0,
    pactDmg: 1, curseDmg: 0, curseHpMul: 1,
    // v1.4.0 스킬 트리 런타임 상태: 광폭(혈월의 포식자) · 그림자 분신(월식의 잔영) · 교대 확정 치명 · 불씨 보호막 · 구역당 부활
    frenzyT: 0, shadowCloneT: 0, swapCritForceT: 0, guardShield: 0, dawnReviveUsed: false, awTMax: 8, dashHitSet: null, dashSlashFxT: 0,
  };

  // ---------------------------------------------------------- stats & synergies
  function relicById(id) { return id === 25 ? CONSUMABLE_RELIC : RELICS[id]; }
  const CONSUMABLE_RELIC = { id: 25, name: '기억의 잔불 (소모품)', tags: [], desc: '1삶 1회 · 유물 슬롯 +1칸 (최대 8칸).', icon: 'assets/relic16.png' };
  function hasRelic(id) { return P.relics.includes(id); }
  // ---- v1.4.7 유물 기억하기 — discoveredRelics(발견) · unlockedRelics(영구 해금) · startRelic(시작 유물 1슬롯) ----
  function relicMemoryTierInfo(id) {
    const T = (typeof RELIC_MEMORY_TIERS !== 'undefined') ? RELIC_MEMORY_TIERS[(typeof RELIC_MEMORY_TIER !== 'undefined' && RELIC_MEMORY_TIER[id]) || 0] : null;
    return T || { key: 'normal', name: '일반', cost: 30, color: '#8ff5ea' };
  }
  function relicMemoryCost(id) { return (typeof RELIC_MEMORY_COST !== 'undefined' && RELIC_MEMORY_COST[id] != null) ? RELIC_MEMORY_COST[id] : relicMemoryTierInfo(id).cost; }
  function isRelicDiscovered(id) { return !!(meta && Array.isArray(meta.discoveredRelics) && meta.discoveredRelics.includes(id)); }
  function isRelicMemoryUnlocked(id) { return !!(meta && Array.isArray(meta.unlockedRelics) && meta.unlockedRelics.includes(id)); }
  // 판 중에 유물을 한 번이라도 획득하면 영구 기록 — 이 기록이 있어야 기억(해금)할 수 있다
  function discoverRelic(id) {
    if (id == null || id < 0 || id >= RELICS.length || !meta) return false;   // 25(소모품 기억의 잔불)는 도감 밖
    if (!Array.isArray(meta.discoveredRelics)) meta.discoveredRelics = [];
    if (meta.discoveredRelics.includes(id)) return false;
    meta.discoveredRelics.push(id); saveMeta(); return true;
  }
  // 발견한 유물만 기억의 파편을 바쳐 영구 해금 — 한 번도 얻어 본 적 없는 유물은 '기억 불가'
  function unlockRelicMemory(id) {
    if (!isRelicDiscovered(id) || isRelicMemoryUnlocked(id)) return false;
    const cost = relicMemoryCost(id);
    if ((meta.ash || 0) < cost) return false;
    meta.ash -= cost; meta.unlockedRelics.push(id); saveMeta(); return true;
  }
  // 해금한 유물 중 최대 1개(meta.startRelic) — 같은 유물을 다시 고르면 해제, 다른 유물을 고르면 교체
  function setStartRelic(id) {
    if (id != null && !isRelicMemoryUnlocked(id)) return false;
    const next = (id == null || meta.startRelic === id) ? null : id;
    meta.startRelic = next;
    // 마을에 서 있으면 지금의 유물 칸에도 바로 반영 (시작 유물은 다시 출발한 것과 같은 한 자리)
    if (G.scene === 'village' && P && P.relics) {
      if (P.startRelicGranted != null) { const k = P.relics.indexOf(P.startRelicGranted); if (k >= 0) P.relics.splice(k, 1); }
      if (next != null && !P.relics.includes(next)) P.relics.push(next);
      P.startRelicGranted = next;
      recalcStats(); hudRenderRelics();
    }
    saveMeta(); return true;
  }
  // ---- v1.4.8 유물 중복 등장 차단 — 이번 판에 이미 보유한 유물(P.relics)은 어떤 드롭/제시 경로에서도 다시 나오지 않는다 ----
  const RELIC_DUPLICATE_ASH = 30;   // v1.4.8 — 25종을 전부 보유해 새 유물이 없을 때 대신 주는 기억의 파편
  function ownedRelicSet() {
    const s = new Set();
    if (P && Array.isArray(P.relics)) for (const id of P.relics) s.add(id);
    return s;
  }
  function relicDupAsh() { return Math.max(1, Math.round(RELIC_DUPLICATE_ASH * greedMul())); }
  // 보상 유물 풀: 지금까지 발견한 유물 중 아직 보유하지 않은 것(없으면 미발견 포함 미보유 전체) — 보유 유물(P.relics)은 항상 제외
  function relicDropPool() {
    const own = ownedRelicSet();
    const d = (meta && Array.isArray(meta.discoveredRelics)) ? meta.discoveredRelics.filter(i => i >= 0 && i < RELICS.length && !own.has(i)) : [];
    return d.length ? d : RELICS.map((_, i) => i).filter(i => !own.has(i));
  }
  // 아직 보유하지 않은 유물 1종을 뽑는다 · 25종 전부 보유해 남는 유물이 없으면 null (호출부는 relicRewardItem()으로 파편 대체)
  function rollRelicReward(newChance) {
    const own = ownedRelicSet();
    const avail = RELICS.map((_, i) => i).filter(i => !own.has(i));
    if (!avail.length) return null;
    const known = avail.filter(i => isRelicDiscovered(i));
    const unknown = avail.filter(i => !isRelicDiscovered(i));
    if (unknown.length && Math.random() < (newChance == null ? 0.5 : newChance)) return choice(unknown);
    return choice(known.length ? known : unknown);
  }
  // v1.4.8 — 유물 보상 1칸: 새 유물이 있으면 유물, 전부 보유해 남는 유물이 없으면 기억의 파편으로 안전 대체
  function relicRewardItem(newChance) {
    const rid = rollRelicReward(newChance);
    if (rid != null) return { kind: 'relic', id: rid };
    const n = relicDupAsh(); meta.ash += n; if (P) P.fragments = (P.fragments || 0) + n;
    return { kind: 'ash', n: n, dupFallback: true };
  }
  function hasTag(t) { return (statCache.tags[t] || 0) >= 2; }
  function tagCount(t) { return statCache.tags[t] || 0; }
  function tagTier(t) { const c = statCache.tags[t] || 0; return c >= 6 ? 6 : c >= 4 ? 4 : c >= 2 ? 2 : 0; }

  let statCache = { tags: {} };
  // v1.1.0 — 대장간 등급 · 연마 · 각인 헬퍼
  function gradeIdx(map, id) { return clamp((id && map && map[id]) || 0, 0, 3); }
  function weaponGrade(id) { return WEAPON_GRADES[gradeIdx(meta.grade && meta.grade.weapons, id || P.weapons[P.cur])]; }
  // v1.4.0 — weapon evolution tier: 일반=T1(기본) · 희귀=T2(고딕 제련) · 영웅/전설=T3(각성 성유물)
  function weaponTier(id) { const g = WEAPON_GRADES[gradeIdx(meta.grade && meta.grade.weapons, id || P.weapons[P.cur])]; return (g && g.tier) || 1; }
  function weaponTierOfGrade(g) { return (WEAPON_GRADES[clamp(g | 0, 0, 3)] || WEAPON_GRADES[0]).tier || 1; }
  function weaponEvoHeldSrc(id, tier) { const a = WEAPON_EVO_HELD[id] || WEAPON_EVO_HELD.w0; return a[clamp((tier || weaponTier(id)) - 1, 0, 2)]; }
  function weaponEvoIconSrc(id, tier) { const a = WEAPON_EVO_ICON[id] || WEAPON_EVO_ICON.w0; return a[clamp((tier || weaponTier(id)) - 1, 0, 2)]; }
  function weaponIconSrc(id) { return weaponEvoIconSrc(id, weaponTier(id)); }
  // T3 rune-glow accent per weapon — shared by held aura + swing trail
  // v1.4.3 — 무기 이름·정체성 1:1 색감 매트릭스(T3)
  //   blood  (혈월 진홍)  : w0 녹슨 철검 · w1 쌍단검 · w2 피의 대낫 · w6 거대 대검 · w10 고딕 머스킷 · w11 가시 피 건틀릿
  //   eclipse(월식 청록·은빛) : w4 성벽 장궁(v1.4.7 A안 — 청록·은빛 통일) · w5 결투가의 레이피어 · w7 철사슬 창 · w8 청록 화염 채찍
  //   flame  (용암 주황)  : w9 용광로 파괴자
  //   abyss  (심연 보라)  : w3 납도 카타나 · w12 봉인된 금서
  const EVO3_GLOW = { w0: [255, 84, 100], w1: [255, 84, 100], w2: [255, 78, 96], w3: [176, 98, 255], w4: [86, 238, 226], w5: [86, 238, 226], w6: [255, 84, 100], w7: [86, 238, 226], w8: [86, 238, 226], w9: [255, 150, 64], w10: [255, 92, 96], w11: [255, 78, 96], w12: [176, 98, 255] };
  const EVO3_ACCENT = { w0: 'blood', w1: 'blood', w2: 'blood', w3: 'abyss', w4: 'eclipse', w5: 'eclipse', w6: 'blood', w7: 'eclipse', w8: 'eclipse', w9: 'flame', w10: 'blood', w11: 'blood', w12: 'abyss' };
  const EVO_ACC_HEX = { blood: '#ff8a8a', eclipse: '#8ff5ea', flame: '#ffb06a', abyss: '#c79bff' };
  const EVO_ACC_PART = {
    blood: ['#ff5a66', '#ffb0a8', '#ffffff'],
    eclipse: ['#4de3d2', '#8ff5ea', '#ffffff'],
    flame: ['#ffb46a', '#ff7a3a', '#ffe27a', '#ffffff'],
    abyss: ['#b98cff', '#d7b8ff', '#8f6aff', '#ffffff'],
  };
  function evoCol(accent) { return EVO_ACC_HEX[accent] || '#ff8a8a'; }
  function evoPart(accent) { return EVO_ACC_PART[accent] || EVO_ACC_PART.blood; }
  function evoTrailMix(wid, tier, col) {
    if (tier <= 1) return col;
    if (tier === 2) return [Math.round(col[0] * 0.45 + 232 * 0.55), Math.round(col[1] * 0.45 + 238 * 0.55), Math.round(col[2] * 0.45 + 250 * 0.55)];
    const g = EVO3_GLOW[wid] || [255, 84, 100];
    return [Math.round(col[0] * 0.35 + g[0] * 0.65), Math.round(col[1] * 0.35 + g[1] * 0.65), Math.round(col[2] * 0.35 + g[2] * 0.65)];
  }
  // v1.4.2 — 무기 진화(T1→T2→T3) 평타·Q·교대 스킬 헬퍼
  //   T2(고딕 제련): 이펙트 ×1.16 · 은빛 팔레트 · 이중 잔광 레이어 / T3(각성 성유물): ×1.32 · 무기 테마 팔레트 · 추가 타격·투사체
  const EVO_SCALE_T = [1, 1, 1.16, 1.32];   // index = tier (1/2/3) — 막타·Q·교대
  const EVO_SCALE_HIT = [1, 1, 1.08, 1.14]; // index = tier — 평타 1·2타(비막타)도 소폭 확대, 막타가 최대
  function evoS(t) { return EVO_SCALE_T[clamp(t | 0, 1, 3)]; }
  function evoHitS(t) { return EVO_SCALE_HIT[clamp(t | 0, 1, 3)]; }
  function evoAccent(wid) { return EVO3_ACCENT[wid] || 'blood'; }
  // v1.4.7 — w4 성벽 장궁 전용 청록·은빛(월식) 톤: T2 = 은빛(silver) · T1/T3 = 월식 청록(eclipse)
  function w4Tone(sheet, tier) { return sheet + ((tier | 0) === 2 ? '_silver' : '_eclipse'); }
  function evoSheet(sheet, t, accent) {
    if (t <= 1) return sheet;
    const v = t === 2 ? 'silver' : (accent || 'blood');
    return FXS[sheet + '_' + v] ? sheet + '_' + v : sheet;
  }
  // T1은 원래 쓰던 색 변형 시트(base) 그대로, T2/T3만 진화 팔레트로
  function evoOr(base, sheet, t, accent) { return t >= 2 ? evoSheet(sheet, t, accent) : base; }
  // v1.4.4 — 마법진(fx_swap_circle)은 마법·영혼·공간참 계열(w12 봉인된 금서 · w8 청록 화염 채찍 · w3 납도 카타나)에만 남긴다.
  //   물리·강철·활·총·격투 무기는 같은 자리를 '도트 충격파'로 대체한다:
  //   T1 = opts.base(청록/홍 기본 도트 시트) · T2 = _silver · T3 = 무기 테마색(_blood/_eclipse/_flame/_abyss)
  const MAGIC_CIRCLE_WEAPONS = { w3: 1, w8: 1, w12: 1 };
  function weaponHasMagicCircle(wid) { return !!MAGIC_CIRCLE_WEAPONS[wid]; }
  function phyShockFx(x, y, w, tier, accent, opts) {
    opts = opts || {};
    const t = tier == null ? 3 : (tier | 0), acc = accent || 'blood';
    const sh = t >= 2 ? evoSheet(opts.sheet || 'fx_enemy_slam', t, acc) : (opts.base || 'fx_enemy_slam_teal');
    addSheetFx(sh, x, y, { w: w, h: opts.h || 0, dir: opts.dir || 1, rot: opts.rot || 0, life: opts.life || 0.3, alpha: opts.alpha == null ? 0.85 : opts.alpha, delay: opts.delay || 0 });
  }
  // 진화 전용 점사 폭발(도트 시트 + 픽셀 파티클 + 타격판)
  function evoBurst(x, y, size, mult, accent, tag, opts) {
    opts = opts || {};
    const box = cx(x - size / 2, y - size / 2, size, size);
    const st = Object.assign({ x: box.x, y: box.y, w: box.w, h: box.h, mult: mult, kb: opts.kb != null ? opts.kb : 90, tag: tag || 'atk', heavy: true, life: 0.1 }, opts.strike || {});
    if (opts.delay) st.delay = opts.delay;
    addStrike(st);
    addSheetFx(evoSheet(opts.sheet || 'fx_enemy_hit', 3, accent), x, y, { w: size * 1.15, life: 0.24, delay: opts.delay || 0 });
    // v1.4.4 — 마법 계열(w12·w8)만 마법진, 물리 무기는 적중 스파크 확산(fx_hit 변형)으로 대체
    addSheetFx(opts.magic ? evoSheet('fx_swap_circle', 3, accent) : evoSheet('fx_hit', 3, accent), x, y, { w: size * 1.45, life: 0.3, alpha: 0.8, delay: opts.delay || 0 });
    addParticles(x, y, 12, evoPart(accent).slice(), { spMax: 210, lifeMax: 0.45 });
    return box;
  }
  // v1.4.19 — w8 Q 「영혼 불꽃 소용돌이」 청록 도깨비불 장판: 3초 지속 · 밟은 적에게 지속 화상 스택 + 이동속도 둔화
  function spawnSoulField(x, gy, w, life, tier, accent, wisps) {
    addFx({ type: 'soulField', x, y: gy, w, life, seed: Math.random() * 50, tier: tier || 1, wisps: wisps || 3 });
    const ticks = Math.floor(life / 0.4);
    for (let i = 0; i < ticks; i++) addTimer(i * 0.4, () => {
      for (const e of G.enemies) {
        if (e.dead) continue;
        if (Math.abs(e.x - x) <= w / 2 + e.w * 0.25 && Math.abs(e.y - gy) < 44) {
          applyBurn(e, 1);
          e.slowT = Math.max(e.slowT || 0, 0.55);
        }
      }
      if (G.boss && !G.boss.dead && Math.abs(G.boss.x - x) <= w / 2 + 20) applyBurn(G.boss, 1);
    });
  }
  // v1.4.19 — w9 Q 용암 웅덩이: 2.6~3초 지속 · 안에 있는 적에게 지속 화상 스택 + 작은 용융 피해
  function spawnLavaPool(x, gy, w, life, tier, accent) {
    addFx({ type: 'lavaPool', x, y: gy, w, life, seed: Math.random() * 50, tier: tier || 1 });
    const ticks = Math.floor(life / 0.4);
    for (let i = 0; i < ticks; i++) addTimer(0.05 + i * 0.4, () => {
      for (const e of G.enemies) {
        if (e.dead) continue;
        if (Math.abs(e.x - x) <= w / 2 + e.w * 0.25 && Math.abs(e.y - gy) < 42) {
          applyBurn(e, 1);
          hitEnemyRaw(e, 0.34, { tag: 'q' });
          if (i % 2 === 0) addParticles(e.x + rand(-6, 6), e.y - 4, 2, ['#ffb03a', '#ff6a1a', '#ffe27a'], { spMax: 60, up: 40, g: -60, lifeMax: 0.4, size: 2 });
        }
      }
      if (G.boss && !G.boss.dead && Math.abs(G.boss.x - x) <= w / 2 + 18) { applyBurn(G.boss, 1); hitEnemyRaw(G.boss, 0.32, { tag: 'q' }); }
    });
  }
  // v1.4.19 — w9 Q 불타는 용암 바위: 높은 포물선 궤적(lavaBoulder fx) → 착탄 타이머에 폭발 + 용암 웅덩이 생성
  function spawnLavaBoulder(x0, y0, x1, gy, T, arcH, size, delay, qTier, qAcc, qK1, poolW, poolLife) {
    const sheet = qTier >= 3 ? 'fx_enemy_orb_flame' : qTier === 2 ? 'fx_enemy_orb_silver' : 'fx_enemy_orb_gold';
    addFx({ type: 'lavaBoulder', x0, y0, x1, y1: gy - 4, arcH, size, life: T, delay, t: 0, seed: Math.random() * 50, sheet });
    addTimer((delay || 0) + T, () => {
      if (!G.room || (G.scene !== 'combat' && G.scene !== 'boss')) return;
      const br = 46 * qK1;
      addStrike({ x: x1 - br, y: gy - 72 * qK1, w: br * 2, h: 74 * qK1, mult: 1.25, kb: 120, tag: 'q', heavy: true, burn: 2, life: 0.1 });
      fxOnBox(evoOr('fx_enemy_slam_gold', 'fx_enemy_slam', qTier, qAcc), { x: x1 - br * 1.12, y: gy - 48 * qK1, w: br * 2.24, h: 58 * qK1 }, { dir: 1, rot: 0, life: 0.32 });
      addSheetFx(qTier >= 2 ? evoSheet('fx_rock_erupt', qTier, qAcc) : 'fx_rock_erupt_flame', x1, gy - 36 * qK1, { w: br * 1.9, h: br * 2.1, dir: 1, rot: 0, life: 0.34 });
      addParticles(x1, gy - 6, 16, ['#ffb46a', '#ff7a3a', '#ffe27a', '#ff4a1c', '#3a140a'], { spMax: 230, up: 80, g: 480, lifeMax: 0.55, size: 2 });
      addFx({ type: 'lavaCrater', x: x1, y: gy, r: br, life: 0.8, seed: Math.random() * 50, tier: qTier });
      spawnLavaPool(x1, gy, poolW, poolLife, qTier, qAcc);
      shake(5, 0.22); sfx('boom');
    });
  }
  // 진화 평타 막타(3·4타) 추가 효과 — 근접 10종 (w4·w10·w12는 각 발사 경로에서 처리)
  function evoMeleeFinisher(w, finisher, s, tier) {
    if (!finisher || tier < 2) return;
    const id = w.id, dir = P.dir, acc = evoAccent(id), t3 = tier >= 3;
    const gy = P.y, fwd = s.x + s.w / 2;
    const wave = (sheet, x, y, vx, mult, opts) => addProj(Object.assign({ x: x, y: y, vx: vx, vy: 0, dmgMult: mult, team: 'player', kind: 'wave', pierce: 4, r: 12, color: evoCol(acc),
      life: 0.62, fxSheet: sheet, heavy: true, crit: false, ranged: true, tag: 'atk' }, opts || {}));
    if (id === 'w1') {
      // 쌍단검: T2 교차 스파크 → T3 그림자 분신 잔영 추가타
      addSheetFx(evoSheet('fx_slash_x', tier, acc), P.x + dir * 26, gy - 26, { w: 56 * (t3 ? 1.2 : 1), dir, rot: 0.2 * dir, life: 0.22 });
      if (t3) addTimer(0.08, () => {
        if (P.dead) return;
        const d0 = P.dir, bx = { x: d0 > 0 ? P.x + 10 : P.x - 10 - 58, y: P.y - 48, w: 58, h: 46 };
        addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 0.72, kb: 48, tag: 'atk', bleed: 1, life: 0.08 });
        fxOnBox(evoSheet('fx_q_flurry', 3, acc), bx, { dir: d0, rot: 0.25 * d0, life: 0.24 });
        pushGhost(0.26, -d0 * 4); addParticles(P.x + d0 * 30, P.y - 26, 10, ['#ff5a66', '#1a1016', '#ffb0a8'], { spMax: 180, vx: d0 * 60, lifeMax: 0.36 });
      });
    } else if (id === 'w2') {
      // 피의 대낫: T2 사슬 회전 참격 → T3 혈월 소용돌이 + 초승달 검기
      addSheetFx(evoSheet('fx_whirl', tier, acc), P.x + dir * 12, gy - 30, { w: 104 * evoS(tier), rot: 0.5 * dir, dir: 1, life: 0.28, alpha: 0.9 });
      if (t3) wave(evoSheet('fx_q_wave', 3, acc), P.x + dir * 56, gy - 28, dir * 640, 0.85, { r: 14, pierce: 5 });
    } else if (id === 'w3') {
      // 납도 카타나: T2 교차 스파크 → T3 잔영 다단 베기
      addSheetFx(evoSheet('fx_slash_x', tier, acc), P.x + dir * 34, gy - 28, { w: 62 * (t3 ? 1.18 : 1), dir, rot: -0.18 * dir, life: 0.22 });
      if (t3) for (let i = 0; i < 2; i++) addTimer(0.05 + i * 0.06, () => {
        if (P.dead) return;
        const d0 = P.dir, bx = { x: d0 > 0 ? P.x + 6 : P.x - 6 - 60, y: P.y - 44 + (i ? 10 : -8), w: 60, h: 26 };
        addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 0.5, kb: 30, tag: 'atk', life: 0.07 });
        fxOnBox(evoSheet('fx_slash_red', 3, acc), bx, { dir: d0, rot: mTilt(d0, i ? 0.12 : -0.1), life: 0.2 });
        pushGhost(0.22, -d0 * 3);
      });
    } else if (id === 'w5') {
      // 레이피어: T2 이중 은빛·청록 찌르기(공통 이중 잔광) → T3 고속 분신 직선 잔영 찌르기 (가느다란 직선 정체성 유지)
      const reach = WEAPON_REACH.w5 || 46;
      if (t3) for (let i = 0; i < 2; i++) addTimer(0.045 + i * 0.055, () => {
        if (P.dead) return;
        const d0 = P.dir, bx = { x: d0 > 0 ? P.x + 8 : P.x - 8 - (reach + 36), y: P.y - 30 + (i ? 6 : -6), w: reach + 36, h: 12 };
        addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 0.48, kb: 22, tag: 'atk', life: 0.06 });
        fxOnBox(evoSheet('fx_thrust', 3, acc), bx, { dir: d0, rot: 0, life: 0.14 });
        pushGhost(0.2, -d0 * 4);
      });
    } else if (id === 'w6') {
      // 거대 대검: T2 은빛 이중 호선 → T3 거대 혈월-청록 관통 대검기 + 균열
      addSheetFx(evoSheet('fx_enemy_slam', tier, acc), P.x + dir * 54, gy - 4, { w: 138 * evoS(tier), h: 56, dir: 1, rot: 0, life: 0.3, anchored: true });
      if (t3) wave(evoSheet('fx_q_wave', 3, acc), P.x + dir * 62, gy - 28, dir * 600, 0.95, { r: 16, pierce: 5 });
    } else if (id === 'w7') {
      // 철사슬 창: T2 사슬 충격파 → T3 심연 다중 사슬 폭발
      addSheetFx(evoSheet('fx_enemy_slam', tier, acc), P.x + dir * 56, gy - 6, { w: 86 * evoS(tier), h: 50, dir: 1, rot: 0, life: 0.24, anchored: true });
      if (t3) {
        for (let i = 0; i < 2; i++) {
          const bx = { x: dir > 0 ? P.x + 34 + i * 34 : P.x - 34 - i * 34 - 40, y: gy - 50, w: 40, h: 44 };
          addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 0.52, kb: 60, tag: 'atk', heavy: true, life: 0.08 });
          fxOnBox(evoSheet('fx_whirl', 3, acc), bx.x + 20, bx.y + 22, { dir: 1, rot: i * 1.1, life: 0.24 });
        }
      }
    } else if (id === 'w8') {
      // v1.4.20 — 채찍 펼쳐짐: T2 은빛 / T3 월식 청록+은빛 이중 잔광은 drawWhipFx 가 그리고,
      //   T3 막타는 펼쳐진 채찍 끝단에 '월식 폭발'을 연계한다 (끝단 스냅 순간 evoBurst).
      if (t3) addTimer(0.10, () => {
        if (P.dead) return;
        const wl = P._whipLast;
        if (!wl || wl.variant !== 2) return;
        const inf = whipInk(whipGeom(2, wl.dir, wl.ox, wl.oy, wl.k));
        evoBurst(inf.tipX, inf.tipY, 70, 0.9, acc, 'atk', { kb: 70, magic: true, sheet: 'fx_enemy_slam', strike: { burn: 1, heavy: true } });
        addParticles(inf.tipX, inf.tipY, 14, evoPart(acc).concat(['#4de3d2', '#8ff5ea', '#ffffff']), { spMax: 220, up: 46, g: 70, lifeMax: 0.5, size: 2 });
        shake(3.2, 0.14);
      });
    } else if (id === 'w9') {
      // 용광로 파괴자: T2 광역 용광로 화염 충격 → T3 용암 균열 기둥 분출
      addSheetFx(evoSheet('fx_enemy_slam', tier, acc), P.x + dir * 50, gy - 6, { w: 112 * evoS(tier), h: 58, dir: 1, rot: 0, life: 0.28, anchored: true });
      if (t3) for (let i = 0; i < 2; i++) {
        const px = P.x + dir * (46 + i * 42), box = { x: px - 17, y: gy - 80, w: 34, h: 82 };
        addStrike({ x: box.x, y: box.y, w: box.w, h: box.h, mult: 0.72, kb: 80, tag: 'atk', heavy: true, burn: 1, life: 0.1 });
        fxOnBox(evoSheet('fx_rock_erupt', 3, acc), box, { dir: 1, rot: 0, life: 0.36 });
      }
    } else if (id === 'w11') {
      // 가시 피 건틀릿: T2 가시 혈월 스파크 → T3 핏빛 가시 폭발
      addSheetFx(evoSheet('fx_q_flurry', tier, acc), P.x + dir * 28, gy - 28, { w: 52 * evoS(tier), dir, rot: 0.2 * dir, life: 0.24 });
      if (t3) {
        const box = { x: dir > 0 ? P.x + 2 : P.x - 2 - 54, y: gy - 68, w: 54, h: 68 };
        addStrike({ x: box.x, y: box.y, w: box.w, h: box.h, mult: 0.85, kb: 120, tag: 'atk', heavy: true, bleed: 1, life: 0.1 });
        fxOnBox(evoSheet('fx_rock_erupt', 3, acc), box, { dir, rot: 0, life: 0.36 });
        addParticles(P.x + dir * 24, gy - 30, 14, ['#ff5a66', '#ffb0a8', '#ffffff'], { spMax: 210, up: 40, lifeMax: 0.45 });
      }
    } else if (id === 'w0') {
      // 녹슨 철검: T2 은빛 이중 호선(공통 이중 잔광) → T3 혈월-청록 관통 검기 + 지면 균열
      if (t3) {
        wave(evoSheet('fx_q_wave', 3, acc), P.x + dir * 52, gy - 26, dir * 660, 0.82, { r: 13, pierce: 4 });
        addSheetFx(evoSheet('fx_enemy_slam', 3, acc), P.x + dir * 50, gy - 4, { w: 122, h: 50, dir: 1, rot: 0, life: 0.3, anchored: true });
      }
    }
  }
  function armorGradeIdx(id) { return gradeIdx(meta.grade && meta.grade.armor, id || P.armor); }
  function armorGrade(id) { return ARMOR_GRADES[armorGradeIdx(id)]; }
  function armorGradeDmgMul() { return armorGrade(P.armor).dmgMul; }
  function curSharpen(id) { return clamp((P.sharpen && P.sharpen[id || P.weapons[P.cur]]) || 0, 0, 8); }
  function curEngrave(id) { return (P.engrave && P.engrave[id || P.weapons[P.cur]]) || []; }
  function hasEngrave(k) { return curEngrave().includes(k); }
  function greedMul() { return 1 + skVal('greedPct'); }
  // v1.4.0 기억의 서고 — 혈석 획득 시 확률 +1(혈석의 감각) · 설계도 확률 ↑(설계도의 기억)
  function gainBloodstone(n) {
    let g = Math.max(0, Math.round(n || 0));
    const ch = clamp(skVal('bloodstoneChance'), 0, 0.75);
    if (ch > 0 && Math.random() < ch) g += 1;
    if (g > 0) { meta.bloodstone = (meta.bloodstone || 0) + g; hudDirty = true; }
    return g;
  }
  function blueprintChance(base) { return Math.min(0.95, base * (1 + skVal('blueprintPct'))); }
  function recalcStats(healAll) {
    // tag counts: 2 weapons + relics
    const tags = {};
    for (const wid of P.weapons) { const w = WEAPONS.find(x => x.id === wid); if (w) w.tags.forEach(t => tags[t] = (tags[t] || 0) + 1); }
    for (const rid of P.relics) { const r = relicById(rid); if (r) r.tags.forEach(t => tags[t] = (tags[t] || 0) + 1); }
    statCache = { tags };
    P.maxRelics = 6 + Math.round(skVal('relicSlot')) + (hasRelic(25) ? 1 : 0);
    P.armor = meta.activeArmor; P.armorParts = P.armor === 'basic' ? 4 : (meta.armorCrafted[P.armor] || 0);
    let maxHp = (120 + skVal('maxHpFlat') + armorGrade(P.armor).hp) * (1 + skVal('maxHpPct'));
    if (P.armor === 'heavy' && P.armorParts >= 2) maxHp += 40;
    maxHp = Math.max(30, Math.round(maxHp * (P.curseHpMul || 1)));
    P.maxHp = maxHp;
    P.maxMp = 60 + skVal('maxMpFlat');
    let regen = 4 * (1 + skVal('mpRegenPct'));
    if (P.armor === 'dawn' && P.armorParts >= 2) regen *= 1.5;
    P.mpRegen = regen;
    P.dashMax = 1 + Math.round(skVal('dashCharge'));
    if (P.armor === 'assassin' && P.armorParts >= 2) { /* speed & dash cd handled live */ }
    if (healAll) { P.hp = P.maxHp; P.mp = Math.floor(P.maxMp * 0.75); }
    P.hp = Math.min(P.hp, P.maxHp); P.mp = Math.min(P.mp, P.maxMp);
    hudDirty = true;
  }
  function atkPower() {
    return 10 * (1 + skVal('atkPct')) * (1 + (meta.enhance || 0) * 0.05) * weaponGrade().atk * (1 + curSharpen() * 0.06);
  }
  function armorOn(n) { return P.armorParts >= n; }

  // ---------------------------------------------------------- run lifecycle
  function startRun() {
    P.relics = []; P.startRelicGranted = null;
    // v1.4.7 — 해금한 유물 중 시작 유물 1개(meta.startRelic)를 판 시작 즉시 장착하고 출발
    if (meta.startRelic != null && isRelicMemoryUnlocked(meta.startRelic) && RELICS[meta.startRelic]) {
      P.relics.push(meta.startRelic); P.startRelicGranted = meta.startRelic; discoverRelic(meta.startRelic);
    }
    const sw = meta.startWeapon || 'w0';
    // v1.4.5 — 출발 무기 2슬롯: meta.startWeapon(1번) · meta.startWeapon2(2번 보조)를 그대로 [주무기, 보조] 로 장착(서로 다은 2개 보장)
    const sw2raw = meta.startWeapon2 || (sw === 'w1' ? 'w0' : 'w1');
    const sw2 = sw2raw === sw ? (sw === 'w1' ? 'w0' : 'w1') : sw2raw;
    P.weapons = [sw, sw2];
    P.cur = 0;
    P.souls = 0; P.fragments = 0; P.aw = 0; P.awT = 0; P.reviveUsed = false;
    P.pactDmg = 1; P.curseDmg = 0; P.curseHpMul = 1;   // v1.3.0 이벤트(피의 계약 · 도박 · 저주) 효과는 회차 한정
    P.frenzyT = 0; P.shadowCloneT = 0; P.swapCritForceT = 0; P.guardShield = 0; P.dawnReviveUsed = false; P.awTMax = 8; P.dashHitSet = new Set(); P.dashSlashFxT = 0;
    P.sharpen = {}; P.engrave = {}; P.pogoCd = 0; P.pogoCount = 0; P.bowGlowT = 0; P.bowGlowPose = null;
    G.checkpoint = { openedActs: [] }; G.revealed = {}; G.fromRun = false;
    G.v11 = { wallsBroken: 0, crates: 0, pogo: 0, cages: 0, guards: 0 };
    P.qcd = [0, 0]; P.atkCd = 0; P.comboStep = 0; P.charging = false; P.chargeT = 0; P.chargeFullFx = false; P.flipBack = false; P.w4FlipLandT = 0; P.swapCd = 0; P.lastAtkStep = 0; P.attackAnimT = 0; P.djumpT = 0; P.atkCount = 0; P.atkSeq = [];
    P.swapBuffT = 0; P.swapAspdT = 0; P.swapCritT = 0; P.dashT = 0; P.dashCharges = 1; P.stopT = 0; P.qWindT = 0; P.bowTwangT = 0; P.jumpBuf = 0; P.dashBuf = 0; P.atkBuf = 0; P.ghostT = 0; P.riposteT = 0; P.parryT = 0;
    P.shieldReady = hasRelic(22);
    // v1.4.0 기억의 주인 — 회귀 시작 시 무작위 유물 1개 + 혈석 2개 (v1.4.8: 이미 보유한 시작 유물 제외)
    if (sk('archive_t6a') > 0) {
      let pool = ((meta.unlockedRelics && meta.unlockedRelics.length) ? meta.unlockedRelics : relicDropPool()).filter(i => i >= 0 && i < RELICS.length && !P.relics.includes(i));
      let rid = pool.length ? choice(pool) : rollRelicReward(0.5);
      if (rid != null && !P.relics.includes(rid)) { P.relics.push(rid); discoverRelic(rid); }
      meta.bloodstone = (meta.bloodstone || 0) + 2;
    }
    P.state = 'idle'; P.dead = false; P.deadT = 0;
    G.combo = 0; G.comboT = 0;
    recalcStats(true);
    hudRenderRelics();
  }
  // v1.4.4 — 대장간에서 '출발 무기로'를 누르면 마을에 서 있는 지금 손의 주 무기도 즉시 바꿔 준다.
  //   startRun 과 같은 장비 규칙: w1 쌍단검은 보조 w0, 그 외에는 보조 w1.
  //   보조 슬롯에 같은 무기가 이미 있으면 이전 주 무기를 보조로 내려 중복을 없앤다(기존 규칙과 충돌 없음).
  function equipStartWeaponNow(id, slot) {
    if (G.scene !== 'village' || !id || !P.weapons || !P.weapons.length) return false;
    slot = slot === 1 ? 1 : 0;
    const other = 1 - slot;
    const prev = P.weapons[slot], prevOther = P.weapons[other];
    if (prev === id) return true;
    // 서로 다른 2개 무기 보장: 반대 슬롯이 같은 무기를 이미 들고 있으면 둘을 맞바꿔 끼운다
    if (prevOther === id && prev) P.weapons[other] = prev;
    else if (!prevOther || prevOther === id) P.weapons[other] = (id === 'w1' ? 'w0' : 'w1');
    P.weapons[slot] = id;
    if (slot === 0) P.cur = 0;
    P.comboStep = 0; P.comboT = 0; P.charging = false; P.chargeT = 0; P.atkCd = 0; P.qWindT = 0; P.lastAtkStep = 0;
    P.attackAnimT = 0; P.attackAnimMax = 0; P.swingHist = []; P.qcd = [0, 0];
    recalcStats(); hudRenderRelics(); hudDirty = true;
    return true;
  }
  function resetMeta() {
    const keep = meta.flags.openingSeen;
    meta = defaultMeta(); meta.flags.openingSeen = false; saveMeta();
  }
  // v1.4.8 — 파츠 1개 제작: 제작서가 있는 파츠만, 순서 무관하게 개별 제작 · 2파츠부터 자동 착용(기본 갑주일 때) · 2/3/4세트 효과는 제작 파츠 수로 발동
  function craftArmorPart(setId, part) {
    const a = ARMORS.find(x => x.id === setId); if (!a || setId === 'basic' || part < 0 || part > 3) return false;
    if (!armorHasPartDesign(setId, part) || armorIsPartCrafted(setId, part)) return false;
    if ((meta.ash || 0) < a.cost) return false;
    meta.ash -= a.cost;
    meta.armorCraftedParts.push(armorPartKey(setId, part));
    meta.armorCrafted[setId] = armorCraftedCount(setId);
    if (meta.armorCrafted[setId] >= 2 && meta.activeArmor === 'basic') meta.activeArmor = setId;
    recalcStats(); saveMeta();
    return true;
  }

  // ---------------------------------------------------------- FX helpers
  let fxSeq = 0;
  const DRAW_STAT = { heldW8: 0, whipHandle: 0, whipPass: 0 };   // v1.4.20 QA — w8 공격 중 말린 채찍 대신 손잡이만 그리는지 그리기 호출 계측
  function addFx(o) { o._id = ++fxSeq; G.fx.push(o); }
  // spawn a pixel-dot VFX sheet animation (frames from FXS)
  function addSheetFx(sheet, x, y, opts) {
    opts = opts || {};
    if (!FXS[sheet]) return;
    addFx({ type: 'sheet', sheet, x, y, t: 0, life: opts.life || 0.26, w: opts.w || 72, h: opts.h || 0, dir: opts.dir || 1,
      flipY: !!opts.flipY, rot: opts.rot || 0, alpha: opts.alpha == null ? 1 : opts.alpha, delay: opts.delay || 0, add: !!opts.add, oy: opts.oy || 0, under: !!opts.under, anchored: !!opts.anchored, follow: false });
  }
  function addText(x, y, str, color, size, crit, kind) { G.texts.push({ x, y, str, color: color || '#fff', size: size || 10, crit: !!crit, kind: kind || null, t: 0, life: crit ? 0.85 : 0.62, vy: crit ? -52 : (kind ? -46 : -40), vx: kind ? rand(-6, 6) : rand(-14, 14) }); }
  function addParticles(x, y, n, colors, opts) {
    opts = opts || {};
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(opts.spMin || 30, opts.spMax || 140);
      G.particles.push({ x, y, vx: Math.cos(a) * sp + (opts.vx || 0), vy: Math.sin(a) * sp + (opts.vy || 0) - (opts.up || 0), g: opts.g == null ? 260 : opts.g, life: rand(opts.lifeMin || 0.25, opts.lifeMax || 0.55), t: 0, size: opts.size || randi(1, 3), color: choice(colors) });
    }
  }
  function shake(v, t) { G.shake = Math.max(G.shake, v); G.shakeT = Math.max(G.shakeT, t || 0.16); }
  // v1.0 directional camera punch + zoom punch: the view kicks a few pixels along the blow and the picture snaps
  // from 1.0 → ~1.025 and eases back (shake() stays for the omnidirectional rumble on Q / slams / deaths)
  function hitPunch(dir, power) {
    const p = clamp(power == null ? 0.5 : power, 0, 1.6);
    G.punchX = clamp((G.punchX || 0) + (dir || 1) * (1.9 + 2.3 * p), -8, 8);
    G.punchY = clamp((G.punchY || 0) - (0.6 + 0.7 * p), -4.5, 4.5);
    G.punchT = 0.13;
    const zp = (p >= 0.68) ? 0.025 : (0.006 + 0.016 * p);   // crit / finisher / heavy blow: 1.0 → 1.025 · light tap ≈ 1.013
    G.zoom = Math.max(G.zoom || 1, 1 + zp);
  }
  function flash(color, t) { G.flashCol = color; G.flashT = t || 0.1; }
  function toast(msg, dur) {
    const el = $('toast'); el.innerHTML = msg; el.classList.remove('hidden');
    // restart animation
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    G.toastT = dur || 2.2;
  }
  function addTimer(t, fn) { G.timers.push({ t, fn }); }

  // ---------------------------------------------------------- rooms
  const roomCache = {};
  function actRooms(act) { if (!roomCache[act]) roomCache[act] = makeActRooms(act); return roomCache[act]; }

  function clearRoom() {
    G.enemies = []; G.boss = null; G.strikes = []; G.hazards = []; G.projs = []; G.rains = []; G.pickups = [];
    G.fx = []; G.particles = []; G.texts = []; G.timers = []; G.amb = [];
    G.combo = 0; G.comboT = 0; G.roomClearT = 0; G.bossDefeatT = 0; G.zoom = 1; G.castDim = 0; G.roomGraceT = 0; G.punchX = 0; G.punchY = 0; G.punchT = 0;
    G.deathStarted = false; G.bossLootShown = false; G.deadQuoteT = 0; G.introT = 0;
    // 장면 전환으로 예약 타이머(G.timers)가 비워져도 반격 태세가 다음 장면까지 남지 않게 초기화
    P.riposteT = 0; P.parryT = 0;
    $('bossbar').classList.add('hidden'); $('bossbar').classList.remove('stagger');
  }
  function bossSay(b, text, dur) { b.lineQueue = [text]; b._lineShown = false; b.lineT = dur || 2.6; }
  // v1.3.0 — 보스의 말은 총 회귀 횟수가 아니라 "그 보스 방에 실제로 도달한 횟수"로 바뀐다.
  //   meta.bossReach[key]: 막 보스 '1'~'4', 중간보스 'm1'~'m4' · 보스 방에 들어올 때마다 1 증가 후 저장
  function bossReachKey(act, isMid) { return isMid ? ('m' + act) : String(act); }
  function countBossReach(act, isMid) {
    const k = bossReachKey(act, isMid);
    if (!meta.bossReach) meta.bossReach = defaultMeta().bossReach;
    meta.bossReach[k] = (meta.bossReach[k] || 0) + 1;
    saveMeta();
    return meta.bossReach[k];
  }
  function bossLine(def, kind, reach) {
    const arr = def && def[kind + 'ByReach'];
    const base = def ? def[kind] : '';
    if (arr && arr.length) {
      const r = reach || 1;
      const i = r <= 1 ? 0 : (r <= 3 ? 1 : 2);
      if (arr[i] != null) return arr[i];
      const last = arr[arr.length - 1]; if (last != null) return last;
    }
    return base || '';
  }
  function setupAmbient(theme) {
    G.amb = [];
    const n = 26;
    const colors = theme === 'teal' ? ['#4de3d2', '#8ff5ea', '#2b9a94'] : ['#ff7a4a', '#d43c3c', '#ffb46a'];
    for (let i = 0; i < n; i++) G.amb.push({ x: rand(0, W), y: rand(40, 350), vy: -rand(6, 24), vx: rand(-8, 8), s: rand(1, 2.4), a: rand(0.2, 0.75), c: choice(colors), ph: rand(0, 6.28) });
  }

  // ---------------- village ----------------
  function enterVillage(wake) {
    clearRoom();
    G.scene = 'village'; G.sceneT = 0; setBgm('village');
    // bg_village.webp is 1680x720 and locked 1:1 to the world at 0.5 px/unit -> world x 0..840.
    // the painted plaza line (building bases) sits at bg y=576 -> GROUND_Y = 288 for every sprite & shadow.
    const floorY = 288;
    G.room = {
      kind: 'village', bg: 'assets/bg_village.webp', floorY, w: 840, platforms: [],
      props: { bonfire: 402, gate: 768, anvil: 124, stall: 638 },
      npcs: [
        { id: 'blacksmith', x: 64, y: floorY, sprite: 'assets/npc0.png', label: '대장장이' },
        { id: 'scribe', x: 296, y: floorY, sprite: 'assets/npc1.png', label: '기억의 서기관' },
        { id: 'merchant', x: 590, y: floorY, sprite: 'assets/npc2.png', label: '약탈자 상인' },
      ],
    };
    setupAmbient('teal');
    P.x = 486; P.y = floorY; P.vx = 0; P.vy = 0; P.dir = 1; P.dead = false; P.hp = P.maxHp;
    P.invuln = 0; P.dashT = 0; P.charging = false; P.state = 'idle';
    P.wakeName = false;
    if (wake) { P.state = 'lying'; P.wakeT = 0; P.controlsLockT = 2.0; }
    else P.controlsLockT = 0.2;
    G.camX = clamp(P.x - W / 2, 0, Math.max(0, G.room.w - W));
    hudShow(true);
  }

  // ---------------- memory temple ----------------
  function enterTemple() {
    clearRoom();
    G.scene = 'temple'; G.sceneT = 0; setBgm('temple');
    const floorY = 279;
    G.room = {
      kind: 'temple', bg: 'assets/bg_temple.webp', floorY, w: 960, platforms: [],
      props: { altar: 480, portal: 766 },
      bounds: { minX: 70, maxX: 892 },
    };
    setupAmbient('teal');
    P.x = 480; P.y = floorY; P.vx = 0; P.vy = 0; P.dir = 1; P.dead = false;
    P.state = 'lying'; P.wakeT = 0; P.wakeName = false; P.controlsLockT = 2.3; P.invuln = 0; P.dashT = 0; P.charging = false;
    P.hp = Math.max(1, Math.round(P.maxHp * 0.3));
    G.camX = clamp(P.x - W / 2, 0, Math.max(0, G.room.w - W));
    hudShow(true);
    // summary toast
    const bonus = deathBonus;
    if (bonus > 0) setTimeout(() => toast('회귀의 결산 · 기억의 파편 <b>+' + bonus + '</b>', 2.8), 1200);
  }

  // ---------------- act rooms ----------------
  function checkpointOpenAct(act) {
    if (!G.checkpoint) G.checkpoint = { openedActs: [] };
    if (act >= 1 && act <= 4 && !G.checkpoint.openedActs.includes(act)) G.checkpoint.openedActs.push(act);
  }
  function enterActRoom(act, idx, opts) {
    opts = opts || {};
    clearRoom();
    G.bossLootShown = false; G.deathStarted = false;
    const defs = actRooms(act);
    const def = defs[idx];
    const wide = !!def.wide;
    // v1.3.1 — 4종 방 구조(A~D) × 막별 도트 배경 합성 캔버스(proc:wide<act><layout>)를 1회만 굽는다
    const wideKey = wide ? ensureWideComposite(act, def.layout || 'A') : null;
    const binfo = wide ? { bg: wideKey, floorY: WIDE_GEOM.floorY } : biomeOfAct(act, def.biome);
    const floorY = binfo.floorY;
    const worldH = wide ? WIDE_GEOM.worldH : 360;
    G.scene = def.kind === 'boss' ? 'boss' : 'combat';
    G.sceneT = 0;
    checkpointOpenAct(act);
    if (def.kind === 'sanctum') setBgm('temple');
    else if (def.kind === 'boss' || def.kind === 'midboss') setBgm('boss');
    else setBgm('combat', act);
    // v1.3.0 — 전투·정예·챌린지·중간보스·보스·갈림길 방은 정화(또는 돌파) 전까지 출구가 봉인된다
    const needsClear = def.kind === 'combat' || def.kind === 'elite' || def.kind === 'boss' || def.kind === 'midboss' || def.kind === 'challenge';
    G.room = {
      layout: def.layout || null,
      kind: def.kind, act, idx, biome: def.biome || null, wide, worldH,
      bg: binfo.bg, floorY, w: def.w, platforms: def.platforms, bgTile: true,
      props: {}, bounds: { minX: 20, maxX: def.w - 20 }, exitOpen: !needsClear, def,
      chest: def.chest ? { x: Math.round(def.w * 0.62), y: floorY, opened: false } : null,
      crates: (def.crates || []).map(([x, ty]) => ({ x, y: floorY, type: ty || 'crate', hp: 1, dead: false, hitT: 0 })),
      spikes: (def.spikes || []).map(([x, w]) => ({ x, w, y: floorY, t: 0 })),
      pendulums: (def.pendulums || []).map((p, i) => ({ x: p.x, len: wide ? 96 : Math.max(96, floorY - 22 - 26), amp: p.amp || 0.62, speed: p.speed || 1.15, ph: p.ph == null ? i * 1.7 : p.ph, pivotY: wide ? floorY - 120 : 22, hitT: 0 })),
      gates: def.gate ? [{ x: def.gate.x, w: GATE_C2_GEO.W_SPAN, open: false, openK: 0 }] : [],   // v1.4.15 — C-2안 세로 철창문: 차단 폭 = 문 폭 W_SPAN(48) = cx±24
      lever: def.lever ? { x: def.lever.x, y: floorY, pulled: false } : null,
      secretWalls: (def.secretWalls || []).map((s) => ({
        x: s.x, y: floorY, w: 64, h: 92, hp: 3, maxHp: 3, broken: false, hitT: 0, brk: 0,
        cage: { x: s.x + 18, y: floorY, freed: false, truth: s.cage == null ? null : s.cage },
        chest: s.chest ? { x: s.x + 46, y: floorY, opened: false } : null,
      })),
      // v1.4.7 — 각 막 첫 방(idx 0)에 마을 귀환 청록 잔불을 반드시 배치 (포탈로 2~4막으로 건너뛰어도 첫 방에서 바로 마을 귀환)
      bonfire: (def.bonfire != null || idx === 0) ? { x: def.bonfire != null ? def.bonfire : 150, y: floorY, used: false } : null,
      scribe: null,   // v1.4.7 — 눈먼 서기관의 잔영 제거 (구 세이브·외부 참조가 빈 값을 만져도 크래시 없도록 null 유지)
      altar3: def.altar3 != null ? { x: def.altar3, y: floorY, used: false } : null,
      minibossWave: 0, eliteRewarded: false, waveIdx: 0, waveT: 0,
      event: def.kind === 'event' ? { type: def.event, x: Math.round(def.w * 0.56), y: floorY, used: false, plays: 0, last: null } : null,
      challenge: def.kind === 'challenge' ? { t: 0, idx: 0, done: false, duration: def.challenge.duration, grace: 1.0 } : null,
      branch: def.branch ? { left: def.branch.left, right: def.branch.right, leftLabel: def.branch.leftLabel, rightLabel: def.branch.rightLabel } : null,
    };
    setupAmbient((act >= 3 && def.kind !== 'sanctum') || def.biome === 'torture' || def.biome === 'balcony' ? 'crimson' : 'teal');
    // v1.3.0 — 넓어진 3~4층 복층 방: 몬스터를 1~4층 전 층에 고르게 분산 배치한다 (방 진입 260px 안전거리 · 0.85초 선공 유예 유지)
    const spawnX = opts.fromRight ? def.w - 70 : 48;
    const SAFE = 260;
    const lo = spawnX >= def.w / 2 ? 44 : spawnX + SAFE;
    const hi = spawnX >= def.w / 2 ? spawnX - SAFE : def.w - 56;
    const mbX = clamp(Math.round(lo + (hi - lo) * (spawnX >= def.w / 2 ? 0.34 : 0.62)), lo, hi);
    if (wide) {
      if (def.enemies && def.enemies.length) spawnWideEnemies(def.enemies, lo, hi);
      if (def.miniboss) {
        const mb = spawnEnemy(def.miniboss, mbX, act, true);
        mb.miniBoss = true; mb.name = '붉은 실에 조종당하는 정예 수호자';
        mb.maxHp = Math.round(mb.maxHp * 1.6); mb.hp = mb.maxHp;
        mb.y = floorY; mb.groundY = null; mb.perched = false; mb.perchPlat = null; mb.tier = 1;
      }
      for (const e of G.enemies) e.cd = Math.max(e.cd, 0.85);
    } else {
      // (구 2층 방 호환 경로)
      const ledgeSlots = (def.platforms || []).filter(p => p.w >= 34 && p.y <= floorY - 18).map(p => {
        const a = Math.max(p.x + 12, lo), b = Math.min(p.x + p.w - 12, hi);
        if (b - a < 8) return null;
        return { x: (a + b) / 2, y: p.y, span: b - a };
      }).filter(Boolean).sort((a, b) => b.x - a.x);
      if (def.miniboss) {
        const mb = spawnEnemy(def.miniboss, mbX, act, true);
        mb.miniBoss = true; mb.name = '붉은 실에 조종당하는 정예 수호자';
        mb.maxHp = Math.round(mb.maxHp * 1.6); mb.hp = mb.maxHp;
        mb.y = floorY; mb.groundY = null; mb.perched = false; mb.perchPlat = null;
      }
      if (def.enemies && def.enemies.length) {
        const n = def.enemies.length;
        const span = Math.max(1, hi - lo);
        const per = n >= 2 && ledgeSlots.length ? Math.max(2, Math.round(n / Math.max(1, Math.min(ledgeSlots.length, Math.ceil(n / 3))))) : 0;
        const ledgeIdx = new Set();
        for (let i = 0; i < n && ledgeIdx.size < ledgeSlots.length; i++) if (per && i % per === 1) ledgeIdx.add(i);
        const floorN = n - ledgeIdx.size;
        let fj = 0, lj = 0;
        for (let i = 0; i < n; i++) {
          const [type, , , elite] = def.enemies[i];
          if (ledgeIdx.has(i)) {
            const L = ledgeSlots[lj++];
            const jx = (Math.random() - 0.5) * Math.min(14, Math.max(0, L.span - 16));
            spawnEnemy(type, clamp(L.x + jx, 30, def.w - 30), act, !!elite, L.y);
          } else {
            const base = floorN === 1 ? lo + span * (def.miniboss ? 0.16 : 0.5) : lo + span * ((fj + 0.45) / floorN);
            const jx = (Math.random() - 0.5) * Math.min(34, span / (floorN * 2.5 + 1));
            fj++;
            spawnEnemy(type, clamp(base + jx, 30, def.w - 30), act, !!elite, null);
          }
        }
      }
    }
    G.roomGraceT = 0.85;
    // perched enemies stay on the painted stone ledge they spawned on — clamped inside the ledge & the safe range
    for (const e of G.enemies) if (e.perched) {
      e.perchPlat = G.room.platforms.find(p => Math.abs(p.y - e.y) < 0.6 && e.x >= p.x - 2 && e.x <= p.x + p.w + 2) || null;
      if (e.perchPlat) e.x = clamp(e.x, Math.max(e.perchPlat.x + 8, lo), Math.min(e.perchPlat.x + e.perchPlat.w - 8, hi));
      else { e.perched = false; e.perchPlat = null; e.groundY = null; e.y = floorY; e.x = clamp(e.x, lo, hi); }
    }
    for (const e of G.enemies) e.cd = Math.max(e.cd, 0.85);
    if (def.boss) { spawnBoss(def.boss); if (G.boss) G.boss.reach = countBossReach(act, false); }   // v1.3.0 보스 방 실제 도달 횟수 누적
    if (def.kind === 'midboss') {
      const mb = spawnMidBoss(act); mb.reach = countBossReach(act, true);
      G.introT = 1.0; mb.state = 'intro'; mb.t = 0.9;
      addTimer(1.0, () => { if (G.boss && !G.boss.dead) bossSay(G.boss, bossLine(G.boss.def, 'intro', G.boss.reach), 3.0); });
    }
    // player placement
    P.x = spawnX; P.y = floorY; P.vx = 0; P.vy = 0; P.dir = 1;
    P.onGround = true; P.jumpsLeft = 2; P.dashCharges = P.dashMax; P.dashCd = 0;
    P.charging = false; P.chargeT = 0; P.chargeFullFx = false; P.atkCd = 0; P.swapCd = 0; P.state = 'idle'; P.controlsLockT = 0; P.djumpT = 0; P.flipBack = false; P.w4FlipLandT = 0; P.stopT = 0; P.qWindT = 0; P.landT = 0; P.lungeT = 0; P.landMax = 0.16; P.trail = []; P.atkBuf = 0; P.ghostT = 0; P.swingHist = []; P.bowGlowT = 0; P.bowGlowPose = null;
    P.pogoCd = 0;
    P.shieldReady = hasRelic(22);
    P.dawnReviveUsed = false;   // v1.4.0 꺼지지 않는 불씨 — 구역(방)당 1회
    P.dashHitSet = new Set();
    // v1.4.14 — '불씨의 가호'(dawn_t3c) 개편: 전투 방 진입 시 최대 체력 비례 불씨 보호막 부여 (레벨당 8% · 기존 guardShield 재사용)
    const shieldRoom = def.kind === 'combat' || def.kind === 'elite' || def.kind === 'challenge' || def.kind === 'midboss' || def.kind === 'boss';
    const esp = shieldRoom ? skVal('emberShieldPct') : 0;
    P.guardShield = esp > 0 ? Math.round(P.maxHp * esp) : 0;
    if (P.guardShield > 0) {
      addText(P.x, P.y - 60, '불씨 보호막 ' + P.guardShield, '#ffe9a8', 9);
      addFx({ type: 'ring', x: P.x, y: P.y - 20, r0: 10, r1: 72, life: 0.42, color: '#ffe9a8', width: 4 });
    }
    G.camX = clamp(P.x - W / 2, 0, Math.max(0, def.w - W));
    G.camY = wide ? clamp(P.y - 250, 0, Math.max(0, worldH - H)) : 0;
    hudShow(true);
    if (idx === 0) showActTitle(act);
    if (def.boss && G.boss) {
      G.introT = 1.0; G.boss.state = 'intro'; G.boss.t = 0.9;
      const bb = G.boss;
      addTimer(1.0, () => { if (G.boss && !G.boss.dead) bossSay(bb, bossLine(bb.def, 'intro', bb.reach), 3.0); });
    }
    if (P.hp <= 0) P.hp = P.maxHp;
  }

  // v1.3.0 — 3~4층 복층 방 몬스터 분산 배치: [type, frac(1층 비율), tier(1~4층), elite?]
  //   tier 1 = 바닥(frac 비율 등간격) · tier 2~4 = 해당 층의 큰 발판(석조 회랑·나무 다리·발코니) 위에 균등 배치 · 비행형은 그 층 공중에 뜬다.
  function spawnWideEnemies(list, lo, hi) {
    const room = G.room, act = room.act, def = room.def;
    const tierPlats = { 1: null };
    for (let t = 2; t <= 4; t++) {
      const ty = WIDE_GEOM.tiers[t - 1];
      tierPlats[t] = (def.platforms || []).filter(p => Math.abs(p.y - ty) < 0.6 && p.w >= 80 && Math.min(p.x + p.w, hi) - Math.max(p.x, lo) >= 40).sort((a, b) => a.x - b.x);
    }
    const groups = { 1: [], 2: [], 3: [], 4: [] };
    for (const it of list) { const t = clamp(it[2] || 1, 1, 4); groups[t].push(it); }
    groups[1].forEach((it, i) => {
      const type = it[0], frac = it[1], elite = it[3];
      const f = frac == null ? (i + 0.5) / groups[1].length : frac;
      const x = clamp(lo + f * (hi - lo) + (Math.random() - 0.5) * 22, lo, hi);
      const e = spawnEnemy(type, x, act, !!elite, null); e.tier = 1;
    });
    for (let t = 2; t <= 4; t++) {
      const g = groups[t]; if (!g.length) continue;
      const plats = tierPlats[t];
      g.forEach((it, j) => {
        const type = it[0], elite = it[3];
        const d = ENEMY_DEFS[type]; const fly = d.ai === 'flyer' || d.ai === 'gargoyle';
        let x, py;
        if (plats && plats.length) {
          const p = plats[Math.floor(j * plats.length / g.length)];
          const a = Math.max(p.x + 10, lo), b = Math.min(p.x + p.w - 10, hi);
          x = clamp(a + (b - a) * rand(0.3, 0.7), lo, hi); py = p.y;
        } else { x = clamp(lo + (j + 0.5) / g.length * (hi - lo), lo, hi); py = WIDE_GEOM.tiers[t - 1]; }
        const e = spawnEnemy(type, x, act, !!elite, fly ? null : py);
        e.tier = t;
        if (fly) { e.spawnY = py - 58 - rand(0, 18); e.y = e.spawnY; }
      });
    }
  }

  function showActTitle(act) {
    const A = ACTS[act]; const el = $('act-title');
    el.innerHTML = `<div class="t1">ACT ${['', 'I', 'II', 'III', 'IV'][act]}</div><div class="t2">${A.name}</div><div class="t3">${A.en}</div>`;
    el.classList.remove('hidden'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    setTimeout(() => el.classList.add('hidden'), 3300);
  }

  // ---------------------------------------------------------- entities: enemies
  function spawnEnemy(type, x, act, elite, perchY) {
    const d = ENEMY_DEFS[type];
    const a = act || (G.room && G.room.act) || 1;
    const df = (typeof ACT_DIFF !== 'undefined' && ACT_DIFF[a]) || { hp: 1, dmg: 1, cd: 1, spd: 1 };
    const fly = (d.ai === 'flyer' || d.ai === 'gargoyle') && !(d.ai === 'gargoyle' && perchY != null);
    // v1.4.13b — 허공 몹 근절: 비행형이 아니면 소환 즉시 '실제로 그려진 발판(room.platforms)' 위에 붙인다.
    //   (초기 배치뿐 아니라 웨이브·챌린지·정예 웨이브 소환도 포함 — 예전엔 enterActRoom 의 초기 몹 루프만 perchPlat 을 붙여서
    //    웨이브로 소환된 사제·광신도·인형사가 발판 경계를 넘어 허공을 걸었다.)
    //   그 높이·그 x 에 발판이 없으면 허공에 띄우지 않고 바닥(floorY)으로 내린다.
    let perchPlat = null;
    if (!fly && perchY != null) {
      const plats = (G.room && G.room.platforms) || [];
      const cover = (p) => Math.min(p.x + p.w, x + 1) - Math.max(p.x, x - 1);
      perchPlat = plats.filter(p => Math.abs(p.y - perchY) < 0.6 && x >= p.x - 2 && x <= p.x + p.w + 2).sort((p1, p2) => cover(p2) - cover(p1))[0] || null;
      if (perchPlat) x = clamp(x, perchPlat.x + 8, perchPlat.x + perchPlat.w - 8);
      else perchY = null;
    }
    const onPerch = !fly && perchY != null;
    const hpMul = (elite ? 1.7 : 1) * df.hp;
    const e = {
      type, def: d, x, y: fly ? (G.room ? G.room.floorY : ACTS[a].floorY) - 130 - rand(0, 40) : (onPerch ? perchY : (G.room ? G.room.floorY : ACTS[a].floorY)),
      groundY: onPerch ? perchY : null, perched: onPerch, perchPlat,
      spawnY: 0, w: d.w, h: d.h, hp: Math.round(d.hp * hpMul), maxHp: Math.round(d.hp * hpMul), dmg: Math.round(d.dmg * df.dmg), diff: df,
      vx: 0, vy: 0, dir: -1, state: 'idle', t: 0, cd: rand(0.6, 1.8), flash: 0,
      bleed: 0, bleedT: 0, burn: 0, burnT: 0, burnTick: 0, stun: 0, dead: false, fly, elite: !!elite,
      sprite: A('assets/enemy' + d.sprite + '.png'), hitCd: 0, windT: 0, atkT: 0, move: null, movesUsed: [],
      stopT: 0, wallHitT: 0, bounceT: 0, bowlCd: 0, stuckT: 0,
    };
    e.spawnY = e.y;
    G.enemies.push(e);
    return e;
  }
  function enemyRect(e) { return cx(e.x - e.w / 2, e.y - e.h, e.w, e.h); }
  function playerRect() { return cx(P.x - P.w / 2, P.y - P.h, P.w, P.h); }

  // ---------------------------------------------------------- entities: boss
  function spawnBoss(num) {
    const d = BOSSES[num];
    setBgm(num === 4 ? 'eclipse' : 'boss');
    const b = {
      isBoss: true, num, def: d, name: d.name, sprite: d.sprite, w: d.w, h: d.h,
      x: Math.round((G.room.w - W / 2) + 60), y: G.room.floorY, vx: 0, vy: 0, dir: -1,
      hp: d.hp, maxHp: d.hp, flash: 0, state: 'intro', t: 0, cd: 1.15, phase: 1,
      enraged: false, enrageDone: false, dead: false, deadT: 0, stun: 0, bleed: 0, bleedT: 0, burn: 0, burnT: 0, burnTick: 0,
      poise: 0, poiseMax: ({ 1: 80, 2: 95, 3: 110, 4: 130 })[num] || 80, poiseCd: 0, poiseIdleT: 0, staggerMax: ({ 1: 1.8, 2: 1.9, 3: 2.0, 4: 2.2 })[num] || 1.9, staggerDur: 1.9, stopT: 0, stuckT: 0, hover: 0, tele: 0, sub: 0, subT: 0, atk: '', hitSet: null, dashVx: 0, alpha: 1,
      lineQueue: null, lineT: 0, cracks: 0,
    };
    if (num === 2) { b.hover = 26; }
    b.x = clamp(b.x, 200, G.room.w - 140);
    G.boss = b;
    const bb = $('bossbar'); bb.classList.remove('hidden'); bb.classList.remove('stagger');
    $('boss-name').textContent = d.en;
    $('boss-fill').style.width = '100%';
    const pf = $('boss-poise-fill'); if (pf) pf.style.width = '0%';
    return b;
  }

  // ---------------------------------------------------------- combat core
  // v1.3.0 — 막 중간 보스(Mid-Boss) 소환: 큰 도트 아틀라스(적 1종을 scale 배율로 확대) + 고유 패턴
  function spawnMidBoss(act) {
    const d = MIDBOSSES[act] || MIDBOSSES[1];
    setBgm('boss');
    const src = ENEMY_DEFS[d.srcType] || ENEMY_DEFS.jailer;
    const b = {
      isBoss: true, isMid: true, midAct: act, animKey: d.animKey, scale: d.scale || 1.4, num: 0, def: d, name: d.name,
      sprite: A('assets/enemy' + src.sprite + '.png'), w: d.w, h: d.h,
      x: Math.round((G.room.w - W / 2) + 60), y: G.room.floorY, vx: 0, vy: 0, dir: -1,
      hp: d.hp, maxHp: d.hp, flash: 0, state: 'intro', t: 0, cd: 1.15, phase: 1,
      enraged: false, enrageDone: false, dead: false, deadT: 0, stun: 0, bleed: 0, bleedT: 0, burn: 0, burnTick: 0, burnT: 0,
      poise: 0, poiseMax: d.poiseMax || 70, poiseCd: 0, poiseIdleT: 0, staggerMax: d.stagger || 1.7, staggerDur: d.stagger || 1.7, stopT: 0, stuckT: 0, hover: 0, tele: 0, sub: 0, subT: 0, atk: '', hitSet: null, dashVx: 0, alpha: 1, lineQueue: null, lineT: 0, cracks: 0,
    };
    b.x = clamp(b.x, 200, G.room.w - 140);
    G.boss = b;
    const bb = $('bossbar'); bb.classList.remove('hidden'); bb.classList.remove('stagger');
    $('boss-name').textContent = d.en;
    $('boss-fill').style.width = '100%';
    const pf = $('boss-poise-fill'); if (pf) pf.style.width = '0%';
    return b;
  }
  function addStrike(s) {
    // s: {x,y,w,h,mult,kb,tag('atk'|'q'|'swap'|'fx'),kind,life,color,follow,followDx,followDy,crit,critForced,onHit,delay,bleed,burn,heavy,noHit,noconsume}
    s.life = s.life == null ? 0.09 : s.life; s.max = s.life;
    s.hitSet = new Set(); s.t = 0; s.tag = s.tag || 'atk';
    s.bleed = s.bleed == null ? 0 : s.bleed;
    G.strikes.push(s);
    return s;
  }
  function addHazard(h) {
    // {x,y,w,h,delay,active,dmg,dir,kb,color,shape:'rect'|'circle',r,follow(bool player-target),onTrigger}
    h.delay = h.delay == null ? 0.5 : h.delay; h.active = h.active == null ? 0.16 : h.active;
    h.t = 0; h.state = 'warn'; G.hazards.push(h); return h;
  }
  function addProj(p) {
    p.life = p.life == null ? 1.8 : p.life; p.t = 0; p.team = p.team || 'enemy';
    p.r = p.r || 5; p.pierce = p.pierce || 0; p.hitSet = p.hitSet || new Set(); p.grav = p.grav || 0;
    G.projs.push(p); return p;
  }
  function addRain(r) { r.t = 0; r.delay = r.delay == null ? 0.5 : r.delay; G.rains.push(r); }

  function projSpeedMul() { return (hasRelic(21) ? 1.3 : 1) * (1 + skVal('projSpeedPct')); }
  function projPierceBonus() { return (hasRelic(21) ? 1 : 0) + (tagTier('ranged') >= 4 ? 1 : 0) + Math.round(skVal('projPierce')); }

  function fireArrow(mult, charge, kind, anchor) {
    const tier = weaponTier('w4'), acc = evoAccent('w4');   // v1.4.7 — 성벽 장궁 T3 = 월식 청록·은빛(eclipse) 통일
    // v1.4.9 — 화살은 손에 든 활의 화살대·화살촉 실좌표(bowAnchor)에서 출발한다 (구 y = P.y-20 은 활보다 24px 아래였다)
    const an = anchor || bowAnchor(0, 0);
    const y = an.tipY, ax0 = an.tipX;
    const sp = (kind === 'rain' ? 0 : 520) * projSpeedMul();
    const full = charge >= 1;
    const rainMode = kind === 'rain' || kind === 'rain_evo';
    let pierce = (full ? 1 : 0) + projPierceBonus() + (full && tier >= 2 ? 1 : 0);
    // v1.4.7 A안 — T3 풀차지 3발 월식(청록·은빛) 부채꼴 일제 사격 + 착탄 월식 충격파 + 둔화 (전부 청록·은빛 톤)
    if (full && tier >= 3 && !rainMode) {
      const spd = sp * 1.05;
      const boom = (e) => {
        const bx = e.x, by = e.y - e.h * 0.5;
        evoBurst(bx, by, 56, 0.5, acc, 'atk', { kb: 70, strike: { heavy: false, crit: false, slow: 1.2, life: 0.08 } });
      };
      for (const a of [-0.14, 0, 0.14]) addProj({ x: ax0, y, vx: Math.cos(a) * spd * P.dir, vy: Math.sin(a) * spd, dmgMult: mult * (a === 0 ? 1 : 0.8), team: 'player', kind: 'arrow',
        pierce: pierce + 1, r: 7, crit: true, color: evoCol(acc), life: 1.3, heavy: true, ranged: true, slow: 1.2, onHit: boom, evo: 3, evoT: 3, bright: true, flat: true });
      // v1.4.9 — 뭉툭한 불꽃 시트(fx_arrow/fx_q_wave) 대신 3방향 날렵한 빛살 + 활시위 튕김 잔광
      for (const a of [-0.14, 0, 0.14]) bowShotFx(an, { tier: 3, full: true, ang: Math.atan2(Math.sin(a) * spd, Math.cos(a) * spd * P.dir), k: a === 0 ? 1.1 : 0.9, string: a === 0 });
      addFx({ type: 'bowGlint', x: an.tipX, y: an.tipY, dir: P.dir, silver: false, life: 0.24 });   // 활촉 십자 별빛 한 번 더 (풀차지 발사)
      if (kind !== 'rain') P.bowTwangT = 0.24;
      sfx('slash', 'w4');
      return;
    }
    // v1.4.7 — 일반 차지 사격도 청록·은빛 톤 통일 (약차지 은청록 · 풀차지 청록 · T2 은빛 · T3 월식 청록)
    const col = tier >= 3 ? evoCol(acc) : full && tier >= 2 ? '#dff0ff' : full ? '#8ff5ea' : '#bfe8ea';
    addProj({
      x: ax0, y, vx: P.dir * sp, vy: 0, dmgMult: mult, team: 'player', kind: 'arrow',
      pierce, r: 6, crit: full, color: col, life: 1.3, heavy: true, ranged: true, evoT: tier, bright: full, flat: true,
    });
    // v1.4.9 — 발사 순간: 가늘고 날렵한 빛살 궤적 + 활시위 튕김 잔광 (T2 풀차지는 은빛 룩으로 자동)
    if (!rainMode) bowShotFx(an, { tier, full });
    if (full && !rainMode) addFx({ type: 'bowGlint', x: an.tipX, y: an.tipY, dir: P.dir, silver: tier === 2, life: 0.24 });   // 풀차지 발사 순간 활촉 별빛
    if (hasRelic(6) && Math.random() < 0.25) {
      addTimer(0.07, () => addProj({ x: P.x + P.dir * 16, y: y + 4, vx: P.dir * sp * 0.96, vy: 0, dmgMult: mult * 0.6, team: 'player', kind: 'arrow', pierce, r: 6, color: '#bfe8ea', life: 1.2, ranged: true, evoT: tier, flat: true }));
    }
    if (tagTier('ranged') >= 4) {
      addProj({ x: P.x + P.dir * 14, y: y - 6, vx: -P.dir * 300 * projSpeedMul(), vy: -60, dmgMult: mult * 0.55, team: 'player', kind: 'arrow', pierce: 1, r: 5, color: '#b6f0ff', life: 0.9, ranged: true, evoT: tier, flat: true });
    }
    if (tagTier('ranged') >= 6) {
      addTimer(0.09, () => addProj({ x: ax0, y: y - 2, vx: P.dir * sp, vy: -26, dmgMult: mult * 0.75, team: 'player', kind: 'arrow', pierce, r: 6, color: '#8ff5ea', life: 1.2, heavy: true, ranged: true, crit: true, flat: true }));
    }
    if (!rainMode) P.bowTwangT = 0.24;   // bowstring springs after release
    sfx('slash', 'w4');
  }

  function fireOrb(x, y, tx, ty, speed, mult, opts) {
    opts = opts || {};
    const a = Math.atan2(ty - y, tx - x);
    addProj({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmgMult: mult, team: 'enemy', kind: opts.kind || 'orb',
      r: opts.r || 6, color: opts.color || '#ff5a4a', life: opts.life || 3.2, grav: opts.grav || 0, rot: a, scale: opts.scale || 1,
    });
  }
  // v0.9 enemy projectile dot sheets (hue variant by element colour)
  function enemyProjSheet(p) {
    const gold = p.color === '#ffd27a' || p.color === '#ff9a4a';
    const teal = p.color === '#4de3d2';
    if (p.kind === 'orb' || p.kind === 'fire') return teal ? 'fx_enemy_orb_teal' : gold ? 'fx_enemy_orb_gold' : 'fx_enemy_orb';
    if (p.kind === 'bolt' || p.kind === 'sword') return gold ? 'fx_enemy_bolt_gold' : 'fx_enemy_bolt';
    return null;
  }
  function enemyHitFx(x, y, w, color, life) {
    const gold = color === '#ffd27a' || color === '#ff9a4a', teal = color === '#4de3d2';
    addSheetFx(teal ? 'fx_enemy_hit_teal' : gold ? 'fx_enemy_hit_gold' : 'fx_enemy_hit', x, y, { w: w || 32, life: life || 0.22 });
  }

  // ---- damage to enemies
  function calcHit(baseMult, e, opts) {
    opts = opts || {};
    let m = baseMult;
    if (e.isBoss && e.state === 'stagger') m *= 1.8;   // groggy boss takes 1.8× damage
    if (hasRelic(0) && e.bleed > 0) m *= 1.15;
    if (hasRelic(18) && (e.bleed > 0 || e.burn > 0)) m *= 1.25;
    if (hasRelic(8) && e.hp >= e.maxHp) m *= 1.5;
    if (hasRelic(24)) m *= 1 + Math.min(0.42, Math.floor(P.souls / 100) * 0.06);
    if (hasRelic(20)) { const d = Math.abs(e.x - P.x); m *= 1 + Math.min(0.4, d / 500); }
    if (tagTier('heavy') >= 2 && (opts.heavy || baseMult >= 1.2)) m *= 1.1;
    if (tagTier('heavy') >= 4 && e.stun > 0) m *= 1.25;
    // v1.4.0 스킬 트리 — 무거운 공격 / 저체력 광폭 / 원거리 / 연타 / Q / 치명
    if (opts.heavy || baseMult >= 1.2 || opts.tag === 'q' || opts.tag === 'swap') m *= 1 + skVal('heavyDmgPct');
    if (P.hp < P.maxHp * 0.5) m *= 1 + skVal('lowHpDmgPct');
    if (P.frenzyT > 0) m *= 1.25;
    if (G.combo >= 5) m *= 1 + skVal('comboDmgPct');
    if (P.armor === 'assassin' && armorOn(3) && P.dashFirstHit) m *= 1.0;
    if (P.armor === 'blood' && armorOn(3)) { const missing = 1 - P.hp / P.maxHp; m *= 1 + missing * 0.45; }
    if (P.armor === 'dawn' && armorOn(2)) m *= 1.15;
    if (hasTag('ranged') && opts.ranged) m *= (tagTier('ranged') >= 2 ? 1.2 : 1);
    if (opts.ranged) m *= 1 + skVal('rangedDmgPct');
    if (P.swapBuffT > 0) m *= 1.3;
    if (P.pactDmg && P.pactDmg > 1) m *= P.pactDmg;   // v1.3.0 피의 계약 · 폭주의 계약
    if (P.awT > 0) m *= (P.armor === 'dawn' && armorOn(4)) ? 1.6 : 1.25;
    if (opts.tag === 'q') {
      if (hasRelic(10)) m *= 1.35;
      if (tagTier('heavy') >= 6) m *= 1.4;
      m *= 1 + skVal('qDmgPct');
    }
    if (opts.tag === 'swap') {
      if (tagTier('swap') >= 4) m *= 1.5;
      if (P.swapAspdT > 0) { /* noop */ }
    }
    if (opts.crit) m *= 1.8 + skVal('critDmgPct');
    return m;
  }
  function rollCrit(opts) {
    if (opts && opts.crit) return true;
    if (opts && opts.tag === 'swap' && P.swapCritForceT > 0) return true;   // v1.4.0 그림자 매복 · 교대 확정 치명
    if (P.dashFirstHit && P.armor === 'assassin' && armorOn(3)) return true;
    let c = 0.1;
    c += skVal('critChance');
    if (hasEngrave('crit')) c += 0.08;
    if (hasRelic(7)) c += Math.min(0.3, Math.floor(G.combo / 5) * 0.06);
    if (P.swapCritT > 0) c += 0.2;
    if (tagTier('ranged') >= 6 && opts && opts.ranged) c += 0.25;
    if (tagTier('combo') >= 6) c += 0.1;
    return Math.random() < c;
  }

  // boss poise emptied → groggy stagger: sinks to one knee for 1.8~2.2 s and takes 1.8× damage (v1.1.0: no jitter — a heavy kneel)
  function bossKneel(b) {
    if (!b || b.state !== 'stagger') return 0;
    return Math.min(1, (b.staggerDur - b.t) / 0.22, Math.max(0.001, b.t) / 0.28);
  }
  function bossStagger(b) {
    if (b.dead || b.state === 'phase') return;
    const dur = b.staggerMax || 1.9;
    b.poise = 0; b.poiseIdleT = 0; b.poiseCd = 0;
    b.state = 'stagger'; b.t = dur; b.staggerDur = dur; b.atk = ''; b.dashVx = 0; b.sub = 0; b.tele = 0; b.emberT = 0;
    addText(b.x, b.y - b.h - 22, '그로기!', '#ffe27a', 14, true);
    addParticles(b.x, b.y - b.h * 0.5, 22, ['#ffd76a', '#ff9c4a', '#ffffff'], { spMax: 200, up: 30, lifeMax: 0.5 });
    addFx({ type: 'ring', x: b.x, y: b.y - b.h * 0.5, r0: 10, r1: 96, life: 0.4, color: '#ffd76a', width: 5 });
    addFx({ type: 'ring', x: b.x, y: b.y - 6, r0: 14, r1: b.w * 0.9, life: 0.55, color: '#4de3d2', width: 3 });
    addSheetFx('fx_hit', b.x, b.y - b.h * 0.55, { w: 66, life: 0.26 });
    shake(5, 0.22); sfx('crit');
    P.stopT = Math.max(P.stopT || 0, 0.12);
  }

  function hitEnemy(e, baseMult, opts) {
    if (!e || e.dead) return 0;
    if (e.isBoss && e.state === 'phase') return 0;
    opts = opts || {};
    // v1.1.0 방패 성전사: 정면 방패 가드 — 앞에서 친 칼은 금속 튕김(스파크·clang), 뒤잡기/하단 찍기/Q·교대로 파훼
    if (e.def && e.def.guard) {
      const front = (P.x - e.x) * (e.dir || 1) >= -6;
      const breaker = opts.tag === 'q' || opts.tag === 'swap' || opts.pogo || opts.breakGuard;
      if (front && !breaker && e.stun <= 0.35) {
        e.guardT = 0.25; e.flash = 0.04;
        sfx('clang');
        const gx0 = e.x + e.dir * (e.w * 0.45), gy0 = e.y - e.h * 0.55;
        addParticles(gx0, gy0, 12, ['#ffffff', '#ffe6a0', '#ffd27a', '#ff9a4a'], { spMin: 80, spMax: 240, vx: -e.dir * 120, up: 20, g: 240, lifeMin: 0.12, lifeMax: 0.34, size: 1 });
        addFx({ type: 'hitflash', x: gx0, y: gy0, r: 18, life: 0.14, color: '#ffe6a0' });
        addText(e.x, e.y - e.h - 10, '철컹!', '#ffe6a0', 10);
        hitPunch(-e.dir, 0.3); shake(2.2, 0.1);
        P.stopT = Math.max(P.stopT || 0, 0.05);
        G.v11.guards++;
        return 0;
      }
      if (front && breaker) { addText(e.x, e.y - e.h - 10, '가드 파훼!', '#8ff5ea', 11); sfx('parry'); }
      else if (!front) { baseMult *= 1.4; addText(e.x, e.y - e.h - 10, '배후 일격!', '#ffe27a', 10); }
    }
    const crit = rollCrit(opts);
    let total = calcHit(baseMult, e, Object.assign({}, opts, { crit }));
    let dmg = Math.round(atkPower() * total);
    if (dmg < 1) dmg = 1;
    e.hp -= dmg;
    e.flash = 0.09;
    if (e.isBoss) {
      // boss poise: normally an immovable wall — chip the poise down to force a stagger window
      if (e.state !== 'stagger' && e.state !== 'phase' && e.state !== 'intro' && e.state !== 'cower') {
        const pg = (opts.tag === 'q' || opts.tag === 'swap') ? 22 : (opts.heavy || baseMult >= 1.2) ? 14 : 6;
        e.poise = Math.min(e.poiseMax, e.poise + pg); e.poiseIdleT = 2.6;
        if (e.poise >= e.poiseMax) bossStagger(e);
      }
    } else {
      if (e.def.ai !== 'flyer') e.stun = Math.max(e.stun, 0.18);
      if (opts.stun) e.stun = Math.max(e.stun, opts.stun);
      if (opts.slow) e.slowT = Math.max(e.slowT || 0, opts.slow);
      if (tagTier('heavy') >= 4 && (opts.heavy || baseMult >= 1.2)) e.stun = Math.max(e.stun, 0.4);
      // knockback: light taps nudge, 3rd-hit finishers / heavy weapons / Q / swap send enemies flying into the walls
      const strongKb = opts.tag === 'q' || opts.tag === 'swap';
      const midKb = !strongKb && (opts.heavy || baseMult >= 1.2);
      const kbMul = strongKb ? 3.1 : midKb ? 2.7 : 1.2;
      const kdir = sign(e.x - P.x) || P.dir || 1;
      e.vx += kdir * ((opts.kb || 60) * kbMul * (tagTier('heavy') >= 4 ? 1.5 : 1)) / (e.elite ? 2 : 1);
    }
    // damage number
    addText(e.x + rand(-9, 9), e.y - e.h - 6, (crit ? 'CRIT ' : '') + dmg, crit ? '#ffe27a' : '#fff3e0', crit ? 12 : 10, crit);
    // v1.0 stylish impact: pixel sparks thrown along the blow + dark blood droplets under gravity
    const kickDir = sign(e.x - P.x) || P.dir || 1;
    addParticles(e.x, e.y - e.h * 0.55, crit ? 8 : 5, ['#ffffff', '#ffe0b0', '#ffd27a'], { spMin: 60, spMax: crit ? 230 : 165, vx: kickDir * 140, up: 16, g: 120, lifeMin: 0.12, lifeMax: 0.3, size: 1 });
    addParticles(e.x, e.y - e.h * 0.55, crit ? 8 : 4, ['#b2181e', '#e0464e', '#6e1016'], { spMin: 40, spMax: crit ? 190 : 125, vx: kickDir * 90, up: 26, g: 420, lifeMin: 0.24, lifeMax: 0.52, size: 2 });
    addFx({ type: 'hitflash', x: e.x, y: e.y - e.h * 0.55, r: crit ? 20 : 12, life: 0.12, color: crit ? '#ffe27a' : '#ffffff' });
    // v1.4.3 — 적중 스파크도 무기 진화 색을 따른다 (T2 은빛 · T3 무기 테마색)
    { const hw = P.weapons[P.cur], ht = weaponTier(hw); addSheetFx(ht >= 2 ? evoSheet('fx_hit', ht, evoAccent(hw)) : 'fx_hit', e.x, e.y - e.h * 0.55, { w: crit ? 60 : 46, life: 0.22, rot: rand(-0.35, 0.35) }); }
    // per-weight individual hit stop: only the attacker and the struck enemy/boss freeze (longest one wins, never stacked).
    // v1.0: criticals and combo finishers get a longer stop so the hit lands hard and the next beat starts clean.
    {
      const cwid = P.weapons[P.cur];
      const finisher = opts.tag === 'atk' && !!opts.heavy;
      let hstop = 0.045;
      if (opts.tag === 'q' || opts.tag === 'swap') hstop = 0.14;
      else if (e.hp <= 0) hstop = 0.14;
      else if (opts.heavy || baseMult >= 1.2 || cwid === 'w2' || cwid === 'w3') hstop = 0.09;
      if (crit) hstop = Math.max(hstop, 0.125);
      if (finisher) hstop = Math.max(hstop, 0.115);
      P.stopT = Math.max(P.stopT || 0, hstop);
      if (e.isBoss) e.stopT = Math.max(e.stopT || 0, hstop);
      else if (!e.dead) e.stopT = Math.max(e.stopT || 0, hstop);
      hitPunch(kickDir, (crit ? 0.95 : 0.42) + (finisher ? 0.28 : 0) + (opts.tag === 'q' || opts.tag === 'swap' ? 0.4 : 0) + (e.hp <= 0 ? 0.22 : 0));
      shake(hstop >= 0.14 ? 3.2 : hstop >= 0.11 ? 2.7 : hstop >= 0.09 ? 2.3 : 1.2, 0.1);
    }
    if (crit) sfx('crit', curWeapon().id); else sfx('hit', curWeapon().id);
    if (hasEngrave('leech')) { P.hp = Math.min(P.maxHp, P.hp + 2); }
    // v1.4.0 피의 낙인 — 출혈 중인 적 타격 흡혈
    const bls = skVal('bleedLifesteal');
    if (bls > 0 && e.bleed > 0) { P.hp = Math.min(P.maxHp, P.hp + bls); addText(P.x, P.y - 46, '+' + bls, '#7cf59a', 8); }
    // combo & resources
    G.combo++; G.comboT = 2.2;
    P.mp = Math.min(P.maxMp, P.mp + 1.6);
    gainAwake(crit ? 2 : 1.2);
    if (P.dashFirstHit && P.armor === 'assassin' && armorOn(3)) P.dashFirstHit = false;

    // status tags
    const w = WEAPONS.find(x => x.id === P.weapons[P.cur]);
    const isSwap = opts.tag === 'swap';
    if (opts.bleed || (w.tags.includes('bleed') && (opts.tag === 'atk' || opts.tag === 'q' || isSwap))) applyBleed(e, (opts.bleed || 1));
    if (tagTier('bleed') >= 2 && (opts.tag === 'atk' || opts.tag === 'q' || isSwap)) applyBleed(e, 1);
    if (hasRelic(16) || opts.burn || tagTier('flame') >= 2) applyBurn(e, hasRelic(16) ? 1 : 0);
    if (opts.burn) applyBurn(e, opts.burn);

    // per-hit relic triggers
    if (hasRelic(5) || (tagTier('combo') >= 6)) {
      P.runeHits++;
      if (P.runeHits >= 5) { P.runeHits = 0; boltStrike(e.x, e.y - e.h, 0.9); }
    }
    if (tagTier('combo') >= 4) {
      P.hitCount10++;
      if (P.hitCount10 >= 10) { P.hitCount10 = 0; bonusSlash(e, 0.8); }
    }
    if (hasRelic(6) && Math.random() < 0.25 && !opts.ranged && opts.tag !== 'fx') {
      addTimer(0.05, () => { if (!e.dead) hitEnemyRaw(e, baseMult * 0.55, opts); });
    }
    // death check
    // v1.4.0 월식의 잔영 — 교대 후 그림자 분신 동시 타격 (0.6배 추가 피해, 분신 타격은 재귀하지 않는다)
    if (P.shadowCloneT > 0 && !e.dead && e.hp > 0 && opts.tag !== 'clone' && opts.tag !== 'fx' && opts.tag !== 'swap') {
      hitEnemyRaw(e, baseMult * 0.6, { tag: 'clone', heavy: !!opts.heavy, ranged: !!opts.ranged });
    }
    if (e.hp <= 0) { if (e.isBoss) onBossDefeated(e); else killEnemy(e); }
    hudDirty = true;
    return dmg;
  }
  function hitEnemyRaw(e, baseMult, opts) {
    if (!e || e.dead) return;
    let dmg = Math.max(1, Math.round(atkPower() * calcHit(baseMult, e, opts || {})));
    e.hp -= dmg; e.flash = 0.08;
    addText(e.x + rand(-8, 8), e.y - e.h - 4, '' + dmg, '#cfe9ff', 9);
    addParticles(e.x, e.y - e.h * 0.55, 3, ['#cfe9ff', '#ffffff'], { spMax: 90, lifeMax: 0.25 });
    if (e.hp <= 0) { P.stopT = Math.max(P.stopT || 0, 0.10); if (e.isBoss) onBossDefeated(e); else killEnemy(e); }
  }

  function applyBleed(e, n) {
    // v1.4.0 벌어진 상처 — 일정 확률로 출혈 1중첩 추가
    const ex = skVal('bleedExtraStack');
    if (ex > 0 && n > 0 && Math.random() < ex) n += 1;
    if (e.isBoss) { e.bleed = Math.min(8, e.bleed + n); e.bleedT = 4; addFx({ type: 'bleedPop', x: e.x, y: e.y - e.h * 0.5, life: 0.3, bleed: e.bleed }); return; }
    e.bleed = Math.min(8, e.bleed + n); e.bleedT = 4;
    addFx({ type: 'bleedPop', x: e.x, y: e.y - e.h * 0.5, life: 0.3, bleed: e.bleed });
    if (e.bleed >= 5) explodeBleed(e);
  }
  function explodeBleed(e) {
    const stacks = e.bleed; e.bleed = 0;
    let base = (6 + (tagTier('bleed') >= 4 ? 6 : 0) + (tagTier('bleed') >= 6 ? 4 : 0));
    if (hasEngrave('bleed')) base *= 1.25;
    // v1.4.0 스킬 트리 — 출혈 폭발 피해·범위 · 피의 계약 · 혈월의 포식자
    base *= (1 + skVal('bleedDmgPct')) * (1 + skVal('bleedExplodePct'));
    const em = skVal('bleedExplodeMult');
    if (em > 0) base *= (1 + em);
    const awB = sk('blood_t6a') > 0;
    if (awB) base *= 2.2;
    const br = 62 * (1 + (em > 0 ? 0.35 : 0) + (awB ? 0.20 : 0));
    const dmg = Math.round(atkPower() * (base / 10) * stacks * 0.6 + 4);
    // v1.4.19 — 5중첩 출혈 폭발: 매끈한 링 대신 붉은 도트 혈흔 파편 버스트(점선 충격 링 + 사방으로 튀는 핏조각)
    addFx({ type: 'bloodBurst', x: e.x, y: e.y - e.h * 0.5, r0: 8, r1: br, life: 0.52, power: awB ? 1.35 : 1, seed: Math.random() * 50, hh: e.h });
    addParticles(e.x, e.y - e.h * 0.5, awB ? 34 : 24, ['#e0333c', '#ff5a63', '#8c1220', '#ffb0a8'], { spMax: awB ? 300 : 240, up: 26, g: 520, lifeMin: 0.24, lifeMax: 0.62, size: 2 });
    shake(awB ? 4 : 3, 0.14); sfx('boom');
    for (const o of G.enemies) if (o !== e && !o.dead && Math.abs(o.x - e.x) < br && Math.abs(o.y - e.y) < 60) {
      o.hp -= dmg; o.flash = 0.08; addText(o.x, o.y - o.h - 6, '' + dmg, '#ff8a8a', 10);
      if (hasRelic(3)) { o.bleed = Math.min(8, o.bleed + 2); o.bleedT = 4; }
      if (o.hp <= 0) { if (o.isBoss) onBossDefeated(o); else killEnemy(o); }
    }
    if (e.isBoss) { e.hp -= dmg; addText(e.x, e.y - e.h - 6, '' + dmg, '#ff8a8a', 11); }
    else { e.hp -= dmg; }
    if (tagTier('bleed') >= 4) P.hp = Math.min(P.maxHp, P.hp + 2);
    if (e.hp <= 0) { if (e.isBoss) onBossDefeated(e); else killEnemy(e); }
  }
  function applyBurn(e, n) {
    // v1.4.0 겹불 — 화상 최대 중첩 5 → +burnCap
    const cap = 5 + Math.round(skVal('burnCap'));
    if (n <= 0) { if (e.burn === 0) return; }
    e.burn = Math.min(cap, e.burn + (n || 1)); e.burnT = 3.2;
  }

  function boltStrike(x, y, mult) {
    const h = 170;
    addFx({ type: 'bolt', x, y0: y - h, y1: y, life: 0.22, color: '#7ff3ff' });
    const box = cx(x - 26, y - 20, 52, 70);
    for (const e of G.enemies) if (!e.dead && overlap(box, enemyRect(e))) hitEnemyRaw(e, mult, { tag: 'fx' });
    if (G.boss && !G.boss.dead && overlap(box, bossRect())) hitEnemyRaw(G.boss, mult, { tag: 'fx' });
    addParticles(x, y, 8, ['#7ff3ff', '#ffffff'], { spMax: 120 });
    shake(2, 0.1);
  }
  function bonusSlash(e, mult) {
    addFx({ type: 'slash', x: e.x, y: e.y - e.h * 0.5, r: 34, a0: -1.2, a1: 1.2, life: 0.2, color: '#8ff5ea' });
    hitEnemyRaw(e, mult, { tag: 'fx' });
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true; e.deadT = 0;
    P.stopT = Math.max(P.stopT || 0, 0.14);   // 처치 순간의 짧은 개인 히트 스톱
    meta.stats.kills++;
    P.souls += Math.round((e.elite ? 14 : 8) * greedMul());
    addParticles(e.x, e.y - e.h * 0.5, 14, ['#e0464e', '#3a1c22', '#ff9c7a', '#ffffff'], { spMax: 170, lifeMax: 0.6 });
    addFx({ type: 'ring', x: e.x, y: e.y - e.h * 0.5, r0: 6, r1: 30, life: 0.25, color: '#d43c3c', width: 3 });
    addText(e.x, e.y - e.h - 14, '+' + (e.elite ? 14 : 8), '#ffe27a', 9);
    // relic / synergy on kill
    if (e.bleed > 0 && hasRelic(1)) { P.hp = Math.min(P.maxHp, P.hp + 4); addText(P.x, P.y - 44, '+4', '#7cf59a', 9); }
    // v1.4.0 피의 낙인 — 출혈 중인 적 처치 흡혈 · 혈월의 포식자(2초 광폭)
    if (e.bleed > 0) {
      const bkh = skVal('bleedKillHeal');
      if (bkh > 0) { P.hp = Math.min(P.maxHp, P.hp + bkh); addText(P.x, P.y - 46, '+' + bkh, '#7cf59a', 9); }
      if (sk('blood_t6a') > 0) {
        P.frenzyT = 2;
        addFx({ type: 'ring', x: P.x, y: P.y - 18, r0: 10, r1: 74, life: 0.36, color: '#ff5a6e', width: 4 });
        addText(P.x, P.y - 54, '혈월의 포식!', '#ff8a9a', 10, true);
      }
    }
    if ((e.burn > 0 && (hasRelic(17) || tagTier('flame') >= 4))) corpseExplode(e.x, e.y - e.h * 0.4, 1.5);
    if (P.armor === 'blood' && armorOn(4)) { corpseExplode(e.x, e.y - e.h * 0.4, 1.2); P.hp = Math.min(P.maxHp, P.hp + 3); }
    // drop fragments / souls occasionally
    if (Math.random() < 0.35) {
      const f = Math.max(1, Math.round(randi(1, 3) * greedMul() * (1 + skVal('fragmentPct')))); meta.ash += f; P.fragments += f;
      addText(e.x + rand(-6, 6), e.y - e.h - 26, '파편 +' + f, '#8ff5ea', 8);
    }
    sfx('die');
    if (G.room.kind === 'combat' || G.room.kind === 'elite') checkRoomCleared();
    hudDirty = true;
  }
  function corpseExplode(x, y, mult) {
    const rr = 58 * (1 + skVal('burnRadiusPct'));   // v1.4.0 화염 폭발 범위
    addFx({ type: 'ring', x, y, r0: 8, r1: rr, life: 0.3, color: '#ff9c4a', width: 4 });
    addParticles(x, y, 12, ['#ffb46a', '#ff5a3a', '#ffe27a'], { spMax: 170 });
    for (const o of G.enemies) if (!o.dead && Math.abs(o.x - x) < rr && Math.abs(o.y - y) < 56) hitEnemyRaw(o, mult, { burn: 1 });
    if (G.boss && !G.boss.dead && Math.abs(G.boss.x - x) < rr + 22 && Math.abs((G.boss.y - G.boss.h / 2) - y) < 90) hitEnemyRaw(G.boss, mult, {});
    sfx('boom'); shake(2.5, 0.12);
  }
  function checkRoomCleared() {
    if (G.roomClearT > 0) return;
    if (!G.room || G.room.kind === 'sanctum' || G.room.kind === 'boss' || G.room.kind === 'midboss' || G.room.kind === 'challenge' || G.room.kind === 'event') return;
    if (G.enemies.every(e => e.dead)) {
      if (G.room.def && G.room.def.waves && (G.room.waveIdx || 0) < G.room.def.waves.length) return;   // v1.3.0 증원 웨이브 대기
      G.roomClearT = 0.01;
      G.room.exitOpen = true;   // v1.3.0: 방을 정화해야 출구(갈림길)가 열린다
      // v1.4.14 — '고요한 호흡'(dawn_t2l) 개편: 방 클리어 시 최대 체력 비례 회복 (레벨당 2%)
      const rch = skVal('roomClearHealPct');
      if (rch > 0 && P.hp > 0 && P.hp < P.maxHp) {
        const heal = Math.max(1, Math.round(P.maxHp * rch));
        P.hp = Math.min(P.maxHp, P.hp + heal);
        addText(P.x, P.y - 52, '+' + heal, '#8ff5ea', 10);
        addFx({ type: 'ring', x: P.x, y: P.y - 22, r0: 8, r1: 52, life: 0.4, color: '#4de3d2', width: 3 });
      }
      if (G.room.kind === 'elite' && !G.room.eliteRewarded) {
        G.room.eliteRewarded = true;
        const n = gainBloodstone(2); saveMeta();
        sfx('soul_free'); flash('#8ff5ea', 0.1);
        toast('정예 수호자 격파 · 혈석 +' + n + ' · 오른쪽 문으로 진행하세요', 2.2);
      } else if (G.room.branch) {
        toast('구역 정화 완료 · <b>갈림길</b>이 열렸다 — 오른쪽 끝에서 왼쪽 문 / 오른쪽 문을 선택하세요', 2.4);
      } else {
        toast('구역 정화 완료 · 오른쪽 문으로 진행하세요', 1.8);
      }
    }
  }

  function gainAwake(n) {
    if (P.awT > 0) return;
    let m = 1;
    if (hasRelic(19)) m += 0.15;
    if (P.armor === 'dawn' && armorOn(3)) m *= 1.5;
    m *= 1 + skVal('awakeGainPct');   // v1.4.0 각성의 잔불 · 서고의 열쇠
    P.aw = Math.min(100, P.aw + n * m);
    if (P.aw >= 100) {
      P.awTMax = 8 + skVal('awakeDurFlat');   // v1.4.0 각성의 지속
      P.awT = P.awTMax; P.aw = 100; P.audioAw = true;
      toast('✦ 청록 각성 발동! (' + P.awTMax.toFixed(1) + '초)', 1.4);
      addFx({ type: 'ring', x: P.x, y: P.y - 18, r0: 10, r1: 90, life: 0.5, color: '#7ff3ff', width: 5 });
      shake(4, 0.2); sfx('q');
    }
  }

  // ---- damage to player
  // v1.4.1 — 피격 후 무적(경직 보호) 시간 단축: 0.95초 → 0.40초.
  //   같은 순간의 연타·다단 히트는 막되(0.4초), 연속 피격 위험은 살아 있는 하드코어 감각. (패리·보호막·부활 무적은 별도 값 유지)
  const HURT_INVULN_T = 0.40;
  function hurtPlayer(dmg, fromX, opts) {
    opts = opts || {};
    if (P.dead || P.state === 'lying' || P.invuln > 0 || G.scene === 'village' || G.scene === 'temple' || G.overlay) return;
    if (P._god) { P.invuln = 0.2; return; }
    if (P.dashT > 0) return; // dash i-frames
    // v1.2.0 반격 태세: w5 Q 결투의 반격 태세 / w3 스왑 거합 카운터 — 피격을 패리하고 즉시 반격한다
    if (P.riposteT > 0) {
      P.riposteT = 0; P.invuln = Math.max(P.invuln, 0.55); sfx('parry');
      addSheetFx('fx_q_flurry_rose', P.x, P.y - 26, { w: 72, life: 0.26, alpha: 0.9 });   // v1.4.4 — w5(은빛 레이피어) 패리: 마법진 → 도트 패리 스파크
      addParticles(P.x + P.dir * 20, P.y - 26, 14, ['#ffd0dc', '#ffffff', '#b6f0ff'], { spMax: 210, lifeMax: 0.4 });
      riposteTrigger(false);
      return;
    }
    if (P.parryT > 0) {
      P.parryT = 0; P.invuln = Math.max(P.invuln, 0.5); sfx('parry');
      w3CounterAttack();
      return;
    }
    if (P.shieldReady && !opts.pierceShield) {
      P.shieldReady = false; P.invuln = 0.7;
      addFx({ type: 'ring', x: P.x, y: P.y - 18, r0: 10, r1: 60, life: 0.35, color: '#8ff5ea', width: 4 });
      addText(P.x, P.y - 44, '성물 방패!', '#8ff5ea', 9); sfx('swap');
      return;
    }
    let d = dmg;
    if (hasRelic(11)) d *= 0.85;
    if (P.armor === 'heavy' && armorOn(2)) d *= 0.85;
    if (P.armor === 'dawn' && armorOn(3)) d *= 0.9;
    d *= armorGradeDmgMul();
    d *= 1 - clamp(skVal('dmgTakenPct'), 0, 0.6);                          // v1.4.0 강건한 육신
    if (P.hp < P.maxHp * 0.5) d *= 1 - clamp(skVal('lowHpDmgReducePct'), 0, 0.6);   // v1.4.0 불굴의 심지
    if (P.dmgReduceT > 0) d *= 0.5;
    if (P.curseDmg) d *= 1 + P.curseDmg;   // v1.3.0 저주 · 도박 패널티
    d = Math.max(1, Math.round(d));
    // v1.4.0 불씨의 가호 (v1.4.14 개편) — 전투 방에 들어설 때 얻는 불씨 보호막이 먼저 피해를 삼킨다
    if (P.guardShield > 0) {
      const ab = Math.min(P.guardShield, d); P.guardShield -= ab; d -= ab;
      addText(P.x, P.y - 56, '불씨 보호막 -' + Math.round(ab), '#ffe9a8', 9);
      addFx({ type: 'ring', x: P.x, y: P.y - 20, r0: 8, r1: 44, life: 0.26, color: '#ffe9a8', width: 3 });
      if (P.guardShield < 0.5) P.guardShield = 0;
      if (d <= 0) { P.invuln = 0.55; P.hurtT = 0.2; G.dmgTakenFlash = 0.2; sfx('swap'); hudDirty = true; return; }
    }
    P.hp -= d;
    P.invuln = HURT_INVULN_T; P.hurtT = 0.25;
    G.dmgTakenFlash = 0.35;
    shake(4.5, 0.22); P.stopT = Math.max(P.stopT || 0, 0.05);
    // 적 무기와 검격이 맞부딪히는 순간: 중갑 슈퍼아머 중 피격은 강철 공명 clang으로 먼저 울린다
    if (P.attackAnimT > 0 && ((P.armor === 'heavy' && armorOn(3)) || hasRelic(11))) sfx('clang');
    sfx('hurt');
    addText(P.x, P.y - 42, '-' + d, '#ff6a6a', 12);
    addParticles(P.x, P.y - 18, 8, ['#ff5a5a', '#ffffff', '#7c1c22'], { spMax: 130 });
    if (P.armor === 'heavy' && armorOn(4)) {
      P.dmgReduceT = 3;
      if (P.counterCd <= 0) { P.counterCd = 2.5; counterShock(); }
    }
    // v1.4.0 여명의 반격 — 피격 직후 반격 충격파 (2레벨: 위력 1.5배 · 쿨 2초)
    const cwv = skVal('counterWaveLv');
    if (cwv >= 1 && P.counterCd <= 0) { P.counterCd = cwv >= 2 ? 2.0 : 3.0; counterShock(cwv >= 2 ? 1.5 : 1.0); }
    if (hasRelic(2)) {
      for (const e of G.enemies) if (!e.dead && Math.abs(e.x - P.x) < 80 && Math.abs(e.y - P.y) < 70) applyBleed(e, 3);
    }
    // knockback unless super armor
    const sa = (P.armor === 'heavy' && armorOn(3) && P.attackAnimT > 0) || (hasRelic(11) && P.attackAnimT > 0);
    if (!sa) { const kdir = fromX != null ? sign(P.x - fromX) : -P.dir; P.vx = kdir * 150; P.vy = Math.min(P.vy, -140); P.charging = false; P.atkCd = Math.max(P.atkCd, 0.18); }
    gainAwake(4);
    if (P.hp <= 0) {
      // v1.4.0 꺼지지 않는 불씨 — 구역당 1회 사망을 막고 HP 25%로 부활 + 청록 파동
      if (sk('dawn_t6a') > 0 && !P.dawnReviveUsed) {
        P.dawnReviveUsed = true; P.hp = Math.round(P.maxHp * 0.25); P.invuln = 1.6;
        addFx({ type: 'ring', x: P.x, y: P.y - 18, r0: 12, r1: 116, life: 0.55, color: '#4de3d2', width: 7 });
        addParticles(P.x, P.y - 20, 26, ['#4de3d2', '#8ff5ea', '#ffffff', '#ffe9a8'], { spMax: 220, up: 60, g: -40, lifeMax: 0.9, size: 2 });
        addText(P.x, P.y - 50, '꺼지지 않는 불씨!', '#8ff5ea', 11, true);
        for (const e of G.enemies) if (!e.dead && Math.abs(e.x - P.x) < 110 && Math.abs(e.y - P.y) < 90) { hitEnemyRaw(e, 1.5, { heavy: true }); if (!e.isBoss) e.stun = Math.max(e.stun, 0.6); }
        if (G.boss && !G.boss.dead && Math.abs(G.boss.x - P.x) < 140) hitEnemyRaw(G.boss, 1.5, { heavy: true });
        shake(6, 0.3); sfx('soul_free');
      } else if (hasRelic(23) && !P.reviveUsed) {
        P.reviveUsed = true; P.hp = Math.round(P.maxHp * 0.35); P.invuln = 1.6;
        addFx({ type: 'ring', x: P.x, y: P.y - 18, r0: 12, r1: 110, life: 0.5, color: '#ff5a5a', width: 6 });
        addText(P.x, P.y - 50, '불사의 붉은 성흔!', '#ff9a7a', 10);
        for (const e of G.enemies) if (!e.dead && Math.abs(e.x - P.x) < 100) hitEnemyRaw(e, 1.4, {});
        if (G.boss && !G.boss.dead && Math.abs(G.boss.x - P.x) < 130) hitEnemyRaw(G.boss, 1.4, {});
        shake(6, 0.3);
      } else die();
    }
    hudDirty = true;
  }
  function counterShock(mul) {
    const k = mul || 1;
    addFx({ type: 'ring', x: P.x, y: P.y - 18, r0: 10, r1: 78, life: 0.36, color: '#ffd27a', width: 5 });
    for (const e of G.enemies) if (!e.dead && Math.abs(e.x - P.x) < 80 && Math.abs(e.y - P.y) < 70) hitEnemyRaw(e, 1.5 * k, { heavy: true });
    if (G.boss && !G.boss.dead && Math.abs(G.boss.x - P.x) < 110) hitEnemyRaw(G.boss, 1.5 * k, { heavy: true });
    sfx('clang'); shake(3, 0.15);
  }

  let deathBonus = 0;
  function die() {
    if (P.dead) return;
    P.dead = true; P.deadT = 0; P.hp = 0; P.vx = 0; P.charging = false;
    sfx('die'); shake(7, 0.5);
    G.hitstop = 0.12;
    // defeat quote on final boss
    if (G.boss && G.boss.num === 4 && !G.boss.dead) {
      G.deadQuoteT = 2.8;
      toast('<i style="color:#d9b0b0;font-size:.85em">월식의 군주</i><br>“' + bossLine(BOSSES[4], 'defeatQuote', (G.boss && G.boss.reach) || (meta.bossReach && meta.bossReach['4']) || 1) + '”', 3.0);
    }
  }
  function proceedDeath() {
    meta.stats.deaths++;
    meta.regressions++;
    G.checkpoint = { openedActs: [] };   // 사망하면 개방 체크포인트·지도 각성은 초기화된다
    G.revealed = {}; P.sharpen = {}; P.engrave = {};
    if (meta.stats.bestAct < (G.room.act || 1)) meta.stats.bestAct = G.room.act || 1;
    deathBonus = (G.room.act || 1) * 15 + meta.stats.bossKills * 5 + Math.floor(P.souls / 4) + 10;
    meta.ash += deathBonus;
    saveMeta();
    transitionTo(() => enterTemple());
  }

  // ---- boss defeat
  function onBossDefeated(b) {
    if (b.dead) return;
    b.dead = true; b.deadT = 0; b.hp = 0;
    if (b.isMid) {
      // v1.3.0 중간보스: 막 개방 없음 — 전리품 패널은 midBossRewards 가 연다
      G.projs = []; G.hazards = []; G.rains = []; G.enemies.forEach(e => { if (!e.dead) { e.dead = true; e.deadT = 0; } });
      toast('<i style="color:#d9b0b0;font-size:.85em">' + b.def.name + '</i><br>중간 보스 격파!', 2.8);
      shake(8, 0.5); flash('#ffffff', 0.22); sfx('boom');
      addFx({ type: 'ring', x: b.x, y: b.y - b.h * 0.5, r0: 20, r1: 190, life: 0.8, color: '#ff8a6a', width: 8 });
      addParticles(b.x, b.y - b.h * 0.5, 46, ['#ff8a6a', '#ffffff', '#d43c3c'], { spMax: 250, lifeMax: 1.0, size: 3 });
      G.bossDefeatT = 0.01;
      $('bossbar').classList.add('hidden');
      saveMeta();
      return;
    }
    meta.stats.bossKills++;
    gainBloodstone(3);
    if (b.num < 4) checkpointOpenAct(b.num + 1);
    if (meta.stats.bestAct < (G.room.act || 1)) meta.stats.bestAct = G.room.act || 1;
    G.projs = []; G.hazards = []; G.rains = []; G.enemies.forEach(e => { if (!e.dead) { e.dead = true; e.deadT = 0; } });
    if (b.num === 4) { b.phase = 2; b.state = 'dead'; }
    const d = b.def;
    toast('<i style="color:#d9b0b0;font-size:.85em">' + d.name + '</i><br>' + bossLine(d, 'death', b.reach), 3.2);
    shake(8, 0.5); flash('#ffffff', 0.25); sfx('boom');
    addFx({ type: 'ring', x: b.x, y: b.y - b.h * 0.5, r0: 20, r1: 200, life: 0.8, color: b.num === 4 ? '#ffe9b0' : '#4de3d2', width: 8 });
    addParticles(b.x, b.y - b.h * 0.5, 50, b.num === 4 ? ['#ffe9b0', '#ffffff', '#ff8a5a'] : ['#4de3d2', '#ffffff', '#d43c3c'], { spMax: 260, lifeMax: 1.0, size: 3 });
    G.bossDefeatT = 0.01;
    $('bossbar').classList.add('hidden');
    saveMeta();
  }

  // ---------------------------------------------------------- player actions
  function curWeapon() { return WEAPONS.find(w => w.id === P.weapons[P.cur]); }
  function weaponById(id) { return WEAPONS.find(w => w.id === id); }
  function aspdMul() {
    let m = 1;
    m += skVal('aspdPct');   // 기억의 신속 (+6% / lv, 최대 +30%)
    if (P.frenzyT > 0) m += 0.15;   // v1.4.0 혈월의 포식자 — 광폭
    if (hasTag('combo')) m += Math.min(0.2, Math.floor(G.combo / 3) * 0.012);
    if (hasRelic(4) && G.combo >= 15) m += 0.25;
    if (P.swapAspdT > 0) m += 0.4;
    if (P.armor === 'blood' && armorOn(2) && G.enemies.some(e => !e.dead && e.bleed > 0)) m += 0.2;
    if (P.awT > 0) m += 0.3;
    return m;
  }
  function moveSpeed() {
    let s = 172;   // v1.0: 152 → 172 (+13%) — exploration and combat repositioning feel brisk, not sluggish
    s *= 1 + skVal('moveSpeedPct');   // v1.4.0 가벼운 발놀림
    if (P.armor === 'assassin' && armorOn(2)) s *= 1.15;
    if (hasRelic(4) && G.combo >= 15) s *= 1.15;
    if (P.awT > 0) s *= 1.2;
    // v1.4.7 — 활 차징 중 이동 감쇠: 지면 0.74 · 공중 0.88 (답답하지 않게 활시위 긴장감만 살짝)
    if (P.charging && P.weapons && P.weapons[P.cur] === 'w4') s *= (P.onGround ? 0.74 : 0.88);
    return s;
  }
  function dashCooldownMax() { return (P.armor === 'assassin' && armorOn(2)) ? 0.34 : 0.42; }

  // ---- platformer feel tuning (jump / dash) ----
  const PHY = {
    UP_G: 1280,          // rising gravity: buoyant, springy launch (Skul/Dungeon Slasher airy hang-time)
    DOWN_G: 1560,        // falling gravity (~1.22×): still crisp and snappy on the way down
    FALL_MAX: 820,
    JUMP_V: -545,        // ground jump impulse  → full jump ≈ 106px (tap hop ≈ 33px), double jump ≈ 190px total
    DJUMP_V: -470,       // air jump impulse   → +88px on top of the apex — every painted ledge clears with ≥25px margin
    JUMP_CUT: -172,      // rising velocity clamp on early release (variable jump height, tap hop ≈ 39px)
    COYOTE: 0.115,       // late-jump grace after leaving a ledge (s)
    JUMP_BUF: 0.12,      // pre-landing jump buffer (s)
    DASH_BUF: 0.14,      // pre-dash input buffer (s) — long enough to catch a press made during the previous dash
    DASH_TIME: 0.19,     // normal dash duration (vy frozen, no gravity → a clean horizontal zip, in the air too)
    DASH_V0: 1340,       // explosive dash launch speed
    DASH_V1: 240,        // soft tail speed at the end of the dash window — chosen so the hand-off to the run solver is seamless
    DASH_END_BLEND: 1.0,  // tail→run blend (1 = the solver continues straight from the tail speed, no dead stop)
    DASH_JUMP_VX: 330,   // minimum horizontal carry kept by a dash-jump
    DASH_JUMP_VY: -478,  // dash-jump launch (slightly tamer than a standing jump)
    CEIL_Y: 18,          // playable ceiling in logical px — head top never passes it; top ledge (y=97) keeps 79px gap (hero 54 + 25)
  };
  // hero body extents in logical px (bulky full-plate: 30-dot torso × 0.75 / 2 ≈ 11.25 half width, 71.6 dots ≈ 54 tall)
  const HERO_HALF_W = 11.0;
  const HERO_H = 54.0;
  // hard playable limits of a room: inner wall faces (bounds) inset by the hero's body half width + ceiling
  function roomWalls(room) {
    const b = (room && room.bounds) || { minX: 14, maxX: (room ? room.w : W) - 14 };
    return { L: b.minX + HERO_HALF_W, R: b.maxX - HERO_HALF_W, minX: b.minX, maxX: b.maxX };
  }
  function roomCeil(room) { return (room && room.ceilY != null) ? room.ceilY : PHY.CEIL_Y; }

  function startDash(dir) {
    if (P.dashCd > 0 || P.dashCharges <= 0 || P.dashT > 0 || P.dead) return;
    const wasAir = !P.onGround;
    P.dashT = PHY.DASH_TIME; P.dashDur = PHY.DASH_TIME; P.dashDir = dir; P.dashCharges--;
    P.dashV0 = PHY.DASH_V0; P.dashV1 = PHY.DASH_V1;
    P.dashCd = P.dashCharges > 0 ? 0.12 : dashCooldownMax(); P.dashChargeT = 0;
    P.invuln = Math.max(P.invuln, 0.22);
    P.dashSkill = false; P.dashBuf = 0;
    P.dashHitSet = new Set();   // v1.4.0 칼날의 잔상 — 대시마다 적중 기록 초기화
    // attack → dash cancel: cut the current swing / bow charge and face the dash direction at once
    P.atkToken++; P.attackAnimT = 0; P.charging = false; P.chargeT = 0;
    P.atkCd = Math.max(P.atkCd, 0.08); P.atkBuf = 0;
    P.dir = dir; P.vx = dir * P.dashV0;
    // dash freezes vertical motion: a level horizontal zip, even mid-air (gravity is skipped while dashT > 0)
    P.vy = 0;
    if (P.armor === 'assassin' && armorOn(3)) P.dashFirstHit = true;
    // ground kick dust + thin wind streaks swept back from the feet (no energy orb / blast)
    addParticles(P.x - dir * 6, P.y - 2, 9, ['#a9b8bd', '#dfe9ea', '#8ff5ea', '#6f8388'], { spMax: 80, vx: -dir * 95, up: 15, g: 150, lifeMin: 0.16, lifeMax: 0.34, size: 1 });
    addParticles(P.x + dir * 2, P.y - 8, 4, ['#cfe4e6', '#8ff5ea'], { spMin: 20, spMax: 60, vx: dir * 40, up: 6, g: 30, lifeMax: 0.22, size: 1 });
    addSheetFx('fx_dash', P.x - dir * 6, P.y - 9, { w: 98, dir, life: 0.28, alpha: 0.68, under: true });
    // follow-up layers mid-dash keep the thin wind streaks sweeping across the whole rush, trailing behind the body
    addTimer(0.06, () => { if (P.dashT <= 0 || P.dashSkill || P.dead) return; addSheetFx('fx_dash', P.x - dir * 30, P.y - 8, { w: 88, dir, life: 0.24, alpha: 0.50, under: true }); });
    addTimer(0.125, () => { if (P.dashT <= 0 || P.dashSkill || P.dead) return; addSheetFx('fx_dash', P.x - dir * 40, P.y - 8, { w: 76, dir, life: 0.22, alpha: 0.36, under: true }); });
    pushGhost(0.20, -dir * 2);
    sfx('dash');
    if (hasRelic(13)) addTimer(1.5, () => afterImageBlast(P.x, P.y - 16, 1.2, '#4de3d2'));
  }
  // dash → jump cancel: cut a normal dash into a jump while carrying dash momentum forward
  function doDashJump() {
    const first = P.jumpsLeft >= 2 || P.coyote > 0;
    if (!first && P.jumpsLeft < 1) return false;   // no jumps left — let the dash finish
    const ddir = P.dashDir || P.dir;
    P.dashT = 0; P.dashSkill = false; P.dashSpeed = 0;
    P.dir = ddir; P.onGround = false; P.coyote = 0; P.jumpBuf = 0;
    P.jumpsLeft = first ? 1 : 0;
    P.vy = first ? PHY.DASH_JUMP_VY : PHY.DJUMP_V;
    P.vx = ddir * clamp(Math.abs(P.vx) * 0.62, PHY.DASH_JUMP_VX, 470);   // dash-jump keeps a share of the rush
    P.jumpHeld = first; P.minJumpT = first ? 0.06 : 0.05; P.jumpLock = first ? 3 : 2;   // air jump after a dash is never cut short
    addParticles(P.x, P.y, 6, ['#8ff5ea', '#ffffff', '#a9c2c9'], { spMax: 70, up: 12, vx: -ddir * 40, lifeMax: 0.32 });
    addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 6, r1: 30, life: 0.2, color: '#8ff5ea', width: 2 });
    if (!first) { addSheetFx('fx_djump', P.x, P.y - 8, { w: 76, life: 0.38 }); P.djumpT = 0.34; pushGhost(0.22, 0); }
    sfx('jump');
    return true;
  }
  // one-way platform the player is standing on (for ↓ + JUMP drop-through)
  function platformUnder() {
    const room = G.room;
    if (!room || !room.platforms) return null;
    for (const p of room.platforms) {
      if (P.x + 6 > p.x && P.x - 6 < p.x + p.w && Math.abs(P.y - p.y) < 3) return p;
    }
    return null;
  }
  function afterImageBlast(x, y, mult, color) {
    addSheetFx(color === '#d43c3c' || color === '#ff7a7a' ? 'fx_hit_crimson' : 'fx_hit_teal', x, y, { w: 124, life: 0.32, alpha: 0.85 });   // v1.4.4 — 잔상 폭발: 마법진 → 도트 충격 스파크
    addParticles(x, y, 12, [color, '#ffffff'], { spMax: 170 });
    for (const e of G.enemies) if (!e.dead && Math.abs(e.x - x) < 60 && Math.abs((e.y - e.h / 2) - y) < 60) hitEnemyRaw(e, mult, { tag: 'swap' });
    if (G.boss && !G.boss.dead && bossHitByBox(cx(x - 60, y - 60, 120, 120))) hitEnemyRaw(G.boss, mult, { tag: 'swap' });
    shake(2.5, 0.12); sfx('boom');
  }
  function bossRect() { const b = G.boss; return cx(b.x - b.w / 2, b.y - b.h - b.hover, b.w, b.h); }
  function bossHitByBox(box) { return G.boss && !G.boss.dead && overlap(box, bossRect()); }

  function meleeStrike(mult, tag, extra) {
    const w = curWeapon();
    extra = extra || {};
    // v1.4.7 — 평타 판정은 화면에 보이는 도트 이펙트 외곽선에서 직접 잡는다(extra.box) — 이펙트 105~115% 커버리지
    if (extra.box) {
      const b = extra.box;
      return addStrike({ x: b.x, y: b.y, w: b.w, h: b.h, mult, kb: extra.kb != null ? extra.kb : w.atk.kb,
        tag, heavy: !!extra.heavy || (mult >= 1.2), bleed: extra.bleed || 0, burn: extra.burn || 0, stun: extra.stun || 0, slow: extra.slow || 0,
        life: extra.life || 0.09, crit: extra.crit, delay: extra.delay || 0 });
    }
    const range = (extra.range || w.atk.range) * (tag === 'q' && hasRelic(10) ? 1.2 : 1);
    const dir = P.dir;
    const hh = extra.h || w.atk.h * (hasRelic(10) && tag === 'q' ? 1.2 : 1);
    const sx = P.x + dir * (range / 2 + 6);
    const sy = P.y - 18 - (extra.yOff || 0);
    const s = addStrike({
      x: sx - range / 2, y: sy - hh / 2, w: range, h: hh, mult, kb: extra.kb != null ? extra.kb : w.atk.kb,
      tag, heavy: !!extra.heavy || (mult >= 1.2), bleed: extra.bleed || 0, burn: extra.burn || 0, stun: extra.stun || 0, slow: extra.slow || 0,
      life: extra.life || 0.09, crit: extra.crit, delay: extra.delay || 0,
      follow: extra.follow, followDx: dir * (range / 2 + 6), followDy: -18 - (extra.yOff || 0),
    });
    return s;
  }
  function slashFx(range, color, opts) {
    opts = opts || {};
    const dir = P.dir;
    const fx = { type: 'slash', x: P.x + dir * 8, y: P.y - 18 - (opts.yOff || 0), r: range * 1.05, a0: dir > 0 ? -1.2 : Math.PI + 1.2, a1: dir > 0 ? 1.2 : Math.PI - 1.2, dir, life: opts.life || 0.26, color: color || '#bffcff', w: opts.w || 8 };
    addFx(fx);
    // pre-slash telegraph glint + afterglow arc
    addFx({ type: 'slash', x: fx.x, y: fx.y, r: range * 1.14, a0: fx.a0, a1: fx.a1, dir, life: 0.46, color: color || '#4de3d2', w: 2, delay: 0.05, alpha: 0.55 });
  }

  // ---- v1.2.0 new weapon helpers -------------------------------------------------------------
  function swapMult() { return (tagTier('swap') >= 4 ? 1.5 : 1) * (1 + skVal('swapDmgPct')); }
  // w10 musket shot: muzzle flash dot sheet + fast silver bullet tracer projectile
  // v1.4.2 진화: T2 중량 슬러그 + 포연 / T3 혈월 관통 탄환(혈월 탄환·궤적·관통 +1)
  function musketShot(dir, mult, angOff, opts) {
    opts = opts || {};
    const tier = opts.tier != null ? opts.tier : weaponTier('w10'), acc = evoAccent('w10');
    const a = (angOff || 0) * dir;
    const sp = opts.speed || 1050;
    addSheetFx(evoSheet('fx_muzzle_flash', tier, acc), P.x + dir * 28, P.y - 22, { w: 58 * evoS(tier), dir, rot: 0, life: 0.16 });
    if (tier >= 2) {
      // 포연: 총구 앞으로 회색·은빛 도트 연기 퍼프
      addParticles(P.x + dir * 34, P.y - 22, tier >= 3 ? 12 : 7, ['#9aa6b0', '#c9d4d8', '#6b7880', '#e6eef2'], { spMax: 90, vx: dir * 70, up: 14, g: -30, lifeMin: 0.3, lifeMax: 0.62, size: 2 });
      addSheetFx(evoSheet('fx_hit', tier, acc), P.x + dir * 34, P.y - 22, { w: 30 * evoS(tier), life: 0.18, alpha: 0.45 });   // v1.4.4 — 포연 스파크(마법진 제거)
    }
    if (tier >= 3) addSheetFx(evoSheet('fx_q_wave', 3, acc), P.x + dir * 48, P.y - 22, { w: 96, dir, rot: 0, life: 0.2, alpha: 0.8 });
    addProj({ x: P.x + dir * 24, y: P.y - 22, vx: Math.cos(a) * sp * dir, vy: Math.sin(a) * sp, dmgMult: mult, team: 'player', kind: 'bullet',
      fxSheet: tier >= 2 ? evoSheet('fx_bullet', tier, acc) : undefined,
      pierce: (opts.pierce || 0) + (tier >= 2 ? 1 : 0), r: tier >= 3 ? 9 : 7, color: tier >= 3 ? evoCol(acc) : '#dff1ff', life: 0.72, heavy: !!opts.heavy, crit: !!opts.crit, ranged: true, tag: opts.tag || 'atk', burn: opts.burn || 0, onHit: opts.onHit });
    sfx('slash', 'w10');
  }
  // w12 grimoire curse bolt / homing wraith orb (violet curse-orb dot sheet, angle in radians)
  // v1.4.2 진화: T2 은빛 룬 구체 · T3 월식/혈월 구체 (dot sheet 팔레트 변형 + 발사 마법진 확대)
  function castCurseBolt(x, y, ang, mult, opts) {
    opts = opts || {};
    const sp = opts.speed || 430;
    const tier = opts.tier != null ? opts.tier : weaponTier('w12');
    const acc = evoAccent('w12');   // v1.4.3 — 봉인된 금서 T3 = 심연 보라(abyss)
    const sheet = opts.sheet || (tier >= 3 ? evoSheet('fx_enemy_orb', 3, acc) : tier === 2 ? evoSheet('fx_enemy_orb', 2, acc) : 'fx_enemy_orb_violet');
    addProj({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, dmgMult: mult, team: 'player', kind: 'curse', fxSheet: sheet,
      pierce: opts.pierce || 0, r: tier >= 3 ? 10 : 8, color: tier >= 3 ? evoCol(acc) : '#b98cff', life: opts.life || 1.9, crit: !!opts.crit, ranged: true, tag: opts.tag || 'atk', burn: opts.burn || 0, homing: !!opts.homing });
    addSheetFx(tier >= 2 ? evoSheet('fx_swap_circle', tier, acc) : 'fx_swap_circle_violet', x, y, { w: 30 * evoS(tier), life: 0.18, alpha: 0.8 });
  }
  // w5 Q 결투의 반격 태세 발동: 초고속 연환 관통 찌르기 (패리 성공 시 full, 태세 만료 시 0.8배)
  // v1.4.2 진화: T1 5연환 → T2 이중 찌르기 10연 → T3 8연환 분신 직선 관통 찌르기
  function riposteTrigger(timeout) {
    if (P.dead) return;
    const tier = weaponTier('w5'), acc = evoAccent('w5');
    const bonus = timeout ? 0.8 : 1.0;
    addText(P.x, P.y - 52, timeout ? '결투의 일격!' : '반격 만개!', '#ffd0dc', 10, !timeout);
    const hits = tier >= 3 ? 8 : 5;
    const step = tier >= 3 ? 0.055 : 0.07;
    for (let i = 0; i < hits; i++) addTimer(0.02 + i * step, () => {
      if (P.dead) return;
      const d0 = P.dir;
      const last = i === hits - 1;
      const qb = { x: d0 > 0 ? P.x + 10 : P.x - 10 - 108, y: P.y - 34 + (i % 2 ? 8 : -8), w: 108, h: 18 };
      addStrike({ x: qb.x, y: qb.y, w: qb.w, h: qb.h, mult: (last ? 1.1 : 0.52) * bonus, kb: last ? 110 : 24, tag: 'q', life: 0.07, crit: last, heavy: last });
      fxOnBox(tier >= 2 ? evoSheet('fx_q_wave', tier, acc) : 'fx_q_wave_rose', qb, { dir: d0, rot: mTilt(d0, i % 2 ? 0.05 : -0.05), life: last ? 0.28 : 0.2 });
      if (tier >= 2) {
        // 이중 찌르기 — 위·아래 박자를 나눠 한 번 더 찌른다
        const qb2 = { x: qb.x, y: P.y - 34 + (i % 2 ? -8 : 8), w: qb.w, h: 14 };
        addStrike({ x: qb2.x, y: qb2.y, w: qb2.w, h: qb2.h, mult: 0.42 * bonus, kb: 18, tag: 'q', life: 0.06 });
        fxOnBox(evoSheet('fx_q_wave', tier, acc), qb2, { dir: d0, rot: mTilt(d0, i % 2 ? -0.05 : 0.05), life: 0.18, alpha: 0.8 });
        fxOnBox(evoSheet('fx_thrust', tier, acc), qb2, { dir: d0, rot: 0, life: 0.14, alpha: 0.7 });
      }
      if (i % 2 === 0) sfx('slash', 'w5');
      if (last) { P.lungeT = 0.07; P.lungeV = d0 * 200; shake(3, 0.12); }
    });
    if (tier >= 3) addTimer(0.02 + hits * step, () => {
      if (P.dead) return;
      const d0 = P.dir;
      const lb = { x: d0 > 0 ? P.x + 6 : P.x - 6 - 170, y: P.y - 40, w: 170, h: 30 };
      addStrike({ x: lb.x, y: lb.y, w: lb.w, h: lb.h, mult: 1.0 * bonus, kb: 130, tag: 'q', heavy: true, crit: true, life: 0.1 });
      fxOnBox(evoSheet('fx_q_wave', 3, acc), lb, { dir: d0, rot: 0, life: 0.3 });
      fxOnBox(evoSheet('fx_thrust', 3, acc), lb, { dir: d0, rot: 0, life: 0.2 });
      pushGhost(0.28, -d0 * 5); addParticles(P.x + d0 * 50, P.y - 30, 16, ['#4de3d2', '#8ff5ea', '#ffffff'], { spMax: 230, vx: d0 * 90, lifeMax: 0.42 });
      shake(4.5, 0.18); sfx('crit', 'w5');
    });
  }
  // w3 swap 거합 카운터 반격: 패리 성공(또는 짧은 태세 만료) 시 반격 베기
  // v1.4.2 진화: T3 반격 시 원거리 검기 추가 발사
  function w3CounterAttack() {
    if (P.dead) return;
    const tier = weaponTier('w3'), acc = evoAccent('w3');
    const dir = P.dir;
    const k = evoS(tier);
    const sb = { x: dir > 0 ? P.x + 6 : P.x - 6 - 112, y: P.y - 48, w: 112, h: 54 };
    fxOnBox(tier >= 2 ? evoSheet('fx_q_slash', tier, acc) : 'fx_q_slash_ice', sb, { dir, rot: mTilt(dir, 0.06), life: 0.32 });
    fxOnBox(tier >= 2 ? evoSheet('fx_slash_red', tier, acc) : 'fx_slash_red_ice', { x: sb.x, y: sb.y + 10, w: sb.w, h: 36 }, { dir, rot: 0, life: 0.26 });
    addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 2.3 * swapMult(), kb: 120, tag: 'swap', heavy: true, crit: true, life: 0.1 });
    if (tier >= 2) fxOnBox(evoSheet('fx_q_slash', tier, acc), sb, { dir, rot: mTilt(dir, 0.06), life: 0.32, delay: 0.045, alpha: 0.55, w: sb.w * k });
    if (tier >= 3) {
      // 원거리 검기 — 반격선 앞으로 초승달 월식 참격이 나아가 관통한다
      addProj({ x: P.x + dir * 40, y: P.y - 30, vx: dir * 680, vy: 0, dmgMult: 1.25 * swapMult(), team: 'player', kind: 'wave', pierce: 4, r: 14, color: evoCol(acc),
        life: 0.7, fxSheet: evoSheet('fx_q_wave', 3, acc), heavy: true, crit: true, ranged: true, tag: 'swap' });
      addSheetFx(evoSheet('fx_swap_circle', 3, acc), P.x + dir * 26, P.y - 28, { w: 72, life: 0.26, alpha: 0.8 });
    }
    P.lungeT = 0.08; P.lungeV = dir * 260; P.invuln = Math.max(P.invuln, 0.3);
    addText(P.x, P.y - 52, '거합 반격!', '#b6f0ff', 11, true);
    addParticles(P.x + dir * 40, P.y - 28, 14, tier >= 2 ? evoPart(acc).slice() : ['#b6f0ff', '#dff8ff', '#ffffff'], { spMax: 200, vx: dir * 80, lifeMax: 0.4 });
    shake(4.5, 0.18); sfx('parry');
  }

  function tryAttack() {
    if (P.atkCd > 0 || P.dead || P.dashT > 0) return;
    const w = curWeapon();
    if (w.id === 'w4') {
      if (!P.charging) { P.charging = true; P.chargeT = 0; }
      return;
    }
    const step = P.comboStep % w.atk.mult.length;
    P.comboStep = step + 1; P.comboT = 1.15; P.lastAtkStep = step;
    P.atkCount++; P.atkSeq.push(step); if (P.atkSeq.length > 24) P.atkSeq.shift();
    const mult = w.atk.mult[step];
    const isFinisher = step === w.atk.mult.length - 1;
    const asp = aspdMul();
    const anim = ATK_ANIM[w.id] || { dur: 0.16, hit: 0.28 };
    P.attackAnimT = anim.dur; P.attackAnimMax = anim.dur; P.attackHitK = anim.hit; P.attackKind = 'atk';
    P.swingHist = [];
    const tok = ++P.atkToken;
    const kind = w.atk.kind || 'melee';

    if (kind === 'musket') {
      // w10 고딕 머스킷: 1·2타 총탄 사격(반동) → 3타 총검 3연 찌르기
      // v1.4.2 진화: T2 중량 슬러그 + 포연 / T3 혈월 관통 탄환(탄환·총구·궤적 혈월) + 총검 잔영
      const tier = weaponTier('w10'), acc = evoAccent('w10');
      P.atkCd = (w.atk.cd * (step < 2 ? 1 : 1.5)) / asp;
      if (step < 2) {
        addTimer(0.045, () => {
          if (P.dead || tok !== P.atkToken) return;
          musketShot(P.dir, mult * (tier >= 2 ? 1.12 : 1), 0, { speed: tier >= 3 ? 1250 : 1050, pierce: tier >= 2 ? 1 : 0, tier, heavy: tier >= 3, tag: 'atk' });
          P.vx = -P.dir * (tier >= 2 ? 120 : 95);   // 반동
        });
      } else {
        for (let i = 0; i < 3; i++) addTimer(0.05 + i * 0.075, () => {
          if (P.dead || tok !== P.atkToken) return;
          const d0 = P.dir;
          const fin = i === 2;
          // v1.4.7 — 총검 3연 찌르기: 이펙트 상자(fbox)를 먼저 잡고, 타격 판정은 그 상자 × 1.08 (105~115% 커버리지)
          const inkW = w.atk.range * (fin ? 1.25 : 1) * evoHitS(tier), inkH = 24;   // v1.4.7 — 진화 배율(평타 evoHitS 1/1.08/1.14)만큼 이펙트·판정이 함께 커진다
          const fbox = { x: d0 > 0 ? P.x + 6 : P.x - 6 - inkW, y: P.y - 30, w: inkW, h: inkH };
          const ex = { box: expandBox(fbox, ATK_FX_HITBOX_COVER), heavy: fin, crit: false, kb: fin ? 120 : 40, burn: 0 };
          const s = meleeStrike(fin ? mult : 0.55, 'atk', ex);
          if (fin) { P.lungeT = 0.07; P.lungeV = d0 * 210; pushGhost(0.2, -d0 * 3); }
          fxOnBox(evoSheet('fx_thrust', tier, acc), fbox, { dir: d0, rot: mTilt(d0, 0), life: 0.16 });
          if (fin && tier >= 2) fxOnBox(evoSheet('fx_thrust', tier, acc), fbox, { dir: d0, rot: mTilt(d0, 0), life: 0.16, delay: 0.045, alpha: 0.55, w: s.w * 1.08 });
          sfx('slash', 'w10');
        });
      }
      hudDirty = true; return;
    }
    if (kind === 'cast') {
      // w12 봉인된 금서: 저주 마법탄 (기본 막타는 3갈래 부채꼴)
      // v1.4.2 진화 막타: T2 이중 마법진 + 2발 / T3 3중 월식 빔 + 혈월 폭발
      const tier = weaponTier('w12'), acc = evoAccent('w12');
      P.atkCd = w.atk.cd / asp;
      addTimer(0.05, () => {
        if (P.dead || tok !== P.atkToken) return;
        const d0 = P.dir;
        const px = P.x + d0 * 16, py = P.y - 26;
        const base = d0 > 0 ? 0 : Math.PI;
        if (isFinisher && tier >= 3) {
          // 3중 월식 빔: 세 줄기 관통 월식 빔 + 전방 혈월 폭발
          for (const a of [-0.16, 0, 0.16]) castCurseBolt(px, py, base + a * d0, mult * 0.72, { speed: 820, pierce: 3, tier: 3, life: 1.1 });
          for (let k = 0; k < 3; k++) addTimer(0.05 * k, () => { if (!P.dead) addSheetFx(evoSheet('fx_swap_circle', 3, acc), P.x + d0 * (18 + k * 8), py - 2 + (k - 1) * 7, { w: 46 + k * 16, life: 0.3, alpha: 0.85 }); });
          addTimer(0.10, () => {
            if (P.dead) return;
            const bx = P.x + d0 * 74, by = G.room.floorY - 56;
            evoBurst(bx, by, 74, 0.85, acc, 'atk', { kb: 130, magic: true, strike: { heavy: true, crit: true, burn: 1, life: 0.1 } });
            shake(4, 0.18); sfx('crit', 'w12');
          });
        } else if (isFinisher && tier === 2) {
          // 이중 마법진 + 2발
          addSheetFx(evoSheet('fx_swap_circle', 2, acc), px + d0 * 8, py, { w: 46, life: 0.3, alpha: 0.9 });
          addSheetFx(evoSheet('fx_swap_circle', 2, acc), px + d0 * 8, py, { w: 66, life: 0.3, alpha: 0.6, delay: 0.06 });
          for (const a of [-0.16, 0.16]) castCurseBolt(px, py, base + a * d0, mult * 0.95, { speed: 480, tier: 2 });
        } else if (isFinisher) {
          for (const a of [-0.24, 0, 0.24]) castCurseBolt(px, py, base + a * d0, mult, { speed: 440 });
        } else {
          castCurseBolt(px, py, base, mult, { speed: 440, tier });
        }
        sfx('swap');
      });
      hudDirty = true; return;
    }

    // ---- melee weapons (w0·w1·w2·w3·w5·w6·w7·w8·w9·w11)
    P.atkCd = w.atk.cd / asp;
    const color = w.id === 'w2' || w.id === 'w11' ? '#ff8a8a' : w.id === 'w1' ? '#a8ffe8' : w.id === 'w5' ? '#cfe8ff' : w.id === 'w3' ? '#b6f0ff' : w.id === 'w8' ? '#8ff5ea' : w.id === 'w9' ? '#ffbe7a' : w.id === 'w6' ? '#d6ecff' : w.id === 'w7' ? '#a8d8ff' : '#bffcff';
    addTimer(0.045, () => {
      if (P.dead || tok !== P.atkToken) return;   // cancelled by dash / swap before the swing landed
      const d0 = P.dir;
      // v1.4.7 — 평타 판정 = 화면에 보이는 도트 이펙트 외곽선 × 1.08 (105~115% 커버리지 · 이펙트 끝자락·등 뒤 칼끝 시작점까지 포함, 공중·단차 적도 맞는다)
      //   진화 T2/T3 는 이펙트 배율(k)로 외곽선이 커지고, 히트박스도 같은 외곽선에서 다시 잡으므로 정확히 같은 배율로 함께 커진다.
      const tierNow = weaponTier(w.id);
      const inkU = atkFxInkUnion(w.id, step, d0, P.x, P.y, tierNow, isFinisher);
      const extra = isFinisher ? { heavy: true, crit: false } : { heavy: mult >= 1.2 || w.id === 'w2' || !!w.atk.heavy, crit: false };   // 대낫·대검·망치는 모든 타가 강타 판정
      if (w.atk.burn) extra.burn = w.atk.burn;
      if (w.atk.bleed) extra.bleed = w.atk.bleed;
      if (inkU) extra.box = expandBox(inkU, ATK_FX_HITBOX_COVER);
      else if (isFinisher) { extra.range = w.atk.range * 1.18; extra.h = w.atk.h * 1.2; }
      if (w.id === 'w11' && isFinisher) { extra.kb = 120; extra.stun = 0.55; if (!inkU) { extra.h = 44; extra.yOff = 2; } }
      const s = meleeStrike(mult, 'atk', extra);
      if (isFinisher) {
        P.lungeT = w.id === 'w11' ? 0.06 : 0.085; P.lungeV = d0 * (w.id === 'w2' || w.id === 'w6' || w.id === 'w9' ? 150 : w.id === 'w11' ? 90 : 230);
        addParticles(P.x - d0 * 6, P.y - 1, 5, ['#a9c2c9', '#dfe9ea'], { spMax: 46, vx: -d0 * 60, up: 10, g: 120, lifeMax: 0.3, size: 1 });
        pushGhost(0.2, -d0 * 3);
      }
      weaponAtkFx(w, step, isFinisher, s);
      evoMeleeFinisher(w, isFinisher, s, weaponTier(w.id));
      sfx('slash', w.id);
    });
  }
  // v1.1.0 — 하단 찍기(포고): 공중에서 ↓ + 공격. 적·보스·가시·처형 진자 도끼를 밟고 위로 튕겨 오른다 (할로우 나이트식)
  function doPogo() {
    if (P.dead || P.pogoCd > 0) return false;
    P.pogoCd = 0.24; P.atkCd = Math.max(P.atkCd, 0.14);
    P.attackAnimT = 0.20; P.attackAnimMax = 0.20; P.attackHitK = 0.22; P.attackKind = 'pogo'; P.lastAtkStep = 2; P.swingHist = [];
    P.pogoCount++; G.v11.pogo++;
    const box = cx(P.x - 18, P.y - 2, 36, 30);
    const pgw = curWeapon();
    addSheetFx(evoSheet('fx_thrust', weaponTier(pgw.id), evoAccent(pgw.id)), P.x, P.y + 8, { w: 44 * (weaponTier(pgw.id) >= 2 ? (weaponTier(pgw.id) >= 3 ? evoS(3) : evoHitS(2)) : 1), h: 20, rot: Math.PI / 2, life: 0.16 });
    sfx('slash', pgw.id);
    let hit = false, bounced = false;
    for (const e of [...G.enemies]) if (!e.dead && overlap(box, enemyRect(e))) { hitEnemy(e, 1.15, { heavy: true, tag: 'atk', pogo: true, kb: 40 }); hit = true; bounced = true; }
    if (G.boss && !G.boss.dead && overlap(box, bossRect())) { hitEnemy(G.boss, 1.15, { heavy: true, tag: 'atk', pogo: true }); hit = true; bounced = true; }
    for (const pd of (G.room.pendulums || [])) { if (overlap(box, pendulumBladeRect(pd))) { bounced = true; break; } }
    for (const sp of (G.room.spikes || [])) { if (overlap(box, cx(sp.x, sp.y - 16, sp.w, 16))) { bounced = true; break; } }
    if (bounced) {
      P.vy = -455; P.jumpsLeft = Math.max(P.jumpsLeft, 2); P.jumpHeld = false; P.minJumpT = 0; P.jumpLock = 0; P.djumpT = 0; P.onGround = false;
      addParticles(P.x, P.y + 2, 8, ['#8ff5ea', '#ffffff', '#4de3d2'], { spMax: 110, up: 26, g: 180, lifeMin: 0.12, lifeMax: 0.3, size: 2 });
      addFx({ type: 'ring', x: P.x, y: P.y, r0: 6, r1: 26, life: 0.2, color: '#8ff5ea', width: 2 });
      if (hit) shake(2.4, 0.1);
      hitPunch(0, 0.35);
    }
    return bounced;
  }
  // pixel-dot VFX sheet fitted onto an exact world rectangle (ink bounds, rotation-compensated) so that
  // the visible slash area == the real strike hitbox 1:1.
  function fxInkBox(S) {
    if (S.ink) return S.ink;
    try {
      const img = S.canvas || IMG[S.src]; if (!img) return null;
      const c = document.createElement('canvas'); c.width = Math.min(64, S.cw); c.height = Math.min(64, S.ch);
      const x = c.getContext('2d', { willReadFrequently: true });
      let u0 = 1, u1 = 0, v0 = 1, v1 = 0;
      for (let fi = 0; fi < S.frames; fi++) {
        x.clearRect(0, 0, c.width, c.height);
        x.drawImage(img, fi * S.cw, 0, S.cw, S.ch, 0, 0, c.width, c.height);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) {
          if (d[(yy * c.width + xx) * 4 + 3] > 40) {
            const u = xx / c.width, v = yy / c.height;
            if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
          }
        }
      }
      if (u1 <= u0 || v1 <= v0) { u0 = 0; u1 = 1; v0 = 0; v1 = 1; }
      else { u1 += 1 / c.width; v1 += 1 / c.height; u0 = Math.max(0, u0 - 1 / c.width); v0 = Math.max(0, v0 - 1 / c.height); }
      S.ink = { u0, u1, v0, v1 };
    } catch (e) { S.ink = { u0: 0, u1: 1, v0: 0, v1: 1 }; }
    return S.ink;
  }
  const mTilt = (dir, v) => dir > 0 ? v : -v;
  function fxOnBox(sheet, box, opts) {
    const S = FXS[sheet]; if (!S || !box) return null;
    opts = opts || {};
    const dir = opts.dir || 1, flipY = !!opts.flipY, rot = opts.rot || 0;
    const ink = fxInkBox(S) || { u0: 0, u1: 1, v0: 0, v1: 1 };
    const iu = Math.max(0.15, ink.u1 - ink.u0), iv = Math.max(0.15, ink.v1 - ink.v0);
    // target ink rectangle after rotation: solve sprite box so the rotated ink bounds == hitbox
    const ca = Math.abs(Math.cos(rot)), sa = Math.abs(Math.sin(rot)), det = ca * ca - sa * sa;
    let iw = box.w, ih = box.h;
    if (Math.abs(rot) > 0.01 && det > 0.08) { iw = (ca * box.w - sa * box.h) / det; ih = (ca * box.h - sa * box.w) / det; }
    if (iw < 4 || ih < 4) { iw = box.w; ih = box.h; }   // rotation too steep for this box aspect: fall back to the unrotated fit
    iw = Math.max(4, iw); ih = Math.max(4, ih);
    const dw = iw / iu, dh = ih / iv;
    // shift the sprite centre so the ink centre lands exactly on the hitbox centre (in rotated/mirrored world space)
    const ocx = ((ink.u0 + ink.u1) / 2 - 0.5) * dw * dir, ocy = ((ink.v0 + ink.v1) / 2 - 0.5) * dh * (flipY ? -1 : 1);
    const wx = ocx * Math.cos(rot) - ocy * Math.sin(rot), wy = ocx * Math.sin(rot) + ocy * Math.cos(rot);
    const cx0 = box.x + box.w / 2 - wx, cy0 = box.y + box.h / 2 - wy;
    addSheetFx(sheet, cx0, cy0, Object.assign({ dir, w: dw, h: dh, rot, flipY, life: opts.life || 0.24, alpha: opts.alpha, delay: opts.delay, add: opts.add }, opts.dir != null ? { dir } : {}, { dir, rot, flipY }));
    return { x: box.x + box.w / 2, y: box.y + box.h / 2, w: box.w, h: box.h };
  }
  // world-space rect actually covered by a sheet fx's ink (after w/h, dir mirror, flipY and rotation)
  function fxInkRectWorld(f) {
    const S = FXS[f.sheet]; if (!S) return null;
    const ink = fxInkBox(S) || { u0: 0, u1: 1, v0: 0, v1: 1 };
    const dir = f.dir || 1, flipY = !!f.flipY, rot = f.rot || 0;
    const h = f.h || f.w * (S.ch / S.cw);
    const ocx = ((ink.u0 + ink.u1) / 2 - 0.5) * f.w * dir, ocy = ((ink.v0 + ink.v1) / 2 - 0.5) * h * (flipY ? -1 : 1);
    const cx0 = f.x + ocx * Math.cos(rot) - ocy * Math.sin(rot), cy0 = f.y + ocx * Math.sin(rot) + ocy * Math.cos(rot);
    const iw = (ink.u1 - ink.u0) * f.w, ih = (ink.v1 - ink.v0) * h;
    const ca = Math.abs(Math.cos(rot)), sa = Math.abs(Math.sin(rot));
    const W = iw * ca + ih * sa, H = iw * sa + ih * ca;
    return { x: cx0 - W / 2, y: cy0 - H / 2, w: W, h: H };
  }
  // v0.9.1 ── attack dot effect ↔ swing motion 1:1 sync ──────────────────────────────────────────
  // Every combo step's dot effect is welded to the weapon's real swing arc instead of the rectangular strike box:
  //   down   내려베기   crescent pivoted on the strike-pose hand anchor, ridge radius == blade reach, rot == blade sweep centre angle
  //   up     올려베기   the same crescent mirrored with flipY, rot == up-slash centre angle
  //   thrust 찌르기     straight fx_thrust arrow launched from the hand along the blade direction (never a round slash arc)
  //   slam   강타 찍기  downward arc crescent + ground shockwave (fx_enemy_slam) exactly where the blade tip meets the floor
  //   iaido  발도 일섬  horizontal forward fx_slash_red flash starting at the hand
  const ATK_FX_KIND = {
    w0: ['down', 'up', 'slam'],            // 대검: 내려베기 → 올려베기 → 강타 내려찍기
    w1: ['thrust', 'up', 'down', 'up'],    // 쌍단검: 전진 찌르기 → 올려베기 → 내려베기 → 올려 마무리
    w2: ['down', 'up', 'slam'],            // 대낫: 내려 호선 → 올려 쓸기 → 회전 강타 내려찍기
    w3: ['iaido', 'up', 'iaido'],          // 카타나: 수평 발도 → 올려베기 → 수평 발도 일섬
    w5: ['thrust', 'thrust', 'thrust'],    // 레이피어: 직선 찌르기 → 올려 찌르기 → 깊은 런지 찌르기
    w6: ['down', 'up', 'slam'],            // 거대 대검: 대각 강베기 → 무거운 올려베기 → 내려찍기
    w7: ['thrust', 'thrust', 'thrust'],    // 철사슬 창: 직선 → 올려 → 관통 찌르기
    w8: ['whip', 'whip', 'whip'],          // 청록 화염 채찍: 내려 → 올려 → 감아치기 채찍 파동
    w9: ['slam', 'up', 'slam'],            // 용광로 파괴자: 내려 강타 → 올려 치기 → 지면 내려꽂기
    w10: ['none', 'none', 'thrust'],       // 고딕 머스킷: 총탄(총구 화염은 tryAttack) → 총검 3연 찌르기
    w11: ['punch', 'punch', 'punch', 'upper'],  // 가시 피 건틀릿: 잽 → 훅 → 연속 펀치 → 어퍼컷
  };
  // crescent dot strips: pivot (the swing centre the arc wraps around, cell dots) + bright-ridge radius (cell dots)
  const FX_ARC = {
    fx_slash_teal:   { pcx: 20, pcy: 70, r: 53 },
    fx_slash_scythe: { pcx: 15, pcy: 75, r: 71 },
  };
  // strike-pose hand anchor (hero-local logical px from the feet) for a weapon / combo step
  function atkHandLocal(wid, step) {
    const m = hsFrame('atk' + atkFrameIdx(wid, step) + '_1');
    if (!m || !m.hand) return { x: 0, y: -24 };
    return { x: (m.hand[0] - m.ax) * DOT, y: (m.hand[1] - m.ay) * DOT };
  }
  // ============================================================
  //  v1.4.20 — w8 청록 화염 채찍 '펼쳐짐' (절차적 2px 픽셀 다마디 채찍)
  //   손에 쥔 짧은 손잡이 끝(ox,oy)에서 목표 끝점까지 12~16마디가 S자 사인파를 타며
  //   extend(쭉 뻗음) → snap(끝단 스파크 폭발) → retract(회수) 로 이어진다.
  //   시안: work/murim-shots/bloodmoon_w8_whip_extend_preview.png
  // ============================================================
  const WHIP_HANDLE_LEN = 15;     // 손 앵커(hand) → 손잡이 끝(채찍 시작점) logical px
  const WHIP_LIFE = 0.30;         // 채찍 한 번의 수명(초) — extend 36% · hold 54% · retract → 100%
  const WHIP_VAR = [
    // 0: 평타 1타 — 전방 수평 S파동 찌르기
    { name: 'thrust', angA: 0.05, angB: 0.16, len: 76, amp: 13, cycles: 1.30, curl: 0.00, envPow: 0.78, flow: 8.5, burst: 1.00, handleAng: 0.16, segs: 14 },
    // 1: 평타 2타 — 아래→위 대각 올려치기 파동
    { name: 'rise',   angA: 0.34, angB: -0.54, len: 74, amp: 12, cycles: 1.12, curl: 0.42, envPow: 0.74, flow: 8.0, burst: 1.05, handleAng: -0.42, segs: 14 },
    // 2: 평타 3타 — 더 긴 리치로 넓게 휘두르는 감아치기 + 끝단 청록 폭발
    { name: 'sweep',  angA: 0.10, angB: -0.26, len: 100, amp: 18, cycles: 1.65, curl: -0.60, envPow: 0.72, flow: 7.5, burst: 1.38, handleAng: 0.28, segs: 16 },
    // 3: Q 도입 1연 — 수평 S파동
    { name: 'q0',     angA: 0.07, angB: 0.15, len: 92, amp: 14, cycles: 1.35, curl: 0.00, envPow: 0.78, flow: 8.8, burst: 1.08, handleAng: 0.16, segs: 15 },
    // 4: Q 도입 2연 — 대각 상승 파동
    { name: 'q1',     angA: 0.32, angB: -0.52, len: 92, amp: 13, cycles: 1.18, curl: 0.42, envPow: 0.74, flow: 8.2, burst: 1.12, handleAng: -0.42, segs: 15 },
    // 5: 스왑 「화염 올가미」 — 끝단이 고리로 감기는 올가미 채찍
    { name: 'lasso',  angA: 0.06, angB: -0.02, len: 84, amp: 9, cycles: 0.85, curl: 3.40, envPow: 0.85, flow: 7.8, burst: 0.95, handleAng: 0.12, segs: 16 },
  ];
  function whipGeom(variant, dir, ox, oy, scale) {
    scale = scale == null ? 1 : scale;
    const V = WHIP_VAR[variant] || WHIP_VAR[0];
    return { variant: variant || 0, V, dir: dir < 0 ? -1 : 1, ox, oy, scale, len: V.len * scale, amp: V.amp * (0.78 + 0.22 * scale) };
  }
  // 채찍 중심선 샘플(월드 좌표) — u 는 0..1(신장 길이 정규화), uMax 는 현재 보이는 비율(fLen)
  function whipCurve(g, uMax, tt, nSeg) {
    const V = g.V, N = nSeg || 34, out = [];
    let x = 0, y = 0;
    const du = uMax / N, ds = g.len * du, ph = tt * V.flow;
    for (let i = 0; i <= N; i++) {
      const u = i * du;
      // 축 각도: angA→angB 선형 + 끝단 curl(올가미/감아치기)
      const curlRamp = u <= 0.66 ? 0 : Math.pow((u - 0.66) / 0.34, 1.55);
      const th = V.angA + (V.angB - V.angA) * u + V.curl * curlRamp;
      if (i > 0) { x += Math.cos(th) * ds; y += Math.sin(th) * ds; }
      // S자 사인파(축에 수직) — 양 끝은 0 (손잡이에 붙고 끝점은 목표에 닿는다)
      const env = Math.pow(Math.max(0, Math.sin(Math.PI * u)), V.envPow);
      const wv = g.amp * env * (Math.sin(2 * Math.PI * V.cycles * u - ph) + 0.22 * Math.sin(4 * Math.PI * V.cycles * u - ph * 1.6 + 1.1));
      const a0 = V.angA + (V.angB - V.angA) * u;
      out.push({ x: g.ox + g.dir * (x - Math.sin(a0) * wv), y: g.oy + y + Math.cos(a0) * wv, u, th });
    }
    return out;
  }
  // 채찍 최대 신장 형상 + 끝단 스냅 폭발의 월드 잉크 박스 — 평타 히트박스 · Q 도입 · 스왑 판정이 모두 이 박스를 쓴다
  function whipInk(g) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = 0; k < 4; k++) {
      const pts = whipCurve(g, 1, k * 0.55, 40);
      for (const p of pts) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; }
    }
    const tp = whipCurve(g, 1, 0, 2)[2];
    const sc = 0.78 + 0.22 * g.scale;
    const pad = (5 + 2.6 * g.V.burst) * sc;                       // 코어 두께 + 불꽃 혀 여유
    const br = (12 + 9 * g.V.burst) * sc + 3;                      // 끝단 스냅 스파크 반경 (drawWhipPass 의 방사 스파크 최대 반경과 일치)
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    // 손잡이 ~ 손 앞쪽(몸 가까이)까지 포함
    const backX = g.ox - g.dir * 22 * sc;
    if (g.dir > 0) x0 = Math.min(x0, backX); else x1 = Math.max(x1, backX);
    x0 = Math.min(x0, tp.x - br, g.ox - g.dir * 4); x1 = Math.max(x1, tp.x + br, g.ox + g.dir * 4);
    y0 = Math.min(y0, tp.y - br * 0.9); y1 = Math.max(y1, tp.y + br * 0.9);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, tipX: tp.x, tipY: tp.y };
  }
  // 채찍 공격 중 손잡이 각도(무기 로컬, 0=+x 정면, +는 아래) — 휘두름 wind→follow 커브.
  //   전투 포즈 프레임(atk1_0 → atk1_1 / atk2_0 → atk2_1)이 바뀌는 kHit 순간에 맞춰 빠르게 follow 각도로 스냅한다.
  function whipHandleAngle(sw) {
    if (!sw) return -0.50;
    const rest = -0.50, k = sw.k == null ? 1 : sw.k, kHit = clamp(sw.kHit || 0.25, 0.10, 0.60);
    if (k <= 0) return rest;
    if (sw.kind === 'q') {
      const a = WHIP_VAR[3].handleAng, b2 = WHIP_VAR[4].handleAng;
      if (k < kHit) return lerp(rest, -1.25, easeInOutSine(k / kHit));
      const snapEnd = Math.min(0.90, kHit + 0.16);
      if (k < snapEnd) return lerp(-1.25, a, 1 - Math.pow(1 - (k - kHit) / (snapEnd - kHit), 3));
      return lerp(a, b2, easeInOutSine(clamp((k - 0.46) / 0.26, 0, 1)));     // 2연은 위로 추켜올린 각도
    }
    let wind = -1.25, follow = WHIP_VAR[0].handleAng;
    if (sw.kind === 'atk') {
      const s = (sw.step || 0) % 3;
      wind = [-1.35, 0.85, -1.60][s]; follow = [WHIP_VAR[0].handleAng, WHIP_VAR[1].handleAng, WHIP_VAR[2].handleAng][s];
    } else if (sw.kind === 'swap') { wind = -1.25; follow = WHIP_VAR[5].handleAng; }
    if (k < kHit) return lerp(rest, wind, easeInOutSine(k / kHit));
    const snapEnd = Math.min(0.985, kHit + 0.08);                            // 빠른 스냅 — 채찍 줄기 시작점과 손잡이 끝이 곧바로 만난다
    if (k < snapEnd) return lerp(wind, follow, 1 - Math.pow(1 - (k - kHit) / (snapEnd - kHit), 3));
    const t = clamp((k - snapEnd) / Math.max(0.01, 1 - snapEnd), 0, 1);
    return lerp(follow, rest, easeOutCubic(clamp(t / 0.85, 0, 1)));
  }
  // 현재 전투 포즈 프레임의 손 앵커를 월드 좌표로 (Q 도입·스왑처럼 tryAttack 밖에서 채찍을 뿌릴 때)
  function heroHandWorld(key) {
    const m = hsFrame(key);
    if (!m || !m.hand) return { x: P.x + P.dir * 16.5, y: P.y - 27 };
    return { x: P.x + P.dir * (m.hand[0] - m.ax) * DOT, y: P.y + (m.hand[1] - m.ay) * DOT };
  }
  // pure geometry plan for the attack effect(s) of a weapon / combo step (shared by the spawner and the QA hooks)
  function atkFxPlan(wid, step, dir, px, py) {
    const arr = SWING[wid] || []; const spec = arr[step % arr.length];
    const kinds = ATK_FX_KIND[wid]; if (!spec || !kinds) return null;
    const kind = kinds[step % kinds.length];
    const reach = WEAPON_REACH[wid] || 34;
    const hl = atkHandLocal(wid, step);
    const groundY = py == null ? P.y : py;
    const hand = { x: (px == null ? P.x : px) + dir * hl.x, y: groundY + hl.y };
    const anim = ATK_ANIM[wid] || { dur: 0.16, hit: 0.28 };
    const kHit = clamp(anim.hit, 0.10, 0.60), snap = spec.snap || 0.28;
    const wind = spec.wind, follow = spec.follow;
    const rotOf = c => dir > 0 ? c : Math.PI - c;      // facing-left: facing angle a mirrors to π − a
    // [v1.1.0 버그수정 #29186] 왼쪽 보기 미러링: 회전된 도트 시트를 좌우 반전할 때는 (회전 π−a + flipY 반전 + 가로 스케일 +1)이
    // 정확한 거울상이다. 예전처럼 rot=π−a 와 dir=−1 을 함께 쓰면 이중 미러가 되어 활이나 베기 잔상이 오른쪽을 향했다.
    const flipOf = f => (dir > 0 ? !!f : !f);
    const sdir = 1;
    const ops = [];
    const arcOp = (sheet, rot, flipY, life, center) => {
      const S = FXS[sheet], A = FX_ARC[sheet] || FX_ARC[String(sheet).replace(/_(ice|gold|teal|crimson|rose|violet)$/, '')];
      const k = reach / A.r;                            // cell dots → logical px (bright ridge radius == blade reach)
      const dw = S.cw * k, dh = S.ch * k;
      // canonical (facing-right) placement: arc pivot (pcx, pcy) lands on the hand anchor and the arc sits at 'center'
      const dx = (A.pcx - S.cw / 2) * k, dy = (A.pcy - S.ch / 2) * k * (flipY ? -1 : 1);
      const cr = Math.cos(center), sr = Math.sin(center);
      const offx = dx * cr - dy * sr, offy = dx * sr + dy * cr;
      ops.push({ kind: 'arc', sheet, x: hand.x - dir * offx, y: hand.y - offy, w: dw, h: dh, rot: rotOf(center), flipY: flipOf(flipY), dir: sdir, life, delay: 0,
        pivot: { x: hand.x, y: hand.y }, center });
    };
    const arcSheet = wid === 'w2' || wid === 'w3' ? 'fx_slash_scythe'
      : wid === 'w6' ? 'fx_slash_scythe_ice' : wid === 'w9' ? 'fx_slash_scythe_gold' : 'fx_slash_teal';
    if (kind === 'down' || kind === 'up') {
      const sheet = arcSheet;
      const center = (wind + follow) / 2;
      const life = clamp(snap * anim.dur * 2.8, 0.13, 0.20);   // full crescent lands as the blade reaches the follow angle
      arcOp(sheet, rotOf(center), kind === 'up', life, center);
    } else if (kind === 'slam') {
      const sheet = arcSheet;
      const sweep = follow - wind;
      const contactAng = Math.asin(clamp((groundY - hand.y) / reach, 0.12, 0.95));   // blade angle when the tip reaches the floor
      const center = sweep > 3.6 ? (contactAng + follow) / 2 : (wind + follow) / 2;   // full spin: centre on the ground-strike sector
      arcOp(sheet, rotOf(center), false, Math.max(0.16, clamp(snap * anim.dur * 2.8, 0.13, 0.20)), center);
      const frac = clamp((contactAng - wind) / (follow - wind), 0, 1);
      const q = 1 - Math.cbrt(1 - frac);              // inverse of the snap's cubic ease-out
      const tContact = (kHit + q * snap) * anim.dur;  // seconds after the attack input
      const delay = Math.max(0, tContact - 0.05);     // hit timer fires on the 3rd 60 Hz frame (0.05 s)
      // v1.4.20 — w6 3타 지면 충격파도 T1은 얼음-청록(fx_enemy_slam_teal)으로 (예계만 기본 붉은 fx_enemy_slam → 평타 3타만 혼자 빨개 보이던 것 제거)
      const shock = wid === 'w2' ? 'fx_enemy_slam' : wid === 'w9' ? 'fx_enemy_slam_gold' : wid === 'w6' ? 'fx_enemy_slam_teal' : 'fx_enemy_slam_teal';
      const sw = wid === 'w2' ? 114 : wid === 'w6' ? 132 : wid === 'w9' ? 112 : 96;
      const ix = hand.x + dir * reach * Math.cos(contactAng);
      // v1.1.0: 지면 균열·충격파는 칼끝이 땅을 찍는 순간의 월드 좌표에 못 박는다 (런지 전진분까지 반영, follow 없음 — 캐릭터를 따라오지 않는다)
      const lungeV = wid === 'w2' || wid === 'w6' || wid === 'w9' ? 150 : 230;
      const lungeAdv = dir * lungeV * clamp(tContact - 0.05, 0, 0.085);
      const gx = ix + lungeAdv;
      ops.push({ kind: 'shock', sheet: shock, x: gx, y: groundY - 2, w: sw, h: sw * FXS[shock].ch / FXS[shock].cw,
        rot: 0, flipY: false, dir: sdir, life: 0.20, delay, pivot: { x: gx, y: groundY }, anchored: true, follow: false });
    } else if (kind === 'thrust') {
      const S = FXS.fx_thrust;
      const L = reach + (spec.poke || 0) + 14;        // tail 6px behind the hand → tip just past the fully extended blade
      const k = L / S.cw, dw = S.cw * k, dh = S.ch * k, dist = L / 2 - 6;
      ops.push({ kind: 'thrust', sheet: 'fx_thrust', x: hand.x + dir * Math.cos(follow) * dist, y: hand.y + Math.sin(follow) * dist,
        w: dw, h: dh, rot: rotOf(follow), flipY: flipOf(false), dir: sdir, life: clamp(snap * anim.dur * 2.0, 0.10, 0.15), delay: 0, pivot: { x: hand.x, y: hand.y }, angle: follow });
    } else if (kind === 'iaido') {
      const S = FXS.fx_slash_red;
      const tilt = clamp(follow * 0.2, 0.04, 0.13);   // horizontal forward draw-cut, barely tilted with the follow-through
      const L = reach * 1.25 + 6;
      const k = L / S.cw, dw = S.cw * k, dh = S.ch * k, dist = L / 2 - 3;
      ops.push({ kind: 'iaido', sheet: 'fx_slash_red', x: hand.x + dir * Math.cos(tilt) * dist, y: hand.y + Math.sin(tilt) * dist,
        w: dw, h: dh, rot: rotOf(tilt), flipY: flipOf(false), dir: sdir, life: clamp(snap * anim.dur * 2.0, 0.10, 0.15), delay: 0, pivot: { x: hand.x, y: hand.y }, angle: tilt });
    } else if (kind === 'whip') {
      // v1.4.20 — w8 청록 화염 채찍 '펼쳐짐': 손잡이 끝에서 목표 끝점까지 S자 사인파 다마디 채찍 (절차적 2px 도트 · 구 반달 시트 폐기)
      const vi = step % 3, V = WHIP_VAR[vi];
      const ox = hand.x + dir * Math.cos(V.handleAng) * WHIP_HANDLE_LEN;
      const oy = hand.y + Math.sin(V.handleAng) * WHIP_HANDLE_LEN;
      ops.push({ kind: 'whip', variant: vi, dir, ox, oy, scale: 1, handleAng: V.handleAng,
        life: WHIP_LIFE, delay: 0, pivot: { x: hand.x, y: hand.y } });
    } else if (kind === 'punch' || kind === 'upper') {
      // w11 가시 피 건틀릿: crimson knuckle impact star right on the fist; the uppercut spins the flurry star upward
      const sheet = kind === 'upper' ? 'fx_q_flurry_crimson' : 'fx_hit_crimson';
      const w = kind === 'upper' ? 46 : 34;
      const fx0 = hand.x + dir * (reach * 0.9), fy0 = hand.y + (kind === 'upper' ? -2 : Math.sin(follow) * 6);
      ops.push({ kind, sheet, x: fx0, y: fy0, w, h: 0, rot: rotOf(kind === 'upper' ? -1.15 : follow * 0.25), flipY: flipOf(false), dir: sdir,
        life: kind === 'upper' ? 0.2 : 0.14, delay: 0, pivot: { x: fx0, y: fy0 } });
    }
    return { kind, wid, step, dir, hand, reach, ops };
  }
  // v1.4.7 — 평타 도트 이펙트(진화 잔광 레이어 포함)의 실제 잉크 외곽선을 월드 좌표로 합산
  //   평타 히트박스는 이 외곽선을 ATK_FX_HITBOX_COVER 배율로 감싼다 (진화 티어 배율 k 가 이펙트·판정에 똑같이 곱해진다)
  const ATK_FX_HITBOX_COVER = 1.08;
  function expandBox(b, k) { return { x: b.x - b.w * (k - 1) / 2, y: b.y - b.h * (k - 1) / 2, w: b.w * k, h: b.h * k }; }
  function atkFxInkUnion(wid, step, dir, px, py, tier, finisher) {
    const plan = atkFxPlan(wid, step, dir, px, py);
    if (!plan || !plan.ops.length) return null;
    const t = tier || 1, evo = t >= 2, fin = !!finisher && evo, acc = evoAccent(wid);
    const k = fin ? evoS(t) : (evo ? evoHitS(t) : 1);
    const layers = evo ? [1, fin ? 1.09 : 1.05] : [1];   // weaponAtkFx 의 이중 잔광 레이어(1.05 · 막타 1.09)까지 포함
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const o of plan.ops) {
      if (o.kind === 'whip') {
        // v1.4.20 — 펼쳐진 채찍 끝단(+ 끝단 스냅 폭발)이 곧 평타 판정 외곽선
        for (const lk of layers) {
          const r = whipInk(whipGeom(o.variant, o.dir != null ? o.dir : dir, o.ox, o.oy, (o.scale || 1) * k * lk));
          if (r.x < x0) x0 = r.x; if (r.y < y0) y0 = r.y; if (r.x + r.w > x1) x1 = r.x + r.w; if (r.y + r.h > y1) y1 = r.y + r.h;
        }
        continue;
      }
      const sheet = evo ? evoSheet(o.sheet, t, acc) : o.sheet;
      for (const lk of layers) {
        const r = fxInkRectWorld({ sheet, x: o.x, y: o.y, w: o.w * k * lk, h: (o.h || 0) * k * lk, dir: o.dir != null ? o.dir : dir, rot: o.rot || 0, flipY: !!o.flipY });
        if (!r) continue;
        if (r.x < x0) x0 = r.x; if (r.y < y0) y0 = r.y; if (r.x + r.w > x1) x1 = r.x + r.w; if (r.y + r.h > y1) y1 = r.y + r.h;
      }
    }
    if (!(x1 > x0 && y1 > y0)) return null;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function weaponAtkFx(w, step, finisher, s) {
    const plan = atkFxPlan(w.id, step, P.dir, P.x, P.y);
    const tier = weaponTier(w.id), acc = evoAccent(w.id);
    if (!plan) {
      if (w.id === 'w4' && s) fxOnBox(evoSheet('fx_arrow', tier, acc), { x: s.x, y: s.y, w: s.w, h: s.h }, { dir: P.dir, rot: 0, life: 0.22 });
      return;
    }
    // v1.4.3 — 평타 전 타수 일관 진화: 1·2타(4연타 무기는 1~3타)도 T2 은빛 / T3 무기 테마색 도트 시트로 통일,
    //           배율은 1·2타 소폭 확대(1.08/1.14) · 막타 최대(1.16/1.32) + T2+ 이중 잔광 레이어.
    const evo = tier >= 2, fin = finisher && evo;
    const k = fin ? evoS(tier) : (evo ? evoHitS(tier) : 1);
    for (const o of plan.ops) {
      if (o.kind === 'whip') { spawnWhipFx(o, tier, k, acc, fin); continue; }   // v1.4.20 — 절차적 채찍 펼쳐짐(T2/T3 이중 잔광은 drawWhipFx 가)
      const sheet = evo ? evoSheet(o.sheet, tier, acc) : o.sheet;
      const dw = o.w * k, dh = (o.h || 0) * k;
      addSheetFx(sheet, o.x, o.y, { w: dw, h: dh, dir: o.dir != null ? o.dir : P.dir, rot: o.rot, flipY: o.flipY, life: o.life, delay: o.delay || 0, anchored: !!o.anchored });
      if (evo) {
        // 이중 잔광 레이어 — 반 박자 늦게 퍼지는 은빛/테마색 잔상 (막타가 가장 크고 밝다)
        const lk = fin ? 1.09 : 1.05, la = fin ? 0.55 : 0.42;
        addSheetFx(sheet, o.x, o.y, { w: dw * lk, h: dh * lk, dir: o.dir != null ? o.dir : P.dir, rot: o.rot, flipY: o.flipY, life: o.life * (fin ? 1.05 : 1.0), delay: (o.delay || 0) + 0.045, alpha: la, anchored: !!o.anchored });
      }
    }
  }
  // v1.4.20 — w8 채찍 펼쳐짐 FX 등록 + 끝단 도달 순간 스냅 스파크 파티클. 펼쳐진 채찍의 잉크 박스를 돌려준다.
  function spawnWhipFx(o, tier, k, acc, fin) {
    const scale = (o.scale || 1) * k;
    const inf = whipInk(whipGeom(o.variant, o.dir, o.ox, o.oy, scale));
    P._whipLast = { variant: o.variant, dir: o.dir, ox: o.ox, oy: o.oy, k: scale, tipX: inf.tipX, tipY: inf.tipY, fin: !!fin };
    const life = o.life || WHIP_LIFE, V = WHIP_VAR[o.variant] || WHIP_VAR[0];
    addFx({ type: 'whip', variant: o.variant, dir: o.dir, ox: o.ox, oy: o.oy, k: scale, tier: tier || 1, life, delay: o.delay || 0, tipX: inf.tipX, tipY: inf.tipY });
    addTimer(life * 0.36, () => {
      if (!G.room) return;
      const pal = tier === 2 ? ST_SILVER_PAL : (tier >= 3 ? ST_ECLIPSE_PAL : ST_SOUL_PAL);
      addParticles(inf.tipX, inf.tipY, Math.round(8 + 5 * V.burst), [pal.hi, pal.tip, pal.mid, '#ffffff'], { spMax: 150 + 60 * V.burst, up: 28, g: 150, lifeMin: 0.12, lifeMax: 0.34, size: 2 });
      if (tier >= 3 || V.burst > 1.2) shake(1.6 + V.burst * 0.8, 0.09);
    });
    return inf;
  }
  // v1.4.9 — 활 풀차지 도달 1회 연출: 화살촉 실좌표의 날카로운 십자 별빛 + 가는 빛살 + 맑은 금속 차징 완료음
  //   (fx_enemy_hit/fx_djump 큰 시트와 둥근 오라 폐기 — 샷과 같은 자리·같은 톤)
  function bowFullChargeFx() {
    // v1.4.13 — 전체 화면 섬광(flash)과 '풀차지!' 글자 제거: 화살촉 별빛·입자·완료음·미세 셰이크만 남긴다
    const tier = weaponTier('w4'), silver = tier === 2, an = bowAnchor(1, 0);
    addFx({ type: 'bowGlint', x: an.tipX, y: an.tipY, dir: P.dir, silver, life: 0.34 });
    addParticles(an.tipX, an.tipY, 12, silver ? ['#dff0ff', '#ffffff', '#b6f0ff'] : ['#8ff5ea', '#4de3d2', '#dff0ff', '#ffffff'], { spMax: 90, spMin: 12, lifeMax: 0.32, size: 1 });
    sfx('parry');   // 맑은 금속 차징 완료음
    shake(1.8, 0.1);
  }
  function releaseBow() {
    const w = curWeapon();
    if (w.id !== 'w4' || !P.charging) return;
    const c = clamp(P.chargeT / 1.0, 0, 1);
    const full = c >= 0.99;
    // v1.4.9 — 발사 순간 이펙트는 화살촉 실좌표(an)에서 가는 빛살로만 터진다 (fx_arrow 불꽃 시트·fx_q_wave 폐기)
    const an = bowAnchor(c, 0);
    P.charging = false; P.chargeT = 0; P.lastAtkStep = 0;
    P.atkCd = w.atk.cd / aspdMul();
    P.attackAnimT = 0.16; P.attackAnimMax = 0.16; P.attackHitK = 0.28; P.attackKind = 'atk';
    P.swingHist = [];
    // v1.4.14 — 활 발사도 근접 평타처럼 잔상/잔광을 남긴다: 발사 순간 화살 반대쪽에 이중 잔상(풀차지·고공속일수록 길고 진하며 더 멀리)
    const asp = aspdMul(), fast = asp > 1.05;
    P.bowGlowPose = heroSpriteFrame();               // 당김→발사 프레임(bow 1) 실루엣을 잔광용으로 캡처
    P.bowGlowMax = full ? 0.30 : (fast ? 0.24 : 0.20);
    P.bowGlowT = P.bowGlowMax;
    P.bowGlowPow = Math.min(1.45, (full ? 1.15 : 1) + clamp(asp - 1, 0, 0.6) * 0.5);
    pushGhost(full ? 0.30 : 0.22, -P.dir * (full ? 6 : 4), P.bowGlowPose);
    if (full || fast) pushGhost(full ? 0.22 : 0.18, -P.dir * (full ? 10 : 7), P.bowGlowPose);
    const mult = lerp(w.atk.mult[0], w.atk.mult[1], c);
    fireArrow(mult, full ? 1 : 0, null, an);   // fireArrow 가 화살과 함께 빛살(3발 부채꼴이면 3줄기)까지 낸다
  }

  // Q skill: short heavy wind-up (0.08 s input freeze + subtle darken/zoom) then the dot slash / wave erupts
  function requestQ() {
    if (P.dead || G.overlay || P.qWindT > 0) return;
    const w = curWeapon(), slot = P.cur;
    if (P.qcd[slot] > 0 || (P.dashT > 0 && !P.dashSkill)) return;
    if (P.mp < qMpCost(w)) { addText(P.x, P.y - 46, 'MP 부족', '#7fb0d0', 9); return; }
    P.qWindT = 0.08; P.qWindSlot = slot;
    P.stopT = Math.max(P.stopT || 0, 0.08);
    P.charging = false; P.chargeT = 0;
    P.attackAnimT = 0.3; P.attackAnimMax = 0.3; P.attackHitK = 0.27; P.attackKind = 'q'; P.lastAtkStep = 0;
    P.swingHist = [];
    G.castDim = 0.16; G.zoom = 1.06;
    addTimer(0.08, () => { P.qWindT = 0; if (!P.dead && !G.overlay) castQ(); });
  }

  // v1.4.0 절약의 호흡 — Q 스킬 MP 소모 감소
  function qMpCost(w) { return Math.max(1, Math.round((w ? w.q.mp : 0) * (1 - clamp(skVal('qMpPct'), 0, 0.7)))); }
  function castQ() {
    const w = curWeapon();
    const slot = P.cur;
    if (P.qcd[slot] > 0 || P.dead || P.dashT > 0 && !P.dashSkill) return;
    if (P.mp < qMpCost(w)) { addText(P.x, P.y - 46, 'MP 부족', '#7fb0d0', 9); return; }
    G.zoom = 1.085; G.castDim = Math.max(G.castDim || 0, 0.12); shake(3.4, 0.14);
    P.mp -= qMpCost(w);
    let cd = w.q.cd;
    if (hasEngrave('qcd')) cd *= 0.85;
    if (P.awT > 0) cd *= 0.55;
    cd *= 1 - clamp(skVal('qCdPct'), 0, 0.5);   // v1.4.0 빠른 주문
    P.qcd[slot] = cd; P.qcdMax[slot] = cd;
    P.attackAnimT = 0.3; P.attackAnimMax = 0.3; P.attackHitK = 0.27; P.attackKind = 'q';
    P.lastAtkStep = 0;
    P.charging = false;
    // v1.4.2 — Q 스킬 등급 진화: qTier(1/2/3) · qAcc(무기 T3 테마색) · qK(이펙트·판정 배율 1 / 1.16 / 1.32)
    const qTier = weaponTier(w.id), qAcc = evoAccent(w.id), qK = evoS(qTier);
    // v1.4.3 — Q 발동 마법진도 무기 진화 팔레트(T2 은빛 · T3 무기 테마색)로 통일
    // v1.4.4 — Q 발동 마법진은 마법·영혼·공간참 계열(w12·w8·w3)에만. 물리·활·총·격투 무기는 시전 자리에 도트 충격파
    // v1.4.4 — 마법진은 마법·영혼·공간참 계열(w12·w8·w3)에만. 물리·활·총·격투 무기는 시전 자리에 도트 충격파
    if (weaponHasMagicCircle(w.id)) addSheetFx(qTier >= 2 ? evoSheet('fx_swap_circle', qTier, qAcc) : 'fx_swap_circle_teal', P.x, P.y - 24, { w: 86, life: 0.3, alpha: 0.85 });
    else phyShockFx(P.x, P.y - 12, 86 * qK, qTier, qAcc, { h: 46 * qK, life: 0.3, alpha: 0.85, dir: P.dir });
    sfx('q');
    const dir = P.dir;
    // v1.4.0 붉은 달의 심판 — Q 발동 시 화염/월식 탄환 3발을 부채꼴로 동시 사출
    if (sk('ember_t6a') > 0) {
      addTimer(0.10, () => {
        if (P.dead) return;
        const d2 = P.dir, sp0 = 640 * (1 + skVal('projSpeedPct'));
        for (const a of [-0.22, 0, 0.22]) {
          addProj({ x: P.x + d2 * 18, y: P.y - 22, vx: Math.cos(a) * sp0 * d2, vy: Math.sin(a) * sp0, dmgMult: 0.8, team: 'player', kind: 'fire',
            fxSheet: 'fx_enemy_orb_gold', pierce: Math.round(skVal('projPierce')), r: 7, color: '#ffb25a', life: 1.3, heavy: false, ranged: true, tag: 'q', burn: 1 });
        }
        addSheetFx('fx_hit_crimson', P.x + d2 * 14, P.y - 22, { w: 54, life: 0.22, alpha: 0.85 });   // v1.4.4 — 불꽃 스파크(마법진 제거)
        addText(P.x, P.y - 54, '붉은 달의 심판!', '#ffb25a', 10, true);
      });
    }
    const qRange = hasRelic(10) ? 1.2 : 1;
    const qm = qRange;

    if (w.id === 'w0') {
      // Q 「지면 파쇄 내려찍기」 — 살짝 도약 후 묵직하게 내려찍어 전방에 바위 기둥이 솟구친다 (광역 기절)
      // v1.4.2 진화: T1 1기둥 → T2 3연 은빛 충격 기둥 → T3 혈월 대지 균열 5기둥
      P.vy = -300; P.onGround = false; P.jumpsLeft = 2;
      addSheetFx('fx_djump', P.x, P.y - 6, { w: 54, life: 0.22, alpha: 0.7 });
      addTimer(0.20, () => { if (P.dead) return; P.vy = 640; P.onGround = false; });
      addTimer(0.36, () => {
        if (P.dead) return;
        const gy = P.onGround ? P.y : Math.min(P.y + 6, G.room.floorY);
        const bw = 132 * qRange * qK;
        addStrike({ x: dir > 0 ? P.x + 8 : P.x - 8 - bw, y: gy - 70, w: bw, h: 72, mult: 2.0, kb: 170, tag: 'q', heavy: true, stun: 1.0, life: 0.12 });
        addStrike({ x: P.x - 42, y: gy - 56, w: 84, h: 60, mult: 1.3, kb: 140, tag: 'q', heavy: true, stun: 1.0, life: 0.1 });
        fxOnBox(evoSheet('fx_rock_erupt', qTier, qAcc), { x: dir > 0 ? P.x + 10 : P.x - 10 - 104 * qRange * qK, y: gy - 108 * qK, w: 104 * qRange * qK, h: 104 * qK }, { dir, rot: 0, life: 0.46 });
        fxOnBox(evoOr('fx_enemy_slam_teal', 'fx_enemy_slam', qTier, qAcc), { x: P.x - 62 * qK, y: gy - 24, w: 124 * qK, h: 46 }, { dir: 1, rot: 0, life: 0.3 });
        addParticles(P.x, gy - 4, 16, ['#9fb4bb', '#c9d4d8', qTier >= 2 ? evoCol(qAcc) : '#4de3d2', '#5d6a72'], { spMax: 210, up: 60, g: 520, lifeMax: 0.6, size: 2 });
        const pillars = qTier >= 3 ? 5 : qTier === 2 ? 3 : 1;
        for (let kp = 1; kp < pillars; kp++) {
          const px = clamp(P.x + dir * (50 * kp) * qRange, 40, G.room.w - 40);
          const pb = { x: px - 27, y: gy - 86, w: 54, h: 88 };
          addStrike({ x: pb.x, y: pb.y, w: pb.w, h: pb.h, mult: 1.3, kb: 130, tag: 'q', heavy: true, stun: qTier >= 3 ? 1.0 : 0.6, life: 0.1, delay: 0.045 * kp });
          fxOnBox(evoSheet('fx_rock_erupt', qTier, qAcc), { x: px - 44, y: gy - 96, w: 88, h: 96 }, { dir, rot: 0, life: 0.42, delay: 0.045 * kp });
          addParticles(px, gy - 4, 8, ['#9fb4bb', '#c9d4d8', qTier >= 2 ? evoCol(qAcc) : '#bfe8f0'], { spMax: 170, up: 50, g: 520, lifeMax: 0.45, size: 2 });
        }
        if (qTier >= 3) fxOnBox(evoSheet('fx_enemy_slam', 3, qAcc), { x: dir > 0 ? P.x + 6 : P.x - 6 - 236 * qRange, y: gy - 26, w: 236 * qRange, h: 52 }, { dir: 1, rot: 0, life: 0.34, delay: 0.08 });
        shake(6.5, 0.3); sfx('boom');
      });
    } else if (w.id === 'w1') {
      // Q 「그림자 표식 암살」 — 전방 적들의 등 뒤를 스쳐 베며 표식을 새기고 0.45초 뒤 일제 혈폭발
      // v1.4.2 진화: T2 십자 표식 → T3 분신 3기 연쇄 혈폭
      P.dashT = 0.15; P.dashDir = dir; P.dashSkill = true; P.dashSpeed = 900; P.invuln = Math.max(P.invuln, 0.3);
      const bw = 150 * qRange;
      addSheetFx(qTier >= 2 ? evoSheet('fx_q_flurry', qTier, qAcc) : 'fx_q_flurry_violet', P.x + dir * 40, P.y - 30, { w: 74 * qK, dir, rot: 0, life: 0.26 });
      addStrike({ x: dir > 0 ? P.x + 4 : P.x - 4 - bw, y: P.y - 58, w: bw, h: 62, mult: 1.1, kb: 30, tag: 'q', bleed: 2, life: 0.1,
        onHit: (e) => { e.markT = 0.45; addSheetFx(qTier >= 2 ? evoSheet('fx_blood_mark', qTier, qAcc) : 'fx_blood_mark', e.x, e.y - e.h * 0.6, { w: 38 * qK, life: 0.4, alpha: 0.95 }); if (qTier >= 2) addSheetFx(evoSheet('fx_slash_x', qTier, qAcc), e.x, e.y - e.h * 0.6, { w: 42, life: 0.32, rot: 0 }); } });
      addTimer(0.45, () => {
        if (P.dead) return;
        let n = 0; const marked = [];
        for (const e of [...G.enemies]) if (!e.dead && e.markT > 0) {
          e.markT = 0; n++; marked.push(e);
          addSheetFx(evoSheet('fx_blood_mark', qTier, qAcc), e.x, e.y - e.h * 0.6, { w: 46 * qK, life: 0.26, rot: Math.PI });
          addSheetFx(evoOr('fx_hit_crimson', 'fx_hit', qTier, qAcc), e.x, e.y - e.h * 0.55, { w: 54 * qK, life: 0.24 });
          if (qTier >= 2) addSheetFx(evoSheet('fx_slash_x', qTier, qAcc), e.x, e.y - e.h * 0.6, { w: 50, life: 0.3, rot: Math.PI / 2 });
          addParticles(e.x, e.y - e.h * 0.5, 14, ['#e0464e', '#ff7a7a', '#7c1c22'], { spMax: 200, up: 30, lifeMax: 0.5 });
          hitEnemy(e, 1.9, { tag: 'q', heavy: true, bleed: 3, crit: true });
        }
        if (G.boss && !G.boss.dead && G.boss.markT > 0) {
          G.boss.markT = 0; n++; marked.push(G.boss);
          addSheetFx(evoSheet('fx_blood_mark', qTier, qAcc), G.boss.x, G.boss.y - G.boss.h * 0.6, { w: 56 * qK, life: 0.26, rot: Math.PI });
          addSheetFx(evoOr('fx_hit_crimson', 'fx_hit', qTier, qAcc), G.boss.x, G.boss.y - G.boss.h * 0.55, { w: 60 * qK, life: 0.24 });
          hitEnemy(G.boss, 1.9, { tag: 'q', heavy: true, bleed: 3, crit: true });
        }
        if (qTier >= 3 && n) {
          // 분신 3기 연쇄 혈폭 — 표식 대상 주위를 번갈아 3연타 폭발
          for (let c = 0; c < 3; c++) addTimer(0.09 + c * 0.1, () => {
            if (P.dead || !marked.length) return;
            const e = marked[c % marked.length]; if (!e || e.dead) return;
            const ex = clamp(e.x + (c % 2 ? 24 : -24), 30, G.room.w - 30), ey = e.y - e.h * 0.5;
            evoBurst(ex, ey, 56, 0.62, 'blood', 'q', { kb: 40, strike: { bleed: 2, life: 0.08 } });
            pushGhost(0.22, -dir * 4);
          });
        }
        if (n) { shake(5, 0.22); sfx('crit', w.id); }
      });
    } else if (w.id === 'w2') {
      // Q 「피의 소용돌이」 — 제자리에서 거대 낫을 회전시켜 주변 적을 끌어당기며 다단 베기 + 출혈 + HP 소량 흡수
      // v1.4.2 진화: T2 사슬 소용돌이 → T3 거대 혈월 토네이도(흡인·흡혈 강화) — v1.4.3: T3도 진홍(blood) 통일
      P.atkCd = Math.max(P.atkCd, 0.9);
      const wTicks = qTier >= 3 ? 9 : 7;
      const wHeal = (e) => (e.isBoss ? 1 : 1.5) * (qTier >= 3 ? 2 : qTier === 2 ? 1.3 : 1);
      const wPull = 132 * (qTier >= 3 ? 1.5 : qTier === 2 ? 1.15 : 1), wStep = 26 * (qTier >= 3 ? 1.5 : qTier === 2 ? 1.15 : 1);
      for (let i = 0; i < wTicks; i++) addTimer(0.02 + i * (qTier >= 3 ? 0.11 : 0.13), () => {
        if (P.dead) return;
        const rr = 86 * qRange * qK;
        addStrike({ x: P.x - rr, y: P.y - 80, w: rr * 2, h: 86, mult: 0.5, kb: 4, tag: 'q', bleed: 1, follow: true, followDx: 0, followDy: -24, life: 0.09,
          onHit: (e) => { P.hp = Math.min(P.maxHp, P.hp + wHeal(e)); } });
        // 소용돌이: 주변 적을 플레이어 바로 앞 30px 안까지 직접 빨아들인다 (히트스톱 중에도 끌려오도록 위치 보정 + 닫힌 철문은 넘지 않음)
        for (const e of G.enemies) if (!e.dead && !e.isBoss && Math.abs(e.x - P.x) < wPull && Math.abs(e.y - P.y) < 92) {
          const blocked = (G.room.gates || []).some(g => !g.open && (g.x - e.x) * (g.x - P.x) < 0);
          if (blocked) continue;
          const sgn = sign(e.x - P.x) || P.dir || 1;
          const tx = P.x + sgn * 30;
          e.x = clamp(e.x + clamp(tx - e.x, -wStep, wStep), 26, G.room.w - 26);
          if (e.fly) e.y += clamp((P.y - 26 - e.y) * 0.25, -14, 14);
        }
        addSheetFx(evoSheet('fx_whirl', qTier, qAcc), P.x, P.y - 30, { w: 106 * qK, rot: i * 0.9, dir: 1, life: 0.26 });
        if (qTier >= 3) addSheetFx(evoSheet('fx_whirl', 3, qAcc), P.x, P.y - 30, { w: 84 * qK, rot: -i * 1.2, dir: 1, life: 0.22, alpha: 0.7 });
        if (qTier >= 2 && i % 2 === 1) addSheetFx(evoSheet('fx_chain_hook', qTier, qAcc), P.x + Math.cos(i * 1.6) * 46 * qK, P.y - 30 + Math.sin(i * 1.6) * 20, { w: 52, rot: i * 1.6, life: 0.2, alpha: 0.85 });
        if (i % 2 === 0) addSheetFx(evoSheet('fx_slash_scythe', qTier, qAcc), P.x, P.y - 34, { w: 88 * qK, rot: i * 1.6, flipY: i % 4 === 0, dir: 1, life: 0.2, alpha: 0.85 });
        if (i % 3 === 0) sfx('slash', w.id);
        if (i === 0) shake(2.5, 0.12);
      });
      addTimer(qTier >= 3 ? 1.2 : 1.0, () => { if (P.dead) return; phyShockFx(P.x, P.y - 18, 122 * qK, qTier, qAcc, { h: 78 * qK, life: 0.3, alpha: 0.9, base: 'fx_enemy_slam' }); if (qTier >= 2) phyShockFx(P.x, P.y - 18, 70 * qK, qTier, qAcc, { h: 46 * qK, life: 0.28, alpha: 0.8, base: 'fx_enemy_slam' }); addParticles(P.x, P.y - 26, 16, ['#ff7a7a', '#ff3a3a', '#ffffff'], { spMax: 190, up: 20, lifeMax: 0.4 }); sfx('boom'); shake(3.5, 0.16); });
    } else if (w.id === 'w3') {
      // Q 「일섬 · 발도 공간참」 — 0.18초 납도 자세 후 화면을 가로지르는 초고속 일섬 → 0.7초 뒤 참격선 지연 폭발
      // v1.4.2 진화: T1 1선 → T2 십자 균열 → T3 3중 혈월 공간참 지연 폭발
      P.invuln = Math.max(P.invuln, 0.24);
      P.attackAnimT = 0.34; P.attackAnimMax = 0.34; P.attackHitK = 0.52; P.attackKind = 'q';
      const lw = 230 * qRange * qK;
      const line = { x: dir > 0 ? P.x - 10 : P.x + 10 - lw, y: P.y - 52, w: lw, h: 44 };
      addSheetFx(evoOr('fx_swap_circle_ice', 'fx_swap_circle', qTier, qAcc), P.x, P.y - 24, { w: 64 * qK, life: 0.24, alpha: 0.75 });
      addTimer(0.18, () => {
        if (P.dead) return;
        // 참격선은 이 순간의 자리(도약 전)에 새겨진다 — 0.7초 뒤 이 선 자체가 지연 폭발한다
        const lx = P.x, ly = P.y;
        P.dashT = 0.12; P.dashDir = dir; P.dashSkill = true; P.dashSpeed = 1000; P.invuln = Math.max(P.invuln, 0.24);
        addStrike({ x: dir > 0 ? lx - 10 : lx + 10 - lw, y: ly - 52, w: lw, h: 44, mult: 1.5, kb: 70, tag: 'q', heavy: true, life: 0.1 });
        fxOnBox(evoOr('fx_slash_red_ice', 'fx_slash_red', qTier, qAcc), { x: dir > 0 ? lx - 10 : lx + 10 - lw, y: ly - 52, w: lw, h: 44 }, { dir, rot: 0, life: 0.26 });
        if (qTier >= 2) {
          // 십자 균열 — 일섬선과 수직으로 가르는 두 번째 참격
          const cx0 = lx + dir * 104;
          const cb = { x: cx0 - 20, y: ly - 148, w: 40, h: 146 };
          addStrike({ x: cb.x, y: cb.y, w: cb.w, h: cb.h, mult: 0.95, kb: 50, tag: 'q', heavy: true, life: 0.09, delay: 0.05 });
          fxOnBox(evoSheet('fx_slash_red', qTier, qAcc), cb, { dir: 1, rot: Math.PI / 2, life: 0.24, delay: 0.05 });
          addSheetFx(evoSheet('fx_swap_circle', qTier, qAcc), cx0, ly - 30, { w: 60 * qK, life: 0.26, alpha: 0.8, delay: 0.05 });
        }
        addParticles(lx + dir * 80, ly - 30, 14, qTier >= 2 ? evoPart(qAcc).slice() : ['#b6f0ff', '#dff8ff', '#ffffff'], { spMax: 200, vx: dir * 60, lifeMax: 0.4 });
        sfx('slash', w.id); shake(3, 0.12);
        addTimer(0.7, () => {
          if (P.dead) return;
          const bw = 250 * qRange * qK;
          const bx = { x: dir > 0 ? lx - 20 : lx + 20 - bw, y: ly - 64, w: bw, h: 66 };
          addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 1.9, kb: 140, tag: 'q', heavy: true, crit: true, life: 0.12 });
          fxOnBox(evoOr('fx_q_slash_ice', 'fx_q_slash', qTier, qAcc), bx, { dir, rot: mTilt(dir, 0.04), life: 0.38 });
          addSheetFx(evoOr('fx_q_wave_ice', 'fx_q_wave', qTier, qAcc), bx.x + bx.w / 2, bx.y + bx.h / 2, { w: bx.w, dir, rot: 0, life: 0.26, alpha: 0.85 });
          if (qTier >= 3) {
            // 3중 혈월 공간참 — 공간이 세 갈래로 찢기며 차례로 지연 폭발
            for (let c = 1; c <= 2; c++) addTimer(0.09 * c, () => {
              if (P.dead) return;
              const cx0 = clamp(lx + dir * (80 * c * qRange), 60, G.room.w - 60);
              const sb = { x: cx0 - 44, y: ly - 110, w: 88, h: 116 };
              addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 1.35, kb: 110, tag: 'q', heavy: true, crit: true, life: 0.1 });
              fxOnBox(evoSheet('fx_q_slash', 3, qAcc), sb, { dir, rot: mTilt(dir, c % 2 ? 0.12 : -0.1), life: 0.32 });
              addSheetFx(evoSheet('fx_swap_circle', 3, qAcc), cx0, ly - 52, { w: 96, life: 0.28, alpha: 0.85 });
              addSheetFx(evoSheet('fx_enemy_hit', 3, qAcc), cx0, ly - 52, { w: 78, life: 0.24 });
              shake(4, 0.16); sfx('boom');
            });
          }
          addParticles(bx.x + bx.w / 2, bx.y + bx.h / 2, 18, qTier >= 2 ? evoPart(qAcc).slice() : ['#b6f0ff', '#dff8ff', '#8ff5ea', '#ffffff'], { spMax: 230, lifeMax: 0.5 });
          shake(5.5, 0.24); sfx('boom');
        });
      });
    } else if (w.id === 'w4') {
      // v1.4.7 A안 「월식의 화살비」 — 상공에 청록·은빛 월식 포탈(초승달·월식 링)이 열리고 빛의 화살비가 밀도 높게 쏟아진 뒤,
      //   마지막에 강력한 관통 대화살 1발이 중심에 내리꽂혀 청록 월식 충격파 폭발 + 둔화
      //   T1 20발 → T2 은빛 26발 → T3 월식 32발(착탄 폭발) + 대화살 (전부 청록·은빛 톤)
      const cx0 = clamp(P.x + dir * 96 * qRange, 70, G.room.w - 70);
      const span = 168 * qRange * qK;
      const portalY = 68;   // 월식 포탈 고도 — 화면 상단(뷰 360 logical) 안에 링·초승달이 다 들어오게
      const ringFx = w4Tone('fx_boss_warn', qTier);                                      // 월식 링(도트 룬 링): T1/T3 월식 청록 · T2 은빛
      const moonFx = w4Tone('fx_q_slash', qTier);                                        // 초승달: T1/T3 월식 청록 · T2 은빛
      const pulseFx = evoOr('fx_enemy_hit_teal', 'fx_enemy_hit', qTier, qAcc);           // 포탈 개방 파문
      const rainCol = qTier >= 3 ? evoCol(qAcc) : qTier === 2 ? '#dff0ff' : '#8ff5ea';
      // 1) 하늘로 쏘아 올리는 신호 화살 + 월식 포탈 개방 (초승달 + 월식 룬 링 + 개방 파문 — 전부 도트 시트)
      addSheetFx(evoSheet('fx_arrow', qTier, qAcc), P.x + dir * 12, P.y - 40, { w: 66 * qK, dir: 1, rot: -Math.PI / 2 * dir, life: 0.24 });
      addSheetFx(moonFx, cx0, portalY - 2, { w: 104 * qK, h: 104 * qK, rot: dir > 0 ? Math.PI / 2 : -Math.PI / 2, life: 0.78, alpha: 0.95 });
      addSheetFx(ringFx, cx0, portalY, { w: 132 * qK, h: 132 * qK, life: 1.2, alpha: 0.72, add: true });
      addSheetFx(pulseFx, cx0, portalY, { w: 84 * qK, h: 84 * qK, life: 0.32, alpha: 0.85 });
      addSheetFx(ringFx, cx0, portalY, { w: 116 * qK, h: 116 * qK, life: 1.15, alpha: 0.95 });
      // 2) 밀도 높은 빛의 화살비
      const cnt = qTier >= 3 ? 32 : qTier === 2 ? 26 : 20;
      const RAIN_T0 = 0.14, RAIN_DUR = 0.44;   // v1.4.7 — 화살비 0.14~0.58초에 쏟아진 뒤 0.62초에 대화살 (전체 연출 ~1.0초 안에 착탄)
      for (let i = 0; i < cnt; i++) {
        const u = ((i * 0.6180339887) % 1 + 1) % 1;   // 저불일치 순서 — 화살비가 첫 순간부터 넓은 구역 전체를 고르게 덮는다
        const rx = cx0 + (u - 0.5) * span + rand(-8, 8);
        addRain({ x: clamp(rx, 34, G.room.w - 34), delay: RAIN_T0 + i * (RAIN_DUR / cnt) + rand(0, 0.03), mult: 0.72 * (qTier >= 3 ? 1.15 : 1), team: 'player', kind: 'arrow', speed: 590,
          color: rainCol, pierce: qTier >= 2 ? 2 : 1, boom: qTier >= 3, slow: 1.6, tag: 'q', evoT: qTier, bright: true, speed: 700 });
      }
      phyShockFx(cx0, G.room.floorY - 20, 240 * qRange * qK, qTier, qAcc, { h: 96, life: 0.6, alpha: 0.9, base: 'fx_enemy_slam_teal' });   // 화살비 착탄 지점 도트 지면 충격파
      // 3) 마지막 — 강력한 관통 대화살 1발 (중심에 내리꽂힘 → 월식 충격파 폭발 + 둔화)
      addTimer(RAIN_T0 + RAIN_DUR + 0.04, () => {
        if (P.dead) return;
        const tNow = weaponTier('w4'), aNow = evoAccent('w4'), kS = evoS(tNow);
        const gcol = tNow >= 2 ? evoCol(aNow) : '#bff8ff';
        addProj({ x: cx0, y: -10, vx: 0, vy: 1100, dmgMult: 2.9 * (tNow >= 2 ? 1.1 : 1), team: 'player', kind: 'arrow', pierce: 99, r: 13, crit: true, color: gcol, life: 1.6,
          heavy: true, ranged: true, tag: 'q', evoT: tNow, giant: true, giantSheet: w4Tone('fx_thrust', tNow), giantW: 132 * kS, slow: 2.2, bright: true });
        addSheetFx(w4Tone('fx_q_wave', tNow), cx0, 22, { w: 120 * kS, dir: 1, rot: Math.PI / 2, life: 0.26, alpha: 0.9 });
        addText(cx0, portalY + 46, '월식의 대화살', '#8ff5ea', 10, true);
        sfx('slash', 'w4');
      });
    } else if (w.id === 'w5') {
      // Q 「결투의 반격 태세」 — 0.55초 반격 태세: 피격/투사체 패리 또는 적 근접 시 즉시 연환 찌르기, 만료 시에도 발동
      P.riposteT = 0.55; P.atkCd = Math.max(P.atkCd, 0.3);
      P.attackAnimT = 0.55; P.attackAnimMax = 0.55; P.attackHitK = 0.12; P.attackKind = 'q';
      phyShockFx(P.x, P.y - 12, 84 * qK, qTier, qAcc, { h: 46 * qK, life: 0.4, alpha: 0.8, dir: P.dir });   // v1.4.4 — 반격 태세 발밑 도트 충격파
      addSheetFx(qTier >= 2 ? evoSheet('fx_q_wave', qTier, qAcc) : 'fx_q_wave_rose', P.x + dir * 40, P.y - 22, { w: 70 * qK, dir, rot: mTilt(dir, 0.04), life: 0.5, alpha: 0.55 });
      addTimer(0.55, () => { if (!P.dead && P.riposteT > 0) { P.riposteT = 0; riposteTrigger(true); } });
    } else if (w.id === 'w6') {
      // Q 「단두대 참수 강타」 — 거대 수직 내려찍기 + 강철빛 충격파
      // v1.4.2 진화: T2 이중 은빛 충격파 → T3 거대 혈월 수직 참수 + 대지 균열
      // v1.4.20 — T1 색감 통일: 혼자 빨갔던 T1(구 붉은 초승달 · 기본 붉은 슬램)을
      //   평타(fx_slash_scythe_ice)·스왑(같은 ice/teal)과 어울리는 얼음-청록(fx_q_slash_teal 197→179° · fx_enemy_slam_teal)으로 바꿔
      //   T1 얼음-청록 → T2 은빛 이중 → T3 혈월 진홍의 자연스러운 진화 단계로 연결한다.
      P.attackAnimT = 0.5; P.attackAnimMax = 0.5; P.attackHitK = 0.55; P.attackKind = 'q';
      P.vx = 0;
      addTimer(0.22, () => {
        if (P.dead) return;
        const gy = P.y;
        const bw = 120 * qRange * qK;
        const bx = { x: dir > 0 ? P.x + 6 : P.x - 6 - bw, y: gy - 116 * qK, w: bw, h: 112 * qK };
        addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 2.7, kb: 230, tag: 'q', heavy: true, life: 0.14 });
        fxOnBox(evoOr('fx_q_slash_teal', 'fx_q_slash', qTier, qAcc), bx, { dir, rot: mTilt(dir, 0.02), life: 0.42 });
        const sb = { x: bx.x + bx.w / 2 - 74 * qK, y: gy - 46, w: 148 * qK, h: 50 };
        fxOnBox(evoOr('fx_enemy_slam_teal', 'fx_enemy_slam', qTier, qAcc), sb, { dir: 1, rot: 0, life: 0.36 });
        if (qTier >= 2) {
          // 이중 충격파 — 반 박자 늦게 은빛/혈월 충격파가 한 번 더 퍼진다
          addStrike({ x: sb.x, y: gy - 56, w: sb.w, h: 56, mult: 1.25, kb: 170, tag: 'q', heavy: true, life: 0.12, delay: 0.09 });
          fxOnBox(evoSheet('fx_enemy_slam', qTier, qAcc), sb, { dir: 1, rot: 0, life: 0.36, delay: 0.09 });
        }
        if (qTier >= 3) {
          // 대지 균열 — 좌우로 갈라지는 혈월 균열
          for (const s of [-1, 1]) {
            const gx2 = bx.x + bx.w / 2 + s * 74;
            addSheetFx(evoSheet('fx_enemy_slam', 3, qAcc), gx2, gy - 6, { w: 118, h: 52, dir: 1, rot: 0, life: 0.34, delay: 0.05, anchored: true });
          }
          addStrike({ x: bx.x + bx.w / 2 - 105, y: gy - 34, w: 210, h: 38, mult: 1.1, kb: 120, tag: 'q', heavy: true, life: 0.1, delay: 0.05 });
        }
        // v1.4.20 — 파티클도 티어 색감 통일: T1 얼음-강철·청록 / T2 은빛 / T3 혈월 진홍
        const qPart = qTier >= 3 ? ['#ff6a72', '#ffb4a0', '#ffffff', '#5d6a72'] : qTier === 2 ? ['#eaf4ff', '#ffffff', '#b8d4f0', '#6f88a4'] : ['#cfe8ff', '#9ff0ea', '#ffffff', '#5d7f8c'];
        addParticles(bx.x + bx.w / 2, gy - 10, 18, qPart, { spMax: 230, up: 50, g: 520, lifeMax: 0.55, size: 2 });
        shake(7, 0.32); sfx('boom'); P.lungeT = 0.06; P.lungeV = dir * 120;
      });
    } else if (w.id === 'w7') {
      // Q 「사슬 투창 연쇄」 — 창을 던져 관통 후 사슬로 회수하며 맞은 적을 끌어당김
      // v1.4.2 진화: T2 가시 충격파 끌어오기 → T3 심연 다중 사슬 폭발
      const chained = [];
      P.vx = -dir * 60;
      addProj({ x: P.x + dir * 22, y: P.y - 22, vx: dir * 860, vy: 0, dmgMult: 1.5, team: 'player', kind: 'spear_throw', pierce: 4 + (qTier >= 3 ? 2 : qTier === 2 ? 1 : 0), r: 10, color: '#8ff5ea',
        fxSheet: evoSheet('fx_spear_throw', qTier, qAcc),
        life: 0.36, heavy: true, crit: false, ranged: false, tag: 'q',
        onHit: (e) => {
          chained.push(e); addSheetFx(evoSheet('fx_hit', qTier, qAcc), e.x, e.y - e.h * 0.5, { w: 40 * qK, life: 0.2 });
          if (qTier >= 2) fxOnBox(evoSheet('fx_q_wave', qTier, qAcc), { x: e.x - 26, y: e.y - e.h * 0.5 - 12, w: 52, h: 24 }, { dir, rot: 0, life: 0.2, alpha: 0.85 });
        } });
      addTimer(0.42, () => {
        if (P.dead) return;
        let n = 0;
        for (const e of chained) {
          if (!e || e.dead) continue;
          n++;
          if (!e.isBoss) {
            e.vx = (P.x + dir * 46 - e.x) * 5.5; if (e.fly) e.vy = (P.y - 24 - e.y) * 3;
            e.stun = Math.max(e.stun, 0.55);
          }
          hitEnemy(e, 0.8, { tag: 'q', heavy: true, kb: 20 });
          addSheetFx(evoSheet('fx_q_wave', qTier, qAcc), e.x, e.y - e.h * 0.5, { w: 70 * qK, dir: 1, rot: dir > 0 ? Math.PI : 0, life: 0.22, alpha: 0.85 });
          if (qTier >= 3) {
            // 심연 다중 사슬 폭발 — 끌려온 자리에서 두 번 더 연쇄 폭발
            for (let c = 0; c < 2; c++) addTimer(0.07 + c * 0.09, () => {
              if (P.dead || !e || e.dead) return;
              evoBurst(e.x, e.y - e.h * 0.5, 58, 0.55, qAcc, 'q', { kb: 30, strike: { heavy: true } });
              addSheetFx(evoSheet('fx_chain_hook', 3, qAcc), e.x, e.y - e.h * 0.5, { w: 60, rot: c * 1.4, life: 0.2, alpha: 0.9 });
            });
          }
        }
        if (n) { shake(3.5, 0.16); sfx('clang'); }
      });
    } else if (w.id === 'w8') {
      // Q 「영혼 불꽃 소용돌이」 — 채찍 휘두르기 후 전방에 청록 영혼 불꽃 회오리를 일으켜 적을 빨아들이며 다단 화상
      //   회오리가 끝난 바닥에 3초간 청록 도깨비불 장판(지속 화상 스택 + 이동속도 둔화)을 남긴다
      // v1.4.19 진화: T2 회오리 확대·흡인 강화 + 도깨비불 +1 · T3 월식 청록 폭발 + 도깨비불 +2
      const gy8 = G.room.floorY;
      // ① 도입부 — v1.4.20 채찍 펼쳐짐 2연 (수평 S파동 → 대각 상승 파동, 같은 펼쳐짐 궤적)
      for (let i = 0; i < 2; i++) addTimer(0.085 + i * 0.15, () => {
        if (P.dead) return;
        const d0 = P.dir, tk = qRange * qK;
        const hw = heroHandWorld('atk1_1');
        const V = WHIP_VAR[3 + i];
        const ox = hw.x + d0 * Math.cos(V.handleAng) * WHIP_HANDLE_LEN;
        const oy = hw.y + Math.sin(V.handleAng) * WHIP_HANDLE_LEN;
        const inf = spawnWhipFx({ variant: 3 + i, dir: d0, ox, oy, scale: tk, life: WHIP_LIFE }, qTier, 1, qAcc, false);
        addStrike({ x: inf.x, y: inf.y, w: inf.w, h: inf.h, mult: 0.85, kb: 40, tag: 'q', burn: 1, life: 0.1 });
        sfx('slash', w.id);
      });
      // ② 영혼 불꽃 소용돌이 — 전방 바닥에 회오리 생성 (T2/T3 확대·흡인 강화)
      addTimer(0.28, () => {
        if (P.dead) return;
        const d0 = P.dir;
        const vr = 74 * qRange * qK;                          // 회오리 핵 반경
        const vx = clamp(P.x + d0 * (96 * qRange + vr * 0.2), 60, G.room.w - 60);
        const pullR = vr * 2.15;                              // 흡인 반경
        const pullK = qTier >= 3 ? 1.35 : qTier === 2 ? 1.18 : 1.0;
        const dur = 1.5 + (qTier >= 2 ? 0.25 : 0) + (qTier >= 3 ? 0.25 : 0);
        addFx({ type: 'soulVortex', x: vx, y: gy8, r: vr, life: dur, seed: Math.random() * 50, tier: qTier });
        for (let i = 0; i < Math.ceil(dur / 0.34); i++) addSheetFx(qTier >= 2 ? evoSheet('fx_whirl', qTier, qAcc) : 'fx_whirl_teal', vx, gy8 - vr * 0.5, { w: vr * 2.9, rot: i * 1.1 + 0.4, dir: 1, life: 0.42, delay: i * 0.34, alpha: 0.9 });
        // 다단 피해 + 흡인 (0.22초 간격)
        const ticks = Math.floor(dur / 0.22);
        for (let i = 0; i < ticks; i++) addTimer(i * 0.22, () => {
          if (P.dead) return;
          for (const e of G.enemies) {
            if (e.dead) continue;
            const dx0 = vx - e.x, adx = Math.abs(dx0);
            if (adx > pullR || Math.abs(e.y - gy8) > 100) continue;
            if (!e.isBoss && adx > vr * 0.18) {
              // 거리 비례 흡인 속도 — 멀수록 빠르게, 코어에 가까워질수록 부드럽게 감속(넘치지 않는다)
              const imp = Math.min(430, adx * 2.7) * pullK * (e.elite ? 0.6 : 1);
              e.vx += (sign(dx0) * imp - e.vx) * 0.7;
              if (e.fly) e.y += clamp((gy8 - 30 - e.y) * 0.06, -3, 3);
            }
            if (adx <= vr + e.w * 0.3) {
              hitEnemyRaw(e, 0.36 * (qTier >= 3 ? 1.12 : 1), { tag: 'q' });
              if (!e.dead) applyBurn(e, 1);
            }
          }
          if (G.boss && !G.boss.dead && Math.abs(G.boss.x - vx) <= vr + 26) { hitEnemyRaw(G.boss, 0.34, { tag: 'q' }); applyBurn(G.boss, 1); }
          addParticles(vx + rand(-vr * 0.55, vr * 0.55), gy8 - rand(8, vr * 0.9), 4, ['#4de3d2', '#8ff5ea', '#dffcff', '#ffffff'], { spMax: 36, up: 26, g: -70, lifeMax: 0.45, size: 2 });
          sfx('slash', w.id);
        });
        shake(4.5, 0.2); sfx('q');
        // ③ 회오리가 끝나면 — 바닥에 3초 청록 도깨비불 장판 (+T3 월식 청록 폭발)
        addTimer(dur, () => {
          if (P.dead) return;
          const fw = vr * 2.15;
          const wisps = 3 + (qTier >= 2 ? 1 : 0) + (qTier >= 3 ? 2 : 0);
          spawnSoulField(vx, gy8, fw, 3.0, qTier, qAcc, wisps);
          if (qTier >= 3) {
            evoBurst(vx, gy8 - 44, 132, 1.15, qAcc, 'q', { kb: 170, magic: true, sheet: 'fx_enemy_slam', strike: { heavy: true, burn: 2, stun: 0.35 } });
            addSheetFx(evoSheet('fx_whirl', 3, qAcc), vx, gy8 - 44, { w: 200, rot: 1.3, life: 0.42, alpha: 0.9 });
            addSheetFx(evoSheet('fx_swap_circle', 3, qAcc), vx, gy8 - 22, { w: 130, life: 0.36, alpha: 0.85 });
            addParticles(vx, gy8 - 30, 24, ['#4de3d2', '#8ff5ea', '#dffcff', '#ffffff'], { spMax: 250, up: 80, g: 240, lifeMax: 0.6, size: 2 });
            shake(6.5, 0.28); sfx('boom');
          }
        });
      });
    } else if (w.id === 'w9') {
      // Q 「용암 분화구 강타」 — 거대 망치로 지면을 내려찍어 단일 초대형 화산 분화구 폭발(강한 넉백·기절·묵직한 흔들림)
      //   + 불타는 용암 바위 3발(T3 5발)이 높은 포물선으로 날아가 착탄 폭발 → 지글거리는 용암 웅덩이(2.6~3초 지속 화상 장판)
      // v1.4.19 진화: T2 웅덩이 확대·강화 · T3 용암 바위 5발 + 월식 화염 분화구
      P.attackAnimT = 0.55; P.attackAnimMax = 0.55; P.attackHitK = 0.5; P.attackKind = 'q';
      addTimer(0.22, () => {
        if (P.dead) return;
        const gy = G.room.floorY;
        const d0 = P.dir;
        const cr = 78 * qRange * qK;                          // 초대형 분화구 반경
        const ccx = clamp(P.x + d0 * (72 * qRange + cr * 0.2), 70, G.room.w - 70);
        // ① 화산 분화구 폭발 — 단일 초대형 (강한 넉백 + 기절 + 묵직한 화면 흔들림)
        // v1.4.19 — addStrike 의 kb 필드는 엔진(updateStrikes)이 쓰지 않으므로, 강한 넉백은 onHit 로 직접 준다 (벽 충돌→튕김 연계)
        addStrike({ x: ccx - cr, y: gy - 104 * qK, w: cr * 2, h: 104 * qK, mult: 2.5, kb: 270, tag: 'q', heavy: true, burn: 2, stun: 1.0, life: 0.14,
          onHit: (e) => { if (e && !e.isBoss && !e.dead) e.vx += (sign(e.x - P.x) || d0) * 430 * qK * (e.elite ? 0.5 : 1); } });
        addFx({ type: 'lavaCrater', x: ccx, y: gy, r: cr, life: 1.15, seed: Math.random() * 50, tier: qTier });
        fxOnBox(evoOr('fx_enemy_slam_gold', 'fx_enemy_slam', qTier, qAcc), { x: ccx - cr * 1.06, y: gy - 66 * qK, w: cr * 2.12, h: 78 * qK }, { dir: 1, rot: 0, life: 0.42 });
        addSheetFx(qTier >= 2 ? evoSheet('fx_rock_erupt', qTier, qAcc) : 'fx_rock_erupt_flame', ccx, gy - 56 * qK, { w: cr * 1.7, h: cr * 1.95, dir: 1, rot: 0, life: 0.46, delay: 0.02 });
        fxOnBox(evoOr('fx_boss_aoe_gold', 'fx_boss_aoe', qTier, qAcc), { x: ccx - 30 * qK, y: gy - 142 * qK, w: 60 * qK, h: 142 * qK }, { dir: 1, rot: 0, life: 0.42, delay: 0.04 });
        addParticles(ccx, gy - 8, 30, ['#ffb46a', '#ff7a3a', '#ffe27a', '#ffd0a0', '#ff4a1c'], { spMax: 280, up: 90, g: 520, lifeMax: 0.65, size: 2 });
        shake(11, 0.5); flash('#ffb46a', 0.07); sfx('boom');
        // ② 불타는 용암 바위 — 높은 포물선으로 흩뿌려져 착탄 폭발 + 용암 웅덩이
        const n = qTier >= 3 ? 5 : 3;
        const poolLife = 2.6 + (qTier >= 2 ? 0.1 : 0) + (qTier >= 3 ? 0.3 : 0);   // 2.6 / 2.7 / 3.0초
        const poolW = 52 * qK + (qTier >= 3 ? 6 : 0);                             // T1 52 · T2 60 · T3 75
        const step = qTier >= 3 ? 70 : 80;
        for (let i = 0; i < n; i++) {
          const tx0 = clamp(ccx + d0 * (96 + i * step) * qRange + (hash01(i * 7 + 1) - 0.5) * 18, 36, G.room.w - 36);
          const T = 0.58 + i * 0.065;
          const arcH = 118 + i * 12 + hash01(i * 13 + 5) * 26;                      // 높은 포물선 정점
          const size = 15 + i * 1.5 + (qTier >= 3 ? 3 : 0);
          spawnLavaBoulder(ccx + (i - (n - 1) / 2) * 6, gy - 46 * qK, tx0, gy, T, arcH, size, 0.03 + i * 0.055, qTier, qAcc, qK, poolW, poolLife);
        }
      });
    } else if (w.id === 'w10') {
      // Q 「은탄 일제 사격」 — 관통 고속 탄 3연사 + 반동
      // v1.4.2 진화: T2 중량 슬러그 + 포연 → T3 혈월 룬 레일샷 관통 + 산탄 폭발
      if (qTier >= 3) {
        addTimer(0.04, () => {
          if (P.dead) return;
          musketShot(P.dir, 2.4, 0, { speed: 1500, pierce: 8, heavy: true, tag: 'q', tier: 3,
            onHit: (e) => { if (e && !e.dead) evoBurst(e.x, e.y - e.h * 0.5, 62, 0.6, qAcc, 'q', { kb: 80, strike: { burn: 1 } }); } });
          P.vx = -P.dir * 240;
          addSheetFx(evoSheet('fx_q_wave', 3, qAcc), P.x + P.dir * 74, P.y - 22, { w: 154, dir: P.dir, rot: 0, life: 0.28, alpha: 0.9 });
          phyShockFx(P.x + P.dir * 34, P.y - 14, 60, 3, qAcc, { h: 32, life: 0.24, alpha: 0.85, dir: P.dir });   // v1.4.4 — 총구 도트 충격파(마법진 제거)
        });
        // 산탄 폭발 — 레일샷 뒤를 잇는 3갈래 산탄
        for (const a of [-0.15, 0, 0.15]) addTimer(0.17, () => {
          if (P.dead) return;
          musketShot(P.dir, 0.7, a, { speed: 980, pierce: 1, tag: 'q', tier: 3 });
        });
      } else {
        for (let i = 0; i < 3; i++) addTimer(0.04 + i * 0.085, () => {
          if (P.dead) return;
          musketShot(P.dir, 1.15, 0, { speed: 1150, pierce: 2 + (qTier >= 2 ? 1 : 0), heavy: true, tag: 'q', tier: qTier });
          P.vx = -P.dir * 170;
          addSheetFx(evoOr('fx_q_wave_violet', 'fx_q_wave', qTier, qAcc), P.x + P.dir * 40, P.y - 22, { w: 80 * qK, dir: P.dir, rot: 0, life: 0.2, alpha: 0.8 });
        });
      }
      shake(2.5, 0.12);
    } else if (w.id === 'w11') {
      // Q 「혈귀 연환 쇄도」 — 전방 돌진 연타 + 어퍼컷 폭발
      // v1.4.2 진화: T2 가시 진홍 충격파 → T3 핏빛 가시 결정 융기 피니시
      P.dashT = 0.2; P.dashDir = dir; P.dashSkill = true; P.dashSpeed = 760; P.invuln = Math.max(P.invuln, 0.28);
      for (let i = 0; i < 4; i++) addTimer(0.03 + i * 0.05, () => {
        if (P.dead) return;
        const d0 = P.dir;
        const bx = { x: d0 > 0 ? P.x + 2 : P.x - 2 - 56, y: P.y - 44 + (i % 2 ? 6 : -6), w: 56, h: 36 };
        addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 0.5, kb: 30, tag: 'q', bleed: 1, life: 0.07 });
        addSheetFx(evoOr('fx_hit_crimson', 'fx_hit', qTier, qAcc), P.x + d0 * 26, P.y - 26 + (i % 2 ? 5 : -4), { w: (i % 2 ? 42 : 34) * qK, dir: d0, rot: 0, life: 0.16 });
        if (i % 2 === 0) sfx('slash', w.id);
      });
      addTimer(0.26, () => {
        if (P.dead) return;
        const d0 = P.dir;
        const bw = 88 * qK, bx = { x: d0 > 0 ? P.x - 6 : P.x + 6 - bw, y: P.y - 70, w: bw, h: 68 * (qTier >= 3 ? 1.1 : 1) };
        addStrike({ x: bx.x, y: bx.y, w: bx.w, h: bx.h, mult: 2.0, kb: 200, tag: 'q', heavy: true, bleed: 2, life: 0.1 });
        fxOnBox(qTier >= 2 ? evoSheet('fx_q_flurry', qTier, qAcc) : 'fx_q_flurry_crimson', bx, { dir: d0, rot: mTilt(d0, -0.3), life: 0.3 });
        addSheetFx(evoSheet('fx_enemy_hit', qTier, qAcc), bx.x + bx.w / 2, bx.y + bx.h / 2, { w: 78 * qK, life: 0.28 });
        if (qTier >= 2) {
          // 가시 진홍 충격파
          const sb = { x: bx.x + bx.w / 2 - 52 * qK, y: P.y - 28, w: 104 * qK, h: 44 };
          addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 0.9, kb: 140, tag: 'q', heavy: true, bleed: 1, life: 0.1, delay: 0.05 });
          fxOnBox(evoSheet('fx_enemy_slam', qTier, qAcc), sb, { dir: 1, rot: 0, life: 0.3, delay: 0.05 });
        }
        if (qTier >= 3) {
          // 핏빛 가시 결정 융기 피니시
          const kb2 = { x: d0 > 0 ? P.x + 2 : P.x - 2 - 104, y: P.y - 108, w: 104, h: 108 };
          addStrike({ x: kb2.x, y: kb2.y, w: kb2.w, h: kb2.h, mult: 1.5, kb: 160, tag: 'q', heavy: true, bleed: 2, stun: 0.5, life: 0.1, delay: 0.08 });
          fxOnBox(evoSheet('fx_rock_erupt', 3, qAcc), kb2, { dir: d0, rot: 0, life: 0.4, delay: 0.08 });
          phyShockFx(kb2.x + kb2.w / 2, P.y - 14, 104, 3, qAcc, { h: 56, life: 0.34, alpha: 0.85, delay: 0.08 });   // v1.4.4 — 가시 결정 융기 지면 도트 충격파(마법진 제거)
          addParticles(kb2.x + kb2.w / 2, P.y - 40, 16, ['#ff5a66', '#ffb0a8', '#ffffff'], { spMax: 220, up: 60, g: 300, lifeMax: 0.5 });
        }
        addParticles(P.x + d0 * 20, P.y - 34, 16, ['#e0464e', '#ff7a7a', '#ffffff'], { spMax: 220, up: 40, lifeMax: 0.5 });
        shake(5, 0.22); sfx('crit', w.id);
      });
    } else if (w.id === 'w12') {
      // Q 「금서 해방 · 심연의 원령」 — 적 추적 원령 구슬 소환
      // v1.4.2 진화: T1 6발 → T2 9발 룬 해골 → T3 12발 혈월 원령 + 심연 폭발
      addSheetFx(qTier >= 2 ? evoSheet('fx_boss_warn', qTier, qAcc) : 'fx_boss_warn_violet', P.x, P.y - 30, { w: 88 * qK, h: 88 * qK, life: 0.5, alpha: 0.8 });
      addSheetFx(qTier >= 2 ? evoSheet('fx_swap_circle', qTier, qAcc) : 'fx_swap_circle_violet', P.x, P.y - 26, { w: 96 * qK, life: 0.4 });
      const nb = qTier >= 3 ? 12 : qTier === 2 ? 9 : 6;
      addTimer(0.16, () => {
        if (P.dead) return;
        for (let i = 0; i < nb; i++) {
          const up = (i - (nb - 1) / 2) * (qTier >= 3 ? 0.27 : qTier === 2 ? 0.34 : 0.52);
          const ang = dir > 0 ? up : Math.PI - up;
          castCurseBolt(P.x + dir * 18, P.y - 26, ang, qTier >= 3 ? 0.62 : qTier === 2 ? 0.68 : 0.75, { speed: 300, homing: true, life: 2.0, tag: 'q', burn: 1, tier: qTier });
        }
        addParticles(P.x, P.y - 28, 16, ['#b98cff', '#8f6aff', '#ffffff'], { spMax: 150, up: 30, g: -40, lifeMax: 0.6 });
        sfx('swap'); shake(3, 0.14);
      });
      if (qTier >= 3) addTimer(0.36, () => {
        if (P.dead) return;
        const ex = clamp(P.x + dir * 84, 50, G.room.w - 50), ey = G.room.floorY - 56;
        evoBurst(ex, ey, 122, 1.2, qAcc, 'q', { kb: 160, sheet: 'fx_enemy_slam', magic: true, strike: { heavy: true, burn: 2, stun: 0.4 } });
        addSheetFx(evoSheet('fx_swap_circle', 3, qAcc), ex, ey, { w: 164, life: 0.36, alpha: 0.9 });
        addSheetFx(evoSheet('fx_boss_warn', 3, qAcc), ex, ey, { w: 118, h: 118, life: 0.34, alpha: 0.85 });
        shake(5.5, 0.24); sfx('boom');
      });
    }
    P.atkCd = Math.max(P.atkCd, 0.12);
    hudDirty = true;
  }

  function doSwap() {
    if (P.swapCd > 0 || P.dead) return;
    P.swapCd = 0.34 * (1 - Math.min(0.6, skVal('swapCdPct')));   // v1.4.0 균열의 걸음 · 교대의 달무리
    const prev = P.cur;
    P.cur = 1 - P.cur;
    const w = curWeapon();
    P.comboStep = 0; P.charging = false; P.atkCd = Math.max(P.atkCd, 0.06);
    P.attackAnimT = 0.22; P.attackAnimMax = 0.22; P.attackHitK = 0.25; P.attackKind = 'swap';
    P.lastAtkStep = 0; P.swingHist = [];
    // v1.4.4 — 교대 시작 연출: 마법진은 w12·w8·w3 에만, 물리·활·총·격투 무기는 도트 충격파
    { const dTier = weaponTier(w.id), dAcc = evoAccent(w.id), dK = evoS(dTier);
      if (weaponHasMagicCircle(w.id)) addSheetFx(dTier >= 2 ? evoSheet('fx_swap_circle', dTier, dAcc) : 'fx_swap_circle', P.x, P.y - 22, { w: 90 * dK, life: 0.3, alpha: 0.8 });
      else phyShockFx(P.x, P.y - 12, 90 * dK, dTier, dAcc, { h: 48 * dK, life: 0.3, alpha: 0.8, dir: P.dir }); }
    // swap benefits
    if (P.armor !== 'basic' && P.armorParts < 4) { /* noop */ }
    if (hasTag('swap')) { P.swapBuffT = 3 + skVal('swapBuffT'); }   // v1.4.0 교대의 달무리
    if (skVal('swapGuaranteedCrit') > 0) P.swapCritForceT = 0.7;     // v1.4.0 그림자 매복 — 교대 직후 교대 일격 확정 치명
    if (sk('eclipse_t6a') > 0) {
      P.shadowCloneT = 2.5;                                          // v1.4.0 월식의 잔영 — 2.5초 그림자 분신 동시 타격
      addSheetFx('fx_swap_rift_teal', P.x, P.y - 24, { w: 96, life: 0.3, alpha: 0.7 });   // v1.4.4 — 월식의 잔영: 마법진 → 월식 균열
      addText(P.x, P.y - 58, '월식의 잔영!', '#8ff5ea', 10, true);
    }
    if (hasRelic(12)) { P.swapAspdT = 2; P.swapCritT = 2; }
    if (hasRelic(14)) { P.qcd[prev] = Math.max(0, P.qcd[prev] - 1.5); }
    if (tagTier('swap') >= 6) { P.qcd[0] = Math.max(0, P.qcd[0] - 1); P.qcd[1] = Math.max(0, P.qcd[1] - 1); }
    if (hasRelic(13)) addTimer(1.5, () => afterImageBlast(P.x, P.y - 16, 1.2, '#4de3d2'));
    addParticles(P.x, P.y - 18, 12, ['#b98cff', '#8ff5ea', '#ffffff'], { spMax: 140 });
    sfx('swap');
    const dir = P.dir;
    const swapMultBonus = swapMult();
    // v1.4.2 — 교대 스킬 등급 진화: sTier(1/2/3) · sAcc · sK(1 / 1.16 / 1.32)
    const sTier = weaponTier(w.id), sAcc = evoAccent(w.id), sK = evoS(sTier);
    // swap strike per new weapon
    if (w.id === 'w0') {
      // 스왑 「방패 밀치기 반격」 — 전방 밀쳐내기 + 기절 / v1.4.2 T3: 전방 충격파 추가
      const bw = 92 * sK;
      const sb = { x: dir > 0 ? P.x + 6 : P.x - 6 - bw, y: P.y - 50, w: bw, h: 54 };
      addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 1.5 * swapMultBonus, kb: 250, tag: 'swap', heavy: true, stun: 0.9, life: 0.12 });
      fxOnBox(evoSheet('fx_shield_bash', sTier, sAcc), sb, { dir, rot: mTilt(dir, 0.03), life: 0.34 });
      if (sTier >= 2) fxOnBox(evoSheet('fx_shield_bash', sTier, sAcc), sb, { dir, rot: mTilt(dir, 0.03), life: 0.34, delay: 0.045, alpha: 0.55, w: sb.w * 1.08 });
      if (sTier >= 3) {
        const sw = 124, sxb = { x: dir > 0 ? P.x + 12 : P.x - 12 - sw, y: P.y - 32, w: sw, h: 56 };
        addStrike({ x: sxb.x, y: sxb.y, w: sxb.w, h: sxb.h, mult: 0.95 * swapMultBonus, kb: 180, tag: 'swap', heavy: true, stun: 0.4, life: 0.1, delay: 0.06 });
        fxOnBox(evoSheet('fx_enemy_slam', 3, sAcc), sxb, { dir: 1, rot: 0, life: 0.3, delay: 0.06 });
        addProj({ x: P.x + dir * 30, y: P.y - 24, vx: dir * 540, vy: 0, dmgMult: 0.85 * swapMultBonus, team: 'player', kind: 'wave', pierce: 3, r: 12, color: evoCol(sAcc),
          life: 0.56, fxSheet: evoSheet('fx_q_wave', 3, sAcc), heavy: true, ranged: true, tag: 'swap' });
      }
      addParticles(P.x + dir * 30, P.y - 24, 12, sTier >= 2 ? evoPart(sAcc).concat(['#c9d4d8']) : ['#bffcff', '#8ff5ea', '#ffffff', '#c9d4d8'], { spMax: 190, vx: dir * 80, lifeMax: 0.42 });
      P.vx = dir * 90; P.lungeT = 0.06; P.lungeV = dir * 130;
      shake(3.5, 0.16);
    } else if (w.id === 'w1') {
      // 스왑 「독혈 단검 투척」 — 부채꼴 3발 / v1.4.2: T2 4발 · T3 5발
      const dn = sTier >= 3 ? 5 : sTier === 2 ? 4 : 3, dh = sTier >= 3 ? 0.36 : sTier === 2 ? 0.30 : 0.24;
      for (let i = 0; i < dn; i++) {
        const a = -dh + 2 * dh * i / (dn - 1);
        addProj({ x: P.x + dir * 16, y: P.y - 22, vx: Math.cos(a) * 660 * dir, vy: Math.sin(a) * 660, dmgMult: 1.0 * swapMultBonus, team: 'player', kind: 'dagger',
          fxSheet: evoSheet('fx_dagger_spin', sTier, sAcc), pierce: 1, r: 8, color: sTier >= 3 ? '#ff8a8a' : '#a8ffe8', life: 0.85, bleed: 1, ranged: false, tag: 'swap' });
      }
      phyShockFx(P.x + dir * 14, P.y - 12, 56 * sK, sTier, sAcc, { h: 30 * sK, life: 0.22, alpha: 0.85, dir: dir });   // v1.4.4 — 단검 투척: 마법진 → 도트 먼지 충격파
      sfx('slash', w.id);
    } else if (w.id === 'w2') {
      // 스왑 「사형수의 끌어오기 사슬」 — 전방 사슬 발사 후 적중한 적을 앞으로 끌어옴 / v1.4.2 T3: 끌어온 뒤 혈월 폭발
      addProj({ x: P.x + dir * 16, y: P.y - 22, vx: dir * 640, vy: 0, dmgMult: 1.35 * swapMultBonus, team: 'player', kind: 'chain', pierce: 0, r: 11, color: '#ff7a7a',
        fxSheet: evoSheet('fx_chain_hook', sTier, sAcc),
        life: 0.32, heavy: true, ranged: false, tag: 'swap',
        onHit: (e) => {
          if (!e.isBoss) { e.vx = (P.x + dir * 44 - e.x) * 6.5; e.stun = Math.max(e.stun, 0.65); }
          addSheetFx(evoSheet('fx_chain_hook', sTier, sAcc), e.x, e.y - e.h * 0.5, { w: 40 * sK, dir, rot: 0, life: 0.18 });
          addText(e.x, e.y - e.h - 12, '끌어오기!', '#ff9a9a', 10);
          if (sTier >= 3) addTimer(0.26, () => {
            if (P.dead || !e || e.dead) return;
            evoBurst(e.x, e.y - e.h * 0.5, 72, 1.0 * swapMultBonus, 'blood', 'swap', { kb: 110, strike: { bleed: 2, heavy: true } });
            shake(4, 0.18); sfx('crit', 'w2');
          });
          shake(2.5, 0.12); sfx('clang');
        } });
      phyShockFx(P.x + dir * 14, P.y - 12, 50 * sK, sTier, sAcc, { h: 28 * sK, life: 0.2, alpha: 0.8, dir: dir, base: 'fx_enemy_slam' });   // v1.4.4 — 사슬 발사: 마법진 → 도트 충격파
    } else if (w.id === 'w3') {
      // 스왑 「거합 카운터」 — 짧은 무적·패리 판정과 함께 반격 베기 (T3 반격 시 원거리 검기 추가 발사)
      P.parryT = 0.28; P.invuln = Math.max(P.invuln, 0.32);
      P.attackAnimT = 0.3; P.attackAnimMax = 0.3; P.attackHitK = 0.45; P.attackKind = 'swap';
      addSheetFx(sTier >= 2 ? evoSheet('fx_swap_circle', sTier, sAcc) : 'fx_swap_circle_ice', P.x, P.y - 24, { w: 78 * sK, life: 0.3, alpha: 0.85 });
      addSheetFx(evoSheet('fx_q_wave', sTier, sAcc) === 'fx_q_wave' ? 'fx_q_wave_ice' : evoSheet('fx_q_wave', sTier, sAcc), P.x + dir * 42, P.y - 22, { w: 76 * sK, dir, rot: mTilt(dir, 0.03), life: 0.28, alpha: 0.7 });
      addTimer(0.28, () => { if (!P.dead && P.parryT > 0) { P.parryT = 0; w3CounterAttack(); } });
    } else if (w.id === 'w4') {
      // v1.4.7 A안 「비상 백플립 5연사」 — 공중으로 살짝 치솟아 뒤로 백플립하며 부채꼴 5갈래 고속 관통 화살을 쏘고, 착지 자리에 잔상이 남는다
      P.vy = -345; P.onGround = false; P.jumpsLeft = Math.max(P.jumpsLeft, 2); P.vx = -dir * 410; P.dir = dir;
      P.djumpT = 0.34; P.flipBack = true; P.invuln = Math.max(P.invuln, 0.32); P.w4FlipLandT = 1.2;
      pushGhost(0.3, 0, heroSpriteFrame());   // 도약 잔상
      addSheetFx(w4Tone('fx_djump', sTier), P.x, P.y - 6, { w: 70 * (sTier >= 2 ? 1.1 : 1), life: 0.3, alpha: 0.85 });
      addTimer(0.08, () => {
        if (P.dead) return;
        const sp = 760 * projSpeedMul();
        const n = 5, ah = 0.30;                      // 5갈래 부채꼴 (±17°)
        const col = sTier >= 3 ? evoCol(sAcc) : sTier === 2 ? '#dff0ff' : '#8ff5ea';
        // v1.4.9 — 화살·빛살 모두 활 화살대 실좌표(bowAnchor)에서 출발 (구 P.y-22 → 활보다 22px 아래)
        const an = bowAnchor(0, 0);
        for (let i = 0; i < n; i++) {
          const a = -ah + 2 * ah * i / (n - 1);
          addProj({ x: an.tipX, y: an.tipY + Math.sin(a) * 10, vx: Math.cos(a) * sp * dir, vy: Math.sin(a) * sp, dmgMult: 1.05 * swapMultBonus, team: 'player', kind: 'arrow',
            pierce: 2 + projPierceBonus() + (sTier >= 2 ? 1 : 0) + (sTier >= 3 ? 1 : 0), r: 7, crit: true, color: col, life: 1.25, heavy: true, ranged: true, tag: 'swap', evoT: sTier, bright: true, flat: true });
          // 갈래마다 가는 빛살 한 줄기 (첫 줄기에만 활시위 튕김 잔광)
          bowShotFx(an, { tier: sTier, full: true, ang: Math.atan2(Math.sin(a) * sp, Math.cos(a) * sp * dir), k: i === 2 ? 1.05 : 0.9, string: i === 0, life: 0.18, delay: i * 0.006 });
        }
        addParticles(an.tipX, an.tipY, 10, sTier >= 2 ? evoPart(sAcc).concat(['#ffffff']) : ['#8ff5ea', '#dff0ff', '#ffffff'], { spMax: 120, vx: dir * 50, lifeMax: 0.3, size: 1 });
        if (sTier >= 3) addFx({ type: 'bowGlint', x: an.tipX, y: an.tipY, dir, silver: false, life: 0.28 });   // T3 월식 — 사격 순간 활촉 별빛 한 겹 더
        P.bowTwangT = 0.22;
        sfx('slash', w.id);
      });
    } else if (w.id === 'w5') {
      // 스왑 「관통 돌진 찌르기」 — 전방 120px 관통 돌진 찌르기 / v1.4.2 T3: 음파 초승달 돌진 폭발
      P.dashT = 0.2; P.dashDir = dir; P.dashSkill = true; P.dashSpeed = 640; P.invuln = Math.max(P.invuln, 0.26);
      addStrike({ x: P.x - 22, y: P.y - 28, w: 44, h: 26, mult: 1.95 * swapMultBonus, kb: 100, tag: 'swap', heavy: true, follow: true, followDx: dir * 20, followDy: -14, life: 0.2 });
      const wb5 = { x: dir > 0 ? P.x - 8 : P.x - 128 * sK + 8, y: P.y - 32, w: 128 * sK, h: 28 };
      fxOnBox(evoSheet('fx_q_wave', sTier, sAcc) === 'fx_q_wave' ? 'fx_q_wave_rose' : evoSheet('fx_q_wave', sTier, sAcc), wb5, { dir, rot: 0, life: 0.28 });
      if (sTier >= 3) {
        addProj({ x: P.x + dir * 26, y: P.y - 26, vx: dir * 720, vy: 0, dmgMult: 1.25 * swapMultBonus, team: 'player', kind: 'wave', pierce: 4, r: 14, color: '#8ff5ea',
          life: 0.55, fxSheet: evoSheet('fx_q_wave', 3, sAcc), heavy: true, crit: true, ranged: true, tag: 'swap',
          onHit: (e) => { if (e && !e.dead) evoBurst(e.x, e.y - e.h * 0.5, 58, 0.6 * swapMultBonus, sAcc, 'swap', { kb: 80 }); } });
        phyShockFx(P.x + dir * 30, P.y - 12, 70, 3, sAcc, { h: 38, life: 0.26, alpha: 0.85, dir: dir });   // v1.4.4 — 음파 돌진 폭발: 마법진 → 도트 충격파
      }
    } else if (w.id === 'w6') {
      // 스왑 「대검 횡소거」 — 앞뒤로 대검을 넓게 쓸어낸다 / v1.4.2 T3: 360° 2회전 횡소거(4타)
      P.lungeT = 0.09; P.lungeV = dir * 220;
      const rotN = sTier >= 3 ? 2 : 1;
      for (let r = 0; r < rotN; r++) for (const sgn of [1, -1]) {
        const sb = { x: P.x + sgn * dir * 60 - 56, y: P.y - 56, w: 112, h: 56 };
        const dl = r * 0.17 + (sgn < 0 ? 0.12 : 0);
        addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 1.75 * swapMultBonus, kb: 190, tag: 'swap', heavy: true, stun: 0.4, delay: dl, life: 0.12, follow: false });
        fxOnBox(sTier >= 2 ? evoSheet('fx_slash_scythe', sTier, sAcc) : 'fx_slash_scythe_ice', sb, { dir: sgn * dir, rot: mTilt(sgn * dir, 0.06), life: 0.32, delay: dl });
      }
      // v1.4.20 — 파티클 색감도 티어 통일: T1 얼음-강철·청록 / T2 은빛 / T3 혈월 진홍
      const swPart = sTier >= 3 ? evoPart(sAcc).concat(['#8fb4c9']) : sTier === 2 ? ['#eaf4ff', '#ffffff', '#b8d4f0', '#8fb4c9'] : ['#cfe8ff', '#9ff0ea', '#ffffff', '#8fb4c9'];
      addParticles(P.x + dir * 60, P.y - 26, 12, swPart, { spMax: 190, vx: dir * 70, lifeMax: 0.42 });
      shake(4, 0.18); sfx('slash', w.id);
    } else if (w.id === 'w7') {
      // 스왑 「선풍 창술」 — 창을 사방으로 크게 휘둘러 3회 / v1.4.2: T2 4회 · T3 5회 + 끌어당김
      const spins = sTier >= 3 ? 5 : sTier === 2 ? 4 : 3;
      for (let i = 0; i < spins; i++) {
        const rr = 74 * (1 + 0.08 * i) * (sTier >= 2 ? 1.05 : 1);
        addStrike({ x: P.x - rr, y: P.y - 70, w: rr * 2, h: 80, mult: 0.8 * swapMultBonus, kb: sTier >= 3 ? 70 : 110, tag: 'swap', heavy: true, follow: true, followDx: 0, followDy: -22, life: 0.1, delay: i * 0.15 });
        addSheetFx(evoOr('fx_slash_scythe_teal', 'fx_slash_scythe', sTier, sAcc), P.x, P.y - 28, { w: 92 * sK, rot: i * 2.1, flipY: i % 2 === 1, dir: 1, life: 0.26, delay: i * 0.15, alpha: 0.9 });
      }
      if (sTier >= 2) for (let i = 0; i < spins; i++) addTimer(i * 0.15 + 0.02, () => {
        if (P.dead) return;
        for (const e of G.enemies) if (!e.dead && !e.isBoss && Math.abs(e.x - P.x) < 136 && Math.abs(e.y - P.y) < 92) {
          const sgn = sign(e.x - P.x) || P.dir || 1;
          e.x = clamp(e.x + clamp((P.x + sgn * 40 - e.x), -18, 18), 26, G.room.w - 26);
        }
      });
      for (let i = 0; i < spins; i++) addTimer(i * 0.15 + 0.05, () => sfx('slash', w.id));
      shake(3, 0.14);
    } else if (w.id === 'w8') {
      // 스왑 「화염 올가미」 — v1.4.20 채찍이 끝단 고리(올가미)로 펼쳐져 적을 휘감아 끌어당기고 태운다 / v1.4.2 T3: 끌어온 뒤 광역 화상 폭발
      //   평타와 같은 펼쳐짐 궤적(0.055초 뒤 전투 포즈 손 앵커 · 손잡이 각도가 자리 잡은 순간)에서 뿌린다
      addTimer(0.055, () => {
        if (P.dead) return;
        const d0 = dir, hw = heroHandWorld('atk1_1');
        const V = WHIP_VAR[5];
        const ox = hw.x + d0 * Math.cos(V.handleAng) * WHIP_HANDLE_LEN;
        const oy = hw.y + Math.sin(V.handleAng) * WHIP_HANDLE_LEN;
        const inf = spawnWhipFx({ variant: 5, dir: d0, ox, oy, scale: sK, life: WHIP_LIFE }, sTier, 1, sAcc, false);
        addStrike({ x: inf.x, y: inf.y, w: inf.w, h: inf.h, mult: 1.5 * swapMultBonus, kb: 30, tag: 'swap', burn: 2, stun: 0.8, life: 0.12,
          onHit: (e) => {
            if (!e.isBoss) { e.vx = (P.x + d0 * 40 - e.x) * 5.0; e.stun = Math.max(e.stun, 0.8); }
            addSheetFx(sTier >= 2 ? evoSheet('fx_swap_circle', sTier, sAcc) : 'fx_swap_circle_teal', e.x, e.y - e.h * 0.5, { w: 62 * sK, life: 0.3 });
            addParticles(e.x, e.y - e.h * 0.5, 12, ['#4de3d2', '#8ff5ea', '#ffffff'], { spMax: 170, up: 30, g: -30, lifeMax: 0.45 });
            addText(e.x, e.y - e.h - 12, '화염 올가미!', '#8ff5ea', 10);
            if (sTier >= 3) addTimer(0.25, () => {
              if (P.dead || !e || e.dead) return;
              const ex = e.x, ey = e.y - e.h * 0.5;
              evoBurst(ex, ey, 104, 0.95 * swapMultBonus, 'eclipse', 'swap', { kb: 70, sheet: 'fx_boss_aoe', magic: true, strike: { burn: 2, heavy: true } });
              shake(4, 0.18); sfx('boom');
            });
          } });
        sfx('slash', w.id);
      });
    } else if (w.id === 'w9') {
      // 스왑 「회전 망치 폭풍」 — 제자리 회전 4회 강타 + 불꽃 / v1.4.2 T3: 회전 시 화염 파동 3발 사출
      P.invuln = Math.max(P.invuln, 0.24);
      for (let i = 0; i < 4; i++) addTimer(i * 0.13, () => {
        if (P.dead) return;
        const rr = 72 * (sTier >= 2 ? 1.06 : 1);
        addStrike({ x: P.x - rr, y: P.y - 70, w: rr * 2, h: 80, mult: 0.75 * swapMultBonus, kb: 140, tag: 'swap', heavy: true, burn: 1, follow: true, followDx: 0, followDy: -22, life: 0.09 });
        addSheetFx(evoOr('fx_whirl_gold', 'fx_whirl', sTier, sAcc), P.x, P.y - 28, { w: 102 * sK, rot: i * 1.7, dir: 1, life: 0.24, alpha: 0.95 });
        addSheetFx(evoOr('fx_slash_scythe_gold', 'fx_slash_scythe', sTier, sAcc), P.x, P.y - 30, { w: 88 * sK, rot: i * 2.4 + 0.6, flipY: i % 2 === 1, dir: 1, life: 0.22, alpha: 0.85 });
        if (i % 2 === 0) sfx('slash', w.id);
        addParticles(P.x, P.y - 28, 6, ['#ffb46a', '#ff7a3a', '#ffe27a'], { spMax: 180, up: 20, lifeMax: 0.4 });
        if (sTier >= 3 && i === 1) {
          for (const vy of [-120, 0, 120]) addProj({ x: P.x + dir * 30, y: P.y - 26, vx: dir * 540, vy: vy, dmgMult: 0.8 * swapMultBonus, team: 'player', kind: 'wave', pierce: 3, r: 12, color: '#ffb06a',
            life: 0.6, fxSheet: evoSheet('fx_q_wave', 3, sAcc), heavy: true, burn: 1, ranged: true, tag: 'swap' });
        }
      });
      addTimer(0.5, () => { if (P.dead) return; addSheetFx(evoOr('fx_enemy_slam_gold', 'fx_enemy_slam', sTier, sAcc), P.x, G.room.floorY - 14, { w: 124 * sK, h: 100, dir: 1, rot: 0, life: 0.3 }); shake(4.5, 0.2); sfx('boom'); });
    } else if (w.id === 'w10') {
      // 스왑 「총검 돌진 사격」 — 총검 돌진 찌르기 후 탄 / v1.4.2 T3: 영거리 3연발 사격
      P.dashT = 0.16; P.dashDir = dir; P.dashSkill = true; P.dashSpeed = 720; P.invuln = Math.max(P.invuln, 0.22);
      addStrike({ x: P.x - 14, y: P.y - 34, w: 28, h: 28, mult: 1.6 * swapMultBonus, kb: 90, tag: 'swap', heavy: true, follow: true, followDx: dir * 30, followDy: -16, life: 0.16 });
      addSheetFx(evoOr('fx_q_wave_violet', 'fx_q_wave', sTier, sAcc), P.x + dir * 44, P.y - 22, { w: 86 * sK, dir, rot: mTilt(dir, 0.02), life: 0.24 });
      const sn = sTier >= 3 ? 3 : 1;
      for (let i = 0; i < sn; i++) addTimer(0.14 + i * 0.075, () => {
        if (P.dead) return;
        musketShot(P.dir, 1.2 * swapMultBonus, i ? (i === 1 ? -0.05 : 0.05) : 0, { speed: 1100, pierce: 1, tag: 'swap', tier: sTier });
        P.vx = -P.dir * 120;
      });
      sfx('slash', w.id);
    } else if (w.id === 'w11') {
      // 스왑 「지진 강타 어퍼컷」 — 지면을 박차 올려 강력한 어퍼컷 / v1.4.2 T3: 지진 충격파 2연타
      P.vy = -190; P.onGround = false;
      const bw = 78 * sK;
      const sb = { x: dir > 0 ? P.x - 4 : P.x + 4 - bw, y: P.y - 78, w: bw, h: 78 };
      addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 1.7 * swapMultBonus, kb: 210, tag: 'swap', heavy: true, stun: 0.9, bleed: 2, life: 0.13 });
      fxOnBox(sTier >= 2 ? evoSheet('fx_q_flurry', sTier, sAcc) : 'fx_q_flurry_crimson', sb, { dir, rot: mTilt(dir, 0), life: 0.32 });
      addSheetFx(evoOr('fx_hit_crimson', 'fx_hit', sTier, sAcc), sb.x + sb.w / 2, sb.y + sb.h / 2 - 6, { w: 58 * sK, dir, rot: mTilt(dir, -1.05), life: 0.24, alpha: 0.9 });
      const gsb = { x: P.x - 56 * sK, y: P.y - 26, w: 112 * sK, h: 44 };
      fxOnBox(evoSheet('fx_enemy_slam', sTier, sAcc), gsb, { dir: 1, rot: 0, life: 0.3 });
      if (sTier >= 3) {
        addStrike({ x: gsb.x, y: gsb.y, w: gsb.w, h: gsb.h, mult: 0.9 * swapMultBonus, kb: 150, tag: 'swap', heavy: true, bleed: 1, life: 0.1, delay: 0.12 });
        fxOnBox(evoSheet('fx_enemy_slam', 3, sAcc), gsb, { dir: 1, rot: 0, life: 0.3, delay: 0.12 });
      }
      addParticles(P.x + dir * 16, P.y - 12, 16, ['#e0464e', '#ff7a7a', '#ffffff', '#8d9aa2'], { spMax: 220, up: 70, g: 480, lifeMax: 0.5, size: 2 });
      shake(5.5, 0.24); sfx('boom');
    } else if (w.id === 'w12') {
      // 스왑 「저주 결계 폭발」 — 전방에 저주 결계를 내려 0.25초 뒤 폭발 / v1.4.2 T3: 2중 결계 폭발
      const px = clamp(P.x + dir * 64, 50, G.room.w - 50), py = G.room.floorY - 56;
      addSheetFx(sTier >= 2 ? evoSheet('fx_boss_warn', sTier, sAcc) : 'fx_boss_warn_violet', px, py, { w: 96 * sK, h: 96 * sK, life: 0.3, alpha: 0.85 });
      addTimer(0.25, () => {
        if (P.dead) return;
        const bw = 128 * sK, bh = 108 * sK, sb = { x: px - bw / 2, y: py - bh / 2, w: bw, h: bh };
        fxOnBox(sTier >= 2 ? evoSheet('fx_swap_circle', sTier, sAcc) : 'fx_swap_circle_violet', sb, { dir: 1, rot: 0, life: 0.34 });
        fxOnBox(sTier >= 2 ? evoSheet('fx_q_flurry', sTier, sAcc) : 'fx_q_flurry_violet', sb, { dir: 1, rot: 0.3, life: 0.3 });
        fxOnBox(sTier >= 2 ? evoSheet('fx_boss_warn', sTier, sAcc) : 'fx_boss_warn_violet', { x: px - 52 * sK, y: py - 52 * sK, w: 104 * sK, h: 104 * sK }, { dir: 1, rot: 0, life: 0.3 });
        addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 1.9 * swapMultBonus, kb: 150, tag: 'swap', heavy: true, burn: 2, life: 0.12 });
        addParticles(px, py, 18, sTier >= 2 ? evoPart(sAcc).concat(['#e0d0ff']) : ['#b98cff', '#8f6aff', '#ffffff', '#e0d0ff'], { spMax: 220, lifeMax: 0.5 });
        if (sTier >= 3) addTimer(0.12, () => {
          if (P.dead) return;
          const sb2 = { x: px - bw / 2 - 14, y: py - bh / 2 - 10, w: bw + 28, h: bh + 20 };
          evoBurst(px, py, bw + 12, 1.25 * swapMultBonus, sAcc, 'swap', { kb: 190, sheet: 'fx_enemy_slam', magic: true, strike: { burn: 2, heavy: true } });
          fxOnBox(evoSheet('fx_q_flurry', 3, sAcc), sb2, { dir: 1, rot: -0.3, life: 0.32 });
          fxOnBox(evoSheet('fx_swap_circle', 3, sAcc), sb2, { dir: 1, rot: 0, life: 0.36 });
          addSheetFx(evoSheet('fx_boss_warn', 3, sAcc), px, py, { w: 132 * sK, h: 132 * sK, life: 0.34, alpha: 0.9 });
          shake(5, 0.2); sfx('boom');
        });
        shake(5.5, 0.24); sfx('boom');
      });
    }
    // rune-synergy multi-swap extras
    if (tagTier('swap') >= 4) {
      addProj({ x: P.x + dir * 18, y: P.y - 20, vx: dir * 460, vy: 0, dmgMult: 0.9, team: 'player', kind: 'wave', pierce: 3, r: 12, color: '#b98cff', life: 0.7 });
    }
    if (tagTier('swap') >= 6) {
      for (const s of [-1, 1]) addTimer(0.1, () => {
        addProj({ x: P.x + dir * 14, y: P.y - 20 + s * 12, vx: dir * 420, vy: s * 60, dmgMult: 0.85, team: 'player', kind: 'wave', pierce: 3, r: 11, color: '#8ff5ea', life: 0.8 });
      });
    }
    if (hasRelic(15) && !P.onGround) {
      P.vy = 640; P.dashT = 0.08;
      addTimer(0.15, () => {
        phyShockFx(P.x, G.room.floorY - 16, 152, weaponTier(w.id), evoAccent(w.id), { h: 84, life: 0.32, dir: P.dir });   // v1.4.4 — 공중 교대 강타: 마법진 → 도트 지면 충격파
        addParticles(P.x, G.room.floorY - 10, 12, ['#b98cff', '#8ff5ea', '#ffffff'], { spMax: 170, up: 26, lifeMax: 0.4 });
        for (const e of G.enemies) if (!e.dead && Math.abs(e.x - P.x) < 70) hitEnemyRaw(e, 1.5, { heavy: true, tag: 'swap' });
        if (G.boss && !G.boss.dead && Math.abs(G.boss.x - P.x) < 100) hitEnemyRaw(G.boss, 1.5, { heavy: true, tag: 'swap' });
        shake(4, 0.18);
      });
    }
    if (P.armor === 'assassin' && armorOn(4)) {
      addTimer(0.09, () => {
        if (P.dead) return;
        const sb = { x: P.x + P.dir * 30 - 28, y: P.y - 42, w: 56, h: 44 };
        addStrike({ x: sb.x, y: sb.y, w: sb.w, h: sb.h, mult: 1.0, kb: 50, tag: 'swap', life: 0.09 });
        fxOnBox('fx_q_flurry_violet', sb, { dir: P.dir, rot: 0, life: 0.24 });
      });
    }
    hudDirty = true;
  }

  function hitstop(t) { G.hitstop = Math.max(G.hitstop, t); }

  // ---------------------------------------------------------- input
  const keys = {};
  const input = { joyX: 0, joyY: 0, joyActive: false, jumpHeld: false, atkHeld: false, atkHoldBlocked: false };
  const btnState = { jump: false, dash: false, atk: false, q: false, swap: false, act: false };
  const pressQ = {}; // one-frame buffers

  // ---- rotation-aware drag scrolling for modal lists (.panel .scroll) ----
  // Native touch panning does not work inside the 90° rotated portrait frame, so drag scrolling is done in JS:
  // touch-drag inside any .scroll scrolls it smoothly in both landscape and rotated play (mouse wheel still works natively).
  let modalDrag = null, modalDragSuppressClick = false;
  function bindModalScroll() {
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      const sc = e.target && e.target.closest ? e.target.closest('.panel .scroll') : null;
      if (!sc) return;
      modalDrag = { sc, id: e.pointerId, lx: e.clientX, ly: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    }, true);
    document.addEventListener('pointermove', (e) => {
      const d = modalDrag; if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.lx, dy = e.clientY - d.ly;
      d.lx = e.clientX; d.ly = e.clientY;
      if (!d.moved) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;   // small wiggle = tap, not drag
        d.moved = true;
      }
      const ldy = isRotated ? -dx : dy;      // undo the 90° clockwise portrait rotation
      d.sc.scrollTop -= ldy;
      e.preventDefault();
    }, { passive: false, capture: true });
    const endDrag = (e) => {
      const d = modalDrag; if (!d || (e && e.pointerId !== d.id)) return;
      if (d.moved) { modalDragSuppressClick = true; setTimeout(() => { modalDragSuppressClick = false; }, 60); }
      modalDrag = null;
    };
    document.addEventListener('pointerup', endDrag, true);
    document.addEventListener('pointercancel', endDrag, true);
    document.addEventListener('click', (e) => {
      if (modalDragSuppressClick) { modalDragSuppressClick = false; e.stopPropagation(); e.preventDefault(); }
    }, true);
  }

  // attack key doubles as the interact key: when it opens a dialog/panel (or the game locks),
  // drop any held state so nothing keeps swinging or re-triggering the interaction until the key is released.
  function cancelAtkHold() {
    btnState.atk = false;
    pressQ.atk = false; pressQ.atkBtn = false; pressQ.interact = false; pressQ.atkCanvas = false;
    input.atkHeld = false;
    input.atkHoldBlocked = true;
    const ab = $('btn-atk'); if (ab) ab.classList.remove('down');
  }

  function readInput() {
    const k = keys;
    let x = 0;
    if (k['KeyA'] || k['ArrowLeft']) x -= 1;
    if (k['KeyD'] || k['ArrowRight']) x += 1;
    if (Math.abs(input.joyX) > 0.28) x = input.joyX;
    input.x = clamp(x, -1, 1);
    input.down = !!(k['KeyS'] || k['ArrowDown']) || input.joyY > 0.62;
    input.jumpHeld = !!(k['KeyW'] || k['Space'] || k['ArrowUp']) || btnState.jump;
    // J/K attack · F attack-or-interact · touch/mouse hold on #btn-atk
    const atkRaw = !!(k['KeyJ'] || k['KeyK'] || k['KeyF']) || btnState.atk;
    if (!atkRaw) input.atkHoldBlocked = false;
    input.atkHeld = atkRaw && !input.atkHoldBlocked;
  }

  // ---------------------------------------------------------- update: player
  function updatePlayer(dt) {
    // per-entity hit stop: the hero freezes briefly on impact while the rest of the room keeps moving
    if (P.stopT > 0 && !P.dead) { P.stopT -= dt; return; }
    // wake animation
    if (P.controlsLockT > 0) {
      P.controlsLockT -= dt;
      if (P.state === 'lying' || P.state === 'rising') {
        const prevWt = P.wakeT || 0;
        P.wakeT = prevWt + dt;
        // wake-up FX: soul wisps & dust rising while pushing up; dust puff when reaching the stand-up beat
        P.wakeFxT = (P.wakeFxT || 0) - dt;
        const soulCols = P.armor === 'blood' ? ['#ff6a5a', '#ffb09a', '#ffffff'] : ['#4de3d2', '#8ff5ea', '#ffffff'];
        if (P.wakeT > 0.42 && P.wakeT < 1.78 && P.wakeFxT <= 0) {
          P.wakeFxT = 0.065;
          addParticles(P.x + rand(-18, 18), P.y - rand(0, 8), P.wakeT > 1.02 ? 2 : 1, soulCols, { spMin: 3, spMax: 20, vy: -6, up: 30, g: -14, lifeMin: 0.45, lifeMax: 0.9, size: 2 });
        }
        if (prevWt <= 1.02 && P.wakeT > 1.02) {
          addParticles(P.x, P.y - 2, 12, ['#a9c2c9', '#dfe9ea', '#ffffff'], { spMax: 70, up: 16, lifeMax: 0.4 });
          addFx({ type: 'ring', x: P.x, y: P.y - 8, r0: 5, r1: 17, life: 0.26, color: P.armor === 'blood' ? '#ff6a5a' : '#4de3d2', width: 1.5 });
        }
        if (P.wakeT > (G.scene === 'temple' ? 1.2 : 1.0) && !P.wakeName) { P.wakeName = true; P.state = 'rising'; }
        if (P.wakeT > 1.8 && P.state === 'rising') { P.state = 'idle'; }
      }
      if (G.scene === 'village' && P.controlsLockT <= 0 && P.state === 'rising') P.state = 'idle';
    } else if (P.state === 'lying' || P.state === 'rising') { P.state = 'idle'; }

    const locked = P.controlsLockT > 0 || P.dead || G.overlay;
    if (locked) {
      pressQ.atk = false; pressQ.atkBtn = false; pressQ.interact = false; pressQ.atkCanvas = false;
      pressQ.jump = false; pressQ.jumpBtn = false; pressQ.dash = false; pressQ.dashBtn = false;
      pressQ.q = false; pressQ.qBtn = false; pressQ.swap = false; pressQ.swapBtn = false;
      P.jumpBuf = 0; P.dashBuf = 0;
      if (btnState.atk) { btnState.atk = false; input.atkHoldBlocked = true; input.atkHeld = false; }
    }
    // timers
    P.atkCd = Math.max(0, P.atkCd - dt);
    P.swapCd = Math.max(0, P.swapCd - dt);
    P.dashCd = Math.max(0, P.dashCd - dt);
    P.invuln = Math.max(0, P.invuln - dt);
    P.hurtT = Math.max(0, P.hurtT - dt);
    P.attackAnimT = Math.max(0, P.attackAnimT - dt);
    P.bowGlowT = Math.max(0, (P.bowGlowT || 0) - dt);   // v1.4.14 — 활 발사 잔광 타이머
    // v0.9: record the eased weapon swing arc every step for the ghost/trail renderer & QA
    if (P.attackAnimT > 0) {
      const swNow = currentSwing();
      if (swNow && swNow.ang != null) {
        if (!P.swingHist) P.swingHist = [];
        const last = P.swingHist[P.swingHist.length - 1];
        if (!last || Math.abs(last.ang - swNow.ang) > 1e-4) P.swingHist.push({ ang: swNow.ang, k: swNow.k });
        if (P.swingHist.length > 28) P.swingHist.shift();
        // v1.4.0 T3 각성 성유물 — 휘두를 때 칼끝에서 혈월/월식 불티가 흘러내린다
        const wt3 = weaponTier(swNow.wid);
        if (wt3 >= 3 && swNow.k >= swNow.kHit) {
          P.dashSlashFxT = (P.dashSlashFxT || 0) + dt;
          if (P.dashSlashFxT > 0.03) {
            P.dashSlashFxT = 0;
            const rc = WEAPON_REACH[swNow.wid] || 34, g3 = EVO3_GLOW[swNow.wid] || [255, 84, 100];
            const tx = P.x + P.dir * (Math.cos(swNow.ang) * rc + 8), ty = P.y - 22 + Math.sin(swNow.ang) * rc;
            const cs = ['rgb(' + g3.join(',') + ')', '#ffffff', 'rgb(' + Math.round(g3[0] * 0.6 + 90) + ',' + Math.round(g3[1] * 0.6 + 70) + ',' + Math.round(g3[2] * 0.6 + 70) + ')'];
            addParticles(tx, ty, wt3 >= 3 ? 2 : 1, cs, { spMin: 8, spMax: 46, vx: -P.dir * 26, vy: -12, up: 8, g: 60, lifeMin: 0.18, lifeMax: 0.42, size: 1 });
          }
        }
      }
    }
    P.djumpT = Math.max(0, P.djumpT - dt); if (P.djumpT <= 0) P.flipBack = false;
    P.landT = Math.max(0, (P.landT || 0) - dt);
    P.bowTwangT = Math.max(0, (P.bowTwangT || 0) - dt);
    P.swapBuffT = Math.max(0, P.swapBuffT - dt);
    P.swapAspdT = Math.max(0, P.swapAspdT - dt);
    P.swapCritT = Math.max(0, P.swapCritT - dt);
    P.dmgReduceT = Math.max(0, P.dmgReduceT - dt);
    P.counterCd = Math.max(0, P.counterCd - dt);
    // v1.4.0 스킬 트리 타이머
    P.frenzyT = Math.max(0, (P.frenzyT || 0) - dt);
    P.shadowCloneT = Math.max(0, (P.shadowCloneT || 0) - dt);
    P.swapCritForceT = Math.max(0, (P.swapCritForceT || 0) - dt);
    P.dashSlashFxT = Math.max(0, (P.dashSlashFxT || 0) - dt);
    // v1.4.0 성역의 결계 — 체력 30% 이하일 때 초당 체력 재생
    const lhr = skVal('lowHpRegen');
    if (lhr > 0 && !P.dead && P.hp > 0 && P.hp < P.maxHp * 0.3) P.hp = Math.min(P.maxHp, P.hp + lhr * dt);
    if (P.riposteT > 0) {
      P.riposteT = Math.max(0, P.riposteT - dt);
      // 결투의 반격 태세: 태세 유지 중 적이 전방 근접 거리 안으로 들어오면 즉시 5연환 찌르기 발동
      const near = P.riposteT > 0 && !P.dead && (G.enemies.some(e => !e.dead && Math.abs(e.x - P.x) < 58 && (e.x - P.x) * P.dir > -12 && Math.abs(e.y - P.y) < 70) ||
        (G.boss && !G.boss.dead && Math.abs(G.boss.x - P.x) < 78 && (G.boss.x - P.x) * P.dir > -20));
      if (near) { P.riposteT = 0; riposteTrigger(false); }
    }
    P.pogoCd = Math.max(0, (P.pogoCd || 0) - dt);
    P.comboT = Math.max(0, P.comboT - dt);
    if (P.comboT <= 0) P.comboStep = 0;
    for (let i = 0; i < 2; i++) P.qcd[i] = Math.max(0, P.qcd[i] - dt);
    if (P.dashCd <= 0 && P.dashCharges < P.dashMax && P.dashT <= 0) { P.dashChargeT += dt; if (P.dashChargeT > 1.1) { P.dashCharges++; P.dashChargeT = 0; if (P.dashCharges < P.dashMax) P.dashCd = 0; } }
    P.mp = Math.min(P.maxMp, P.mp + P.mpRegen * dt);
    // v1.4.14 — 집중(FOCUS) 시스템 제거 · '고요한 호흡'(dawn_t2l) 개편: 초당 체력 재생 (레벨당 +0.4/s)
    const hpr = skVal('hpRegenFlat');
    if (hpr > 0 && !P.dead && P.hp > 0 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + hpr * dt);
    if (P.awT > 0) {
      P.awT -= dt;
      if (P.awT <= 0) { P.awT = 0; P.aw = 0; }
      if (P.armor === 'dawn' && armorOn(4)) {
        P.pulseT -= dt;
        if (P.pulseT <= 0) {
          P.pulseT = 1.5;
          addFx({ type: 'ring', x: P.x, y: P.y - 18, r0: 14, r1: 82, life: 0.4, color: '#7ff3ff', width: 5 });
          for (const e of G.enemies) if (!e.dead && Math.abs(e.x - P.x) < 82) hitEnemyRaw(e, 1.0, { tag: 'fx' });
          if (G.boss && !G.boss.dead && Math.abs(G.boss.x - P.x) < 110) hitEnemyRaw(G.boss, 1.0, { tag: 'fx' });
        }
      }
    }
    if (P.dead) { P.deadT += dt; P.vx *= 0.9; applyPhysics(dt); return; }

    // gather input
    const mv = locked ? 0 : input.x;
    const w = curWeapon();

    // dash — buffered press (so a press during recovery / just before a charge refills still fires)
    if (!locked && (pressQ.dash || pressQ.dashBtn)) {
      pressQ.dash = false; pressQ.dashBtn = false;
      P.dashBuf = PHY.DASH_BUF;
    }
    if (P.dashBuf > 0) P.dashBuf -= dt;
    if (!locked && P.dashBuf > 0 && P.dashT <= 0 && P.dashCd <= 0 && P.dashCharges > 0) {
      const dd = Math.abs(mv) > 0.3 ? sign(mv) : P.dir;
      startDash(dd);
    }
    if (!locked && (pressQ.jump || pressQ.jumpBtn)) {
      pressQ.jump = false; pressQ.jumpBtn = false;
      const plat = (input.down && P.onGround) ? platformUnder() : null;
      if (plat) { // ↓ + JUMP on a one-way platform: drop through it
        P.dropT = 0.2; P.onGround = false; P.y = plat.y + 2; P.vy = 40; P.coyote = 0; P.jumpBuf = 0; P.jumpHeld = false;
      } else {
        P.jumpBuf = PHY.JUMP_BUF;
      }
    }
    if (!locked && (pressQ.atk || pressQ.atkBtn || pressQ.interact)) {
      const dedicatedInteract = !!pressQ.interact;   // v1.4.7 — 전용 상호작용 키(F) 여부는 pressQ.interact 를 비우기 전에 읽는다
      pressQ.atk = false; pressQ.atkBtn = false; pressQ.interact = false;
      const canvasAttack = !!pressQ.atkCanvas; pressQ.atkCanvas = false;
      // the attack key doubles as the interact key: while a target is in range it interacts instead
      // of attacking (even mid bow-charge or on cooldown). Canvas touches are attacks only and never interact.
      // v1.4.7 — 적이 살아 있는 전투 중에는 공격키(J)가 마을 귀환 잔불 상호작용보다 공격을 우선한다 (전용 상호작용 키 F는 항상 잔불과 상호작용)
      const foesAlive = G.enemies.some(e => !e.dead) || (G.boss && !G.boss.dead);
      const bonfireFight = currentInteract && currentInteract.kind === 'bonfire' && G.scene !== 'village' && foesAlive && !dedicatedInteract;
      if (currentInteract && !canvasAttack && !bonfireFight) {
        if (P.charging) { P.charging = false; P.chargeT = 0; }
        doInteract();
        return;
      }
      // v1.1.0 하단 찍기(포고): 공중에서 ↓ + 공격 — 아래를 내리쳐 적·가시·처형 진자 도끼를 밟고 위로 튕겨 오른다
      if (!P.onGround && input.down && P.pogoCd <= 0) { doPogo(); return; }
      if (P.dashT > 0 && !P.dashSkill) { P.atkBuf = 0.24; }   // pressed mid-dash → fires right as the dash ends
      else if (w.id === 'w4') { if (P.atkCd <= 0 && !P.charging) { P.charging = true; P.chargeT = 0; P.chargeFullFx = false; } }
      else if (P.atkCd > 0) { P.atkBuf = 0.24; }               // pressed during the recovery of the previous swing → buffered, fires the moment the cooldown ends
      else tryAttack();
    }
    if (P.atkBuf > 0) P.atkBuf = Math.max(0, P.atkBuf - dt);
    // generous combo input buffer: a press made during the previous swing's recovery chains into the next combo step
    // on the first free frame (never dropped, never eaten by the hold-to-combo path)
    if (!locked && !currentInteract && P.atkBuf > 0 && P.atkCd <= 0 && P.dashT <= 0 && w.id !== 'w4' && !P.charging) { P.atkBuf = 0; tryAttack(); }
    // melee hold-to-combo: while the attack key stays held, the next combo step (1→2→3→1…) fires as soon as the
    // current attack cooldown/animation ends. Skipped when a modal is open (locked), an interact target is in range,
    // or the longbow is equipped (w4 keeps its hold-to-charge mechanic).
    if (!locked && !currentInteract && w.id !== 'w4' && !P.charging && input.atkHeld) {
      tryAttack();   // no-op while P.atkCd > 0; fires immediately when it reaches 0
    }
    if (!locked && (pressQ.q || pressQ.qBtn)) { pressQ.q = false; pressQ.qBtn = false; requestQ(); }
    if (!locked && (pressQ.swap || pressQ.swapBtn)) { pressQ.swap = false; pressQ.swapBtn = false; doSwap(); }
    // bow release on button/key release — v1.4.7: 풀차지(1.0초)에 도달해도 자동 발사하지 않고, 버튼을 떼는 순간 발사한다
    if (P.charging) {
      const stillHeld = (keys['KeyJ'] || keys['KeyK'] || keys['KeyF'] || btnState.atk);
      const prevT = P.chargeT;
      P.chargeT = Math.min(1.0, P.chargeT + dt * aspdMul());   // v1.4.14 — 공속 강화가 활 차징 속도에도 적용(기본 1.0초 → 1/aspd 초)
      if (prevT < 1.0 && P.chargeT >= 1.0 && !P.chargeFullFx) { P.chargeFullFx = true; bowFullChargeFx(); }   // 풀차지 도달 1회: 화살촉 별빛 + 입자 + 완료음 (화면 섬광·글자 없음)
      if (!stillHeld) releaseBow();
    }

    // horizontal movement — dt-based acceleration so the feel is identical at any frame rate
    const runSp = moveSpeed();
    if (P.dashT > 0) {
      P.dashT -= dt;
      let sp;
      if (P.dashSkill) {
        sp = P.dashSpeed || 470;
      } else {
        // explosive launch → soft tail (ease-out curve over the dash window)
        const u = clamp(1 - P.dashT / (P.dashDur || PHY.DASH_TIME), 0, 1);
        const e = (1 - u) * (1 - u);
        sp = P.dashV1 + (P.dashV0 - P.dashV1) * e;
      }
      P.vy = 0;                      // vertical motion frozen for the whole dash (on the ground and mid-air)
      P.vx = P.dashDir * sp;
      // v1.4.0 칼날의 잔상 — 대시 중 스쳐 지나가는 적을 잔상으로 벤다 (적당 대시 1회)
      const dsl = skVal('dashSlash');
      if (dsl > 0 && !P.dashSkill) {
        if (!P.dashHitSet) P.dashHitSet = new Set();
        const pb = playerRect();
        for (const e of [...G.enemies]) if (!e.dead && !P.dashHitSet.has(e) && overlap(pb, enemyRect(e))) {
          P.dashHitSet.add(e); hitEnemyRaw(e, dsl, { tag: 'dash' });
          addSheetFx('fx_slash_teal', e.x, e.y - e.h * 0.5, { w: 58, dir: P.dashDir, rot: 0, life: 0.22, alpha: 0.9 });
          addParticles(e.x, e.y - e.h * 0.5, 6, ['#8ff5ea', '#ffffff', '#cfe8ff'], { spMax: 150, vx: P.dashDir * 60, lifeMax: 0.3 });
        }
        if (G.boss && !G.boss.dead && !P.dashHitSet.has(G.boss) && overlap(pb, bossRect())) {
          P.dashHitSet.add(G.boss); hitEnemyRaw(G.boss, dsl, { tag: 'dash' });
          addSheetFx('fx_slash_teal', G.boss.x, G.boss.y - G.boss.h * 0.5, { w: 66, dir: P.dashDir, rot: 0, life: 0.22, alpha: 0.9 });
        }
      }
      // afterimage ghosts: one every other frame so the cyan/crimson echo stays a crisp double trail, not a smear
      P.ghostT = (P.ghostT || 0) + dt;
      if (P.ghostT >= 0.034 && P.trail.length < 8) {
        P.ghostT = 0;
        P.trail.push({ x: P.x, y: P.y, dir: P.dir, t: 0, life: 0.16, pose: heroPoseState(), wid: P.weapons[P.cur] });
      }
      if (P.dashT <= 0) {
        // blend the tail speed into the current move input instead of stopping dead:
        // holding the dash direction keeps most of the rush and glides into a run; neutral input slides out softly
        const sameDir = Math.abs(mv) > 0.25 && sign(mv) === P.dashDir;
        // tail speed flows straight into the move solver: holding the direction glides into a run (152), neutral slides out
        if (!P.dashSkill) P.vx = P.dashDir * (sameDir ? sp + (runSp * Math.min(1, Math.abs(mv)) - sp) * 0.16 : sp * 0.94);
        P.dashSkill = false; P.dashSpeed = 0; P.ghostT = 0;
        // dash → attack: a press buffered during the dash fires on the first free frame
        if (P.atkBuf > 0 && !locked) { P.atkBuf = 0; tryAttack(); }
      }
    } else if (!locked) {
      if (Math.abs(mv) > 0.25) {
        const dir = sign(mv);
        const tgt = dir * runSp * Math.min(1, Math.abs(mv) + 0.2);
        let rate;
        if (dir !== sign(P.vx) || P.vx === 0) rate = P.onGround ? 30 : 20;           // instant turnaround (air included)
        else if (Math.abs(P.vx) > Math.abs(tgt) + 15) rate = P.onGround ? 10 : 5.5;  // glide down from dash/knockback speed
        else rate = P.onGround ? 26 : 16;                                           // crisp air control
        P.vx += (tgt - P.vx) * (1 - Math.exp(-rate * dt));
        P.dir = dir;   // v1.4.9 — 활 차징 중에도 좌우 이동/조이스틱 입력으로 즉시 조준 방향 전환 (구: !P.charging 일 때만)
      } else {
        const over = Math.abs(P.vx) > runSp * 1.12;
        const rate = P.onGround ? (over ? 11 : 28) : 9;   // slightly slippery stop while carrying dash momentum
        P.vx += (0 - P.vx) * (1 - Math.exp(-rate * dt));
        if (Math.abs(P.vx) < 3) P.vx = 0;
      }
    } else P.vx += (0 - P.vx) * (1 - Math.exp(-10 * dt));

    // finisher lunge (3타): short committed forward step while the heavy swing lands
    if (P.lungeT > 0) {
      const dtl = Math.min(dt, P.lungeT); P.lungeT -= dt;
      P.x += (P.lungeV || 0) * dtl;
      const rw = roomWalls(G.room);
      P.x = clamp(P.x, rw.L, rw.R);
    }
    // jump (coyote + buffer + double jump + variable height + dash-jump)
    if (P.onGround) { P.coyote = PHY.COYOTE; P.jumpsLeft = 2; } else P.coyote = Math.max(0, P.coyote - dt);
    if (P.jumpBuf > 0) P.jumpBuf -= dt;
    if (!locked && P.jumpBuf > 0) {
      if (P.dashT > 0) {
        if (!P.dashSkill) doDashJump();   // dash → jump cancel: keeps dash momentum into the jump
      } else if (P.coyote > 0 && P.jumpsLeft >= 2) {
        P.vy = PHY.JUMP_V; P.onGround = false; P.jumpBuf = 0; P.coyote = 0; P.jumpsLeft = 1; P.jumpHeld = true; P.minJumpT = 0.06; P.jumpLock = 3;
        addParticles(P.x, P.y, 6, ['#a9c2c9', '#ffffff'], { spMax: 66, up: 12, lifeMax: 0.3 });
        addParticles(P.x - P.dir * 4, P.y - 1, 3, ['#8ff5ea', '#dfe8e8'], { spMax: 40, vx: -P.dir * 46, up: 8, lifeMax: 0.24, size: 1 });
        pushGhost(0.2, -P.dir * 2); sfx('jump');
      } else if (P.jumpsLeft >= 1 && !P.onGround) {
        P.vy = PHY.DJUMP_V; P.jumpBuf = 0; P.jumpsLeft = 0; P.jumpHeld = false; P.minJumpT = 0.05; P.jumpLock = 2;   // air jump always delivers its full impulse (forgiving reach to the 2nd-floor ledges)
        // double jump: crisp pixel-dot double air shockwave (cyan + silver-white rings, downward foot-wind shards) at the feet
        addSheetFx('fx_djump', P.x, P.y - 8, { w: 76, life: 0.38 });
        addParticles(P.x, P.y - 2, 9, ['#8ff5ea', '#dff8ff', '#ffffff'], { spMax: 86, vy: 26, g: 150, lifeMin: 0.16, lifeMax: 0.36, size: 2 });
        addParticles(P.x, P.y - 8, 5, ['#eaf8ff', '#8ff5ea'], { spMin: 8, spMax: 36, vy: 58, g: 120, lifeMax: 0.42, size: 1 });
        P.djumpT = 0.34; P.flipBack = false;   // 360° airborne front-flip tuck (rotates the whole skeleton in drawPlayer)
        pushGhost(0.24, -P.dir * 2); pushGhost(0.16, -P.dir * 5);   // cyan + crimson echo at the kick-off point
        sfx('jump');
      }
    }
    if (P.minJumpT > 0) P.minJumpT -= dt;
    if (P.jumpLock > 0) P.jumpLock--;
    // variable jump height: releasing early clamps the rise — but only after the min jump window / a few frames,
    // so a fast tap always gets its short hop even on a dropped frame
    if (P.jumpHeld && !input.jumpHeld && P.minJumpT <= 0 && P.jumpLock <= 0) { P.jumpHeld = false; if (P.vy < PHY.JUMP_CUT) P.vy = PHY.JUMP_CUT; }

    applyPhysics(dt);
    // trail decay
    for (const tr of P.trail) tr.t += dt;
    P.trail = P.trail.filter(t => t.t < t.life);
    P.animT += dt * (Math.abs(P.vx) > 20 ? 1 : 0.55);
    // footstep dust while running
    if (P.onGround && Math.abs(P.vx) > 40 && P.state === 'idle') {
      P.stepT -= dt;
      if (P.stepT <= 0) {
        P.stepT = 0.17;
        P.stepN = (P.stepN || 0) + 1; if (P.stepN % 2) sfx('step');
        addParticles(P.x - P.dir * 5, P.y - 1, 2, ['#9fb4bb', '#dfe9ea'], { spMax: 26, up: 9, g: 40, lifeMax: 0.3, size: 1 });
      }
    }
  }

  function applyPhysics(dt) {
    const room = G.room; if (!room) return;
    // gravity: light while rising, heavier while falling (1.3×) so descents feel weighty; a dash (normal or skill) stays level
    if (!(P.dashT > 0)) P.vy += (P.vy > 0 ? PHY.DOWN_G : PHY.UP_G) * dt;
    if (P.vy > PHY.FALL_MAX) P.vy = PHY.FALL_MAX;
    const prevY = P.y;
    const prevX = P.x;
    P.x += P.vx * dt;
    P.y += P.vy * dt;
    // hard left/right walls: body half width never crosses the room wall — same clamp for walking, dashing, lunging, knockback
    const rw = roomWalls(room);
    if (P.x < rw.L) { P.x = rw.L; if (P.vx < 0) P.vx = 0; }
    if (P.x > rw.R) { P.x = rw.R; if (P.vx > 0) P.vx = 0; }
    // locked iron portcullis (감옥 철창): full-height barrier until the jail lever is pulled.
    // v1.2.0 버그수정: 한 프레임에 문 폭을 건너뛰는 고속 대시(저프레임 dt·돌진 스킬)도 놓치지 않도록 swept 교차 판정을 함께 쓴다.
    if (room.gates) for (const g of room.gates) {
      if (g.open) continue;
      const gl = g.x - g.w / 2 - HERO_HALF_W, gr = g.x + g.w / 2 + HERO_HALF_W;
      const inside = P.x > gl && P.x < gr;
      const crossed = (prevX <= g.x && P.x >= g.x) || (prevX >= g.x && P.x <= g.x);
      if (inside || crossed) {
        const side = prevX <= g.x ? -1 : 1;
        P.x = side < 0 ? gl : gr;
        if ((side < 0 && P.vx > 0) || (side > 0 && P.vx < 0)) P.vx = 0;
      }
    }
    // hard ceiling: the hero's head top (P.y - HERO_H) can never rise above the playable ceiling (double jump stops here)
    const ceilY = roomCeil(room), minY = ceilY + HERO_H;
    if (P.y < minY) { P.y = minY; if (P.vy < 0) P.vy = 0; }
    P.prevGround = P.onGround;
    const wasGround = P.onGround;
    P.onGround = false;
    if (P.dropT > 0) P.dropT -= dt;
    // floor
    if (P.vy >= 0 && P.y >= room.floorY) {
      P.landV = P.vy; P.y = room.floorY; P.vy = 0; P.onGround = true; P.jumpsLeft = 2;
    }
    // one-way platforms
    if (!P.onGround && P.vy >= 0 && (P.dropT == null || P.dropT <= 0)) {
      for (const p of room.platforms) {
        if (P.x + 6 > p.x && P.x - 6 < p.x + p.w) {
          if (prevY <= p.y + 6 && P.y >= p.y) { P.landV = P.vy; P.y = p.y; P.vy = 0; P.onGround = true; P.jumpsLeft = 2; }
        }
      }
    }
    // v1.4.9 — 계단 자동 흡입(step-up/step-down): 넓은 방(복층)에서는 대각선 9단 계단이 사라져 완전히 끈다(파편 발판·층·바닥에는 9.5px 이하 단차가 없다).
    //  1막 좁은 방(은신처·보스·이벤트)의 배경 그림 계단(6.5px 단차)만 걸어서 오르내릴 수 있게 유지한다.
    // stair step-up: low painted steps (≤ 9.5px tall) are walked up smoothly instead of letting the feet clip through them
    if (!room.wide && P.onGround && Math.abs(P.vx) > 12 && P.vy >= 0 && (P.dropT == null || P.dropT <= 0)) {
      for (const p of room.platforms) {
        const dh = P.y - p.y;
        if (dh > 0.5 && dh <= 9.5 && P.x + 5 > p.x && P.x - 5 < p.x + p.w) { P.y = p.y; P.vy = 0; P.onGround = true; P.jumpsLeft = 2; P.stepUpT = 0.12; break; }
      }
    }
    // stair step-down: walking off a low painted tread settles onto the next lower tread directly beneath the feet
    if (!room.wide && wasGround && !P.onGround && Math.abs(P.vx) > 12 && P.vy >= 0 && (P.dropT == null || P.dropT <= 0)) {
      let sd = null;
      for (const p of room.platforms) {
        const dh = p.y - P.y;
        if (dh > 0.5 && dh <= 10.5 && P.x + 5 > p.x && P.x - 5 < p.x + p.w && (!sd || p.y < sd.y)) sd = p;
      }
      if (sd) { P.y = sd.y; P.vy = 0; P.onGround = true; P.jumpsLeft = 2; P.stepDownT = 0.12; }
    }
    if (P.onGround && !wasGround) {
      // landing squash (landT) + dust puffs on both sides + camera snap bounce
      const fallV = Math.abs(P.landV || 0); P.landV = 0;
      P.landT = clamp(0.08 + fallV / 1400, 0.10, 0.22); P.landMax = Math.max(0.16, P.landT);
      if (fallV > 140) sfx('land');
      addParticles(P.x, P.y, 6, ['#a9c2c9', '#ffffff'], { spMax: 55, up: 12, lifeMax: 0.3 });
      addParticles(P.x - 6, P.y - 1, 4, ['#bfd2d6', '#eef6f6'], { spMax: 42, vx: -52, up: 10, g: 120, lifeMax: 0.3, size: 1 });
      addParticles(P.x + 6, P.y - 1, 4, ['#bfd2d6', '#eef6f6'], { spMax: 42, vx: 52, up: 10, g: 120, lifeMax: 0.3, size: 1 });
      G.landBounce = Math.max(G.landBounce || 0, 2.2 + fallV / 500);
      // v1.4.7 — w4 비상 백플립 착지 잔상: 착지한 자리에 청록 잔상 + 월식 링
      if (P.w4FlipLandT > 0) {
        P.w4FlipLandT = 0;
        const t7 = weaponTier('w4');
        pushGhost(0.34, 0, heroSpriteFrame());
        addSheetFx(w4Tone('fx_djump', t7), P.x, P.y - 6, { w: 84, life: 0.34, alpha: 0.9 });
        addSheetFx(w4Tone('fx_enemy_hit', t7), P.x, P.y - 8, { w: 70, h: 70, life: 0.26, alpha: 0.8 });
        addParticles(P.x, P.y - 2, 10, ['#8ff5ea', '#dff0ff', '#ffffff'], { spMax: 120, up: 26, lifeMax: 0.36 });
      }
      // landing refreshes the dash (and clears its short cooldown): jump → air dash → land → dash again
      P.dashCharges = P.dashMax; P.dashCd = 0; P.dashChargeT = 0;
      P.jumpHeld = false; P.minJumpT = 0; P.jumpLock = 0;
      if (hasRelic(13) === false && P.dashFirstHit && P.armor !== 'assassin') P.dashFirstHit = false;
    }
    // room exit (combat)
    if ((G.scene === 'combat' || G.scene === 'boss') && room.exitOpen && P.x > room.w - 42 && P.onGround && !P.dead) {
      tryExitRoom();
    }
  }

  function nextRoom() {
    if (G.transition) return;
    const act = G.room.act, idx = G.room.idx;
    const defs = actRooms(act);
    const def = defs[idx];
    const nxt = def && def.next != null ? def.next : idx + 1;   // v1.3.0: 이벤트방은 next 로 합류 지점을 가리킨다
    if (nxt < defs.length) transitionTo(() => enterActRoom(act, nxt));
  }
  // v1.3.0 — 출구 진입: 갈림길 방은 좌/우 문 선택 패널을 연다
  function tryExitRoom() {
    if (G.transition || G.overlay) return;
    const r = G.room; if (!r || !r.exitOpen) return;
    if ((G.exitLatchT || 0) > 0) return;
    if (r.branch) { openBranchPanel(); return; }
    if (G.scene === 'combat') nextRoom();
    else if (G.scene === 'boss' && G.boss && G.boss.dead) nextActExit();
  }
  function openBranchPanel() {
    const r = G.room, br = r.branch; if (!br || !r.exitOpen) return;
    const defs = actRooms(r.act);
    const info = (ti) => {
      const d = defs[ti]; if (!d) return { name: '?', desc: '' };
      if (d.kind === 'event') {
        if (d.event === 'altar') return { name: '피의 계약 제단', desc: '체력을 바쳐 강력한 힘(이번 회차 피해 +25% 또는 유물+혈석)을 얻는다.' };
        if (d.event === 'gamble') return { name: '도박 상인', desc: 'SOULS를 걸고 한 판 — 대박 아니면 저주.' };
        if (d.event === 'treasure') return { name: '저주받은 보물방', desc: '저주(최대 체력 -15% · 받는 피해 +12%)를 감수하고 값진 보상을 챙긴다.' };
      }
      if (d.kind === 'challenge') return { name: '생존 웨이브 챌린지', desc: '밀려오는 웨이브를 26초 버텨내면 파편·혈석·유물이 쏟아진다.' };
      return { name: '알 수 없는 문', desc: '' };
    };
    const L = info(br.left), R = info(br.right);
    const el = document.createElement('div');
    el.className = 'panel';
    el.innerHTML = `<h2>🚪 갈림길 <span class="x" data-close>✕</span></h2>
      <div class="sub">두 문 중 하나만 지날 수 있다. 지나간 문 뒤의 길은 닫힌다.</div>
      <div class="scroll">
        <div class="card sel"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ff8a8a">◀</div>
          <div class="body"><div class="nm">${br.leftLabel || ('왼쪽 문 · ' + L.name)}</div><div class="ds">${L.desc}</div></div>
          <div class="act"><button class="btn gold sm" data-branch="${br.left}">왼쪽 문으로</button></div></div>
        <div class="card sel"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffd76a">▶</div>
          <div class="body"><div class="nm">${br.rightLabel || ('오른쪽 문 · ' + R.name)}</div><div class="ds">${R.desc}</div></div>
          <div class="act"><button class="btn gold sm" data-branch="${br.right}">오른쪽 문으로</button></div></div>
      </div>
      <div class="btn-row"><button class="btn" data-close>물러난다</button></div>`;
    el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); G.exitLatchT = 0.7; });
    el.querySelectorAll('[data-branch]').forEach(b => b.onclick = () => { sfx('q'); const ti = +b.dataset.branch; closeOverlay(); transitionTo(() => enterActRoom(r.act, ti)); });
    sfx('ui'); setOverlay('panel', el);
  }
  function nextActExit() {
    if (G.transition) return;
    if (!G.room.exitOpen) return;
    const act = G.room.act;
    if (act < 4) transitionTo(() => enterActRoom(act + 1, 0));
    else transitionTo(() => enterEnding());
  }

  // ---------------------------------------------------------- v1.1.0 room objects: secret walls · crates · traps · pickups · waves
  function damageSecretWall(w, tag) {
    if (!w || w.broken) return;
    const dmg = (tag === 'q' || tag === 'swap') ? 2 : 1;
    w.hp = Math.max(0, w.hp - dmg); w.hitT = 0.22;
    sfx('hit', curWeapon().id); shake(1.8, 0.1);
    addParticles(w.x + w.w / 2, w.y - w.h * 0.55, 8, ['#8d9aa2', '#c9d4d8', '#5d6a72', '#4de3d2'], { spMax: 130, up: 24, g: 320, lifeMax: 0.45, size: 2 });
    if (w.hp <= 0) breakSecretWall(w);
  }
  function breakSecretWall(w) {
    w.broken = true; w.hp = 0; w.brk = 0.01;
    sfx('crumble'); shake(5.5, 0.32); flash('#cfeef0', 0.08);
    addParticles(w.x + w.w / 2, w.y - w.h * 0.5, 40, ['#7f8d95', '#aab8be', '#4a555c', '#2f383e', '#4de3d2'], { spMax: 240, up: 56, g: 620, lifeMin: 0.35, lifeMax: 0.95, size: 3 });
    addFx({ type: 'ring', x: w.x + w.w / 2, y: w.y - 18, r0: 8, r1: 74, life: 0.42, color: '#8ff5ea', width: 3 });
    addSheetFx('fx_enemy_slam_teal', w.x + w.w / 2, w.y - 12, { w: 110, life: 0.32 });
    toast('비밀벽이 와르르 무너져 내렸다!', 1.8);
    G.v11.wallsBroken++;
  }
  function crateRect(c) { return cx(c.x - 22, c.y - 30, 44, 30); }
  function breakCrate(c) {
    if (!c || c.dead) return;
    c.dead = true; c.hitT = 0.2;
    sfx('crate');
    const jar = c.type === 'jar';
    addParticles(c.x, c.y - 14, 14, jar ? ['#c98a5a', '#6e3b26', '#f0c08a', '#8a5a3a'] : ['#a5764a', '#6e4a2a', '#d9b27a', '#3e2a1a'], { spMax: 150, up: 30, g: 520, lifeMin: 0.25, lifeMax: 0.6, size: 2 });
    addSheetFx('fx_hit', c.x, c.y - 16, { w: 34, life: 0.18 });
    G.v11.crates++;
    const n = Math.max(1, Math.round(randi(4, 8) * greedMul())); P.souls += n;
    addText(c.x, c.y - 34, '+' + n + ' SOULS', '#ffe27a', 9);
    const r = Math.random();
    if (r < 0.45) G.pickups.push({ type: 'heal', x: c.x, y: c.y - 14, vy: -120, vx: rand(-30, 30), t: 0, life: 9, amt: 12 });
    else if (r < 0.65) G.pickups.push({ type: 'soul', x: c.x, y: c.y - 14, vy: -100, vx: rand(-20, 20), t: 0, life: 9, amt: 6 });
  }
  function updatePickups(dt) {
    if (!G.pickups.length) return;
    const fy = G.room ? G.room.floorY : 300;
    for (const pk of G.pickups) {
      pk.t += dt; pk.vy += 900 * dt; pk.y += pk.vy * dt; pk.x += pk.vx * dt;
      if (pk.y > fy - 6) { pk.y = fy - 6; pk.vy = 0; pk.vx *= 0.6; }
      if (!pk.dead && !P.dead && Math.abs(pk.x - P.x) < 20 && Math.abs(pk.y - (P.y - 16)) < 30) {
        pk.dead = true;
        if (pk.type === 'heal') { P.hp = Math.min(P.maxHp, P.hp + pk.amt); addText(P.x, P.y - 48, '+' + pk.amt, '#7cf59a', 10); sfx('soul_free'); }
        else { const n = Math.max(1, Math.round(pk.amt * greedMul())); P.souls += n; addText(P.x, P.y - 44, '+' + n, '#ffe27a', 9); sfx('ui'); }
      }
    }
    G.pickups = G.pickups.filter(p => !p.dead && p.t < p.life);
  }
  function drawPickups() {
    for (const pk of G.pickups) {
      const y = pk.y + Math.sin(pk.t * 4) * 2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const c = pk.type === 'heal' ? '124,245,154' : '255,226,122';
      const g = ctx.createRadialGradient(pk.x, y, 1, pk.x, y, 14);
      g.addColorStop(0, 'rgba(' + c + ',.95)'); g.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pk.x, y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const rx = Math.round(pk.x), ry = Math.round(y);
      ctx.fillStyle = pk.type === 'heal' ? '#dfffe8' : '#fff3c0'; ctx.fillRect(rx - 2, ry - 2, 4, 4);
      ctx.fillStyle = pk.type === 'heal' ? '#4bd06e' : '#e9c46a';
      ctx.fillRect(rx - 1, ry - 5, 2, 10); ctx.fillRect(rx - 5, ry - 1, 10, 2);
    }
  }
  function pendulumBlade(pd) {
    const ang = Math.sin(G.time * pd.speed + pd.ph) * pd.amp;
    return { ang, x: pd.x + Math.sin(ang) * pd.len, y: pd.pivotY + Math.cos(ang) * pd.len };
  }
  function pendulumBladeRect(pd) { const b = pendulumBlade(pd); return cx(b.x - 15, b.y - 15, 30, 30); }
  function updateRoomTraps(dt) {
    const r = G.room; if (!r) return;
    for (const pd of r.pendulums || []) {
      if (pd.hitT > 0) pd.hitT -= dt;
      const br = pendulumBladeRect(pd);
      if (pd.hitT <= 0 && !P.dead && P.invuln <= 0) {
        if (overlap(br, playerRect()) && P.y > pd.pivotY + pd.len * 0.45) {
          pd.hitT = 0.9; hurtPlayer(Math.round(10 + (r.act || 1) * 2.5), pd.x);
          sfx('clang');
        }
      }
    }
    for (const sp of r.spikes || []) {
      const sb = cx(sp.x, r.floorY - 16, sp.w, 16);
      if (!P.dead && P.invuln <= 0 && P.y >= r.floorY - 1.5 && overlap(sb, playerRect())) {
        hurtPlayer(Math.round(8 + (r.act || 1) * 2), P.x + (P.x < sp.x + sp.w / 2 ? 10 : -10));
        if (!P.dead) { P.vy = -260; P.onGround = false; }
      }
    }
    for (const g of r.gates || []) if (g.open && g.openK < 1) g.openK = Math.min(1, g.openK + dt * 2.2);
    if (r.bonfire && Math.random() < 0.25) addFx({ type: 'spark', x: r.bonfire.x + rand(-14, 14), y: r.floorY - 56, vx: rand(-6, 6), vy: -rand(16, 40), life: 0.9, color: '#8ff5ea', env: true });
  }
  function pullLever() {
    const r = G.room; if (!r || !r.lever || r.lever.pulled) return;
    r.lever.pulled = true;
    for (const g of r.gates || []) g.open = true;
    sfx('lever'); shake(3.2, 0.22);
    addParticles(r.lever.x, r.floorY - 16, 12, ['#9fb4bb', '#d9c7a0', '#ffb46a'], { spMax: 130, up: 30 });
    if (r.gates && r.gates[0]) addFx({ type: 'ring', x: r.gates[0].x, y: r.floorY - 62, r0: 10, r1: 96, life: 0.5, color: '#e9c46a', width: 4 });
    toast('감옥 레버가 철컹 — 잠긴 철창이 열렸다!', 1.9);
  }
  function updateMiniBossWaves(e) {
    const r = G.room; if (!r || !r.def) return;
    const waves = r.def.mbWaves || []; if (!waves.length) return;
    const frac = e.hp / e.maxHp;
    if ((r.minibossWave || 0) < 1 && frac <= 0.66) { r.minibossWave = 1; spawnWave(waves[0]); toast('정예 수호자의 붉은 실이 요동친다 · <b>1웨이브</b>', 1.7); }
    if ((r.minibossWave || 0) < 2 && frac <= 0.33) { r.minibossWave = 2; spawnWave(waves[1]); toast('붉은 실이 성채 벽을 타고 번진다 · <b>2웨이브</b>', 1.7); }
  }
  // v1.3.0 — 웨이브 소환: [type, frac|x, tier(1~4)|py, elite?] — 3~4층 복층 방에선 해당 층의 발판 위·공중에 소환한다
  function spawnWave(list) {
    const r = G.room; if (!r || !list) return;
    const lo = 44, hi = r.w - 56;
    for (const it of list) {
      const type = it[0], a = it[1] == null ? 0.5 : it[1], b = it[2], elite = it[3];
      if (b == null && typeof a === 'number' && a > 50) {   // 구 형식 [type, x, py?]
        const e = spawnEnemy(type, clamp(a, 40, r.w - 40), r.act, !!elite, b == null ? null : b);
        e.cd = Math.max(e.cd, 0.7); addSheetFx('fx_boss_warn_violet', clamp(a, 40, r.w - 40), r.floorY - 20, { w: 70, h: 70, life: 0.35 }); continue;
      }
      const tier = clamp(b || 1, 1, 4);
      let x = clamp(lo + a * (hi - lo), lo, hi), py = null;
      if (tier > 1) {
        const ty = r.wide ? WIDE_GEOM.tiers[tier - 1] : r.floorY - 72;
        const plats = (r.platforms || []).filter(p => Math.abs(p.y - ty) < 0.6 && p.w >= 80 && p.x + p.w > lo && p.x < hi).sort((p1, p2) => p1.x - p2.x);
        if (plats.length) { const p = plats[Math.floor(Math.random() * plats.length)]; x = clamp(p.x + p.w * rand(0.3, 0.7), lo, hi); py = p.y; }
        else py = ty;
      }
      if (Math.abs(x - P.x) < 110 && tier === 1) x = clamp(P.x + (x >= P.x ? 1 : -1) * 130, lo, hi);
      const d = ENEMY_DEFS[type]; const fly = d.ai === 'flyer' || d.ai === 'gargoyle';
      const e = spawnEnemy(type, x, r.act, !!elite, fly ? null : py);
      e.tier = tier;
      if (fly && tier > 1) { e.spawnY = py - 58 - rand(0, 16); e.y = e.spawnY; }
      e.cd = Math.max(e.cd, 0.7);
      addSheetFx('fx_boss_warn_violet', x, (py != null ? py : r.floorY) - 16, { w: 70, h: 70, life: 0.35 });
    }
  }

  // v1.3.0 — 전투방 증원 웨이브 · 생존 웨이브 챌린지 진행
  function updateRoomWaves(dt) {
    const r = G.room; if (!r || !r.def) return;
    if (r.kind === 'combat' && r.def.waves && r.def.waves.length && (r.waveIdx || 0) < r.def.waves.length) {
      const alive = G.enemies.filter(e => !e.dead).length;
      if (alive <= 2) { r.waveT = (r.waveT || 0) + dt; if (r.waveT >= 0.6) { r.waveT = 0; const w = r.def.waves[r.waveIdx]; r.waveIdx++; spawnWave(w); toast('성채의 그림자가 몰려든다 · <b>증원 웨이브 ' + r.waveIdx + '/' + r.def.waves.length + '</b>', 1.7); } }
      else r.waveT = 0;
    }
    if (r.kind === 'challenge' && r.challenge && !r.challenge.done) {
      const ch = r.challenge, def = r.def.challenge;
      if (ch.grace > 0) ch.grace -= dt;
      else {
        ch.t += dt;
        while (ch.idx < def.waves.length && ch.t >= def.waves[ch.idx].t) { spawnWave(def.waves[ch.idx].list); ch.idx++; toast('생존 웨이브 <b>' + ch.idx + '/' + def.waves.length + '</b>', 1.3); }
        if (ch.t >= ch.duration) {
          ch.done = true; r.exitOpen = true;
          for (const e of G.enemies.slice()) if (!e.dead) { e.dead = true; e.deadT = 0; addParticles(e.x, e.y - e.h * 0.5, 14, ['#e0464e', '#ff9c7a', '#ffffff'], { spMax: 170, lifeMax: 0.5 }); }
          G.projs = []; G.hazards = [];
          challengeRewards();
        }
      }
    }
  }
  function challengeRewards() {
    const act = G.room.act || 1; const items = [];
    const fr = Math.round((22 + act * 8) * greedMul()); meta.ash += fr; P.fragments += fr; items.push({ kind: 'ash', n: fr });
    const bs = gainBloodstone(2);
    P.souls += Math.round((40 + act * 10) * greedMul());
    const rid = rollRelicReward(0.55);   // v1.4.7 — 보상 유물은 발견 풀 + 미발견 신규 확률 (v1.4.8: 보유 유물 제외 · 남는 유물 없으면 파편 대체)
    items.push(rid != null ? { kind: 'relic', id: rid } : (() => { const n = relicDupAsh(); meta.ash += n; P.fragments += n; return { kind: 'ash', n: n, dupFallback: true }; })());
    saveMeta();
    sfx('soul_free'); flash('#8ff5ea', 0.12); shake(5, 0.3);
    toast('생존 성공! 파편 +' + fr + ' · 혈석 +' + bs + ' · SOULS +' + (40 + act * 10), 2.4);
    panelLoot(items);
  }
  function transitionTo(fn, dur) {
    if (G.transition) return;
    G.transition = { t: 0, dur: dur || 0.55, fn, done: false };
    fadeEl.classList.add('on');
  }

  // ---------------------------------------------------------- update: strikes / hazards / projectiles / fx
  function updateStrikes(dt) {
    for (const s of G.strikes) {
      s.t += dt;
      if (s.delay && s.t < s.delay) continue;
      if (s.follow) { s.x = P.x + (s.followDx || 0) - s.w / 2; s.y = P.y + (s.followDy || -18) - s.h / 2; }
      if (!s.noHit) {
        const box = cx(s.x, s.y, s.w, s.h);
        for (const e of G.enemies) {
          if (e.dead || s.hitSet.has(e)) continue;
          if (overlap(box, enemyRect(e))) {
            s.hitSet.add(e);
            hitEnemy(e, s.mult, { heavy: s.heavy, tag: s.tag, bleed: s.bleed, burn: s.burn, crit: s.crit, ranged: s.ranged, stun: s.stun, slow: s.slow });
            if (s.onHit) s.onHit(e);
            if (!s.follow) break;
          }
        }
        if (G.boss && !G.boss.dead && !s.hitSet.has(G.boss) && overlap(box, bossRect())) {
          s.hitSet.add(G.boss);
          hitEnemy(G.boss, s.mult, { heavy: s.heavy, tag: s.tag, bleed: s.bleed, burn: s.burn, crit: s.crit, ranged: s.ranged, stun: s.stun, slow: s.slow });
          if (s.onHit) s.onHit(G.boss);
        }
        // v1.1.0: blade strikes chip secret walls and shatter crates / jars
        for (const w of (G.room.secretWalls || [])) {
          if (w.broken || s.hitSet.has(w)) continue;
          if (overlap(box, cx(w.x, w.y - w.h, w.w, w.h))) { s.hitSet.add(w); damageSecretWall(w, s.tag); if (!s.follow) break; }
        }
        for (const c of (G.room.crates || [])) {
          if (c.dead || s.hitSet.has(c)) continue;
          if (overlap(box, crateRect(c))) { s.hitSet.add(c); breakCrate(c); if (!s.follow) break; }
        }
      }
      s.life -= dt;
    }
    G.strikes = G.strikes.filter(s => s.life > 0);
  }

  function updateHazards(dt) {
    for (const h of G.hazards) {
      h.t += dt;
      if (h.state === 'warn' && h.t >= h.delay) {
        h.state = 'active'; h.t = 0;
        if (h.fxOnTrigger) h.fxOnTrigger(h);
      }
      if (h.state === 'active') {
        let box;
        if (h.shape === 'circle') box = cx(h.cx - h.r, h.cy - h.r, h.r * 2, h.r * 2);
        else box = cx(h.x, h.y, h.w, h.h);
        if (h.noDamage) { /* telegraph only */ }
        else if (h.team === 'player') {
          for (const e of G.enemies) if (!e.dead && overlap(box, enemyRect(e)) && !h.hitSet.has(e)) {
            h.hitSet.add(e); hitEnemy(e, h.mult, { heavy: h.heavy, tag: 'fx', burn: h.burn });
          }
          if (G.boss && !G.boss.dead && overlap(box, bossRect()) && !h.hitSet.has(G.boss)) { h.hitSet.add(G.boss); hitEnemy(G.boss, h.mult, { heavy: h.heavy, tag: 'fx' }); }
        } else {
          if (h.t <= 0.1 && overlap(box, playerRect()) && !h.hitSet.has('p')) { h.hitSet.add('p'); hurtPlayer(h.dmg, h.cx != null ? h.cx : h.x + h.w / 2, h); }
        }
        if (h.t >= h.active) { h.state = 'done'; }
      }
    }
    G.hazards = G.hazards.filter(h => h.state !== 'done');
  }

  function resolvePlayerProjHit(p, e, isBossTarget) {
    if (e.dead) return;
    hitEnemy(e, p.dmgMult, { heavy: p.heavy, tag: p.tag || 'atk', ranged: p.ranged !== false, crit: p.crit, burn: p.burn || 0, bleed: p.bleed || 0, stun: p.stun || 0, slow: p.slow || 0 });
    if (p.kind === 'arrow' && p.crit && !e.dead) {
      // full-charge arrow sticks in the target and quivers for a moment
      addFx({ type: 'stuckArrow', e, ox: rand(-5, 5), oy: rand(-12, 2), t: 0, life: 0.9, color: p.color || '#8ff5ea', rot: rand(-0.3, 0.3) });
      e.stuckT = Math.max(e.stuckT || 0, 0.45);
    }
    if (p.onHit) p.onHit(e);
    if (p.pierce > 0) { p.pierce--; } else { p.dead = true; }
  }

  function updateProjs(dt) {
    for (const p of G.projs) {
      if (p.dead) continue;
      p.t += dt;
      p.vy += (p.grav || 0) * dt;
      // v1.2.0 — homing wraith orbs (w12 Q): steer toward the nearest living enemy / boss
      if (p.homing && p.team === 'player') {
        let tgt = null, bd = 1e9;
        for (const e of G.enemies) if (!e.dead) { const d2 = (e.x - p.x) ** 2 + (e.y - e.h * 0.5 - p.y) ** 2; if (d2 < bd) { bd = d2; tgt = e; } }
        if (G.boss && !G.boss.dead) { const d2 = (G.boss.x - p.x) ** 2 + (G.boss.y - G.boss.h * 0.5 - p.y) ** 2; if (d2 < bd) { bd = d2; tgt = G.boss; } }
        if (tgt) {
          const ty = tgt.isBoss ? tgt.y - tgt.h * 0.5 : tgt.y - tgt.h * 0.5;
          const want = Math.atan2(ty - p.y, tgt.x - p.x);
          const cur = Math.atan2(p.vy, p.vx);
          let da = want - cur; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
          const turn = clamp(da, -7.5 * dt, 7.5 * dt);
          const sp = Math.hypot(p.vx, p.vy) || 300;
          p.vx = Math.cos(cur + turn) * sp; p.vy = Math.sin(cur + turn) * sp;
        }
      }
      const px = p.x, py = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'orb' || p.kind === 'wave' || p.kind === 'sword' || p.kind === 'fire') {
        if (p.kind === 'orb' || p.kind === 'fire') p.rot += dt * 6;
      }
      if (p.kind === 'arrow') p.rot = Math.atan2(p.vy, p.vx);
      // player arrows shed a dot trail (denser + brighter on full charge)
      if (p.kind === 'arrow' && p.team === 'player') {
        p.sparkT = (p.sparkT || 0) + dt;
        if (p.sparkT > (p.crit ? 0.022 : 0.05)) {
          p.sparkT = 0;
          addParticles(p.x - Math.sign(p.vx) * (p.crit ? 10 : 6), p.y + rand(-2, 2), 1, p.evoT >= 2 && p.color ? [p.color, '#ffffff'] : p.crit ? ['#8ff5ea', '#ffffff', '#bffcff'] : ['#e8e2c0'], { spMax: 16, lifeMax: 0.26, size: p.crit ? 2 : 1, g: 10 });
        }
      }
      // bounds: room walls & ceiling stop projectiles (rain arrows spawn above the ceiling and only die moving up / hitting floor)
      const prw = roomWalls(G.room), pceil = roomCeil(G.room);
      if (p.x < prw.minX - 2 || p.x > prw.maxX + 2 || p.y > G.room.floorY + 10) p.dead = true;
      if (p.vy < 0 && p.y - (p.r || 4) < pceil) p.dead = true;
      if (p.t > p.life) p.dead = true;
      // v1.4.9 — 활에서 날아간 화살(flat)은 활 화살대 높이(≈44px)로 날아간다: 아래쪽으로 26px 넓은 명중 띠를 둬
      //   낮은 적·2층 발판 위 적도 예전(화살 y = P.y-20)과 똑같이 맞는다
      const box = (p.kind === 'arrow' && p.team === 'player' && p.flat) ? cx(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2 + 26) : cx(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      if (p.team === 'player') {
        for (const e of G.enemies) {
          if (e.dead || p.hitSet.has(e)) continue;
          if (overlap(box, enemyRect(e))) { p.hitSet.add(e); resolvePlayerProjHit(p, e); }
        }
        if (G.boss && !G.boss.dead && !p.hitSet.has(G.boss) && overlap(box, bossRect())) { p.hitSet.add(G.boss); resolvePlayerProjHit(p, G.boss, true); }
        // v1.4.14 — 원거리 투사체(활 화살·화살비·총탄 등)도 비밀벽·상자/항아리를 부순다 (근접 검격 updateStrikes 와 같은 규칙)
        //   관통이 없는 화살은 명중 즉시 소멸, 관통 화살(pierce>0)은 hitSet 으로 같은 대상 중복 타격을 막고 계속 날아간다
        for (const w of (G.room.secretWalls || [])) {
          if (w.broken || p.hitSet.has(w)) continue;
          if (overlap(box, cx(w.x, w.y - w.h, w.w, w.h))) {
            p.hitSet.add(w);
            damageSecretWall(w, p.tag || 'atk');
            addParticles(p.x, p.y, 4, ['#c9d4d8', '#5d6a72', '#8ff5ea'], { spMax: 90, lifeMax: 0.25, size: 2 });
            if (!(p.pierce > 0)) { p.dead = true; break; }
          }
        }
        if (!p.dead) for (const c of (G.room.crates || [])) {
          if (c.dead || p.hitSet.has(c)) continue;
          if (overlap(box, crateRect(c))) {
            p.hitSet.add(c);
            breakCrate(c);
            if (!(p.pierce > 0)) { p.dead = true; break; }
          }
        }
        // rain arrows hit ground (v1.4.2 T3 blood-moon rain: impact burst)
        if (!p.dead && p.kind === 'arrow' && p.vy > 0 && p.y > G.room.floorY - 2) {
          p.dead = true;
          addParticles(p.x, G.room.floorY - 2, 3, [p.color || '#8ff5ea', '#ffffff'], { spMax: 60 });
          if (p.giant && !p.boomed) {
            // v1.4.7 w4 Q — 관통 대화살 착지: 청록 월식 충격파 폭발 + 광역 둔화
            p.boomed = true;
            const t4 = weaponTier('w4'), gy = G.room.floorY, gx = clamp(p.x, 40, G.room.w - 40);
            addStrike({ x: gx - 92, y: gy - 86, w: 184, h: 86, mult: 1.4, kb: 150, tag: 'q', heavy: true, slow: 2.2, life: 0.12 });
            fxOnBox(w4Tone('fx_enemy_slam', t4), { x: gx - 92, y: gy - 52, w: 184, h: 72 }, { dir: 1, rot: 0, life: 0.36 });
            addSheetFx(w4Tone('fx_q_wave', t4), gx, gy - 44, { w: 210, dir: 1, rot: Math.PI / 2, life: 0.28, alpha: 0.85 });
            addSheetFx(w4Tone('fx_enemy_hit', t4), gx, gy - 24, { w: 128, h: 128, life: 0.28, alpha: 0.85 });
            addParticles(gx, gy - 10, 26, ['#4de3d2', '#8ff5ea', '#ffffff', '#dff0ff'], { spMax: 260, up: 90, g: 380, lifeMax: 0.6, size: 2 });
            shake(7, 0.32); flash('#8ff5ea', 0.08); sfx('boom');
          } else if (p.boom && !p.boomed) { p.boomed = true; evoBurst(p.x, G.room.floorY - 16, 52, 0.42, evoAccent('w4'), 'q', { kb: 60, strike: { heavy: false, slow: 1.2, life: 0.08 } }); }
        }
      } else {
        if (!p.hitSet.has('p') && !P.dead && overlap(box, playerRect())) {
          p.hitSet.add('p');
          // w3/w5 반격 태세: 날아온 적 탄을 튕겨내 아군 탄으로 되돌려 보낸다
          if (P.riposteT > 0 || P.parryT > 0) {
            if (P.riposteT > 0) { P.riposteT = 0; riposteTrigger(); }
            else { P.parryT = 0; w3CounterAttack(); }
            p.team = 'player'; p.vx = -p.vx * 1.15; p.vy = -p.vy * 1.15; p.dmgMult = 1.5; p.hitSet = new Set();
            p.crit = true; p.heavy = true; p.ranged = true; p.tag = 'q'; p.t = 0; p.life = Math.max(p.life, 1.2); p.deflected = true;
            sfx('parry'); addText(P.x, P.y - 48, '패리!', '#b6f0ff', 11);
            continue;
          }
          hurtPlayer(Math.round(atkPower() * p.dmgMult * 1.3 + 4), p.x - p.vx * 0.1);
          enemyHitFx(p.x, p.y, p.kind === 'wave' ? 48 : (p.kind === 'sword' ? 42 : 32), p.color, 0.24);
          if (p.kind !== 'wave') p.dead = true;
        }
        if (p.kind === 'wave' && p.y > G.room.floorY + 6) p.dead = true;
      }
      // enemy projectile fizzling out (wall / floor / lifetime): a small cursed dot burst at the impact point
      if (p.dead && p.team === 'enemy' && !p.fxDone && (p.kind === 'orb' || p.kind === 'fire' || p.kind === 'bolt' || p.kind === 'sword')) {
        p.fxDone = true;
        enemyHitFx(p.x, clamp(p.y, 20, G.room.floorY - 4), p.kind === 'sword' ? 44 : (p.kind === 'bolt' ? 28 : 22), p.color, 0.18);
      }
    }
    G.projs = G.projs.filter(p => !p.dead);
  }

  function updateRains(dt) {
    for (const r of G.rains) {
      r.t += dt;
      if (!r.spawned && r.t >= r.delay) {
        r.spawned = true;
        if (r.team === 'player') {
          addProj({ x: r.x, y: -12, vx: 0, vy: r.speed || 470, dmgMult: r.mult, team: 'player', kind: 'arrow', pierce: r.pierce != null ? r.pierce : 1, r: 6, color: r.color || '#8ff5ea', life: 1.4, ranged: true, rot: Math.PI / 2, slow: r.slow || 0, tag: r.tag || 'atk', boom: !!r.boom, evo: r.boom ? 3 : 0, evoT: r.evoT || 0, bright: !!r.bright });
        } else {
          addProj({ x: r.x, y: -16, vx: 0, vy: 440, dmgMult: r.mult, team: 'enemy', kind: 'sword', r: 12, color: '#ff5a4a', life: 1.4, rot: Math.PI / 2, scale: 1.1 });
          addParticles(r.x, G.room.floorY - 4, 6, ['#ff8a5a', '#ffffff'], { spMax: 110 });
        }
      }
    }
    G.rains = G.rains.filter(r => !r.spawned || (r.t < r.delay + 1.4));
  }

  function updateFx(dt) {
    for (const f of G.fx) { f.t = (f.t || 0) + dt; }
    G.fx = G.fx.filter(f => (f.t || 0) < f.life + (f.delay || 0));
    for (const p of G.particles) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    G.particles = G.particles.filter(p => p.t < p.life);
    for (const t of G.texts) { t.t += dt; t.y += t.vy * dt; t.x += t.vx * dt; t.vy *= 0.94; }
    G.texts = G.texts.filter(t => t.t < t.life);
  }

  function updateTimers(dt) {
    if (!G.timers.length) return;
    const due = [];
    for (const tm of G.timers) { tm.t -= dt; if (tm.t <= 0) due.push(tm); }
    if (due.length) { G.timers = G.timers.filter(t => t.t > 0); for (const tm of due) { try { tm.fn(); } catch (e) { console.warn(e); } } }
  }

  // ---------------------------------------------------------- enemy update
  function statusTick(e, dt) {
    if (e.flash > 0) e.flash -= dt;
    if (e.stun > 0) e.stun -= dt;
    if ((e.slowT || 0) > 0) e.slowT -= dt;
    if (e.bleedT > 0) {
      e.bleedT -= dt;
      if (e.bleedT <= 0) e.bleed = 0;
    }
    if (e.burnT > 0) {
      e.burnT -= dt;
      e.burnTick -= dt;
      if (e.burnTick <= 0) {
        e.burnTick = 0.5;
        if (e.burn > 0) {
          const dmg = Math.round((e.burn * 1.4 * (hasEngrave('flame') ? 1.3 : 1) + (tagTier('flame') >= 6 ? 2 : 0)) * (atkPower() / 10) * (1 + skVal('burnDmgPct')));
          e.hp -= dmg;
          // v1.4.19 — 선명한 화상 피해 숫자(주황-금색 · 미니 불꽃 아이콘) + 작은 도트 불꽃 버스트 + 위로 튀는 불티
          addText(e.x + rand(-6, 6), e.y - e.h - 4, '' + dmg, '#ffcf3a', 11, false, 'burn');
          addFx({ type: 'burnBurst', x: e.x, y: e.y - e.h * 0.5, life: 0.34, stacks: clamp(e.burn, 1, 8), seed: Math.random() * 50, hh: e.h });
          addParticles(e.x + rand(-8, 8), e.y - e.h * (0.3 + Math.random() * 0.4), 5, ['#ffd23c', '#ff8a2a', '#ff4d1c', '#fff2a0'], { spMax: 46, up: 52, g: -90, lifeMin: 0.28, lifeMax: 0.6, size: 2 });
          if (hasRelic(19)) gainAwake(2);
          if (tagTier('flame') >= 6) gainAwake(1);
          if (e.hp <= 0) { if (e.isBoss) onBossDefeated(e); else killEnemy(e); }
        }
      }
    }
    if (e.burnT <= 0) e.burn = 0;
  }

  // ---- wall bounce & bowling (strong knockback slams enemies into the room walls; the rebound bowls into other enemies)
  function wallBounceEnemy(e, hitV) {
    if (e.dead) return;
    const dirIn = sign(e.vx) || 1;
    e.wallHitT = 0.35; e.bounceT = 0.55;
    const dmg = Math.max(2, Math.round(atkPower() * clamp(hitV / 170, 0.75, 2.2)));
    e.hp -= dmg; e.flash = 0.12; e.stun = Math.max(e.stun, 0.6);
    addText(e.x, e.y - e.h - 12, '벽 충돌 ' + dmg, '#ffb46a', 10, false);
    addParticles(e.x - dirIn * 4, e.y - e.h * 0.5, 12, ['#c9d4d8', '#8b9aa0', '#ffffff', '#ffb46a'], { spMax: 170, vx: -dirIn * 60, lifeMax: 0.45 });
    addSheetFx('fx_hit', e.x - dirIn * 6, e.y - e.h * 0.5, { w: 50, life: 0.24, rot: rand(-0.3, 0.3) });
    shake(2.6, 0.12); sfx('hit');
    e.vx = -dirIn * Math.max(150, Math.min(270, hitV * 0.5));   // rebounds off the wall
    if (e.hp <= 0) { killEnemy(e); }
  }
  function enemyBowl(e) {
    for (const o of G.enemies) {
      if (o === e || o.dead) continue;
      if (Math.abs(o.x - e.x) < (e.w + o.w) / 2 + 4 && Math.abs((o.y - o.h * 0.5) - (e.y - e.h * 0.5)) < 46) {
        if ((o.bowlCd || 0) > 0) continue;
        o.bowlCd = 0.6;
        const dmg = Math.max(2, Math.round(atkPower() * 0.9));
        o.hp -= dmg; o.flash = 0.1; o.stun = Math.max(o.stun, 0.6);
        const kd = sign(e.vx) || sign(o.x - e.x) || 1;
        o.vx += kd * 190;
        addText(o.x, o.y - o.h - 12, '연쇄 ' + dmg, '#ffd76a', 10, false);
        addParticles((e.x + o.x) / 2, o.y - o.h * 0.5, 10, ['#ffd76a', '#ffffff', '#ff9c7a'], { spMax: 150, lifeMax: 0.35 });
        addSheetFx('fx_hit', (e.x + o.x) / 2, o.y - o.h * 0.5, { w: 46, life: 0.22 });
        sfx('hit');
        e.vx *= 0.55; e.bounceT = Math.max(e.bounceT, 0.18);
        if (o.hp <= 0) killEnemy(o);
      }
    }
  }
  // v1.4.13b — 발판에 붙은 몹(e.perched)은 자기 발판 밖으로 나가지 못한다: x 는 발판 안(양끝 8px 여유)으로, y 는 발판 윗면(걸어 다니는 면)으로 매 프레임 고정.
  //   perchPlat 이 비어 있는 발판 몹은 아래 발판을 다시 찾아 붙이고, 정말 발판이 없으면 바닥으로 내린다(허공에 두지 않는다).
  function clampToPerch(e) {
    if (e.fly || !e.perched) return;
    let pp = e.perchPlat;
    if (!pp || Math.abs(pp.y - e.y) > 0.6) {
      const plats = (G.room && G.room.platforms) || [];
      pp = e.perchPlat = plats.find(p => Math.abs(p.y - e.y) < 0.6 && e.x >= p.x - 2 && e.x <= p.x + p.w + 2) || null;
    }
    if (pp) { e.x = clamp(e.x, pp.x + 8, pp.x + pp.w - 8); e.groundY = pp.y; e.y = pp.y; }
    else { e.perched = false; e.groundY = null; e.y = G.room ? G.room.floorY : e.y; }
  }
  function enemySlide(e, dt) {
    if ((e.wallHitT || 0) > 0) e.wallHitT -= dt;
    if ((e.bowlCd || 0) > 0) e.bowlCd -= dt;
    if ((e.bounceT || 0) > 0) e.bounceT -= dt;
    const ePrevX = e.x;
    e.x += e.vx * dt;
    const erw = roomWalls(G.room), ehw = Math.max(8, (e.w || 16) / 2);
    // locked iron portcullis blocks enemies too (when the lever opens it, both sides connect again)
    if (G.room.gates) for (const g of G.room.gates) {
      if (g.open) continue;
      const gl = g.x - g.w / 2 - ehw, gr = g.x + g.w / 2 + ehw;
      const inside = e.x > gl && e.x < gr;
      const crossed = (ePrevX <= g.x && e.x >= g.x) || (ePrevX >= g.x && e.x <= g.x);
      if (inside || crossed) { const side = ePrevX <= g.x ? -1 : 1; e.x = side < 0 ? gl : gr; if ((side < 0 && e.vx > 0) || (side > 0 && e.vx < 0)) e.vx = 0; }
    }
    const minX = erw.minX + ehw, maxX = erw.maxX - ehw;
    if (e.x <= minX || e.x >= maxX) {
      const hitV = Math.abs(e.vx);
      e.x = clamp(e.x, minX, maxX);
      if (!e.fly && hitV >= 105 && (e.wallHitT || 0) <= 0 && !e.dead) wallBounceEnemy(e, hitV);
      else if (hitV < 105) e.vx = 0;
      if (e.dead) return;
    }
    if (Math.abs(e.vx) > 85) enemyBowl(e);
    e.vx *= Math.pow(Math.abs(e.vx) > 90 ? 0.1 : 0.02, dt);
  }

  // ---------------------------------------------------------- v1.3.0 enemy attack moves (2종/몬스터 · 전조 + 도트 FX)
  // 전조(prep)는 wind 시작 시 픽셀 점선/룬 원 hazard 로 미리 깔리고, 모션마다 도트 시트 FX 가 터진다 (벡터 도형 없음).
  function enemySlashBox(e, reach, h) { return cx(e.dir > 0 ? e.x + 2 : e.x - 2 - reach, e.y - (h || e.h), reach, h || e.h); }
  function enemySlashHit(e, dmg, reach, mult, flip) {
    const box = enemySlashBox(e, reach);
    if (overlap(box, playerRect())) hurtPlayer(Math.round(dmg * (mult == null ? 1 : mult)), e.x);
    fxOnBox('fx_enemy_slash', { x: box.x - 6, y: box.y - 8, w: box.w + 16, h: box.h + 14 }, { dir: e.dir, flipY: !!flip, rot: e.dir * 0.05, life: 0.24 });
    sfx('slash');
  }
  function enemyBoxHurt(e, box, dmg, mult) { if (overlap(box, playerRect())) hurtPlayer(Math.round(dmg * (mult == null ? 1 : mult)), e.x); }
  const EM = {
    // ---- 익사한 구울: 2단 할퀴기 / 도약 물기 ----
    claw2: { w: 0.36, cd: [1.05, 1.75], range: 78, ady: 70, act: 0.46,
      fire(e, dmg) {
        enemySlashHit(e, dmg, 56, 0.85, false);
        e.vx += e.dir * 110;
        addTimer(0.15, () => { if (e.dead || e.stun > 0) return; enemySlashHit(e, dmg, 68, 1.1, true); e.vx += e.dir * 90; });
      } },
    leap_bite: { w: 0.46, cd: [2.3, 3.1], range: 150, ady: 110, act: 0.62,
      fire(e, dmg) {
        e.mvx = e.dir * 300; e.vy = -330; e.leapHit = false;
        fxOnBox('fx_enemy_slash', cx(e.x + e.dir * 26, e.y - e.h, e.w + 46, e.h), { dir: e.dir, rot: e.dir * 0.1, life: 0.26 });
        addParticles(e.x, e.y - 2, 6, ['#a9c2c9', '#ffffff', '#ff8a7a'], { spMax: 90, up: 26, lifeMax: 0.3 });
        sfx('slash');
      },
      tick(e, dt, dmg) {
        e.x = clamp(e.x + e.mvx * dt, 30, G.room.w - 30); e.mvx *= 0.985;
        const box = cx(e.x - e.w / 2 - 4, e.y - e.h, e.w + 14, e.h);
        if (!e.leapHit && e.vy > 0 && overlap(box, playerRect())) { e.leapHit = true; hurtPlayer(Math.round(dmg * 1.15), e.x); fxOnBox('fx_enemy_slash', { x: box.x, y: box.y, w: box.w + 10, h: box.h }, { dir: e.dir, flipY: true, life: 0.22 }); }
        const gY = e.groundY != null ? e.groundY : G.room.floorY;
        if (e.vy >= 0 && e.y >= gY - 0.6) { e.leapHit = false; e.vy = 0; e.mvx = 0; e.atkT = Math.min(e.atkT, 0.06); addParticles(e.x, gY - 2, 5, ['#a9c2c9', '#ffffff'], { spMax: 70, up: 14, lifeMax: 0.25 }); }
      } },
    // ---- 쇠사슬 죄수: 사슬 채찍 / 철구 내려찍기 ----
    chain_whip: { w: 0.44, cd: [1.5, 2.3], range: 132, ady: 80, act: 0.44, tele: 'rect',
      prep(e, dmg, windT) {
        const box = cx(e.dir > 0 ? e.x + 2 : e.x - 2 - 126, e.y - e.h * 0.80, 126, 32);
        addHazard({ x: box.x, y: box.y, w: box.w, h: box.h, delay: windT, active: 0.14, dmg: Math.round(dmg * 0.95), color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: (h) => { fxOnBox('fx_whip_lash', { x: h.x - 8, y: h.y - h.h * 0.9, w: h.w + 16, h: h.h * 2.8 }, { dir: e.dir, life: 0.3 }); sfx('slash'); } });
        e._prepped = true;
      },
      fire(e, dmg) {
        if (e._prepped) { e._prepped = false; return; }
        EM.chain_whip.prep(e, dmg, 0.07);
      } },
    ball_slam: { w: 0.56, cd: [2.1, 3.0], range: 112, ady: 80, act: 0.50, tele: 'circle',
      prep(e, dmg, windT) {
        const tx = clamp(P.x, Math.max(30, e.x - 100), Math.min(G.room.w - 30, e.x + 100)), ty = e.y;
        addHazard({ shape: 'circle', cx: tx, cy: ty - 22, r: 42, delay: windT, active: 0.14, dmg: Math.round(dmg * 1.1), color: '#ff5a4a', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: (h) => { fxOnBox('fx_enemy_slam', { x: h.cx - 52, y: ty - 64, w: 104, h: 64 }, { dir: 1, life: 0.34 }); addParticles(h.cx, ty - 3, 8, ['#ff6a5a', '#3a2a2a', '#c9b0a0'], { spMax: 130, up: 40, lifeMax: 0.36 }); shake(2.6, 0.12); sfx('clang'); } });
        e._prepped = true;
      },
      fire(e, dmg) { if (e._prepped) { e._prepped = false; return; } EM.ball_slam.prep(e, dmg, 0.08); } },
    // ---- 광신도 기사: 대검 강타 / 돌진 베기 ----
    heavy_slam: { w: 0.50, cd: [1.45, 2.25], range: 74, ady: 80, act: 0.42,
      fire(e, dmg) {
        const reach = 66, box = enemySlashBox(e, reach);
        enemyBoxHurt(e, box, dmg, 1.1);
        fxOnBox('fx_enemy_slam', cx(e.x + e.dir * (reach * 0.40), e.y - reach * 0.74, reach * 1.3, reach * 0.74), { dir: e.dir, life: 0.34 });
        addParticles(e.x + e.dir * reach * 0.4, e.y - 3, 6, ['#ff6a5a', '#3a2a2a', '#c9b0a0'], { spMax: 110, up: 40, lifeMax: 0.35 });
        shake(2.2, 0.1); sfx('clang');
      } },
    charge_slash: { w: 0.46, cd: [2.2, 3.2], range: 270, ady: 90, act: 0.40, tele: 'line',
      prep(e, dmg, windT) {
        const dir = e.dir, len = 250;
        addHazard({ x: dir > 0 ? e.x : e.x - len, y: e.y - e.h * 0.85, w: len, h: 26, delay: windT, active: 0.3, dmg: 0, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), noDamage: true });
        e._prepped = true;
      },
      fire(e, dmg) {
        e._prepped = false; e.mvx = e.dir * 300; e.hitP = false; e.chargeFxT = 0;
        fxOnBox('fx_enemy_slash', { x: e.x + (e.dir > 0 ? 6 : -76), y: e.y - e.h, w: 74, h: e.h }, { dir: e.dir, life: 0.24 });
        sfx('slash');
      },
      tick(e, dt, dmg) {
        e.x = clamp(e.x + e.mvx * dt, 30, G.room.w - 30); e.mvx *= 0.986;
        const box = cx(e.x - e.w / 2 - 4, e.y - e.h, e.w + 14, e.h);
        if (!e.hitP && overlap(box, playerRect())) { e.hitP = true; hurtPlayer(Math.round(dmg * 0.95), e.x); }
        e.chargeFxT = (e.chargeFxT || 0) - dt;
        if (e.chargeFxT <= 0) { e.chargeFxT = 0.09; fxOnBox('fx_enemy_slash', { x: e.x - e.dir * 12 - 36, y: e.y - e.h * 0.92, w: 72, h: e.h * 0.92 }, { dir: e.dir, flipY: true, life: 0.18, alpha: 0.6 }); }
      } },
    // ---- 진홍 눈알 망령: 뼈창 사격 / 3연 분열탄 ----
    bolt_shot: { w: 0.40, cd: [1.25, 2.0], range: 260, ady: 260, act: 0.3,
      fire(e, dmg) { fireOrb(e.x + e.dir * 6, e.y - e.h * 0.5, P.x, P.y - 16, 175, 0.7, { kind: 'bolt', color: '#ff5a4a', r: 6 }); sfx('slash'); } },
    tri_orb: { w: 0.50, cd: [1.95, 2.85], range: 250, ady: 260, act: 0.3,
      fire(e, dmg) {
        const a0 = Math.atan2((P.y - 16) - (e.y - e.h * 0.5), P.x - e.x);
        for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.26; addProj({ x: e.x + Math.cos(a) * 10, y: e.y - e.h * 0.5 + Math.sin(a) * 10, vx: Math.cos(a) * 155, vy: Math.sin(a) * 155, dmgMult: 0.62, team: 'enemy', kind: 'orb', r: 6, color: '#ff5a4a', life: 3.0 }); }
        sfx('slash');
      } },
    // ---- 핏빛 사냥개: 물기 돌진 / 2연 할퀴기 ----
    lunge_bite: { w: 0.32, cd: [0.95, 1.6], range: 142, ady: 90, act: 0.32,
      fire(e, dmg) {
        e.mvx = e.dir * 320; e.hitP = false;
        fxOnBox('fx_enemy_slash', cx(e.x + e.dir * (e.w * 0.55), e.y - e.h * 1.0, e.w + 42, e.h * 1.05), { dir: e.dir, rot: e.dir * 0.06, life: 0.22 });
        sfx('slash');
      },
      tick(e, dt, dmg) {
        e.x = clamp(e.x + e.mvx * dt, 30, G.room.w - 30); e.mvx *= 0.92;
        const box = cx(e.x - e.w / 2, e.y - e.h, e.w + 6, e.h);
        if (!e.hitP && overlap(box, playerRect())) { e.hitP = true; hurtPlayer(Math.round(dmg * 0.95), e.x); }
      } },
    claw_dash: { w: 0.34, cd: [1.55, 2.3], range: 128, ady: 80, act: 0.36,
      fire(e, dmg) {
        enemySlashHit(e, dmg, 58, 0.8, false); e.mvx = e.dir * 190;
        addTimer(0.17, () => { if (e.dead || e.stun > 0) return; enemySlashHit(e, dmg, 66, 1.05, true); e.mvx = e.dir * 150; });
      },
      tick(e, dt) { e.x = clamp(e.x + e.mvx * dt, 30, G.room.w - 30); e.mvx *= 0.94; } },
    // ---- 촛불 사제: 촛불 마력탄 / 화염 장판 ----
    candle_volley: { w: 0.44, cd: [1.55, 2.35], range: 260, ady: 260, act: 0.36,
      fire(e, dmg) { for (let i = 0; i < 2; i++) addTimer(i * 0.18, () => { if (e.dead || P.dead) return; fireOrb(e.x + e.dir * 8, e.y - e.h * 0.6, P.x, P.y - 18, 190, 0.85, { kind: 'orb', color: '#ff9a4a', r: 6 }); }); sfx('slash'); } },
    flame_field: { w: 0.58, cd: [2.7, 3.8], range: 260, ady: 260, act: 0.5, tele: 'circle',
      prep(e, dmg, windT) {
        const tx = clamp(P.x, 30, G.room.w - 30), ty = P.y;
        addHazard({ shape: 'circle', cx: tx, cy: ty - 26, r: 46, delay: windT, active: 0.16, dmg: Math.round(dmg * 0.9), color: '#e9c46a', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe_gold', { x: h.cx - 34, y: ty - 122, w: 68, h: 118 }, { dir: 1, life: 0.42 }); fxOnBox('fx_enemy_hit_gold', { x: h.cx - 34, y: ty - 56, w: 68, h: 68 }, { dir: 1, life: 0.26 }); addParticles(h.cx, ty - 4, 10, ['#ffb46a', '#ffe27a', '#ffffff'], { spMax: 130, up: 36, lifeMax: 0.4 }); shake(2.6, 0.12); sfx('boom'); } });
        e._prepped = true;
      },
      fire(e, dmg) { if (e._prepped) { e._prepped = false; return; } EM.flame_field.prep(e, dmg, 0.1); } },
    // ---- 철퇴 간수: 360도 회전 / 지면 분쇄 충격파 ----
    spin_whirl: { w: 0.52, cd: [2.1, 3.0], range: 90, ady: 80, act: 0.64, tele: 'circle',
      prep(e, dmg, windT) {
        for (let k = 0; k < 2; k++) addHazard({ shape: 'circle', cx: e.x, cy: e.y - e.h * 0.45, r: 64, delay: windT + k * 0.30, active: 0.14, dmg: Math.round(dmg * (k ? 1.15 : 0.9)), color: '#ff5a4a', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: () => {
            addSheetFx('fx_whirl', e.x, e.y - e.h * 0.5, { w: 132, life: 0.32, alpha: 0.95 });
            addParticles(e.x, e.y - 6, 8, ['#ff9a7a', '#ffffff', '#8a8a8a'], { spMax: 120, up: 20, lifeMax: 0.3 });
            shake(2.4, 0.1); sfx('clang');
          } });
        e._prepped = true;
      },
      fire(e, dmg) { e._prepped = false; } },
    quake_slam: { w: 0.58, cd: [2.5, 3.5], range: 106, ady: 80, act: 0.46,
      fire(e, dmg) {
        const reach = 76, box = enemySlashBox(e, reach);
        enemyBoxHurt(e, box, dmg, 1.05);
        fxOnBox('fx_enemy_slam', cx(e.x + e.dir * (reach * 0.42), e.y - reach * 0.72, reach * 1.35, reach * 0.72), { dir: e.dir, life: 0.34 });
        addParticles(e.x + e.dir * reach * 0.45, e.y - 3, 8, ['#ff6a5a', '#3a2a2a', '#c9b0a0'], { spMax: 130, up: 46, lifeMax: 0.4 });
        for (const s of [-1, 1]) addProj({ x: e.x + s * 26, y: e.y - 12, vx: s * 190, vy: 0, dmgMult: 0.55, team: 'enemy', kind: 'wave', r: 12, color: '#ff5a4a', life: 0.9 });
        shake(3.2, 0.14); sfx('boom');
      } },
    // ---- 석상 가고일: 급강하 돌진 / 음파탄 ----
    dive_slash: { w: 0.48, cd: [1.7, 2.5], range: 260, ady: 260, act: 0.44, tele: 'line',
      prep(e, dmg, windT) {
        const tx = P.x, ty = P.y - 16;
        const x0 = Math.min(e.x, tx) - 14, y0 = Math.min(e.y - e.h, ty) - 14;
        addHazard({ x: x0, y: y0, w: Math.abs(tx - e.x) + 28, h: Math.abs(ty - (e.y - e.h)) + 28, delay: windT, active: 0.2, dmg: 0, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), noDamage: true });
        e._prepped = true;
      },
      fire(e, dmg) {
        e._prepped = false;
        const a = Math.atan2((P.y - 16) - (e.y - e.h * 0.5), P.x - e.x);
        e.mvx = Math.cos(a) * 340; e.mvy = Math.sin(a) * 340; e.hitP = false;
        fxOnBox('fx_enemy_slash', cx(e.x + e.dir * (e.w * 0.5), e.y - e.h, e.w + 34, e.h), { dir: e.dir, life: 0.22 });
        sfx('slash');
      },
      tick(e, dt, dmg) {
        e.x = clamp(e.x + e.mvx * dt, 30, G.room.w - 30); e.y += e.mvy * dt;
        const box = cx(e.x - e.w / 2, e.y - e.h, e.w + 8, e.h);
        if (!e.hitP && overlap(box, playerRect())) { e.hitP = true; hurtPlayer(Math.round(dmg * 0.95), e.x); }
        const gY = G.room.floorY;
        if (e.y >= gY) {
          e.y = gY; e.mvx = 0; e.mvy = 0; e.hitP = false; e.atkT = Math.min(e.atkT, 0.05);
          addParticles(e.x, gY - 2, 9, ['#c9d4d8', '#ffffff', '#ff8a7a'], { spMax: 120, up: 30, lifeMax: 0.35 });
          fxOnBox('fx_enemy_slam', { x: e.x - 44, y: gY - 52, w: 88, h: 52 }, { dir: 1, life: 0.28 }); shake(2.2, 0.1);
        }
      } },
    sonic_orbs: { w: 0.50, cd: [2.1, 2.95], range: 260, ady: 260, act: 0.34,
      fire(e, dmg) {
        const a0 = Math.atan2((P.y - 16) - (e.y - e.h * 0.5), P.x - e.x);
        for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.30; addProj({ x: e.x + Math.cos(a) * 12, y: e.y - e.h * 0.5 + Math.sin(a) * 12, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, dmgMult: 0.66, team: 'enemy', kind: 'orb', r: 7, color: '#4de3d2', life: 3.0 }); }
        addSheetFx('fx_swap_circle_teal', e.x + e.dir * 10, e.y - e.h * 0.5, { w: 44, life: 0.22 });
        sfx('slash');
      } },
    // ---- 방패 성전사: 방패 돌진 / 도끼창 찌르기 ----
    shield_charge: { w: 0.50, cd: [2.3, 3.3], range: 290, ady: 90, act: 0.44, tele: 'line',
      prep(e, dmg, windT) {
        const dir = e.dir, len = 250;
        addHazard({ x: dir > 0 ? e.x : e.x - len, y: e.y - e.h * 0.85, w: len, h: 30, delay: windT, active: 0.3, dmg: 0, color: '#e9c46a', shape: 'rect', team: 'enemy', hitSet: new Set(), noDamage: true });
        e._prepped = true;
      },
      fire(e, dmg) {
        e._prepped = false; e.mvx = e.dir * 330; e.hitP = false; e.chargeFxT = 0;
        addSheetFx('fx_shield_bash_gold', e.x + e.dir * 26, e.y - e.h * 0.5, { w: 78, dir: e.dir, life: 0.26 });
        sfx('clang');
      },
      tick(e, dt, dmg) {
        e.x = clamp(e.x + e.mvx * dt, 30, G.room.w - 30); e.mvx *= 0.986;
        const box = cx(e.x - e.w / 2 - 4, e.y - e.h, e.w + 14, e.h);
        if (!e.hitP && overlap(box, playerRect())) { e.hitP = true; hurtPlayer(Math.round(dmg * 1.05), e.x); }
        e.chargeFxT = (e.chargeFxT || 0) - dt;
        if (e.chargeFxT <= 0) { e.chargeFxT = 0.08; addParticles(e.x - e.dir * 12, e.y - 4, 3, ['#c9d4d8', '#ffe6a0', '#ffffff'], { spMax: 60, vx: -e.dir * 40, up: 12, lifeMax: 0.26, size: 1 }); }
      } },
    halberd_thrust: { w: 0.44, cd: [1.55, 2.35], range: 136, ady: 80, act: 0.42, tele: 'rect',
      prep(e, dmg, windT) {
        const box = cx(e.dir > 0 ? e.x + 6 : e.x - 6 - 124, e.y - e.h * 0.94, 124, 30);
        addHazard({ x: box.x, y: box.y, w: box.w, h: box.h, delay: windT, active: 0.13, dmg: Math.round(dmg * 1.1), color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: (h) => { fxOnBox('fx_thrust_crimson', { x: h.x - 6, y: h.y - 6, w: h.w + 14, h: h.h + 12 }, { dir: e.dir, life: 0.26 }); sfx('slash'); } });
        e._prepped = true;
      },
      fire(e, dmg) { if (e._prepped) { e._prepped = false; return; } EM.halberd_thrust.prep(e, dmg, 0.06); } },
    // ---- 익사 거머리괴물: 돌진 물기 / 3연 거머리탄 ----
    leech_lunge: { w: 0.36, cd: [1.1, 1.8], range: 150, ady: 80, act: 0.32,
      fire(e, dmg) {
        e.mvx = e.dir * 260; e.hitP = false;
        fxOnBox('fx_enemy_slash', cx(e.x + e.dir * (e.w * 0.55), e.y - e.h * 1.0, e.w + 42, e.h * 1.05), { dir: e.dir, rot: e.dir * 0.06, life: 0.22 });
        fireOrb(e.x + e.dir * 10, e.y - e.h * 0.6, P.x, P.y - 16, 205, 0.8, { kind: 'orb', color: '#4de3d2', r: 6 });
        sfx('slash');
      },
      tick(e, dt, dmg) {
        e.x = clamp(e.x + e.mvx * dt, 30, G.room.w - 30); e.mvx *= 0.92;
        const box = cx(e.x - e.w / 2, e.y - e.h, e.w + 6, e.h);
        if (!e.hitP && overlap(box, playerRect())) { e.hitP = true; hurtPlayer(Math.round(dmg * 0.95), e.x); }
      } },
    spit_tri: { w: 0.42, cd: [1.8, 2.6], range: 215, ady: 200, act: 0.32,
      fire(e, dmg) {
        const a0 = Math.atan2((P.y - 16) - (e.y - e.h * 0.6), P.x - e.x);
        for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.24; addProj({ x: e.x + Math.cos(a) * 12, y: e.y - e.h * 0.6 + Math.sin(a) * 12, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, dmgMult: 0.66, team: 'enemy', kind: 'orb', r: 6, color: '#4de3d2', life: 2.8 }); }
        sfx('slash');
      } },
    // ---- 붉은 실 인형술사: 붉은 실 탄발 / 인형 폭발 ----
    thread_volley: { w: 0.50, cd: [1.7, 2.5], range: 270, ady: 260, act: 0.4,
      fire(e, dmg) {
        for (let i = 0; i < 3; i++) addTimer(i * 0.14, () => { if (e.dead || P.dead) return; fireOrb(e.x + e.dir * 8, e.y - e.h * 0.6, P.x + rand(-14, 14), P.y - 18, 215, 0.72, { kind: 'orb', color: '#ff5a7a', r: 5 }); });
        for (const o of G.enemies) if (o !== e && !o.dead && Math.abs(o.x - e.x) < 240 && (o.buffT || 0) <= 0) {
          o.buffT = 4.5; addFx({ type: 'thread', x1: e.x, y1: e.y - e.h * 0.7, x2: o.x, y2: o.y - o.h * 0.6, life: 0.5 });
        }
        fxOnBox('fx_enemy_slash', cx(e.x + e.dir * 20, e.y - e.h * 0.8, 44, 40), { dir: e.dir, life: 0.2 });
      } },
    puppet_burst: { w: 0.62, cd: [2.9, 3.9], range: 270, ady: 260, act: 0.54, tele: 'circle',
      prep(e, dmg, windT) {
        const tx = clamp(P.x, 30, G.room.w - 30), ty = P.y;
        addHazard({ shape: 'circle', cx: tx, cy: ty - 28, r: 52, delay: windT + 0.1, active: 0.16, dmg: Math.round(dmg * 1.05), color: '#ff5a7a', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: (h) => { addSheetFx('fx_boss_aoe', h.cx, ty - 58, { w: 92, h: 132, life: 0.42 }); fxOnBox('fx_blood_mark', { x: h.cx - 44, y: ty - 60, w: 88, h: 60 }, { dir: 1, life: 0.3 }); addParticles(h.cx, ty - 20, 14, ['#ff5a7a', '#ffb0c0', '#ffffff'], { spMax: 170, up: 30, lifeMax: 0.45 }); shake(3, 0.14); sfx('boom'); } });
        e._prepped = true;
      },
      fire(e, dmg) { if (e._prepped) { e._prepped = false; return; } EM.puppet_burst.prep(e, dmg, 0.1); } },
    // ---- 혈월 사도: 혈월탄 연사 / 혈진 폭발 ----
    blood_volley: { w: 0.42, cd: [1.6, 2.4], range: 270, ady: 260, act: 0.4,
      fire(e, dmg) { for (let i = 0; i < 3; i++) addTimer(i * 0.12, () => { if (e.dead || P.dead) return; fireOrb(e.x + e.dir * 8, e.y - e.h * 0.62, P.x, P.y - 18, 235, 0.78, { kind: 'orb', color: '#ff3a4a', r: 6 }); }); sfx('slash'); } },
    blood_nova: { w: 0.55, cd: [2.6, 3.7], range: 270, ady: 260, act: 0.54, tele: 'circle',
      prep(e, dmg, windT) {
        const px0 = clamp(P.x, 30, G.room.w - 30), py0 = P.y;
        for (let k = 0; k < 2; k++) {
          const tx = clamp(px0 + (k ? (P.vx >= 0 ? 56 : -56) : 0), 30, G.room.w - 30);
          addHazard({ shape: 'circle', cx: tx, cy: py0 - 26, r: 46, delay: windT + k * 0.22, active: 0.16, dmg: Math.round(dmg * (k ? 0.9 : 1.05)), color: '#ff5a4a', team: 'enemy', hitSet: new Set(),
            fxOnTrigger: (h) => { addSheetFx('fx_boss_aoe', h.cx, py0 - 56, { w: 86, h: 124, life: 0.4 }); addParticles(h.cx, py0 - 12, 12, ['#ff3a4a', '#ff9a9a', '#ffffff'], { spMax: 150, up: 30, lifeMax: 0.4 }); shake(3, 0.14); sfx('boom'); } });
        }
        e._prepped = true;
      },
      fire(e, dmg) { if (e._prepped) { e._prepped = false; return; } EM.blood_nova.prep(e, dmg, 0.1); } },
  };

  function updateEnemies(dt) {
    const pRect = playerRect();
    // room-entry grace: enemies stand still and do not tick their attack cooldown for G.roomGraceT (0.85s)
    if (G.roomGraceT > 0) G.roomGraceT = Math.max(0, G.roomGraceT - dt);
    const grace = G.roomGraceT > 0;
    for (const e of G.enemies) {
      if (e.dead) continue;
      if ((e.stopT || 0) > 0) { e.stopT -= dt; continue; }   // per-entity hit stop: only this enemy freezes
      if ((e.stuckT || 0) > 0) e.stuckT -= dt;
      if ((e.guardT || 0) > 0) e.guardT -= dt;
      if ((e.buffT || 0) > 0) e.buffT -= dt;
      statusTick(e, dt);
      if (e.dead) continue;
      if (e.miniBoss) updateMiniBossWaves(e);
      const dx = P.x - e.x, dy = (P.y - 16) - (e.y - e.h / 2);
      const dist = Math.abs(dx), ady = Math.abs(dy);
      const d = e.def;
      // v1.1.0 방패 성전사: 느리게 돈다 — 뒤로 돌아가면 등이 열린다 (뒤잡기 · 하단 찍기 · Q/교대로 가드 파훼)
      if (d.guard) {
        const want = dx < 0 ? -1 : 1;
        if (want !== e.dir) {
          e.turnT = (e.turnT || 0) + dt;
          if (e.turnT >= 0.35 || e.state !== 'idle') { e.dir = want; e.turnT = 0; }
        } else e.turnT = 0;
      } else if (e.state === 'idle' || e.state === 'wind') e.dir = dx < 0 ? -1 : 1;
      const gY = e.groundY != null ? e.groundY : G.room.floorY;
      if (e.stun > 0) { if (!e.fly) { e.vy += 1300 * dt; e.y = Math.min(gY, e.y + e.vy * dt); if (e.y >= gY) e.vy = 0; } e.state = 'idle'; e.move = null; e.mvx = 0; enemySlide(e, dt); clampToPerch(e); continue; }
      const eDmg = Math.round((e.dmg || d.dmg) * ((e.buffT || 0) > 0 ? 1.25 : 1));   // 붉은 실 버프: 피해 +25%
      const eSpd = d.speed * (e.diff ? e.diff.spd : 1) * ((e.buffT || 0) > 0 ? 1.3 : 1) * ((e.slowT || 0) > 0 ? 0.6 : 1);   // w4 Q 화살비 둔화
      e.t += dt; if (!grace) e.cd -= dt;
      if (e.fly) {
        // hover around spawn y, drift toward player tile — except while a gargoyle dive owns its path
        if (!(e.state === 'act' && e.move === 'dive_slash')) {
          e.hoverT = (e.hoverT || 0) + dt;
          const targetY = e.spawnY + Math.sin(e.hoverT * 2) * 12;
          e.y = lerp(e.y, targetY, 0.05);
          const want = clamp(dx, -1, 1) * 40;
          if (dist > 120) e.x += want * dt; else if (dist < 70) e.x -= want * dt;
          e.x = clamp(e.x, 30, G.room.w - 30);
        }
      } else {
        e.vy = (e.vy || 0) + 1300 * dt;
      }
      // ---- state machine (v1.3.0: ENEMY_DEFS[type].moves 중 사거리·높이에 맞는 공격 모션을 골라 전조 → 발동)
      if (e.state === 'idle') {
        if (!e.fly) {
          if (!grace && dist > d.range * 0.85) e.x += e.dir * eSpd * dt;
        }
        if (!grace && e.cd <= 0) {
          const moves = d.moves || [];
          const cands = [];
          for (const id of moves) { const M = EM[id]; if (M && dist <= (M.range || d.range + 40) && ady <= (M.ady || 90)) cands.push(id); }
          let pick = null;
          if (cands.length === 1) pick = cands[0];
          else if (cands.length > 1) { const alt = cands.filter(id => id !== e.lastMove); pick = choice(alt.length ? alt : cands); }
          if (pick) {
            const M = EM[pick];
            e.move = pick; e.lastMove = pick; e.state = 'wind';
            e.windT = (M.w || 0.42) * ((e.buffT || 0) > 0 ? 0.85 : 1);
            e.cd = rand(M.cd[0], M.cd[1]) * (e.diff ? e.diff.cd : 1);
            e._prepped = false; e.hitP = false; e.mvx = 0; e.mvy = 0;
            // v1.3.0 전조: 모든 공격 모션은 선딜 동안 보라색 픽셀 룬 깜박임으로 예고한다 (tele 이동은 지면/직선 영역 예고가 추가로 깔린다)
            addSheetFx('fx_boss_warn_violet', e.x + e.dir * 8, e.y - e.h * 0.55, { w: Math.max(34, e.w + 16), h: Math.max(34, e.h + 8), life: Math.max(0.2, e.windT), alpha: 0.55 });
            if (M.prep) M.prep(e, eDmg, e.windT);
          }
        }
      } else if (e.state === 'wind') {
        e.windT -= dt;
        if (e.windT <= 0) {
          const id = e.move || (d.moves && d.moves[0]) || null;
          const M = id ? EM[id] : null;
          e.state = 'act'; e.atkT = M ? (M.act || 0.34) : 0.34;
          if (M && M.fire) M.fire(e, eDmg);
        }
      } else if (e.state === 'act') {
        e.atkT -= dt;
        const id = e.move || (d.moves && d.moves[0]) || null;
        const M = id ? EM[id] : null;
        if (M && M.tick) M.tick(e, dt, eDmg);
        if (e.atkT <= 0) { e.state = 'idle'; e.move = null; e.hitP = false; e.mvx = 0; e.mvy = 0; e.leapHit = false; }
      }
      // knockback velocity (with wall bounce & bowling)
      enemySlide(e, dt);
      if (e.dead) continue;
      if (!e.fly) e.y = Math.min(gY, e.y + e.vy * dt);
      clampToPerch(e);
    }
    G.enemies = G.enemies.filter(e => !e.dead);
    // corpse fade handled via fx particles; ok
  }


  // ---------------------------------------------------------- boss update
  function bossStrikePlayer(dmg, fromX) { hurtPlayer(dmg, fromX); }

  function bossTelegraphCircle(cx0, cy0, r, delay, dmg, color) {
    addHazard({ shape: 'circle', cx: cx0, cy: cy0, r, delay, active: 0.14, dmg, color: color || '#ff5a4a', team: 'enemy', hitSet: new Set() });
  }

  function updateBoss(dt) {
    const b = G.boss; if (!b) return;
    if (b.dead) { b.deadT += dt; b.alpha = clamp(1 - b.deadT / 1.6, 0, 1); return; }
    if ((b.stopT || 0) > 0) { b.stopT -= dt; return; }   // per-entity hit stop: boss freezes alone
    if ((b.stuckT || 0) > 0) b.stuckT -= dt;
    statusTick(b, dt);
    if (b.poiseCd > 0) b.poiseCd -= dt;
    // poise decays when the boss is left alone for a moment
    if (b.state !== 'stagger' && b.poise > 0) { b.poiseIdleT -= dt; if (b.poiseIdleT <= 0) b.poise = Math.max(0, b.poise - 14 * dt); }
    if (b.lineT > 0) { b.lineT -= dt; }
    if (b.lineQueue && b.lineQueue.length && !b._lineShown) { b._lineShown = true; toast('<i style="color:#d9b0b0;font-size:.85em">' + b.def.name + '</i><br>' + b.lineQueue[0], b.lineT || 2.6); }
    const pRect = playerRect();
    b.dir = P.x < b.x ? -1 : 1;
    if (b.state === 'intro') {
      b.t -= dt;
      if (G.introT > 0) G.introT -= dt;
      if (b.t <= 0) { b.state = 'idle'; }
      return;
    }
    if (b.state === 'stagger') {
      b.t -= dt;
      // v1.1.0: heavy groggy kneel — slow dark-teal embers drift up from the boss instead of any shaking
      b.emberT = (b.emberT || 0) - dt;
      if (b.emberT <= 0) {
        b.emberT = 0.075;
        addParticles(b.x + rand(-b.w * 0.4, b.w * 0.4), b.y - rand(4, b.h * 0.8), 1, ['#4de3d2', '#7a9c9a', '#1a3a3a', '#b8fff6'], { spMin: 4, spMax: 22, vy: -10, up: 26, g: -26, lifeMin: 0.4, lifeMax: 0.95, size: 2 });
      }
      if (b.t <= 0) { b.state = 'idle'; b.cd = 0.75; b.poiseIdleT = 0; }
      return;
    }
    if ((b.state === 'stun' || b.state === 'stagger')) {
      b.t -= dt;
      if (b.t <= 0) { b.state = 'idle'; b.cd = 0.6; }
      return;
    }
    if (b.state === 'cower' || b.state === 'phase') {
      b.t -= dt;
      if (b.isMid) {
        if (b.t <= 0) {
          b.enraged = true; b.phase = 2; b.enrageDone = true; b.state = 'idle'; b.cd = 0.5;
          bossSay(b, bossLine(b.def, 'enrage', b.reach), 2.6);
          addSheetFx('fx_enemy_hit', b.x, b.y - b.h * 0.8, { w: 96, life: 0.34 });
          addParticles(b.x, b.y - b.h * 0.7, 26, ['#ff3030', '#ff9a9a', '#ffffff'], { spMax: 190 });
          shake(5, 0.3); flash('#ff5a4a', 0.1); sfx('boom');
        }
        return;
      }
      if (b.num === 1 && b.state === 'cower') {
        b.x = clamp(b.x - b.dir * 70 * dt, 120, G.room.w - 120);
        if (b.t <= 0) {
          // red moon beam pierce
          fxOnBox('fx_boss_aoe', { x: b.x - 34, y: -10, w: 68, h: b.y - b.h * 0.8 + 10 }, { dir: 1, life: 0.5 });
          addText(b.x, b.y - b.h - 16, '붉은 달빛 낙인!', '#ff5a5a', 10);
          shake(4, 0.25); b.enraged = true; b.enrageDone = true; b.state = 'idle'; b.cd = 0.5;
          b.lineQueue = null; bossSay(b, bossLine(b.def, 'enrage', b.reach), 2.6);
          addParticles(b.x, b.y - b.h * 0.7, 24, ['#ff4040', '#ff9a9a', '#ffffff'], { spMax: 180 });
        }
        return;
      }
      if (b.num === 2 && b.state === 'cower') {
        if (b.t <= 0) {
          addSheetFx('fx_boss_warn', b.x, b.y - b.h * 0.4, { w: 220, h: 220, life: 0.55 });
          for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; addProj({ x: b.x, y: b.y - b.h * 0.42, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, dmgMult: 1.1, team: 'enemy', kind: 'orb', r: 7, color: '#ff5a4a', life: 2.4 }); }
          shake(5, 0.25); b.enraged = true; b.enrageDone = true; b.state = 'idle'; b.cd = 0.5;
          bossSay(b, bossLine(b.def, 'enrage', b.reach), 2.6);
        }
        return;
      }
      if (b.num === 3 && b.state === 'cower') {
        if (b.t <= 0) {
          b.enraged = true; b.enrageDone = true; b.state = 'idle'; b.cd = 0.35;
          bossSay(b, bossLine(b.def, 'enrage', b.reach), 2.6);
          addSheetFx('fx_enemy_hit', b.x, b.y - b.h - 40, { w: 96, life: 0.34 });
          addParticles(b.x, b.y - b.h * 0.8, 20, ['#ff3030', '#ff9a9a'], { spMax: 160 });
        }
        return;
      }
      if (b.num === 4 && b.state === 'phase') {
        if (b.t <= 0) {
          b.phase = 2; b.enraged = true; b.enrageDone = true; b.state = 'idle'; b.cd = 0.5; b.cracks = 1;
          bossSay(b, bossLine(b.def, 'enrage', b.reach), 2.8);
        }
        return;
      }
    }

    // enrage triggers at 40% (or 50% for final / mid-boss)
    const thresh = b.isMid ? 0.5 : (b.num === 4 ? 0.5 : 0.4);
    if (!b.enrageDone && b.hp <= b.maxHp * thresh) {
      b.enrageDone = true;
      if (b.isMid) { b.state = 'cower'; b.t = 1.25; b.atk = ''; return; }
      if (b.num === 4) {
        // phase transition: relocate to right side, invulnerable
        b.state = 'phase'; b.t = 1.7; b.x = clamp(G.room.w - 190, 200, G.room.w - 140); b.y = G.room.floorY - 20;
        G.projs = []; G.hazards = []; G.rains = [];
        flash('#ffffff', 0.2); shake(8, 0.6); sfx('boom');
        addSheetFx('fx_boss_aoe', b.x, b.y - b.h * 0.5 - 30, { w: 120, h: 220, life: 0.7 });
        addSheetFx('fx_boss_warn', b.x, b.y - 26, { w: 280, h: 280, life: 0.85 });
        addText(b.x, b.y - b.h - 20, '월식의 금이 간다…!', '#ff9a9a', 12);
        for (let i = 0; i < 10; i++) addSheetFx('fx_enemy_bolt', b.x + rand(-40, 60), b.y - b.h * 0.7 + rand(-40, 40), { w: 44, life: 0.5, rot: rand(-2.6, -0.5), delay: rand(0, 0.18) });
        return;
      }
      b.state = 'cower'; b.t = b.num === 1 ? 1.25 : b.num === 2 ? 1.3 : 1.4; b.atk = '';
      return;
    }

    if (b.state === 'dash') {
      b.t -= dt;
      b.x += b.dashVx * dt;
      const box = cx(b.x - b.w * 0.42, b.y - b.h, b.w * 0.84, b.h);
      if (overlap(box, playerRect()) && !b.hitSet.has('p')) { b.hitSet.add('p'); bossStrikePlayer(b.def.dmg, b.x); }
      if (b.x < 70 || b.x > G.room.w - 70 || b.t <= 0) {
        b.state = 'recover'; b.t = b.isMid ? 0.55 : (b.num === 1 ? 0.75 : 0.5); b.atk = ''; b.dashVx = 0;
        shake(3, 0.15);
        addParticles(b.x, b.y, 10, ['#a9c2c9', '#ffffff'], { spMax: 140, up: 20 });
      }
      b.y = b.num === 2 ? G.room.floorY - b.hover : G.room.floorY;
      return;
    }
    if (b.state === 'recover') {
      b.t -= dt;
      if (b.t <= 0) { b.state = 'idle'; b.cd = b.isMid ? (b.enraged ? 0.5 : 0.9) : (b.enraged ? (b.num === 4 ? 0.46 : 0.64) : (b.num === 4 ? 0.85 : 1.05)); }
      return;
    }
    if (b.state === 'wind') {
      b.t -= dt;
      if (b.num === 4 && b.tele > 0) {
        // blink toward player during wind
        b.tele -= dt;
        b.x = lerp(b.x, clamp(P.x, 90, G.room.w - 90), 0.12);
      }
      if (b.t <= 0) {
        b.state = 'idle'; b.cd = b.enraged ? 0.7 : 1.1;
      }
      return;
    }

    // ---- idle decisions
    b.cd -= dt;
    // movement
    const dist = Math.abs(P.x - b.x);
    let sp = b.def.speed * (b.enraged ? 1.35 : 1);
    if (b.isMid) {
      if (dist > 170) b.x += b.dir * sp * dt; else if (dist < 90) b.x -= b.dir * sp * 0.4 * dt;
    } else if (b.num === 1) {
      if (dist > 120) b.x += b.dir * sp * dt;
    } else if (b.num === 2) {
      // hover and drift toward middle or away slightly
      const target = P.x > G.room.w / 2 ? G.room.w * 0.32 : G.room.w * 0.68;
      b.x = lerp(b.x, target, 0.008);
    } else if (b.num === 3) {
      if (dist > 210) b.x += b.dir * sp * dt; else if (dist < 110) b.x -= b.dir * sp * 0.5 * dt;
    } else {
      if (dist > 220) b.x += b.dir * sp * dt; else if (dist < 140) b.x -= b.dir * sp * 0.5 * dt;
    }
    b.x = clamp(b.x, 90, G.room.w - 90);
    b.y = b.num === 2 ? G.room.floorY - b.hover + Math.sin(G.time * 2.4) * 6 : G.room.floorY;
    if (b.cd > 0) return;

    // choose attack
    if (b.isMid) { midBossAttack(b); }
    else if (b.num === 1) { boss1Attack(b); }
    else if (b.num === 2) { boss2Attack(b); }
    else if (b.num === 3) { boss3Attack(b); }
    else { boss4Attack(b); }
  }

  function b1Slam(b, en) {
    const tx = clamp(P.x, 80, G.room.w - 80);
    addHazard({
      shape: 'circle', cx: tx, cy: G.room.floorY - 30, r: 64, delay: b.t + 0.02, active: 0.15, dmg: b.def.dmg, color: '#4de3d2', team: 'enemy', hitSet: new Set(),
      fxOnTrigger: () => {
        fxOnBox('fx_enemy_slam_teal', { x: tx - 68, y: G.room.floorY - 86, w: 136, h: 86 }, { dir: 1, life: 0.36 });
        fxOnBox('fx_boss_aoe_teal', { x: tx - 34, y: G.room.floorY - 158, w: 68, h: 158 }, { dir: 1, life: 0.46 });
        addParticles(tx, G.room.floorY - 6, 14, ['#4de3d2', '#a9c2c9'], { spMax: 180, up: 40 });
        shake(5, 0.22); sfx('boom');
        for (const s of [-1, 1]) addProj({ x: tx + s * 30, y: G.room.floorY - 12, vx: s * 230, vy: 0, dmgMult: en ? 0.85 : 0.7, team: 'enemy', kind: 'wave', r: 14, color: '#4de3d2', life: 1.3 });
      }
    });
  }
  function boss1Attack(b) {
    const r = Math.random();
    const en = b.enraged;
    if (en && r < 0.20) {
      // [2페이즈] 물보라 분수: 플레이어 주위로 칭록 기둥 3개가 순차 분출
      b.state = 'wind'; b.t = 0.55; b.atk = 'geyser';
      for (let i = 0; i < 3; i++) addTimer(0.12 + i * 0.16, () => {
        if (b.dead) return;
        const tx = clamp(P.x + rand(-80, 80), 50, G.room.w - 50);
        addHazard({ x: tx - 24, y: 40, w: 48, h: G.room.floorY - 40, delay: 0.48, active: 0.16, dmg: b.def.dmg, color: '#4de3d2', shape: 'rect', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe_teal', { x: h.x - 8, y: h.y + h.h - 160, w: h.w + 16, h: 160 }, { dir: 1, life: 0.42 }); addParticles(h.x + h.w / 2, G.room.floorY - 4, 12, ['#4de3d2', '#ffffff'], { spMax: 170, up: 60 }); shake(3, 0.16); sfx('boom'); } });
      });
      return;
    }
    if (r < (en ? 0.45 : 0.55)) {
      b.state = 'wind'; b.t = en ? 0.42 : 0.58; b.atk = 'slam';
      b1Slam(b, en);
    } else if (r < 0.85) {
      b.state = 'wind'; b.t = en ? 0.45 : 0.62; b.atk = 'charge';
      const dir = sign(P.x - b.x) || 1; b.chargeDir = dir;
      addTimer(b.t, () => {
        if (b.dead || (b.state === 'stun' || b.state === 'stagger') || b.state === 'cower') return;
        b.state = 'dash'; b.t = 0.62; b.dashVx = b.chargeDir * (en ? 430 : 330); b.hitSet = new Set();
        fxOnBox('fx_enemy_slam_teal', { x: b.x - 36, y: b.y - 30, w: 72, h: 30 }, { dir: 1, life: 0.3 });
      });
    } else if (en && G.enemies.filter(e => !e.dead).length < 3) {
      b.state = 'wind'; b.t = 0.6;
      addTimer(0.6, () => { if (b.dead) return; spawnEnemy('ghoul', clamp(b.x - 90, 40, G.room.w - 40), 1); spawnEnemy('ghoul', clamp(b.x + 90, 40, G.room.w - 40), 1); addSheetFx('fx_boss_warn_teal', b.x, G.room.floorY - 30, { w: 130, h: 130, life: 0.5 }); });
    } else {
      b.state = 'wind'; b.t = en ? 0.42 : 0.55; b.atk = 'slam';
      b1Slam(b, en);
    }
  }

  function boss2Attack(b) {
    const r = Math.random();
    const en = b.enraged;
    if (en && r < 0.22) {
      // [2페이즈] 종소리 소용돌이: 금빛 종파 3줄기가 보스를 중심으로 퍼지며 열을 할는다
      b.state = 'wind'; b.t = 0.5; b.atk = 'sweep';
      const dir = sign(P.x - b.x) || 1;
      for (let i = 0; i < 3; i++) {
        const tx = clamp(b.x + dir * (140 + i * 120), 50, G.room.w - 50);
        addHazard({ x: tx - 20, y: 40, w: 40, h: G.room.floorY - 40, delay: 0.5 + i * 0.2, active: 0.16, dmg: Math.round(b.def.dmg * 0.9), color: '#e9c46a', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe_gold', { x: h.x - 8, y: h.y + h.h - 150, w: h.w + 16, h: 150 }, { dir: 1, life: 0.42 }); shake(3, 0.15); sfx('boom'); } });
      }
      return;
    }
    if (r < 0.42) {
      // bell toll: expanding shockwave rings + radial orbs
      b.state = 'wind'; b.t = en ? 0.4 : 0.55; b.atk = 'toll';
      addTimer(b.t, () => {
        if (b.dead || (b.state === 'stun' || b.state === 'stagger' || b.state === 'cower' || b.state === 'phase')) return;
        const cy0 = b.y - b.h * 0.35;
        for (let k = 0; k < (en ? 3 : 2); k++) addTimer(k * 0.32, () => {
          if (b.dead) return;
          addSheetFx('fx_enemy_hit_gold', b.x, cy0, { w: 170, life: 0.3 });
          addHazard({ shape: 'circle', cx: b.x, cy: cy0, r: 140, delay: 0.12, active: 0.14, dmg: Math.round(b.def.dmg * 0.85), color: '#e9c46a', team: 'enemy', hitSet: new Set() });
          const n = en ? 10 : 7;
          for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + k * 0.4; addProj({ x: b.x, y: cy0, vx: Math.cos(a) * (en ? 190 : 160), vy: Math.sin(a) * (en ? 190 : 160), dmgMult: 0.65, team: 'enemy', kind: 'orb', r: 6, color: '#ffd27a', life: 2.6 }); }
          sfx('boom'); shake(4, 0.2);
        });
      });
    } else if (r < 0.72) {
      // gaze columns at player
      b.state = 'wind'; b.t = en ? 0.5 : 0.64; b.atk = 'gaze';
      const cols = en ? 4 : 3;
      for (let i = 0; i < cols; i++) addTimer(0.08 + i * 0.14, () => {
        if (b.dead || (b.state === 'stun' || b.state === 'stagger' || b.state === 'cower' || b.state === 'phase')) return;
        const tx = clamp(i === 0 ? P.x : P.x + rand(-90, 90), 50, G.room.w - 50);
        addHazard({ x: tx - 20, y: 40, w: 40, h: G.room.floorY - 40, delay: b.t, active: 0.16, dmg: b.def.dmg, color: '#ff5a6a', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe', { x: h.x - 8, y: h.y, w: h.w + 16, h: h.h }, { dir: 1, life: 0.42 }); shake(3, 0.15); sfx('boom'); } });
      });
    } else if (r < 0.86 && G.enemies.filter(e => !e.dead).length < 3) {
      // summon
      b.state = 'wind'; b.t = 0.6;
      addTimer(0.6, () => { if (b.dead) return; spawnEnemy('skeleton', clamp(P.x + rand(-120, 120), 40, G.room.w - 40), 2); if (en) spawnEnemy('eye', clamp(b.x + rand(-80, 80), 40, G.room.w - 40), 2); addSheetFx('fx_boss_warn_violet', b.x, G.room.floorY - 26, { w: 110, h: 110, life: 0.4 }); });
    } else {
      // teleport behind player + orb volley
      b.state = 'recover'; b.t = 0.35;
      addSheetFx('fx_enemy_hit_gold', b.x, b.y - b.h * 0.4, { w: 62, life: 0.22 });
      addTimer(0.25, () => {
        if (b.dead) return;
        b.x = clamp(P.x - b.dir * 0 + (P.x > G.room.w / 2 ? -1 : 1) * 180, 90, G.room.w - 90);
        addSheetFx('fx_boss_warn_violet', b.x, b.y - b.h * 0.4, { w: 72, h: 72, life: 0.3 });
        for (let i = 0; i < 3; i++) addTimer(i * 0.1, () => { if (!b.dead && !P.dead) fireOrb(b.x, b.y - b.h * 0.42, P.x, P.y - 18, 200, 0.8, { kind: 'orb', color: '#ff5a4a', r: 7 }); });
      });
    }
  }

  function boss3Attack(b) {
    const r = Math.random();
    const en = b.enraged;
    if (en && r < 0.14) {
      // [2페이즈] 검은 실의 기둥: 앞으로 이어지는 대지에 붉은 기둥이 솟구친다
      b.state = 'wind'; b.t = 0.5; b.atk = 'blood_pillars';
      const dir = sign(P.x - b.x) || 1;
      for (let i = 0; i < 4; i++) {
        const tx = clamp(b.x + dir * (90 + i * 95), 50, G.room.w - 50);
        addHazard({ shape: 'circle', cx: tx, cy: G.room.floorY - 30, r: 44, delay: 0.5 + i * 0.14, active: 0.15, dmg: Math.round(b.def.dmg * 0.95), color: '#ff5a4a', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe', { x: h.cx - 34, y: G.room.floorY - 150, w: 68, h: 150 }, { dir: 1, life: 0.42 }); shake(3, 0.12); sfx('boom'); } });
      }
      return;
    }
    if (en && r < 0.55) {
      // puppet flurry: 4 quick dashes with slashes
      b.state = 'wind'; b.t = 0.32; b.atk = 'flurry'; b.flurry = en ? 4 : 3; b.flurryI = 0;
      const step = () => {
        if (b.dead || (b.state === 'stun' || b.state === 'stagger') || b.state === 'cower') return;
        b.flurryI++;
        const dir = sign(P.x - b.x) || 1;
        // teleport to opposite side of player & slash
        const nx = clamp(P.x - dir * 150, 80, G.room.w - 80);
        addSheetFx('fx_enemy_hit', b.x, b.y - b.h * 0.6, { w: 58, life: 0.2 });
        b.x = nx; b.dir = dir;
        addHazard({ x: dir > 0 ? b.x + 10 : b.x - 10 - 130, y: b.y - b.h, w: 130, h: b.h, delay: 0.16, active: 0.14, dmg: Math.round(b.def.dmg * 0.9), color: '#ff3030', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_enemy_slash', { x: h.x, y: h.y, w: h.w, h: h.h }, { dir, life: 0.28 }); sfx('slash'); } });
        addFx({ type: 'thread', x1: b.x, y1: b.y - b.h, x2: P.x, y2: P.y - 16, life: 0.3 });
        if (b.flurryI < b.flurry) addTimer(0.34, step);
        else { b.state = 'recover'; b.t = 0.55; b.cd = 0.7; }
      };
      addTimer(0.32, step);
    } else if (r < 0.45) {
      // 3-slash combo
      b.state = 'wind'; b.t = en ? 0.26 : 0.36; b.atk = 'slash3'; b.slashN = 3; b.slashI = 0;
      const step2 = () => {
        if (b.dead || (b.state === 'stun' || b.state === 'stagger' || b.state === 'cower' || b.state === 'phase')) return;
        b.slashI++;
        const dir = b.dir;
        const box = cx(b.x + dir * 15, b.y - b.h, 140, b.h);
        addHazard({ x: dir > 0 ? b.x + 15 : b.x - 15 - 140, y: b.y - b.h, w: 140, h: b.h, delay: 0.14, active: 0.14, dmg: Math.round(b.def.dmg * (b.slashI === 3 ? 1.2 : 0.9)), color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_enemy_slash', { x: h.x - 6, y: h.y, w: h.w + 12, h: h.h }, { dir, life: 0.3 }); if (b.slashI === 3) fxOnBox('fx_enemy_hit', { x: h.x + dir * 68 - 36, y: h.y + h.h * 0.22, w: 72, h: 72 }, { dir, life: 0.26 }); sfx('slash'); } });
        if (b.slashI < b.slashN) addTimer(en ? 0.24 : 0.32, step2); else { b.state = 'recover'; b.t = 0.5; b.cd = 0.8; }
      };
      addTimer(b.t, step2);
    } else if (r < 0.78) {
      // dash slash
      b.state = 'wind'; b.t = en ? 0.4 : 0.55; b.atk = 'dashslash';
      const dir = sign(P.x - b.x) || 1; b.chargeDir = dir;
      addHazard({ x: Math.min(b.x, b.x + dir * 360), y: b.y - b.h * 0.75, w: 360, h: 14, delay: b.t, active: 0.3, dmg: 0, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), lineOnly: true });
      addTimer(b.t, () => {
        if (b.dead || (b.state === 'stun' || b.state === 'stagger') || b.state === 'cower') return;
        b.state = 'dash'; b.t = 0.42; b.dashVx = b.chargeDir * (en ? 560 : 470); b.hitSet = new Set();
        fxOnBox('fx_enemy_slash', { x: b.x + b.chargeDir * 24 - 46, y: b.y - b.h * 0.95, w: 92, h: 88 }, { dir: b.chargeDir, life: 0.26 });
      });
    } else {
      // lantern fire orbs
      b.state = 'wind'; b.t = 0.42; b.atk = 'lantern';
      addTimer(b.t, () => {
        if (b.dead || (b.state === 'stun' || b.state === 'stagger' || b.state === 'cower' || b.state === 'phase')) return;
        for (let i = 0; i < (en ? 5 : 3); i++) addTimer(i * 0.12, () => { if (!b.dead && !P.dead) fireOrb(b.x - b.dir * 20, b.y - b.h * 0.5, P.x + rand(-20, 20), P.y - 18, 200, 0.8, { kind: 'fire', color: '#ff9a4a', r: 7 }); });
      });
    }
  }

  // v1.3.0 — 막 중간 보스 고유 패턴 (각 3종 + 2페이즈 전용기) · 전부 픽셀 도트 텔레그래프 + 도트 시트 FX
  function midBossAttack(b) {
    const en = b.enraged, act = b.midAct, dmg = b.def.dmg, r = Math.random();
    const fy = G.room.floorY;
    const warnCircle = (cx0, cy0, r0, delay, dmgM, col, trig) => addHazard({ shape: 'circle', cx: cx0, cy: cy0, r: r0, delay, active: 0.15, dmg: Math.round(dmg * dmgM), color: col || '#ff5a4a', team: 'enemy', hitSet: new Set(), fxOnTrigger: trig });
    const slamFx = (w0, h0) => (h) => { fxOnBox('fx_enemy_slam', { x: h.cx - w0 / 2, y: fy - h0, w: w0, h: h0 }, { dir: 1, life: 0.34 }); addParticles(h.cx, fy - 4, 8, ['#ff6a5a', '#c9b0a0', '#ffffff'], { spMax: 130, up: 40 }); shake(2.6, 0.1); sfx('clang'); };
    const rush = (windT, spd, dur, fxSheet) => {
      b.state = 'wind'; b.t = windT; b.atk = 'rush';
      const dir = sign(P.x - b.x) || 1; b.chargeDir = dir;
      addHazard({ x: dir > 0 ? b.x : b.x - 440, y: fy - 100, w: 440, h: 28, delay: windT, active: 0.3, dmg: 0, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), noDamage: true });
      addTimer(windT, () => { if (b.dead || b.state === 'stagger' || b.state === 'cower') return; b.state = 'dash'; b.t = dur; b.dashVx = b.chargeDir * spd; b.hitSet = new Set(); addSheetFx(fxSheet, b.x + b.chargeDir * 30, b.y - b.h * 0.5, { w: 110, dir: b.chargeDir, life: 0.34 }); });
    };
    if (act === 1) {
      // 속박된 수문장 — 쇠사슬 분쇄 / 회전 돌진 / 지면 분쇄 / [2페] 쇠사슬 비
      if (en && r < 0.26) {
        b.state = 'wind'; b.t = 0.6; b.atk = 'chain_rain';
        for (let i = 0; i < 5; i++) addTimer(0.1 + i * 0.15, () => {
          if (b.dead) return;
          const hx = clamp(P.x + rand(-70, 70), 50, G.room.w - 50);
          warnCircle(hx, fy - 24, 44, 0.5, 0.9, '#ff5a4a', (h) => { fxOnBox('fx_chain_hook', { x: h.cx - 12, y: fy - 122, w: 26, h: 104 }, { dir: 1, rot: Math.PI / 2, life: 0.34 }); fxOnBox('fx_enemy_slam', { x: h.cx - 46, y: fy - 56, w: 92, h: 56 }, { dir: 1, life: 0.3 }); addParticles(h.cx, fy - 4, 8, ['#ff6a5a', '#c9b0a0'], { spMax: 130, up: 40 }); shake(2.6, 0.1); sfx('clang'); });
        });
      } else if (r < 0.40) rush(en ? 0.42 : 0.55, en ? 470 : 380, 0.6, 'fx_whirl');
      else if (r < 0.70) {
        b.state = 'wind'; b.t = en ? 0.5 : 0.64; b.atk = 'quake';
        addTimer(b.t, () => {
          if (b.dead || b.state === 'stagger' || b.state === 'cower') return;
          fxOnBox('fx_enemy_slam', { x: b.x - 72, y: fy - 86, w: 144, h: 86 }, { dir: 1, life: 0.36 });
          warnCircle(b.x, fy - 26, 80, 0.08, 1.0, '#ff5a4a', slamFx(150, 70));
          for (const s of [-1, 1]) addProj({ x: b.x + s * 34, y: fy - 12, vx: s * (en ? 300 : 250), vy: 0, dmgMult: 0.8, team: 'enemy', kind: 'wave', r: 14, color: '#ff5a4a', life: 1.2 });
          shake(5, 0.24); sfx('boom');
        });
      } else {
        b.state = 'wind'; b.t = 0.6; b.atk = 'slam3';
        const xs = [clamp(P.x, 70, G.room.w - 70), clamp(P.x + 96, 60, G.room.w - 60), clamp(P.x - 96, 60, G.room.w - 60)];
        xs.forEach((px0, i) => warnCircle(px0, fy - 26, 50, 0.6 + i * 0.18, 0.95, '#ff5a4a', slamFx(104, 60)));
      }
    } else if (act === 2) {
      // 인형사 수장 — 붉은 실 부채 / 인형 소환 / 인형 폭발 / [2페] 실의 폭풍
      if (en && r < 0.26) {
        b.state = 'wind'; b.t = 0.55; b.atk = 'thread_storm';
        addTimer(b.t, () => {
          if (b.dead) return;
          const cy0 = b.y - b.h * 0.55, n = 13;
          for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; addProj({ x: b.x, y: cy0, vx: Math.cos(a) * 175, vy: Math.sin(a) * 175, dmgMult: 0.72, team: 'enemy', kind: 'orb', r: 6, color: '#ff5a7a', life: 2.6 }); }
          addSheetFx('fx_boss_warn_violet', b.x, cy0, { w: 180, h: 180, life: 0.4 }); addSheetFx('fx_enemy_hit', b.x, cy0, { w: 110, life: 0.3 }); shake(4, 0.2); sfx('boom');
        });
      } else if (r < 0.42) {
        b.state = 'wind'; b.t = 0.5; b.atk = 'fan';
        addTimer(b.t, () => {
          if (b.dead) return;
          const cy0 = b.y - b.h * 0.6, base = Math.atan2((P.y - 16) - cy0, P.x - b.x), n = en ? 9 : 7;
          for (let i = 0; i < n; i++) addTimer(i * 0.05, () => { if (b.dead) return; const a = base + (i - (n - 1) / 2) * 0.16; addProj({ x: b.x + Math.cos(a) * 26, y: cy0 + Math.sin(a) * 26, vx: Math.cos(a) * 225, vy: Math.sin(a) * 225, dmgMult: 0.78, team: 'enemy', kind: 'orb', r: 6, color: '#ff5a7a', life: 2.8 }); });
          sfx('slash');
        });
      } else if (r < 0.66 && G.enemies.filter(e => !e.dead).length < 5) {
        b.state = 'wind'; b.t = 0.6; b.atk = 'puppets';
        addTimer(0.6, () => {
          if (b.dead) return;
          const pool = ['ghoul', 'skeleton', 'hound', 'leech'];
          for (let i = 0; i < 3; i++) {
            const px0 = clamp(P.x + (i - 1) * 150 + rand(-30, 30), 50, G.room.w - 50);
            const e = spawnEnemy(choice(pool), px0, act, false, null); e.cd = Math.max(e.cd, 0.7);
            addSheetFx('fx_boss_warn_violet', px0, fy - 20, { w: 76, h: 76, life: 0.36 });
          }
          toast('인형사 수장이 인형들을 풀어놓았다!', 1.5);
        });
      } else {
        b.state = 'wind'; b.t = 0.62; b.atk = 'bursts';
        const xs = [clamp(P.x, 60, G.room.w - 60), clamp(P.x + 72, 60, G.room.w - 60), clamp(P.x - 72, 60, G.room.w - 60)];
        xs.forEach((px0, i) => warnCircle(px0, fy - 28, 50, 0.72 + i * 0.2, 1.0, '#ff5a7a', (h) => { addSheetFx('fx_boss_aoe', h.cx, fy - 58, { w: 92, h: 132, life: 0.42 }); fxOnBox('fx_blood_mark', { x: h.cx - 44, y: fy - 60, w: 88, h: 60 }, { dir: 1, life: 0.3 }); addParticles(h.cx, fy - 20, 14, ['#ff5a7a', '#ffb0c0', '#ffffff'], { spMax: 170, up: 30, lifeMax: 0.45 }); shake(3.2, 0.14); sfx('boom'); }));
      }
    } else if (act === 3) {
      // 배신한 성전사장 — 방패 돌진 / 도끼창 3연 / 지면 강타 / [2페] 가고일 소환
      if (en && r < 0.24) {
        b.state = 'wind'; b.t = 0.6; b.atk = 'call';
        addTimer(0.6, () => {
          if (b.dead) return;
          for (let i = 0; i < 2; i++) {
            const px0 = clamp(lo2hi(b.x + (i ? 180 : -180)), 60, G.room.w - 60);
            const e = spawnEnemy('gargoyle', px0, act, false, null); e.spawnY = fy - 200 - i * 30; e.y = e.spawnY; e.cd = Math.max(e.cd, 0.7); e.tier = 3;
            addSheetFx('fx_boss_warn_violet', px0, fy - 150, { w: 80, h: 80, life: 0.36 });
          }
          toast('성전사장이 석상 가고일을 깨우쳤다!', 1.5);
        });
      } else if (r < 0.42) rush(en ? 0.4 : 0.52, en ? 540 : 470, 0.5, 'fx_shield_bash_gold');
      else if (r < 0.72) {
        b.state = 'wind'; b.t = en ? 0.3 : 0.42; b.atk = 'thrust3';
        const dir = b.dir; b.slashN = 3; b.slashI = 0;
        const step = () => {
          if (b.dead || b.state === 'stagger' || b.state === 'cower') return;
          b.slashI++;
          const bx0 = dir > 0 ? b.x + 10 : b.x - 10 - 230;
          addHazard({ x: bx0, y: fy - 86, w: 230, h: 32, delay: 0.14, active: 0.14, dmg: Math.round(dmg * 0.95), color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(),
            fxOnTrigger: (h) => { fxOnBox('fx_spear_throw', { x: h.x, y: h.y - 8, w: h.w + 10, h: 46 }, { dir, life: 0.24 }); fxOnBox('fx_thrust_crimson', { x: h.x, y: h.y - 4, w: h.w, h: 40 }, { dir, life: 0.22 }); sfx('slash'); } });
          if (b.slashI < b.slashN) addTimer(en ? 0.22 : 0.3, step); else { b.state = 'recover'; b.t = 0.5; }
        };
        addTimer(b.t, step);
      } else {
        b.state = 'wind'; b.t = en ? 0.48 : 0.6; b.atk = 'stomp';
        addTimer(b.t, () => {
          if (b.dead || b.state === 'stagger' || b.state === 'cower') return;
          fxOnBox('fx_shield_bash_gold', { x: b.x - 70, y: fy - 110, w: 140, h: 110 }, { dir: 1, life: 0.34 });
          warnCircle(b.x, fy - 28, 92, 0.08, 1.05, '#ff5a4a', slamFx(170, 74));
          for (const s of [-1, 1]) addProj({ x: b.x + s * 36, y: fy - 12, vx: s * 260, vy: 0, dmgMult: 0.8, team: 'enemy', kind: 'wave', r: 14, color: '#ff5a4a', life: 1.2 });
          shake(5, 0.26); sfx('boom');
        });
      }
    } else {
      // 혈월 대사제 — 혈월탄 5연 / 혈진 폭발 / 혈월 기둥 / [2페] 혈월 폭풍
      if (en && r < 0.24) {
        b.state = 'wind'; b.t = 0.55; b.atk = 'storm';
        addTimer(b.t, () => {
          if (b.dead) return;
          const cy0 = b.y - b.h * 0.6, n = 12;
          for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; addProj({ x: b.x, y: cy0, vx: Math.cos(a) * 185, vy: Math.sin(a) * 185, dmgMult: 0.8, team: 'enemy', kind: 'orb', r: 7, color: '#ff3a4a', life: 2.8 }); }
          for (let i = 0; i < 5; i++) { const rx = clamp((i + 0.5) / 5 * G.room.w + rand(-30, 30), 40, G.room.w - 40); addRain({ x: rx, delay: 0.3 + i * 0.12, mult: 1.0, team: 'enemy', kind: 'sword' }); addHazard({ x: rx - 14, y: 36, w: 28, h: fy - 36, delay: 0.48 + i * 0.12, active: 0.05, dmg: 0, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), noDamage: true }); }
          addSheetFx('fx_boss_warn', b.x, cy0, { w: 200, h: 200, life: 0.42 }); addSheetFx('fx_enemy_hit', b.x, cy0, { w: 120, life: 0.3 }); shake(4.5, 0.22); sfx('boom');
        });
      } else if (r < 0.42) {
        b.state = 'wind'; b.t = en ? 0.4 : 0.5; b.atk = 'volley';
        addTimer(b.t, () => {
          if (b.dead) return;
          for (let i = 0; i < (en ? 7 : 5); i++) addTimer(i * 0.09, () => { if (!b.dead && !P.dead) fireOrb(b.x, b.y - b.h * 0.6, P.x + rand(-12, 12), P.y - 18, 240, 0.82, { kind: 'orb', color: '#ff3a4a', r: 6 }); });
          sfx('slash');
        });
      } else if (r < 0.72) {
        b.state = 'wind'; b.t = 0.6; b.atk = 'nova';
        const xs = [clamp(P.x, 60, G.room.w - 60), clamp(P.x + 80, 60, G.room.w - 60), clamp(P.x - 80, 60, G.room.w - 60)];
        xs.forEach((px0, i) => warnCircle(px0, fy - 28, 50, 0.68 + i * 0.22, 1.05, '#ff5a4a', (h) => { addSheetFx('fx_boss_aoe', h.cx, fy - 58, { w: 92, h: 132, life: 0.42 }); addParticles(h.cx, fy - 14, 14, ['#ff3a4a', '#ff9a9a', '#ffffff'], { spMax: 160, up: 32, lifeMax: 0.42 }); shake(3, 0.14); sfx('boom'); }));
      } else {
        b.state = 'wind'; b.t = en ? 0.46 : 0.58; b.atk = 'pillars';
        const tx0 = clamp(P.x, 50, G.room.w - 50), tx1 = clamp(P.x + (P.vx >= 0 ? 130 : -130), 50, G.room.w - 50);
        [tx0, tx1].forEach((px0, i) => addHazard({ x: px0 - 22, y: 40, w: 44, h: fy - 40, delay: (en ? 0.42 : 0.5) + i * 0.16, active: 0.16, dmg: Math.round(dmg * 1.0), color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(),
          fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe', { x: h.x - 10, y: h.y + h.h - 150, w: h.w + 20, h: 150 }, { dir: 1, life: 0.42 }); shake(3, 0.14); sfx('boom'); } }));
      }
    }
  }
  function lo2hi(v) { return v; }

  function boss4Attack(b) {
    const r = Math.random();
    const en = b.enraged;
    if (!en) {
      if (r < 0.32) {
        // sword waves
        b.state = 'wind'; b.t = 0.5; b.atk = 'wave';
        addTimer(b.t, () => {
          if (b.dead || (b.state === 'stun' || b.state === 'stagger' || b.state === 'cower' || b.state === 'phase')) return;
          for (let i = 0; i < 3; i++) addTimer(i * 0.14, () => {
            if (b.dead || P.dead) return;
            const a = Math.atan2((P.y - 18) - (b.y - b.h * 0.55), P.x - b.x) + rand(-0.16, 0.16);
            addProj({ x: b.x - b.dir * 10, y: b.y - b.h * 0.55, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, dmgMult: 0.95, team: 'enemy', kind: 'wave', r: 14, color: '#ff5a4a', life: 3.0, rot: a });
          });
          sfx('slash');
        });
      } else if (r < 0.62) {
        // ground spikes path
        b.state = 'wind'; b.t = 0.55; b.atk = 'spikes';
        for (let i = 0; i < 3; i++) addTimer(0.1 + i * 0.22, () => {
          if (b.dead) return;
          const tx = clamp(P.x + sign(P.x - b.x || 1) * 0 + (i === 0 ? 0 : rand(-70, 70)), 50, G.room.w - 50);
          addHazard({ x: tx - 30, y: G.room.floorY - 56, w: 60, h: 56, delay: 0.42, active: 0.14, dmg: 1.25, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe', { x: h.x - 4, y: h.y - 20, w: h.w + 8, h: h.h + 20 }, { dir: 1, life: 0.4 }); addParticles(h.x + h.w / 2, G.room.floorY - 4, 8, ['#ff7a6a', '#3a2a2a', '#ffd0c0'], { spMax: 130, up: 46, lifeMax: 0.36 }); shake(2.5, 0.1); sfx('slash'); } });
        });
      } else if (r < 0.84) {
        // blink slash
        b.state = 'wind'; b.t = 0.42; b.atk = 'blink';
        b.tele = 0.42;
        addTimer(b.t, () => {
          if (b.dead || (b.state === 'stun' || b.state === 'stagger' || b.state === 'cower' || b.state === 'phase')) return;
          b.tele = 0;
          b.x = clamp(P.x + (P.x > G.room.w / 2 ? -1 : 1) * 74, 80, G.room.w - 80);
          b.dir = P.x < b.x ? -1 : 1;
          addHazard({ x: b.dir > 0 ? b.x + 10 : b.x - 10 - 120, y: b.y - b.h, w: 120, h: b.h, delay: 0.16, active: 0.12, dmg: 1.2, color: '#ff3030', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_enemy_slash', { x: h.x - 4, y: h.y, w: h.w + 8, h: h.h }, { dir: b.dir, life: 0.28 }); sfx('slash'); } });
        });
      } else {
        // nova ring of swords
        b.state = 'wind'; b.t = 0.55; b.atk = 'nova';
        addTimer(b.t, () => {
          if (b.dead) return;
          const n = 10, cy0 = b.y - b.h * 0.55;
          for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; addProj({ x: b.x, y: cy0, vx: Math.cos(a) * 185, vy: Math.sin(a) * 185, dmgMult: 0.9, team: 'enemy', kind: 'sword', r: 11, color: '#ff8a6a', life: 2.4, rot: a, scale: 1 }); }
          addSheetFx('fx_boss_warn', b.x, cy0, { w: 200, h: 200, life: 0.42 }); addSheetFx('fx_enemy_hit', b.x, cy0, { w: 120, life: 0.3 }); shake(4, 0.2); sfx('boom');
        });
      }
    } else {
      // phase 2: sword barrage / rain / flurry
      if (r < 0.42) {
        b.state = 'wind'; b.t = 0.45; b.atk = 'barrage';
        addTimer(b.t, () => {
          if (b.dead) return;
          const n = 7, cy0 = b.y - b.h * 0.62;
          const base = Math.atan2((P.y - 18) - cy0, P.x - b.x);
          for (let i = 0; i < n; i++) addTimer(i * 0.07, () => {
            if (b.dead) return;
            const a = base + (i - (n - 1) / 2) * 0.13;
            addProj({ x: b.x + Math.cos(a) * 30, y: cy0 + Math.sin(a) * 30, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, dmgMult: 0.95, team: 'enemy', kind: 'sword', r: 11, color: '#ff8a6a', life: 2.6, rot: a, scale: 1 });
            addParticles(b.x, cy0, 3, ['#ff8a6a', '#ffffff'], { spMax: 80 });
          });
          sfx('slash'); addSheetFx('fx_enemy_hit', b.x, cy0, { w: 72, life: 0.24 });
        });
      } else if (r < 0.74) {
        // sword rain across the arena
        b.state = 'wind'; b.t = 0.5; b.atk = 'rain';
        addTimer(b.t, () => {
          if (b.dead) return;
          // rolling sword rain: every column gets a pixel-dot beam telegraph (replaces the old flat translucent overlay)
          for (let i = 0; i < 9; i++) {
            const rx = clamp((i + 0.5) / 9 * G.room.w + rand(-40, 40), 30, G.room.w - 30);
            const dly = 0.35 + i * 0.09;
            addRain({ x: rx, delay: dly, mult: 1.0, team: 'enemy', kind: 'sword' });
            addHazard({ x: rx - 15, y: 36, w: 30, h: G.room.floorY - 36, delay: dly + 0.18, active: 0.05, dmg: 0, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), noDamage: true });
          }
        });
      } else if (r < 0.92) {
        // blink flurry
        b.state = 'wind'; b.t = 0.35; b.atk = 'flurry'; b.flurry = 3; b.flurryI = 0;
        const step = () => {
          if (b.dead || (b.state === 'stun' || b.state === 'stagger' || b.state === 'cower' || b.state === 'phase')) return;
          b.flurryI++;
          b.x = clamp(P.x + (b.flurryI % 2 ? 1 : -1) * 82, 70, G.room.w - 70);
          b.dir = P.x < b.x ? -1 : 1;
          addHazard({ x: b.dir > 0 ? b.x + 10 : b.x - 10 - 124, y: b.y - b.h, w: 124, h: b.h, delay: 0.15, active: 0.13, dmg: 1.15, color: '#ff3030', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_enemy_slash', { x: h.x - 4, y: h.y, w: h.w + 8, h: h.h }, { dir: b.dir, life: 0.28 }); sfx('slash'); } });
          if (b.flurryI < b.flurry) addTimer(0.28, step);
          else { b.state = 'recover'; b.t = 0.45; b.cd = 0.5; }
        };
        addTimer(b.t, step);
      } else {
        // [2페이즈 강화] 솟아오르는 검 기둥 6연 + 굴러가는 검비 3줄
        b.state = 'wind'; b.t = 0.5; b.atk = 'pillar_rain';
        for (let i = 0; i < 6; i++) addTimer(0.06 + i * 0.16, () => {
          if (b.dead) return;
          const tx = clamp(P.x + rand(-110, 110), 50, G.room.w - 50);
          addHazard({ x: tx - 26, y: G.room.floorY - 70, w: 52, h: 70, delay: 0.36, active: 0.14, dmg: 1.2, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), fxOnTrigger: (h) => { fxOnBox('fx_boss_aoe', { x: h.x - 4, y: h.y - 16, w: h.w + 8, h: h.h + 16 }, { dir: 1, life: 0.4 }); addParticles(h.x + h.w / 2, G.room.floorY - 4, 8, ['#ff7a6a', '#3a2a2a', '#ffd0c0'], { spMax: 130, up: 46, lifeMax: 0.36 }); } });
        });
        for (let i = 0; i < 3; i++) { const rx = clamp(P.x + rand(-160, 160), 40, G.room.w - 40); addRain({ x: rx, delay: 0.4 + i * 0.14, mult: 1.0, team: 'enemy', kind: 'sword' }); addHazard({ x: rx - 14, y: 36, w: 28, h: G.room.floorY - 36, delay: 0.58 + i * 0.14, active: 0.05, dmg: 0, color: '#ff5a4a', shape: 'rect', team: 'enemy', hitSet: new Set(), noDamage: true }); }
      }
    }
  }

  // ---------------------------------------------------------- scene-level world logic (village/temple/combat)
  let currentInteract = null;
  function setAtkButtonInteract(active) {
    const b = $('btn-atk'); if (!b) return;
    if (G.overlay === 'dialog' && G.dlg) { syncAtkButton(); return; }   // dialog mode: the big button becomes 다음/확인
    if (G.overlay) { syncOverlayAtkKey(); return; }                       // panel mode: 닫기/확인 키
    if (b.classList.contains('interact') === active) return;
    b.classList.toggle('interact', active);
    const lb = $('btn-atk-label'); if (lb) lb.textContent = active ? '상호작용' : 'ATTACK';
  }
  // while a dialog is open the big ATTACK button turns into the gold 다음 / 확인 button
  function syncAtkButton() {
    const b = $('btn-atk'); if (!b) return;
    const lb = $('btn-atk-label');
    if (G.overlay === 'dialog' && G.dlg) {
      const last = G.dlg.i >= G.dlg.lines.length - 1;
      b.classList.add('interact'); b.classList.add('dlg');
      if (lb) lb.textContent = last ? '확인' : '다음';
      return;
    }
    if (G.overlay === 'panel') { syncOverlayAtkKey(); return; }
    b.classList.remove('dlg');
    const on = !!currentInteract && !P.dead && P.controlsLockT <= 0 && !G.overlay;
    b.classList.toggle('interact', on);
    if (lb) lb.textContent = on ? '상호작용' : 'ATTACK';
  }
  // v1.4.4 — 상호작용 높이(Y) 체크: 점프 중이거나 위층 발판에 올라 있을 때는 바로 아래 NPC·화톳불·상자 때문에
  //   ATTACK 키가 '상호작용'으로 바뀌어 공격이 방해받지 않도록, 같은 지면 높이에 있을 때만 후보에 넣는다.
  //   마을·신전 = Math.abs(P.y - floorY) <= 36 · 성채(전투/보스) = Math.abs(P.y - obj.y) <= 42
  const INTERACT_Y_FLOOR = 36, INTERACT_Y_OBJ = 42;
  function computeInteract() {
    currentInteract = null;
    if (P.dead || P.controlsLockT > 0 || G.overlay) { setAtkButtonInteract(false); return; }
    if (G.scene === 'village') {
      const r = G.room;
      if (Math.abs(P.y - r.floorY) <= INTERACT_Y_FLOOR) {
        let best = 78, found = null;
        for (const n of r.npcs) { const d = Math.abs(P.x - n.x); if (d < best) { best = d; found = { kind: 'npc', id: n.id, label: '대화 · ' + n.label, x: n.x }; } }
        if (Math.abs(P.x - r.props.bonfire) < 60) { found = { kind: 'bonfire', label: '화톳불 살펴보기', x: r.props.bonfire }; best = 60; }
        if (Math.abs(P.x - r.props.gate) < 70) {
          const hasCk = G.checkpoint && G.checkpoint.openedActs && G.checkpoint.openedActs.length;
          found = { kind: 'gate', label: hasCk ? '성채 관문 · 포탈 선택' : '성채로 출발', x: r.props.gate }; best = 70;
        }
        currentInteract = found;
      }
    } else if (G.scene === 'temple') {
      const r = G.room;
      if (Math.abs(P.y - r.floorY) <= INTERACT_Y_FLOOR) {
        if (Math.abs(P.x - r.props.altar) < 76) currentInteract = { kind: 'altar', label: '기억의 제단', x: r.props.altar };
        else if (Math.abs(P.x - r.props.portal) < 66) currentInteract = { kind: 'portal', label: '여명의 문으로', x: r.props.portal };
      }
    } else if (G.scene === 'combat' || G.scene === 'boss') {
      const r = G.room;
      const cands = [];
      // obj 의 실제 Y(바닥 오브젝트는 y = room.floorY)와 지금 P.y 가 ±42 안일 때만 후보에 넣는다.
      // obj 가 없는 출구 문은 지면(room.floorY) 높이로 판정한다.
      const add = (kind, label, x, range, obj) => {
        const oy = (obj && obj.y != null) ? obj.y : r.floorY;
        if (Math.abs(P.y - oy) > INTERACT_Y_OBJ) return;
        const d = Math.abs(P.x - x); if (d < range) cands.push({ kind, label, x, d, obj });
      };
      for (const w of (r.secretWalls || [])) {
        if (!w.broken) continue;
        if (w.cage && !w.cage.freed) add('cage', '청록 영혼 새장 해방', w.cage.x, 46, w.cage);
        if (w.chest && !w.chest.opened) add('schest', '비밀 보물상자 열기', w.chest.x, 46, w.chest);
      }
      if (r.chest && !r.chest.opened) add('chest', '전리품 꼐짝 열기', r.chest.x, 62, r.chest);
      if (r.altar3 && !r.altar3.used) add('altar3', '석판 제단 · 세 갈래', r.altar3.x, 62, r.altar3);
      if (r.bonfire) add('bonfire', '청록 잔불 · 안식', r.bonfire.x, 64, r.bonfire);   // v1.4.7 — 1~4막 첫 방에도 배치 · 전투 중 공격 우선 규칙은 공격키 처리에서 판정
      if (r.lever && !r.lever.pulled) add('lever', '감옥 레버 당기기', r.lever.x, 54, r.lever);
      if (r.event && !r.event.used) {
        const ev = r.event;
        const lb = ev.type === 'altar' ? '피의 계약 제단' : ev.type === 'gamble' ? '도박 상인과 승부' : '저주받은 보물상자';
        add('event', lb, ev.x, 68, ev);
      }
      if (r.exitOpen && P.x > r.w - 120) {
        const lb = r.branch ? '갈림길 · 왼쪽/오른쪽 문 선택' : (r.kind === 'boss' ? '다음 막으로' : r.kind === 'midboss' ? '다음 구역으로' : r.kind === 'challenge' ? '챌린지 통과 · 다음 구역으로' : '다음 구역으로');
        add('exit', lb, r.w - 46, 200, null);
      }
      if (cands.length) { cands.sort((a, b) => a.d - b.d); currentInteract = cands[0]; }
    }
    setAtkButtonInteract(!!currentInteract);
  }
  function doInteract() {
    if (!currentInteract || G.overlay) return;
    cancelAtkHold();   // opening a dialog/panel clears the held attack key (no auto attack / re-interact on close)
    const it = currentInteract;
    sfx('ui');
    if (it.kind === 'npc') interactNpc(it.id);
    else if (it.kind === 'bonfire') {
      if (G.scene === 'village') { const b = VILLAGE_LINES.bonfire; showDialog(b.name, b.lines, null); }
      else openDungeonBonfire();
    }
    else if (it.kind === 'gate') {
      if (G.scene === 'village') { if (G.checkpoint && G.checkpoint.openedActs && G.checkpoint.openedActs.length) openGatePortal(); else startRunFromGate(); }
    }
    else if (it.kind === 'altar') openPanel('altar');
    else if (it.kind === 'portal') { transitionTo(() => { startRun(); enterVillage(true); }, 0.6); }
    else if (it.kind === 'chest') openChest();
    else if (it.kind === 'shrine') useShrine();
    else if (it.kind === 'exit') { if (G.room && G.room.branch) openBranchPanel(); else if (G.scene === 'combat') nextRoom(); else if (G.boss && G.boss.dead) nextActExit(); }
    else if (it.kind === 'event') openEventPanel();
    else if (it.kind === 'cage') freeSoulCage(it.obj);
    else if (it.kind === 'schest') openSecretChest(it.obj);
    else if (it.kind === 'altar3') openAltar3Panel();
    else if (it.kind === 'lever') pullLever();
  }
  function startRunFromGate() {
    startRun();
    transitionTo(() => enterActRoom(1, 0), 0.6);
  }
  function useShrine() {
    const r = G.room; r.altar.used = true;
    P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.35));
    P.mp = Math.min(P.maxMp, P.mp + 30);
    addFx({ type: 'ring', x: r.altar.x, y: r.altar.y - 20, r0: 10, r1: 70, life: 0.5, color: '#4de3d2', width: 4 });
    addParticles(r.altar.x, r.altar.y - 20, 16, ['#4de3d2', '#ffffff'], { spMax: 110, up: 50 });
    toast('기억의 제단 · 체력 35% 회복 · MP +30', 2.0); sfx('q');
  }

  // ---------------------------------------------------------- main update
  function update(dt) {
    G.time += dt;
    // transition fade
    if (G.transition) {
      const tr = G.transition;
      tr.t += dt;
      if (tr.t > 0.28 && !tr.done) { tr.done = true; try { tr.fn(); } catch (e) { console.error(e); } }
      if (tr.t >= tr.dur) { fadeEl.classList.remove('on'); G.transition = null; }
    }
    if (G.toastT > 0) { G.toastT -= dt; if (G.toastT <= 0) $('toast').classList.add('hidden'); }
    if (G.deadQuoteT > 0) { G.deadQuoteT -= dt; if (G.deadQuoteT <= 0) proceedDeath(); }
    if (G.overlay) { updateDlg(dt); return; }
    if (G.hitstop > 0) { G.hitstop -= dt; return; }
    if (G.shakeT > 0) { G.shakeT -= dt; if (G.shakeT <= 0) G.shake = 0; }
    if (G.punchT > 0) { G.punchT -= dt; const pk = Math.pow(0.0004, dt); G.punchX = (G.punchX || 0) * pk; G.punchY = (G.punchY || 0) * pk; if (G.punchT <= 0) { G.punchX = 0; G.punchY = 0; } }
    if (G.flashT > 0) G.flashT -= dt;
    if (G.dmgTakenFlash > 0) G.dmgTakenFlash -= dt;
    if (G.castDim > 0) G.castDim = Math.max(0, G.castDim - dt);
    if (G.zoom && Math.abs(G.zoom - 1) > 0.0005) G.zoom = 1 + (G.zoom - 1) * Math.pow(0.0025, dt);
    if (G.landBounce > 0) G.landBounce = Math.max(0, G.landBounce - dt * 22);
    G.sceneT += dt;
    G.comboT -= dt; if (G.comboT <= 0 && G.combo > 0) { G.combo = 0; }
    readInput();
    computeInteract();
    updateTimers(dt);
    updatePlayer(dt);
    updateCape(dt);
    // camera
    const room = G.room;
    if (room) {
      const target = clamp(P.x - W / 2 + P.dir * 26, 0, Math.max(0, room.w - W));
      G.camX = lerp(G.camX, target, 1 - Math.pow(0.0015, dt));
      // v1.3.0 — 3~4층 복층 방: 카메라 Y 가 플레이어의 층을 부드럽게 따라간다
      const worldH = room.worldH || 360;
      const targetY = worldH > H ? clamp(P.y - 250, 0, worldH - H) : 0;
      G.camY = lerp(G.camY, targetY, 1 - Math.pow(0.004, dt));
    }
    if ((G.exitLatchT || 0) > 0) G.exitLatchT -= dt;
    if (G.scene === 'village' || G.scene === 'temple') {
      // idle updates: interact handled in updatePlayer (attack key doubles as interact)
      P.mp = Math.min(P.maxMp, P.mp + P.mpRegen * dt);
      // v1.2.1: 무기 시연(스왑·Q)으로 생긴 투사체·타격판·화살비도 마을/신전에서 매 프레임 진행·만료된다.
      // (적·보스·비밀벽·궤짝이 없으니 피격 루프는 빈 배열을 지나며, 공중에 얼어붙은 잔여물이 남지 않는다)
      updateStrikes(dt); updateProjs(dt); updateRains(dt);
    } else if (G.scene === 'combat' || G.scene === 'boss') {
      updateStrikes(dt); updateHazards(dt); updateEnemies(dt); updateBoss(dt); updateProjs(dt); updateRains(dt); updateRoomTraps(dt); updatePickups(dt); updateRoomWaves(dt);
      if (G.boss) { G.boss._moving = Math.abs(G.boss.x - (G.boss._lx == null ? G.boss.x : G.boss._lx)) > 0.02; G.boss._lx = G.boss.x; }
      if (G.introT > 0) G.introT -= dt;
      // boss lines handled in updateBoss
      if (G.bossDefeatT > 0) {
        G.bossDefeatT += dt;
        if (G.bossDefeatT > 2.2 && !G.bossLootShown) { G.bossLootShown = true; if (G.room.kind === 'midboss') midBossRewards(); else bossRewards(); }
      }
      // room clear timer
      if (G.roomClearT > 0) G.roomClearT += dt;
      // player death sequence
      if (P.dead && G.deadQuoteT <= 0) {
        P.deadT += dt;
        if (P.deadT > 1.3 && !G.deathStarted) { G.deathStarted = true; G.bossLootShown = false; proceedDeath(); }
      }
    }
    updateFx(dt);
    // ambient
    for (const a of G.amb) {
      a.y += a.vy * dt; a.x += a.vx * dt + Math.sin(G.time * 1.3 + a.ph) * 6 * dt;
      if (a.y < 30) { a.y = 360; a.x = rand(0, W); }
      if (a.x < 0) a.x = W; if (a.x > W) a.x = 0;
    }
    // paused / overlay hud
    updateHud();
  }

  function updateDlg(dt) {
    if (G.overlay === 'dialog' && G.dlg) {
      const d = G.dlg;
      if (d.pos < d.cur.length) {
        d.typeAcc = (d.typeAcc || 0) + dt * 46;
        while (d.typeAcc >= 1 && d.pos < d.cur.length) { d.pos++; d.typeAcc -= 1; }
        if (d.lineEl) d.lineEl.textContent = d.cur.slice(0, Math.floor(d.pos));
      }
    }
  }

  // ---------------------------------------------------------- render
  function render() {
    if (G.overlay === 'panel') syncOverlayAtkKey();   // v1.3.0: 패널이 열려 있는 동안 #btn-atk 를 항상 닫기/확인 키로 유지
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const shx = (G.shake > 0 ? rand(-G.shake, G.shake) : 0) + (G.punchX || 0);
    const shy = (G.shake > 0 ? rand(-G.shake, G.shake) : 0) + (G.punchY || 0);
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (G.scene === 'title' || G.scene === 'boot' || G.scene === 'opening' || G.scene === 'ending' || !G.room) {
      ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, W, H);
      ctx.restore(); return;
    }
    const cam = G.camX;
    const room = G.room;
    // Q wind-up / burst zoom pulse (world-space, centred on the screen)
    if (G.zoom && Math.abs(G.zoom - 1) > 0.0005) {
      ctx.translate(W / 2, H / 2); ctx.scale(G.zoom, G.zoom); ctx.translate(-W / 2, -H / 2);
    }
    // ---- background layer locked 1:1 to world coordinates (no parallax drift):
    //      1 bg px = 0.5 world unit, so the painted plaza line / buildings stay under the same world x as the sprites.
    ctx.save();
    ctx.translate(-cam + shx, shy - (G.camY || 0) - (G.landBounce || 0));
    drawRoomBackground(room);
    ctx.restore();
    // subtle dark grade + moving fog (screen space)
    // v1.4.14 성능: 화면 전체 그라데이션은 매 프레임 다시 계산하지 않고 한 번 구워 둔 스프라이트를 blit 한다(같은 픽셀·같은 색)
    drawScreenGrade();
    drawAtmoBack(cam, room);

    ctx.translate(-cam + shx, shy - (G.camY || 0) - (G.landBounce || 0));

    // ambient embers behind props
    drawAmbient();

    // ---- ground line detail (pixel tufts / pebbles sitting exactly on GROUND_Y)
    drawGroundDetail(room);

    // ---- room props
    if (G.scene === 'village') drawVillageProps(room);
    if (G.scene === 'temple') drawTempleProps(room);
    if (G.scene === 'combat' || G.scene === 'boss') drawDungeonProps(room);

    // ---- platforms
    for (const p of room.platforms) drawPlatform(p);

    // ---- door / exit marker
    if ((G.scene === 'combat' || G.scene === 'boss') && room.exitOpen) drawExitDoor(room);

    // ---- afterimage trail
    drawTrail();

    // ---- hazards (telegraphs below entities)
    drawHazards();

    // ---- npcs / bosses / enemies / player
    if (G.scene === 'village') {
      for (const n of room.npcs) drawNpc(n);
    }
    for (const e of G.enemies) drawEnemy(e);
    if (G.boss) drawBoss(G.boss);
    drawUnderFx();
    drawPlayer();
    drawBowChargeFx();   // v1.4.9 — 활 차징 이펙트: 실제 활·화살촉 좌표에 붙는 날렵한 빛살(월드 공간·캐릭터와 같은 변환)

    // ---- v1.4.15 — C-2안 감옥 철창문: 터널 깊이 음영(캐릭터 위 어두운 톤)은 폐지 — 벽돌 건물·터널이 없으니 캐릭터 위에 덮을 것이 없다.
    // ---- 앞 레이어(캐릭터 앞): 세로 철창문 본체(하우징 아래로 클립) + 사슬 3본 + 회전 도르래 3개 — 하우징·레버 사슬은 캐릭터 뒤(drawGateBack·drawLever)
    if (G.scene === 'combat' || G.scene === 'boss') for (const g of room.gates || []) drawGateFront(room, g);

    // ---- projectiles
    drawProjs();
    drawPickups();

    // ---- fx overlays (slashes, rings, bolts...)
    drawFx();
    // QA debug: yellow = real strike hitbox, magenta = visible fx ink rect (both should coincide 1:1)
    if (G.debugBoxes) {
      ctx.save(); ctx.lineWidth = 1.5;
      for (const s of G.strikes) { ctx.strokeStyle = '#ffe14d'; ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1); }
      for (const f of G.fx) if (f.type === 'sheet' && f.dbg !== false) {
        const r = fxInkRectWorld(f);
        if (r) { ctx.strokeStyle = '#ff4fd8'; ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1); }
      }
      ctx.restore();
    }

    // ---- particles & damage text
    for (const p of G.particles) {
      const a = 1 - p.t / p.life; ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
    }
    ctx.globalAlpha = 1;
    drawTexts();

    // ---- interact hint in world (gold target ring + bouncing chevron)
    if (currentInteract && (G.scene === 'village' || G.scene === 'temple' || G.scene === 'combat' || G.scene === 'boss')) {
      const ix = currentInteract.x, fy = G.room.floorY, it = G.time;
      const off = { npc: 78, bonfire: 106, gate: 186, altar: 132, portal: 194, chest: 78, shrine: 106, exit: 140 }[currentInteract.kind] || 84;
      ctx.save();
      ctx.globalAlpha = 0.42 + Math.sin(it * 5) * 0.18;
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(ix, fy, 24 + Math.sin(it * 5) * 2, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
      const hy = fy - off + Math.sin(it * 5) * 2.4;
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(ix, hy + 4, 1, ix, hy + 4, 20);
      gg.addColorStop(0, 'rgba(255,220,120,.5)'); gg.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ix, hy + 4, 20, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.85 + Math.sin(it * 5) * 0.15;
      ctx.fillStyle = '#ffe9a6'; ctx.strokeStyle = '#2a1c06'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(ix - 7, hy - 3); ctx.lineTo(ix, hy + 6); ctx.lineTo(ix + 7, hy - 3); ctx.lineTo(ix, hy - 6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // ---- screen-space overlays
    // awakening aura tint (v1.4.14 성능: 반지름 130 밖은 완전 투명 → 화면 전체가 아니라 원의 경계 상자만 채운다)
    if (P.awT > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const ax = P.x - cam, ay = P.y - (G.camY || 0) - 18;
      const g2 = ctx.createRadialGradient(ax, ay, 10, ax, ay, 130);
      g2.addColorStop(0, 'rgba(80,230,215,.14)'); g2.addColorStop(1, 'rgba(80,230,215,0)');
      ctx.fillStyle = g2; ctx.fillRect(ax - 130, ay - 130, 260, 260); ctx.restore();
    }
    // vignette (v1.4.14 성능: 구워 둔 비네트 스프라이트 blit)
    drawVignette();
    // damage flash red
    if (G.dmgTakenFlash > 0) { ctx.fillStyle = 'rgba(200,30,30,' + (G.dmgTakenFlash * 0.5) + ')'; ctx.fillRect(0, 0, W, H); }
    if (G.flashT > 0 && G.flashCol) {
      ctx.save(); ctx.globalAlpha = clamp(G.flashT * 4, 0, 1); ctx.fillStyle = G.flashCol; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    // wake-up darkness: starts dim and clears quickly so the multi-stage rise stays readable
    if (G.scene === 'temple' || (G.scene === 'village' && (P.state === 'lying' || P.state === 'rising'))) {
      const d = clamp(1 - (P.wakeT || 0) / 1.0, 0, 1);
      if (d > 0 && (P.state === 'lying' || P.state === 'rising')) { ctx.fillStyle = 'rgba(2,4,6,' + (d * d * 0.6).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    }
    if (P.dead) { ctx.fillStyle = 'rgba(20,0,0,' + clamp(P.deadT * 0.5, 0, 0.55) + ')'; ctx.fillRect(0, 0, W, H); }
    // v1.4.9 — 활 차징 연출은 월드 공간 drawBowChargeFx() (drawPlayer 뒤) 로 이동: 실제 활촉 좌표에 1:1 고정.
    // Q wind-up: brief darkening of the screen right before the slash erupts
    if (G.castDim > 0) {
      const k = clamp(G.castDim / 0.16, 0, 1);
      ctx.fillStyle = 'rgba(2,4,8,' + (k * 0.34).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
    }
    // v1.3.0 — 생존 웨이브 챌린지 카운트다운
    if (G.room && G.room.challenge && !G.room.challenge.done && G.scene === 'combat') {
      const ch = G.room.challenge, def = G.room.def.challenge; const left = Math.max(0, Math.ceil(ch.duration - ch.t));
      ctx.save(); ctx.font = 'bold 12px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(6,10,14,.74)'; ctx.fillRect(W / 2 - 112, 8, 224, 24);
      ctx.strokeStyle = '#ff7a5a'; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 111.5, 8.5, 223, 23);
      ctx.fillStyle = '#ffe2c8'; ctx.fillText('생존 챌린지 · ' + left + '초 · 웨이브 ' + Math.min(def.waves.length, ch.idx) + '/' + def.waves.length, W / 2, 24);
      ctx.restore();
    }
    // fade overlay handled by DOM #fade
  }

  // background art locked to world coordinates: 1 bg pixel = 0.5 world unit (drawn inside the world transform)
  // ============================================================
  //  v1.3.1 — 3~4층 복층 넓은 방: 막별 고퀄 16/32-bit 도트 배경(bg_wide_act1~4.webp, 1280×960) 위에
  //  방 구조 4종(WIDE_LAYOUTS A~D)의 발판을 도트 석조 회랑·난간·나무 다리·계단 타일로 1:1 합성한다.
  //  (v1.3.0 의 절차 벽돌 배경 buildWideBg 는 폐기 — 그림은 AI 생성 4:3 도트 배경, 발판만 코드로 굽는다.)
  //  타일 1280×960 bg px = 640×480 world · 홀수 타일 좌우 미러 · 1층 바닥 bg 880(world 440).
  // ============================================================
  // v1.4.6 — 차가운 석재 · 어두운 풍화 고딕 참나무 톤으로 톤 매칭 (tools/process_v146_tiles.py PAL 과 동일값)
  const WIDE_PAL = {
    1: { hi: '#def2f4', top: '#98b8be', top2: '#56747c', face: '#283a44', face2: '#1d2c36', line: '#0a141c', dark: '#070e14',
      wood: '#4a3828', woodHi: '#80684e', woodHi2: '#a68e6c', woodDark: '#241a12', iron: '#202c36', ironHi: '#607a84',
      glow: '#5fe0d4', glowHi: '#dcfcfb', trim: '#c4a870', banner: '#701e24', moss: '#3a604e', water: '#0d262d', water2: '#1d4a52' },
    2: { hi: '#ece2d2', top: '#beb09e', top2: '#7c6e60', face: '#3a2e28', face2: '#2a211c', line: '#120c0a', dark: '#0d0908',
      wood: '#4e3a26', woodHi: '#846c50', woodHi2: '#aa9270', woodDark: '#261b11', iron: '#282422', ironHi: '#70605a',
      glow: '#ff9648', glowHi: '#ffe2be', trim: '#d6b66a', banner: '#762218', moss: '#4a563c', water: '#2a1512', water2: '#472520' },
    3: { hi: '#f2e4e8', top: '#bea7b0', top2: '#7c6470', face: '#382630', face2: '#2a1c24', line: '#140a10', dark: '#0e080e',
      wood: '#483628', woodHi: '#7c644e', woodHi2: '#a28a6e', woodDark: '#221812', iron: '#282228', ironHi: '#70606c',
      glow: '#ff6886', glowHi: '#fadce4', trim: '#ceaa6a', banner: '#781e2a', moss: '#483a44', water: '#1b0f16', water2: '#33202c' },
    4: { hi: '#f6e8dc', top: '#c8ac9e', top2: '#846a60', face: '#402026', face2: '#30161b', line: '#18080c', dark: '#100609',
      wood: '#483426', woodHi: '#7e644c', woodHi2: '#a48a6c', woodDark: '#221711', iron: '#2a2024', ironHi: '#786464',
      glow: '#ff5c4c', glowHi: '#fae0d2', trim: '#deaa64', banner: '#80161a', moss: '#462a2c', water: '#210a0e', water2: '#3c141a' },
  };
  function wideHash(i, j, act) { const v = Math.sin(i * 127.1 + j * 311.7 + act * 74.7) * 43758.5453; return v - Math.floor(v); }
  function wideR(x, col, a, b, w, h, al) {
    if (w <= 0 || h <= 0) return;
    if (al != null) { x.save(); x.globalAlpha = al; x.fillStyle = col; x.fillRect(a, b, w, h); x.restore(); }
    else { x.fillStyle = col; x.fillRect(a, b, w, h); }
  }

  // ---- v1.4.5: 발판·난간·계단·기둥·아케이드·비밀벽을 고퀄 32-bit 도트 아틀라스(wide_struct_act1~4.webp)에서 조합한다.
  //  아틀라스: tools/process_v145_tiles.py → tools/wide_struct_meta.json → data.js `WIDE_STRUCT`(사각형 메타 + geo).
  //  1 atlas px = 1 composite(bg) px = 0.5 world = 720p 화면 1px. 막별 팔레트(1 청록 성당 · 2 따뜻한 이끼 수로 · 3 핑크 회랑 · 4 월식 흑홍 외벽) 4종.
  //  ※ 번들(mini-bundle)에서는 WIDE_STRUCT.atlas 값(JSON 큰따옴표 경로)이 __bmsA() 를 타지 못해 IMG 에서 놓치고,
  //     그 결과 단색 회색/청록 사각형 폴백이 그려지던 문제를 고쳤다 — A() 로 해석하고 회색 막대 폴백은 아예 그리지 않는다.
  function wsData(act) {
    if (typeof WIDE_STRUCT === 'undefined' || !WIDE_STRUCT || !WIDE_STRUCT.atlas) return null;
    const raw = WIDE_STRUCT.atlas[act] || WIDE_STRUCT.atlas['1'] || WIDE_STRUCT.atlas[1];
    const im = IMG[raw] || IMG[A(raw)];
    if (!im || !im.width) return null;
    return { im: im, r: WIDE_STRUCT.pieces,
      stair: WIDE_STRUCT.stair || { dx: 42.07, top: 234.29, pitch: 24, rise: 16 },
      geo: WIDE_STRUCT.geo || { slabH: 80, railH: 36, balcSurf: 66, balcMidSurf: 60, axePivot: [62, 34], swW: 128, swH: 184, spikesH: 48 } };
  }
  // 아틀라스 사각형 r=[ax,ay,aw,ah] 을 (dx,dy) 에 w×dh 로 그린다. w<aw 이면 원본을 잘라 쓴다(발판 끝 마무리).
  function wsBlit(x, A, r, dx, dy, w, dh, flip) {
    const aw = r[2], ah = r[3];
    const dw = (w == null ? aw : Math.min(w, aw)), sh = (dh == null ? ah : dh);
    if (w == null || w >= aw) {
      if (flip) { x.save(); x.translate(dx + dw, dy); x.scale(-1, 1); x.drawImage(A.im, r[0], r[1], aw, ah, 0, 0, dw, sh); x.restore(); }
      else x.drawImage(A.im, r[0], r[1], aw, ah, dx, dy, dw, sh);
    } else {
      // 부분 모듈: 원본의 왼쪽(또는 반전 시 오른쪽) w 도트만 잘라 그린다
      const sw = Math.max(1, w);
      if (flip) { x.save(); x.translate(dx + w, dy); x.scale(-1, 1); x.drawImage(A.im, r[0] + aw - sw, r[1], sw, ah, 0, 0, w, sh); x.restore(); }
      else x.drawImage(A.im, r[0], r[1], sw, ah, dx, dy, w, sh);
    }
  }
  // 모듈 목록(list)을 가로로 이어 붙여 폭 sw 를 채운다. seed 로 모듈 순서·좌우 반전을 섞는다.
  function wsRow(x, A, list, sx, sy, sw, seed, dh) {
    if (!list || !list.length || sw <= 0) return;
    const n = list.length;
    let px = 0, k = 0;
    while (px < sw && k < 80) {
      const hv = wideHash((seed | 0) + k * 17, k * 7 + 3, n);
      const idx = ((seed | 0) + k + Math.floor(hv * n)) % n;
      const r = list[(idx + n) % n];
      const w = Math.min(r[2], sw - px);
      const flip = (((seed | 0) + k) % 2 === 1);
      wsBlit(x, A, r, sx + px, sy, w, dh == null ? r[3] : dh, flip);
      px += w; k++;
    }
  }

  // ---- v1.4.5 — 1층 바닥·석조 회랑 상판: 고퀄 석조 슬래브 모듈 4종(A 웅덩이 184 · B 81 · C 웅덩이 좌 280 · D 95)을
  //      [정방향·반전] 순서로 이어 폭 1280 을 정확히 채운다(모듈 합 184+81+280+184+81+280+95+95 = 1280).
  const SLAB_SEQ = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 0], [3, 1]];
  function paintSlabRow(x, A, sx, sy, totalW, offset, dh) {
    const list = A.r.slab; if (!list || !list.length) return;
    let px = 0, k = 0; const n = SLAB_SEQ.length;
    while (px < totalW && k < 24) {
      const it = SLAB_SEQ[(((offset | 0) + k) % n + n) % n];
      const r = list[it[0] % list.length]; if (!r) { k++; continue; }
      const w = Math.min(r[2], totalW - px);
      wsBlit(x, A, r, sx + px, sy, w, dh == null ? r[3] : dh, !!it[1]);
      px += r[2]; k++;
    }
  }

  // ---- 1층 바닥: 고퀄 석조 슬래브 스트립(이끼·균열·막별 발광 웅덩이)이 bg y 880..960 을 정확히 채운다.
  function paintWideFloor(x, P, act, A) {
    const R = (col, a, b, w, h, al) => wideR(x, col, a, b, w, h, al);
    const fy = 880, sh = (A.geo && A.geo.slabH) || 80;
    // AO shadow climbing the wall above the floor line
    for (let i = 0; i < 22; i++) R(P.dark, 0, fy - 22 + i, 1280, 1, 0.05 + 0.30 * (i / 21));
    for (let i = 0; i < 5; i++) R(P.dark, 0, fy - 5 + i, 1280, 1, 0.34 * Math.pow((i + 1) / 5, 1.6));
    // gothic slab strip — top surface + lip + foundation bricks (80px deep, reaches the bottom of the composite)
    paintSlabRow(x, A, 0, fy, 1280, (act * 3) % 8, sh);
    // act-coloured embers glinting on the slabs
    for (let px = 24; px < 1260; px += 46) {
      if (wideHash(px, 7, act) > 0.62) R(P.glow, px + Math.floor(wideHash(px, 3, act) * 18), fy + 34 + Math.floor(wideHash(px, 11, act) * 30), 3, 1, 0.38);
    }
    // soft dark lip where the slab meets the bottom edge
    for (let i = 0; i < 4; i++) R(P.dark, 0, fy + sh - 4 + i, 1280, 1, 0.16 * (i + 1) / 4);
  }

  // ---- v1.4.6 — 석조 코벨 받침(bracket 부품) 하나를 (cx, topY) 중심·윗면 기준으로 그리고 아래에 접지 AO 를 남긴다
  function wsCorbel(x, P, A, cx, topY, w, h, flip) {
    const r = A.r.bracket && A.r.bracket[0]; if (!r) return;
    const dw = w || r[2], dh = h || r[3], dx = Math.round(cx - dw / 2), dy = Math.round(topY);
    x.save();
    if (flip) { x.translate(dx + dw, dy); x.scale(-1, 1); x.drawImage(A.im, r[0], r[1], r[2], r[3], 0, 0, dw, dh); }
    else x.drawImage(A.im, r[0], r[1], r[2], r[3], dx, dy, dw, dh);
    x.restore();
    for (let i = 0; i < 8; i++) wideR(x, P.dark, dx + 10, dy + dh - 10 + i, dw - 20, 1, 0.20 * Math.pow(1 - i / 8, 1.6));
  }
  // ---- 석조 회랑: 돌난간 발루스터(rail) + 슬래브 몸체(slab) + 기둥머리(newel)·해골 부조 패널(skull) + 파손 이빨(teeth) + 코벨 받침/접지 AO
  function paintWideStone(x, P, act, s, A, seed) {
    const R = (col, a, b, w, h, al) => wideR(x, col, a, b, w, h, al);
    const sx = Math.round(s.x), sy = Math.round(s.y), sw = Math.round(s.w);
    const railH = (A.geo && A.geo.railH) || 36, slabH = (A.geo && A.geo.slabH) || 80;
    // soft shadow on the wall above the gallery, and AO under the slab lip onto the supports (v1.4.6: 30행으로 확장)
    for (let i = 0; i < 12; i++) R(P.dark, sx - 3, sy - railH - 12 + i, sw + 6, 1, 0.06 + 0.30 * (i / 11));
    for (let i = 0; i < 30; i++) R(P.dark, sx + 2, sy + slabH + i, sw - 4, 1, 0.50 * Math.pow(1 - i / 30, 1.8));
    // v1.4.6 — 슬래브 양옆 벽면에 드리우는 그림자
    for (let i = 0; i < 9; i++) { const al = 0.30 * (1 - i / 9); R(P.dark, sx - 9 + i, sy + 2, 1, slabH - 4, al); R(P.dark, sx + sw + 8 - i, sy + 2, 1, slabH - 4, al); }
    // stone balustrade above the walk surface
    wsRow(x, A, A.r.rail, sx, sy - railH, sw, seed + 3, railH);
    // gothic slab body
    paintSlabRow(x, A, sx, sy, sw, seed % 8, slabH);
    // carved pieces: newel posts on module joints, skull relief panels between them
    const nw = A.r.newel && A.r.newel[0], sk = A.r.skull && A.r.skull[0];
    const mod = 132;
    let k = 0;
    for (let px = sx + 66; px < sx + sw - 24; px += mod, k++) {
      const hv = wideHash(seed + k * 13, k * 7 + 1, act);
      if (hv < 0.42 && nw) {
        wsBlit(x, A, nw, Math.round(px - nw[2] / 2), sy - railH - 16, null, null, false);
      } else if (hv < 0.78 && sk) {
        wsBlit(x, A, sk, Math.round(px - sk[2] / 2), sy + 4, null, Math.min(sk[3], slabH - 10), (k % 2) === 0);
      }
    }
    // broken stone teeth hanging under the slab lip
    if (sw >= 150 && A.r.teeth && A.r.teeth.length) {
      for (let k2 = 0; k2 < 2; k2++) {
        const hv = wideHash(seed + k2 * 31, 71, act);
        if (hv > 0.56) {
          const t = A.r.teeth[Math.floor(hv * 97) % A.r.teeth.length];
          const tx = sx + 12 + Math.floor(wideHash(seed + k2, 21, act) * Math.max(1, sw - 70));
          const th = Math.min(t[3], 30);
          wsBlit(x, A, t, tx, sy + slabH - 6, t[2], th, (k2 % 2) === 1);
          for (let i = 0; i < 6; i++) R(P.dark, tx, sy + slabH - 6 + i, t[2], 1, 0.22 * (1 - i / 6));
        }
      }
    }
    // v1.4.6 — 석조 코벨 받침: 슬래브 밑면에 일정 간격으로 돌출 코벨을 세워 회랑이 벽에 박혀 있는 무게감을 준다
    const brk = A.r.bracket && A.r.bracket[0];
    if (brk) {
      const bw = brk[2], bh = brk[3], top = sy + slabH - 8;
      const xs = [sx + 10, sx + sw - 10 - bw];
      for (let px = sx + 10 + 148; px < sx + sw - 10 - bw - 44; px += 148) xs.push(Math.round(px));
      for (let i = 0; i < xs.length; i++) wsCorbel(x, P, A, Math.round(xs[i] + bw / 2), top, bw, bh, i % 2 === 1);
    }
    // crisp lit top line along the walk surface (feet line) + dark end caps
    R(P.hi, sx, sy, sw, 1, 0.24);
    R(P.line, sx - 1, sy + 1, 2, slabH - 2, 0.5); R(P.line, sx + sw - 1, sy + 1, 2, slabH - 2, 0.5);
  }

  // ---- v1.4.17 — 목재 발판 = '엄격한 평면 2D 측면도' 철제 장식 목재 빔 (승인안 2 · 2.5D 경사 상판 0 · 난간 위로 없음)
  //  v1.4.16 의 3/4 시점 발코니(기울어진 상판·난간·다리·사슬)를 통째로 폐기하고, 측면에서 본 수평 목재 빔으로 교체했다:
  //   윗면 = 걷는 면: 아틀라스 balc[0](좌측 끝 캡)·balc[1..3](마디 모듈 3종) 스프라이트의 0행이 합성 y = sy (= 플랫폼 y = P.y) 에 정확히 놓인다.
  //     (0..8 밝은 목재 립 → 9..47 마른 판자면 + 수직 철띠·리벳 → 48..56 리벳 박힌 철제 밴드 → 57..113 고딕 철제 스크롤 받침)
  //   조립: [좌측 끝 캡(capW)] + [마디 모듈 balc[1..] 3종을 좌→우로 번갈아 반복, 마지막 마디는 남은 폭만큼 소스에서 잘라 씀] + [우측 끝 캡(좌우 반전)]
  //     → 어떤 폭 sw 라도 1:1 픽셀 · 가로 압축 0 · 이음매 0 으로 정확히 채운다(모듈 3종 폭 50 = 스크롤 장식 주기 336 의 1/3 — 반복 주기 150px).
  //   붉은 문장 깃발(wbanner)은 철제 밴드 밑 고리에 매달아 빔 뒤에 그린다(고리 윗부분은 밴드에 가려지는 게 자연스럽다).
  function paintWideWood(x, P, act, s, A, seed) {
    const R = (col, a, b, w, h, al) => wideR(x, col, a, b, w, h, al);
    const sx = Math.round(s.x), sy = Math.round(s.y), sw = Math.round(s.w);
    const L = A.r.balc && A.r.balc[0], Ms = (A.r.balc || []).slice(1);
    if (!L || !Ms.length) return;
    const capW = L[2], lh = L[3];
    const beamH = (A.geo && A.geo.balcBeam) || 57;
    const frH = Math.max(1, lh - beamH);
    // 1) 벽면 AO: 빔 윗면 뒤 좁은 그늘 · 스크롤 받침 뒤를 어둡게(틈으로 비치는 벽이 가라앉아 철제 문양이 떠 보인다) · 받침 아래 드롭 섀도 · 좌우 끝 그늘
    for (let i = 0; i < 6; i++) R(P.dark, sx, sy - 7 + i, sw, 1, 0.05 + 0.20 * (i / 5));
    for (let i = 0; i < frH + 12; i++) R(P.dark, sx + 4, sy + beamH + i, sw - 8, 1, 0.34 * Math.pow(1 - i / (frH + 12), 1.3));
    for (let i = 0; i < 24; i++) R(P.dark, sx + 6, sy + lh - 2 + i, sw - 12, 1, 0.28 * Math.pow(1 - i / 24, 1.8));
    for (let i = 0; i < 8; i++) { const al = 0.30 * (1 - i / 8); R(P.dark, sx - 7 + i, sy + 8, 1, lh - 22, al); R(P.dark, sx + sw + 6 - i, sy + 8, 1, lh - 22, al); }
    // 2) 붉은 문장 깃발: 철제 밴드 밑 고리에서 늘어뜨린다 — 넓은 발판(>=250px)은 2폭(오른쪽은 좌우 반전), 좁으면 중앙 1폭
    const B = A.r.wbanner && A.r.wbanner[0];
    if (B) {
      const bw = B[2], bh = B[3], by = sy + beamH - 7;
      const n = sw >= 250 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const cxp = n === 1 ? sx + Math.round(sw / 2) : sx + Math.round(sw * (i === 0 ? 0.32 : 0.68));
        const dx = Math.round(cxp - bw / 2);
        for (let k = 0; k < 10; k++) R(P.dark, dx + 2, by + 10 + k, bw - 4, 1, 0.18 * (1 - k / 10));
        if (n === 2 && i === 1) { x.save(); x.translate(dx + bw, by); x.scale(-1, 1); x.drawImage(A.im, B[0], B[1], bw, bh, 0, 0, bw, bh); x.restore(); }
        else x.drawImage(A.im, B[0], B[1], bw, bh, dx, by, bw, bh);
      }
    }
    // 3) 빔: 좌측 캡 + 중간 모듈 3종 번갈아 반복(마지막은 잘라서) + 우측 캡(좌우 반전) — 윗면 0행이 sy(걷는 면)
    const cwL = Math.min(capW, Math.floor(sw / 2)), cwR = Math.min(capW, sw - cwL);
    x.drawImage(A.im, L[0], L[1], cwL, lh, sx, sy, cwL, lh);
    const midW = sw - cwL - cwR;
    if (midW > 0) {
      let px = 0, mi = 0;
      while (px < midW && mi < 64) {
        const m = Ms[mi % Ms.length]; mi++;
        const w = Math.min(m[2], midW - px);
        x.drawImage(A.im, m[0], m[1], w, m[3], sx + cwL + px, sy, w, m[3]);
        px += w;
      }
    }
    x.save(); x.translate(sx + sw, sy); x.scale(-1, 1); x.drawImage(A.im, L[0], L[1], cwR, lh, 0, 0, cwR, lh); x.restore();
    // 끝단 접지 그늘 + 윗면 걷는 줄 미세 보정 하이라이트
    R(P.dark, sx, sy + beamH, sw, 2, 0.38);
    R(P.hi, sx + 1, sy, sw - 2, 1, 0.16);
  }

  // ---- v1.4.9 — 석조 파편 발판(one-way): 성당 벽면에서 부서져 튀어나온 벽돌 덩어리.
  //   배경의 벽돌 켜쌓기 규칙·WIDE_PAL 팔레트 그대로 그려 배경과 한 몸처럼 붙는다:
  //   상단 캡스톤 켜 + 밝은 돌 엣지 하이라이트 · 켜쌓기 벽돌 몸통 · 깨진 계단형 아랫면 · 벽면 드롭 섀도 + 균열.
  function paintWideFragment(x, P, act, s, A, seed) {
    const R = (col, a, b, w, h, al) => wideR(x, col, a, b, w, h, al);
    const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const C = { hi: hex(P.hi), top: hex(P.top), top2: hex(P.top2), face: hex(P.face), face2: hex(P.face2), line: hex(P.line), dark: hex(P.dark), glowHi: hex(P.glowHi) };
    const rgb = (c, k, add) => { k = k == null ? 1 : k; add = add || 0; return 'rgb(' + Math.min(255, Math.round(c[0] * k + add)) + ',' + Math.min(255, Math.round(c[1] * k + add)) + ',' + Math.min(255, Math.round(c[2] * k + add)) + ')'; };
    const mix = (a, b, t) => 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
    const hsh = (i, j) => wideHash(seed + i * 13.7, j * 7.3, act * 5 + 1);
    const sx = Math.round(s.x), sy = Math.round(s.y), sw = Math.round(s.w);
    const capH = 9, course = 9;                       // 상단 캡스톤 한 켜 · 벽돌 켜 높이 (bg px)
    // 깨진 아랫면 실루엣: 폭을 13px 안팎 조각으로 나눠 조각마다 켜 수(2~5켜)를 다르게 → 계단형 파손
    const chunks = Math.max(4, Math.round(sw / 13));
    const deepSide = wideHash(seed, 11, act) < 0.5 ? 0 : 1;     // 한쪽이 더 깊게 부서져 떨어진다
    const rowsAt = [];
    for (let c = 0; c < chunks; c++) {
      const u = (c + 0.5) / chunks, skew = deepSide ? u : 1 - u;
      const edge = c === 0 || c === chunks - 1 ? -1 : 0;         // 양 끝은 한 켜 짧게
      const hv = wideHash(seed + c * 19, 3, act);
      rowsAt.push(clamp(Math.round(1.3 + skew * 4.0 + (hv - 0.5) * 1.1) + edge, 1, 6));
    }
    // 1) 벽면 균열: 발판 위·아래 벽면으로 갈라진 가는 균열선 (어두운 2px + 옆면 1px 밝은 쐐기)
    for (let i = 0; i < 4; i++) {
      const cx = sx + Math.round((0.12 + 0.24 * i + wideHash(seed + i * 7, 23, act) * 0.12) * sw);
      const up = 14 + Math.floor(wideHash(seed + i, 31, act) * 22);
      const dn = 10 + Math.floor(wideHash(seed + i, 37, act) * 16);
      let xx = cx;
      for (let k2 = 0; k2 < up; k2++) {
        R(C.dark, xx, sy - 4 - k2, 1, 1, 0.78 * (1 - k2 / up));
        if (k2 % 4 === 3) xx += (wideHash(seed + i * 3 + k2, 5, act) < 0.5 ? -1 : 1);
      }
      xx = cx; const yb = sy + capH + rowsAt[Math.min(chunks - 1, Math.floor((cx - sx) / sw * chunks))] * course;
      for (let k2 = 0; k2 < dn; k2++) {
        R(C.dark, xx, yb + 2 + k2, 1, 1, 0.6 * (1 - k2 / dn));
        if (k2 % 4 === 3) xx += (wideHash(seed + i * 5 + k2, 9, act) < 0.5 ? -1 : 1);
      }
    }
    // 2) 드롭 섀도: 발판 아래 벽면으로 떨어지는 그림자 + 좌우옆 벽면 그늘
    const maxDepth = capH + course * 6 + 8;
    for (let i = 0; i < 60; i++) R(C.dark, sx - 8, sy + 5 + i, sw + 16, 1, 0.5 * Math.pow(1 - i / 60, 1.7));
    for (let i = 0; i < 14; i++) { const al = 0.34 * (1 - i / 14); R(C.dark, sx - 12 + i, sy, 1, maxDepth, al); R(C.dark, sx + sw + 11 - i, sy, 1, maxDepth, al); }
    // 3) 몸통: 켜쌓기 벽돌 (조각별 켜 수만큼만 채운다 → 파손된 아랫면)
    for (let r = 0; r < 6; r++) {
      const y0 = sy + capH + r * course, y1 = y0 + course;
      let off = (r % 2) * 10 + Math.floor(hsh(r, 3) * 4);
      let px = sx - off, k = 0;
      while (px < sx + sw) {
        const bw = 18 + Math.floor(hsh(r * 17 + k, 7) * 8);
        const x0 = Math.round(px), x1 = x0 + bw;
        const a0 = Math.max(x0, sx), a1 = Math.min(x1, sx + sw);
        if (a1 > a0) {
          const c0 = Math.min(chunks - 1, Math.floor((a0 - sx) / sw * chunks));
          const c1 = Math.min(chunks - 1, Math.floor((a1 - 1 - sx) / sw * chunks));
          const need = r + 1;
          if (rowsAt[c0] >= need && rowsAt[c1] >= need) {
            const h1 = hsh(r * 31 + k, 11), h2 = hsh(r * 13 + k, 19);
            const tone = h1 < 0.3 ? 0.20 + h2 * 0.12 : (h1 < 0.7 ? 0.40 + h2 * 0.15 : 0.62 + h2 * 0.18);
            x.fillStyle = mix(C.face2, C.top2, tone);
            x.fillRect(a0, y0, a1 - a0 - 1, course - 1);
            if (h2 > 0.3) R(rgb(C.top2, 1, 22), a0 + 1, y0, Math.max(0, a1 - a0 - 3), 1, 0.34 * h1 + 0.14);
            R(C.dark, a0, y1 - 2, a1 - a0 - 1, 2, 0.5);
            R(C.dark, a1 - 1, y0, 1, course - 1, 0.6);
            if (h2 > 0.78) R(C.face2, a0 + 3, y0 + 3, Math.max(2, (a1 - a0) * 0.4), 1, 0.55);
          }
        }
        px += bw; k++;
      }
    }
    // 4) 파손면 그늘 테두리: 조각 바닥마다 어두운 2px + 옅은 AO, 옆면 수직 그늘
    for (let c = 0; c < chunks; c++) {
      const a0 = Math.round(sx + c * sw / chunks), a1 = Math.round(sx + (c + 1) * sw / chunks);
      const yb = sy + capH + rowsAt[c] * course;
      R(C.dark, a0, yb - 2, a1 - a0, 2, 0.72);
      R(C.dark, a0, yb, a1 - a0, 1, 0.4);
      for (let i = 0; i < 4; i++) R(C.dark, a0 + 1, yb + 1 + i, a1 - a0 - 2, 1, 0.24 * (1 - i / 4));
      R(C.dark, a0, sy + capH, 1, rowsAt[c] * course, 0.42);
      R(C.dark, a1 - 1, sy + capH, 1, rowsAt[c] * course, 0.52);
    }
    // 4-b) 부서진 틈에서 떨어져 나가려는 작은 벽돌 조각 1~2개 (몸통 아래 2px 틈)
    for (let i = 0; i < 2; i++) {
      if (wideHash(seed + i * 41, 53, act) < 0.35) continue;
      const cc = Math.floor(wideHash(seed + i * 7, 59, act) * (chunks - 1)) + 1;
      const bx = Math.round(sx + (cc - 0.5) * sw / chunks) - 7, by = sy + capH + rowsAt[cc] * course + 2;
      x.fillStyle = mix(C.face2, C.top2, 0.34 + wideHash(seed + i, 61, act) * 0.3);
      x.fillRect(bx, by, 12, 5); R(C.dark, bx, by + 4, 12, 1, 0.6); R(C.dark, bx + 11, by, 1, 5, 0.55); R(C.top2, bx + 1, by, 10, 1, 0.35);
    }
    // 5) 상단 캡스톤 한 켜: 길쭉한 다듬돌 + 밝은 윗면 엣지 (밟는 면 = sy)
    let cx0 = sx - 2;
    while (cx0 < sx + sw) {
      const cw = 22 + Math.floor(wideHash(cx0 * 0.37 + seed, 13, act) * 16);
      const a0 = Math.max(sx, cx0), a1 = Math.min(sx + sw, cx0 + cw);
      if (a1 > a0) {
        x.fillStyle = mix(C.face, C.top, 0.30 + wideHash(cx0, 17, act) * 0.22);   // 벽돌보다 한 단계 밝은 다듬돌
        x.fillRect(a0, sy, a1 - a0 - 1, capH - 1);
        R(C.hi, a0, sy, a1 - a0 - 1, 1, 0.86);                                     // 윗면 밝은 엣지 (발을 얹는 선)
        R(rgb(C.top, 1, 30), a0, sy + 1, a1 - a0 - 1, 1, 0.66);
        R(C.top2, a0, sy + 4, a1 - a0 - 1, 1, 0.34);
        R(C.dark, a0, sy + capH - 2, a1 - a0 - 1, 2, 0.62);                        // 캡스톤 밑 그늘
        R(C.dark, a1 - 1, sy, 1, capH - 1, 0.6);                                   // 돌 사이 이음매
        if (wideHash(cx0, 29, act) > 0.55) R(C.dark, a0 + 2, sy + 1, Math.min(6, Math.max(1, a1 - a0 - 4)), 1, 0.34);
      }
      cx0 += cw;
    }
    // 6) 발판 윗선 강조 하이라이트: 막 팔레트의 빛(1막 청록 · 2막 주황 · 3막 로즈 · 4막 적월) 점선 글린트
    for (let px = sx + 5; px < sx + sw - 5; px += 3) {
      const hv = wideHash(px, seed % 101, act);
      if (hv > 0.4) R(C.glowHi, px, sy, 2, 1, 0.34 * hv + 0.14);
    }
    // 양 끝 단면 (벽에 박혀 부서진 끝)
    R(C.line, sx - 1, sy + 1, 1, capH + course * 2 + 2, 0.7); R(C.line, sx + sw, sy + 1, 1, capH + course * 2 + 2, 0.62);
    // 7) 캡스톤 바로 위 벽면이 까져 드러난 흔적 (벽이 부서져 파편이 튀어나온 자리)
    for (let i = 0; i < 6; i++) {
      const hx2 = sx + 6 + Math.floor(wideHash(seed + i * 3, 41, act) * Math.max(1, sw - 24));
      const hw2 = 5 + Math.floor(wideHash(seed + i, 43, act) * 10);
      R(C.dark, hx2, sy - 4 - (i % 3) * 2, hw2, 2, 0.42);
    }
  }

  // ---- 회랑 밀을 받치는 홈 파인 대성당 기둥(column 스프라이트: 캐피털·원주·받침대 한 장)을 층간 높이에 맞춰 그린다
  function paintWideSupports(x, P, act, L, A) {
    const R = (col, a, b, w, h, al) => wideR(x, col, a, b, w, h, al);
    const tiers = [448, 592, 736, 880];
    const col = A.r.column && A.r.column[0];
    if (!col) return;
    const slabH = (A.geo && A.geo.slabH) || 80;
    for (const s of L.surfaces || []) {
      if (s.k === 'frag' || s.k === 'wood') continue;   // v1.4.9 파편 발판 · v1.4.17 목재 발판(철제 스크롤 받침이 벽에서 지탱) — 아래 기둥을 세우지 않는다
      const sx = Math.round(s.x), sw = Math.round(s.w), sy = Math.round(s.y);
      const nextY = tiers.find(y => y > sy + 4); if (nextY == null) continue;
      const top = sy + slabH - 4;
      const h = nextY - top; if (h < 20) continue;
      const cols = sw >= 300 ? [sx + 40, sx + Math.round(sw / 2), sx + sw - 40]
                 : sw >= 150 ? [sx + 38, sx + sw - 38]
                 : [sx + Math.round(sw / 2)];
      for (const cxp of cols) {
        const pw = Math.max(20, Math.round(col[2] * h / col[3]));
        const dx = Math.round(cxp - pw / 2);
        x.drawImage(A.im, col[0], col[1], col[2], col[3], dx, top, pw, h);
        for (let i = 0; i < 8; i++) R(P.dark, dx - 4, top + i, pw + 8, 1, 0.36 * Math.pow(1 - i / 8, 1.7));
        // v1.4.6 — 기둥 밑동 접지 AO + 기둥 양옆 벽면 그림자
        for (let i = 0; i < 12; i++) R(P.dark, dx - 10, nextY - 12 + i, pw + 20, 1, 0.30 * (i / 11));
        for (let i = 0; i < 8; i++) { const al = 0.20 * (1 - i / 8); R(P.dark, dx + pw - 1 + i * 2, top + 8, 1, h - 12, al); R(P.dark, dx - i * 2, top + 8, 1, h - 12, al); }
      }
    }
  }

  // ---- 배경 아케이드: 막별 횃불이 걸린 고딕 3-bay 아치(arcade)를 1층 바닥 뒤 중경에 세워 성당 내부 깊이감을 준다(발판·기둥·계단 뒤 레이어)
  function paintWideArcade(x, P, act, A, seed) {
    const ar = A.r.arcade && A.r.arcade[0]; if (!ar) return;
    const xs = [40 + Math.floor(wideHash(seed, 5, act) * 56), 660 + Math.floor(wideHash(seed, 9, act) * 70)];
    for (let i = 0; i < xs.length; i++) {
      const dx = xs[i], dy = 880 - ar[3] + 2;
      x.drawImage(A.im, ar[0], ar[1], ar[2], ar[3], dx, dy, ar[2], ar[3]);
      // fade the arcade top into the painted backdrop so it reads as mid-ground stonework
      for (let k = 0; k < 26; k++) wideR(x, P.dark, dx, dy + k, ar[2], 1, 0.42 * Math.pow(1 - k / 26, 1.5));
    }
  }

  function paintWideRoom(x, act, L, A) {
    const P = WIDE_PAL[act] || WIDE_PAL[1];
    // v1.4.5 — 아틀라스가 로드되지 않았을 때 단색 회색/청록 사각형 폴백을 절대 그리지 않는다: 배경만 남기고 반환.
    if (!A) return;
    paintWideFloor(x, P, act, A);
    paintWideArcade(x, P, act, A, act * 7 + 3);
    paintWideSupports(x, P, act, L, A);
    const order = (s) => (s.k === 'wood' ? 1 : 0);
    const list = (L.surfaces || []).slice().sort((a, b) => order(a) - order(b) || a.y - b.y || a.x - b.x);
    const seedOf = (s) => Math.floor(wideHash(Math.round(s.x), Math.round(s.y), act * 3 + 1) * 100000);
    for (const s of list) {
      if (s.k === 'frag') paintWideFragment(x, P, act, s, A, seedOf(s));
      else if (s.k === 'wood') paintWideWood(x, P, act, s, A, seedOf(s));
      else paintWideStone(x, P, act, s, A, seedOf(s));
    }
  }

  // (act, layout) 조합마다 1280×960 합성 캔버스를 한 번만 굽는다 — 배경 WebP + 레이아웃 발판 도트 타일
  function ensureWideComposite(act, layout) {
    const lid = (typeof WIDE_LAYOUTS !== 'undefined' && WIDE_LAYOUTS[layout]) ? layout : 'A';
    const key = 'proc:wide' + act + lid;
    if (IMG[key]) return key;
    const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 960;
    const x = cv.getContext('2d');
    const bgSrc = IMG[(typeof WIDE_BG !== 'undefined' && WIDE_BG[act]) || ('assets/bg_wide_act' + act + '.webp')];
    if (bgSrc) {
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(bgSrc, 0, 0, 1280, 960);
    } else { x.fillStyle = '#0a1016'; x.fillRect(0, 0, 1280, 960); }
    x.imageSmoothingEnabled = false;
    // subtle vertical grade: deepen the vault top & the bottom edge so the lit stone floors stay readable
    const g = x.createLinearGradient(0, 0, 0, 960);
    g.addColorStop(0, 'rgba(4,7,12,0.34)'); g.addColorStop(0.30, 'rgba(4,7,12,0.07)'); g.addColorStop(0.70, 'rgba(4,7,12,0.0)'); g.addColorStop(1, 'rgba(4,7,12,0.26)');
    x.fillStyle = g; x.fillRect(0, 0, 1280, 960);
    paintWideRoom(x, act, (typeof WIDE_LAYOUTS !== 'undefined' && WIDE_LAYOUTS[lid]) || { surfaces: [] }, wsData(act));
    IMG[key] = cv;
    return key;
  }

  // v1.4.14 성능: 배경을 기기 픽셀 해상도(renderScale/2 배)로 방 진입 시 한 번만 고품질로 굽고,
  //   매 프레임은 1:1 무보간 blit 만 한다. (DPR3 휴대폰에서 1280×960 배경을 1920×1440 으로 매 프레임
  //   보간 확대하던 비용 제거 — 화질은 오히려 선명해진다. renderScale 2(720p)에서는 원본이 그대로 1:1.)
  const BG_SCALED = {}, BG_SCALED_ORDER = [];
  function scaledBg(bg, key) {
    const k = renderScale / 2;                 // bg px → 기기 px
    const sk = key + '@' + renderScale;
    let c = BG_SCALED[sk];
    if (c) return c;
    c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bg.width * k)); c.height = Math.max(1, Math.round(bg.height * k));
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = k !== 1; x.imageSmoothingQuality = 'high';
    x.drawImage(bg, 0, 0, c.width, c.height);
    BG_SCALED[sk] = c; BG_SCALED_ORDER.push(sk);
    while (BG_SCALED_ORDER.length > 2) delete BG_SCALED[BG_SCALED_ORDER.shift()];   // 모바일 메모리: 최근 2개만 유지
    return c;
  }
  function drawRoomBackground(room) {
    const bg = IMG[room.bg];
    if (!bg) { ctx.fillStyle = '#0a1016'; ctx.fillRect(G.camX - 20, (G.camY || 0) - 20, W + 40, H + 40); return; }
    const bw = bg.width * 0.5, bh = bg.height * 0.5;
    const prev = ctx.imageSmoothingEnabled;
    const sb = renderScale === 2 ? bg : scaledBg(bg, room.bg);
    ctx.imageSmoothingEnabled = false;      // sb 는 기기 픽셀 1:1(=bg px × renderScale/2) → 보간 없이 그대로 복사
    const sw = sb.width, sh = sb.height;
    if (room.bgTile) {
      // mirror-tiled across the room: the painted floor slab line stays continuous edge to edge at 1:1 scroll
      const n = Math.ceil((room.w + 2) / bw) + 1;
      for (let i = 0; i < n; i++) {
        const x0 = i * bw;
        if (i % 2 === 0) ctx.drawImage(sb, 0, 0, sw, sh, x0, 0, bw, bh);
        else { ctx.save(); ctx.translate(x0 + bw, 0); ctx.scale(-1, 1); ctx.drawImage(sb, 0, 0, sw, sh, 0, 0, bw, bh); ctx.restore(); }
      }
    } else {
      ctx.drawImage(sb, 0, 0, sw, sh, 0, 0, bw, bh);
    }
    ctx.imageSmoothingEnabled = prev;
  }

  // crisp contact shadow at GROUND_Y under any standing sprite/prop (1px ellipse core + soft halo)
  function groundShadow(x, y, rx, ry, a) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,' + (a == null ? 0.44 : a) + ')';
    ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,' + (a == null ? 0.26 : a * 0.6) + ')';
    ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // deterministic pixel ground detail right on GROUND_Y (grass tufts, pebbles, cracks) so sprites sit on a living floor
  function drawGroundDetail(room) {
    if (!room.gdeco) {
      const arr = []; let seed = (room.w * 7 + 1337) % 2147483647;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const step = room.kind === 'village' ? 17 : 23;
      for (let x = 8; x < room.w - 4; x += step + Math.floor(rnd() * 9)) arr.push({ x: Math.round(x), t: rnd(), k: rnd() });
      room.gdeco = arr;
    }
    const f = room.floorY;
    const dark = room.act >= 3 ? '#3a1418' : '#12302e';
    const lite = room.act >= 3 ? '#7a2a2c' : '#2f6a62';
    for (const d of room.gdeco) {
      if (d.t < 0.5) {        // grass tuft
        ctx.fillStyle = dark; ctx.fillRect(d.x, f - 1, 1, 1); ctx.fillRect(d.x + 2, f - 2, 1, 2); ctx.fillRect(d.x + 4, f - 1, 1, 1);
        ctx.fillStyle = lite; ctx.fillRect(d.x + 2, f - 3, 1, 1); ctx.fillRect(d.x + 1, f - 1, 1, 1);
      } else if (d.t < 0.82) { // pebble sitting on the line
        ctx.fillStyle = '#4a5560'; ctx.fillRect(d.x, f, 3, 2); ctx.fillStyle = '#7d8b98'; ctx.fillRect(d.x, f, 2, 1);
      } else {                 // floor chip / crack below the line
        ctx.fillStyle = 'rgba(6,8,12,.6)'; ctx.fillRect(d.x, f + 2, 5, 1); ctx.fillRect(d.x + 2, f + 3, 2, 1);
      }
    }
  }

  // ============================================================
  //  v1.4.14 — 화면 전체 그라데이션 스프라이트 캐시 (모바일 렉 원인 제거)
  //   기존 render()/drawAtmoBack() 은 매 프레임 화면 전체(백킹 2400×1080)에
  //   ① 하단 어두운 선형 그라데이션 ② 안개 원형 그라데이션 3장 ③ 비네트 원형 그라데이션 1장 = 5장을
  //   매번 새로 계산해 칠했다(실측 DPR3에서 프레임 33ms → 60fps 16.7ms의 대부분).
  //   픽셀 값은 그대로 두고, 한 번 구운 스프라이트를 drawImage 로 blit 만 한다.
  // ============================================================
  let SCREEN_SPR_KEY = '';
  const SCREEN_SPR = { grade: null, vignette: null };
  const MIST_SPR = {};
  function ensureScreenSprites() {
    const key = W + 'x' + H;
    if (SCREEN_SPR_KEY === key && SCREEN_SPR.grade) return;
    SCREEN_SPR_KEY = key;
    // ① 하단 어두운 그라데이션: 전체 화면 H 기준 55% → 100% 구간 rgba(4,6,10, 0 → .62) (4×H 논리 해상도 → 계단 없음)
    {
      const c = document.createElement('canvas'); c.width = 4; c.height = H;
      const x = c.getContext('2d');
      const g = x.createLinearGradient(0, H * 0.55, 0, H);
      g.addColorStop(0, 'rgba(4,6,10,0)'); g.addColorStop(1, 'rgba(4,6,10,.62)');
      x.fillStyle = g; x.fillRect(0, 0, 4, H);
      SCREEN_SPR.grade = c;
    }
    // ② 비네트: 중심(W/2,H/2) 반지름 H*0.42 → H*0.95, rgba(0,0,0, 0 → .5) (논리 해상도 W×H → 3× 최근접 확대에서도 띠 없음)
    {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      SCREEN_SPR.vignette = c;
    }
  }
  function drawScreenGrade() {
    ensureScreenSprites();
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(SCREEN_SPR.grade, 0, 0, W, H);
    ctx.restore();
  }
  function drawVignette() {
    ensureScreenSprites();
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(SCREEN_SPR.vignette, 0, 0, W, H);
    ctx.restore();
  }
  // 안개 원형 그라데이션 1장(반지름 235) — 색만 다르므로 teal/crimson 2종을 1회 굽는다
  function mistSprite(crimson) {
    const k = crimson ? 'crimson' : 'teal';
    if (MIST_SPR[k]) return MIST_SPR[k];
    const c = document.createElement('canvas'); c.width = 192; c.height = 192;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(96, 96, 0, 96, 96, 96);
    g.addColorStop(0, crimson ? 'rgba(160,50,46,.075)' : 'rgba(70,180,176,.075)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 192, 192);
    return (MIST_SPR[k] = c);
  }
  // screen-space atmosphere: drifting mist bands + faint light shafts (teal in holy places, red under the blood moon)
  function drawAtmoBack(cam, room) {
    const t = G.time;
    const crimson = (G.scene === 'combat' || G.scene === 'boss') && (room.act || 1) >= 3;
    const bossCrimson = G.scene === 'boss' || G.scene === 'temple';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // v1.4.14 성능: 화면 전체 원형 그라데이션 3장 → 미리 구운 안개 스프라이트를 원의 경계 상자(470×470)에만 blit
    const mist = mistSprite(crimson);
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < 3; i++) {
      const sp = 7 + i * 4;
      const x = ((t * sp + i * 340 - cam * (0.12 + i * 0.05)) % (W + 420) + (W + 420)) % (W + 420) - 210;
      const y = H * (0.5 + i * 0.13) + Math.sin(t * 0.4 + i * 2.1) * 8;
      ctx.drawImage(mist, x - 235, y - 235, 470, 470);
    }
    ctx.imageSmoothingEnabled = false;
    const sc = crimson ? '255,86,72' : '120,232,220';
    for (let i = 0; i < 3; i++) {
      const x0 = W * (0.6 + i * 0.12) + Math.sin(t * 0.25 + i * 1.4) * 12;
      ctx.globalAlpha = 0.045 + 0.03 * Math.sin(t * 0.6 + i * 1.7);
      const lg = ctx.createLinearGradient(x0, 0, x0 - 130, H * 0.92);
      lg.addColorStop(0, 'rgba(' + sc + ',1)'); lg.addColorStop(1, 'rgba(' + sc + ',0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 26, 0); ctx.lineTo(x0 - 98, H); ctx.lineTo(x0 - 152, H); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // draw a generated prop sprite anchored at its bottom-center (world units)
  function drawProp(name, x, footY, h, opts) {
    const img = IMG[name]; if (!img) return false;
    opts = opts || {};
    const dh = h, dw = dh * img.width / img.height;
    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    ctx.translate(x, footY);
    if (opts.rot) ctx.rotate(opts.rot);
    if (opts.sx != null || opts.sy != null) ctx.scale(opts.sx == null ? 1 : opts.sx, opts.sy == null ? 1 : opts.sy);
    ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    ctx.restore();
    return true;
  }

  function drawAmbient() {
    ctx.save();
    for (const a of G.amb) {
      const x = ((a.x - G.camX * 0.4) % W + W) % W + G.camX;
      ctx.globalAlpha = a.a * (0.6 + 0.4 * Math.sin(G.time * 2 + a.ph));
      ctx.fillStyle = a.c; ctx.fillRect(Math.round(x), Math.round(a.y), a.s, a.s);
    }
    ctx.restore();
  }

  // The painted background ledge IS the platform (1:1 locked, see ACT_SURFACES): no fake gray slab is drawn.
  // Only a whisper-thin top-edge glint, gold end ticks and drifting dust motes mark it as a live foothold.
  function drawPlatform(p) {
    const x = Math.round(p.x), y = Math.round(p.y), w = Math.round(p.w), t = G.time;
    const hidden = p.hidden;   // ledge that also glows milder when far away
    const dx = P.x - (p.x + p.w / 2);
    const near = P.y > p.y - 6 && Math.abs(dx) < p.w / 2 + 150;
    const a = 0.14 + (near ? 0.16 : 0) + Math.sin(t * 2.4 + x * 0.06) * 0.05;
    // v1.3.1 — 복층 방 발판 글린트는 재질·막 팔레트에 맞춘다(석조=청백/핑크빛 · 나무 다리=따뜻한 금빛)
    const roomAct = (G.room && G.room.act) || 1;
    const woodP = p.k === 'wood';
    const lineCol = woodP ? '255,224,160' : (roomAct >= 3 ? '255,214,208' : '196,244,238');
    const dustCol = woodP ? '#ffe9b8' : (roomAct >= 3 ? '#ffd8d0' : '#c8f5ef');
    ctx.save();
    ctx.fillStyle = 'rgba(' + lineCol + ',' + clamp(a, 0, 0.6).toFixed(3) + ')';
    ctx.fillRect(x, y, w, 1);
    ctx.fillStyle = 'rgba(255,214,106,' + clamp(a * 0.85, 0, 0.6).toFixed(3) + ')';
    ctx.fillRect(x, y, Math.min(3, w), 1); ctx.fillRect(x + w - Math.min(3, w), y, Math.min(3, w), 1);
    // drifting dust sparkles hovering over the stone
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.32 + i * 0.37 + x * 0.017) % 1;
      const px = x + 4 + ((i * 53 + x * 0.7) % Math.max(6, w - 8));
      const py = y - 1 - ph * 7;
      ctx.globalAlpha = (1 - ph) * (near ? 0.5 : 0.28); ctx.fillStyle = dustCol;
      ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
    ctx.restore();
  }

  function drawExitDoor(room) {
    if (room.branch) {
      const op = room.exitOpen;
      drawOneDoor(room, room.w - 120, op ? '#ff8a8a' : '#5a4a50', room.exitOpen ? '◀ 왼쪽 문' : '봉인', op ? 0.5 : 0.12);
      drawOneDoor(room, room.w - 46, op ? '#ffd76a' : '#5a4a50', room.exitOpen ? '오른쪽 문 ▶' : '봉인', op ? 0.5 : 0.12);
      return;
    }
    drawOneDoor(room, room.w - 46, '#4de3d2', room.kind === 'boss' ? (room.act === 4 ? '여명' : '다음 막') : '다음 구역', 0.55);
  }
  function drawOneDoor(room, x, col, lb, glowK) {
    const y = room.floorY, t = G.time;
    const rgb = col === '#4de3d2' ? '77,227,210' : col === '#ff8a8a' ? '255,120,120' : col === '#ffd76a' ? '255,215,106' : '90,74,80';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = (glowK || 0.5) + Math.sin(t * 3) * 0.12;
    const gg = ctx.createRadialGradient(x, y - 56, 4, x, y - 56, 86);
    gg.addColorStop(0, 'rgba(' + rgb + ',' + (pulse * 0.6) + ')'); gg.addColorStop(0.5, 'rgba(' + rgb + ',.16)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y - 56, 86, 0, Math.PI * 2); ctx.fill();
    const gp = ctx.createRadialGradient(x, y, 2, x, y, 54);
    gp.addColorStop(0, 'rgba(' + rgb + ',.28)'); gp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gp; ctx.beginPath(); ctx.ellipse(x, y, 54, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    groundShadow(x, y, 26, 4.6, 0.46);
    if (drawProp('assets/exit_door.png', x, y + 0.5, 110, { sy: 1 + Math.sin(t * 3) * 0.012, sx: 1 - Math.sin(t * 3) * 0.008, alpha: 0.4 + glowK })) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14 + Math.sin(t * 4) * 0.05;
      drawProp('assets/exit_door.png', x, y + 2, 110, { alpha: 0.4 + glowK }); ctx.restore();
    } else {
      ctx.save(); ctx.globalAlpha = 0.85 + Math.sin(t * 3) * 0.1;
      const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
      g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.5, 'rgba(' + rgb + ',.55)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g; ctx.fillRect(x - 14, y - 76, 28, 76);
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = col === '#5a4a50' ? '#8d8a90' : '#fff6e0'; ctx.font = '9px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(4,10,12,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.strokeText(lb, x, y - 120); ctx.fillText(lb, x, y - 120);
    ctx.restore();
  }

  function drawVillageProps(room) {
    const f = room.floorY;
    const bx = room.props.bonfire;
    const t = G.time;

    // ---- 대장장이 모루 (v1.4.5 고퀄 룬 석대 & 잉걸불 모루) — beside the forge, base exactly on GROUND_Y
    const ax = room.props.anvil;
    groundShadow(ax, f, 30, 5.2, 0.5);
    drawProp('assets/anvil.webp', ax, f + 0.5, 56);

    // ---- 약탈자 상인 천막/가판대 (v1.4.5 고딕 상인 마차) — merchant stands in front of it on flat ground
    const sx = room.props.stall;
    groundShadow(sx, f, 52, 7.0, 0.5);
    drawProp('assets/stall.webp', sx, f + 1, 102);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(sx, f - 56, 2, sx, f - 56, 58);
    lg.addColorStop(0, 'rgba(255,184,104,' + (0.14 + Math.sin(t * 5.3) * 0.04) + ')'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(sx, f - 56, 58, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // ---- 침묵의 화톳불 (teal spirit brazier) — open central plaza, clear of the chapel wall
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.42 + Math.sin(t * 6.5) * 0.06;
    const gg = ctx.createRadialGradient(bx, f - 44, 4, bx, f - 44, 108);
    gg.addColorStop(0, 'rgba(77,227,210,' + pulse + ')'); gg.addColorStop(0.42, 'rgba(40,160,150,.16)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(bx, f - 44, 108, 0, Math.PI * 2); ctx.fill();
    const gp = ctx.createRadialGradient(bx, f, 2, bx, f, 84);
    gp.addColorStop(0, 'rgba(77,227,210,.24)'); gp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gp; ctx.beginPath(); ctx.ellipse(bx, f, 84, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    groundShadow(bx, f, 32, 5.6, 0.5);
    const bfl = 1 + Math.sin(t * 7.3) * 0.020 + Math.sin(t * 11.1) * 0.010;
    drawProp('assets/bonfire.webp', bx, f + 0.5, 96, { sy: bfl, sx: 1 - (bfl - 1) * 0.5 });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 + Math.sin(t * 9) * 0.04;
    drawProp('assets/bonfire.webp', bx, f + 0.5, 96, { sy: bfl, sx: 1 - (bfl - 1) * 0.5 });
    ctx.restore();
    // rising sparks
    if (Math.random() < 0.3) addFx({ type: 'spark', x: bx + rand(-18, 18), y: f - 56, vx: rand(-8, 8), vy: -rand(18, 44), life: 0.9, color: '#8ff5ea', env: true });

    // ---- 성채 입구 (castle gate) — far right, in front of the eastern house
    const gx = room.props.gate;
    const gh = 132;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rgp = 0.5 + Math.sin(t * 2.4) * 0.14;
    const ggr = ctx.createRadialGradient(gx, f - 58, 6, gx, f - 58, 130);
    ggr.addColorStop(0, 'rgba(212,60,60,' + (rgp * 0.42) + ')'); ggr.addColorStop(0.5, 'rgba(150,40,40,.12)'); ggr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ggr; ctx.beginPath(); ctx.arc(gx, f - 58, 130, 0, Math.PI * 2); ctx.fill();
    const ggp = ctx.createRadialGradient(gx, f, 2, gx, f, 90);
    ggp.addColorStop(0, 'rgba(212,60,60,.22)'); ggp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ggp; ctx.beginPath(); ctx.ellipse(gx, f, 90, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    groundShadow(gx, f, 58, 7, 0.55);
    if (drawProp('assets/gate_castle.png', gx, f + 0.5, gh)) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.1 + Math.sin(t * 2.4) * 0.04;
      drawProp('assets/gate_castle.png', gx, f + 0.5, gh);
      ctx.restore();
    }
    ctx.save();
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(8,6,8,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.font = '10px Galmuri11, Pretendard, sans-serif'; ctx.fillStyle = '#f2d9a6';
    ctx.strokeText('성채 입구', gx, f - gh - 26); ctx.fillText('성채 입구', gx, f - gh - 26);
    ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.fillStyle = '#d9a292';
    ctx.strokeText('붉은 달의 첨탑으로', gx, f - gh - 15); ctx.fillText('붉은 달의 첨탑으로', gx, f - gh - 15);
    ctx.restore();
  }

  function drawTempleProps(room) {
    const f = room.floorY;
    const ax = room.props.altar, px = room.props.portal;
    const t = G.time;
    // ---- 기억의 제단
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ag = 0.42 + Math.sin(t * 3.2) * 0.08;
    const gg = ctx.createRadialGradient(ax, f - 40, 4, ax, f - 40, 92);
    gg.addColorStop(0, 'rgba(77,227,210,' + ag + ')'); gg.addColorStop(0.5, 'rgba(40,150,150,.14)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ax, f - 40, 92, 0, Math.PI * 2); ctx.fill();
    const agp = ctx.createRadialGradient(ax, f, 2, ax, f, 70);
    agp.addColorStop(0, 'rgba(77,227,210,.22)'); agp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = agp; ctx.beginPath(); ctx.ellipse(ax, f, 70, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    groundShadow(ax, f, 30, 5.4, 0.5);
    if (drawProp('assets/altar_memory.png', ax, f + 0.5, 104)) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14 + Math.sin(t * 4) * 0.05;
      drawProp('assets/altar_memory.png', ax, f + 0.5, 104);
      ctx.restore();
    }
    // rising soul wisps
    for (let i = 0; i < 4; i++) {
      const yy = f - 78 - ((t * 22 + i * 20) % 60);
      ctx.globalAlpha = 0.55 * (1 - ((t * 22 + i * 20) % 60) / 60);
      ctx.fillStyle = '#8ff5ea'; ctx.fillRect(ax + Math.sin(t * 3 + i * 2) * 12, yy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // ---- 여명의 문
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pg = 0.5 + Math.sin(t * 3.2) * 0.12;
    const g2 = ctx.createRadialGradient(px, f - 72, 4, px, f - 72, 124);
    g2.addColorStop(0, 'rgba(130,250,238,' + (pg * 0.6) + ')'); g2.addColorStop(0.5, 'rgba(50,170,160,.22)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(px, f - 72, 124, 0, Math.PI * 2); ctx.fill();
    const pgp = ctx.createRadialGradient(px, f, 2, px, f, 78);
    pgp.addColorStop(0, 'rgba(120,240,230,.26)'); pgp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pgp; ctx.beginPath(); ctx.ellipse(px, f, 78, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    groundShadow(px, f, 46, 6.4, 0.5);
    if (drawProp('assets/portal_dawn.png', px, f + 0.5, 160, { sy: 1 + Math.sin(t * 2.2) * 0.012 })) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14 + Math.sin(t * 3.4) * 0.05;
      drawProp('assets/portal_dawn.png', px, f + 0.5, 160);
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#7ff3e6'; ctx.lineWidth = 2;
    for (let k = 0; k < 2; k++) { ctx.globalAlpha = 0.4 - k * 0.16; ctx.beginPath(); ctx.ellipse(px, f - 66, 26 - k * 6 + Math.sin(t * 2 + k) * 3, 52 - k * 8, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(4,8,10,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.fillStyle = '#d9fffa'; ctx.font = '9px Galmuri11, Pretendard, sans-serif';
    ctx.strokeText('여명의 문', px, f - 176); ctx.fillText('여명의 문', px, f - 176);
    ctx.fillStyle = '#8ff5ea';
    ctx.strokeText('기억의 제단', ax, f - 122); ctx.fillText('기억의 제단', ax, f - 122);
    ctx.restore();
  }

  function drawDungeonProps(room) {
    const f = room.floorY, t = G.time;
    // ---- 청록 잔불 (안식 화톳불) · v1.4.7: 눈먼 서기관 잔영은 제거됐다
    if (room.bonfire) {
      const bx = room.bonfire.x;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const pulse = (room.bonfire.used ? 0.2 : 0.42) + Math.sin(t * 6.5) * 0.06;
      const gg = ctx.createRadialGradient(bx, f - 44, 4, bx, f - 44, 104);
      gg.addColorStop(0, 'rgba(77,227,210,' + pulse + ')'); gg.addColorStop(0.42, 'rgba(40,160,150,.16)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(bx, f - 44, 104, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      groundShadow(bx, f, 30, 5.2, 0.48);
      const bfl = (room.bonfire.used ? 0.7 : 1) + Math.sin(t * 7.3) * 0.020;
      drawProp('assets/bonfire.webp', bx, f + 0.5, 92, { sy: bfl, sx: 1 - (bfl - 1) * 0.5, alpha: room.bonfire.used ? 0.78 : 1 });
      ctx.save(); ctx.fillStyle = '#b8fff6'; ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(4,10,12,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText('청록 잔불', bx, f - 104); ctx.fillText('청록 잔불', bx, f - 104); ctx.restore();
    }
    // ---- 석판 제단 (3택 1)
    if (room.altar3) drawShrine3(room.altar3);
    // ---- 부서지는 나무상자(v1.4.5 사슬 두른 고퀄 보급 상자) · 항아리
    for (const c of room.crates || []) if (!c.dead) {
      const jar = c.type === 'jar';
      groundShadow(c.x, c.y, jar ? 14 : 26, jar ? 3.4 : 4.6, 0.42);
      drawProp(jar ? 'assets/jar.png' : 'assets/prop_crate.webp', c.x, c.y + 0.5, jar ? 28 : 39, { sy: 1 + Math.sin(t * 2 + c.x) * 0.01 });
    }
    // ---- 바닥 가시 (v1.4.5 피 묻은 가시 바닥 도트 스트립 — 아틀라스 스트립을 가시 폭만큼 타일링)
    for (const sp of room.spikes || []) {
      const y = f, A = wsData(room.act), r = A && A.r.spikes && A.r.spikes[0];
      if (r) {
        const h = 22, sw = r[2] * (h / r[3]);   // 22 world tall (히트박스 16) — 스트립 비율 유지
        for (let px = sp.x; px < sp.x + sp.w - 0.5; px += sw) {
          const w = Math.min(sw, sp.x + sp.w - px);
          ctx.drawImage(A.im, r[0], r[1], r[2] * (w / sw), r[3], px, y - h + 0.8, w, h);
        }
      }
    }
    // ---- 처형 진자 도끼
    for (const pd of room.pendulums || []) drawPendulum(pd);
    // ---- 감옥 철문 뒤 레이어(v1.4.12 성벽 단면 터널 — 석탑 상단·단면 보·피어·슬롯·3연 아치 터널 내벽 전체) + 레버 — 철창 앞 레이어는 render() 에서 캐릭터 앞(그 다음)에 그린다
    for (const g of room.gates || []) drawGateBack(room, g);
    if (room.lever) drawLever(room.lever);
    // ---- 전리품 궤짝 + 비밀벽 (평소엔 완전한 돌벽 — 안쪽 내용물은 그리지 않는다)
    if (room.chest) drawChest(room.chest);
    for (const w of room.secretWalls || []) drawSecretWall(w);
    // ---- v1.3.0 특수 이벤트방 소품
    if (room.event) drawEventProp(room);
  }
  function drawEventProp(room) {
    const ev = room.event, f = room.floorY, t = G.time, x = ev.x;
    const lab = (txt, col, lx, ly) => {
      ctx.save(); ctx.fillStyle = col; ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(4,10,12,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText(txt, lx, ly); ctx.fillText(txt, lx, ly); ctx.restore();
    };
    if (ev.type === 'altar') {
      const usedK = ev.used ? 0.3 : 1;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.34 + Math.sin(t * 3.2) * 0.1;
      const gg = ctx.createRadialGradient(x, f - 44, 2, x, f - 44, 88);
      gg.addColorStop(0, 'rgba(255,60,60,' + (pulse * usedK) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, f - 44, 88, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      groundShadow(x, f, 40, 5.6, 0.46);
      // v1.4.5 — 고퀼 피의 계약 제단(양초 · 붉은 낙인 · 서책) 도트 스프라이트
      drawProp('assets/prop_blood_altar.webp', x, f + 0.5, 92, { alpha: ev.used ? 0.66 : 1, sy: ev.used ? 0.94 : 1 + Math.sin(t * 2.2) * 0.012 });
      if (!ev.used) lab('피의 계약 제단', '#ff9a9a', x, f - 108);
    } else if (ev.type === 'gamble') {
      groundShadow(x, f, 18, 4, 0.42);
      const img = IMG['assets/npc2.png'];
      if (img) { const h = 62, dw = h * img.width / img.height; const bob = Math.sin(t * 1.6) * 1.2; ctx.save(); ctx.globalAlpha = 0.95; ctx.drawImage(img, Math.round(x - dw / 2), Math.round(f + 0.5 - h + bob), dw, h); ctx.restore(); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + Math.sin(t * 4) * 0.2; ctx.fillStyle = '#ffe27a';
      ctx.fillRect(x + 26, f - 70, 4, 4); ctx.fillRect(x + 34, f - 62, 3, 3); ctx.fillRect(x + 28, f - 54, 3, 3); ctx.restore();
      lab('도박 상인', '#ffe27a', x, f - 80);
    } else if (ev.type === 'treasure') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.4 + Math.sin(t * 3.6) * 0.12;
      const gg = ctx.createRadialGradient(x, f - 26, 2, x, f - 26, 70);
      gg.addColorStop(0, 'rgba(255,70,60,' + (pulse * (ev.used ? 0.25 : 1)) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, f - 26, 70, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      groundShadow(x, f, 34, 5.6, 0.46);
      drawChestArt(x, f + 0.5, 58, ev.used, t, 1 + Math.sin(t * 2.4) * 0.012);
      if (!ev.used) lab('저주받은 보물상자', '#ff9a9a', x, f - 78);
    }
  }
  function drawShrine3(a) {
    const x = a.x, y = a.y, t = G.time;
    ctx.save();
    if (!a.used) {
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.36 + Math.sin(t * 3.6) * 0.1;
      const gg = ctx.createRadialGradient(x, y - 42, 2, x, y - 42, 84);
      gg.addColorStop(0, 'rgba(77,227,210,' + (pulse * 0.6) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y - 42, 84, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    groundShadow(x, y, 40, 5.4, 0.46);
    // v1.4.5 — 고퀼 세 갈래 기억 석판 제단(청록 룬 · 양초 · 덩굴) 도트 스프라이트
    drawProp('assets/prop_slab_altar.webp', x, y + 0.5, 100, { alpha: a.used ? 0.62 : 1, sy: a.used ? 0.94 : 1 + Math.sin(t * 2.4) * 0.012 });
    if (!a.used) {
      ctx.save(); ctx.fillStyle = '#b8fff6'; ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(4,10,12,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText('석판 제단 · 세 갈래', x, y - 112); ctx.fillText('석판 제단 · 세 갈래', x, y - 112); ctx.restore();
    }
  }
  function drawPendulum(pd) {
    const b = pendulumBlade(pd), t = G.time;
    const A = wsData(G.room.act);
    const dx = b.x - pd.x, dy = b.y - pd.pivotY, len = Math.hypot(dx, dy);
    ctx.save();
    // v1.4.5 — 사슬 타일(12×36)을 피벗→도끼 바퀴까지 늘려 반복 합성
    const ch = A && A.r.chain && A.r.chain[0];
    if (ch) {
      const tw = ch[2] * 0.5, th = ch[3] * 0.5;   // 6×18 world per tile
      ctx.save(); ctx.translate(pd.x, pd.pivotY); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
      const n = Math.max(1, Math.ceil(len / th));
      for (let i = 0; i < n; i++) {
        const seg = Math.min(th, len - i * th);
        ctx.drawImage(A.im, ch[0], ch[1], ch[2], ch[3] * (seg / th), -tw / 2, i * th, tw, seg);
      }
      ctx.restore();
    } else {
      const n = Math.max(1, Math.floor(len / 5));
      for (let i = 0; i < n; i++) { const u = i / n; ctx.fillStyle = i % 2 ? '#96a4ab' : '#5d6a72'; ctx.fillRect(pd.x + dx * u - 1.5, pd.pivotY + dy * u - 1.5, 3, 3); }
    }
    // 천장 브래킷(피벗 고정) · 고딕 코너 아치 장식
    const br = A && A.r.bracket && A.r.bracket[0];
    if (br) { const bw = br[2] * 0.5, bh = br[3] * 0.5; ctx.drawImage(A.im, br[0], br[1], br[2], br[3], Math.round(pd.x - bw / 2), Math.round(pd.pivotY - bh * 0.58), bw, bh); }
    else { ctx.fillStyle = '#c9d4d8'; ctx.fillRect(pd.x - 4, pd.pivotY - 4, 8, 8); ctx.fillStyle = '#2a333a'; ctx.fillRect(pd.x - 2, pd.pivotY - 2, 4, 4); }
    // 톱니 바퀴 중심(= blade point b) 기준으로 회전하는 진자 도끼
    ctx.translate(b.x, b.y); ctx.rotate(-b.ang);
    const ax = A && A.r.axe && A.r.axe[0];
    if (ax) {
      const dh = 52, dw = dh * ax[2] / ax[3];
      const pvt = (A.geo && A.geo.axePivot) || [62, 34];
      const pvx = pvt[0] / ax[2] * dw, pvy = pvt[1] / ax[3] * dh;
      ctx.drawImage(A.im, ax[0], ax[1], ax[2], ax[3], -pvx, -pvy, dw, dh);
    } else { ctx.fillStyle = '#9aa7ae'; ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + Math.sin(t * 8 + pd.ph) * 0.2;
    ctx.fillStyle = '#ff5a4a'; ctx.fillRect(-2, 8, 4, 4);
    ctx.restore();
  }
  // ============================================================
  //  v1.4.15 — 감옥 철문 C-2안: 벽돌 건물 없이 천장 도르래·사슬에 매달린 3/4 측면 세로 철창문 (Portcullis)
  //   시안: work/murim-shots/bms_v1414_gate_C2_lever_aligned.png
  //   · 석탑 건물·3연 아치 터널·단면 보·터널 음영은 전부 제거 — 철창 사이로 성당 배경이 그대로 비친다.
  //   · 철창 본체(오프스크린 베이크 · 1 dot = 0.5 world): 3/4 측면 시점의 얇고 묵직한 세로 철창 격자문 한 짝(폭 48 world = cx±24).
  //     왼쪽 기둥(정면 5) · 오른쪽 기둥(정면 4 + 3/4 측면 깊이 5) · 세로살 7본 · 아래/가운데/위 철띠 · 가운데 철띠 십자 문양 2개 ·
  //     꼭대기 왕관 가시 8개 · 바닥 쇠이빨(아래 가시) 7개.
  //   · 닫힘: 가시 끝이 바닥(B = floorY + 1)까지 내려와 길목을 막는다(물리 차단 폭 = W_SPAN 48 · 기둥·가시가 바닥까지 내려온다).
  //   · 열림(openK 0→1 · smoothstep): 천장 도르래 3개가 돌고 세로 사슬이 감기며 철창 전체가 위로 76 world 말려 올라간다 →
  //     가시 끝 441 → 365 로 캐릭터(머리 386~440)가 완전히 통과. 왕관은 천장 하우징(HY1 148) 뒤로 들어가 잘린다.
  //   · 뒤 레이어(drawGateBack): 천장 하우징(132~148) = 도르래와 세 사슬을 매단 검은 철재 상인방 + 위로 뻗은 지지대(카메라 상승 대비).
  //   · 앞 레이어(drawGateFront · 캐릭터 앞): 하우징 아래로 잘린 철창 본체 + 사슬 3본 + 회전하는 도르래 3개.
  //   · 레버(lever.x): 철창 왼쪽 기둥 바로 옆 3/4 원근 선상 · 손잡이는 왼쪽에서 다가오는 플레이어를 향한다(drawLever · 미당김 sx −1).
  //     레버 권양기 꼭대기에서 천장 하우징까지 수직 쇠사슬이 실제로 이어진다(drawLever · drawGateChain).
  // ============================================================
  const GATE_C2_CACHE = {};
  const GATE_C2_GEO = {
    HALF: 24, W_SPAN: 48,          // 문 폭 48 world = cx−24 ~ cx+24 · 물리 차단 폭 48
    POST_L: 5, POST_R: 9,          // 왼쪽 기둥 5 world · 오른쪽 기둥 9 world(정면 4 + 3/4 측면 5)
    FANG: 15, BOT_BAND: 8, LOW_H: 100, MID_BAND: 22, UP_H: 48, TOP_BAND: 13, CROWN: 16,   // 두께 합 222
    GATE_H: 222,
    SHIFT: 88,                     // 열림 시 말려 올라가는 높이 → 가시 끝 441 → 353 · 왕관(235)은 147 로 하우징(148) 뒤로 완전히 들어간다
    BARS: 7,
    CHAIN_DX: [-17, 1, 17],        // 철창 세 사슬 x 오프셋 (cx +)
    PULLEY_R: 5.2, PULLEY_Y: 150,  // 천장 도르래 중심 y · 반지름
    HY0: 132, HY1: 148,            // 천장 하우징(철재 상인방) 위·아래
    LEVER_DX: 4,                   // 레버 권양기 꼭대기 사슬 x = lever.x + 4
    LEVER_TOP_UP: 62               // 레버 권양기 꼭대기 높이 (f − 62)
  };
  // 높이(h = B − y, 바닥 기준 world) → world y
  function gateGeom(room, g) {
    const T = GATE_C2_GEO;
    const f = room.floorY, B = f + 1;
    const act = room.act || 1, P = WIDE_PAL[act] || WIDE_PAL[1], A = wsData(act);
    const cx = g.x, x0 = cx - T.HALF, x1 = cx + T.HALF;
    const gateH = T.GATE_H, gateTop = B - gateH;
    const leverX = room.lever ? room.lever.x : null;
    const leverChainX = leverX != null ? leverX + T.LEVER_DX : null;
    const hx0 = leverChainX != null ? leverChainX - 12 : x0 - 14, hx1 = x1 + 4;
    const chainXs = T.CHAIN_DX.map(d => cx + d);
    const HH = { fang: T.FANG, bot: T.FANG + T.BOT_BAND, low: T.FANG + T.BOT_BAND + T.LOW_H, mid: T.FANG + T.BOT_BAND + T.LOW_H + T.MID_BAND,
      up: T.FANG + T.BOT_BAND + T.LOW_H + T.MID_BAND + T.UP_H, top: T.FANG + T.BOT_BAND + T.LOW_H + T.MID_BAND + T.UP_H + T.TOP_BAND, crown: T.GATE_H };
    return { f: f, B: B, act: act, P: P, A: A, cx: cx, x0: x0, x1: x1, HALF: T.HALF, W_SPAN: T.W_SPAN, gateH: gateH, gateTop: gateTop,
      HH: HH, SHIFT: T.SHIFT, BARS: T.BARS, chainXs: chainXs, PULLEY_R: T.PULLEY_R, PULLEY_Y: T.PULLEY_Y,
      HY0: T.HY0, HY1: T.HY1, hx0: hx0, hx1: hx1, leverX: leverX, leverChainX: leverChainX,
      leverTopY: f - T.LEVER_TOP_UP, leverToGateGap: leverX != null ? x0 - (leverX + 13) : null };
  }
  function bakeGateC2(q) {
    const sw = Math.round(q.HALF * 2 * 2), sh = Math.round(q.gateH * 2);     // 96 × 444 dots (1 dot = 0.5 world)
    const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh;
    const x = cv.getContext('2d');
    const img = x.createImageData(sw, sh), D = img.data;
    const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const C = { hi: hx(q.P.hi), top: hx(q.P.top), top2: hx(q.P.top2), face: hx(q.P.face), face2: hx(q.P.face2), line: hx(q.P.line), dark: hx(q.P.dark),
      trim: hx(q.P.trim), glow: hx(q.P.glow), iron: hx(q.P.iron), ironHi: hx(q.P.ironHi) };
    // 막별 철 팔레트 — 어두운 철 바탕에 밝은 청회색 모서리(빛은 왼쪽 위) · 막 색 온도의 녹슨 기운
    const iDeep = mx(C.dark, C.line, 0.62);
    const iDk = mx(C.line, C.dark, 0.42);
    const iBase = mx(C.iron, C.line, 0.20);
    const iMid = mx(C.ironHi, C.iron, 0.46);
    const iLt = mx(C.ironHi, C.top, 0.26);
    const iHi = mx(C.ironHi, C.hi, 0.46);
    const iEdge = mx(C.hi, C.ironHi, 0.30);
    const iRust = mx(mx(C.iron, C.trim, 0.34), C.line, 0.20);

    const H = q.HH, hD = (h) => Math.round((q.gateH - h) * 2);        // 높이 h(바닥 기준 world) → dot y
    const put = (px, py, c, a) => {
      if (px < 0 || py < 0 || px >= sw || py >= sh) return;
      const i = (py * sw + px) * 4;
      if (a == null || a >= 1) { D[i] = c[0] | 0; D[i + 1] = c[1] | 0; D[i + 2] = c[2] | 0; D[i + 3] = 255; return; }
      if (a <= 0) return;
      const oa = D[i + 3] / 255, ia = 1 - a, na = a + oa * ia;
      D[i] = Math.round((c[0] * a + D[i] * oa * ia) / na); D[i + 1] = Math.round((c[1] * a + D[i + 1] * oa * ia) / na);
      D[i + 2] = Math.round((c[2] * a + D[i + 2] * oa * ia) / na); D[i + 3] = Math.round(na * 255);
    };
    const box = (x0, y0, x1, y1, c, a) => {
      const X0 = Math.max(0, Math.floor(x0)), X1 = Math.min(sw, Math.ceil(x1)), Y0 = Math.max(0, Math.floor(y0)), Y1 = Math.min(sh, Math.ceil(y1));
      for (let Y_ = Y0; Y_ < Y1; Y_++) for (let X_ = X0; X_ < X1; X_++) put(X_, Y_, c, a);
    };
    const disc = (cx0, cy0, r, c, a) => {
      const r2 = r * r;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) if (dx * dx + dy * dy <= r2) put(cx0 + dx, cy0 + dy, c, a);
    };
    const rivet = (px, py) => { box(px, py, px + 3, py + 3, iDk); box(px, py, px + 3, py + 2, iLt); put(px + 1, py, iEdge); put(px + 1, py + 1, iHi); };
    const col = (px, py0, py1, c, a) => box(px, py0, px + 1, py1, c, a);

    // ---- 세로살 7본 (아래 격자 · 위 격자 — 철띠는 나중에 위에 덧칠)
    const barsX = [];
    for (let i = 0; i < q.BARS; i++) barsX.push(10 + (68 / q.BARS) * (i + 0.5));    // 10..78 dot
    const yGrilleTop = hD(H.up), yGrilleBot = hD(H.bot);
    for (const bx of barsX) {
      const c = Math.round(bx);
      for (let y = yGrilleTop; y < yGrilleBot; y++) { put(c - 1, y, iLt); put(c, y, iMid); put(c + 1, y, iDk); }
      for (let h = 28; h < H.up - 2; h += 9) { const yy = hD(h); put(c - 1, yy, iHi); put(c, yy, iHi); put(c, yy - 1, iEdge); put(c + 1, yy, iDk); }
    }
    // 오른쪽으로 갈수록 살짝 어둡게(빛 방향)
    for (let px = 46; px < 78; px++) for (let y = yGrilleTop; y < yGrilleBot; y++) put(px, y, C.dark, 0.14 * ((px - 46) / 32));

    // ---- 왼쪽 기둥 (dot 0..10 · 정면)
    for (let y = hD(H.top); y < hD(0); y++) {
      put(0, y, iDk); put(1, y, iEdge); put(2, y, iHi); put(3, y, iLt); put(4, y, iLt); put(5, y, iMid); put(6, y, iMid); put(7, y, iBase); put(8, y, iDk); put(9, y, iDk);
    }
    for (let h = 6; h < H.top; h += 11) {
      const yy = hD(h);
      box(0, yy, 10, yy + 1, iDk, 0.9); box(1, yy, 9, yy + 1, iDeep, 0.5);
      if (h + 6 < H.top) { rivet(3, yy + 3); }
    }
    // ---- 오른쪽 기둥 (정면 78..86 · 3/4 측면 86..96)
    for (let y = hD(H.top); y < hD(0); y++) {
      put(78, y, iHi); put(79, y, iLt); put(80, y, iMid); put(81, y, iMid); put(82, y, iBase); put(83, y, iBase); put(84, y, iDk); put(85, y, iDk);
      put(86, y, iMid); put(87, y, iBase); put(88, y, iDeep); put(89, y, iDeep); put(90, y, iDeep); put(91, y, iDeep); put(92, y, iDeep);
      put(93, y, iDeep); put(94, y, iDeep); put(95, y, iDk);
    }
    for (let h = 6; h < H.top; h += 11) {
      const yy = hD(h);
      box(78, yy, 86, yy + 1, iDk, 0.9); box(79, yy, 86, yy + 1, iDeep, 0.55);
      box(86, yy, 96, yy + 1, C.dark, 0.8);
      if (h + 6 < H.top) rivet(80, yy + 3);
    }
    // 3/4 측면 대각 보강재(깊이감)
    for (let h = 12; h < H.top - 8; h += 24) {
      const yy = hD(h);
      for (let j = 0; j < 10; j++) { put(87 + j, yy - j, iBase, 0.9); put(87 + j, yy - j + 1, iDk, 0.8); }
    }
    // 최상단 모서리(왕관 밑 띠 윗면) 하이라이트
    for (let px = 0; px < 96; px++) { put(px, hD(H.top) - 1, iEdge); }

    // ---- 아래 철띠 (h 15..23)
    {
      const y0 = hD(H.bot), y1 = hD(H.fang);
      box(0, y0, 86, y1, iBase);
      box(0, y0, 86, y0 + 1, iEdge); box(0, y0 + 1, 86, y0 + 2, iHi); box(0, y0 + 2, 86, y0 + 3, iLt, 0.9);
      box(0, y1 - 3, 86, y1, iDk); box(0, y1 - 1, 86, y1, iDeep);
      for (let bx = 3; bx < 82; bx += 8) rivet(bx, y0 + 5);
      box(86, y0, 96, y1, iDeep, 0.82); box(86, y0, 87, y1, iMid, 0.85); box(0, y0 - 2, 86, y0, C.dark, 0.35);
    }
    // ---- 가운데 장식 철띠 (h 123..145) — 격자 트러스 + 십자 문양 메달리온
    {
      const y0 = hD(H.mid), y1 = hD(H.low);
      box(0, y0, 86, y1, iBase);
      box(0, y0, 86, y0 + 1, iEdge); box(0, y0 + 1, 86, y0 + 2, iHi); box(0, y0 + 2, 86, y0 + 4, iLt, 0.8);
      box(0, y1 - 4, 86, y1, iDk); box(0, y1 - 1, 86, y1, iDeep);
      // 가운데 트러스 격자(10..78)
      for (let px = 10; px < 78; px++) for (let py = y0 + 5; py < y1 - 5; py++) {
        const a = (px + py) % 8, b = ((px - py) % 8 + 8) % 8;
        if (a < 2) put(px, py, iMid, 0.62); else if (b < 2) put(px, py, iBase, 0.70); else put(px, py, iDeep, 0.55);
      }
      box(10, y0 + 4, 78, y0 + 5, iDk, 0.9); box(10, y1 - 5, 78, y1 - 4, iDk, 0.9);
      // 십자 문양 메달리온 2개 (왼쪽 기둥 5 · 오른쪽 기둥 정면 82)
      for (const mcx of [5, 82]) {
        const mcy = Math.round((y0 + y1) / 2);
        disc(mcx, mcy, 5.2, iDk); disc(mcx, mcy, 4.4, iLt); disc(mcx, mcy, 3.4, iBase);
        box(mcx - 1, mcy - 4, mcx + 1, mcy + 4, iHi); box(mcx - 4, mcy - 1, mcx + 4, mcy + 1, iHi);
        put(mcx, mcy, iEdge); put(mcx - 3, mcy - 3, iHi); put(mcx + 3, mcy + 3, iDk);
      }
      // 양 끝 protrusion 캡
      box(0, y0 - 2, 3, y1 + 2, iMid); box(0, y0 - 2, 3, y0, iHi); box(0, y1, 3, y1 + 2, iDk);
      box(86, y0, 96, y1, iDeep, 0.80); box(86, y0, 87, y1, iMid, 0.85); box(86, y0, 96, y0 + 2, iBase, 0.7);
      // 띠 아래 AO
      for (let iy = 0; iy < 6; iy++) box(10, y1 + iy, 78, y1 + iy + 1, C.dark, 0.32 * Math.pow(1 - iy / 6, 1.5));
    }
    // ---- 위 철띠 (h 193..206) — 격자 프리즈
    {
      const y0 = hD(H.top), y1 = hD(H.up);
      box(0, y0, 86, y1, iBase);
      box(0, y0, 86, y0 + 1, iEdge); box(0, y0 + 1, 86, y0 + 3, iHi); box(0, y0 + 3, 86, y0 + 4, iLt, 0.85);
      box(0, y1 - 3, 86, y1, iDk); box(0, y1 - 1, 86, y1, iDeep);
      for (let px = 11; px < 78; px++) for (let py = y0 + 6; py < y1 - 5; py++) {
        const a = (px + py) % 6; if (a < 2) put(px, py, iMid, 0.85); else put(px, py, iDeep, 0.5);
      }
      for (let bx = 3; bx < 82; bx += 9) rivet(bx, y0 + 5);
      box(86, y0, 96, y1, iDeep, 0.82); box(86, y0, 87, y1, iMid, 0.85);
      for (let iy = 0; iy < 5; iy++) box(10, y1 + iy, 78, y1 + iy + 1, C.dark, 0.30 * Math.pow(1 - iy / 5, 1.5));
    }
    // ---- 꼭대기 왕관: 받침 레일(h 206..212) + 위로 솟은 가시(h 212..222)
    {
      const railT = hD(H.top), railB = hD(H.top - 6);
      box(0, railT, 86, railB, iMid);
      box(0, railT, 86, railT + 2, iHi); box(0, railT, 86, railT + 1, iEdge);
      box(0, railB - 2, 86, railB, iDk);
      for (let bx = 4; bx < 82; bx += 9) { box(bx, railT + 4, bx + 3, railT + 7, iDk); box(bx, railT + 3, bx + 3, railT + 6, iLt); }
      box(86, railT, 96, railB, iDeep, 0.8); box(86, railT, 87, railB, iMid, 0.85);
      const baseY = railT, Hh = railB - hD(H.crown);                          // 22 dots (11 world)
      const crownXs = barsX.concat([5]);
      for (const sx of crownXs) {
        const c = Math.round(sx);
        for (let i = 0; i < Hh; i++) {
          const u = i / (Hh - 1);
          const hw = Math.round(0.4 + Math.pow(1 - u, 0.85) * 3.0), yy = baseY - 1 - i;
          for (let k = -hw; k <= hw; k++) put(c + k, yy, k < -hw + 1 ? iEdge : (k < 0 ? iHi : (k === 0 ? iLt : (k < hw ? iMid : iDk))));
        }
      }
      // 가시 사이의 작은 이(두상) 6개
      for (let i = 0; i < q.BARS - 1; i++) {
        const c = Math.round((barsX[i] + barsX[i + 1]) / 2);
        for (let i2 = 0; i2 < 12; i2++) { const yy = baseY - 1 - i2, hw = i2 < 6 ? 1 : 0; put(c - hw, yy, iMid); put(c - hw + 1, yy, iLt); put(c + hw, yy, iDk); }
      }
    }
    // ---- 바닥 쇠이빨 (h 0..15) — 세로살 아래 7개 · 마름모 가시 끝이 바닥(B)에 닿는다
    {
      const topY = hD(H.fang), Hh = hD(0) - hD(H.fang);                      // 30 dots
      for (const bx of barsX) {
        const c = Math.round(bx);
        for (let i = 0; i < Hh; i++) {
          const u = i / (Hh - 1);
          const hw = i < Hh - 1 ? Math.round(0.4 + Math.pow(u, 0.9) * 2.6 * (1 - Math.pow(u, 6) * 0.55)) : 0, yy = topY + i;
          for (let k = -hw; k <= hw; k++) put(c + k, yy, k < -hw + 1 ? iLt : (k < 0 ? iMid : (k === 0 ? iBase : iDk)));
        }
        put(c, topY, iEdge); put(c - 1, topY + 1, iHi);
      }
    }
    // 바닥 접지 먹선
    box(0, hD(0) - 2, 96, hD(0), iDeep, 0.85);

    x.putImageData(img, 0, 0);
    return cv;
  }
  // ---- 세로 쇠사슬(월드 좌표·캔버스에 직접) — 긴 타원 고리(정면)와 짧은 막대 고리(옆면)가 겹채로 이어진다.
  //      phase(월드 단위) 만큼 패턴을 밀어 철창이 올라갈 때 사슬이 실제로 흐르는 것처럼 보인다.
  function drawGateChain(wx, yTop, yBot, o) {
    o = o || {};
    const P = o.P || q0Pal(); const hw = o.hw || 2.1, pitch = o.pitch || 5.0, ph = o.phase || 0;
    if (yBot - yTop < 0.6) return;
    const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const css = (c) => 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
    const cDk = mx(hx(P.line), hx(P.dark), 0.4), cBase = mx(hx(P.iron), hx(P.line), 0.25), cMid = mx(hx(P.iron), hx(P.ironHi), 0.50), cHi = mx(hx(P.ironHi), hx(P.hi), 0.30);
    const lv = pitch * 0.68, r2 = (v) => Math.round(v * 2) / 2;
    ctx.save();
    ctx.beginPath(); ctx.rect(wx - hw - 0.6, yTop, hw * 2 + 1.2, yBot - yTop); ctx.clip();
    let yy = yTop - (((ph % pitch) + pitch) % pitch) - pitch, i = 0;
    while (yy < yBot) {
      if ((i & 1) === 0) {   // 정면 고리: 긴 타원 테투리(위·아래 고리살 + 좌우 세로살) + 빈 속
        const a0 = r2(yy), a1 = r2(yy + lv);
        ctx.fillStyle = css(cDk); ctx.fillRect(wx - hw, a0, hw * 2, 1.0); ctx.fillRect(wx - hw, a1 - 1.0, hw * 2, 1.0);
        ctx.fillRect(wx - hw, a0, 1.0, a1 - a0); ctx.fillRect(wx + hw - 1.0, a0, 1.0, a1 - a0);
        ctx.fillStyle = css(cMid); ctx.fillRect(wx - hw, a0, hw * 2, 0.5); ctx.fillRect(wx - hw, a0, 0.5, a1 - a0);
        ctx.fillStyle = css(cHi); ctx.fillRect(wx - hw + 0.1, a0 + 0.2, 1.6, 0.5);
        ctx.fillStyle = css(cBase); ctx.fillRect(wx + hw - 1.0, a0 + 0.5, 0.5, a1 - a0 - 0.5);
      } else {               // 옆면 고리: 가운데를 지나는 짧은 막대
        const a0 = r2(yy + pitch * 0.30), a1 = r2(yy + pitch * 0.30 + lv * 0.86);
        ctx.fillStyle = css(cDk); ctx.fillRect(wx - hw * 0.52, a0, hw * 1.04, a1 - a0);
        ctx.fillStyle = css(cBase); ctx.fillRect(wx - hw * 0.40, a0 + 0.3, hw * 0.80, a1 - a0 - 0.6);
        ctx.fillStyle = css(cHi); ctx.fillRect(wx - hw * 0.40, a0 + 0.3, 0.5, a1 - a0 - 0.6);
      }
      yy += pitch; i++;
    }
    ctx.restore();
  }
  function q0Pal() { return WIDE_PAL[1]; }
  // ---- 천장 도르래(회전) — 바퀴 테두리 + 6홈 림 + 회전하는 십자 살 + 축
  function drawGatePulley(wx, wy, r, ang, P) {
    const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const css = (c) => 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
    const cDk = mx(hx(P.line), hx(P.dark), 0.4), cBase = mx(hx(P.iron), hx(P.line), 0.22), cMid = mx(hx(P.iron), hx(P.ironHi), 0.48), cHi = mx(hx(P.ironHi), hx(P.hi), 0.22);
    ctx.save(); ctx.translate(wx, wy);
    ctx.fillStyle = css(cDk); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = css(cBase); ctx.beginPath(); ctx.arc(0, 0, r - 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = css(cMid); ctx.beginPath(); ctx.arc(-0.4, -0.4, r - 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = css(cDk); ctx.beginPath(); ctx.arc(0, 0, r - 2.4, 0, Math.PI * 2); ctx.fill();
    // 회전 살 2개(십자)
    ctx.save(); ctx.rotate(ang);
    ctx.fillStyle = css(cHi); ctx.fillRect(-0.55, -(r - 1.6), 1.1, (r - 1.6) * 2); ctx.fillRect(-(r - 1.6), -0.55, (r - 1.6) * 2, 1.1);
    ctx.restore();
    ctx.fillStyle = css(cHi); ctx.beginPath(); ctx.arc(0, 0, 1.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function gateOpenAmt(g) { const k = g.open ? Math.max(0, Math.min(1, g.openK || 0)) : 0; return k * k * (3 - 2 * k); }
  // ---- 뒤 레이어(캐릭터 뒤): 천장 철재 하우징(상인방) + 위로 뻗은 지지대. 도르래·철창·사슬은 앞 레이어(drawGateFront)
  function drawGateBack(room, g) {
    const q = gateGeom(room, g), P = q.P;
    const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const css = (c) => 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
    const cDk = mx(hx(P.line), hx(P.dark), 0.4), cBase = mx(hx(P.iron), hx(P.line), 0.20), cMid = mx(hx(P.iron), hx(P.ironHi), 0.44), cLt = mx(hx(P.ironHi), hx(P.top), 0.24), cHi = mx(hx(P.ironHi), hx(P.hi), 0.42);
    const X0 = q.hx0, X1 = q.hx1, Y0 = q.HY0, Y1 = q.HY1;
    ctx.save();
    // 위로 뻗은 지지대 2본(카메라가 올라갔을 때 하우징이 허공에 뜨지 않게) — 위로 갈수록 어둡게
    for (const sx of [X0 + 7, X1 - 9]) {
      const g2 = ctx.createLinearGradient(0, Y0 - 70, 0, Y0);
      g2.addColorStop(0, 'rgba(6,10,14,0)'); g2.addColorStop(0.55, 'rgba(8,13,18,0.55)'); g2.addColorStop(1, 'rgba(10,16,22,0.9)');
      ctx.fillStyle = g2; ctx.fillRect(sx, Y0 - 70, 3.4, 70);
      ctx.fillStyle = css(cDk); ctx.fillRect(sx, Y0 - 22, 1.0, 22);
      for (let yy = Y0 - 24; yy < Y0 - 2; yy += 5) { ctx.fillStyle = css(cBase); ctx.fillRect(sx - 0.6, yy, 4.6, 2.0); ctx.fillStyle = css(cHi); ctx.fillRect(sx - 0.6, yy, 4.6, 0.6); }
    }
    // 하우징 몸통
    ctx.fillStyle = css(cDk); ctx.fillRect(X0 - 1, Y0 - 1, X1 - X0 + 2, Y1 - Y0 + 2);
    ctx.fillStyle = css(cBase); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    ctx.fillStyle = css(cMid); ctx.fillRect(X0, Y0, X1 - X0, 1.6);
    ctx.fillStyle = css(cHi); ctx.fillRect(X0, Y0, X1 - X0, 0.6);
    ctx.fillStyle = css(cDk); ctx.fillRect(X0, Y1 - 2.2, X1 - X0, 2.2);
    // 수평 철판 이음 + 리벳
    for (let xx = X0 + 6; xx < X1 - 4; xx += 9) {
      ctx.fillStyle = css(cDk); ctx.fillRect(xx - 0.6, Y0 + 2, 1.2, 9.5);
      ctx.fillStyle = css(cHi); ctx.fillRect(xx + 2, Y0 + 5, 1.6, 1.6);
      ctx.fillStyle = css(cDk); ctx.fillRect(xx + 2, Y0 + 6.4, 1.6, 0.8);
    }
    // 양 끝 캡(수직 테두리)
    ctx.fillStyle = css(cMid); ctx.fillRect(X0, Y0, 2.2, Y1 - Y0); ctx.fillStyle = css(cHi); ctx.fillRect(X0, Y0, 0.8, Y1 - Y0);
    ctx.fillStyle = css(cDk); ctx.fillRect(X1 - 2.4, Y0, 2.4, Y1 - Y0);
    ctx.restore();
  }
  // ---- 앞 레이어(캐릭터 앞): 철창 본체(하우징 아래로 잘림) + 사슬 3본 + 회전 도르래 3개
  function drawGateFront(room, g) {
    const q = gateGeom(room, g), P = q.P, t = G.time;
    const up = gateOpenAmt(g), lift = Math.round(up * q.SHIFT * 2) / 2, dy = -lift;
    const ck = q.act + '|' + q.cx.toFixed(1) + '|' + q.B.toFixed(1) + '|' + (q.A ? 'a' : 'n');
    let cv = GATE_C2_CACHE[ck]; if (!cv) { cv = bakeGateC2(q); GATE_C2_CACHE[ck] = cv; }
    ctx.save();
    // 1) 철창 본체 — 하우징 아래(HY1)로 클립해 위로 말려 들어가는 부분은 하우징 뒤로 숨는다
    ctx.save();
    ctx.beginPath(); ctx.rect(q.x0 - 3, q.HY1, q.HALF * 2 + 6, q.B + 1 - q.HY1); ctx.clip();
    ctx.drawImage(cv, q.x0, q.gateTop + dy, q.HALF * 2, q.gateH);
    ctx.restore();
    // 2) 세로 사슬 3본 — 도르래 아래(PULLEY_Y + PULLEY_R) 에서 왕관 밑 띠 윗면(H.top + dy)까지 · 올라간 만큼 사슬이 흐른다
    const hatY = q.B - q.HH.top + dy + 1.5;
    for (const cxg of q.chainXs) drawGateChain(cxg, q.PULLEY_Y + q.PULLEY_R - 1.2, hatY, { P: P, phase: lift, hw: 2.1, pitch: 5.0 });
    // 3) 천장 도르래 3개(열림 동안 lift / R 만큼 회전 · 정지 중에는 아주 느린 흔들림)
    const ang = lift / q.PULLEY_R + Math.sin(t * 0.6) * 0.02;
    for (const cxg of q.chainXs) drawGatePulley(cxg, q.PULLEY_Y, q.PULLEY_R, ang, P);
    ctx.restore();
  }
  // ---- 레버 권양기 → 천장 하우징까지 이어지는 수직 쇠사슬 (뒤 레이어 · drawLever 가 호출)
  function drawLeverChain(lv, room) {
    if (!room || !room.gates || !room.gates.length) return;
    const q = gateGeom(room, room.gates[0]);
    if (q.leverChainX == null) return;
    drawGateChain(q.leverChainX, q.HY1 - 0.5, q.leverTopY + 1.5, { P: q.P, hw: 2.4, pitch: 5.4 });
  }
  function drawLever(lv) {
    const f = lv.y, t = G.time;
    groundShadow(lv.x, f, 16, 3.4, 0.42);
    // v1.4.15 — 레버 권양기 꼭대기 → 천장 하우징까지 수직 쇠사슬(뒤 레이어 · 레버 스프라이트 뒤)
    drawLeverChain(lv, G.room);
    // v1.4.5 — 사슬 레버(기계滑轮 + 사슬 + 나무 손잡이) 도트 스프라이트.
    // v1.4.15 — 미당김: 왼쪽에서 다가오는 플레이어 쪽으로 손잡이가 향한다(sx −1) · 당기면 오른쪽으로 꺾인다(sx +1)
    drawProp('assets/prop_lever.webp', lv.x, f + 0.5, 64, { sx: lv.pulled ? 1 : -1 });
    if (!lv.pulled) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(t * 4) * 0.15;
      ctx.fillStyle = '#ffd76a'; ctx.fillRect(lv.x - 9, f - 27, 4, 4); ctx.restore();
      ctx.save(); ctx.fillStyle = '#ffe9ad'; ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(10,8,4,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText('감옥 레버', lv.x, f - 74); ctx.fillText('감옥 레버', lv.x, f - 74); ctx.restore();
    }
  }
  function drawSecretWall(w) {
    const t = G.time;
    const W0 = w.w, H0 = w.h, x = w.x, top = w.y - H0;
    const A = wsData(G.room.act);
    const swp = A && A.r.sw, rb = A && A.r.rubble;
    if (w.broken) {
      // v1.4.5 — 3타 붕괴: 바닥에 잔해 더미 2종
      if (rb && rb.length) {
        ctx.save();
        for (let i = 0; i < 2; i++) {
          const r = rb[i] || rb[0];
          const dw = W0 * (i ? 0.98 : 1.04), dh = dw * r[3] / r[2];
          ctx.drawImage(A.im, r[0], r[1], r[2], r[3], Math.round(x - 3 + i * 2), Math.round(w.y - dh + 1), dw, dh);
        }
        ctx.restore();
      } else { ctx.save(); ctx.fillStyle = '#4a555c'; for (let i = 0; i < 4; i++) ctx.fillRect(x + 6 + i * 15, w.y - 10, 14, 9); ctx.restore(); }
      if (w.cage) drawSoulCage(w.cage);
      if (w.chest) drawSecretChestProp(w.chest);
      return;
    }
    // 평소엔 완전한 돌벽: 안쪽 영혼 새장·보물상자는 보이지 않는다 — 0타 온전 → 1타 청록 균열 → 2타 깊은 균열 스프라이트
    const stage = w.hp >= w.maxHp ? 0 : (w.hp >= 2 ? 1 : 2);
    const r = swp && (swp[stage] || swp[0]);
    const shakeX = w.hitT > 0 ? Math.sin(t * 70) * 1.2 : 0;
    ctx.save();
    ctx.translate(shakeX, 0);
    groundShadow(x + W0 / 2, w.y, W0 * 0.55, 4.4, 0.44);
    if (r) ctx.drawImage(A.im, r[0], r[1], r[2], r[3], x, top, W0, H0);
    else { ctx.fillStyle = '#39444b'; ctx.fillRect(x, top, W0, H0); }
    // 금 간 틈에서 새어 나오는 미세한 청록 불티 + 단계별 발광
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.45 + i * 0.33) % 1;
      ctx.globalAlpha = (1 - ph) * (0.45 + stage * 0.2);
      ctx.fillStyle = i === 1 ? '#bffcff' : '#4de3d2';
      ctx.fillRect(x + 26 + i * 8 + Math.sin(t * 1.7 + i * 2) * 4, top + 34 - ph * 26, 2, 2);
    }
    ctx.globalAlpha = (0.14 + stage * 0.1) + Math.sin(t * 2.4) * 0.06;
    const gg = ctx.createRadialGradient(x + W0 / 2, top + H0 * 0.5, 2, x + W0 / 2, top + H0 * 0.5, W0 * 0.7);
    gg.addColorStop(0, 'rgba(77,227,210,.35)'); gg.addColorStop(1, 'rgba(77,227,210,0)');
    ctx.fillStyle = gg; ctx.fillRect(x, top, W0, H0);
    ctx.restore();
    ctx.restore();
  }
  function drawSoulCage(c) {
    const t = G.time;
    groundShadow(c.x, c.y, 20, 3.8, 0.4);
    if (!c.freed) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.4 + Math.sin(t * 5) * 0.14;
      const gg = ctx.createRadialGradient(c.x, c.y - 44, 2, c.x, c.y - 44, 58);
      gg.addColorStop(0, 'rgba(77,227,210,' + (pulse * 0.7) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(c.x, c.y - 44, 58, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // v1.4.5 — 해방 전: 청록 불꽃 사슬 영혼 새장 · 해방 후: 빈 새장 스프라이트
    drawProp(c.freed ? 'assets/prop_soul_cage_empty.webp' : 'assets/prop_soul_cage.webp', c.x, c.y + 0.5, 66, { sy: c.freed ? 1 : 1 + Math.sin(t * 2.6) * 0.014 });
    if (!c.freed) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i * 0.33) % 1; ctx.globalAlpha = (1 - ph) * 0.85; ctx.fillStyle = '#8ff5ea'; ctx.fillRect(Math.round(c.x + Math.sin(t * 2 + i * 2) * 8), Math.round(c.y - 22 - ph * 34), 2, 2); }
      ctx.restore();
    }
  }
  function drawSecretChestProp(c) {
    const x = c.x, y = c.y, t = G.time;
    groundShadow(x, y, 22, 3.8, 0.44);
    drawChestArt(x, y + 0.5, 44, c.opened, t, 1 + Math.sin(t * 2.4) * 0.01);
    if (!c.opened) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(x, y - 20, 2, x, y - 20, 44);
      gg.addColorStop(0, 'rgba(233,196,106,' + (0.34 + Math.sin(t * 3) * 0.1) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y - 20, 44, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  // v1.4.5 — 고퀄 해골 보물상자: 닫힘 = 닫힌 상자 스프라이트 · 열림 =몸통만 남기고 뚜껑을 젖힌 오픈 상태(어두운 입구 + 금빛 반짝임)
  function drawChestArt(x, footY, h, opened, t, sy) {
    const img = IMG['assets/chest.webp']; if (!img) return false;
    if (!opened) { drawProp('assets/chest.webp', x, footY, h, { sy: sy == null ? 1 : sy }); return true; }
    const dw = h * img.width / img.height;
    const lidFrac = 0.44, bodyH = h * (1 - lidFrac), lidH = h * lidFrac, mouth = Math.max(3, h * 0.105);
    ctx.save();
    // 몸통(뚜껑 제외) + 어두운 입구(열린 속) + 금빛 반짝임
    ctx.drawImage(img, 0, img.height * lidFrac, img.width, img.height * (1 - lidFrac), x - dw / 2, footY - bodyH, dw, bodyH);
    ctx.fillStyle = '#0b0806'; ctx.fillRect(x - dw * 0.40, footY - bodyH - mouth + 2, dw * 0.80, mouth);
    ctx.fillStyle = 'rgba(233,196,106,.6)'; ctx.fillRect(x - dw * 0.26, footY - bodyH - mouth + 3, dw * 0.16, 1);
    // 뚜껑: 입구 위로 들어올려 살짝 젖힌 상태(틈이 보임)
    ctx.translate(x, footY - bodyH - mouth + 1); ctx.rotate(-0.16);
    ctx.drawImage(img, 0, 0, img.width, img.height * lidFrac + 2, -dw / 2, -lidH * 1.03, dw, lidH * 1.05);
    ctx.restore();
    return true;
  }
  function drawChest(c) {
    const x = c.x, y = c.y, t = G.time;
    ctx.save();
    if (!c.opened) {
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.4 + Math.sin(t * 3) * 0.1;
      const gg = ctx.createRadialGradient(x, y - 24, 2, x, y - 24, 62);
      gg.addColorStop(0, 'rgba(233,196,106,' + (pulse * 0.6) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y - 24, 62, 0, Math.PI * 2); ctx.fill();
      const gp = ctx.createRadialGradient(x, y, 2, x, y, 50);
      gp.addColorStop(0, 'rgba(233,196,106,.26)'); gp.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gp; ctx.beginPath(); ctx.ellipse(x, y, 50, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    groundShadow(x, y, 30, 5, 0.46);
    drawChestArt(x, y + 0.5, 56, c.opened, t, 1 + Math.sin(t * 2.4) * 0.01);
    if (!c.opened) {
      ctx.save(); ctx.fillStyle = '#ffe9ad'; ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(10,8,4,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText('전리품 궤짝', x, y - 62); ctx.fillText('전리품 궤짝', x, y - 62); ctx.restore();
    }
  }
  function drawShrine(a) {
    const x = a.x, y = a.y, t = G.time;
    ctx.save();
    if (!a.used) {
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.38 + Math.sin(t * 4) * 0.1;
      const gg = ctx.createRadialGradient(x, y - 28, 2, x, y - 28, 58);
      gg.addColorStop(0, 'rgba(77,227,210,' + (pulse * 0.6) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y - 28, 58, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    groundShadow(x, y, 24, 4.6, 0.46);
    if (drawProp('assets/altar_memory.png', x, y + 0.5, 82, { alpha: a.used ? 0.42 : 1, sy: a.used ? 0.9 : 1 + Math.sin(t * 2.6) * 0.012 })) {
      if (!a.used) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 + Math.sin(t * 4) * 0.04; drawProp('assets/altar_memory.png', x, y + 2, 82); ctx.restore(); }
    } else {
      ctx.fillStyle = a.used ? '#2c363b' : '#3c4c52'; ctx.fillRect(x - 12, y - 30, 24, 30);
      ctx.fillStyle = a.used ? '#3a474c' : '#5f7a80'; ctx.fillRect(x - 16, y - 34, 32, 6);
      ctx.fillStyle = a.used ? '#22303a' : '#4de3d2'; ctx.globalAlpha = a.used ? 0.4 : 0.7 + Math.sin(t * 4) * 0.25;
      ctx.fillRect(x - 3, y - 24, 6, 14); ctx.globalAlpha = 1;
    }
    if (!a.used) {
      ctx.save(); ctx.fillStyle = '#b8fff6'; ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(4,10,12,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText('기억의 제단', x, y - 92); ctx.fillText('기억의 제단', x, y - 92); ctx.restore();
    }
  }

  function drawSpriteAt(img, x, y, h, dir, oy, alpha, phase, isBoss) {
    if (!img) return;
    const dw = h * img.width / img.height, dh = h;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    const bob = Math.sin((phase || 0) * 2.2) * 1.2;
    ctx.translate(Math.round(x), Math.round(y + (oy || 0) + bob));
    if (dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    ctx.restore();
  }

  function drawNpc(n) {
    const img = IMG[n.sprite]; if (!img) return;
    const h = 62, t = G.time;
    const dw = h * img.width / img.height;
    // exact ground-contact shadow on GROUND_Y + soft ground glow
    groundShadow(n.x, n.y, 15, 3.8, 0.46);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(n.x, n.y - 4, 2, n.x, n.y - 4, 42);
    gl.addColorStop(0, 'rgba(77,227,210,.14)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(n.x, n.y - 4, 42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const breath = 1 + Math.sin(t * 1.7 + n.x) * 0.016;
    const sway = Math.sin(t * 0.9 + n.x * 0.1) * 0.02;
    ctx.save();
    ctx.translate(n.x, n.y + 0.5); ctx.rotate(sway); ctx.scale(1, breath);
    const rim = getSil(n.sprite, [255, 156, 110]);
    if (rim) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.32; ctx.drawImage(rim, -dw / 2 + 1.5, -h - 1.5, dw, h); ctx.restore(); }
    ctx.drawImage(img, -dw / 2, -h, dw, h);
    ctx.restore();
  }

  // ---- v1.0 enemy / boss dot animation atlases (idle · walk0 · walk1 · wind · act; 1 dot = DOT logical px) ----
  // Every frame is a unified hand-painted dot pose (raw/anim/<id>_walk|_atk.png → tools/process_enemy_anim.py),
  // packed in uniform cells anchored on the feet; drawEnemy / drawBoss pick the frame from the AI state.
  function animAtlas(isBoss, key) {
    const M = isBoss ? ((typeof BOSS_ANIM !== 'undefined') ? BOSS_ANIM[key] : null) : ((typeof ENEMY_ANIM !== 'undefined') ? ENEMY_ANIM[key] : null);
    if (!M) return null;
    const src = 'assets/' + key + '_anim.png'; const img = IMG[src];
    return img ? { M, src, img } : null;
  }
  function enemyAnimIdx(e, A) {
    const F = A.M.frames;
    if (e.state === 'wind') return (e.windT <= 0.14) ? F.act : F.wind;     // anticipation pose → strike pose on the release beat
    if (e.state === 'act') return F.act;
    if (e.fly) {                                                           // hovering wraith: idle ↔ writhing tendril drift loop
      const k = Math.floor(G.time * 4 + e.x * 0.04) % 4; return k === 0 ? F.idle : (k === 2 ? F.walk1 : F.walk0);
    }
    const moving = e.state === 'idle' && e.stun <= 0 && Math.abs(P.x - e.x) > e.def.range * 0.85;
    if (moving) return (Math.floor(e.t * 8) % 2 === 0) ? F.walk0 : F.walk1;
    return F.idle;
  }
  function bossAnimIdx(b, A) {
    const F = A.M.frames;
    if (b.state === 'wind') return (b.t <= 0.16) ? F.act : F.wind;         // wind-up lean → strike pose right as the blow lands
    if (b.state === 'dash') return F.act;
    if (b.state === 'idle' && b._moving) return (Math.floor(G.time * 5.5) % 2 === 0) ? F.walk0 : F.walk1;
    return F.idle;
  }

  // ============================================================
  //  v1.4.19 — 상태이상(화상·출혈) 픽셀 도트 이펙트 (플랫 사각형 오버레이·3x3 네모 나열 완전 제거)
  //   · 화상: 적 실루엣(불투명 픽셀 외곽·하단)을 감싸 타오르는 픽셀 불꽃 혀 + 위로 솟는 불티(ember)
  //           중첩(e.burn)에 따라 불꽃 수·높이·굵기 증가 · 틱마다 작은 도트 불꽃 버스트
  //   · 출혈: 몸에서 떨어지는 픽셀 핏방울 + 붉은 사선 상처 오라(중첩 비례) · 5중첩 explodeBleed 시 도트 혈흔 파편
  //   좌표는 정수 도트 격자에 스냅해 16비트 픽셀 아트와 같은 결을 유지한다.
  // ============================================================
  const ST_FIRE_PAL = { deep: '#b02c08', low: '#ff5a12', mid: '#ff8f22', hi: '#ffc83c', tip: '#fff2a0', core: '#ffe27a' };
  const ST_SOUL_PAL = { deep: '#0a6274', low: '#16a4b0', mid: '#2fd6c8', hi: '#7df2e6', tip: '#dcfffb', core: '#b8fbf3' };
  const ST_SILVER_PAL = { deep: '#40546c', low: '#7d97b4', mid: '#b3cde6', hi: '#e0efff', tip: '#ffffff', core: '#f4faff' };
  const ST_ECLIPSE_PAL = { deep: '#0b4a5c', low: '#1a8e9a', mid: '#37d8c8', hi: '#9bf7ec', tip: '#e6fffc', core: '#c9fdf6' };
  function hash01(i) { let x = (i | 0) ^ 0x9e3779b9; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
  // 아틀라스 프레임의 불투명 픽셀 외곽(잉크 박스 · 열별 하단 윗단 윤곽 · 행별 좌우 윤곽) — 프레임당 1회만 계산해 캐시
  const SPR_INK_CACHE = {};
  function inkScan(drawSrc, cw, ch, key) {
    if (SPR_INK_CACHE[key] !== undefined) return SPR_INK_CACHE[key];
    try {
      const c = document.createElement('canvas'); c.width = cw; c.height = ch;
      const x = c.getContext('2d', { willReadFrequently: true }); drawSrc(x);
      const d = x.getImageData(0, 0, cw, ch).data;
      let minX = cw, maxX = -1, minY = ch, maxY = -1;
      const bottom = new Int16Array(cw).fill(-1), top = new Int16Array(cw).fill(-1), left = new Int16Array(ch).fill(-1), right = new Int16Array(ch).fill(-1);
      for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) {
        if (d[(yy * cw + xx) * 4 + 3] > 40) {
          if (xx < minX) minX = xx; if (xx > maxX) maxX = xx; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy;
          bottom[xx] = yy; if (top[xx] < 0) top[xx] = yy; if (left[yy] < 0) left[yy] = xx; right[yy] = xx;
        }
      }
      const r = maxX < 0 ? null : { minX, maxX, minY, maxY, bottom, top, left, right, cw, ch };
      SPR_INK_CACHE[key] = r; return r;
    } catch (err) { SPR_INK_CACHE[key] = null; return null; }
  }
  function sprInk(A, idx) {
    const key = A.src + '|' + idx + '|' + A.M.cw + 'x' + A.M.ch;
    if (SPR_INK_CACHE[key] !== undefined) return SPR_INK_CACHE[key];
    const cw = A.M.cw, ch = A.M.ch, img = A.img;
    return inkScan((x) => x.drawImage(img, idx * cw, 0, cw, ch, 0, 0, cw, ch), cw, ch, key);
  }
  // 정적 스프라이트(단일 프레임 이미지 — 미니앱 번들처럼 아틀라스 키가 없을 때의 폴백 경로)용 잉크 스캔
  function sprInkStatic(img, tag) {
    if (!img) return null;
    const key = 'static|' + tag + '|' + img.width + 'x' + img.height;
    if (SPR_INK_CACHE[key] !== undefined) return SPR_INK_CACHE[key];
    return inkScan((x) => x.drawImage(img, 0, 0), img.width, img.height, key);
  }
  // 픽셀 불꽃 혀 하나 — 아래(by)에서 위로 타오르며 sway, 2px 도트 스텝 · pal 색 램프
  function drawFlameTongue(bx, by, wid, hgt, phase, pal) {
    const P2 = pal || ST_FIRE_PAL;
    for (let y = 0; y < hgt; y += 2) {
      const u = y / Math.max(1, hgt);
      const sway = Math.sin(phase + u * 4.4) * (0.4 + 2.4 * u);
      const cxp = bx + sway;
      const w = Math.max(1, Math.round(wid * (1 - u * 0.82)));
      const yy = Math.round(by - y - 2);
      if (u < 0.60) { ctx.fillStyle = P2.deep; ctx.fillRect(Math.round(cxp - w / 2 - 1), yy, w + 2, 2); }
      ctx.fillStyle = u < 0.22 ? P2.low : u < 0.50 ? P2.mid : u < 0.82 ? P2.hi : P2.tip;
      ctx.fillRect(Math.round(cxp - w / 2), yy, w, 2);
      if (w >= 3 && u < 0.52) { ctx.fillStyle = u < 0.26 ? P2.hi : P2.core; ctx.fillRect(Math.round(cxp - (w - 2) / 2), yy, w - 2, 2); }
    }
  }
  // 적/보스 몸체 로컬 좌표계(발바닥 원점, 몸이 x∈[-dw/2,dw/2]·y∈[-dh,0])에서 상태이상 도트 FX를 그린다.
  //   layer 'back'  = 몸체 뒤에서 타오르는 큰 불꽃 혀 + 실루엣 옆선 불꽃 (실루엣을 감싸는 Wrap 효과)
  //   layer 'front' = 몸체 앞 발밑 불꽃 + 위로 솟는 불티 + 출혈 상처 오라·핏방울
  function drawStatusFx(e, A, idx, dw, dh, oy, layer, img) {
    if (!(e && (e.burn > 0 || e.bleed > 0))) return;
    oy = oy || 0;
    layer = layer || 'front';
    const t = G.time;
    const seed = e._fxSeed != null ? e._fxSeed : (e._fxSeed = Math.random() * 100);
    let ix0 = -dw / 2, ix1 = dw / 2, iyT = -dh + oy, iyB = oy;
    let R = null, sxk = 1, syk = 1;
    {
      if (A) R = sprInk(A, idx);
      else if (img) R = sprInkStatic(img, e.isBoss ? ('B' + (e.animKey || e.num)) : ('E' + (e.def ? e.def.sprite : 0)));
      if (R) {
        sxk = dw / R.cw; syk = dh / R.ch;
        ix0 = -dw / 2 + R.minX * sxk + 1.5; ix1 = -dw / 2 + (R.maxX + 1) * sxk - 1.5;
        iyT = -dh + R.minY * syk + oy; iyB = -dh + (R.maxY + 1) * syk + oy;
        if (ix1 - ix0 < 6) { ix0 = -dw / 2 + 2; ix1 = dw / 2 - 2; }
        if (iyB - iyT < 6) { iyT = -dh + oy + 2; iyB = oy; }
      }
    }
    const bw = Math.max(6, ix1 - ix0), bh = Math.max(6, iyB - iyT);
    const toLY = (py) => -dh + (py + 1) * syk + oy;      // 셀 행 → 로컬 y (하단 경계)
    const toLX = (px) => -dw / 2 + (px + 0.5) * sxk;    // 셀 열 → 로컬 x (중심)
    ctx.save();
    const baseA = ctx.globalAlpha;
    // ==================== 화상(burn) — 몸 뒤: 실루엣 외곽을 감싸 타오르는 불꽃(머리·어깨 위 불꽃 + 양옆 불꽃) ====================
    if (layer === 'back' && e.burn > 0) {
      const n = clamp(e.burn, 1, 8), k = clamp(n / 5, 0.25, 1.6);
      const heat = 0.72 + 0.42 * k;
      if (R) {
        // ① 머리·어깨 위(윗선)에서 위로 솟는 불꽃 혀 — 실루엣 상단 윤곽을 따라 배치되어 불이 몸을 감싼다
        const tcols = [];
        for (let px = R.minX; px <= R.maxX; px++) if (R.top[px] >= 0) tcols.push(px);
        const nTop = 4 + Math.round(n * 0.85);          // 5..11
        for (let i = 0; i < nTop; i++) {
          const h1 = hash01(i * 7 + 3 + Math.floor(seed * 13) * 31), h2 = hash01(i * 13 + 5 + Math.floor(seed * 7) * 17);
          let bx, by;
          if (tcols.length) {
            const px = tcols[Math.min(tcols.length - 1, Math.floor((i + h2) / nTop * tcols.length))];
            bx = toLX(px); by = -dh + (R.top[px] + 1) * syk + oy + 1;
          } else { bx = lerp(ix0 + 3, ix1 - 3, (i + h2) / nTop); by = iyT + 2; }
          const hgt = (bh * (0.14 + 0.20 * h2) + 4) * heat;
          const wid = 2 + Math.round(h1 * 1.6) + (k >= 0.85 ? 1 : 0);   // 2..5
          const phase = t * (5.8 + 2.2 * h1) + i * 0.41 + seed;
          ctx.globalAlpha = baseA * (0.88 + 0.12 * Math.sin(phase * 2.1));
          drawFlameTongue(bx, by, wid, hgt * (0.82 + 0.18 * Math.sin(phase * 1.35)), phase, ST_FIRE_PAL);
        }
        // ② 실루엣 양옆(다리·몸통·어깨 옆선) 바깥으로 타오르는 불꽃 혀
        const nSide = Math.min(10, 4 + Math.round(n * 0.8));
        const rMin = R.minY, rMax = R.maxY, rows = Math.max(1, rMax - rMin + 1);
        for (let i = 0; i < nSide; i++) {
          const h1 = hash01(i * 19 + 9 + Math.floor(seed * 11) * 7), h2 = hash01(i * 23 + 1 + Math.floor(seed * 5) * 3);
          const side = i % 2 === 0 ? -1 : 1;
          const py = rMin + Math.floor(rows * (0.20 + 0.72 * h2));
          const ex = side < 0 ? R.left[py] : R.right[py];
          if (ex == null || ex < 0) continue;
          const wid = 2 + Math.round(h1 * 1.6) + (k >= 0.85 ? 1 : 0);
          const bx = toLX(ex) + side * (wid * 0.5 + 1.0), by = -dh + (py + 1) * syk + oy;
          const hgt = (bh * (0.15 + 0.20 * h2) + 4) * heat;
          const phase = t * (6.2 + 2.4 * h1) + i * 0.53 + seed;
          ctx.globalAlpha = baseA * (0.86 + 0.14 * Math.sin(phase * 2.3));
          drawFlameTongue(bx, by, wid, hgt * (0.84 + 0.16 * Math.sin(phase * 1.3)), phase, ST_FIRE_PAL);
        }
      }
    }
    // ==================== 화상(burn) — 몸 앞: 발밑 불꽃 혀 + 위로 솟구치는 불티 ====================
    if (layer === 'front' && e.burn > 0) {
      const n = clamp(e.burn, 1, 8), k = clamp(n / 5, 0.25, 1.6);
      const heat = 0.72 + 0.42 * k;
      let bcols = null;
      if (R) { bcols = []; for (let px = R.minX; px <= R.maxX; px++) if (R.bottom[px] >= 0) bcols.push(px); }
      const nFront = 4 + Math.round(n * 0.9);            // 5..11
      for (let i = 0; i < nFront; i++) {
        const h1 = hash01(i * 11 + 7 + Math.floor(seed * 17) * 23), h2 = hash01(i * 17 + 3 + Math.floor(seed * 5) * 7);
        let bx, by;
        if (bcols && bcols.length) {
          const px = bcols[Math.min(bcols.length - 1, Math.floor((i + h2) / nFront * bcols.length))];
          bx = toLX(px); by = toLY(R.bottom[px]) + 1;
        } else { bx = lerp(ix0 + 2, ix1 - 2, (i + h2) / nFront); by = iyB + 1; }
        const hgt = (bh * (0.13 + 0.20 * h2) + 4) * heat;
        const wid = 2 + Math.round(h1 * 1.4) + (k >= 0.85 ? 1 : 0);   // 2..4
        const phase = t * (6.8 + 2.6 * h1) + i * 0.37 + seed;
        ctx.globalAlpha = baseA * (0.9 + 0.1 * Math.sin(phase * 2.4));
        drawFlameTongue(bx, by, wid, hgt * (0.82 + 0.18 * Math.sin(phase * 1.4)), phase, ST_FIRE_PAL);
      }
      // 위로 솟구치는 불티(ember sparks) — 몸 위 허공으로 흩어지며 사라진다
      const nEm = 5 + Math.round(n * 1.3);
      for (let i = 0; i < nEm; i++) {
        const h1 = hash01(i * 3 + 11 + Math.floor(seed * 3) * 29), h2 = hash01(i * 5 + 7 + Math.floor(seed * 9) * 13), h3 = hash01(i * 17 + 2);
        const ph = (t * (0.62 + 0.55 * h3) + h2) % 1;
        const ex = lerp(ix0 + bw * 0.10, ix1 - bw * 0.10, h1) + Math.sin(t * 3.3 + i * 1.9) * 5 * ph;
        const ey = lerp(iyT + bh * 0.10, iyB - bh * 0.30, h2) - ph * (16 + 14 * k) - 3;
        const sz = h3 > 0.55 ? 2 : 1.5;
        ctx.globalAlpha = baseA * clamp((1 - ph) * 1.2, 0, 1) * (0.75 + 0.25 * Math.sin(t * 22 + i * 2.3));
        ctx.fillStyle = i % 3 === 0 ? '#fff2a0' : (i % 3 === 1 ? '#ffc83c' : '#ff7a1e');
        ctx.fillRect(Math.round(ex), Math.round(ey), sz, sz);
        if (sz > 1.5 && i % 4 === 0) { ctx.globalAlpha = baseA * clamp((1 - ph) * 0.6, 0, 1) * 0.7; ctx.fillStyle = '#ff5a12'; ctx.fillRect(Math.round(ex), Math.round(ey + 2), 2, 2); }
      }
    }
    // ==================== 출혈(bleed) — 몸 앞: 사선 상처 오라 + 떨어지는 픽셀 핏방울 ====================
    if (layer === 'front' && e.bleed > 0) {
      const n = clamp(e.bleed, 1, 8), k = clamp(n / 5, 0.2, 1.6);
      // ① 붉은 사선 상처 오라 — 중첩이 높을수록 개수·굵기·선명도 증가
      const slashes = n <= 2 ? 1 : n <= 4 ? 2 : 3;
      for (let s = 0; s < slashes; s++) {
        const h1 = hash01(s * 31 + 17 + Math.floor(seed * 7) * 19), h2 = hash01(s * 11 + 3);
        const dirS = h1 < 0.5 ? 1 : -1;
        const len = bh * (0.36 + 0.10 * k) * (0.8 + 0.35 * h2);
        const sx0 = lerp(ix0 + bw * 0.16, ix1 - bw * 0.16, h2 * 0.8 + s * 0.08);
        const sy0 = iyT + bh * (0.10 + 0.12 * ((s + h1) % 3) * 0.6);
        const steps = Math.max(4, Math.round(len / 1.6));
        const pul = 0.62 + 0.38 * Math.sin(t * 9.5 + s * 1.7 + seed);
        for (let j = 0; j <= steps; j++) {
          const u = j / steps;
          const taper = Math.sin(u * Math.PI);
          const sx = sx0 + dirS * u * len * 0.78, sy = sy0 + u * len;
          const colA = clamp((0.26 + 0.55 * k) * pul, 0, 0.95) * (0.45 + 0.55 * taper);
          ctx.globalAlpha = baseA * colA;
          ctx.fillStyle = '#8c1220';
          const wd = (taper > 0.55 && k >= 0.7) ? 3 : 2;
          ctx.fillRect(Math.round(sx - wd / 2), Math.round(sy), wd, 2);
          if (taper > 0.6) {
            ctx.globalAlpha = baseA * clamp((0.36 + 0.55 * k) * pul, 0, 0.96) * taper;
            ctx.fillStyle = '#ff4a55';
            ctx.fillRect(Math.round(sx - 0.5), Math.round(sy), 2, 1);
            if (taper > 0.85 && k >= 1.0) { ctx.fillStyle = '#ffc0c0'; ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
          }
        }
      }
      // ② 몸에서 떨어지는 픽셀 핏방울 + 바닥 핏자국
      const drops = Math.min(10, 2 + n);
      for (let i = 0; i < drops; i++) {
        const h1 = hash01(i * 9 + 31 + Math.floor(seed * 9) * 7), h2 = hash01(i * 15 + 5 + Math.floor(seed * 3) * 11), h3 = hash01(i * 23 + 13);
        let dx0;
        if (R && R.bottom) {
          const px = Math.round(lerp(R.minX, R.maxX, h1));
          dx0 = toLX(px);
        } else dx0 = lerp(ix0 + 2, ix1 - 2, h1);
        const ysrc = lerp(iyT + bh * 0.42, iyB - bh * 0.10, h2);          // wound height
        const period = 0.58 + 0.30 * h3;
        const ph = (t / period + h2 + seed) % 1;
        const fall = ph * ph;
        const dy = lerp(ysrc, iyB - 1, fall);
        const szW = n >= 3 ? 3 : 2;
        if (ph < 0.84) {
          ctx.globalAlpha = baseA * 0.96;
          ctx.fillStyle = '#7c0e1c'; ctx.fillRect(Math.round(dx0), Math.round(dy + 3), szW, 1);
          ctx.fillStyle = '#c8182a'; ctx.fillRect(Math.round(dx0), Math.round(dy), szW, 3);
          ctx.fillStyle = '#ff5a64'; ctx.fillRect(Math.round(dx0), Math.round(dy), 1, 2);   // 젖은 하이라이트
        } else {
          // 바닥 핏자국: 착지 지점 양옆으로 납작하게 퍼진다
          const q = (ph - 0.84) / 0.16;
          ctx.globalAlpha = baseA * (1 - q) * 0.92;
          ctx.fillStyle = '#a01424'; ctx.fillRect(Math.round(dx0 - 4), Math.round(iyB), 8, 1);
          ctx.fillStyle = '#d0202e'; ctx.fillRect(Math.round(dx0 - 2), Math.round(iyB), 4, 2);
          if (q < 0.5) { ctx.fillStyle = '#7c0e1c'; ctx.fillRect(Math.round(dx0 - 6), Math.round(iyB), 2, 1); ctx.fillRect(Math.round(dx0 + 4), Math.round(iyB), 2, 1); }
        }
      }
    }
    ctx.restore();
  }
  // 거대 망치 화산 분화구 · 용암 웅덩이 · 소용돌이 등 화염 무기 Q 공용 팔레트(v1.4.19)
  const LAVA_PAL = { crust: '#3a140a', deep: '#7a240c', low: '#d8400f', mid: '#ff6a1a', hi: '#ffb03a', core: '#ffe27a', smoke: '#2a1a16' };
  const LAVA_SILVER_PAL = { crust: '#232630', deep: '#4a5262', low: '#8aa0bc', mid: '#c6d8ec', hi: '#edf5ff', core: '#ffffff', smoke: '#2a2a32' };
  const LAVA_FLAME3_PAL = { crust: '#360c06', deep: '#8c1a0a', low: '#e83c0c', mid: '#ff7a1a', hi: '#ffc83c', core: '#fff2a0', smoke: '#2a140e' };
  function drawEnemy(e) {
    const A = animAtlas(false, 'enemy' + (e.def ? e.def.sprite : 0));
    const img = IMG[e.sprite];
    if (!A && !img) return;
    const h = e.def.h + 4, t = G.time;
    // ground-contact shadow exactly under the feet (GROUND_Y)
    groundShadow(e.x, e.y, e.w * 0.5, 4, 0.38);
    let dir = e.dir < 0 ? 1 : -1; // sprites face left natively
    const wind = e.state === 'wind', acting = e.state === 'act';
    const moving = e.state === 'idle' && !e.fly && Math.abs(P.x - e.x) > e.def.range * 0.85;
    const stepPh = e.t * (e.fly ? 2.6 : 11);
    const bob = e.fly ? Math.sin((e.hoverT || 0) * 2.4) * 2.2 : moving ? -Math.abs(Math.sin(stepPh)) * 1.1 : Math.sin(t * 2 + e.x * 0.1) * 0.9;
    let tilt = e.stun > 0 ? Math.sin(t * 38) * 0.07 : 0;
    if ((e.stuckT || 0) > 0) tilt += Math.sin(t * 90) * 0.06;
    let sx = 1, sy = 1 + Math.sin(t * 2.2 + e.x * 0.1) * 0.012;
    if (!A) {   // legacy static-sprite pose squash (fallback only — the dot atlases carry real poses now)
      if (wind) { tilt -= 0.13; sx *= 1.05; sy *= 1.06; }
      if (acting) { tilt += e.fly ? 0 : 0.17; sx *= 1.1; sy *= 0.92; }
    }
    const jitE = (e.stopT || 0) > 0;   // per-entity hit stop micro-vibration
    ctx.save();
    ctx.translate(e.x + (jitE ? rand(-1.2, 1.2) : 0), e.y + bob + (jitE ? rand(-1.0, 1.0) : 0));
    if (dir < 0) ctx.scale(-1, 1);
    ctx.rotate(tilt);
    ctx.scale(sx, sy);
    let dw, dh, srcX = 0, sw = 0, sh = 0;
    if (A) { sw = A.M.cw; sh = A.M.ch; srcX = enemyAnimIdx(e, A) * A.M.cw; dw = A.M.cw * DOT; dh = A.M.ch * DOT; }
    else { dw = h * img.width / img.height; dh = h; }
    const drawBody = (tex, ox, oy, alpha, add) => {
      if (!tex) return;
      ctx.save(); if (add) ctx.globalCompositeOperation = 'lighter'; if (alpha != null) ctx.globalAlpha *= alpha;
      if (A) ctx.drawImage(tex, srcX, 0, sw, sh, -dw / 2 + (ox || 0), -dh + (oy || 0), dw, dh);
      else ctx.drawImage(tex, -dw / 2 + (ox || 0), -dh + (oy || 0), dw, dh);
      ctx.restore();
    };
    // red-moon rim light (stronger while winding up)
    if (e.burn > 0 || e.bleed > 0) drawStatusFx(e, A, A ? enemyAnimIdx(e, A) : 0, dw, dh, 0, 'back', A ? null : img);   // v1.4.19 — 몸 뒤 불꽃(실루엣 Wrap)
    drawBody(getSil(A ? A.src : e.sprite, e.elite ? [255, 180, 100] : [255, 96, 72]), 1.4 + 0.3, -1.3, wind ? 0.6 : 0.3, true);
    drawBody(A ? A.img : img, 0, 0, 1, false);
    // v1.0 crisp WHITE pixel silhouette flash on hit (replaces the faint additive re-draw)
    if (e.flash > 0) drawBody(getSil(A ? A.src : e.sprite, [255, 255, 255]), 0, 0, clamp(e.flash / 0.09, 0, 1) * 0.85, true);
    // v1.4.19 — 화상·출혈 도트 이펙트 (플랫 사각형·3x3 네모 대체)
    drawStatusFx(e, A, A ? enemyAnimIdx(e, A) : 0, dw, dh, 0, 'front', A ? null : img);
    ctx.restore();
    // v0.9 pre-attack telegraph: crimson eye-glint cross + rising spark dots (pixel grid, no vector ring)
    if (wind) {
      const p = 1 - clamp(e.windT / 0.6, 0, 1), pul = 0.55 + 0.45 * Math.sin(G.time * 26);
      const gx0 = e.x + e.dir * e.w * 0.55, gy0 = e.y - e.h * 0.72;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rr = 4 + p * 5;
      const gg = ctx.createRadialGradient(gx0, gy0, 0.5, gx0, gy0, rr * 2.2);
      gg.addColorStop(0, 'rgba(255,120,96,' + (0.5 * pul).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,40,40,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx0, gy0, rr * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save();
      const D = 1.5, bx = Math.round(gx0 / D) * D, by = Math.round(gy0 / D) * D;
      ctx.fillStyle = '#ffd9c8'; ctx.globalAlpha = 0.7 + 0.3 * pul;
      ctx.fillRect(bx - D, by - D, D * 2, D * 2);
      ctx.fillStyle = '#ff5a4a';
      ctx.fillRect(bx - D * 3, by - D * 0.5, D * 2, D); ctx.fillRect(bx + D, by - D * 0.5, D * 2, D);
      ctx.fillRect(bx - D * 0.5, by - D * 3 - p * 4, D, D * 2); ctx.fillRect(bx - D * 0.5, by + D + (1 - p) * 3, D, D * 2);
      for (let i = 0; i < 3; i++) {
        const ph = (G.time * 3.2 + i * 0.37 + e.x * 0.01) % 1;
        ctx.globalAlpha = (1 - ph) * 0.9; ctx.fillStyle = i === 1 ? '#ffb0a0' : '#ff5a4a';
        ctx.fillRect(Math.round((gx0 + Math.sin(i * 2.1 + e.x) * 7) / D) * D, Math.round((gy0 - 6 - ph * 14) / D) * D, D, D);
      }
      ctx.restore();
    }
    // v1.1.0: red-thread buff / miniboss puppet strings / shield guard glint
    if ((e.buffT || 0) > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,64,64,.75)'; ctx.lineWidth = 1; ctx.setLineDash([3, 2]);
      ctx.beginPath(); ctx.moveTo(e.x, e.y - e.h - 6); ctx.lineTo(e.x + Math.sin(G.time * 3 + e.x) * 8, 0); ctx.stroke(); ctx.restore();
    }
    if (e.miniBoss) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,48,48,.85)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(e.x + i * 6, e.y - e.h * 0.8); ctx.lineTo(e.x + i * 16 + Math.sin(G.time * 3 + i) * 6, 24); ctx.stroke(); }
      ctx.restore();
      const bw = 64; ctx.fillStyle = 'rgba(10,6,8,.8)'; ctx.fillRect(e.x - bw / 2 - 1, e.y - h - 16, bw + 2, 6);
      ctx.fillStyle = '#d43c3c'; ctx.fillRect(e.x - bw / 2, e.y - h - 15, bw * clamp(e.hp / e.maxHp, 0, 1), 4);
      ctx.fillStyle = '#ffd7c4'; ctx.font = '8px Galmuri11, Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.strokeText('붉은 실의 정예 수호자', e.x, e.y - h - 20); ctx.fillText('붉은 실의 정예 수호자', e.x, e.y - h - 20);
    }
    if (e.def && e.def.guard) {
      const gx0 = e.x + e.dir * (e.w * 0.42), gy0 = e.y - e.h * 0.52;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e.guardT > 0 ? 1 : 0.35 + Math.sin(G.time * 5) * 0.1;
      ctx.fillStyle = e.guardT > 0 ? '#ffe6a0' : '#9fd6ff';
      ctx.fillRect(Math.round(gx0) - 3, Math.round(gy0) - 10, 3, 20); ctx.fillRect(Math.round(gx0) - 6, Math.round(gy0) - 4, 3, 8);
      ctx.restore();
    }
    // hp bar if damaged
    if (e.hp < e.maxHp && !e.miniBoss) {
      const bw = 26;
      ctx.fillStyle = '#150d10'; ctx.fillRect(e.x - bw / 2, e.y - h - 8, bw, 3);
      ctx.fillStyle = e.elite ? '#ffb46a' : '#e0464e'; ctx.fillRect(e.x - bw / 2, e.y - h - 8, bw * clamp(e.hp / e.maxHp, 0, 1), 3);
    }
  }

  function drawBoss(b) {
    const A = b.isMid ? animAtlas(false, b.animKey) : animAtlas(true, 'boss' + b.num);
    const img = IMG[b.sprite]; if (!A && !img) return;
    const h = b.def.h, t = G.time;
    const bsc = b.scale || 1;
    const alpha = b.dead ? b.alpha : 1;
    if (alpha <= 0) return;
    const en = b.enraged && b.num < 4 || b.phase === 2;
    const stag = b.state === 'stagger';
    const kneel = bossKneel(b);
    // shadow
    groundShadow(b.x, G.room.floorY, b.w * 0.55, 6, 0.46);
    // blood-moon aura (always faint, blazing when enraged / winding up) — groggy: a dim dark-teal ember glow instead
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const auraR = 118 + Math.sin(t * 2.2) * 8 + (en ? 26 : 0);
    const auraA = b.state === 'wind' ? 0.28 : b.state === 'phase' ? 0.3 : en ? 0.22 + Math.sin(t * 5) * 0.05 : 0.1;
    const gg = ctx.createRadialGradient(b.x, b.y - h * 0.5 - b.hover, 10, b.x, b.y - h * 0.5 - b.hover, auraR);
    if (stag) {
      const sa = 0.15 + Math.sin(t * 2.2) * 0.04;
      gg.addColorStop(0, 'rgba(64,176,168,' + sa + ')'); gg.addColorStop(0.55, 'rgba(22,58,60,' + (sa * 0.5) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      gg.addColorStop(0, 'rgba(255,84,66,' + auraA + ')'); gg.addColorStop(0.55, 'rgba(190,40,40,' + (auraA * 0.4) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(b.x, b.y - h * 0.5 - b.hover, auraR, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // v1.1.0 그로기: 좌우 진동(지터) 제거 — 무릎을 꿇듯 주저앉아(scaleY 0.92) 천천히 숨을 고른다
    const bob = Math.sin(t * 1.8) * 1.6 + (b.state === 'cower' ? Math.sin(t * 30) * 1.4 : 0) + (stag ? Math.sin(t * 1.5) * 0.8 : 0);
    const wind = b.state === 'wind';
    const stagLean = stag ? 0.07 * kneel : 0;
    const stuckLean = (b.stuckT || 0) > 0 ? Math.sin(t * 86) * 0.035 : 0;
    const lean = b.state === 'dash' ? 0.15 * sign(b.dashVx) : b.state === 'phase' ? -0.05 : (stagLean + stuckLean + (wind && !A ? -0.06 : 0));
    const breath = A ? 1 : 1 + Math.sin(t * 1.8 + 0.4) * 0.015;
    const dashT = b.state === 'dash';
    let dw, dh, srcX = 0, sw = 0, sh = 0;
    if (A) { sw = A.M.cw; sh = A.M.ch; srcX = bossAnimIdx(b, A) * A.M.cw; dw = A.M.cw * DOT * bsc; dh = A.M.ch * DOT * bsc; }
    else { dw = h * img.width / img.height; dh = h; }
    // weapon / dash afterimages
    if (dashT) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 1; k <= 2; k++) {
        const gx = b.x - sign(b.dashVx) * k * 16, ga = 0.22 / k;
        ctx.globalAlpha = alpha * ga;
        if (A) ctx.drawImage(A.img, srcX, 0, sw, sh, gx - dw / 2, b.y - dh - (b.hover || 0) + bob, dw, dh);
        else ctx.drawImage(img, gx - dw / 2, b.y - h - (b.hover || 0) + bob, dw, h);
      }
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    const jitB = (b.stopT || 0) > 0;   // per-entity hit stop micro-vibration
    ctx.translate(b.x + (jitB ? rand(-1.4, 1.4) : 0), b.y + (jitB ? rand(-1.2, 1.2) : 0));
    // sprites face left natively
    const faceLeft = b.dir < 0;
    if (!faceLeft) ctx.scale(-1, 1);
    if (lean) ctx.rotate(lean * (faceLeft ? 1 : -1));
    ctx.scale(1, breath * (1 - 0.085 * kneel));   // groggy kneel: the whole body settles down ~8.5% onto the floor
    const oy = -(b.hover || 0) + bob - (b.state === 'cower' ? 4 : 0) - (wind && !A ? 2 : 0);
    const drawBody = (tex, ox, oy2, a, add) => {
      if (!tex) return;
      ctx.save(); if (add) ctx.globalCompositeOperation = 'lighter'; if (a != null) ctx.globalAlpha *= a;
      if (A) ctx.drawImage(tex, srcX, 0, sw, sh, -dw / 2 + (ox || 0), -dh + oy + (oy2 || 0), dw, dh);
      else ctx.drawImage(tex, -dw / 2 + (ox || 0), -dh + oy + (oy2 || 0), dw, dh);
      ctx.restore();
    };
    // crimson rim light
    if (b.burn > 0 || b.bleed > 0) drawStatusFx(b, A, A ? bossAnimIdx(b, A) : 0, dw, dh, oy, 'back', A ? null : img);   // v1.4.19 — 몸 뒤 불꽃
    drawBody(getSil(A ? A.src : b.sprite, en ? [255, 70, 54] : [255, 96, 78]), 2, -2, en ? 0.5 + Math.sin(t * 6) * 0.1 : 0.32, true);
    drawBody(A ? A.img : img, 0, 0, 1, false);
    // v1.0 crisp white silhouette flash on hit
    if (b.flash > 0) drawBody(getSil(A ? A.src : b.sprite, [255, 255, 255]), 0, 0, clamp(b.flash / 0.09, 0, 1) * 0.85, true);
    // v1.4.19 — 보스에게도 화상·출혈 도트 이펙트 (같은 실루엣 외곽 스프라이트 기준)
    drawStatusFx(b, A, A ? bossAnimIdx(b, A) : 0, dw, dh, oy, 'front', A ? null : img);
    ctx.restore();
    // phase 2 cracks glow on eclipse lord
    if (b.num === 4 && b.phase === 2) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + Math.sin(t * 10) * 0.25;
      ctx.fillStyle = '#ff5a3a';
      const hx = b.x + (b.dir < 0 ? -2 : 2), hy = b.y - h * 0.78 + bob;
      ctx.fillRect(hx - 3, hy - 3, 6, 2); ctx.fillRect(hx - 2, hy + 1, 4, 2);
      ctx.restore();
    }
    // groggy kneel: a dim teal ground ring + slow rising embers (replaces the old dizzy gold sparks — no shaking)
    if (b.state === 'stagger') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rr = b.w * 0.62 + Math.sin(t * 2.2) * 4;
      ctx.strokeStyle = 'rgba(77,227,210,' + (0.30 + Math.sin(t * 2.4) * 0.08) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(b.x, b.y - 4, rr, 10, 0, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (t * 0.6 + i * 0.25) % 1;
        ctx.globalAlpha = (1 - a) * 0.8; ctx.fillStyle = i % 2 ? '#4de3d2' : '#8ff5ea';
        ctx.fillRect(Math.round(b.x + Math.sin(i * 2.3 + t * 0.8) * 22), Math.round(b.y - 8 - a * (b.h * 0.85)), 2, 2);
      }
      ctx.restore();
    }
  }

  // ============================================================
  //  HERO — unified (one-piece) 16/32-bit dot-art pose sprite atlas (v0.8)
  //  Every pose is ONE hand-drawn dot frame (tools/make_hero_sprites.py -> HERO_SPR in data.js,
  //  app/assets/hs_<armor>.png) — no limb sprites rotated per joint, so the dot grid and the
  //  joints stay intact in every frame (idle / run / jump / fall / double-jump / dash /
  //  attack 1·2·3 / wake / bow).  1 dot = DOT(0.75) logical px; the knight stands ~79 dots
  //  (~59 logical px) tall.  Held weapons (held_w0..w5) are overlaid on each frame's hand anchor.
  // ============================================================
  const DOT = 0.75;
  const HS_ARMORS = ['basic', 'assassin', 'heavy', 'blood', 'dawn'];
  const HS_META = (typeof HERO_SPR !== 'undefined') ? HERO_SPR : null;
  // held weapons (dot art): grip anchor inside the sprite + idle hold angle (rad, 0 = pointing +x)
  const HWPN = {
    w0: { src: 'assets/held_w0.png', gx: 6.0, gy: 8.5, rest: -0.55 },
    w1: { src: 'assets/held_w1.png', gx: 4.5, gy: 5.5, rest: -0.42 },
    w2: { src: 'assets/held_w2.png', gx: 15.0, gy: 15.5, rest: -0.95 },   // v1.3.1: 낫날이 앞/아래로 휘도록 상하 반전한 스프라이트(gy 23.5 → 39-23.5=15.5)
    w3: { src: 'assets/held_w3.png', gx: 7.5, gy: 4.5, rest: -0.10 },
    w4: { src: 'assets/held_w4.png', gx: 5.5, gy: 22.0, rest: 0.0 },
    w5: { src: 'assets/held_w5.png', gx: 5.5, gy: 8.0, rest: -0.22 },
    w6: { src: 'assets/held_w6.png', gx: 6.3, gy: 11.5, rest: -0.60 },
    w7: { src: 'assets/held_w7.png', gx: 12.5, gy: 12.0, rest: -0.30 },
    w8: { src: 'assets/held_w8.png', gx: 4.1, gy: 22.0, rest: -0.55 },
    w9: { src: 'assets/held_w9.png', gx: 7.2, gy: 22.0, rest: -0.85 },
    w10: { src: 'assets/held_w10.png', gx: 12.2, gy: 11.0, rest: -0.12 },
    w11: { src: 'assets/held_w11.png', gx: 16.0, gy: 7.5, rest: 0.0 },   // v1.4.18: 가로형 가시 피 건틀릿 — 주먹(오른쪽)이 피벗, 왼쪽은 팔꿈치 쪽 팔뚝 커프
    w12: { src: 'assets/held_w12.png', gx: 12.0, gy: 11.5, rest: -0.30 },
  };
  // v1.4.18 — 가시 피 건틀릿(w11) 양손 착용: 프레임별 '팔꿈치→주먹' 팔뚝 방향(rad, 0=+x, +는 아래쪽).
  //   h = 앞손(hand) · b = 뒷손(hand2) · hx/hy·bx/by = 주먹 앵커 미세 보정(dots).
  //   건틀릿은 팔뚝을 감싸므로 무기 블레이드 각도(hand[2]·sw.ang) 대신 그 프레임에 그려진 팔 방향을 따른다.
  const W11_ARM = {
    idle_0: { h: 1.47, b: 1.62, by: 5 }, idle_1: { h: 1.47, b: 1.62, by: 4 }, idle_2: { h: 1.47, b: 1.62, by: 4 }, idle_3: { h: 1.47, b: 1.62, by: 5 },
    run_0: { h: -0.22, b: 1.80 }, run_1: { h: 0.55, b: 1.58 }, run_2: { h: 0.85, b: 1.57 }, run_3: { h: 0.75, b: 1.57 }, run_4: { h: 1.30, b: 1.57 }, run_5: { h: 0.46, b: 1.57 },
    jump_0: { h: -0.64, b: 1.89 }, jump_1: { h: -1.00, b: 1.65 }, fall_0: { h: 0.79, b: 1.95 }, fall_1: { h: 0.79, b: 1.92 },
    djump_0: { h: 1.20, b: 1.50 }, djump_1: { h: 0.56, b: 1.98 },
    dash_0: { h: 2.95, b: 0.54 }, dash_1: { h: -2.95, b: 0.46 },
    atk1_0: { h: 3.01, hx: 7, hy: 4, b: 1.90 }, atk1_1: { h: 0.40, hx: 13, hy: -5, b: -2.90, bx: 1, by: 1 },
    atk2_0: { h: 2.42, hx: 6, hy: 4, b: -0.13, bx: 20, by: 0 }, atk2_1: { h: -0.57, hx: 4, hy: -1, b: 1.50 },
    atk3_0: { h: -2.13, b: -1.90 }, atk3_1: { h: 1.55, b: 1.50 },
    wake_0: { h: 0.10, b: 0.10 }, wake_1: { h: 1.50, b: 2.11 }, wake_2: { h: 1.47, b: 1.62, by: 5 },
    bow_0: { h: 0.0, b: 0.0 }, bow_1: { h: 0.0, b: 0.0 },
  };
  // v0.9 weapon motion --------------------------------------------------------------------------
  // bow: two-frame draw / release (no rotation swing) · every melee weapon has its own eased arc per combo step.
  // attack animation length (sec) + hit moment as a fraction of the animation (== the 45 ms damage timer).
  // v1.0 tempo: every melee swing got +19~23% airtime (and a matching cd in data.js) so the wind-up, the swing arc
  // and the cut effect read clearly instead of blurring past; hit = the 45 ms damage timer as a fraction of dur.
  const ATK_ANIM = {
    w0: { dur: 0.31, hit: 0.145 },
    w1: { dur: 0.23, hit: 0.196 },
    w2: { dur: 0.38, hit: 0.118 },
    w3: { dur: 0.32, hit: 0.141 },
    w4: { dur: 0.19, hit: 0.237 },
    w5: { dur: 0.22, hit: 0.205 },
    w6: { dur: 0.50, hit: 0.14 },     // colossal greatsword: long heavy arc
    w7: { dur: 0.26, hit: 0.17 },     // iron chain spear: long thrust
    w8: { dur: 0.32, hit: 0.15 },     // teal-flame whip: mid-range lash
    w9: { dur: 0.46, hit: 0.15 },     // forge destroyer: hammer slam
    w10: { dur: 0.24, hit: 0.18 },    // gothic musket: shot recoil / bayonet
    w11: { dur: 0.17, hit: 0.24 },    // spiked blood gauntlet: quick punches
    w12: { dur: 0.26, hit: 0.24 },    // forbidden grimoire: cast
  };
  // resting guard angle per weapon (where the blade starts the wind-up and settles back to)
  const REST_ANG = { w0: -0.45, w1: -0.42, w2: -0.75, w3: 0.50, w4: 0, w5: -0.22, w6: -0.55, w7: -0.28, w8: -0.50, w9: -0.80, w10: -0.14, w11: 0.12, w12: -0.28 };
  // reach of the blade tip from the grip in logical px (for the dot swing arc)
  const WEAPON_REACH = { w0: 38, w1: 22, w2: 42, w3: 38, w4: 0, w5: 36, w6: 48, w7: 49, w8: 40, w9: 40, w10: 45, w11: 16, w12: 12 };
  // Per weapon / combo step swing keyframes (rad; 0 = forward/+x, + = clockwise/down, − up).
  //   wind   : pulled-back angle at the end of the anticipation (matches the wind-up pose frame's hand angle)
  //   follow : overshoot angle at the end of the explosive snap
  //   back   : settle angle at the end of the animation (near the guard angle)
  //   snap   : fraction of the animation spent snapping wind → follow (cubic ease-out)
  //   hold   : for slam steps, fraction of the follow-through spent frozen on the ground
  //   poke   : thrust extension in logical px along facing (eased with the snap)
  //   trail/tip : ghost silhouette RGB + blade-tip highlight colour
  const SWING = {
    w0: [   // 성채 대검(녹슨 철검): 1타 위→아래 대각 내려베기 · 2타 아래→위 올려베기 · 3타 어깨 뒤로 무겁게 들어 전방 지면으로 내리찍기
      { wind: -2.30, follow: 0.94, back: -0.35, snap: 0.22, trail: [150, 240, 236], tip: '#eaffff' },
      { wind: 2.30, follow: -1.30, back: -0.52, snap: 0.22, trail: [150, 240, 236], tip: '#eaffff' },
      { wind: -2.42, follow: 0.95, back: -0.30, snap: 0.17, hold: 0.50, slam: true, trail: [190, 248, 255], tip: '#ffffff' },
    ],
    w1: [   // 쌍단검(한손 경량 — 양손 머리 위 내려찍기 자세는 쓰지 않음): 1타 전진 찌르기(atk1) · 2타 역수 올려베기(atk2) · 3타 X자 내려베기(atk1) · 4타 X자 올려 마무리(atk2)
      { wind: -2.30, follow: -0.04, back: -0.42, snap: 0.26, poke: 6, trail: [168, 255, 232], tip: '#f2fffc' },
      { wind: 2.30, follow: -0.95, back: -0.48, snap: 0.26, trail: [168, 255, 232], tip: '#f2fffc' },
      { wind: -2.30, follow: 0.86, back: -0.28, snap: 0.22, trail: [168, 255, 232], tip: '#ffffff' },
      { wind: 2.30, follow: -1.05, back: -0.45, snap: 0.19, trail: [255, 168, 180], tip: '#ffffff' },
    ],
    w2: [   // 피의 대낫: 1타 넓은 호 횡베기 · 2타 역회전 휩쓸기 · 3타 크게 돌려 찍기(긴 자루 파지 보정)
      { wind: -2.30, follow: 0.88, back: -0.60, snap: 0.24, trail: [255, 128, 128], tip: '#ffe6d8' },
      { wind: 2.30, follow: -1.05, back: -0.80, snap: 0.24, trail: [255, 128, 128], tip: '#ffe6d8' },
      { wind: -2.42, follow: 2.25, back: -0.70, snap: 0.19, hold: 0.36, slam: true, spin: true, trail: [255, 110, 110], tip: '#ffffff', grip: [11.0, 15.5] },
    ],
    w3: [   // 월식 카타나(한손): 1타 발도 수평 일섬(atk1) · 2타 역발도 올려베기(atk2) · 3타 전진 발도 베기(atk1)
      { wind: -2.30, follow: 0.40, back: -0.25, snap: 0.27, trail: [182, 240, 255], tip: '#ffffff' },
      { wind: 2.30, follow: -1.02, back: -0.42, snap: 0.27, trail: [182, 240, 255], tip: '#ffffff' },
      { wind: -2.30, follow: 0.62, back: -0.16, snap: 0.17, poke: 8, trail: [200, 244, 255], tip: '#ffffff' },
    ],
    w5: [   // 결투가의 레이피어(한손): 1타 직선 찌르기(atk1) · 2타 올려 찌르기(atk2) · 3타 깊은 런지 찌르기(atk1)
      { wind: -2.30, follow: 0.02, back: -0.22, snap: 0.26, poke: 7, trail: [207, 232, 255], tip: '#ffffff' },
      { wind: 2.30, follow: -0.72, back: -0.28, snap: 0.26, poke: 7, trail: [255, 190, 204], tip: '#ffffff' },
      { wind: -2.30, follow: 0.04, back: -0.20, snap: 0.19, poke: 11, trail: [255, 170, 190], tip: '#ffffff' },
    ],
    w6: [   // 거대 대검: 1타 위→아래 대각 강베기 · 2타 무거운 올려베기 · 3타 어깨 뒤로 크게 들어 내려찍기
      { wind: -2.34, follow: 0.98, back: -0.50, snap: 0.20, trail: [200, 232, 248], tip: '#ffffff' },
      { wind: 2.34, follow: -1.32, back: -0.58, snap: 0.20, trail: [200, 232, 248], tip: '#ffffff' },
      { wind: -2.44, follow: 0.98, back: -0.34, snap: 0.15, hold: 0.52, slam: true, trail: [255, 210, 200], tip: '#ffffff' },
    ],
    w7: [   // 철사슬 창: 1타 직선 찌르기 · 2타 올려 찌르기 · 3타 깊은 관통 찌르기
      { wind: -2.30, follow: 0.02, back: -0.26, snap: 0.24, poke: 12, trail: [170, 226, 255], tip: '#ffffff' },
      { wind: 2.30, follow: -0.40, back: -0.28, snap: 0.24, poke: 9, trail: [170, 226, 255], tip: '#ffffff' },
      { wind: -2.30, follow: 0.03, back: -0.22, snap: 0.17, poke: 16, trail: [190, 240, 255], tip: '#ffffff' },
    ],
    w8: [   // 청록 화염 채찍: 1타 내려 휩쓸기 · 2타 올려 휩쓸기 · 3타 크게 감아치기
      { wind: -2.30, follow: 0.82, back: -0.50, snap: 0.24, trail: [120, 250, 235], tip: '#eafffb' },
      { wind: 2.30, follow: -1.00, back: -0.52, snap: 0.24, trail: [120, 250, 235], tip: '#eafffb' },
      { wind: -2.30, follow: 1.02, back: -0.46, snap: 0.20, trail: [150, 255, 240], tip: '#ffffff' },
    ],
    w9: [   // 용광로 파괴자: 1타 내려 강타 · 2타 올려 치기 · 3타 지면 내려꽂기
      { wind: -2.42, follow: 0.95, back: -0.40, snap: 0.18, hold: 0.46, slam: true, trail: [255, 196, 130], tip: '#fff4d8' },
      { wind: 2.34, follow: -1.28, back: -0.60, snap: 0.20, trail: [255, 196, 130], tip: '#fff4d8' },
      { wind: -2.44, follow: 0.96, back: -0.36, snap: 0.15, hold: 0.52, slam: true, trail: [255, 170, 110], tip: '#ffffff' },
    ],
    w10: [  // 고딕 머스킷: 1·2타 총탄 사격(작은 반동) · 3타 총검 3연 찌르기
      { wind: -0.30, follow: -0.52, back: -0.16, snap: 0.30, trail: [220, 230, 240], tip: '#ffffff' },
      { wind: -0.30, follow: -0.56, back: -0.16, snap: 0.30, trail: [220, 230, 240], tip: '#ffffff' },
      { wind: -2.30, follow: 0.02, back: -0.22, snap: 0.22, poke: 12, trail: [210, 228, 255], tip: '#ffffff' },
    ],
    w11: [  // 가시 피 건틀릿: 1타 잽 · 2타 반대손 훅 · 3타 연속 펀치 · 4타 어퍼컷
      { wind: -1.50, follow: 0.10, back: -0.34, snap: 0.30, trail: [255, 120, 120], tip: '#ffffff' },
      { wind: 1.50, follow: -0.50, back: -0.34, snap: 0.30, trail: [255, 120, 120], tip: '#ffffff' },
      { wind: -1.50, follow: 0.36, back: -0.34, snap: 0.28, trail: [255, 110, 110], tip: '#ffffff' },
      { wind: 1.60, follow: -1.30, back: -0.36, snap: 0.22, trail: [255, 90, 90], tip: '#ffffff' },
    ],
  };
  // which unified attack pose sheet (atk1/atk2/atk3) plays for a weapon's combo step.
  // atk3 (weapon hoisted behind the shoulder → deep lunge slam) belongs ONLY to the heavy two-handed weapons
  // (w0 iron sword, w2 blood scythe); the light one-handed weapons (w1 daggers · w3 katana · w5 rapier) alternate
  // the low coiled diagonal slash (atk1) and the crouched rising cut (atk2) poses.
  function atkFrameIdx(wid, step) {
    if (wid === 'w0' || wid === 'w2' || wid === 'w6' || wid === 'w9') return Math.min(step, 2) + 1;
    if (wid === 'w1' || wid === 'w11') return (step % 2) + 1;
    if (wid === 'w3' || wid === 'w5' || wid === 'w7') return step === 1 ? 2 : 1;
    if (wid === 'w8') return step === 1 ? 2 : 1;
    if (wid === 'w10') return step === 2 ? 2 : 1;
    if (wid === 'w12') return 1;
    return Math.min(step, 2) + 1;
  }
  function isHeavyWeapon(wid) { return wid === 'w0' || wid === 'w2' || wid === 'w6' || wid === 'w9'; }
  const HS_TINT = {};
  function hsFrame(key) { return (HS_META && HS_META.frames && HS_META.frames[key]) || null; }
  function hsAtlas(armor) { return IMG['assets/hs_' + (armor || 'basic') + '.png']; }
  // tinted silhouette copy of an armor atlas (afterimages / hit flash), built once per armor + colour
  function hsTintAtlas(armor, rgb) {
    const k = armor + '|' + rgb.join(',');
    if (HS_TINT[k]) return HS_TINT[k];
    const src = hsAtlas(armor); if (!src) return null;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d'); x.drawImage(src, 0, 0);
    try {
      const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 16) { a[i + 3] = 0; continue; } a[i] = rgb[0]; a[i + 1] = rgb[1]; a[i + 2] = rgb[2]; }
      x.putImageData(d, 0, 0);
    } catch (e) { return src; }
    HS_TINT[k] = c; return c;
  }
  const easeOutQ = q => 1 - Math.pow(1 - clamp(q, 0, 1), 2);
  const easeInOutCubic = q => { q = clamp(q, 0, 1); return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; };
  const easeOutCubic = q => 1 - Math.pow(1 - clamp(q, 0, 1), 3);
  const easeInOutSine = q => 0.5 - 0.5 * Math.cos(Math.PI * clamp(q, 0, 1));

  // v0.9 eased swing curve: anticipation (pull back) → explosive snap (cubic ease-out) → decelerating follow-through
  function swingAngleAt(spec, k, kHit, startAng) {
    kHit = clamp(kHit, 0.10, 0.60);
    if (k <= 0) return startAng;
    if (k < kHit) return lerp(startAng, spec.wind, easeInOutSine(k / kHit));
    const snap = spec.snap || 0.28;
    const snapEnd = Math.min(0.985, kHit + snap);
    if (k < snapEnd) return lerp(spec.wind, spec.follow, 1 - Math.pow(1 - (k - kHit) / (snapEnd - kHit), 3));
    const t = snapEnd >= 0.985 ? 1 : clamp((k - snapEnd) / (1 - snapEnd), 0, 1);
    if (spec.slam) {
      const h = spec.hold == null ? 0.45 : spec.hold;
      if (t < h) return spec.follow;                                             // slammed into the ground: dead stop
      return lerp(spec.follow, spec.back, easeInOutCubic((t - h) / (1 - h)));
    }
    return lerp(spec.follow, spec.back, easeOutCubic(clamp(t / 0.85, 0, 1)));  // trailing deceleration back to guard
  }
  // the live weapon swing for the current attack animation (null when not attacking / longbow)
  function currentSwing() {
    if (!(P.attackAnimT > 0)) return null;
    const k = clamp(1 - P.attackAnimT / (P.attackAnimMax || 0.16), 0, 1);
    const kHit = P.attackHitK || 0.28;
    const wid = P.weapons[P.cur];
    if (!SWING[wid]) return { wid, k, kHit, ang: null, poke: 0, step: 0, spec: null, kind: P.attackKind };
    let step = 0, spec = null;
    if (P.attackKind === 'atk') {
      step = P.lastAtkStep || 0;
      spec = SWING[wid][step % SWING[wid].length];
    } else if (P.attackKind === 'pogo') {
      const fin0 = SWING[wid][SWING[wid].length - 1];
      spec = { wind: -1.55, follow: 1.32, back: -0.30, snap: 0.18, trail: fin0.trail || [150, 240, 236], tip: '#ffffff' };
      step = 0;
    }
    if (!spec) {   // Q skill / swap swing: heavy two-handed weapons slam (atk3), light one-handed weapons slash (atk1)
      const fin = SWING[wid][SWING[wid].length - 1];
      spec = isHeavyWeapon(wid)
        ? { wind: -2.42, follow: 0.95, back: -0.34, snap: 0.18, hold: 0.42, slam: true, trail: fin.trail || [200, 244, 255], tip: '#ffffff' }
        : { wind: -2.30, follow: 0.62, back: -0.34, snap: 0.22, trail: fin.trail || [200, 244, 255], tip: '#ffffff' };
      step = 0;
    }
    // the blade enters the wind-up pose part-way toward the cocked angle (carry), so the anticipation is a
    // readable pull-back instead of a full-speed backward whip before the explosive snap
    const restA = REST_ANG[wid] != null ? REST_ANG[wid] : -0.45;
    const startAng = spec.carry != null ? spec.carry : lerp(spec.wind, restA, 0.45);
    const ang = swingAngleAt(spec, k, kHit, startAng);
    let poke = 0;
    if (spec.poke) {
      const snap = spec.snap || 0.28, snapEnd = Math.min(0.985, kHit + snap);
      const e = k < kHit ? 0 : (k < snapEnd ? 1 - Math.pow(1 - (k - kHit) / (snapEnd - kHit), 3) : 1);
      const backK = k > snapEnd ? clamp(1 - (k - snapEnd) / 0.30, 0, 1) : 1;
      poke = spec.poke * e * backK;
    }
    return { wid, k, kHit, ang, poke, step, spec, kind: P.attackKind };
  }

  // ---- which unified frame shows for the hero's current state
  function heroSpriteFrame() {
    const t = G.time;
    const f = (sheet, i) => ({ sheet: sheet, i: i });
    const wid = P.weapons[P.cur];
    if (P.state === 'lying' || P.state === 'rising') {
      const wt = P.wakeT || 0;
      return f('wake', wt < 0.42 ? 0 : wt < 1.02 ? 1 : 2);        // prone → propped on one arm → standing
    }
    if (P.dead) return f('wake', 0);
    if (P.dashT > 0) { const k = 1 - clamp(P.dashT / Math.max(0.01, P.dashDur || 0.19), 0, 1); return f('dash', k < 0.55 ? 0 : 1); }
    const atkK = P.attackAnimT > 0 ? clamp(1 - P.attackAnimT / (P.attackAnimMax || 0.16), 0, 1) : -1;
    if (atkK >= 0) {
      const hitK = P.attackHitK || 0.32;                                        // the pose flips wind-up → strike exactly on the hit frame
      if (P.attackKind === 'pogo') return f('atk3', atkK < hitK ? 0 : 1);   // v1.1.0 하단 찍기: 양손 내려찍기 자세
      if (P.attackKind !== 'atk') return f(isHeavyWeapon(wid) ? 'atk3' : 'atk1', atkK < hitK ? 0 : 1);   // Q / swap: heavy = two-handed slam pose, light = slash pose
      if (wid === 'w4') return f('bow', atkK < hitK ? 1 : 0);                // bow release snaps back from the full draw
      return f('atk' + atkFrameIdx(wid, P.lastAtkStep || 0), atkK < hitK ? 0 : 1);   // wind-up → strike
    }
    if (P.charging) return f('bow', P.chargeT > 0.5 ? 1 : 0);
    if (!P.onGround) {
      if (P.djumpT > 0) return f('djump', P.djumpT > 0.17 ? 0 : 1);          // tucked somersault → uncurling air kick
      if (P.vy < -40) return f('jump', P.vy < -230 ? 1 : 0);
      return f('fall', P.vy > 430 ? 1 : 0);
    }
    if (Math.abs(P.vx) > 24) {
      const ph = P.animT * 12.5 / (Math.PI * 2);
      return f('run', Math.floor((ph - Math.floor(ph)) * 6) % 6);
    }
    return f('idle', Math.floor(t * 2.6) % 4);
  }
  function heroPoseState() { return heroSpriteFrame(); }

  // ---- v1.4.9 — 성벽 장궁(w4) 그립·시위·화살촉의 실제 월드 좌표. drawHeldWeapon('w4') 와 완전히 같은 변환(손 앵커·회전·dir 미러)을 쓴다.
  //   bow_0·bow_1 프레임의 손 앵커는 동일(25, -59 dots) → 그립 (18.75, -44.25).
  //   무기 로컬(dots, 그립 기준): 시위 끝 (-3.5, ±19.5) · 당긴 노크 (-3.5 - 7.0*pull, 0) · 화살대 y=0 · 화살촉 끝 (7.5, 0).
  const BOW_GEO = { hx: 25 * DOT, hy: -59 * DOT, nockX: -3.5 * DOT, pullDots: 7.0 * DOT, tipX: 7.5 * DOT, limbX: -3.5 * DOT, limbY: 19.5 * DOT };
  function bowAnchor(pull, twang) {
    pull = clamp(pull || 0, 0, 1);
    const tw = twang || 0;
    let A = -0.10 * pull;                                        // drawHeldWeapon: 활 몸이 당김만큼 살짝 기운다
    if (tw > 0) A += Math.sin(tw * 95) * 0.08 * (tw / 0.24);     // 발사 반동
    const c = Math.cos(A), sn = Math.sin(A), dir = P.dir;
    const pt = (lx, ly) => ({ x: P.x + dir * (BOW_GEO.hx + lx * c - ly * sn), y: P.y + BOW_GEO.hy + lx * sn + ly * c });
    const tip = pt(BOW_GEO.tipX, 0);
    const nock = pt(BOW_GEO.nockX - BOW_GEO.pullDots * pull, 0);
    const lt = pt(BOW_GEO.limbX, -BOW_GEO.limbY), lb = pt(BOW_GEO.limbX, BOW_GEO.limbY);
    return { A, dir, pull, x: P.x, y: P.y,
      gripX: P.x + dir * BOW_GEO.hx, gripY: P.y + BOW_GEO.hy,
      tipX: tip.x, tipY: tip.y, nockX: nock.x, nockY: nock.y,
      limbTopX: lt.x, limbTopY: lt.y, limbBotX: lb.x, limbBotY: lb.y };
  }
  // ---- v1.4.9 — 활 발사 순간 빛살 예약: 화살촉 실좌표(an.tipX/Y)에 가늘고 날렵한 청록·은빛 빛살 + 활시위 튕김 잔광을 띄운다
  function bowShotFx(an, opts) {
    opts = opts || {};
    const tier = opts.tier != null ? opts.tier : weaponTier('w4');
    const full = !!opts.full;
    addFx({ type: 'arrowStreak', x: Math.round(an.tipX), y: Math.round(an.tipY), dir: an.dir, ang: opts.ang || 0,
      tier, full, len: (full ? 34 : 20) * (opts.k || 1) * evoS(tier), life: opts.life || (full ? 0.2 : 0.15), delay: opts.delay || 0,
      stringX: opts.string === false ? null : Math.round(an.nockX),
      stringTop: Math.round(an.limbTopY) - 2, stringBot: Math.round(an.limbBotY) + 2 });
  }
  // ---- v1.4.9 — 활 차징 중·풀차지 이펙트 (화살촉 실좌표에 1px도 어긋나지 않게 고정).
  //   거대한 원형 오라/구체 폐기 → ① 활시위·활팔 끝에서 화살촉으로 모여드는 가느다란 빛선(점선 흐름)
  //   ② 화살촉 끝의 작고 날카로운 십자 별빛 ③ 풀차지: 화살대·시위 글린트 + 짧은 빛살 ④ 머리 위 8칸 게이지
  function drawBowChargeFx() {
    if (!P.charging || P.dead) return;
    const ch = clamp(P.chargeT, 0, 1), full = ch >= 0.999;
    const tier = weaponTier('w4'), silver = tier === 2;
    const col = full ? (silver ? '#eaf6ff' : '#bffcf6') : (silver ? '#dff0ff' : '#8ff5ea');
    const acc = silver ? '#dff0ff' : '#4de3d2';
    const an = bowAnchor(ch, 0), dir = P.dir, t = G.time;
    const tx = an.tipX, ty = an.tipY;
    const pulse = full ? 0.82 + 0.18 * Math.sin(t * 16) : 1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // ① 시위 노크 · 활팔 끝 → 화살촉으로 모여드는 가느다란 빛선 (1px 도트 점선이 화살촉 쪽으로 흘러든다)
    const src = [[an.nockX, an.nockY, 0.9], [an.limbTopX, an.limbTopY, 0.55], [an.limbBotX, an.limbBotY, 0.55]];
    for (let li = 0; li < src.length; li++) {
      const sx0 = src[li][0], sy0 = src[li][1], baseA = src[li][2] * (0.32 + 0.45 * ch) * pulse;
      const dx = tx - sx0, dy = ty - sy0, len = Math.hypot(dx, dy) || 1;
      const n = Math.max(2, Math.floor(len / 2));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        const flow = ((u - t * (1.1 + 0.9 * ch)) % 1 + 1) % 1;       // 화살촉 쪽으로 흐른다
        ctx.globalAlpha = clamp(baseA * (0.22 + 0.78 * flow * flow), 0, 1);
        ctx.fillStyle = (i % 3 === 0) ? '#ffffff' : (silver ? '#eaf6ff' : '#8ff5ea');
        ctx.fillRect(Math.round(sx0 + dx * u), Math.round(sy0 + dy * u), 1, 1);
      }
    }
    // ② 화살촉 끝 십자 별빛 — 가로(화살 방향) 팔이 세로보다 길고 차징할수록 뻗는다 (구체·원형 없음)
    const px = Math.round(tx), py = Math.round(ty);
    const arm = Math.round(2 + 6 * ch), varm = Math.round(1 + 4 * ch);
    ctx.fillStyle = full ? (silver ? '#ffffff' : '#dffcf8') : col;
    ctx.globalAlpha = (0.72 + 0.28 * ch) * pulse;
    for (let i = 1; i <= arm; i++) { ctx.fillRect(px + dir * i, py, 1, 1); ctx.fillRect(px - dir * Math.ceil(i * 0.4), py, 1, 1); }
    for (let i = 1; i <= varm; i++) { ctx.globalAlpha = (0.72 + 0.28 * ch) * (1 - (i - 1) / (varm + 1)) * pulse; ctx.fillRect(px, py - i, 1, 1); ctx.fillRect(px, py + i, 1, 1); }
    if (ch > 0.35) {                                                 // 대각 반짝임 1px 점 4개
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.5 * ch * pulse;
      const d = 1 + (ch > 0.75 ? 1 : 0);
      ctx.fillRect(px + d, py - d, 1, 1); ctx.fillRect(px - d, py - d, 1, 1); ctx.fillRect(px + d, py + d, 1, 1); ctx.fillRect(px - d, py + d, 1, 1);
    }
    ctx.globalAlpha = 0.85 + 0.15 * ch; ctx.fillStyle = '#ffffff';   // 흰 코어 1~2px
    ctx.fillRect(px, py, 1, 1);
    if (ch > 0.5) ctx.fillRect(px - dir, py, 1, 1);
    // ③ 풀차지 유지: 둥근 오라 대신 화살촉에서 앞으로 뻗는 가는 빛살 + 활팔 끝·시위의 작은 반짝임
    if (full) {
      const fl = 4 + Math.round(Math.abs(Math.sin(t * 9)) * 4);     // 앞으로 뻗는 1px 빛살
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 22);
      ctx.fillStyle = silver ? '#ffffff' : '#dffcf8';
      ctx.fillRect(dir > 0 ? px + 1 : px - fl, py, fl, 1);
      ctx.globalAlpha = 0.32 + 0.22 * Math.sin(t * 18 + 1);
      ctx.fillRect(dir > 0 ? px + 1 : px - 3, py - 1, 3, 1); ctx.fillRect(dir > 0 ? px + 1 : px - 3, py + 1, 3, 1);
      const glint = (gx2, gy2, ph) => {                             // 활팔 끝 1px 십자 반짝임
        const tw2 = Math.max(0, Math.sin(t * 13 + ph));
        if (tw2 < 0.35) return;
        ctx.globalAlpha = 0.75 * tw2; ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(gx2) - 1, Math.round(gy2), 3, 1); ctx.fillRect(Math.round(gx2), Math.round(gy2) - 1, 1, 3);
      };
      glint(an.limbTopX, an.limbTopY, 0); glint(an.limbBotX, an.limbBotY, 2.1);
      ctx.fillStyle = '#ffffff';                                    // 시위를 타고 흐르는 1px 반짝임 (노크 → 활팔 끝)
      const u = (t * 1.9) % 1;
      ctx.globalAlpha = 0.8 * Math.sin(u * Math.PI);
      for (let sgn = -1; sgn <= 1; sgn += 2) {
        const wx = lerp(an.nockX, sgn < 0 ? an.limbTopX : an.limbBotX, u), wy = lerp(an.nockY, sgn < 0 ? an.limbTopY : an.limbBotY, u);
        ctx.fillRect(Math.round(wx), Math.round(wy), 1, 1);
      }
    }
    ctx.restore();
    // ④ 머리 위 세그먼트 게이지 — 8칸 40×4 · 스프라이트 윗끝(≈P.y-61)보다 위에 띄워 몸을 가리지 않는다
    ctx.save();
    const W0 = 40, H0 = 4, segs = 8, segW = W0 / segs;
    const gx = Math.round(P.x), gy = Math.round(P.y - 70 - ch * 3);
    ctx.fillStyle = 'rgba(6,10,14,.82)'; ctx.fillRect(gx - W0 / 2 - 1, gy - 1, W0 + 2, H0 + 2);
    ctx.strokeStyle = full ? col : '#3d5560'; ctx.lineWidth = 1; ctx.strokeRect(gx - W0 / 2 - 1 + 0.5, gy - 1 + 0.5, W0 + 1, H0 + 1);
    for (let i = 0; i < segs; i++) {
      const f = clamp(ch * segs - i, 0, 1); if (f <= 0) break;
      ctx.fillStyle = f >= 1 ? (i === segs - 1 && full ? '#ffffff' : col) : acc;
      ctx.globalAlpha = f;
      ctx.fillRect(gx - W0 / 2 + i * segW + 1, gy, Math.max(1, Math.round((segW - 2) * f)), H0);
    }
    ctx.globalAlpha = 1;
    if (full) { ctx.fillStyle = col; ctx.globalAlpha = 0.55 + Math.sin(t * 16) * 0.3; ctx.fillRect(gx - W0 / 2 - 4, gy + 1, 2, 2); ctx.fillRect(gx + W0 / 2 + 2, gy + 1, 2, 2); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // held weapon drawn on a frame's hand anchor (hx, hy in frame-local dots; ax, ay = foot anchor).
  // caller has already translated to the feet and mirrored with dir.
  // opts: ang (swing angle override) · poke (thrust px along facing) · grip ([gx,gy] override) · tint/ghost (silhouette colour)
  function drawHeldWeapon(w, hx, hy, ang, ax, ay, opts) {
    const W = HWPN[w]; if (!W) return;
    if (w === 'w8') DRAW_STAT.heldW8++;
    opts = opts || {};
    const tier = weaponTier(w);                               // v1.4.0 등급 → 외형 진화 티어 (T1/T2/T3)
    const src = weaponEvoHeldSrc(w, tier);
    const tint = opts.ghost || opts.tint;
    const img = tint ? (getSil(src, tint) || IMG[src]) : IMG[src]; if (!img) return;
    const gx = opts.grip ? opts.grip[0] : W.gx, gy = opts.grip ? opts.grip[1] : W.gy;
    let A = opts.ang != null ? opts.ang : ang;
    const isBow = w === 'w4';
    const pull = (isBow && P.charging && P.weapons[P.cur] === 'w4') ? clamp(P.chargeT, 0, 1) : 0;
    const tw = P.bowTwangT || 0;
    if (isBow) {
      if (pull > 0.01) A += -0.10 * pull;                        // bow body leans into the draw
      if (tw > 0) A += Math.sin(tw * 95) * 0.08 * (tw / 0.24);   // recoil kick after the shot
    }
    ctx.save();
    if (opts.weaponAlpha != null) ctx.globalAlpha *= opts.weaponAlpha;
    ctx.translate((hx - ax) * DOT + (opts.poke || 0), (hy - ay) * DOT);
    ctx.rotate(A);
    // v1.4.0 밀착 오라: T3 각성 성유물은 윤곽에 붙은 혈월/월식 룬 발광, T2 고딕 제련은 은빛 광택 실루엣
    if (!tint && tier >= 3) {
      const g = EVO3_GLOW[w] || [255, 84, 100];
      const sil = getSil(src, g) || img;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= 0.24 + Math.sin(G.time * 7 + (gx + gy)) * 0.08;
      ctx.drawImage(sil, -gx * DOT - DOT * 0.9, -gy * DOT - DOT * 0.9, img.width * DOT + DOT * 1.8, img.height * DOT + DOT * 1.8);
      ctx.restore();
    } else if (!tint && tier === 2) {
      const sil = getSil(src, [214, 232, 250]) || img;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= 0.13;
      ctx.drawImage(sil, -gx * DOT - DOT * 0.5, -gy * DOT - DOT * 0.5, img.width * DOT + DOT, img.height * DOT + DOT);
      ctx.restore();
    }
    ctx.drawImage(img, -gx * DOT, -gy * DOT, img.width * DOT, img.height * DOT);
    // longbow: string hauled back toward the archer while charging (the string sits on the archer's side),
    // springs/wobbles right after the shot, and a nocked arrow brightens as the draw fills
    if (isBow && !tint) {
      if (pull > 0.02 || tw > 0) {
        const x0 = -gx * DOT + 2.0 * DOT, y0 = -gy * DOT + 2.5 * DOT, y1 = (img.height - gy) * DOT - 2.5 * DOT;
        const spring = tw > 0 ? Math.sin(tw * 120) * 4.0 * DOT * (tw / 0.24) : 0;
        const px = x0 - pull * 7.0 * DOT + spring;
        const full = pull >= 0.99, silverB = weaponTier('w4') === 2;
        // v1.4.9 — 풀차지 유지 중에는 활시위 자체가 청록·은빛으로 번쩍인다 (둥근 공 대신 날카로운 도트 점멸)
        for (let k = 0; k <= 10; k++) {
          const u = k / 10, yy = y0 + (y1 - y0) * u;
          const xx = u < 0.5 ? x0 + (px - x0) * (u * 2) : px + (x0 - px) * ((u - 0.5) * 2);
          ctx.fillStyle = tw > 0 ? '#eafffb' : full ? (k % 2 ? (silverB ? '#dff0ff' : '#8ff5ea') : '#ffffff') : pull > 0.55 ? '#9fd8d4' : '#b8c8c8';
          ctx.fillRect(Math.round(xx / DOT) * DOT, Math.round(yy / DOT) * DOT, DOT, DOT);
        }
        if (pull > 0.12) {
          const col = full ? (silverB ? '#eaf6ff' : '#8ff5ea') : '#e8e2c0';
          const nx0 = Math.round(px / DOT) * DOT, nx1 = 5.5 * DOT;
          ctx.fillStyle = col;
          for (let xx = nx0; xx < nx1 - 0.1; xx += DOT) ctx.fillRect(xx, -DOT * 0.5, DOT, DOT);          // arrow shaft
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(nx1, -DOT, DOT, DOT); ctx.fillRect(nx1 + DOT, -DOT * 0.5, DOT, DOT); ctx.fillRect(nx1, 0, DOT, DOT);   // broadhead
          ctx.fillStyle = full ? '#bffcff' : '#d8cfae';                                                  // fletching
          ctx.fillRect(nx0 - DOT, -DOT, DOT, DOT); ctx.fillRect(nx0 - DOT, 0, DOT, DOT);
          if (full) {
            // v1.4.9 — 사각 글로우 블록 대신 화살대를 따라 흐르는 가는 청록·은빛 빛줄기 (십자 별빛은 drawBowChargeFx 가 화살촉에)
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.42 + Math.sin(G.time * 26) * 0.16;
            ctx.fillStyle = silverB ? '#ffffff' : '#bffcf6';
            for (let xx = nx0; xx < nx1 - 0.1; xx += DOT) ctx.fillRect(xx, -DOT * 0.25, DOT, DOT * 0.5);
          }
        }
      }
    }
    ctx.restore();
  }

  // v0.9 weapon swing trail: 3–4 fading weapon-silhouette ghosts + pixel-dot arc from the grip to the blade tip
  // (drawn in hero-local space so it stays glued to the hand anchor and mirrors with facing)
  // v1.4.0 — the trail evolves with the weapon tier: T2 silver-white afterglow + denser ghosts,
  //          T3 blood-moon/eclipse glow arc + accent-tinted ghosts + looser ember sparks.
  function drawSwingTrail(wid, m, sw, fkey) {
    const W = HWPN[wid]; if (!W) return;
    const hist = P.swingHist; if (!hist || hist.length < 2) return;
    const tier = weaponTier(wid);
    const spec = sw.spec || {};
    const baseCol = spec.trail || [170, 240, 240], tipC = spec.tip || '#ffffff';
    const col = evoTrailMix(wid, tier, baseCol);
    const glow = EVO3_GLOW[wid] || [255, 84, 100];
    const gk = wid === 'w11' ? (W11_ARM[fkey] || null) : null;      // v1.4.18 — 건틀릿은 보정된 주먹 앵커 기준으로 잔상 호를 그린다
    const hx = m.hand[0] + ((gk && gk.hx) || 0), hy = m.hand[1] + ((gk && gk.hy) || 0), ax = m.ax, ay = m.ay;
    const px = (hx - ax) * DOT, py = (hy - ay) * DOT;
    const reach = WEAPON_REACH[wid] || 34;
    const gx = spec.grip ? spec.grip[0] : W.gx, gy = spec.grip ? spec.grip[1] : W.gy;
    const live = clamp((sw.k - sw.kHit + 0.06) / 0.10, 0, 1);   // trail fades in with the snap
    if (live <= 0) return;
    const img = getSil(weaponEvoHeldSrc(wid, tier), col) || IMG[W.src];
    // 1) ghost silhouettes at earlier swing angles (newest = strongest)
    const layers = spec.spin ? [0.30, 0.22, 0.16, 0.11, 0.07] : tier >= 2 ? [0.32, 0.24, 0.17, 0.12, 0.08] : [0.30, 0.21, 0.14, 0.09];
    const stride = spec.spin ? 2 : 2;
    if (img) {
      for (let i = 0; i < layers.length; i++) {
        const idx = hist.length - 1 - (i + 1) * stride; if (idx < 0) break;
        const s = hist[idx]; if (s.k < sw.kHit - 0.05) break;
        ctx.save();
        if (tier >= 3) ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha *= layers[i] * live * (tier >= 3 ? 1.15 : 1);
        ctx.translate(px, py); ctx.rotate(s.ang);
        ctx.drawImage(img, -gx * DOT, -gy * DOT, img.width * DOT, img.height * DOT);
        ctx.restore();
      }
    }
    // 2) blade-tip highlight arc (bright) + inner coloured dot arc
    const arc = hist.filter(s => s.k >= sw.kHit - 0.03);
    if (arc.length < 2) return;
    const passes = tier >= 3 ? 3 : 2;
    for (let pass = 0; pass < passes; pass++) {
      // tier 2/3 add an outer luminous halo pass beyond the tip arc
      const halo = tier >= 3 && pass === 2;
      const rr = halo ? reach * 1.18 : pass === 0 ? reach : reach * 0.70;
      ctx.save();
      if (pass === 0 || halo) ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = halo ? 'rgb(' + glow.join(',') + ')' : pass === 0 ? (tier >= 2 ? '#ffffff' : tipC) : 'rgb(' + col.join(',') + ')';
      for (let i = 1; i < arc.length; i++) {
        const a0 = arc[i - 1].ang, a1 = arc[i].ang;
        const steps = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (halo ? 0.07 : 0.09)));
        const fade = (0.25 + 0.75 * (i / arc.length)) * live;
        for (let j = 0; j <= steps; j++) {
          const a = a0 + (a1 - a0) * (j / steps);
          const tx = px + Math.cos(a) * rr, ty = py + Math.sin(a) * rr;
          const gx2 = Math.round(tx / DOT) * DOT, gy2 = Math.round(ty / DOT) * DOT;
          const sz = halo ? DOT * 3.0 : pass === 0 ? DOT * (tier >= 2 ? 2.0 : 1.7) : DOT * 1.4;
          ctx.globalAlpha = (halo ? 0.20 : pass === 0 ? (tier >= 3 ? 0.92 : 0.80) : (tier >= 2 ? 0.42 : 0.34)) * fade;
          ctx.fillRect(gx2 - sz / 2, gy2 - sz / 2, sz, sz);
          if (halo && j % 3 === 0) { ctx.fillRect(gx2 - sz * 0.75 + rand(-3, 3), gy2 - sz * 0.75 + rand(-3, 3), sz * 0.6, sz * 0.6); }
        }
      }
      ctx.restore();
    }
  }

  // draw the unified pose frame at (x, y) = feet contact point; dir +1 faces right, -1 left
  function drawHeroSprite(x, y, dir, frame, opts) {
    opts = opts || {};
    if (!frame) frame = heroSpriteFrame();
    const armor = opts.armor || P.armor || 'basic';
    const wid = opts.wid || P.weapons[P.cur];
    const alpha = opts.alpha == null ? 1 : opts.alpha;
    const tint = opts.tint || null;
    const key = frame.sheet + '_' + frame.i;
    const m = hsFrame(key); if (!m) return;
    const tex = tint ? hsTintAtlas(armor, tint) : hsAtlas(armor); if (!tex) return;
    const sheathed = !!opts.sheathed;
    const sw = opts.sw || null;
    const wopts = Object.assign({}, opts);
    if (sw && sw.ang != null) { wopts.ang = sw.ang; wopts.poke = sw.poke || 0; wopts.grip = sw.spec && sw.spec.grip; }
    // v1.4.20 — w8 청록 화염 채찍: 평타(공격 중)·Q 도입부 휘두르기·스왑 화염 올가미 동안에는
    //   돌돌 말린 held_w8 대신 짧은 '손잡이'만 쥐고, 손잡이 끝에서 펼쳐지는 채찍 줄기(drawWhipFx)가 이어진다.
    const whipAtk = wid === 'w8' && (sw ? (sw.kind === 'atk' || sw.kind === 'q' || sw.kind === 'swap')
      : (P.attackAnimT > 0 && (P.attackKind === 'atk' || P.attackKind === 'q' || P.attackKind === 'swap')));
    ctx.save();
    ctx.globalAlpha = ctx.globalAlpha * alpha;
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    // far-hand gear behind the body: second dagger (w1) or the iaido katana resting at the hip (w3 idle)
    const gaunt = wid === 'w11' ? (W11_ARM[key] || null) : null;
    if (sheathed) drawHeldWeapon('w3', m.ax - 8, m.ay - 41, 2.72, m.ax, m.ay, opts);
    else if (wid === 'w1' && m.hand2) drawHeldWeapon('w1', m.hand2[0], m.hand2[1], m.hand2[2], m.ax, m.ay, opts);
    ctx.drawImage(tex, m.x, m.y, m.w, m.h, -m.ax * DOT, -m.ay * DOT, m.w * DOT, m.h * DOT);
    // v0.9 swing trail (ghosts + dot arc) sits between the body and the live blade (채찍 펼쳐짐 중에는 잔상 호 대신 절차적 채찍 FX 가 그린다)
    if (sw && sw.ang != null && opts.live && !sheathed && m.hand && wid !== 'w4' && !whipAtk) drawSwingTrail(wid, m, sw, key);
    // weapon in the leading gauntlet, gripped at the frame's hand anchor
    if (!sheathed && wid === 'w11') {
      // v1.4.18 — 가시 피 건틀릿 양손 착용: 갑주(몸) 위에 뒷손 → 앞손 순으로 덮어 양팔을 감싼다.
      //   각도는 프레임별 팔뚝 방향(W11_ARM), 앞손은 공격 중 스윙 poke 만큼 앞으로 뻗는다.
      if (m.hand2) {
        const b2 = gaunt && gaunt.b != null ? gaunt.b : m.hand2[2];
        drawHeldWeapon('w11', m.hand2[0] + ((gaunt && gaunt.bx) || 0), m.hand2[1] + ((gaunt && gaunt.by) || 0), b2, m.ax, m.ay, opts);
      }
      if (m.hand) {
        const h1 = gaunt && gaunt.h != null ? gaunt.h : m.hand[2];
        const go = Object.assign({}, opts, { ang: h1, poke: (sw && sw.poke) || 0 });
        drawHeldWeapon('w11', m.hand[0] + ((gaunt && gaunt.hx) || 0), m.hand[1] + ((gaunt && gaunt.hy) || 0), h1, m.ax, m.ay, go);
      }
    } else if (!sheathed && m.hand) {
      if (whipAtk) {
        // v1.4.20 — 짧은 채찍 손잡이만 (끝 = drawWhipFx 의 origin)
        const hAng = sw && sw.ang != null ? whipHandleAngle(sw) : WHIP_VAR[0].handleAng;
        drawWhipHandle(m.hand[0], m.hand[1], hAng, m.ax, m.ay, weaponTier('w8'), { tint: tint || wopts.tint || wopts.ghost });
      } else drawHeldWeapon(wid, m.hand[0], m.hand[1], m.hand[2], m.ax, m.ay, wopts);
    }
    ctx.restore();
  }

  // v1.4.20 — w8 청록 화염 채찍 '손잡이': 공격 중 말린 채찍(held_w8) 대신 손에 쥔 짧은 손잡이만 그린다.
  //   손 앵커(hand)에서 무기 각도(+x)로 WHIP_HANDLE_LEN(15 logical px) 만큼 뻗어 끝이 drawWhipFx 의 origin 과 정확히 만난다.
  //   1.5px 도트 셀(주인공 1도트 = 0.75px × 2)로 그린다. tint 가 있으면 잔상 실루엣.
  function drawWhipHandle(hx, hy, ang, ax, ay, tier, opts) {
    DRAW_STAT.whipHandle++;
    opts = opts || {};
    const tint = opts.tint || opts.ghost || null;
    const pal = tier === 2 ? ST_SILVER_PAL : (tier >= 3 ? ST_ECLIPSE_PAL : ST_SOUL_PAL);
    ctx.save();
    ctx.translate((hx - ax) * DOT, (hy - ay) * DOT);
    ctx.rotate(ang);
    const C = 1.5;                                   // 도트 셀(2 다트)
    if (tint) { ctx.fillStyle = tint; ctx.fillRect(-3 * C, -1.5 * C, 13 * C, 3 * C); ctx.restore(); return; }
    // ① 어두운 외곽 테두리 → ② 가죽 그립(뒤 3..4 셀) + 감은 띠 → ③ 강철 가드 → ④ 불꽃 소켓 → ⑤ 끝단 불꽃 코어
    ctx.fillStyle = '#15111a'; ctx.fillRect(-3 * C, -1.5 * C, 13 * C, 3 * C);
    ctx.fillStyle = '#3a2c33'; ctx.fillRect(-3 * C, -1 * C, 7 * C, 2 * C);
    ctx.fillStyle = '#6a4a48'; for (let i = 0; i < 3; i++) ctx.fillRect((-2 + i * 2) * C, -1 * C, C, 2 * C);
    ctx.fillStyle = '#7d8b92'; ctx.fillRect(4 * C, -1.5 * C, C, 3 * C);
    ctx.fillStyle = '#c9d7dc'; ctx.fillRect(4 * C, -1.5 * C, C, C);
    ctx.fillStyle = pal.deep; ctx.fillRect(5 * C, -1.5 * C, 5 * C, 3 * C);
    ctx.fillStyle = pal.mid; ctx.fillRect(5 * C, -1 * C, 5 * C, 2 * C);
    ctx.fillStyle = pal.hi; ctx.fillRect(6 * C, -0.5 * C, 4 * C, C);
    const pul = 0.72 + 0.28 * Math.sin(G.time * 13 + 0.7);
    ctx.globalAlpha = pul; ctx.fillStyle = pal.tip; ctx.fillRect(8.5 * C, -0.5 * C, 1.5 * C, C);   // 끝(10셀 = 15px) = 채찍 시작점
    ctx.globalAlpha = 1;
    if (tier >= 3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.30 + 0.14 * Math.sin(G.time * 8); ctx.fillStyle = pal.hi; ctx.fillRect(5 * C - 1, -2 * C - 1, 5 * C + 2, 4 * C + 2); ctx.restore(); }
    ctx.restore();
  }

  // cyan + crimson layered afterimage (same unified frame silhouette as the live pose)
  function pushGhost(life, dx, pose) {
    if (!P.trail) P.trail = [];
    P.trail.push({ x: P.x + (dx || 0), y: P.y, dir: P.dir, t: 0, life: life || 0.22, pose: pose || heroSpriteFrame(), wid: P.weapons[P.cur] });
    if (P.trail.length > 18) P.trail.shift();
  }
  function drawTrail() {
    if (!P.trail.length) return;
    const curFrame = heroSpriteFrame();
    for (const tr of P.trail) {
      const a = clamp(1 - tr.t / tr.life, 0, 1);
      const fr = tr.pose || curFrame;
      const d = tr.dir || P.dir;
      ctx.save();
      // crimson echo trails furthest behind, cyan echo flows just behind the body — they overlap into a hot white-teal seam
      ctx.globalAlpha = clamp(a * 0.36, 0, 1);
      drawHeroSprite(tr.x - d * 4.5, tr.y, d, fr, { armor: P.armor, tint: [214, 58, 62], wid: tr.wid });
      ctx.globalAlpha = clamp(a * 0.46, 0, 1);
      drawHeroSprite(tr.x + d * 1.2, tr.y, d, fr, { armor: P.armor, tint: [77, 227, 210], wid: tr.wid });
      ctx.restore();
    }
  }

  // the cape is painted into every pose frame now — updateCape only feeds the QA hook (__BMS.capeState)
  function updateCape(dt) {
    if (!(dt > 0)) return;
    const sp = Math.min(1.2, Math.abs(P.vx) / 152 + Math.abs(P.vy) / 420 + (P.dashT > 0 ? 0.7 : 0));
    P.capeT1 = -0.36 - sp * 0.55; P.capeT2 = P.capeT1 - 0.2 + Math.sin(G.time * 4.4) * 0.07 * (0.55 + sp);
    P.capeA1 += (P.capeT1 - P.capeA1) * Math.min(1, dt * 10);
    P.capeA2 += (P.capeT2 - P.capeA2) * Math.min(1, dt * 10);
    P.capeV1 = (P.capeT1 - P.capeA1) * 8; P.capeV2 = (P.capeT2 - P.capeA2) * 8;
  }

  // ============================================================
  //  WAKE-UP — 3 unified frames (lying prone → propped on one arm → rising to stand),
  //  eyes ignite while the head lifts, soul wisps + dust rise during the push-up
  // ============================================================
  function wakeStageOf(wt) { return wt < 0.42 ? 1 : wt < 1.02 ? 2 : 3; }
  function wakeEyeAmount(wt) {
    const S = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const k1 = S(0.46, 1.00, wt), k2 = S(1.00, 1.74, wt);
    return k2 > 0 ? 1 : clamp((k1 - 0.35) / 0.5, 0, 1);
  }

  function drawPlayer() {
    const dir = P.dir;
    const blink = P.invuln > 0 && !P.dead && P.dashT <= 0 && (Math.floor(G.time * 22) % 2 === 0);   // no flicker mid-dash: the rush pose stays crisp
    const alpha = P.dead ? clamp(1 - P.deadT * 0.8, 0, 1) : blink ? 0.45 : 1;
    const floor = G.room ? G.room.floorY : P.y;
    const air = clamp((floor - P.y) / 140, 0, 1);

    // exact ground-contact shadow (tightens while airborne, follows ledges while standing on one)
    if (P.state !== 'lying') {
      groundShadow(P.x, Math.round(P.y), 16 * (1 - air * 0.45), 4.0 * (1 - air * 0.3), 0.42 - air * 0.22);
    }
    const wid = P.weapons[P.cur];
    const atkK = P.attackAnimT > 0 ? clamp(1 - P.attackAnimT / (P.attackAnimMax || 0.16), 0, 1) : -1;
    const sheathed = wid === 'w3' && atkK < 0 && !P.charging && P.dashT <= 0;
    const fr = heroSpriteFrame();
    const isWake = (P.state === 'lying' || P.state === 'rising');

    if (isWake || (P.dead && P.deadT < 0.8)) {
      ctx.save(); ctx.globalAlpha = alpha;
      // the hero wakes with the actually equipped weapon in hand; only the iaido katana rests sheathed on the hip
      drawHeroSprite(P.x, P.y, dir, fr, { armor: P.armor, wid, sheathed: isWake && wid === 'w3' && (P.wakeT || 0) < 1.1 });
      ctx.restore();
      if (isWake) {
        const eye = wakeEyeAmount(P.wakeT || 0);
        const m = hsFrame('wake_' + fr.i);
        if (eye > 0.02 && m) {
          // v1.0 crisp pixel-dot eye flare (replaces the blurry radial blob): a white-hot core on the frame's eye
          // anchor, a stepped teal halo and thin horizontal / short vertical cross flares made of discrete dots
          // that twinkle and pulse as the eye ignites (blood armor burns crimson instead of teal)
          const ex = P.x + dir * (m.ex - m.ax) * DOT, ey = P.y - (m.ay - m.ey) * DOT;
          const C = P.armor === 'blood'
            ? { core: '#fff4ee', hot: '#ffd0bf', mid: '#ff8a70', dim: '#e8452c' }
            : { core: '#f2fffd', hot: '#c4fff6', mid: '#6ff0e0', dim: '#22b3a8' };
          const PX = 1.15;                                   // one flare dot (logical px) — chunky on the dot grid
          const snap = clamp((eye - 0.02) / 0.32, 0, 1);     // ignition ramp: lights up quickly as the head lifts
          const pulse = 0.8 + 0.2 * Math.sin(G.time * 17) + 0.07 * Math.sin(G.time * 29 + 1.3);
          const grow = snap * (0.82 + 0.18 * pulse);
          const gx0 = Math.round(ex / PX) * PX, gy0 = Math.round(ey / PX) * PX;
          const dot = (ix, iy, col, a) => {
            if (a <= 0.02) return;
            ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = col;
            ctx.fillRect(gx0 + ix * PX - PX / 2, gy0 + iy * PX - PX / 2, PX, PX);
          };
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          // 1) stepped halo — 4 neighbours bright, 4 diagonals dim
          const hA = 0.6 * grow * pulse;
          dot(-1, 0, C.mid, hA); dot(1, 0, C.mid, hA); dot(0, -1, C.mid, hA); dot(0, 1, C.mid, hA);
          dot(-1, -1, C.dim, hA * 0.55); dot(1, -1, C.dim, hA * 0.55); dot(-1, 1, C.dim, hA * 0.55); dot(1, 1, C.dim, hA * 0.55);
          // 2) thin horizontal flare — dashed pixel streak both ways, outer dots fade, gaps twinkle
          const hl = Math.round(1.5 + grow * 6);
          for (let i = 2; i <= hl; i++) {
            const fade = 1 - (i - 2) / Math.max(1, hl - 1);
            const tw = (Math.sin(G.time * 21 + i * 1.7) > -0.55) ? 1 : 0.3;
            const a = (0.35 + 0.65 * fade) * grow * pulse * tw;
            dot(-i, 0, i <= 3 ? C.hot : C.mid, a);
            dot(i, 0, i <= 3 ? C.hot : C.mid, a);
          }
          // 3) short vertical cross flare (a touch longer upward, like a glint catching the hood's shadow)
          const vl = Math.round(grow * 2.4);
          for (let i = 2; i <= vl; i++) {
            dot(0, -i, C.hot, (0.62 - i * 0.09) * grow * pulse);
            dot(0, i, C.mid, (0.5 - i * 0.09) * grow * pulse);
          }
          // 4) white-hot core: one dot while barely lighting, a 2-dot hot spot once lit
          const cw2 = grow > 0.5;
          ctx.globalAlpha = clamp(0.96 * grow, 0, 1); ctx.fillStyle = C.core;
          if (cw2) { ctx.fillRect(gx0 - PX, gy0 - PX, PX * 2, PX * 2); }
          else { ctx.fillRect(gx0 - PX / 2, gy0 - PX / 2, PX, PX); }
          ctx.restore();
        }
      }
      return;
    }
    if (P.awT > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(P.x, P.y - 24, 4, P.x, P.y - 24, 58);
      gg.addColorStop(0, 'rgba(90,240,225,.34)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(P.x, P.y - 24, 58, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    const jx = P.stopT > 0 ? rand(-1.1, 1.1) : 0, jy = P.stopT > 0 ? rand(-1.0, 1.0) : 0;   // per-entity hit stop micro-vibration

    // double-jump 360° front flip: spin the whole (intact) pose frame around its centre while djumpT runs
    let spin = 0;
    if (P.djumpT > 0 && !P.onGround) {
      const prog = 1 - clamp(P.djumpT / 0.34, 0, 1);
      spin = easeInOutCubic(prog) * Math.PI * 2 * dir * (P.flipBack ? -1 : 1);   // v1.4.7 — w4 비상 백플립은 역회전(뒤로 도는 공중제비)
    }
    ctx.save();
    ctx.translate(P.x + jx, P.y - 30 + jy);
    if (spin) ctx.rotate(spin);
    ctx.translate(-(P.x + jx), -(P.y - 30 + jy));
    const sw = (atkK >= 0 && P.dashT <= 0) ? currentSwing() : null;
    drawHeroSprite(P.x + jx, P.y + jy, dir, fr, { armor: P.armor, wid, sheathed, alpha, sw, live: true });
    ctx.restore();

    // strike afterglow ghosts — crimson echo furthest behind, cyan echo hugging the body (dual-color afterimage)
    if (wid === 'w4' && P.bowGlowT > 0) {
      // v1.4.14 — 활(w4) 발사 잔광: 근접 평타와 같은 붉은/청록 이중 잔상. 풀차지·고공속일수록 길고 진하게 남는다
      const g = clamp((P.bowGlowT / (P.bowGlowMax || 0.2)) * (P.bowGlowPow || 1), 0, 0.85);
      const gfr = P.bowGlowPose || fr;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.34 * g;
      drawHeroSprite(P.x - dir * 9, P.y, dir, gfr, { armor: P.armor, wid: 'w4', sheathed, alpha: 0.34 * g, tint: [220, 62, 62] });
      ctx.globalAlpha = 0.40 * g;
      drawHeroSprite(P.x - dir * 4, P.y, dir, gfr, { armor: P.armor, wid: 'w4', sheathed, alpha: 0.40 * g, tint: [110, 235, 225] });
      ctx.restore();
    } else if (atkK >= 0.28 && atkK < 0.8) {
      const g = 1 - (atkK - 0.28) / 0.52;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.34 * g;
      drawHeroSprite(P.x - dir * 9, P.y, dir, fr, { armor: P.armor, wid, sheathed, alpha: 0.34 * g, tint: [220, 62, 62], sw });
      ctx.globalAlpha = 0.4 * g;
      drawHeroSprite(P.x - dir * 4, P.y, dir, fr, { armor: P.armor, wid, sheathed, alpha: 0.40 * g, tint: [110, 235, 225], sw });
      ctx.restore();
    }
    // v1.4.0 월식의 잔영 — 교대 후 2.5초간 등 뒤를 따르며 동시 타격하는 그림자 분신 실루엣
    if (P.shadowCloneT > 0 && !P.dead) {
      const a = clamp(P.shadowCloneT / 0.4, 0, 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.42 * a + Math.sin(G.time * 18) * 0.06;
      drawHeroSprite(P.x - dir * 16, P.y, dir, fr, { armor: P.armor, wid, sheathed, alpha: 0.5 * a, tint: [70, 220, 226], sw });
      ctx.restore();
    }
    if (P.hurtT > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      drawHeroSprite(P.x, P.y, dir, fr, { armor: P.armor, wid, sheathed, alpha: 0.62 });
      ctx.restore();
    }
    if (P.dashFirstHit) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      drawHeroSprite(P.x, P.y, dir, fr, { armor: P.armor, wid, sheathed, alpha: 0.22 + Math.sin(G.time * 20) * 0.08 });
      ctx.restore();
    }
  }

  function drawProjs() {
    for (const p of G.projs) {
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      const col = p.color || '#ff6a5a';
      if (p.kind === 'arrow') {
        ctx.rotate(p.rot || 0);
        if (p.team === 'player' && p.giantSheet && FXS[p.giantSheet]) {
          // v1.4.7 w4 Q — 관통 대화살: 월식 청록·은빛 화살 도트 시트(아래로 꽂히는 대형 화살) + 잔광
          const GS = FXS[p.giantSheet], gimg = GS && (GS.canvas || IMG[GS.src]);
          if (gimg) {
            const dw = p.giantW || 132, dh = dw * GS.ch / GS.cw, fi = Math.floor((p.t || 0) * 16) % GS.frames;
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.42;
            ctx.drawImage(gimg, fi * GS.cw, 0, GS.cw, GS.ch, -dw * 0.46, -dh / 2, dw, dh);
            ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(gimg, fi * GS.cw, 0, GS.cw, GS.ch, -dw * 0.46, -dh / 2, dw, dh);
          }
          ctx.restore(); continue;
        }
        if (p.team === 'player') {
          // stronger arrow tail: layered speed lines + bright head; full-charge arrows burn teal with twin chevrons
          const strong = p.crit || p.bright;
          const len = strong ? 36 : 22;
          ctx.globalCompositeOperation = 'lighter';
          const ag = ctx.createLinearGradient(-len, 0, 8, 0);
          ag.addColorStop(0, 'rgba(0,0,0,0)'); ag.addColorStop(0.55, col); ag.addColorStop(1, '#ffffff');
          ctx.strokeStyle = ag; ctx.lineWidth = strong ? 4.2 : 2.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(7, 0); ctx.stroke();
          for (let k = 1; k <= (strong ? 2 : 1); k++) {
            ctx.globalAlpha = (strong ? 0.75 : 0.45) / k;
            ctx.strokeStyle = col; ctx.lineWidth = strong ? 1.6 : 1.2;
            ctx.beginPath(); ctx.moveTo(-len - k * 5, -k * 2.4); ctx.lineTo(-len * 0.35 - k * 5, 0); ctx.lineTo(-len - k * 5, k * 2.4); ctx.stroke();
          }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = '#e8f6f6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(9, 0); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(6, -3.2); ctx.lineTo(6, 3.2); ctx.closePath(); ctx.fill();
        } else {
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(9, 0); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(6, -3); ctx.lineTo(6, 3); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 0.35; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-4, 0); ctx.stroke();
        }
      } else if (p.kind === 'curse' || p.kind === 'orb' || p.kind === 'fire' || p.kind === 'bolt' || p.kind === 'sword') {
        // v0.9: enemy projectiles are dot-art sheets — burning crimson moon orb (flicker loop) / cursed bone spear
        // v1.2.0: player orbs (w12 저주 마법탄 / 심연의 원령) carry their own tinted dot sheet in p.fxSheet
        const sheet = p.team === 'player' ? (p.fxSheet || null) : enemyProjSheet(p);
        const S = sheet ? FXS[sheet] : null, simg = S && (S.canvas || IMG[S.src]);
        if (simg) {
          const isBolt = p.kind === 'bolt' || p.kind === 'sword';
          const fi = Math.floor((p.t || 0) * (isBolt ? 11 : 13)) % S.frames;
          const dw = isBolt ? (p.kind === 'sword' ? 40 : 34) * (p.scale || 1) : Math.max(19, (p.r || 6) * 4.3);
          const dh = dw * (S.ch / S.cw);
          if (isBolt) ctx.rotate(Math.atan2(p.vy, p.vx));
          else ctx.rotate(p.rot || 0);
          ctx.drawImage(simg, fi * S.cw, 0, S.cw, S.ch, -dw / 2, -dh / 2, dw, dh);
          if (!isBolt) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22; ctx.drawImage(simg, fi * S.cw, 0, S.cw, S.ch, -dw * 0.7, -dh * 0.7, dw * 1.4, dh * 1.4); }
        } else {
          const r = p.r;
          ctx.globalCompositeOperation = 'lighter';
          const gg = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.6);
          gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.3, col); gg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, r * 2.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
        }
      } else if (p.kind === 'dagger' || p.kind === 'bullet' || p.kind === 'spear_throw' || p.kind === 'chain') {
        // v1.2.0 weapon projectiles (dot sheets): venom dagger · silver bullet · chain spear · prison chain hook
        const sn = p.fxSheet || (p.kind === 'dagger' ? 'fx_dagger_spin' : p.kind === 'bullet' ? 'fx_bullet' : p.kind === 'spear_throw' ? 'fx_spear_throw' : 'fx_chain_hook');
        const S = FXS[sn], simg = S && (S.canvas || IMG[S.src]);
        const ang = Math.atan2(p.vy, p.vx);
        if (p.kind === 'chain') {
          // chunky pixel chain links from the hero's hand to the flying hook (dot dashes, no vector stroke)
          const tx = P.x + P.dir * 14 - p.x, ty = P.y - 20 - p.y;
          const len = Math.hypot(tx, ty), n = Math.max(1, Math.floor(len / 4.5));
          const nx = -ty / (len || 1), ny = tx / (len || 1);
          ctx.fillStyle = '#9aa6b0';
          for (let i = 0; i <= n; i++) {
            const u = i / n, wob = (i % 2 ? 1 : -1) * 1.8;
            const xx = tx * u + nx * wob, yy = ty * u + ny * wob;
            ctx.globalAlpha = i % 2 ? 0.95 : 0.7;
            ctx.fillRect(Math.round(xx / 2) * 2 - 1, Math.round(yy / 2) * 2 - 1, 3.4, 3.4);
            if (i % 2 === 0) { ctx.fillStyle = '#d6e2ea'; ctx.fillRect(Math.round(xx / 2) * 2, Math.round(yy / 2) * 2, 1.6, 1.6); ctx.fillStyle = '#9aa6b0'; }
          }
          ctx.globalAlpha = 1;
        }
        if (simg) {
          const fi = p.kind === 'dagger' ? Math.floor((p.t || 0) * 20) % S.frames : Math.floor((p.t || 0) * 14) % S.frames;
          const dw = p.kind === 'dagger' ? 36 : p.kind === 'bullet' ? 36 : p.kind === 'spear_throw' ? 86 : 50;
          const dh = dw * S.ch / S.cw;
          ctx.rotate(ang); if (Math.cos(ang) < 0) ctx.scale(1, -1);
          ctx.drawImage(simg, fi * S.cw, 0, S.cw, S.ch, -dw / 2, -dh / 2, dw, dh);
          if (p.kind === 'bullet' || p.kind === 'dagger') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28; ctx.drawImage(simg, fi * S.cw, 0, S.cw, S.ch, -dw * 0.62, -dh * 0.62, dw * 1.24, dh * 1.24); }
        }
      } else if (p.kind === 'wave') {
        ctx.rotate(p.rot != null ? p.rot : Math.atan2(p.vy, p.vx));
        // v0.9: both teams use dot lance-wave sheets (player violet / enemy crimson or teal per colour)
        const wsn = p.team === 'player' ? (p.fxSheet || 'fx_q_wave_violet') : (p.color === '#4de3d2' ? 'fx_q_wave' : 'fx_q_wave_crimson');
        const WS = FXS[wsn] || FXS.fx_q_wave_violet;
        const wimg = WS && (WS.canvas || IMG[WS.src]);
        if (wimg) {
          const fi = Math.floor((p.t || 0) * 18) % WS.frames;
          const dw = 82 + (p.r || 10) * 1.8, dh = dw * (WS.ch / WS.cw);
          const lifeK = clamp(1 - (p.t || 0) / (p.life || 0.8), 0, 1);
          ctx.globalAlpha = Math.min(1, lifeK * 2.6);
          ctx.drawImage(wimg, fi * WS.cw, 0, WS.cw, WS.ch, -dw * 0.74, -dh / 2, dw, dh);
          if (p.team !== 'player') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2; ctx.drawImage(wimg, fi * WS.cw, 0, WS.cw, WS.ch, -dw * 0.74, -dh * 0.8, dw * 1.1, dh * 1.6); }
        } else {
          ctx.fillStyle = col; ctx.globalAlpha = 0.9;
          ctx.beginPath(); ctx.arc(-6, 0, p.r, -1.0, 1.0); ctx.arc(-12, 0, p.r, 1.0, -1.0, true); ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // draw one frame of a dot sheet centred at (x, y) at the given size (pixel art — never rotated, never smoothed)
  function drawSheetCell(sheet, x, y, w, h, fi, alpha, add) {
    const S = FXS[sheet]; if (!S) return;
    const img = S.canvas || IMG[S.src]; if (!img) return;
    fi = ((fi % S.frames) + S.frames) % S.frames;
    if (!h) h = w * (S.ch / S.cw);
    ctx.save();
    if (add) ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= alpha == null ? 1 : alpha;
    ctx.drawImage(img, fi * S.cw, 0, S.cw, S.ch, x - w / 2, y - h / 2, w, h);
    ctx.restore();
  }
  // pixel-dot column telegraph (rect / beam hazards): dotted rails, rising charge fill on the dot grid, bright scanning edge
  function drawColumnTelegraph(h, color, progress) {
    const D = 1.5, c = color || '#ff5a4a';
    const x0 = Math.round(h.x / D) * D, x1 = Math.round((h.x + h.w) / D) * D;
    const y0 = Math.round(h.y / D) * D, y1 = Math.round((h.y + h.h) / D) * D;
    const top = y1 - (y1 - y0) * clamp(progress, 0, 1);
    ctx.save();
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.18 + 0.16 * progress;
    for (let yy = Math.round(top / D) * D; yy < y1; yy += D) for (let xx = x0 + D; xx < x1 - D; xx += D) {
      if (((Math.round(xx / D) + Math.round(yy / D)) & 1) === 0) ctx.fillRect(xx, yy, D, D);
    }
    ctx.globalAlpha = 0.85;
    for (let yy = y0; yy < y1; yy += D * 2) { ctx.fillRect(x0, yy, D, D); ctx.fillRect(x1 - D, yy, D, D); }
    ctx.fillStyle = '#ffd0c0'; ctx.globalAlpha = 0.7 + 0.3 * Math.sin(G.time * 26);
    for (let xx = x0; xx < x1; xx += D) ctx.fillRect(xx, Math.round(top / D) * D, D, D);
    ctx.restore();
  }

  // v0.9 hazards: warn = gothic blood-moon rune circle (dot sheet) / pixel-dot column telegraph; the triggered sheet carries the blast
  function drawHazards() {
    for (const h of G.hazards) {
      if (h.lineOnly || h.noDamage) {
        if (h.state === 'warn') {
          const pr = clamp(h.t / Math.max(0.01, h.delay), 0, 1);
          if (h.shape === 'line') {
            const D = 3, yy = Math.round((h.y + h.h) / D) * D;
            ctx.save(); ctx.globalAlpha = 0.4 + 0.45 * Math.abs(Math.sin(G.time * 16)); ctx.fillStyle = h.color || '#ff5a4a';
            for (let xx = Math.round(h.x / D) * D; xx < h.x + 300; xx += D * 2) ctx.fillRect(xx, yy, D, 1.5);
            ctx.restore();
          } else drawColumnTelegraph(h, h.color, pr);
        }
        continue;
      }
      const progress = clamp(h.t / h.delay, 0, 1);
      if (h.state === 'warn') {
        if (h.shape === 'circle') {
          const gold = h.color === '#e9c46a', teal = h.color === '#4de3d2';
          const sheet = teal ? 'fx_boss_warn_teal' : gold ? 'fx_boss_warn_gold' : 'fx_boss_warn';
          const fi = progress < 0.3 ? 0 : progress < 0.6 ? 1 : (Math.floor(G.time * 12) % 2 ? 2 : 3);
          const w = h.r * 2 * (0.92 + 0.08 * progress) + 4;
          ctx.save();
          const gg = ctx.createRadialGradient(h.cx, h.cy, h.r * 0.1, h.cx, h.cy, h.r);
          gg.addColorStop(0, 'rgba(255,70,60,' + (0.10 + 0.16 * progress).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,40,40,0)');
          ctx.fillStyle = gg; ctx.fillRect(h.cx - h.r, h.cy - h.r, h.r * 2, h.r * 2);
          ctx.restore();
          drawSheetCell(sheet, h.cx, h.cy, w, w, fi, 0.74 + 0.14 * Math.sin(G.time * 16), false);
        } else {
          drawColumnTelegraph(h, h.color, progress);
        }
      }
      // active state: the fxOnTrigger dot sheet (fx_boss_aoe / fx_enemy_slam / fx_enemy_slash …) is the visible blast now
    }
  }

  function drawSheetFx(f) {
    const tt = (f.t || 0) - (f.delay || 0);
    if (tt < 0) return;
    const S = FXS[f.sheet], img = S && (S.canvas || IMG[S.src]);
    if (!img) return;
    const prog = clamp(tt / f.life, 0, 1);
    // slightly front-loaded frame timing (pow 0.8): telegraph glint passes quickly, full-power / shatter frames hold
    const fi = Math.min(S.frames - 1, Math.floor(Math.pow(prog, 0.8) * S.frames));
    const dw = f.w, dh = f.h || dw * (S.ch / S.cw);
    ctx.save();
    ctx.translate(f.x, f.y + (f.oy || 0));
    if (f.rot) ctx.rotate(f.rot);
    ctx.scale(f.dir < 0 ? -1 : 1, f.flipY ? -1 : 1);
    if (f.add) ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (f.alpha == null ? 1 : f.alpha) * (prog > 0.72 ? Math.max(0, (1 - prog) / 0.28) : 1);
    ctx.drawImage(img, fi * S.cw, 0, S.cw, S.ch, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }
  // sheet fx flagged `under` (dash ground wind/dust) are drawn just beneath the hero so the rush pose stays readable
  function drawUnderFx() {
    for (const f of G.fx) if (f.type === 'sheet' && f.under) drawSheetFx(f);
  }

  // ============================================================
  //  v1.4.20 — w8 청록 화염 채찍 '펼쳐짐' 렌더 (2px 픽셀 격자 · 절차적)
  //   extend(0~36%) → hold/snap(36~54%, 끝단 스파크 폭발) → retract(54~100%, 회수)
  //   T1 청록 불꽃(ST_SOUL_PAL) · T2 은빛(ST_SILVER_PAL) · T3 월식 청록 + 은빛 2중 잔광(에코 패스)
  // ============================================================
  function drawWhipFx(f) {
    const tt = (f.t || 0) - (f.delay || 0);
    if (tt < 0) return;
    const tier = f.tier || 1;
    const pal = tier === 2 ? ST_SILVER_PAL : (tier >= 3 ? ST_ECLIPSE_PAL : ST_SOUL_PAL);
    if (tier >= 2) {
      // T2 은빛 · T3 월식 청록 + 은빛 2중 잔광 — 반 박자 늦게 크게 퍼지는 에코를 먼저(뒤에) 깔고 청록 본체를 위에 그린다
      const echoPal = tier >= 3 ? ST_SILVER_PAL : { deep: '#6d86a4', low: '#aec8e6', mid: '#d6e9ff', hi: '#f4faff', tip: '#ffffff', core: '#ffffff' };
      drawWhipPass(f, tt - 0.045, echoPal, tier >= 3 ? 1.085 : 1.05, tier >= 3 ? 0.55 : 0.46, true);
    }
    drawWhipPass(f, tt, pal, 1, 1, false);
  }
  function drawWhipPass(f, tt, pal, scaleMul, alphaK, isEcho) {
    const life = f.life || WHIP_LIFE;
    if (tt < 0 || tt >= life) return;
    DRAW_STAT.whipPass++;
    const extT = life * 0.36, retT = life * 0.54;
    let fLen;
    if (tt < extT) fLen = easeOutCubic(tt / extT);
    else if (tt < retT) fLen = 1;
    else fLen = 1 - easeInOutCubic(clamp((tt - retT) / (life - retT), 0, 1)) * 0.96;
    fLen = clamp(fLen, 0.04, 1);
    const retK = tt > retT ? clamp((tt - retT) / (life - retT), 0, 1) : 0;
    const fade = (1 - retK * retK * 0.72) * alphaK;
    const g = whipGeom(f.variant, f.dir, f.ox, f.oy, f.k * scaleMul);
    const V = g.V, SEG = V.segs || 14;
    const pts = whipCurve(g, fLen, tt, SEG * 2);          // 마디(link)마다 2 샘플 — 마디 수 12~16
    const snap2 = v => Math.round(v / 2) * 2;             // 2px 픽셀 격자
    const px = (x, y, w, h, col, a) => { ctx.globalAlpha = clamp(a == null ? 1 : a, 0, 1) * fade; ctx.fillStyle = col; ctx.fillRect(snap2(x - w / 2), snap2(y - h / 2), w, h); };
    const tipIdx = pts.length - 1;
    // ① 바탕 불꽃 줄기 — 외곽 6px(low) + 속 4px(mid) 연속 밴드
    for (let j = 0; j <= tipIdx; j++) {
      const p = pts[j];
      px(p.x, p.y, 6, 6, pal.low, isEcho ? 0.32 : 0.55);
      px(p.x, p.y, 4, 4, pal.mid, isEcho ? 0.34 : 0.72);
    }
    // ② 사슬 고리(링크) — 마디마다 타원 고리: 밝은 2px 테두리 도트 8개 + 가운데 어두운 구멍 2px
    const NL = tipIdx >> 1;
    for (let i = 0; i < NL; i++) {
      const a1 = pts[i * 2], a2 = pts[Math.min(tipIdx, i * 2 + 2)];
      const cx0 = (a1.x + a2.x) / 2, cy0 = (a1.y + a2.y) / 2;
      let tx = a2.x - a1.x, ty = a2.y - a1.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const nx = -ty, ny = tx;
      const rx = clamp(tl * 0.56, 2.2, 3.4), ry = 2.1 + (g.scale - 1) * 1.2;
      px(cx0, cy0, 2, 2, pal.deep, isEcho ? 0.55 : 0.95);                 // 고리 구멍
      for (let q = 0; q < 8; q++) {
        const th = q * Math.PI / 4;
        const lx = Math.cos(th) * rx, ly = Math.sin(th) * ry;
        const bx = cx0 + tx * lx + nx * ly, by = cy0 + ty * lx + ny * ly;
        px(bx, by, 2, 2, (q >= 2 && q <= 4) ? pal.tip : pal.hi, 0.95);     // 윗호는 흰빛 하이라이트
      }
    }
    // ② 마디 사이에서 타오르는 작은 불꽃 혀(위로)
    for (let j = 2; j < tipIdx; j += 4) {
      const p = pts[j];
      const h1 = hash01(j * 7 + 3 + (f._id || 0) * 5);
      const fl = 0.55 + 0.45 * Math.sin(tt * 19 + j * 1.7 + h1 * 3);
      const hgt = (5 + 4.5 * fl + (g.scale - 1) * 5) * (0.85 + 0.4 * h1);
      if (hgt > 2.5) { ctx.globalAlpha = fade * (0.55 + 0.35 * fl); drawFlameTongue(p.x + (h1 - 0.5) * 3, p.y + 1, (j % 8 === 2) ? 2 : 3, hgt, tt * 8 + j * 0.9, pal); }
    }
    // ③ 흩날리는 불티 — 곡선을 따라 흐르며 위로 떠오른다
    for (let i = 0; i < 7; i++) {
      const h1 = hash01(i * 13 + 3 + (f._id || 0) * 7), h2 = hash01(i * 29 + 7);
      const idx = Math.min(tipIdx, Math.max(0, Math.round(h1 * tipIdx)));
      const p = pts[idx];
      const ph = (tt * (0.9 + 0.5 * h2) + h1) % 1;
      const ex = p.x + Math.sin(tt * 6 + i * 2.1) * 5 + (h2 - 0.5) * 8;
      const ey = p.y - 3 - ph * (12 + 10 * h2);
      px(ex, ey, 2, 2, i % 2 ? pal.hi : pal.mid, (1 - ph) * 0.85);
    }
    // ④ 끝단 스냅 폭발 — 목표 끝점에서 사방으로 터지는 청록 스파크(별 + 방사 광선 + 불티)
    const burstStart = extT * 0.95;
    if (tt >= burstStart) {
      const bp = clamp((tt - burstStart) / (life - burstStart), 0, 1);
      const tp = whipCurve(g, 1, tt, 2)[2];
      const sc = 0.78 + 0.22 * g.scale;
      const bR = (12 + 9 * V.burst) * sc;
      const grow = easeOutCubic(clamp(bp / 0.32, 0, 1));
      const bA = clamp((1 - bp) * 1.9, 0, 1);
      const tx = tp.x, ty = tp.y;
      px(tx, ty, 6, 6, pal.tip, bA);
      px(tx, ty, 2, 2, '#ffffff', bA);
      px(tx, ty, 2 + Math.round(8 * grow), 2, pal.hi, bA * 0.9);
      px(tx, ty, 2, 2 + Math.round(8 * grow), pal.hi, bA * 0.9);
      const rays = 8 + (V.burst >= 1.3 ? 4 : 0);
      for (let r = 0; r < rays; r++) {
        const h1 = hash01(r * 17 + 5 + g.variant * 11), h2 = hash01(r * 31 + 2);
        const a = (r / rays) * Math.PI * 2 + (h1 - 0.5) * 0.35;
        const rl = bR * (0.55 + 0.55 * h2) * (0.35 + 0.65 * grow);
        const steps = Math.max(2, Math.round(rl / 2));
        for (let q = 0; q < steps; q++) {
          if (q % 2 === 1 && q > steps * 0.5) continue;   // 먼 쪽은 점선으로 흩어짐
          const d = 4 + q * 2;
          px(tx + Math.cos(a) * d, ty + Math.sin(a) * d, q < 2 ? 4 : 2, q < 2 ? 4 : 2, q < 2 ? pal.tip : pal.hi, bA * (1 - q / steps) * 0.95);
        }
      }
      for (let i = 0; i < 10; i++) {
        const h1 = hash01(i * 13 + 7 + g.variant * 7), h2 = hash01(i * 23 + 1);
        const a = (i / 10) * Math.PI * 2 + h1 * 0.8;
        const d = 4 + grow * bR * (0.7 + 0.65 * h2);
        px(tx + Math.cos(a) * d, ty + Math.sin(a) * d + bp * bp * 6, i % 3 === 0 ? 4 : 2, i % 3 === 0 ? 4 : 2, i % 2 ? pal.mid : pal.tip, bA);
      }
    }
  }

  function drawFx() {
    for (const f of G.fx) {
      const tt = (f.t || 0) - (f.delay || 0);
      if (tt < 0) {
        if (f.type === 'slash' && f.delay) {
          // telegraph glint
          ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = f.color; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, f.a0, f.a1, f.dir < 0); ctx.stroke(); ctx.restore();
        }
        continue;
      }
      const k = clamp(1 - tt / f.life, 0, 1);
      ctx.save();
      if (f.type === 'slash') {
        const w = (f.w || 6) * (0.6 + k * 0.8);
        const sweep = f.dir < 0;
        const a0 = f.a0, a1 = f.a1;
        const ease = 1 - Math.pow(1 - Math.min(1, tt / (f.life * 0.55)), 2);
        const curA1 = a0 + (a1 - a0) * ease;
        ctx.translate(f.x, f.y);
        if (f.stretch) ctx.scale(f.stretch, 1);
        const lo = Math.min(a0, curA1), hi = Math.max(a0, curA1);
        ctx.lineCap = 'round';
        // wide soft glow
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = f.color; ctx.globalAlpha = 0.28 * k; ctx.lineWidth = w * 2.6;
        ctx.beginPath(); ctx.arc(0, 0, f.r, lo, hi); ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
        // main colored blade
        ctx.globalAlpha = 0.95 * k; ctx.strokeStyle = f.color; ctx.lineWidth = w;
        ctx.beginPath(); ctx.arc(0, 0, f.r, lo, hi); ctx.stroke();
        // white core
        ctx.globalAlpha = k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.6, w * 0.42);
        ctx.beginPath(); ctx.arc(0, 0, f.r, lo, hi); ctx.stroke();
        // leading spark at blade tip
        if (k > 0.35) {
          const tx = Math.cos(curA1) * f.r, ty = Math.sin(curA1) * f.r;
          ctx.fillStyle = '#ffffff'; ctx.globalAlpha = k;
          ctx.beginPath(); ctx.arc(tx, ty, w * 0.5, 0, Math.PI * 2); ctx.fill();
        }
        // afterglow arc (full)
        if (f.alpha) { ctx.globalAlpha = f.alpha * k; ctx.strokeStyle = f.color; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, f.r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); }
      } else if (f.type === 'thrust') {
        ctx.globalAlpha = k; ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(f.x1, f.y1, f.x2, f.y2);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, f.color); g.addColorStop(1, '#ffffff');
        ctx.strokeStyle = g; ctx.lineWidth = 2 + k * 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke();
      } else if (f.type === 'ring') {
        const r = lerp(f.r0, f.r1, 1 - k);
        ctx.globalAlpha = k; ctx.strokeStyle = f.color; ctx.lineWidth = (f.width || 4) * k + 0.5;
        if (f.fill) { ctx.fillStyle = f.color; ctx.globalAlpha = 0.25 * k; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = k; }
        ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.stroke();
      } else if (f.type === 'hitflash') {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.8;
        const gg = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r);
        gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.4, f.color); gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      } else if (f.type === 'bolt') {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
        ctx.beginPath(); let yy = f.y0, xx = f.x;
        ctx.moveTo(xx, yy);
        while (yy < f.y1) { yy += 16; xx = f.x + rand(-9, 9); ctx.lineTo(xx, Math.min(yy, f.y1)); }
        ctx.stroke();
        ctx.strokeStyle = f.color; ctx.lineWidth = 6; ctx.globalAlpha = 0.4 * k; ctx.stroke();
      } else if (f.type === 'beam') {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.9;
        const g = ctx.createLinearGradient(f.x - 8, 0, f.x + 8, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, f.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(f.x - 8, f.y0, 16, f.y1 - f.y0);
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = k * 0.8; ctx.fillRect(f.x - 2, f.y0, 4, f.y1 - f.y0);
      } else if (f.type === 'spike') {
        ctx.globalAlpha = k; ctx.fillStyle = f.color;
        const hgt = 54 * Math.min(1, (1 - k) * 3 + 0.2);
        ctx.beginPath(); ctx.moveTo(f.x - 14, f.y); ctx.lineTo(f.x, f.y - hgt); ctx.lineTo(f.x + 14, f.y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd0c0'; ctx.beginPath(); ctx.moveTo(f.x - 4, f.y); ctx.lineTo(f.x, f.y - hgt); ctx.lineTo(f.x + 4, f.y); ctx.closePath(); ctx.fill();
      } else if (f.type === 'swordFly') {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k;
        ctx.strokeStyle = f.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x - 14, f.y + 8); ctx.lineTo(f.x + 14, f.y - 8); ctx.stroke();
      } else if (f.type === 'thread') {
        // crimson puppet thread: chunky dot-dash pixels (no vector stroke)
        ctx.globalAlpha = k * 0.85; ctx.fillStyle = '#ff4040';
        const D = 1.5, dx = f.x2 - f.x1, dy = f.y2 - f.y1, len = Math.hypot(dx, dy), n = Math.max(1, Math.floor(len / (D * 2)));
        for (let i = 0; i <= n; i++) {
          if ((i + Math.floor(G.time * 18)) % 2) continue;
          const u = i / n;
          ctx.fillRect(Math.round((f.x1 + dx * u) / D) * D, Math.round((f.y1 + dy * u + Math.sin(u * 9 + G.time * 10) * 1.5) / D) * D, D, D);
        }
      } else if (f.type === 'rainGlow') {
        ctx.globalAlpha = 0.10 * k + 0.04; ctx.fillStyle = f.color || '#8ff5ea';
        ctx.fillRect(f.x - f.w / 2, 60, f.w, G.room.floorY - 60);
      } else if (f.type === 'bleedPop') {
        // v1.4.19 — 픽셀 핏방울 팟 (매끈한 발광 원 대체): 붉은 도트가 사방으로 튀며 살짝 떨어진다
        const pr = 1 - k;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + 0.6;
          const d = 2 + pr * (9 + (i % 2) * 5);
          const sx = f.x + Math.cos(a) * d, sy = f.y + Math.sin(a) * d * 0.72 + pr * pr * 6;
          ctx.globalAlpha = k;
          ctx.fillStyle = i % 3 === 0 ? '#ff6a72' : (i % 3 === 1 ? '#e0333c' : '#a81424');
          ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        }
        ctx.globalAlpha = k * 0.95; ctx.fillStyle = '#ff7a80'; ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y) - 1, 3, 3);
        ctx.fillStyle = '#ffd0d0'; ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
      } else if (f.type === 'burnBurst') {
        // v1.4.19 — 화상 틱 순간: 실루엣 주변에서 피어오르는 작은 도트 불꽃 버스트 + 불티
        const pr = 1 - k, sd = f.seed || 0, stk = f.stacks || 1;
        const n = 3 + Math.min(3, Math.round(stk * 0.5)), hh = f.hh || 44;
        for (let i = 0; i < n; i++) {
          const h1 = hash01(i * 11 + Math.floor(sd * 7) + 3), h2 = hash01(i * 17 + 5);
          const bx = f.x + (h1 - 0.5) * hh * 0.7, by = f.y + hh * 0.32 * (h2 - 0.3) - pr * 8;
          const hgt = (6 + 9 * h2) * (0.72 + 0.55 * pr) * (0.85 + 0.2 * stk / 5);
          ctx.globalAlpha = k * 0.95;
          drawFlameTongue(bx, by, 2 + Math.round(h1 * 1.4), hgt, G.time * 9 + i * 1.1 + sd, ST_FIRE_PAL);
        }
        for (let i = 0; i < 5; i++) {
          const h1 = hash01(i * 7 + Math.floor(sd * 3) + 1), h2 = hash01(i * 13 + 9);
          ctx.globalAlpha = k;
          ctx.fillStyle = i % 2 ? '#ffd23c' : '#ff8a2a';
          ctx.fillRect(Math.round(f.x + (h1 - 0.5) * hh * 0.9), Math.round(f.y - 4 - pr * (14 + h2 * 14)), 2, 2);
        }
      } else if (f.type === 'bloodBurst') {
        // v1.4.19 — 5중첩 출혈 폭발: 점선 픽셀 충격 링 + 사방으로 튀는 붉은 도트 혈흔 파편 + 바닥 핏자국
        const pr = 1 - k, pw = f.power || 1, sd = f.seed || 0;
        const floorY = f.y + (f.hh || 40) * 0.5;
        const rad = lerp(f.r0 || 8, f.r1 || 60, 1 - Math.pow(1 - pr, 2));
        for (let i = 0; i < 22; i++) {
          if ((i + Math.floor(pr * 10)) % 2) continue;
          const a = i / 22 * Math.PI * 2;
          const rr = rad * (0.9 + 0.12 * hash01(i + Math.floor(sd * 5)));
          ctx.globalAlpha = k * 0.9;
          ctx.fillStyle = i % 3 === 0 ? '#ff5a63' : (i % 3 === 1 ? '#e0333c' : '#a81424');
          const sz = i % 4 === 0 ? 3 : 2;
          ctx.fillRect(Math.round(f.x + Math.cos(a) * rr - sz / 2), Math.round(f.y + Math.sin(a) * rr * 0.72 - sz / 2), sz, sz);
        }
        for (let i = 0; i < 16; i++) {
          const h1 = hash01(i * 9 + 3 + Math.floor(sd * 11)), h2 = hash01(i * 21 + 7), h3 = hash01(i * 27 + 13);
          const a = (i / 16) * Math.PI * 2 + h1 * 0.5;
          const sp = (70 + 150 * h2) * pw;
          const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp * 0.75 - 60 * pw;
          const tt = pr * 0.52;
          let bx = f.x + vx * tt, by = f.y + vy * tt + 0.5 * 520 * tt * tt;
          const onFloor = by > floorY;
          if (onFloor) { by = floorY; bx = f.x + vx * 0.20 * (0.5 + pr); }
          const sz = onFloor ? 2 + Math.round(h3 * 2.2) : 2 + Math.round(h3 * 1.4);
          ctx.globalAlpha = k * (onFloor ? 0.8 : 0.96);
          ctx.fillStyle = i % 4 === 0 ? '#ff8a90' : (i % 4 === 1 ? '#e0333c' : (i % 4 === 2 ? '#a81424' : '#7c0e1c'));
          ctx.fillRect(Math.round(bx - sz / 2), Math.round(onFloor ? by - 1 : by - sz / 2), sz, onFloor ? 2 : sz);
          if (!onFloor && pr < 0.8) { ctx.globalAlpha = k * 0.45; ctx.fillRect(Math.round(bx - vx * 0.022), Math.round(by - vy * 0.022 - 1), 2, 2); }
        }
      } else if (f.type === 'soulVortex') {
        // v1.4.19 — w8 Q 「영혼 불꽃 소용돌이」: 청록 도트 스파이럴 회오리 + 솟는 불꽃 혀 + 빨려드는 기류 (T2 은빛 / T3 월식 청록)
        const tt0 = tt, life = f.life, r = f.r, sd = f.seed || 0;
        const fade = Math.min(1, tt0 / 0.14) * clamp((life - tt0) / 0.28, 0, 1);
        const grow = 0.72 + 0.28 * Math.min(1, tt0 / 0.22);
        const pal = f.tier === 2 ? ST_SILVER_PAL : (f.tier >= 3 ? ST_ECLIPSE_PAL : ST_SOUL_PAL);
        const spin = tt0 * 7.6;
        const cy0 = f.y - r * 0.42;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gg = ctx.createRadialGradient(f.x, cy0, 2, f.x, cy0, r * 1.25);
        const gc = f.tier === 2 ? '210,228,255' : '100,238,226';
        gg.addColorStop(0, 'rgba(' + gc + ',' + (0.20 * fade).toFixed(3) + ')');
        gg.addColorStop(0.6, 'rgba(' + gc + ',' + (0.07 * fade).toFixed(3) + ')');
        gg.addColorStop(1, 'rgba(' + gc + ',0)');
        ctx.fillStyle = gg; ctx.fillRect(f.x - r * 1.3, cy0 - r * 1.3, r * 2.6, r * 2.6);
        ctx.restore();
        // 3줄기 픽셀 스파이럴 팔 — 안쪽으로 감기며 회전, 공명하는 원뿔 괘적
        for (let arm = 0; arm < 3; arm++) {
          for (let j = 0; j < 16; j++) {
            const u = j / 15;
            const rr = r * (0.14 + 0.86 * u) * grow;
            const ang = arm * 2.094 + u * 3.6 - spin * (1.15 - 0.4 * u) + sd;
            const ox = f.x + Math.cos(ang) * rr, oy = cy0 + Math.sin(ang) * rr * 0.5 + (0.5 - u) * r * 0.42;
            const sz = 1.5 + (1 - u) * 2.6;
            ctx.globalAlpha = fade * (0.3 + 0.7 * (1 - u)) * (0.72 + 0.28 * Math.sin(tt0 * 15 + j * 1.3 + arm));
            ctx.fillStyle = j % 5 === 0 ? pal.tip : (j % 3 === 0 ? pal.hi : (j % 2 === 0 ? pal.mid : pal.low));
            ctx.fillRect(Math.round(ox - sz / 2), Math.round(oy - sz / 2), Math.round(sz), Math.round(sz));
          }
        }
        // 회오리 밑동에서 타오르는 청록 불꽃 혀 (회전하며 높이 출렁)
        const nT = 5 + (f.tier >= 2 ? 1 : 0) + (f.tier >= 3 ? 1 : 0);
        for (let i = 0; i < nT; i++) {
          const ang = i * (Math.PI * 2 / nT) + spin * 0.55;
          const bx = f.x + Math.cos(ang) * r * 0.68 * grow;
          const by = f.y + Math.sin(ang) * r * 0.16;
          const hgt = r * (0.52 + 0.22 * Math.sin(ang)) * (0.85 + 0.15 * Math.sin(tt0 * 8 + i));
          ctx.globalAlpha = fade * 0.95;
          drawFlameTongue(bx, by, 3 + (i % 2), hgt, tt0 * 8 + i * 0.7 + sd, pal);
        }
        // 빨려드는 기류 — 바깥에서 중심으로 모이며 소용돌이치는 2px 티끌
        for (let i = 0; i < 14; i++) {
          const h1 = hash01(i * 13 + Math.floor(sd) + 2), h2 = hash01(i * 29 + 7);
          const ph = (tt0 * (1.1 + 0.5 * h2) + h1) % 1;
          const rr = r * 1.9 * (1 - ph) * (0.75 + 0.35 * h2) + r * 0.12;
          const ang = i * 0.9 + ph * 5.2 + sd + spin * 0.25;
          const px0 = f.x + Math.cos(ang) * rr, py0 = cy0 + Math.sin(ang) * rr * 0.55 - (1 - ph) * 8;
          ctx.globalAlpha = fade * Math.sin(ph * Math.PI) * 0.8;
          ctx.fillStyle = i % 3 === 0 ? pal.tip : (i % 3 === 1 ? pal.mid : pal.hi);
          ctx.fillRect(Math.round(px0), Math.round(py0), 2, 2);
        }
      } else if (f.type === 'soulField') {
        // v1.4.19 — w8 Q 청록 도깨비불 장판(3초): 바닥 잔불 덩어리 + 떠오르는 도깨비불 불꽃
        const tt0 = tt, life = f.life, halfW = f.w / 2, sd = f.seed || 0;
        const fade = Math.min(1, tt0 / 0.18) * clamp((life - tt0) / 0.4, 0, 1);
        const pal = f.tier === 2 ? ST_SILVER_PAL : (f.tier >= 3 ? ST_ECLIPSE_PAL : ST_SOUL_PAL);
        // ① 바닥 잔불: 불규칙하게 듬성듬성 놓인 작은 불씨 불꽃 + 옅은 잔광
        ctx.globalAlpha = fade * 0.16; ctx.fillStyle = pal.low;
        ctx.fillRect(Math.round(f.x - halfW), Math.round(f.y - 1), Math.round(f.w), 2);
        const cl = Math.max(3, Math.round(f.w / 15));
        for (let i = 0; i < cl; i++) {
          const h1 = hash01(i * 7 + Math.floor(sd * 9) + 1), h2 = hash01(i * 13 + 5);
          const bx = f.x - halfW + (i + 0.5) * (f.w / cl) + (h1 - 0.5) * 6;
          const fl = 0.5 + 0.5 * Math.sin(G.time * (5 + 3 * h2) + i * 1.4 + sd);
          const hgt = 5 + 5 * fl + 3 * h2;
          ctx.globalAlpha = fade * (0.6 + 0.35 * fl);
          drawFlameTongue(bx, f.y + 1, 2 + Math.round(h1 * 1.6), hgt, tt0 * 6 + i * 1.1 + sd, pal);
          ctx.globalAlpha = fade * 0.8; ctx.fillStyle = pal.hi; ctx.fillRect(Math.round(bx), Math.round(f.y), 2, 1);
        }
        // ② 떠오르는 도깨비불(will-o'-wisp) 불꽃들 — 살랑거리며 위로 떠오른다
        const n = f.wisps || 3;
        for (let i = 0; i < n; i++) {
          const h1 = hash01(i * 13 + Math.floor(sd * 7) + 5), h2 = hash01(i * 29 + 11 + Math.floor(sd * 3));
          const bx = f.x + (h1 - 0.5) * f.w * 0.74;
          const cyc = (tt0 * (0.40 + 0.24 * h2) + i * 0.31) % 1;
          const rise = Math.sin(cyc * Math.PI);
          const wy = f.y - 6 - rise * 26 - Math.sin(tt0 * 4 + i) * 3;
          const wx = bx + Math.sin(tt0 * 3.4 + i * 2.1 + sd) * 6;
          const sc = 1 + 0.18 * Math.sin(G.time * 9 + i * 1.7);
          ctx.globalAlpha = fade * (0.72 + 0.28 * Math.sin(cyc * Math.PI));
          drawFlameTongue(wx, wy + 7, 6, 21 * sc, tt0 * 7 + i * 1.3 + sd, pal);
          // 도깨비불의 눈(작은 흰-청록 코어) + 위로 흩어지는 불티
          ctx.globalAlpha = fade * 0.95;
          ctx.fillStyle = pal.tip; ctx.fillRect(Math.round(wx - 1), Math.round(wy + 1), 3, 3);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(wx), Math.round(wy + 2), 1, 1);
          if (Math.sin(tt0 * 11 + i * 2.2) > 0.1) { ctx.fillStyle = pal.hi; ctx.fillRect(Math.round(wx - 1), Math.round(wy - 5), 2, 4); }
          for (let j = 0; j < 2; j++) {
            const ep = (tt0 * 0.9 + h1 + j * 0.5) % 1;
            ctx.globalAlpha = fade * (1 - ep) * 0.8;
            ctx.fillStyle = j ? pal.hi : pal.mid;
            ctx.fillRect(Math.round(wx + Math.sin(tt0 * 3 + j * 2 + i) * 5), Math.round(wy - 6 - ep * 14), 2, 2);
          }
        }
      } else if (f.type === 'lavaCrater') {
        // v1.4.19 — w9 Q 용암 분화구: 지면을 갈라내며 타는 픽셀 균열 + 잔열 불꽃 (단일 초대형)
        const tt0 = tt, life = f.life, r = f.r, sd = f.seed || 0;
        const fade = Math.min(1, tt0 / 0.08) * clamp((life - tt0) / 0.5, 0, 1);
        const kk = clamp(tt0 / (life * 0.55), 0, 1);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + hash01(i * 7 + Math.floor(sd) + 1) * 0.6;
          const len = r * (0.55 + 0.55 * hash01(i * 13 + 5)) * (0.35 + 0.65 * kk);
          const steps = Math.max(3, Math.round(len / 3));
          for (let j = 0; j < steps; j++) {
            const u = j / steps;
            const px0 = f.x + Math.cos(a) * u * len, py0 = f.y + Math.sin(a) * u * len * 0.22;
            ctx.globalAlpha = fade * (1 - u * 0.55);
            ctx.fillStyle = u < 0.35 ? LAVA_PAL.core : (u < 0.65 ? LAVA_PAL.hi : (u < 0.85 ? LAVA_PAL.mid : LAVA_PAL.low));
            ctx.fillRect(Math.round(px0), Math.round(py0), u < 0.5 ? 3 : 2, 2);
          }
        }
        const rr = r * (0.34 + 0.18 * kk);
        ctx.globalAlpha = fade * 0.92;
        ctx.fillStyle = LAVA_PAL.crust; ctx.fillRect(Math.round(f.x - rr), Math.round(f.y - 3), Math.round(rr * 2), 5);
        ctx.fillStyle = LAVA_PAL.deep; ctx.fillRect(Math.round(f.x - rr * 0.82), Math.round(f.y - 2), Math.round(rr * 1.64), 3);
        ctx.fillStyle = LAVA_PAL.low; ctx.fillRect(Math.round(f.x - rr * 0.6), Math.round(f.y - 1), Math.round(rr * 1.2), 2);
        for (let i = 0; i < 5; i++) {
          const h1 = hash01(i * 17 + Math.floor(sd * 5) + 3), h2 = hash01(i * 23 + 7);
          const bx = f.x + (h1 - 0.5) * rr * 1.5;
          const hgt = (10 + 16 * h2) * fade * (0.55 + 0.45 * Math.sin(tt0 * 9 + i * 1.7));
          ctx.globalAlpha = fade * 0.95;
          if (hgt > 2) drawFlameTongue(bx, f.y, 2 + (i % 2), hgt, tt0 * 8 + i * 1.3 + sd, ST_FIRE_PAL);
        }
        for (let i = 0; i < 8; i++) {
          const h1 = hash01(i * 3 + Math.floor(sd * 3) + 9), h2 = hash01(i * 5 + 2);
          const ph = (tt0 * (0.8 + 0.5 * h2) + h1) % 1;
          ctx.globalAlpha = fade * (1 - ph) * 0.9;
          ctx.fillStyle = i % 3 === 0 ? '#fff2a0' : (i % 3 === 1 ? '#ffc83c' : '#ff7a1e');
          ctx.fillRect(Math.round(f.x + (h1 - 0.5) * r * 1.5 + Math.sin(tt0 * 3 + i) * 5), Math.round(f.y - 4 - ph * (24 + 20 * h2)), 2, 2);
        }
      } else if (f.type === 'lavaBoulder') {
        // v1.4.19 — w9 Q 포물선을 그리며 날아가는 불타는 용암 바위 (높은 호 궤적 + 화염 꼬리)
        const tt0 = tt;
        const T = f.life, u = clamp(tt0 / T, 0, 1);
        const bx = lerp(f.x0, f.x1, u), by = lerp(f.y0, f.y1, u) - 4 * f.arcH * u * (1 - u);
        const sz = f.size;
        for (let i = 1; i <= 12; i++) {
          const uu = clamp(u - i * 0.021, 0, 1);
          const tx = lerp(f.x0, f.x1, uu), ty = lerp(f.y0, f.y1, uu) - 4 * f.arcH * uu * (1 - uu);
          ctx.globalAlpha = (1 - i / 13.5) * 0.92;
          ctx.fillStyle = i <= 3 ? '#ffc83c' : (i <= 6 ? '#ff6a1a' : (i <= 9 ? '#c8380e' : '#6e1c0a'));
          const s = Math.max(2, sz * 0.66 * (1 - i / 14));
          ctx.fillRect(Math.round(tx - s / 2 + Math.sin(i * 2.1 + tt0 * 30) * 2), Math.round(ty - s / 2), Math.round(s), Math.round(s));
          if (i % 2 === 0) { ctx.fillStyle = '#ffc83c'; ctx.fillRect(Math.round(tx + 3), Math.round(ty - s * 0.7), 2, 2); }
        }
        // ②-1 픽셀 암석 본체(검붉은 용암 바위 실루엣 + 균열 불빛) — 그 위에 작열 구체 도트 시트를 얹는다
        {
          const rk = sz * 0.55;
          const rows2 = [[1.0, -0.62], [0.86, -0.34], [0.72, 0.0], [0.52, 0.34]];
          for (const [wq, yo] of rows2) {
            ctx.globalAlpha = 0.98;
            ctx.fillStyle = yo < -0.5 ? '#4a2214' : (yo < 0 ? '#33170f' : '#24100a');
            ctx.fillRect(Math.round(bx - rk * wq), Math.round(by + rk * yo), Math.round(rk * 2 * wq), Math.max(2, Math.round(rk * 0.34)));
          }
          ctx.fillStyle = '#ff8a1e'; ctx.fillRect(Math.round(bx - rk * 0.35), Math.round(by - rk * 0.1), 2, Math.max(2, Math.round(rk * 0.7)));
          ctx.fillRect(Math.round(bx + rk * 0.1), Math.round(by - rk * 0.45), 2, 3);
          ctx.fillStyle = '#ffe27a'; ctx.fillRect(Math.round(bx - rk * 0.15), Math.round(by - rk * 0.05), 2, 2);
        }
        const S = FXS[f.sheet] || FXS['fx_enemy_orb_gold'];
        const img2 = S && (S.canvas || IMG[S.src]);
        // 열기 글로우 (작은 원형)
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gg2 = ctx.createRadialGradient(bx, by, 1, bx, by, sz * 1.5);
        gg2.addColorStop(0, 'rgba(255,170,70,.34)'); gg2.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = gg2; ctx.fillRect(bx - sz * 1.5, by - sz * 1.5, sz * 3, sz * 3);
        ctx.restore();
        ctx.save(); ctx.translate(Math.round(bx), Math.round(by));
        if (img2) {
          const fi = Math.floor(G.time * 12 + (f.seed || 0)) % S.frames;
          const dw2 = sz * 1.85, dh2 = dw2 * S.ch / S.cw;
          ctx.drawImage(img2, fi * S.cw, 0, S.cw, S.ch, -dw2 / 2, -dh2 / 2, dw2, dh2);
        } else { ctx.fillStyle = '#ff8a1e'; ctx.fillRect(-sz / 2, -sz / 2, sz, sz); }
        ctx.restore();
        for (let i = 0; i < 3; i++) {
          const h1 = hash01(i * 7 + Math.floor((f.seed || 0) * 5) + 1);
          ctx.globalAlpha = 0.6 + 0.35 * Math.sin(G.time * 19 + i * 2.1);
          ctx.fillStyle = i % 2 ? '#ffd23c' : '#ff6a1a';
          ctx.fillRect(Math.round(bx + (h1 - 0.5) * sz * 1.6), Math.round(by + (0.5 - h1) * sz + 2 + Math.sin(G.time * 20 + i) * 3), 2, 2);
        }
      } else if (f.type === 'lavaPool') {
        // v1.4.19 — w9 Q 용암 웅덩이: 지글거리는 픽셀 용융 웅덩이(유기적 실루엣) + 끓는 기포 + 잔불 불꽃 + 불티
        const tt0 = tt, life = f.life, halfW = f.w / 2, sd = f.seed || 0;
        const fade = Math.min(1, tt0 / 0.12) * clamp((life - tt0) / 0.45, 0, 1);
        const pal = f.tier === 2 ? LAVA_SILVER_PAL : (f.tier >= 3 ? LAVA_FLAME3_PAL : LAVA_PAL);
        const H = Math.max(8, Math.round(11 + 1.5 * (f.tier || 1)));     // 웅덩이 높이(px)
        // ① 검붉은 열곡 껍질(가장자리 요철이 있는 반타원 픽셀 실루엣)
        const blob = (hh, wk, colFn, aMul, dy) => {
          for (let row = 0; row < hh; row++) {
            const u = row / Math.max(1, hh - 1);
            const hw0 = halfW * wk * Math.sqrt(Math.max(0.06, 1 - u * u * 0.92));
            const jl = Math.round(hash01(row * 7 + Math.floor(sd * 11) + 1) * 6 * (0.4 + u));
            const jr = Math.round(hash01(row * 13 + Math.floor(sd * 7) + 5) * 6 * (0.4 + u));
            const x0 = f.x - hw0 + jl, x1 = f.x + hw0 - jr;
            if (x1 - x0 < 4) continue;
            ctx.globalAlpha = fade * aMul;
            ctx.fillStyle = colFn(u);
            ctx.fillRect(Math.round(x0), Math.round(f.y - row - 1 + (dy || 0)), Math.round(x1 - x0), 1);
          }
        };
        blob(H + 3, 1.04, (u) => (u > 0.8 ? pal.crust : pal.crust), 0.95);                    // 외곽 응고 껍질
        blob(H, 0.94, (u) => (u < 0.22 ? pal.deep : u < 0.55 ? pal.low : u < 0.82 ? pal.mid : pal.hi), 0.97);   // 용융 층
        blob(Math.round(H * 0.62), 0.62, (u) => (u < 0.5 ? pal.mid : pal.hi), 0.95);        // 뜨거운 중심(밝은 코어)
        blob(Math.round(H * 0.36), 0.34, (u) => (u < 0.5 ? pal.hi : pal.core), 0.95);
        // ② 표면의 식은 껍질 조각(어두운 바위 부스러기) + 균열 불빛
        for (let i = 0; i < 4; i++) {
          const h1 = hash01(i * 19 + Math.floor(sd * 5) + 3), h2 = hash01(i * 23 + 7);
          const bx = f.x + (h1 - 0.5) * f.w * 0.7, by = f.y - 1 - Math.round(h2 * (H * 0.5));
          ctx.globalAlpha = fade * 0.9; ctx.fillStyle = pal.crust;
          ctx.fillRect(Math.round(bx), Math.round(by), 3 + Math.round(h2 * 3), 2);
          ctx.globalAlpha = fade * 0.85; ctx.fillStyle = pal.hi;
          ctx.fillRect(Math.round(bx) - 1, Math.round(by) + 2, 2, 1);
        }
        // ③ 지글거리는 기포: 부풀었다 터지는 픽셀 링 (1~3개)
        const nb = Math.max(2, Math.round(f.w / 26));
        for (let i = 0; i < nb; i++) {
          const h1 = hash01(i * 11 + Math.floor(sd * 7) + 1), h2 = hash01(i * 17 + 5);
          const ph = (G.time * (1.5 + 0.9 * h2) + h1 * 3) % 1;
          const bx = f.x + (h1 - 0.5) * f.w * 0.72;
          const br = 2 + Math.round(ph * 4);            // 2 → 6px
          const by = f.y - 2 - Math.round(h2 * H * 0.28);
          ctx.globalAlpha = fade * (1 - ph * 0.75);
          ctx.fillStyle = pal.core;
          ctx.fillRect(Math.round(bx - br / 2), Math.round(by - br + 1), br, 1);
          ctx.fillStyle = ph < 0.6 ? pal.hi : pal.mid;
          ctx.fillRect(Math.round(bx - br / 2), Math.round(by - br + 2), 1, br - 2);
          ctx.fillRect(Math.round(bx + br / 2 - 1), Math.round(by - br + 2), 1, br - 2);
          if (ph > 0.78) { ctx.globalAlpha = fade * (1 - (ph - 0.78) / 0.22) * 0.9; ctx.fillStyle = pal.hi; ctx.fillRect(Math.round(bx - 2), Math.round(by - br - 2), 4, 2); ctx.fillRect(Math.round(bx - 3), Math.round(by - br - 4), 2, 2); ctx.fillRect(Math.round(bx + 1), Math.round(by - br - 3), 2, 2); }
        }
        // ④ 잔불 불꽃 혀 (2~3개) + 위로 피어오르는 불티
        const nT = 2 + (f.tier >= 3 ? 1 : 0);
        for (let i = 0; i < nT; i++) {
          const h1 = hash01(i * 31 + Math.floor(sd * 3) + 11), h2 = hash01(i * 37 + 2);
          const bx = f.x + (h1 - 0.5) * f.w * 0.66;
          const hgt = (7 + 8 * h2) * fade * (0.6 + 0.4 * Math.sin(tt0 * 8 + i * 1.7 + sd));
          if (hgt > 1.5) { ctx.globalAlpha = fade * 0.9; drawFlameTongue(bx, f.y - H * 0.35, 2 + (i % 2), hgt, tt0 * 7 + i * 1.3 + sd, ST_FIRE_PAL); }
        }
        for (let i = 0; i < Math.min(9, 4 + Math.round(f.w / 22)); i++) {
          const h1 = hash01(i * 7 + Math.floor(sd * 3) + 9), h2 = hash01(i * 13 + 2);
          const ph = (G.time * (0.55 + 0.5 * h2) + h1) % 1;
          ctx.globalAlpha = fade * Math.sin(ph * Math.PI) * 0.9;
          ctx.fillStyle = i % 3 === 0 ? pal.core : (i % 3 === 1 ? pal.hi : pal.mid);
          ctx.fillRect(Math.round(f.x + (h1 - 0.5) * f.w * 0.8 + Math.sin(G.time * 2.6 + i) * 4), Math.round(f.y - H * 0.4 - ph * 24), 2, 2);
        }
      } else if (f.type === 'spark') {
        f.x += f.vx * 0.016; f.y += f.vy * 0.016; ctx.globalAlpha = k; ctx.fillStyle = f.color; ctx.fillRect(f.x, f.y, 2, 2);
      } else if (f.type === 'stuckArrow') {
        // full-charge arrow buried in the target: quivers and fades out
        const tgt = f.e;
        if (tgt && !tgt.dead) {
          const fade = clamp(1 - (tt - f.life * 0.62) / (f.life * 0.38), 0, 1);
          const vib = Math.sin(tt * 88) * Math.max(0, 1 - tt / 0.5);
          const ax = tgt.x + (f.ox || 0) + vib * 0.9, ay = tgt.y - tgt.h * 0.58 + (f.oy || 0) - (tgt.hover || 0) + vib * 0.6;
          ctx.save(); ctx.translate(ax, ay); ctx.rotate((f.rot || 0) + vib * 0.18);
          ctx.globalAlpha = fade;
          ctx.strokeStyle = '#e8e2c0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -15); ctx.stroke();
          ctx.fillStyle = f.color || '#8ff5ea'; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-3.4, -3); ctx.lineTo(3.4, -3); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-1, -17, 2, 5);
          ctx.globalAlpha = fade * 0.85; ctx.fillStyle = f.color || '#8ff5ea'; ctx.fillRect(-4, -16, 2, 4); ctx.fillRect(2, -16, 2, 4);
          if (tt < 0.4) { ctx.globalAlpha = (1 - tt / 0.4); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(vib * 6) - 1, 5, 2, 2); ctx.fillRect(-Math.round(vib * 6) - 1, 7, 2, 2); }
          ctx.restore();
        }
      } else if (f.type === 'arrowStreak') {
        // v1.4.9 — 활 발사 순간: 날렵한 화살 빛살(가는 1px 선) + 활시위 튕김 잔광. fx_arrow 불꽃 덩어리 대체.
        const k = clamp(1 - tt / f.life, 0, 1), pr = 1 - k;
        const silver = f.tier === 2;
        const col = f.tier >= 3 ? '#8ff5ea' : silver ? '#eaf6ff' : (f.full ? '#bffcf6' : '#bfe8ea');
        // ① 활시위 튕김 잔광: 시위 자리에 가는 점선이 좌우로 떨리며 사라진다 (줄 중앙이 가장 크게 흔들림)
        if (f.stringX != null) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = silver ? '#eaf6ff' : '#8ff5ea';
          const wob = Math.sin(tt * 100) * 2.2 * k;
          const y0s = Math.round(f.stringTop), y1s = Math.round(f.stringBot);
          for (let yy = y0s; yy <= y1s; yy += 2) {
            const u = (yy - y0s) / Math.max(1, y1s - y0s);
            const arc = Math.sin(u * Math.PI);
            ctx.globalAlpha = 0.7 * k * (0.4 + 0.6 * arc);
            ctx.fillRect(Math.round(f.stringX + wob * (arc - 0.35)), yy, 1, 1);
          }
          ctx.globalAlpha = 0.85 * k; ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(f.stringX), y0s, 1, 1); ctx.fillRect(Math.round(f.stringX), y1s, 1, 1);
        }
        // ② 화살 빛살: 화살촉 끝에서 앞으로 뻗는 백색 코어 1px + 위아래 청록·은빛 가는 선 + 꼬리 깃
        ctx.translate(f.x, f.y); ctx.rotate(f.ang || 0);
        ctx.globalCompositeOperation = 'lighter';
        const L = f.len * (0.5 + 0.5 * (1 - Math.pow(1 - pr, 2)));
        const tail = L * (0.5 + 0.4 * k);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.95 * Math.pow(k, 0.8);
        ctx.fillRect(Math.round(-tail * 0.7), -1, Math.round(tail * 0.7 + L), 1);          // 중심 백색 빛살
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.8 * k;
        ctx.fillRect(Math.round(-tail), -2, Math.max(1, Math.round(tail * 0.85 + L * 0.85)), 1);   // 위 가는 선
        ctx.fillRect(Math.round(-tail), 0, Math.max(1, Math.round(tail * 0.85 + L * 0.85)), 1);    // 아래 가는 선
        ctx.globalAlpha = 0.7 * k;                                                          // 꼬리 깃: 뒤로 벌어지는 가는 선
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(Math.round(-tail - i * 2), -2 - i, 2, 1);
          ctx.fillRect(Math.round(-tail - i * 2), 1 + i, 2, 1);
        }
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = k;                                     // 앞 끝 스파크
        ctx.fillRect(Math.round(L), -1, 2, 1); ctx.fillRect(Math.round(L) + 1, 0, 1, 1);
      } else if (f.type === 'bowGlint') {
        // v1.4.9 — 활촉 풀차지 별빛: 가늘고 긴 십자 광선이 짧게 뻗었다가 사라진다 (원형 오라 없음)
        const pr = 1 - k, d = f.dir || 1;
        const arm = 3 + 13 * pr, varm = 2 + 7 * pr;
        const px = Math.round(f.x), py = Math.round(f.y);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = f.silver ? '#eaf6ff' : '#bffcf6';
        ctx.globalAlpha = k;
        for (let i = 1; i <= Math.round(arm); i++) { if (i > arm * 0.55 && i % 2) continue; ctx.fillRect(px + d * i, py, 1, 1); ctx.fillRect(px - d * Math.round(i * 0.45), py, 1, 1); }
        for (let i = 1; i <= Math.round(varm); i++) { ctx.fillRect(px, py - i, 1, 1); ctx.fillRect(px, py + i, 1, 1); }
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = Math.min(1, k * 1.4);
        ctx.fillRect(px - 1, py, 3, 1); ctx.fillRect(px, py - 1, 1, 3);
      } else if (f.type === 'whip') {
        drawWhipFx(f);
      } else if (f.type === 'sheet') {
        if (!f.under) drawSheetFx(f);
      }
      ctx.restore();
    }
  }

  function drawTexts() {
    ctx.save(); ctx.textAlign = 'center';
    for (const t of G.texts) {
      const k = 1 - t.t / t.life;
      const isBurn = t.kind === 'burn', isBleed = t.kind === 'bleed';
      // v1.4.19 — 상태이상(화상·출혈) 틱 피해 숫자: 도트 불꽃/핏방울 아이콘 + 이중 테두리로 선명하게
      if (isBurn || isBleed) {
        const pop = 1 + clamp((0.16 - t.t) * 2.4, 0, 0.4);
        const fs = Math.round((t.size || 11) * pop);
        ctx.save();
        ctx.font = fs + 'px Galmuri11, Pretendard, "Noto Sans KR", sans-serif';
        ctx.globalAlpha = clamp(k * 1.7, 0, 1);
        const ox = Math.round(t.x), oy = Math.round(t.y);
        // ① 바깥 어두운 테두리 → ② 색 글로우 → ③ 밝은 본체
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4.5; ctx.strokeStyle = isBurn ? 'rgba(56,14,2,.92)' : 'rgba(46,4,10,.92)'; ctx.strokeText(t.str, ox, oy);
        ctx.lineWidth = 2; ctx.strokeStyle = isBurn ? 'rgba(255,120,26,.8)' : 'rgba(255,70,90,.75)'; ctx.strokeText(t.str, ox, oy);
        ctx.fillStyle = t.color; ctx.fillText(t.str, ox, oy);
        // 미니 픽셀 아이콘(숫자 왼쪽)
        const tw = ctx.measureText(t.str).width;
        const ix = Math.round(ox - tw / 2 - 6), iy = oy - Math.round(fs * 0.42);
        const f2 = Math.floor(t.t * 16) % 2;
        if (isBurn) {
          ctx.fillStyle = '#ff4d12'; ctx.fillRect(ix - 2, iy, 4, 4);
          ctx.fillStyle = '#ff8f22'; ctx.fillRect(ix - 1, iy - 2 - f2, 3, 4);
          ctx.fillStyle = '#ffc83c'; ctx.fillRect(ix - 1, iy, 3, 3);
          ctx.fillStyle = '#fff2a0'; ctx.fillRect(ix, iy + 1 - f2, 1, 2);
        } else {
          ctx.fillStyle = '#7c0e1c'; ctx.fillRect(ix - 1, iy - 1, 3, 6);
          ctx.fillStyle = '#e0333c'; ctx.fillRect(ix, iy, 2, 5);
          ctx.fillStyle = '#ff8a90'; ctx.fillRect(ix, iy + 1, 1, 2);
        }
        ctx.restore();
        continue;
      }
      const pop = t.crit ? 1 + clamp((0.15 - t.t) * 4, 0, 0.5) : 1;
      ctx.globalAlpha = clamp(k * 1.6, 0, 1);
      ctx.font = Math.round(t.size * pop) + 'px Galmuri11, Pretendard, "Noto Sans KR", sans-serif';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(t.str, t.x, t.y);
      ctx.fillStyle = t.color; ctx.fillText(t.str, t.x, t.y);
    }
    ctx.restore();
  }

  // ---------------------------------------------------------- HUD (DOM)
  let hudDirty = true, hudSig = '';
  function hudShow(on) {
    hudEl.classList.toggle('hidden', !on);
    controlsEl.classList.toggle('hidden', !on);
    if (!on) $('bossbar').classList.add('hidden');
    hudDirty = true;
  }
  function hudRenderRelics() {
    const row = $('relic-row');
    row.innerHTML = '';
    const total = Math.max(P.maxRelics, P.relics.length, 6);
    for (let i = 0; i < total; i++) {
      const d = document.createElement('div');
      const rid = P.relics[i];
      if (rid != null) { d.className = 'rslot' + (rid === 25 ? ' consumable' : ''); d.innerHTML = '<img src="' + relicById(rid).icon + '">'; }
      else if (i < P.maxRelics) d.className = 'rslot empty';
      else d.className = 'rslot locked';
      row.appendChild(d);
    }
    // synergy badges
    const srow = $('synergy-row'); srow.innerHTML = '';
    for (const k in TAGS) {
      const c = statCache.tags[k] || 0;
      if (c < 1) continue;
      const tier = c >= 6 ? 6 : c >= 4 ? 4 : c >= 2 ? 2 : 0;
      const b = document.createElement('span');
      b.className = 'sbadge t' + tier;
      b.innerHTML = TAGS[k].name + ' <b>' + c + '</b>' + (tier ? ' <span style="opacity:.85">(' + tier + '세트)</span>' : '');
      srow.appendChild(b);
    }
    hudDirty = true;
  }
  function updateHud() {
    if (!G.room || hudEl.classList.contains('hidden')) return;
    $('hp-fill').style.width = clamp(P.hp / P.maxHp * 100, 0, 100) + '%';
    $('mp-fill').style.width = clamp(P.mp / P.maxMp * 100, 0, 100) + '%';
    const hpt = Math.max(0, Math.ceil(P.hp)) + '/' + P.maxHp; if (hudSig !== hpt) { $('hp-text').textContent = hpt; }
    const mpt = Math.floor(P.mp) + '/' + P.maxMp;
    $('mp-text').textContent = mpt;
    $('souls').textContent = fmt(P.souls);
    $('ash').textContent = fmt(meta.ash || 0);
    const bse = $('bstone'); if (bse) bse.textContent = fmt(meta.bloodstone || 0);
    $('lvl').textContent = G.room.act ? G.room.act + '-' + ((G.room.idx || 0) + 1) : (G.scene === 'village' ? '마을' : '신전');
    // weapon slots
    for (let i = 0; i < 2; i++) {
      const w = weaponById(P.weapons[i]);
      const im = $('wimg' + i);
      const isrc = weaponIconSrc(w.id);   // v1.4.0 등급 티어(T1/T2/T3)에 따라 진화한 아이콘
      if (im.getAttribute('src') !== isrc) im.src = isrc;
      const sl = $('wslot' + i);
      sl.classList.toggle('active', P.cur === i);
      sl.classList.toggle('dim', P.cur !== i && P.swapCd > 0.15);
      const cd = $('wqcd' + i);
      cd.style.height = (P.qcd[i] > 0 ? clamp(P.qcd[i] / P.qcdMax[i], 0, 1) * 100 : 0) + '%';
    }
    // awakening
    $('aw-fill').style.width = (P.awT > 0 ? (P.awT / (P.awTMax || 8) * 100) : P.aw) + '%';
    const awRow = document.querySelector('.aw-row');
    awRow.classList.toggle('active', P.awT > 0);
    $('aw-txt').textContent = P.awT > 0 ? '각성 ' + P.awT.toFixed(1) + '초' : '각성 ' + Math.floor(P.aw);
    // swap bar
    document.querySelector('.swap-row i').style.setProperty('--sw', (P.swapCd > 0 ? (1 - P.swapCd / 0.34) * 100 : 100) + '%');
    // combo
    const cb = $('combo');
    if (G.combo >= 3) { cb.classList.remove('hidden'); cb.classList.add('show'); $('combo-n').textContent = G.combo; }
    else { cb.classList.remove('show'); if (G.combo === 0) cb.classList.add('hidden'); }
    // boss bar + poise gauge (gold/orange thin bar under HP; flashes while staggered)
    if (G.boss && !G.boss.dead) {
      $('boss-fill').style.width = clamp(G.boss.hp / G.boss.maxHp * 100, 0, 100) + '%';
      const st = G.boss.state === 'stagger';
      const pw = st ? (0.55 + 0.45 * Math.abs(Math.sin(G.time * 16))) * 100 : clamp(G.boss.poise / G.boss.poiseMax * 100, 0, 100);
      const pf = $('boss-poise-fill'); if (pf) pf.style.width = pw + '%';
      $('bossbar').classList.toggle('stagger', st);
    }
    // portrait
    const pi = $('hud-portrait'); const psrc = (ARMORS.find(a => a.id === P.armor) || ARMORS[0]).img;
    if (pi.getAttribute('src') !== psrc) pi.src = psrc;
    // v1.2.0 — 대시·Q·스왑 쿨타임 직관 표시 (버튼 원형 호 마스크 + 초 숫자 + HUD 칩)
    updateCooldownUi();
    drawMinimap();
  }

  // v1.2.0 — cooldown UI: every control (dash · Q · swap) shows its remaining seconds on the button itself
  // (conic arc mask + number, ready flash) and as compact HUD chips on desktop / landscape.
  const cdState = { dash: false, q: false, swap: false };
  const cdChipState = { dash: false, q: false, swap: false };
  function cdFmt(v) { return v >= 1 ? String(Math.ceil(v)) : v <= 0.001 ? '' : v.toFixed(1); }
  function cdProgress() {
    const dashMax = P.dashMax || 1;
    let dashRem = 0, dashFrac = 0;
    if (P.dashCharges <= 0) { dashRem = Math.max(0, P.dashCd || 0) + Math.max(0, 1.1 - (P.dashChargeT || 0)); dashFrac = clamp(dashRem / (1.1 + dashCooldownMax()), 0, 1); }
    const qRem = P.qcd[P.cur] || 0, qMax = P.qcdMax[P.cur] || 1;
    const swapMax = 0.34 * (1 - Math.min(0.6, skVal('swapCdPct')));
    const swRem = P.swapCd || 0;
    return {
      dash: { rem: dashRem, frac: dashFrac, ready: dashRem <= 0.001, charges: P.dashCharges, max: dashMax },
      q: { rem: qRem, frac: clamp(qRem / Math.max(0.01, qMax), 0, 1), ready: qRem <= 0.001 },
      swap: { rem: swRem, frac: clamp(swRem / Math.max(0.01, swapMax), 0, 1), ready: swRem <= 0.001 },
    };
  }
  function updateCooldownUi() {
    if (!P) return;
    const pr = cdProgress();
    const map = { dash: 'btn-dash', q: 'btn-q', swap: 'btn-swap' };
    for (const k of ['dash', 'q', 'swap']) {
      const b = $(map[k]); const info = pr[k]; const on = !info.ready;
      if (b) {
        b.classList.toggle('cd-on', on);
        b.classList.toggle('cooling', on);
        if (on) {
          b.style.setProperty('--cd', info.frac.toFixed(3));
          const n = b.querySelector('.cdnum'); const txt = cdFmt(info.rem);
          if (n && n.textContent !== txt) n.textContent = txt;
        }
        if (cdState[k] && !on) { b.classList.remove('ready-flash'); void b.offsetWidth; b.classList.add('ready-flash'); setTimeout(() => b.classList.remove('ready-flash'), 480); }
      }
      const chip = $('cd-' + k);
      if (chip) {
        const cb = chip.querySelector('b');
        chip.classList.toggle('cool', on);
        const txt = k === 'dash' ? (on ? cdFmt(info.rem) + '초' : (info.max > 1 ? info.charges + '/' + info.max : 'READY')) : (on ? cdFmt(info.rem) + '초' : 'READY');
        if (cb && cb.textContent !== txt) cb.textContent = txt;
        if (cdChipState[k] && !on) { chip.classList.remove('flash'); void chip.offsetWidth; chip.classList.add('flash'); }
      }
      cdChipState[k] = on;
      cdState[k] = on;
    }
    // dash charge pips (multi-charge from 기억의 신속/연회귀의 발걸음)
    const pips = $('dash-pips');
    if (pips) {
      const mx = P.dashMax || 1;
      if (mx > 1) {
        if (pips.dataset.n !== String(mx)) { pips.dataset.n = String(mx); pips.innerHTML = '<i></i>'.repeat(mx); }
        pips.classList.add('on');
        const its = pips.children;
        for (let i = 0; i < its.length; i++) its[i].classList.toggle('on', i < P.dashCharges);
      } else pips.classList.remove('on');
    }
  }

  function drawMinimap() {
    const c = miniCtx; const w = 150, h = 70;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, w, h);
    c.imageSmoothingEnabled = false;
    c.fillStyle = 'rgba(8,12,18,.9)'; c.fillRect(0, 0, w, h);
    if (!G.room) return;
    if (G.scene === 'village' || G.scene === 'temple') {
      c.fillStyle = '#5e7680'; c.fillRect(20, 28, 110, 12);
      c.fillStyle = '#4de3d2';
      const dotX = 20 + clamp((P.x / G.room.w), 0, 1) * 110;
      c.fillRect(dotX - 3, 30, 6, 6);
      if (G.scene === 'village') { c.fillStyle = '#e9c46a'; c.fillRect(46, 29, 4, 4); c.fillRect(58, 29, 4, 4); c.fillRect(102, 29, 4, 4); c.fillStyle = '#d43c3c'; c.fillRect(122, 26, 6, 10); }
      else { c.fillStyle = '#4de3d2'; c.fillRect(68, 29, 5, 5); c.fillStyle = '#d43c3c'; c.fillRect(40, 28, 5, 8); }
      c.fillStyle = '#8da2a8'; c.font = '8px Galmuri11, monospace'; c.textAlign = 'left';
      c.fillText(G.scene === 'village' ? 'RUINED VILLAGE' : 'MEMORY TEMPLE', 6, 11);
      const zn2 = $('zone-name');
      const zt2 = G.scene === 'village' ? '폐허 마을 · RUINED VILLAGE' : '기억의 신전 · MEMORY TEMPLE';
      if (zn2.textContent !== zt2) zn2.textContent = zt2;
      return;
    }
    const act = G.room.act || 1, idx = G.room.idx || 0;
    const defs = actRooms(act);
    const rev = !!(G.revealed && G.revealed[act]);
    const n = defs.length;
    // v1.3.0 — 12구간 + 갈림길(2쌍): 메인 경로는 윗줄, 갈림길 이벤트방은 아랫줄에 연결해 그린다
    const branchTargets = new Set();
    for (const d of defs) if (d.branch) { branchTargets.add(d.branch.left); branchTargets.add(d.branch.right); }
    const mainList = []; for (let i = 0; i < n; i++) if (!branchTargets.has(i)) mainList.push(i);
    const bw = 9, bh = 10, gap = Math.max(2, Math.floor((w - 12 - mainList.length * bw) / Math.max(1, mainList.length - 1)));
    const xOf = {};
    mainList.forEach((ri, k) => { xOf[ri] = { x: 6 + k * (bw + gap), y: 22 }; });
    for (const i of branchTargets) {
      const src = defs.findIndex(d => d.branch && (d.branch.left === i || d.branch.right === i));
      const isLeft = defs[src] && defs[src].branch.left === i;
      xOf[i] = { x: (xOf[src] ? xOf[src].x : 6) + (isLeft ? -1 : 5), y: 44 };
    }
    const kindStyle = (d, cur) => {
      if (d.kind === 'boss') return ['#3a1414', cur ? '#ff8a8a' : '#a34a4a'];
      if (d.kind === 'midboss') return ['#3a1c1c', cur ? '#ffb07a' : '#c9663a'];
      if (d.kind === 'elite') return ['#33261a', cur ? '#ffc27a' : '#8a6a3a'];
      if (d.kind === 'challenge') return ['#1a2a3a', cur ? '#8fd0ff' : '#4a7aa8'];
      if (d.kind === 'event') return ['#2a2236', cur ? '#d6b0ff' : '#6a5a8a'];
      if (d.kind === 'sanctum') return ['#183430', cur ? '#b8fff6' : '#3a8a80'];
      return ['#1c2832', cur ? '#7ff3ea' : '#465a64'];
    };
    for (const i of branchTargets) {
      const src = defs.findIndex(d => d.branch && (d.branch.left === i || d.branch.right === i));
      if (xOf[src] && xOf[i]) {
        const sx = xOf[src].x + bw / 2, sy = xOf[src].y + bh, bx = xOf[i].x + bw / 2, by = xOf[i].y;
        c.fillStyle = '#4a6068'; for (let yy = sy; yy < by; yy += 2) c.fillRect(Math.round(sx), yy, 1, 1);
        c.fillRect(Math.min(sx, bx), by - 3, Math.abs(bx - sx) + 1, 1);
      }
    }
    for (let i = 0; i < n; i++) {
      const d = defs[i], pos = xOf[i]; if (!pos) continue;
      const bx = pos.x, by = pos.y, cur = i === idx;
      const st = kindStyle(d, cur);
      c.fillStyle = st[0]; c.fillRect(bx, by, bw, bh);
      c.strokeStyle = st[1]; c.lineWidth = 1.3; c.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      if (cur) { c.fillStyle = '#7ff3ea'; c.fillRect(bx + 2 + clamp(P.x / G.room.w, 0, 1) * (bw - 5), by + 3, 2, 4); }
      if (d.kind === 'boss') { c.fillStyle = cur ? '#ff8a8a' : '#a34a4a'; c.fillRect(bx + bw / 2 - 2, by + 2, 4, 3); }
      if (d.kind === 'midboss') { c.fillStyle = cur ? '#ffb07a' : '#c9663a'; c.fillRect(bx + bw / 2 - 2, by + 3, 4, 4); }
      if (d.kind === 'sanctum') { c.fillStyle = cur ? '#b8fff6' : '#4de3d2'; c.fillRect(bx + 2, by + 3, 3, 4); }
      if (d.branch) { c.fillStyle = '#ffd76a'; c.fillRect(bx + bw - 3, by + 1, 2, 2); }
      if (rev && (d.secretWalls || []).length) { c.fillStyle = '#8ff5ea'; c.fillRect(bx + bw - 3, by + bh - 3, 2, 2); }
    }
    c.fillStyle = '#b8c6c8'; c.font = '7px Galmuri11, monospace'; c.textAlign = 'left';
    c.fillText('SANCTUM ' + act + ' · ' + (idx + 1) + '/' + n + (rev ? ' · 비밀벽 각성' : ''), 6, 12);
    // zone name DOM
    const zn = $('zone-name');
    const dcur = defs[idx];
    const kindName = dcur.kind === 'combat' ? '전투' : dcur.kind === 'elite' ? '정예 수호자' : dcur.kind === 'challenge' ? '생존 챌린지' : dcur.kind === 'midboss' ? '중간 보스' : dcur.kind === 'boss' ? '막 보스' : dcur.kind === 'sanctum' ? '안식처' : dcur.event === 'altar' ? '피의 계약 제단' : dcur.event === 'gamble' ? '도박 상인' : dcur.event === 'treasure' ? '저주받은 보물방' : '이벤트';
    const bio = G.room.biome && BIOME_DEFS[G.room.biome] ? BIOME_DEFS[G.room.biome].name : (G.room.wide ? ACTS[act].name : ACTS[act].en);
    const zt = (G.scene === 'boss' ? 'ACT ' + act + ' BOSS · ' : 'ACT ' + act + ' · ') + kindName + ' ' + (idx + 1) + '/' + n + (dcur.branch ? ' · 갈림길' : '') + (rev ? ' · 지도 각성' : '');
    if (zn.textContent !== zt) zn.textContent = zt;
  }

  // ============================================================
  //  OVERLAYS
  // ============================================================
  function setOverlay(name, el) {
    overlay.innerHTML = ''; G.overlay = name;
    if (el) overlay.appendChild(el);
    { const fr = $('frame'); if (fr) fr.classList.toggle('ov-skill', !!(el && el.classList && el.classList.contains('skill-panel'))); }   // v1.4.1 풀스크린 제단
    G.overlayAt = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    syncOverlayAtkKey();
    // 패널 내용물(버튼)을 나중에 채우는 패널(예: 전리품)도 있으니 다음 틱에 한 번 더 맞춘다
    setTimeout(() => { if (G.overlay === name) syncOverlayAtkKey(); }, 0);
  }
  // v1.3.0 — 모달(패널)이 열려 있을 때도 상호작용 키(#btn-atk · F/J)로 닫기/확인한다.
  //   월드 상호작용과 같은 키: 오버레이 안에서 누를 수 있는 확인/닫기 버튼을 찾아 대신 눌러 준다.
  function overlayConfirmEl() {
    if (!overlay) return null;
    const q = (s) => overlay.querySelector(s);
    return q('#loot-ok') || q('#end-ok') || q('#rp-skip') || q('[data-close].btn.primary') || q('[data-close].x') || q('[data-close]');
  }
  function syncOverlayAtkKey() {
    const b = $('btn-atk'); if (!b) return;
    const lb = $('btn-atk-label'); const fr = $('frame');
    const el = (G.overlay === 'panel') ? overlayConfirmEl() : null;
    if (fr) fr.classList.toggle('ov-panel', !!el);
    if (el) {
      const isConfirm = (el.id === 'loot-ok' || el.id === 'end-ok' || el.id === 'rp-skip');
      b.classList.add('dlg'); b.classList.add('interact');
      if (lb) lb.textContent = isConfirm ? '확인' : '닫기';
    } else if (G.overlay !== 'dialog') {
      b.classList.remove('dlg'); b.classList.remove('interact');
      if (lb) lb.textContent = 'ATTACK';
    }
  }
  function overlayInteractKey() {
    if (G.overlay !== 'panel') return false;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (now - (G.overlayAt || 0) < 200) return false;   // 실수로 열자마자 닫히지 않도록 0.2초 입력 디바운스
    const el = overlayConfirmEl(); if (!el) return false;
    el.click();
    return true;
  }
  function closeOverlay() { overlay.innerHTML = ''; G.overlay = null; G.dlg = null; G.overlayAt = 0; sfx('ui'); hudDirty = true; const fr = $('frame'); if (fr) { fr.classList.remove('ov-panel'); fr.classList.remove('ov-skill'); } if (typeof syncAtkButton === 'function' && $('btn-atk')) { const b = $('btn-atk'); b.classList.remove('dlg'); b.classList.remove('interact'); const lb = $('btn-atk-label'); if (lb) lb.textContent = 'ATTACK'; } }

  // ---------- loading screen (v1.4.13 · B안: 청록 잔불 무명자 + 하단 실선 게이지 + 회전 월식 인장 + %) ----------
  // 세계관·플레이 팁 6종 — 로딩이 뜰 때마다 랜덤 시작, 표시 중에는 일정 간격으로 순환한다.
  const LOADING_TIPS = [
    '회귀할수록 성채의 기억이 깊어집니다',
    '2무기 교대(SWAP) 시 무기별 특수기가 발동합니다',
    '성벽 장궁은 풀차지 후 손을 떼는 순간 발사됩니다',
    '기억의 파편으로 5갈래 스킬 트리와 유물 기억을 해금하세요',
    '무기와 유물의 태그를 2·4·6세트로 맞추면 시너지가 터집니다',
    '대시에는 무적 프레임이 있어 적의 공격을 그대로 흘릴 수 있습니다',
  ];
  const LOAD_MIN_MS = 900;       // 0% → 100% 최소 스무스 보간(ms)
  const LOAD_FADE_MS = 300;      // 100% 도달 후 페이드아웃(ms)
  const LOADING_TIP_MS = 2600;   // 팁 순환 간격(ms)
  let ldRun = null, ldTipTimer = null, ldTipIdx = 0, ldFadeTimer = null, bootAborted = false;
  const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  function loadingEls() { return { root: $('loading-screen'), bg: $('loading-bg'), pct: $('loading-pct'), bar: $('loading-bar-fill'), tip: $('loading-tip') }; }
  function setLoadingUI(p) {
    const E = loadingEls(); const v = clamp(p, 0, 1);
    if (E.pct) E.pct.textContent = Math.round(v * 100) + '%';
    if (E.bar) E.bar.style.width = (v * 100).toFixed(2) + '%';
  }
  function showLoadingScreen() {
    const E = loadingEls(); if (!E.root) return;
    // 배경은 단일 번들에서도 __bmsA() 로 해석되도록 JS 에서 넣는다
    if (E.bg && !E.bg.getAttribute('src')) E.bg.src = A('assets/loading_bg.webp');
    ldTipIdx = Math.floor(Math.random() * LOADING_TIPS.length);
    if (E.tip) { E.tip.classList.remove('swap'); E.tip.textContent = LOADING_TIPS[ldTipIdx]; }
    clearInterval(ldTipTimer);
    ldTipTimer = setInterval(() => {
      if (!ldRun || !ldRun.active || !E.tip) return;
      E.tip.classList.add('swap');
      setTimeout(() => {
        if (!E.tip || !ldRun || !ldRun.active) return;
        ldTipIdx = (ldTipIdx + 1 + Math.floor(Math.random() * (LOADING_TIPS.length - 1))) % LOADING_TIPS.length;
        E.tip.textContent = LOADING_TIPS[ldTipIdx];
        E.tip.classList.remove('swap');
      }, 230);
    }, LOADING_TIP_MS);
    clearTimeout(ldFadeTimer);
    E.root.classList.add('hidden'); E.root.classList.remove('fadeout', 'swap');
    setLoadingUI(0);
    void E.root.offsetWidth;      // display:none 리셋(이전 페이드아웃 잔상·트랜지션 방지)
    E.root.classList.remove('hidden');
  }
  function finishLoading(onDone) {
    if (ldRun) { ldRun.active = false; ldRun = null; }
    clearInterval(ldTipTimer); ldTipTimer = null;
    const E = loadingEls();
    try { if (onDone) onDone(); } catch (err) { console.error(err); }
    if (!E.root) return;
    E.root.classList.add('fadeout');
    clearTimeout(ldFadeTimer);
    ldFadeTimer = setTimeout(() => { const R = $('loading-screen'); if (R) { R.classList.add('hidden'); R.classList.remove('fadeout'); } }, LOAD_FADE_MS + 40);
  }
  // 진행률 보간: elapsed 기반 smoothstep(최소 minMs)과 실제 로드 진행률(real) 중 작은 값.
  // 실제 로드가 늦어 target 이 갑자기 뛰어도 프레임당 상승률 제한(2.6/s)으로 부드럽게 따라잡는다.
  function runLoading(opts) {
    const minMs = opts.minMs == null ? LOAD_MIN_MS : opts.minMs;
    const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    const run = { active: true, t0: 0, shown: 0, real: 0 };
    ldRun = run;
    let t0 = 0, lastNow = 0;
    const tick = () => {
      if (!ldRun || ldRun !== run || !run.active) return;
      const now = nowMs();
      // 첫 프레임이 실제로 그려지는 시점부터 0% → 100% 구간을 시작한다(로드 이벤트가 늦어도 최소 ~0.9초 동안 보이도록).
      if (!t0) { t0 = now; run.t0 = now; lastNow = now - 16; }
      const dt = lastNow ? Math.min(0.05, Math.max(0, (now - lastNow) / 1000)) : 0.016;
      lastNow = now;
      const e = clamp((now - t0) / minMs, 0, 1);
      const real = clamp(opts.real ? opts.real() : 1, 0, 1);
      run.real = real;
      const target = (real >= 1 && e >= 1) ? 1 : Math.min(real, ease(e));
      let shown = Math.min(target, run.shown + Math.max(0.012, dt * 2.6));
      if (target >= 1 && shown >= 0.985) shown = 1;
      if (shown < run.shown) shown = run.shown;
      run.shown = shown;
      setLoadingUI(shown);
      if (shown >= 1) { finishLoading(opts.onDone); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return run;
  }
  // QA 훅(__BMS.skipOpening/warp/village/temple/startNew)이 부팅 로딩 중에 상태를 먼저 바꿀 때 — 로딩을 걼어내고 타이틀로 되돌아가지 않게 한다.
  function cancelBootLoading() {
    bootAborted = true;
    if (ldRun && ldRun.active) {
      ldRun.active = false; ldRun = null;
      clearInterval(ldTipTimer); ldTipTimer = null;
      clearTimeout(ldFadeTimer);
      const R = $('loading-screen'); if (R) { R.classList.add('hidden'); R.classList.remove('fadeout'); }
    }
  }
  // 타이틀에서 게임 시작(새 회귀 / 기억 잇기) 시 약 0.9초 로딩 화면을 짧게 거친다.
  // 실제 플레이에서는 항상 보이며, window.__skipLoading = true 이면 즉시 통과한다(QA·자동화 호환).
  function playStartLoading(done) {
    if (window.__skipLoading) { done(); return; }
    showLoadingScreen();
    runLoading({ minMs: LOAD_MIN_MS, real: () => 1, onDone: done });
  }

  // ---------- title ----------
  function showTitle() {
    G.scene = 'title'; hudShow(false); $('bossbar').classList.add('hidden'); setBgm('village');
    const hasSave = meta.flags.openingSeen || meta.regressions > 0 || meta.stats.kills > 0;
    const el = document.createElement('div');
    el.className = 'screen bgimg'; el.id = 'title';
    el.style.backgroundImage = "url('assets/opening.webp')";
    el.innerHTML = `
      <div class="title-logo">
        <div class="moon">🌒</div>
        <h1>블러드문: 월식의 성채</h1>
        <div class="en">BLOODMOON: CITADEL OF THE ECLIPSE</div>
        <div class="ver">v1.4.20</div>
      </div>
      <div class="title-tag">붉은 달이 뜬 밤, 모두가 같은 밤을 무한히 반복하는 성채.<br>무명의 회귀자가 되살아나 — 빌드를 깎아 월식의 군주를 찢어라.</div>
      <div class="btn-row" style="margin-top:1.4cqh">
        ${hasSave ? '<button class="btn primary" id="t-continue">이어하기</button>' : ''}
        <button class="btn ${hasSave ? '' : 'primary'}" id="t-new">${hasSave ? '새 회귀 시작' : '회귀 시작'}</button>
        <button class="btn sm" id="t-help">조작법</button>
      </div>
      ${hasSave ? `<div class="sub" style="font-size:max(8px,1.35cqh);color:#8da2a8">회귀 ${meta.regressions}회 · 기억의 파편 ✦ ${fmt(meta.ash)} · 최고 도달 ${meta.stats.bestAct || '-'}막</div>` : ''}
    `;
    setOverlay('title', el);
    const cont = $('t-continue');
    if (cont) cont.onclick = () => { initAudio(); sfx('ui'); playStartLoading(startFromSave); };
    $('t-new').onclick = () => { initAudio(); sfx('ui'); if (hasSave) confirmNew(); else playStartLoading(startFresh); };
    $('t-help').onclick = () => { sfx('ui'); openPanel('help'); };
  }
  function confirmNew() {
    const el = document.createElement('div');
    el.className = 'screen';
    el.innerHTML = `<div class="panel" style="position:relative;left:auto;top:auto;transform:none;width:min(90%,60cqh)">
      <h2>정말 새 회귀를 시작할까요?<small>기존 기록 삭제</small></h2>
      <div class="sub">지금까지 모은 기억의 파편 ✦ ${fmt(meta.ash)}, 해금한 무기·방어구·유물, 회귀 기록이 모두 사라집니다.</div>
      <div class="btn-row" style="margin-top:1cqh"><button class="btn danger" id="cn-yes">모두 지우고 시작</button><button class="btn" id="cn-no">취소</button></div></div>`;
    setOverlay('title', el);
    $('cn-yes').onclick = () => { playStartLoading(() => { resetMeta(); startFresh(); }); };
    $('cn-no').onclick = () => showTitle();
  }
  function startFresh() {
    meta.flags.openingSeen = false; saveMeta();
    showOpening();
  }
  function startFromSave() {
    closeOverlay();
    startRun();
    transitionTo(() => { enterVillage(true); }, 0.6);
  }

  // ---------- opening cutscene ----------
  let openState = null;
  function showOpening() {
    if (meta.flags.openingSeen) { skipOpeningToVillage(); return; }
    G.scene = 'opening'; hudShow(false);
    openState = { i: 0 };
    const el = document.createElement('div');
    el.className = 'screen bgimg';
    el.style.backgroundImage = "url('assets/opening.webp')";
    el.innerHTML = `
      <button class="btn sm cine-skip" id="op-skip">건너뛰기 ▶▶</button>
      <div class="cine-text" id="op-text"></div>
      <div class="cine-tap">Space / Enter · 아래 <b>다음</b> 버튼으로 계속</div>
      <button class="btn primary cine-next" id="op-next">다음 ▶</button>`;
    setOverlay('opening', el);
    const advance = () => {
      if (!openState) return;
      openState.i++;
      if (openState.i >= OPENING.length) finishOpening();
      else renderOpeningLine();
    };
    // tapping the backdrop no longer advances the cutscene — only the 다음 button or Space/Enter does
    $('op-next').onclick = (e) => { e.stopPropagation(); sfx('ui'); advance(); };
    $('op-skip').onclick = (e) => { e.stopPropagation(); finishOpening(true); };
    openState.advance = advance;
    renderOpeningLine();
  }
  function renderOpeningLine() {
    const el = $('op-text'); if (!el) return;
    el.style.opacity = 0; el.textContent = OPENING[openState.i];
    requestAnimationFrame(() => { el.style.transition = 'opacity .6s'; el.style.opacity = 1; });
  }
  function finishOpening(skipped) {
    openState = null;
    meta.flags.openingSeen = true; saveMeta();
    closeOverlay();
    startRun();
    transitionTo(() => { enterVillage(true); }, 0.7);
  }
  function skipOpeningToVillage() { closeOverlay(); startRun(); transitionTo(() => enterVillage(true), 0.6); }

  // ---------- dialog ----------
  function showDialog(speaker, lines, onEnd) {
    G.overlay = 'dialog';
    G.dlg = { speaker, lines, i: 0, onEnd, cur: lines[0], pos: 0, typeAcc: 0 };
    renderDialogEl();
  }
  function renderDialogEl() {
    const d = G.dlg;
    const el = document.createElement('div');
    el.className = 'dialog'; el.id = 'dlgbox';
    el.innerHTML = `<div class="who">${d.speaker}</div><div class="line" id="dlg-line"></div><div class="next">F / Space / <b>다음</b> 버튼</div>` +
      `<button class="dlg-next" id="dlg-next" type="button">${d.i >= d.lines.length - 1 ? '확인' : '다음'} ▶</button>`;
    overlay.innerHTML = ''; overlay.appendChild(el);
    d.lineEl = $('dlg-line');
    // NOTE: the dialog box / backdrop itself never advances on tap — only the explicit 다음 button, the
    // gold #btn-atk (다음/확인) or the F / J / Space / Enter keys do.
    $('dlg-next').onclick = (e) => { e.stopPropagation(); advanceDlg(true); };
    syncAtkButton();
  }
  function advanceDlg(allowSkip) {
    const d = G.dlg; if (!d) return;
    if (allowSkip && d.pos < d.cur.length) { d.pos = d.cur.length; d.lineEl.textContent = d.cur; return; }
    d.i++;
    if (d.i >= d.lines.length) {
      const cb = d.onEnd; closeOverlay(); if (cb) cb();
      return;
    }
    d.cur = d.lines[d.i]; d.pos = 0; d.typeAcc = 0; d.lineEl.textContent = '';
    const nb = $('dlg-next'); if (nb) nb.textContent = (d.i >= d.lines.length - 1 ? '확인' : '다음') + ' ▶';
    syncAtkButton();
    sfx('ui');
  }

  // ---------- panels ----------
  function panelEl(html, cls) {
    const el = document.createElement('div');
    el.className = 'panel ' + (cls || '');
    el.innerHTML = html;
    return el;
  }
  function openPanel(name, arg) {
    initAudio(); sfx('ui');
    if (name === 'help') return panelHelp();
    if (name === 'pause') return panelPause();
    if (name === 'blacksmith') return panelForge(arg || 'weapon');
    if (name === 'scribe') return panelScribe(arg);
    if (name === 'relicMemory') return panelScribe('relics', 'relicMemory');
    if (name === 'merchant') return panelMerchant();
    if (name === 'altar') return panelAltar();
    if (name === 'loot') return panelLoot(arg);
    if (name === 'relicPick') return panelRelicPick(arg);
  }
  function bindClose(el, fn) {
    el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); if (fn) fn(); else closeOverlay(); });
  }

  function panelHelp() {
    const prev = G.overlay;
    const el = panelEl(`<h2>조작법 <span class="x" data-close>✕</span></h2>
      <div class="scroll"><div class="sub" style="line-height:1.9">
      <b style="color:#e9c46a">PC 키보드</b> · <b>A / D</b> 좌우이동 · <b>W / Space</b> 점프(2단 점프, S+점프로 발판 통과) · <b>Shift</b> 대시(무적 프레임) · <b>J / 클릭</b> 공격(장궁은 꾹 눌러 차지) · <b>Q</b> Q스킬 · <b>E / Tab</b> 무기 교대(교대 일격!) · <b>F</b> 상호작용 · <b>Esc</b> 일시정지<br>
      <b style="color:#e9c46a">모바일</b> · 좌하단 조이스틱 이동 · 우하단 <b>DASH · JUMP · ATTACK</b>(하단) + <b>Q-SKILL · SWAP</b>(상단). 세로로 들어도 자동으로 가로 화면이 됩니다.<br>
      <b style="color:#e9c46a">공격 = 상호작용</b> · 대화·화톳불·유물 궤짝·제단·포털·출구 앞에서는 <b>ATTACK 버튼이 금빛으로 빛나며 '상호작용'으로 바뀝니다.</b> 그때 공격키(버튼·J·F·클릭)를 누르면 공격 대신 바로 상호작용합니다.
      <b style="color:#4de3d2">빌드 팁</b> · 무기 2자루와 유물의 <b>태그(출혈·연타·강타·교대·화염·원거리)</b>를 합산해 <b>2 / 4 / 6세트</b> 시너지가 터집니다. 유물 슬롯은 기본 6칸 → 스킬 트리「확장된 기억」7칸 →「여덟 번째 기억」8칸 → 소모품 9칸.<br>
      <b style="color:#d43c3c">회귀 루프</b> · 사망 → 기억의 신전(기억의 파편으로 <b>SP를 사서</b> 「회귀의 낙인」 5갈래 스킬 트리에 투자 · 초기화 시 SP 전액 환급) → 여명의 문 → 폐허 마을에서 다시 일어남.<br>
      <b style="color:#b98cff">유물 기억하기</b> · 판에서 한 번이라도 얻어 본 유물만 <b>기억</b>할 수 있습니다(못 얻어 본 유물은 <b>기억 불가</b>). 마을 기억의 서기관·약탈자 상인·신전 제단의 📖 유물 기억에서 기억의 파편으로 영구 해금하고, 그중 <b>하나</b>를 시작 유물로 골라 성채에 들 수 있습니다.</div></div>
      <div class="btn-row"><button class="btn primary" data-close>확인</button></div>`);
    setOverlay('panel', el); bindClose(el, () => { if (prev === 'title') showTitle(); else if (prev === 'panel' || prev === 'dialog') closeOverlay(); else showTitle(); });
  }
  function panelPause() {
    const el = panelEl(`<h2>일시정지 <span class="x" data-close>✕</span></h2>
      <div class="sub">${G.scene === 'village' ? '박살난 폐허 마을' : G.scene === 'temple' ? '기억의 신전' : (ACTS[G.room.act] ? ACTS[G.room.act].name + ' ' + (G.room.idx + 1) + '/3' : '')}</div>
      <div class="sub">회귀 ${meta.regressions}회 · 기억의 파편 <span class="ash">✦ ${fmt(meta.ash)}</span> · 소지 코인 ${fmt(P.souls)}</div>
      <div class="btn-row">
        <button class="btn primary" data-close>계속하기</button>
        <button class="btn sm" id="p-help">조작법</button>
        <button class="btn sm" id="p-title">타이틀 화면</button>
      </div>`);
    setOverlay('panel', el);
    bindClose(el);
    $('p-help').onclick = () => { G.overlay = 'panel'; openPanel('help'); };
    $('p-title').onclick = () => { saveMeta(); closeOverlay(); showTitle(); };
  }

  // ---- village NPC dialogue + panels
  function truthLinesFor(npc) {
    return (meta.truths || []).map(tid => TRUTHS.find(t => t.id === tid)).filter(t => t && t.npc === npc).map(t => '「' + t.line + '」');
  }
  function interactNpc(id) {
    const def = VILLAGE_LINES[id]; if (!def) return;
    const truth = truthLinesFor(id);
    // v1.4.7 — NPC 대사 길이 억제: 기억이 쌓여도 기본 1줄 + 가장 최근 기억 1줄, 최대 2줄만 (짧고 묵직하게)
    const base = id === 'scribe' ? (meta.regressions >= 7 ? def.lines7 : meta.regressions >= 3 ? def.lines3 : def.lines) : def.lines;
    const lines = truth.length ? [base[0], truth[truth.length - 1]] : base.slice(0, 2);
    showDialog(def.name, lines.slice(0, 2), () => openPanel(id));
  }

  // v1.4.8 — 대장간 방어구 카드의 파츠별 상태/제작 셀 (투구·흉갑·장갑·부츠 각각 독립 · 제작서 미발견은 잠금 · 제작 완료는 ✔)
  function armorPartCellsHtml(a) {
    if (!a || a.id === 'basic') return '';
    return ARMOR_PARTS.map((pn, p) => {
      if (armorIsPartCrafted(a.id, p)) return `<span class="apart done" data-part-state="${a.id}:${p}:crafted">${pn} ✔</span>`;
      if (armorHasPartDesign(a.id, p)) return `<button class="btn gold sm apart craft" data-part-craft="${a.id}:${p}">${pn} 제작 ✦${a.cost}</button>`;
      return `<span class="apart lock" data-part-state="${a.id}:${p}:locked">${pn} · 미발견</span>`;
    }).join('');
  }

  function panelBlacksmith(tab) {
    const el = document.createElement('div');
    // v1.4.4 — 버튼을 눌러 다시 그려도 보던 스크롤 위치를 유지한다(탭 전환 resetScroll === true 일 때만 맨 위로).
    const render = (resetScroll) => {
      const prevScrollEl = el.querySelector('.scroll');
      const keepTop = (resetScroll === true || !prevScrollEl) ? 0 : prevScrollEl.scrollTop;
      let body = '';
      if (tab === 'weapon') {
        const eLv = meta.enhance || 0;
        const eCost = 20 + eLv * 15;
        const enhCard = `<div class="card sel"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffe9ad">⚒</div>
          <div class="body"><div class="nm">시작 무기 연마 <em>Lv ${eLv}/5</em></div><div class="ds">청록 모루에서 모든 무기의 기본을 다듬는다 · 기본 공격력 <b>+${eLv * 5}%</b> (연마 1회당 +5%)</div></div>
          <div class="act">${eLv >= 5 ? '<span class="pill on">최대</span>' : `<button class="btn gold sm" data-enh="1">연마 ✦${eCost}</button>`}</div></div>`;
        body = enhCard + WEAPONS.map(w => {
          const unlocked = meta.unlockedWeapons.includes(w.id);
          const designed = meta.designs.weapon.includes(w.id);
          const isStart = meta.startWeapon === w.id, isStart2 = meta.startWeapon2 === w.id;
          const tags = w.tags.map(t => `<em class="tag">${TAGS[t].name}</em>`).join('');
          let actHtml = '';
          // v1.4.5 — 출발 무기 2슬롯: 카드마다 '1번 출발'과 '2번 보조'를 따로 고른다(같은 무기면 1↔2 자동 스왑)
          if (unlocked) actHtml = (isStart ? `<span class="pill on" data-badge="1">1번 출발</span>` : `<button class="btn sm" data-start="${w.id}">1번 출발</button>`) +
            (isStart2 ? `<span class="pill on" data-badge="2">2번 보조</span>` : `<button class="btn sm" data-start2="${w.id}">2번 보조</button>`);
          else if (designed) actHtml = `<button class="btn gold sm" data-craft="${w.id}">제작 ✦${w.craft}</button>`;
          else actHtml = `<span class="pill">설계도 미발견</span>`;
          return `<div class="card ${isStart || isStart2 ? 'sel' : ''} ${unlocked ? '' : 'locked'}">
            <div class="ic"><img src="${w.icon}"></div>
            <div class="body"><div class="nm">${w.name} <span style="font-size:.75em;color:#8da2a8">${w.en}</span> ${tags}</div>
              <div class="ds">평타 <b>${w.atk.name}</b> · Q <b>${w.q.name}</b>(MP ${w.q.mp}) · 교대 <b>${w.sw.name}</b><br>${w.q.desc}</div></div>
            <div class="act">${actHtml}</div></div>`;
        }).join('');
      } else {
        body = ARMORS.map(a => {
          const crafted = a.id === 'basic' ? 4 : armorCraftedCount(a.id);
          const designN = armorDesignCount(a.id);
          const hasDesign = a.id === 'basic' || designN > 0;
          const active = meta.activeArmor === a.id;
          let actHtml = '';
          if (a.id === 'basic') actHtml = active ? `<span class="pill on">착용 중</span>` : `<button class="btn sm" data-wear="basic">장착</button>`;
          else actHtml = (!active && crafted > 0 ? `<button class="btn sm" data-wear="${a.id}">장착</button>` : active ? `<span class="pill on">착용 중</span>` : '');
          const sets = a.sets.map((s, i) => `<div class="ds" style="color:${crafted >= i + 2 ? '#8ff5ea' : '#7f9298'}">${crafted >= i + 2 ? '✔ ' : '· '}${s}</div>`).join('');
          return `<div class="card ${active ? 'sel' : ''} ${hasDesign ? '' : 'locked'}" data-armor-card="${a.id}">
            <div class="ic portrait"><img src="${a.img}"></div>
            <div class="body"><div class="nm">${a.name} <span style="font-size:.75em;color:#8da2a8">${a.en}</span> <em>파츠 ${crafted}/4</em> <em>제작서 ${designN}/4</em></div>
              <div class="ds">${a.desc}</div>${sets}
              <div class="armor-parts">${armorPartCellsHtml(a)}</div></div>
            <div class="act">${actHtml}</div></div>`;
        }).join('');
      }
      el.className = 'panel';
      el.innerHTML = `<h2>🔨 대장장이 <small>기억의 파편 ✦ ${fmt(meta.ash)}</small><span class="x" data-close>✕</span></h2>
        <div class="tabs"><button class="tab ${tab === 'weapon' ? 'on' : ''}" data-tab="weapon">무기 (${meta.unlockedWeapons.length}/${WEAPONS.length})</button><button class="tab ${tab === 'armor' ? 'on' : ''}" data-tab="armor">방어구</button></div>
        <div class="sub">설계도를 기억해 오면 무기를 벼려 드리지. 방어구는 파츠별 제작서를 하나씩 모아 그 파츠만 맞춰 2·3·4세트 효과를 깨우고.</div>
        <div class="scroll">${body}</div>`;
      if (keepTop > 0) {
        const ns = el.querySelector('.scroll');
        if (ns) ns.scrollTop = keepTop;
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { const s2 = el.querySelector('.scroll'); if (s2 && Math.abs(s2.scrollTop - keepTop) > 0.5) s2.scrollTop = keepTop; });
      }
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { sfx('ui'); tab = b.dataset.tab; render(true); });
      el.querySelectorAll('[data-enh]').forEach(b => b.onclick = () => {
        const eLv = meta.enhance || 0; const cost = 20 + eLv * 15;
        if (eLv >= 5) return;
        if (meta.ash < cost) { toast('기억의 파편이 부족합니다', 1.4); return; }
        meta.ash -= cost; meta.enhance = eLv + 1; saveMeta(); sfx('q'); render(); toast('시작 무기 연마 완료! Lv ' + meta.enhance + ' (기본 공격력 +' + meta.enhance * 5 + '%)', 1.8);
      });
      el.querySelectorAll('[data-start]').forEach(b => b.onclick = () => {
        const id = b.dataset.start;
        if (meta.startWeapon2 === id) meta.startWeapon2 = meta.startWeapon;   // v1.4.5 — 2번에 있던 무기를 1번으로: 1↔2 자동 스왑
        meta.startWeapon = id; saveMeta();
        const eq = equipStartWeaponNow(meta.startWeapon, 0);   // v1.4.5 — 마을이면 지금 손의 1번 무기까지 즉시 교체
        sfx('swap'); render(); toast('1번 출발: ' + weaponById(meta.startWeapon).name + ' · 2번 보조: ' + weaponById(meta.startWeapon2).name + (eq ? ' · 지금 손에 장착' : ''), 1.7);
      });
      el.querySelectorAll('[data-start2]').forEach(b => b.onclick = () => {
        const id = b.dataset.start2;
        if (meta.startWeapon === id) meta.startWeapon = meta.startWeapon2;   // v1.4.5 — 1번에 있던 무기를 2번으로: 1↔2 자동 스왑
        meta.startWeapon2 = id; saveMeta();
        const eq = equipStartWeaponNow(meta.startWeapon2, 1);   // v1.4.5 — 마을이면 지금 손의 2번 보조 무기까지 즉시 교체
        sfx('swap'); render(); toast('2번 보조: ' + weaponById(meta.startWeapon2).name + ' · 1번 출발: ' + weaponById(meta.startWeapon).name + (eq ? ' · 지금 손에 장착' : ''), 1.7);
      });
      el.querySelectorAll('[data-craft]').forEach(b => b.onclick = () => {
        const w = weaponById(b.dataset.craft);
        if (meta.ash < w.craft) { toast('기억의 파편이 부족합니다', 1.4); return; }
        meta.ash -= w.craft; meta.unlockedWeapons.push(w.id); if (meta.startWeapon == null) meta.startWeapon = w.id;
        saveMeta(); sfx('q'); render(); toast(w.name + ' 제작 완료! 출발 무기로 선택할 수 있습니다.', 1.8);
        el.querySelector('h2 small').textContent = '기억의 파편 ✦ ' + fmt(meta.ash);
      });
      el.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { meta.activeArmor = b.dataset.wear; recalcStats(true); meta.startRelic = meta.startRelic; saveMeta(); sfx('swap'); render(); });
      el.querySelectorAll('[data-part-craft]').forEach(b => b.onclick = () => {
        const sp = b.dataset.partCraft.split(':'); const setId = sp[0], part = +sp[1];
        const a = ARMORS.find(x => x.id === setId); if (!a) return;
        if (!armorHasPartDesign(setId, part) || armorIsPartCrafted(setId, part)) return;
        if (meta.ash < a.cost) { toast('기억의 파편이 부족합니다', 1.4); return; }
        if (!craftArmorPart(setId, part)) return;
        sfx('q'); render();
        toast(a.name + ' ' + ARMOR_PARTS[part] + ' 제작 완료 (' + armorCraftedCount(setId) + '/4)', 1.8);
        el.querySelector('h2 small').textContent = '기억의 파편 ✦ ' + fmt(meta.ash);
      });
      bindClose(el);
    };
    render();
    setOverlay('panel', el);
  }

  // v1.1.0 — dungeon sanctuaries / secret chamber interactions
  function findSecretCageAt(cage) { return cage; }
  function freeSoulCage(cage) {
    if (!cage || cage.freed) return;
    cage.freed = true;
    sfx('soul_free'); flash('#4de3d2', 0.09);
    addSheetFx('fx_boss_warn_teal', cage.x, cage.y - 44, { w: 84, h: 84, add: true, life: 0.5 });
    addParticles(cage.x, cage.y - 44, 22, ['#4de3d2', '#8ff5ea', '#ffffff', '#bffcff'], { spMax: 110, spMin: 10, up: 60, g: -46, lifeMin: 0.5, lifeMax: 1.1, size: 2 });
    addFx({ type: 'ring', x: cage.x, y: cage.y - 40, r0: 6, r1: 56, life: 0.5, color: '#8ff5ea', width: 3 });
    const fr = Math.max(1, Math.round(randi(12, 18) * greedMul())); meta.ash += fr; P.fragments += fr;
    P.souls += Math.round(14 * greedMul());
    gainBloodstone(1);
    let truth = null;
    if (cage.truth != null && TRUTHS[cage.truth]) {
      truth = TRUTHS[cage.truth];
      if (!meta.truths.includes(truth.id)) meta.truths.push(truth.id);
    }
    G.v11.cages++;
    saveMeta();
    addText(cage.x, cage.y - 78, '기억의 파편 +' + fr, '#8ff5ea', 10);
    toast('청록 영혼이 해방됐다 · 기억의 파편 +' + fr + ' · 혈석 +1', 2.0);
    if (truth) addTimer(0.9, () => { if (!G.overlay && !P.dead) showDialog('해방된 과거의 기억', [truth.line], null); });
  }
  function openSecretChest(ch) {
    if (!ch || ch.opened) return;
    ch.opened = true;
    sfx('q');
    addFx({ type: 'ring', x: ch.x, y: ch.y - 20, r0: 6, r1: 46, life: 0.4, color: '#e9c46a', width: 3 });
    const items = [];
    const fr = Math.max(1, Math.round(randi(10, 16) * greedMul())); meta.ash += fr; P.fragments += fr; items.push({ kind: 'ash', n: fr });
    P.souls += Math.round(randi(12, 20) * greedMul());
    gainBloodstone(1);
    const rid = rollRelicReward(0.5);
    if (rid != null) items.push({ kind: 'relic', id: rid }); else { const n = relicDupAsh(); meta.ash += n; P.fragments += n; items.push({ kind: 'ash', n: n, dupFallback: true }); }
    saveMeta();
    panelLoot(items);
  }
  function revealActMap(act) { G.revealed = G.revealed || {}; G.revealed[act] = true; G.mapRevealT = 2.4; }
  // v1.4.7 — '기억(영혼)을 받고 지도를 밝혀 주는' 눈먼 서기관의 잔영 NPC·상호작용·렌더·스폰을 전부 제거했다.
  function openDungeonBonfire() {
    const r = G.room, bf = r.bonfire; if (!bf) return;
    const el = document.createElement('div');
    // v1.4.15 — 「마을 대장간으로 귀환」 선택지는 각 막 첫 방(idx 0 — 1-1·2-1·3-1·4-1)의 잔불에서만. 중간 안식처(idx > 0)는 안식·유물 재정비만.
    const canReturn = (r.idx === 0);
    const render = () => {
      el.className = 'panel';
      el.innerHTML = `<h2>🔥 청록 잔불 <small>SOULS ${fmt(P.souls)}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">성채 한복판에서 소리 없이 타오르는 청록 불씨. 잠시 숨을 고르면 다시 검이 무거워진다.</div>
        <div class="scroll">
          <div class="card sel"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#8ff5ea">🔥</div>
            <div class="body"><div class="nm">안식 <em>${bf.used ? '이미 잦아듦' : '체력 · MP 완전 회복'}</em></div><div class="ds">${bf.used ? '이 불씨는 이미 잦아들었다 — 다음 구간의 잔불에서 다시 쉴 수 있다.' : '체력과 MP를 가득 채우고, 검에 밴 피를 씻어 낸다.'}</div></div>
            <div class="act">${bf.used ? '<span class="pill">잦아듦</span>' : '<button class="btn primary sm" id="bf-rest">안식하기</button>'}</div></div>
          <div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#b98cff">♻</div>
            <div class="body"><div class="nm">유물 재정비 <em>${P.relics.length} / ${P.maxRelics}</em></div><div class="ds">손에 쥔 유물을 하나 버려 자리를 비울 수 있다. 불씨는 버린 기억을 삼키고 남은 것만 남긴다.</div></div>
            <div class="act"><button class="btn sm" id="bf-relics">정비</button></div></div>
          ${canReturn ? `<div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffd76a">⚒</div>
            <div class="body"><div class="nm">마을 대장간으로 귀환</div><div class="ds">잔불에 몸을 던져 폐허 마을로 돌아간다. 여정은 그대로 남는다 — 마을 오른쪽 <b>성채 관문</b>에서 이 막으로 다시 돌아올 수 있다.</div></div>
            <div class="act"><button class="btn gold sm" id="bf-village">귀환</button></div></div>` : ''}
        </div>
        <div class="btn-row"><button class="btn primary" data-close>불을 지켜보기</button></div>`;
      el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
      const rs = el.querySelector('#bf-rest'); if (rs) rs.onclick = () => {
        bf.used = true; P.hp = P.maxHp; P.mp = P.maxMp; sfx('bind');
        addFx({ type: 'ring', x: bf.x, y: bf.y - 30, r0: 10, r1: 100, life: 0.6, color: '#4de3d2', width: 4 });
        addParticles(bf.x, bf.y - 40, 20, ['#4de3d2', '#8ff5ea', '#ffffff'], { spMax: 110, up: 50, g: -30, lifeMax: 0.8 });
        toast('청록 잔불의 온기로 몸이 온전해졌다', 1.8); render();
      };
      const rl = el.querySelector('#bf-relics'); if (rl) rl.onclick = () => { sfx('ui'); openBonfireRelicPanel(); };
      const bv = el.querySelector('#bf-village'); if (bv) bv.onclick = () => { sfx('ui'); returnToVillageFromBonfire(); };
    };
    render(); setOverlay('panel', el);
  }
  function openBonfireRelicPanel() {
    const el = document.createElement('div');
    const render = () => {
      el.className = 'panel';
      el.innerHTML = `<h2>유물 재정비 <small>${P.relics.length} / ${P.maxRelics}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">버리는 즉시 사라진다. 칸이 하나 비워져 새로운 유물을 받을 수 있게 된다.</div>
        <div class="scroll">${P.relics.length ? P.relics.map((rid, i) => { const o = relicById(rid); return `<div class="card"><div class="ic"><img src="${o.icon}"></div><div class="body"><div class="nm">${o.name}</div><div class="ds">${o.desc}</div></div><div class="act"><button class="btn danger sm" data-drop="${i}">버리기</button></div></div>`; }).join('') : '<div class="sub">손에 쥔 유물이 없다.</div>'}</div>
        <div class="btn-row"><button class="btn primary" id="br-back">돌아가기</button></div>`;
      el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
      el.querySelector('#br-back').onclick = () => { sfx('ui'); openDungeonBonfire(); };
      el.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { const i = +b.dataset.drop; const nm = relicById(P.relics[i]).name; P.relics.splice(i, 1); recalcStats(); hudRenderRelics(); sfx('swap'); toast(nm + '을(를) 불씨에 삼켰다', 1.5); render(); });
    };
    render(); setOverlay('panel', el);
  }
  function returnToVillageFromBonfire() {
    closeOverlay();
    P.charging = false; P.attackAnimT = 0;
    G.fromRun = true;
    transitionTo(() => { enterVillage(false); }, 0.6);
  }
  function openGatePortal() {
    const acts = (G.checkpoint && G.checkpoint.openedActs) ? G.checkpoint.openedActs.slice() : [];
    const el = document.createElement('div');
    const render = () => {
      el.className = 'panel';
      el.innerHTML = `<h2>🚪 성채 관문 <small>SOULS ${fmt(P.souls)}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">이번 밤에 이미 발을 들인 막이라면 — 관문이 그곳으로 등을 열어 준다. 잔불로 마을에 내려와 대장간을 정비한 뒤 돌아갈 수 있다.</div>
        <div class="scroll">${[1, 2, 3, 4].map(a => {
          const opened = acts.includes(a);
          const A = ACTS[a];
          return `<div class="card ${opened ? 'sel' : 'locked'}"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(12px,2.6cqh);color:${opened ? '#8ff5ea' : '#6b7a80'}">${['', 'I', 'II', 'III', 'IV'][a]}</div>
            <div class="body"><div class="nm">[${a}막] ${A.name} ${opened ? '<em class="tag">개방</em>' : '<em>잠김</em>'}</div><div class="ds">${opened ? A.en + ' · 도달한 관문으로 즉시 복귀한다.' : '아직 이 밤에 발을 들이지 못한 막이다.'}</div></div>
            <div class="act">${opened ? `<button class="btn gold sm" data-warp="${a}">포탈 이동</button>` : '<span class="pill">봉인</span>'}</div></div>`;
        }).join('')}</div>
        <div class="btn-row"><button class="btn" data-close>돌아가기</button><button class="btn primary" id="gate-newrun">1막부터 새 회귀</button></div>`;
      el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
      el.querySelectorAll('[data-warp]').forEach(b => b.onclick = () => { const a = +b.dataset.warp; sfx('q'); closeOverlay(); P.hp = P.maxHp; transitionTo(() => enterActRoom(a, 0), 0.6); });
      const gn = el.querySelector('#gate-newrun'); if (gn) gn.onclick = () => { sfx('ui'); closeOverlay(); startRunFromGate(); };
    };
    render(); setOverlay('panel', el);
  }
  // v1.3.0 — 특수 이벤트방: ① 피의 계약 제단 · ② 도박 상인 · ④ 저주받은 보물상자
  function openEventPanel() {
    const r = G.room, ev = r.event; if (!ev || ev.used) return;
    if (ev.type === 'altar') panelBloodContract(ev);
    else if (ev.type === 'gamble') panelGamble(ev);
    else panelCursedTreasure(ev);
  }
  function panelBloodContract(ev) {
    const el = document.createElement('div');
    const cost = Math.max(1, Math.round(P.maxHp * 0.30));
    const render = () => {
      const canPay = P.hp > cost + 4;
      el.className = 'panel';
      el.innerHTML = `<h2>🩸 피의 계약 제단 <small>HP ${Math.ceil(P.hp)}/${P.maxHp}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">제단은 대가로 피를 요구한다 — 체력 <b style="color:#ff8a8a">${cost}</b>를 바치면 둘 중 하나의 계약을 맺는다. 한 번만.</div>
        <div class="scroll">
          <div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ff6a6a">⚔</div>
            <div class="body"><div class="nm">폭주의 계약 <em>이번 회차 모든 피해 +25%</em></div><div class="ds">체력 ${cost}를 바쳐 이번 회차 동안 모든 공격의 피해가 25% 강해진다.</div></div>
            <div class="act">${canPay ? '<button class="btn gold sm" data-pact="dmg">계약하기</button>' : '<span class="pill">체력 부족</span>'}</div></div>
          <div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffd76a">✦</div>
            <div class="body"><div class="nm">탐욕의 계약 <em>유물 1개 + 혈석 1</em></div><div class="ds">체력 ${cost}를 바쳐 무작위 유물 하나와 혈석 하나를 얻는다.${relicDropPool().length ? '' : ' <b style="color:#ffe9ad">(보유하지 않은 유물이 없어 기억의 파편으로 대체된다)</b>'}</div></div>
            <div class="act">${canPay ? '<button class="btn gold sm" data-pact="relic">계약하기</button>' : '<span class="pill">체력 부족</span>'}</div></div>
        </div>
        <div class="btn-row"><button class="btn" data-close>제단을 등진다</button></div>`;
      el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
      el.querySelectorAll('[data-pact]').forEach(b => b.onclick = () => {
        if (P.hp <= cost + 4 || ev.used) return;
        const kind = b.dataset.pact;
        P.hp = Math.max(1, P.hp - cost); ev.used = true; ev.last = kind;
        sfx('q'); flash('#ff4a4a', 0.12); shake(5, 0.3);
        addFx({ type: 'ring', x: ev.x, y: ev.y - 30, r0: 10, r1: 90, life: 0.5, color: '#ff4a4a', width: 5 });
        addParticles(P.x, P.y - 20, 18, ['#ff4a4a', '#ff9a9a', '#ffffff'], { spMax: 150, up: 40, lifeMax: 0.6 });
        if (kind === 'dmg') { P.pactDmg = (P.pactDmg || 1) * 1.25; toast('폭주의 계약 · 이번 회차 모든 피해 +25%', 2.0); closeOverlay(); }
        else {
          const rid = rollRelicReward(0.6);
          meta.bloodstone = (meta.bloodstone || 0) + 1;
          let dupN = 0;
          if (rid == null) { dupN = relicDupAsh(); meta.ash += dupN; P.fragments += dupN; }
          saveMeta();
          toast(rid == null ? ('탐욕의 계약 · 기억의 파편 +' + dupN + ' · 혈석 +1') : '탐욕의 계약 · 유물과 혈석 +1', 1.8);
          closeOverlay();
          if (rid != null && !applyRelic(rid)) panelRelicPick(rid, () => { });
        }
      });
    };
    render(); setOverlay('panel', el);
  }
  function panelGamble(ev) {
    const el = document.createElement('div');
    const stakes = [30, 60, 100];
    const render = (msg) => {
      const left = 2 - ev.plays;
      el.className = 'panel';
      el.innerHTML = `<h2>🎲 도박 상인 <small>SOULS ${fmt(P.souls)}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">“운은 피보다 달콤하지요.” SOULS를 걸면 주사위가 굴러간다 — 대박 · 소박 · 꽝 · 저주. 이 방에서 <b>${left}번</b> 더 걸 수 있다.</div>
        ${msg ? `<div class="card sel"><div class="body"><div class="nm">${msg.t}</div><div class="ds">${msg.d}</div></div></div>` : ''}
        <div class="scroll">${stakes.map(s => `<div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffe27a">◈</div>
          <div class="body"><div class="nm">${s} SOULS 걸기</div><div class="ds">대박 ${s * 3} · 소박 ${Math.round(s * 1.5)} · 꽝 0 · 저주(받는 피해 +10% 이번 회차)</div></div>
          <div class="act">${left > 0 && P.souls >= s ? `<button class="btn gold sm" data-stake="${s}">굴리기</button>` : `<span class="pill">${left > 0 ? 'SOULS 부족' : '오늘은 끝'}</span>`}</div></div>`).join('')}</div>
        <div class="btn-row"><button class="btn" data-close>떠난다</button></div>`;
      el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
      el.querySelectorAll('[data-stake]').forEach(b => b.onclick = () => {
        const s = +b.dataset.stake; if (ev.plays >= 2 || P.souls < s) return;
        P.souls -= s; ev.plays++;
        const r = Math.random(); let msg;
        if (r < 0.20) { const win = s * 3; P.souls += win; if (Math.random() < 0.4) { meta.bloodstone = (meta.bloodstone || 0) + 1; msg = { t: '🎉 대박!', d: 'SOULS +' + win + ' · 혈석 +1' }; } else msg = { t: '🎉 대박!', d: 'SOULS +' + win }; sfx('q'); flash('#ffe27a', 0.1); }
        else if (r < 0.45) { const win = Math.round(s * 1.5); P.souls += win; msg = { t: '소박한 수확', d: 'SOULS +' + win }; sfx('ui'); }
        else if (r < 0.80) { msg = { t: '꽝…', d: 'SOULS -' + s }; sfx('swap'); }
        else { P.curseDmg = (P.curseDmg || 0) + 0.10; msg = { t: '저주에 걸렸다!', d: 'SOULS -' + s + ' · 이번 회차 받는 피해 +10%' }; sfx('die'); flash('#d43c3c', 0.12); shake(4, 0.25); }
        ev.last = msg.t; if (ev.plays >= 2) ev.used = true;
        render(msg);
      });
    };
    render(null); setOverlay('panel', el);
  }
  function panelCursedTreasure(ev) {
    const el = document.createElement('div');
    el.className = 'panel';
    el.innerHTML = `<h2>⛓ 저주받은 보물상자 <span class="x" data-close>✕</span></h2>
      <div class="sub">상자에 감긴 쇠사슬이 붉게 맥동한다. 열면 값진 보상이 쏟아지지만 — <b style="color:#ff8a8a">저주</b>가 따라붙는다.</div>
      <div class="scroll">
        <div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ff8a8a">⛓</div>
          <div class="body"><div class="nm">저주 <em>이번 회차 한정</em></div><div class="ds">최대 체력 -15% · 받는 피해 +12% (회귀하면 사라진다)</div></div></div>
        <div class="card sel"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffe27a">✦</div>
          <div class="body"><div class="nm">보상</div><div class="ds">기억의 파편 대량 · 혈석 +2 · SOULS +60 · 유물 1개 · 설계도/제작서 1개</div></div>
          <div class="act"><button class="btn gold sm" id="ct-open">상자를 연다</button></div></div>
      </div>
      <div class="btn-row"><button class="btn" data-close>그냥 둔다</button></div>`;
    el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
    const op = el.querySelector('#ct-open'); if (op) op.onclick = () => {
      if (ev.used) return;
      ev.used = true; ev.last = 'opened';
      P.curseHpMul = (P.curseHpMul || 1) * 0.85; P.curseDmg = (P.curseDmg || 0) + 0.12; recalcStats();
      sfx('q'); flash('#d43c3c', 0.14); shake(6, 0.35);
      const act = G.room.act || 1; const items = [];
      const fr = Math.round((26 + act * 8) * greedMul()); meta.ash += fr; P.fragments += fr; items.push({ kind: 'ash', n: fr });
      P.souls += Math.round(60 * greedMul());
      gainBloodstone(2);
      const rid = rollRelicReward(0.6);
      if (rid != null) items.push({ kind: 'relic', id: rid }); else { const n = relicDupAsh(); meta.ash += n; P.fragments += n; items.push({ kind: 'ash', n: n, dupFallback: true }); }
      const lockedW = WEAPONS.filter(w => !meta.unlockedWeapons.includes(w.id) && !meta.designs.weapon.includes(w.id));
      const lockedA = lockedArmorParts();
      if (lockedW.length && (Math.random() < blueprintChance(0.5) || !lockedA.length)) { const w = choice(lockedW); meta.designs.weapon.push(w.id); items.push({ kind: 'bprint', weapon: w }); }
      else if (lockedA.length) { const bp = rollArmorPartDesignItem(); if (bp) items.push(bp); }
      saveMeta();
      panelLoot(items);
    };
    setOverlay('panel', el);
  }
  function openAltar3Panel() {
    const r = G.room, a3 = r.altar3; if (!a3 || a3.used) return;
    // v1.4.8 — 이번 판에 이미 보유한 유물(P.relics)은 제단에도 뜨지 않는다 · 남는 유물이 2종 미만이면 설계도/제작서·영혼의 잔향으로 채운다
    const pool = relicDropPool().slice(); const picks = [];
    while (picks.length < 2 && pool.length) picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    const lw = WEAPONS.filter(w => !meta.unlockedWeapons.includes(w.id) && !meta.designs.weapon.includes(w.id));
    const takenArmor = new Set();
    const armorCandidate = () => {
      const locked = lockedArmorParts().filter(x => !takenArmor.has(x.key));
      if (!locked.length) return null;
      const p = choice(locked); takenArmor.add(p.key);
      return { kind: 'bprint', armor: p.armor, part: p.part };
    };
    const armorAvailable = () => lockedArmorParts().some(x => !takenArmor.has(x.key));
    const alts = [];
    const altBprint = () => {
      const aAvail = armorAvailable();
      if (lw.length && (aAvail ? Math.random() < 0.5 : true)) return { kind: 'bprint', weapon: choice(lw) };
      const bp = armorCandidate(); if (bp) return bp;
      return { kind: 'bounty' };
    };
    while (picks.length + alts.length < 3) {
      if (alts.length === 0) alts.push(altBprint());
      else {
        // 남은 두 번째·세 번째 대체 칸: 아직 얻지 못한 다른 분야 설계도/제작서 → 영혼의 잔향
        const usedWeapon = alts.some(o => o.weapon), usedArmor = alts.some(o => o.armor);
        const armorLeft = armorAvailable();
        if (lw.length && !usedWeapon) alts.push({ kind: 'bprint', weapon: choice(lw) });
        else if (armorLeft && !usedArmor) alts.push(armorCandidate());
        else alts.push({ kind: 'bounty' });
      }
    }
    const opts = picks.map(id => ({ kind: 'relic', id })).concat(alts);
    const el = document.createElement('div');
    const render = () => {
      el.className = 'panel';
      el.innerHTML = `<h2>🗿 석판 제단 <small>SOULS ${fmt(P.souls)}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">세 갈래의 석판 중 하나에만 손을 댈 수 있다. 선택받지 못한 석판은 산산조각 난다.</div>
        <div class="scroll">${opts.map((o, i) => {
          let ic = '', title = '', desc = '';
          if (o.kind === 'relic') { const rr = RELICS[o.id]; ic = `<img src="${rr.icon}">`; title = rr.name + (rr.tags.length ? ' ' + rr.tags.map(t => '[' + TAGS[t].name + ']').join('') : ''); desc = rr.desc; }
          else if (o.kind === 'bprint') { if (o.weapon) { ic = `<img src="${o.weapon.icon}">`; title = '무기 설계도 · ' + o.weapon.name; desc = '마을 대장장이에게 가져가면 제작할 수 있다.'; } else { ic = `<img src="${o.armor.img}">`; title = '방어구 제작서 · ' + armorPartLabel(o.armor, o.part); desc = '마을 대장장이에게 가져가면 <b>' + (ARMOR_PARTS[o.part] || '') + '</b> 파츠를 만들 수 있다.'; } }
          else { ic = '✦'; title = '영혼의 잔향 · SOULS +35'; desc = '석판에 남은 영혼을 거둬 간다.'; }
          return `<div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffe9ad">${ic}</div>
            <div class="body"><div class="nm">${title}</div><div class="ds">${desc}</div></div>
            <div class="act"><button class="btn gold sm" data-pick3="${i}">택하기</button></div></div>`;
        }).join('')}</div>
        <div class="btn-row"><button class="btn" data-close>물러난다</button></div>`;
      el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
      el.querySelectorAll('[data-pick3]').forEach(b => b.onclick = () => {
        const o = opts[+b.dataset.pick3]; a3.used = true; sfx('q');
        addFx({ type: 'ring', x: a3.x, y: a3.y - 30, r0: 10, r1: 80, life: 0.5, color: '#4de3d2', width: 4 });
        if (o.kind === 'relic') {
          if (!applyRelic(o.id)) { panelRelicPick(o.id, () => { closeOverlay(); }); return; }
          toast(RELICS[o.id].name + ' 장착!', 1.6);
        } else if (o.kind === 'bprint') {
          if (o.weapon) { meta.designs.weapon.push(o.weapon.id); toast('무기 설계도 기억: ' + o.weapon.name, 1.8); }
          else { addArmorPartDesign(o.armor.id, o.part); toast('방어구 제작서 기억: ' + armorPartLabel(o.armor, o.part), 1.8); }
          saveMeta();
        } else { const n = Math.round(35 * greedMul()); P.souls += n; toast('SOULS +' + n, 1.5); }
        closeOverlay();
      });
    };
    render(); setOverlay('panel', el);
  }

  // v1.1.0 — 마을 대장간 2탭 개편: ① 제작 · 등급 승급 (영구)  ② 연마 · 혈석 각인 (현재 회차 강화)
  function panelForge(tabArg) {
    let mainTab = tabArg === 'enhance' ? 'enhance' : 'grade';
    let subTab = tabArg === 'armor' ? 'armor' : 'weapon';
    const el = document.createElement('div');
    const stars = (n) => '★'.repeat(n) + '☆'.repeat(4 - n);
    const gradeOf = (map, id) => clamp((meta.grade && meta.grade[map] && meta.grade[map][id]) || 0, 0, 3);
    // v1.4.4 — 버튼을 눌러 다시 그려도 보던 스크롤 위치를 유지한다(탭 전환 resetScroll === true 일 때만 맨 위로).
    const render = (resetScroll) => {
      const prevScrollEl = el.querySelector('.scroll');
      const keepTop = (resetScroll === true || !prevScrollEl) ? 0 : prevScrollEl.scrollTop;
      let body = '';
      if (mainTab === 'grade') {
        if (subTab === 'weapon') {
          const eLv = meta.enhance || 0; const eCost = 20 + eLv * 15;
          body = `<div class="card sel"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ffe9ad">⚒</div>
            <div class="body"><div class="nm">시작 무기 연마 <em>Lv ${eLv}/5</em></div><div class="ds">청록 모루에서 모든 무기의 기본을 다듬는다 · 기본 공격력 <b>+${eLv * 5}%</b> (연마 1회당 +5%)</div></div>
            <div class="act">${eLv >= 5 ? '<span class="pill on">최대</span>' : `<button class="btn gold sm" data-enh="1">연마 ✦${eCost}</button>`}</div></div>` +
            WEAPONS.map(w => {
              const unlocked = meta.unlockedWeapons.includes(w.id);
              const designed = meta.designs.weapon.includes(w.id);
              const isStart = meta.startWeapon === w.id, isStart2 = meta.startWeapon2 === w.id;
              const g = gradeOf('weapons', w.id); const G0 = WEAPON_GRADES[g]; const NG = WEAPON_GRADES[g + 1];
              const gc = GRADE_COST[g];
              const tags = w.tags.map(t => `<em class="tag">${TAGS[t].name}</em>`).join('');
              let actHtml = '';
              // v1.4.5 — 출발 무기 2슬롯: 카드마다 '1번 출발'과 '2번 보조'를 따로 고른다(같은 무기면 1↔2 자동 스왑)
              if (unlocked) actHtml = (isStart ? `<span class="pill on" data-badge="1">1번 출발</span>` : `<button class="btn sm" data-start="${w.id}">1번 출발</button>`) +
                (isStart2 ? `<span class="pill on" data-badge="2">2번 보조</span>` : `<button class="btn sm" data-start2="${w.id}">2번 보조</button>`);
              else if (designed) actHtml = `<button class="btn gold sm" data-craft="${w.id}">제작 ✦${w.craft}</button>`;
              else actHtml = `<span class="pill">설계도 미발견</span>`;
              const gBtn = NG ? (unlocked ? `<button class="btn gold sm" data-grade-up="${w.id}">${NG.name} 승급 ✦${gc.ash} · 혈석 ${gc.stone}</button>` : '') : '<span class="pill gold">전설 등급</span>';
              // v1.4.0 — 현재 등급의 진화 외형(T1/T2/T3) 미리보기 스트립: 현재 = 금빛 테두리, 다음 단계 = '미리보기'
              const curTier = weaponTierOfGrade(g), nextTier = weaponTierOfGrade(g + 1);
              const evoRow = [1, 2, 3].map(t => `<div class="evo-step ${t === curTier ? 'on' : ''} ${t === nextTier && nextTier > curTier ? 'next' : ''} ${t < curTier ? 'past' : ''}" data-evo-step="${t}" data-evo-weapon="${w.id}"><img src="${weaponEvoIconSrc(w.id, t)}" alt=""><span>T${t} ${WEAPON_TIERS[t].name}${t === nextTier && nextTier > curTier ? ' · 미리보기' : ''}</span></div>`).join('');
              // v1.4.2 — 현재 티어의 평타·Q·교대 진화 스킬 효과 + 다음 티어 미리보기
              const evs = (typeof WEAPON_EVO_SKILLS !== 'undefined' && WEAPON_EVO_SKILLS[w.id]) || null;
              const evoSkill = evs ? `<div class="evo-skill" data-evo-skill="${w.id}"><b>진화 스킬 T${curTier}</b> 평타 ${evs.atk[curTier - 1]} · Q ${evs.q[curTier - 1]} · 교대 ${evs.sw[curTier - 1]}</div>` +
                (nextTier > curTier ? `<div class="evo-skill next" data-evo-skill-next="${w.id}">→ T${nextTier} ${WEAPON_TIERS[nextTier].name}: 평타 ${evs.atk[nextTier - 1]} · Q ${evs.q[nextTier - 1]} · 교대 ${evs.sw[nextTier - 1]}</div>` : '') : '';
              return `<div class="card ${isStart || isStart2 ? 'sel' : ''} ${unlocked ? '' : 'locked'}" data-weapon-card="${w.id}">
                <div class="ic"><img src="${weaponEvoIconSrc(w.id, curTier)}" data-evo-icon="${w.id}"></div>
                <div class="body"><div class="nm">${w.name} <span style="font-size:.75em;color:#8da2a8">${w.en}</span> ${tags}</div>
                  <div class="ds">제작 등급 <b style="color:${['#cfd9d9', '#8fb6ff', '#c39bff', '#ffd76a'][g]}">${G0.name} ${stars(G0.stars)}</b> · 기본 공격력 <b>×${G0.atk.toFixed(2)}</b>${NG ? ` → ${NG.name} ×${NG.atk.toFixed(2)}` : ''} · 외형 <b style="color:${['#cfd9d9', '#8fb6ff', '#c39bff', '#ffd76a'][g]}">T${curTier} ${WEAPON_TIERS[curTier].name}</b>${nextTier > curTier ? ` → T${nextTier} ${WEAPON_TIERS[nextTier].name}` : ''}<br>평타 <b>${w.atk.name}</b> · Q <b>${w.q.name}</b>(MP ${w.q.mp}) · 교대 <b>${w.sw.name}</b></div>
                  <div class="evo-row">${evoRow}</div>${evoSkill}</div>
                <div class="act">${actHtml}${gBtn}</div></div>`;
            }).join('');
        } else {
          body = ARMORS.map(a => {
            const crafted = a.id === 'basic' ? 4 : armorCraftedCount(a.id);
            const designN = armorDesignCount(a.id);
            const hasDesign = a.id === 'basic' || designN > 0;
            const active = meta.activeArmor === a.id;
            const g = gradeOf('armor', a.id); const G0 = ARMOR_GRADES[g]; const NG = ARMOR_GRADES[g + 1]; const gc = GRADE_COST[g];
            let actHtml = '';
            if (a.id === 'basic') actHtml = active ? `<span class="pill on">착용 중</span>` : `<button class="btn sm" data-wear="basic">장착</button>`;
            else actHtml = (!active && crafted > 0 ? `<button class="btn sm" data-wear="${a.id}">장착</button>` : active ? `<span class="pill on">착용 중</span>` : '');
            const gBtn = NG ? `<button class="btn gold sm" data-grade-armor="${a.id}">${NG.name} 승급 ✦${gc.ash} · 혈석 ${gc.stone}</button>` : '<span class="pill gold">전설 등급</span>';
            const sets = a.sets.map((s, i) => `<div class="ds" style="color:${crafted >= i + 2 ? '#8ff5ea' : '#7f9298'}">${crafted >= i + 2 ? '✔ ' : '· '}${s}</div>`).join('');
            return `<div class="card ${active ? 'sel' : ''} ${hasDesign ? '' : 'locked'}" data-armor-card="${a.id}">
              <div class="ic portrait"><img src="${a.img}"></div>
              <div class="body"><div class="nm">${a.name} <span style="font-size:.75em;color:#8da2a8">${a.en}</span> <em>파츠 ${crafted}/4</em> <em>제작서 ${designN}/4</em> <em>${G0.name} ${stars(G0.stars)}</em></div>
                <div class="ds">${a.desc} · 제작 등급 효과 <b>체력 +${G0.hp} · 받는 피해 ×${G0.dmgMul.toFixed(2)}</b>${NG ? ` → ${NG.name} 체력 +${NG.hp} · ×${NG.dmgMul.toFixed(2)}` : ''}</div>${sets}
                <div class="armor-parts">${armorPartCellsHtml(a)}</div></div>
              <div class="act">${actHtml}${gBtn}</div></div>`;
          }).join('');
        }
      } else {
        const slot = P.cur, w = weaponById(P.weapons[slot]);
        const sh = curSharpen(w.id); const shCost = 25 + sh * 15;
        const eng = curEngrave(w.id); const hasEng = eng.length >= 2; const engCost = hasEng ? 20 : 30;
        body = `<div class="tabs"><button class="tab ${slot === 0 ? 'on' : ''}" data-enhslot="0">주무기 · ${weaponById(P.weapons[0]).name}</button><button class="tab ${slot === 1 ? 'on' : ''}" data-enhslot="1">보조무기 · ${weaponById(P.weapons[1]).name}</button></div>
          <div class="card sel"><div class="ic"><img src="${weaponIconSrc(w.id)}"></div>
            <div class="body"><div class="nm">${w.name} <em>${WEAPON_GRADES[gradeOf('weapons', w.id)].name} 등급</em> <em>외형 T${weaponTier(w.id)} ${WEAPON_TIERS[weaponTier(w.id)].name}</em> <em>날 연마 +${sh}/8</em></div>
              <div class="ds">기본 공격력 <b>×${(weaponGrade(w.id).atk * (1 + sh * 0.06)).toFixed(2)}</b> = 제작 등급 ×${weaponGrade(w.id).atk.toFixed(2)} · 날 연마 ×${(1 + sh * 0.06).toFixed(2)}<br>연마는 지금 손에 쥔 무기에만 새겨진다 — 회귀의 잿더미가 되면 사그라든다.</div>
              <div class="evo-held"><img src="${weaponEvoHeldSrc(w.id)}" alt=""><span>손에 든 외형 · T${weaponTier(w.id)} ${WEAPON_TIERS[weaponTier(w.id)].name}</span></div>
              <div class="evo-skill" data-evo-skill="${w.id}"><b>진화 스킬 T${weaponTier(w.id)}</b> 평타 ${WEAPON_EVO_SKILLS[w.id].atk[weaponTier(w.id) - 1]} · Q ${WEAPON_EVO_SKILLS[w.id].q[weaponTier(w.id) - 1]} · 교대 ${WEAPON_EVO_SKILLS[w.id].sw[weaponTier(w.id) - 1]}</div></div>
            <div class="act">${sh >= 8 ? '<span class="pill on">연마 최대</span>' : `<button class="btn gold sm" data-sharpen="1">날 연마 +${sh + 1} · SOULS ${shCost}</button>`}</div></div>
          <div class="card"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(14px,3cqh);color:#ff7a7a">◆</div>
            <div class="body"><div class="nm">혈석 각인 <em>${eng.length}/2</em></div>
              <div class="ds">${eng.length ? eng.map((k, i) => { const o = ENGRAVE_OPTS.find(x => x.key === k) || ENGRAVE_OPTS[0]; return `옵션 ${i + 1} · <b style="color:#ff9a9a">${o.name}</b> — ${o.desc}`; }).join('<br>') : '아직 새겨진 혈석이 없다. 혈석을 갈아 특수 옵션 두 줄을 새긴다.'}<br><span style="color:#8da2a8">각인은 이번 회차 동안만 이어진다 · 제작 등급은 대장간 승급 탭에서 영구히 오른다.</span></div></div>
            <div class="act"><button class="btn gold sm" data-engrave="1">${hasEng ? '각인 재련' : '혈석 각인'} · SOULS ${engCost}</button></div></div>
          <div class="sub">보유 SOULS <b style="color:#ffe27a">${fmt(P.souls)}</b> · 영혼은 성채의 적과 상자에서 모은다.</div>`;
      }
      el.className = 'panel';
      el.innerHTML = `<h2>🔨 마을 대장간 <small>✦ ${fmt(meta.ash)} · 혈석 ${fmt(meta.bloodstone || 0)} · SOULS ${fmt(P.souls)}</small><span class="x" data-close>✕</span></h2>
        <div class="tabs"><button class="tab ${mainTab === 'grade' ? 'on' : ''}" data-maintab="grade">제작 · 등급 승급 (영구)</button><button class="tab ${mainTab === 'enhance' ? 'on' : ''}" data-maintab="enhance">연마 · 혈석 각인</button></div>
        ${mainTab === 'grade' ? `<div class="tabs"><button class="tab ${subTab === 'weapon' ? 'on' : ''}" data-tab="weapon">무기 (${meta.unlockedWeapons.length}/${WEAPONS.length})</button><button class="tab ${subTab === 'armor' ? 'on' : ''}" data-tab="armor">방어구</button></div>
          <div class="sub">제작 등급은 영구히 남는다 — 죽어 다시 돌아와도 더 높은 기본 공격력·방어력으로 출발한다. 승급에는 기억의 파편과 혈석이 든다 (혈석은 비밀벽·정예 수호자·보스에게서 얻는다).</div>` : `<div class="sub">성채에서 모은 SOULS로 지금 손에 쥔 무기를 벼리고 혈석을 새긴다. 연마와 각인은 회귀의 잿더미가 되면 사라진다.</div>`}
        <div class="scroll">${body}</div>
        <div class="btn-row"><button class="btn primary" data-close>닫기</button></div>`;
      if (keepTop > 0) {
        const ns = el.querySelector('.scroll');
        if (ns) ns.scrollTop = keepTop;
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { const s2 = el.querySelector('.scroll'); if (s2 && Math.abs(s2.scrollTop - keepTop) > 0.5) s2.scrollTop = keepTop; });
      }
      el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx('ui'); closeOverlay(); });
      el.querySelectorAll('[data-maintab]').forEach(b => b.onclick = () => { sfx('ui'); mainTab = b.dataset.maintab; render(true); });
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { sfx('ui'); subTab = b.dataset.tab; render(true); });
      el.querySelectorAll('[data-enh]').forEach(b => b.onclick = () => {
        const eLv = meta.enhance || 0; const cost = 20 + eLv * 15;
        if (eLv >= 5) return;
        if (meta.ash < cost) { toast('기억의 파편이 부족합니다', 1.4); return; }
        meta.ash -= cost; meta.enhance = eLv + 1; saveMeta(); sfx('q'); render(); toast('시작 무기 연마 완료! Lv ' + meta.enhance + ' (기본 공격력 +' + meta.enhance * 5 + '%)', 1.8);
      });
      el.querySelectorAll('[data-start]').forEach(b => b.onclick = () => {
        const id = b.dataset.start;
        if (meta.startWeapon2 === id) meta.startWeapon2 = meta.startWeapon;   // v1.4.5 — 2번에 있던 무기를 1번으로: 1↔2 자동 스왑
        meta.startWeapon = id; saveMeta();
        const eq = equipStartWeaponNow(meta.startWeapon, 0);   // v1.4.5 — 마을이면 지금 손의 1번 무기까지 즉시 교체
        sfx('swap'); render(); toast('1번 출발: ' + weaponById(meta.startWeapon).name + ' · 2번 보조: ' + weaponById(meta.startWeapon2).name + (eq ? ' · 지금 손에 장착' : ''), 1.7);
      });
      el.querySelectorAll('[data-start2]').forEach(b => b.onclick = () => {
        const id = b.dataset.start2;
        if (meta.startWeapon === id) meta.startWeapon = meta.startWeapon2;   // v1.4.5 — 1번에 있던 무기를 2번으로: 1↔2 자동 스왑
        meta.startWeapon2 = id; saveMeta();
        const eq = equipStartWeaponNow(meta.startWeapon2, 1);   // v1.4.5 — 마을이면 지금 손의 2번 보조 무기까지 즉시 교체
        sfx('swap'); render(); toast('2번 보조: ' + weaponById(meta.startWeapon2).name + ' · 1번 출발: ' + weaponById(meta.startWeapon).name + (eq ? ' · 지금 손에 장착' : ''), 1.7);
      });
      el.querySelectorAll('[data-craft]').forEach(b => b.onclick = () => {
        const w = weaponById(b.dataset.craft);
        if (meta.ash < w.craft) { toast('기억의 파편이 부족합니다', 1.4); return; }
        meta.ash -= w.craft; meta.unlockedWeapons.push(w.id); if (meta.startWeapon == null) meta.startWeapon = w.id;
        saveMeta(); sfx('q'); render(); toast(w.name + ' 제작 완료! 출발 무기로 선택할 수 있습니다.', 1.8);
      });
      el.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { meta.activeArmor = b.dataset.wear; recalcStats(true); saveMeta(); sfx('swap'); render(); });
      el.querySelectorAll('[data-part-craft]').forEach(b => b.onclick = () => {
        const sp = b.dataset.partCraft.split(':'); const setId = sp[0], part = +sp[1];
        const a = ARMORS.find(x => x.id === setId); if (!a) return;
        if (!armorHasPartDesign(setId, part) || armorIsPartCrafted(setId, part)) return;
        if (meta.ash < a.cost) { toast('기억의 파편이 부족합니다', 1.4); return; }
        if (!craftArmorPart(setId, part)) return;
        sfx('q'); render();
        toast(a.name + ' ' + ARMOR_PARTS[part] + ' 제작 완료 (' + armorCraftedCount(setId) + '/4)', 1.8);
      });
      el.querySelectorAll('[data-grade-up]').forEach(b => b.onclick = () => {
        const id = b.dataset.gradeUp; const g = gradeOf('weapons', id); if (g >= 3) return;
        const c = GRADE_COST[g];
        if (meta.ash < c.ash || (meta.bloodstone || 0) < c.stone) { toast('재료가 부족합니다 (✦' + c.ash + ' · 혈석 ' + c.stone + ')', 1.6); return; }
        meta.ash -= c.ash; meta.bloodstone -= c.stone; meta.grade.weapons[id] = g + 1; saveMeta(); sfx('q'); render();
        { const t0 = weaponTierOfGrade(g), t1 = weaponTierOfGrade(g + 1);
          toast(weaponById(id).name + ' → ' + WEAPON_GRADES[g + 1].name + ' 등급 승급! 기본 공격력 ×' + WEAPON_GRADES[g + 1].atk.toFixed(2) + (t1 > t0 ? ' · 외형 T' + t1 + ' ' + WEAPON_TIERS[t1].name + ' 진화!' : ''), 2.2); }
      });
      el.querySelectorAll('[data-grade-armor]').forEach(b => b.onclick = () => {
        const id = b.dataset.gradeArmor; const g = gradeOf('armor', id); if (g >= 3) return;
        const c = GRADE_COST[g];
        if (meta.ash < c.ash || (meta.bloodstone || 0) < c.stone) { toast('재료가 부족합니다 (✦' + c.ash + ' · 혈석 ' + c.stone + ')', 1.6); return; }
        meta.ash -= c.ash; meta.bloodstone -= c.stone; meta.grade.armor[id] = g + 1; recalcStats(); saveMeta(); sfx('q'); render();
        toast((ARMORS.find(a => a.id === id) || { name: id }).name + ' → ' + ARMOR_GRADES[g + 1].name + ' 등급 승급!', 2.0);
      });
      el.querySelectorAll('[data-enhslot]').forEach(b => b.onclick = () => { const s = +b.dataset.enhslot; if (s === P.cur) return; P.cur = s; P.comboStep = 0; P.atkCd = 0; P.charging = false; sfx('swap'); render(true); });
      el.querySelectorAll('[data-sharpen]').forEach(b => b.onclick = () => {
        const w = weaponById(P.weapons[P.cur]); const sh = curSharpen(w.id); if (sh >= 8) return;
        const cost = 25 + sh * 15;
        if (P.souls < cost) { toast('SOULS가 부족합니다 (필요 ' + cost + ')', 1.5); return; }
        P.souls -= cost; P.sharpen[w.id] = sh + 1; sfx('clang'); render();
        toast(w.name + ' 날 연마 +' + (sh + 1) + ' (공격력 +' + ((sh + 1) * 6) + '%)', 1.8);
      });
      el.querySelectorAll('[data-engrave]').forEach(b => b.onclick = () => {
        const w = weaponById(P.weapons[P.cur]); const cur = curEngrave(w.id); const has = cur.length >= 2;
        const cost = has ? 20 : 30;
        if (P.souls < cost) { toast('SOULS가 부족합니다 (필요 ' + cost + ')', 1.5); return; }
        P.souls -= cost;
        const keys = ENGRAVE_OPTS.map(o => o.key); const picks = [];
        while (picks.length < 2 && keys.length) picks.push(keys.splice(Math.floor(Math.random() * keys.length), 1)[0]);
        P.engrave[w.id] = picks; sfx('q'); render();
        toast('혈석 각인 · ' + picks.map(k => ENGRAVE_OPTS.find(o => o.key === k).name).join(' / '), 2.2);
      });
    };
    render();
    setOverlay('panel', el);
  }

  // ---- v1.4.7 유물 기억하기 (도감) — 미발견은 '기억 불가'(실루엣·잠금), 발견한 유물은 파편으로 영구 해금, 해금한 유물 중 1개를 시작 유물로 ----
  function relicMemoryBody() {
    const stateOf = (i) => meta.startRelic === i ? 0 : isRelicMemoryUnlocked(i) ? 1 : isRelicDiscovered(i) ? 2 : 3;
    const order = RELICS.map((_, i) => i).sort((a, b) => stateOf(a) - stateOf(b) || a - b);
    return order.map(i => {
      const r = RELICS[i], st = stateOf(i), T = relicMemoryTierInfo(i), cost = relicMemoryCost(i);
      const tags = r.tags.map(t => `<em class="tag">${TAGS[t].name}</em>`).join('');
      const tier = `<em style="color:${T.color};border-color:${T.color}">${T.name}</em>`;
      if (st === 3) {
        return `<div class="card locked relic-card" data-relic-card="${i}" data-relic-state="undiscovered">
          <div class="ic relic-sil"><img src="${r.icon}" alt="" class="sil"><span class="lockmark">🔒</span></div>
          <div class="body"><div class="nm">？？？ <em class="lockpill">기억 불가</em></div><div class="ds">아직 얻어 본 적 없는 유물 — 한 번도 손에 넣지 못했으니 기억할 수 없다.</div></div>
          <div class="act"><span class="pill lock" data-relic-locked="${i}">기억 불가</span></div></div>`;
      }
      if (st === 2) {
        return `<div class="card relic-card" data-relic-card="${i}" data-relic-state="discovered">
          <div class="ic"><img src="${r.icon}" alt=""></div>
          <div class="body"><div class="nm">${r.name} ${tags} ${tier}</div><div class="ds">${r.desc}</div></div>
          <div class="act"><button class="btn gold sm" data-relic-unlock="${i}">기억하기 ✦${cost}</button></div></div>`;
      }
      const act = st === 0
        ? `<span class="pill on" data-relic-badge="${i}">시작 유물</span><button class="btn sm" data-relic-start="${i}">해제</button>`
        : `<button class="btn sm" data-relic-start="${i}">시작 유물로</button>`;
      return `<div class="card ${st === 0 ? 'sel' : ''} relic-card" data-relic-card="${i}" data-relic-state="${st === 0 ? 'start' : 'unlocked'}">
        <div class="ic"><img src="${r.icon}" alt=""></div>
        <div class="body"><div class="nm">${r.name} ${tags} ${tier} ${st === 1 ? '<em class="memtag">기억됨</em>' : ''}</div><div class="ds">${r.desc}</div></div>
        <div class="act">${act}</div></div>`;
    }).join('');
  }
  function bindRelicMemory(el, rerender) {
    el.querySelectorAll('[data-relic-unlock]').forEach(b => b.onclick = () => {
      const i = +b.dataset.relicUnlock;
      if (!isRelicDiscovered(i) || isRelicMemoryUnlocked(i)) return;
      const cost = relicMemoryCost(i);
      if ((meta.ash || 0) < cost) { toast('기억의 파편이 부족합니다 · ✦' + cost + ' 필요', 1.5); return; }
      if (unlockRelicMemory(i)) { sfx('q'); toast(RELICS[i].name + ' 영구 기억 완료 — 시작 유물로 고를 수 있다', 1.9); rerender(); }
    });
    el.querySelectorAll('[data-relic-start]').forEach(b => b.onclick = () => {
      const i = +b.dataset.relicStart; if (!isRelicMemoryUnlocked(i)) return;
      const was = meta.startRelic === i;
      setStartRelic(i); sfx('swap');
      toast(was ? RELICS[i].name + ' · 시작 유물 해제' : '시작 유물: ' + RELICS[i].name, 1.7);
      rerender();
    });
  }
  function scribeQuote() { return meta.regressions >= 7 ? '“…우린 이미 첫날 밤에 죽었어요. 군주가 세워 둔 인형이죠.”' : meta.regressions >= 3 ? '“…또 오셨군요. 방금 전에도 같은 말을 했던 것 같아요.”' : '“죽어 간 이들의 이름을 적고 있습니다. 같은 이름이 자꾸 늘어나요.”'; }

  // v1.4.7 — 기억의 서기관: [유물 기억하기] 탭(기본) + [기록] 탭
  function panelScribe(tab, ctx) {
    let cur = tab === 'record' ? 'record' : 'relics';
    const el = document.createElement('div');
    const render = (resetScroll) => {
      const prevScrollEl = el.querySelector('.scroll');
      const keepTop = (resetScroll === true || !prevScrollEl) ? 0 : prevScrollEl.scrollTop;   // v1.4.7 — 다시 그려도 보던 스크롤 위치 유지 (탭 전환만 맨 위)
      const discN = (meta.discoveredRelics || []).length, unlN = (meta.unlockedRelics || []).length;
      const startName = (meta.startRelic != null && RELICS[meta.startRelic]) ? RELICS[meta.startRelic].name : '없음';
      const body = cur === 'record'
        ? `<div class="scroll">
            <div class="card"><div class="body"><div class="nm">회귀 기록</div>
              <div class="ds">누적 회귀 <b>${meta.regressions}회</b> · 사망 <b>${meta.stats.deaths}회</b> · 처치 <b>${meta.stats.kills}</b> · 보스 격파 <b>${meta.stats.bossKills}</b><br>
              최고 도달 <b>${meta.stats.bestAct ? meta.stats.bestAct + '막' : '—'}</b> · 여명 도달 <b>${meta.stats.ending ? '✔ 완료' : '—'}</b> · 기억의 파편 <b class="ash">✦ ${fmt(meta.ash)}</b></div></div></div>
            <div class="card"><div class="body"><div class="nm">서기관의 관찰</div><div class="ds">${scribeQuote()}</div></div></div>
            <div class="sub" style="color:#8da2a8">· 사망하면 <b>기억의 신전</b> 제단에서 기억의 파편으로 SP를 사 스킬 트리에 바칠 수 있습니다.<br>· 얻어 본 유물은 기억의 파편으로 영구히 기억해 — 그중 하나를 시작 유물로 챙겨 갑니다.</div>
          </div>`
        : `<div class="sub">한 번이라도 손에 넣은 유물만 기억할 수 있다. 기억의 파편을 바쳐 영구히 기억하면 — 그중 <b>하나</b>를 시작 유물로 골라 성채에 들 수 있다.</div>
           <div class="scroll">${relicMemoryBody()}</div>`;
      el.className = 'panel';
      el.innerHTML = `<h2>${ctx === 'relicMemory' ? '📖 유물 기억하기' : '📖 기억의 서기관'} <small>기억의 파편 ✦ ${fmt(meta.ash)} · 발견 ${discN}/${RELICS.length} · 기억 ${unlN}/${RELICS.length} · 시작 유물 ${startName}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">${scribeQuote()}</div>
        <div class="tabs">
          <button class="tab ${cur === 'relics' ? 'on' : ''}" data-scribe-tab="relics">유물 기억하기</button>
          <button class="tab ${cur === 'record' ? 'on' : ''}" data-scribe-tab="record">기록</button>
        </div>
        ${body}
        <div class="btn-row"><button class="btn primary" data-close>닫기</button></div>`;
      if (keepTop > 0) {
        const ns = el.querySelector('.scroll'); if (ns) ns.scrollTop = keepTop;
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { const s2 = el.querySelector('.scroll'); if (s2 && Math.abs(s2.scrollTop - keepTop) > 0.5) s2.scrollTop = keepTop; });
      }
      el.querySelectorAll('[data-scribe-tab]').forEach(b => b.onclick = () => { sfx('ui'); cur = b.dataset.scribeTab; render(true); });
      bindRelicMemory(el, render);
      bindClose(el);
    };
    render(); setOverlay('panel', el);
  }

  // v1.4.7 — 약탈자 상인: 기억의 서기관과 같은 '유물 기억하기' 규칙(미발견 기억 불가 · 발견 해금 · 시작 유물 1개)
  function panelMerchant(signature) {
    const el = document.createElement('div');
    const render = () => {
      const prevScrollEl = el.querySelector('.scroll');
      const keepTop = (prevScrollEl ? prevScrollEl.scrollTop : 0);
      el.className = 'panel';
      el.innerHTML = `<h2>🎒 약탈자 상인 <small>기억의 파편 ✦ ${fmt(meta.ash)}</small><span class="x" data-close>✕</span></h2>
        <div class="sub">“유물은 태그를 맞춰야 빌드가 터져요. 얻어 본 유물만 기억해서 시작 유물 한 자리로 챙겨 가요.”</div>
        <div class="scroll">${relicMemoryBody()}</div>
        <div class="btn-row"><button class="btn primary" data-close>닫기</button></div>`;
      if (keepTop > 0) {
        const ns = el.querySelector('.scroll'); if (ns) ns.scrollTop = keepTop;
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { const s2 = el.querySelector('.scroll'); if (s2 && Math.abs(s2.scrollTop - keepTop) > 0.5) s2.scrollTop = keepTop; });
      }
      bindRelicMemory(el, render);
      bindClose(el);
    };
    render(); setOverlay('panel', el);
  }

  // ============================================================
  //  v1.4.0 — 기억의 제단: 스토리 5갈래 × 6단 스킬 트리 (50노드) + 기억의 파편 → SP 구매 → 투자 → 초기화 환급
  //  v1.4.1 — (1) 모달을 화면 거의 전체(98% × 97%)로 키우고 상·하단 바를 슬림하게 정리해 트리 캔버스 면적을 최대화,
  //             (2) 뷰의 실제 크기에서 셀·노드 크기를 계산하는 자동 맞춤(fit) 뷰 — 열자마자 중심 핵 + 5갈래 × 6단 50노드가 한눈에,
  //             (3) 갈래 컬러 배지 고정 표시 · 노드/레벨 배지 확대 · 해금 가능(빛나는 테두리) vs 잠김 대비 강화.
  //  · 드래그(팬) · 휠/＋－(줌 0.7~1.6) · ⤢(전체 보기)로 탐색하고, 노드를 탭하면 하단 상세에서 강화한다.
  //  · 90도 회전 화면에서도 rotateDelta 로 팬·탭이 그대로 동작한다. (하단 '닫기' = 상호작용 키)
  // ============================================================
  function panelAltar() {
    const el = document.createElement('div');
    let sel = (G.stAltarSel && SKILL_TREE_NODE[G.stAltarSel]) ? G.stAltarSel : null;
    if (!sel) { const firstAvail = SKILL_TREE.nodes.find(n => skUnlocked(n.id) && sk(n.id) < n.max); sel = (firstAvail || SKILL_TREE.nodes[0]).id; }
    const pan = { x: 0, y: 0, zoom: 1 };
    let ac = null, suppressClickUntil = 0, resizeT = 0;
    const COLS = SKILL_TREE.grid.cols, ROWS = SKILL_TREE.grid.rows;   // 19 cols × 7 rows (row 0 = core; the branch badge band sits above the svg)
    const svgX = c => (c + 0.5).toFixed(3), svgY = r => (r + 1.5).toFixed(3);
    const ZMIN = 0.7, ZMAX = 1.6;

    // v1.4.1 — 자동 맞춤: 뷰의 실제 크기에서 셀 폭/높이 · 노드 크기 · 갈래 배지 밴드를 계산해 19×7 트리 전체가 zoom 1 에 꼭 들어오게 한다.
    const fitWorld = () => {
      const view = el.querySelector('#st-view'), world = el.querySelector('#st-world'); if (!view || !world) return false;
      const vw = view.clientWidth, vh = view.clientHeight; if (vw < 40 || vh < 40) return false;
      const padX = Math.round(clamp(vw * 0.006, 3, 8)), padY = Math.round(clamp(vh * 0.012, 3, 8));
      const bh = Math.round(clamp(vh * 0.095, 18, 36));                  // 갈래 배지 밴드 높이
      const cw = (vw - padX * 2) / COLS, ch = (vh - bh - padY * 2) / ROWS;
      const n = Math.floor(clamp(Math.min(cw * 0.80, ch * 0.72), 16, 64));
      const st = world.style;
      st.setProperty('--stcw', cw.toFixed(2) + 'px'); st.setProperty('--stch', ch.toFixed(2) + 'px');
      st.setProperty('--stn', n + 'px'); st.setProperty('--stbh', bh + 'px');
      st.setProperty('--stpx', padX + 'px'); st.setProperty('--stpy', padY + 'px');
      st.setProperty('--stg', Math.round(n * 0.50) + 'px');                       // 일반 노드 글리프
      st.setProperty('--stgaw', Math.round(n * 0.60) + 'px');                     // 각성 노드 글리프
      st.setProperty('--stlv', Math.max(8, Math.round(n * 0.27)) + 'px');         // 레벨 배지 글자
      st.setProperty('--stbf', Math.round(clamp(Math.min(cw * 0.30, bh * 0.54), 9, 17)) + 'px');   // 갈래 배지 글자
      st.setProperty('--stcf', Math.round(clamp(Math.min(cw * 0.40, bh * 0.62), 12, 22)) + 'px');  // 중심 핵 글리프
      st.setProperty('--stnm', Math.round(clamp(Math.min(cw * 0.22, bh * 0.38), 8, 12)) + 'px');   // 중심 핵 이름
      world.dataset.fit = [Math.round(cw), Math.round(ch), n, bh, padX, padY].join(',');
      el.classList.toggle('st-narrow', vw < 640);
      return true;
    };

    const applyPan = (view, world) => {
      if (!view || !world) return;
      const vw = view.clientWidth, vh = view.clientHeight, ww = world.offsetWidth * pan.zoom, wh = world.offsetHeight * pan.zoom;
      if (vw <= 0 || ww <= 0) return;
      // clamp: allow a little overscroll but never lose the tree
      const minX = Math.min(0, vw - ww) - 16, maxX = Math.max(0, vw - ww) + 16;
      const minY = Math.min(0, vh - wh) - 16, maxY = Math.max(0, vh - wh) + 16;
      pan.x = clamp(pan.x, minX, maxX); pan.y = clamp(pan.y, minY, maxY);
      world.style.transform = 'translate(' + pan.x.toFixed(1) + 'px,' + pan.y.toFixed(1) + 'px) scale(' + pan.zoom.toFixed(3) + ')';
      view.dataset.panX = pan.x.toFixed(1); view.dataset.panY = pan.y.toFixed(1); view.dataset.zoom = pan.zoom.toFixed(2);
    };

    const render = () => {
      if (ac) ac.abort(); ac = new AbortController(); const sig = ac.signal;
      const nSel = SKILL_TREE_NODE[sel] || SKILL_TREE.nodes[0];
      const sp = meta.sp || 0, invSp = skInvestedSp(), invCnt = skInvestedCount(), buyCost = skNextSpCost();
      // --- edges (node → prerequisite) + core rays + cross chains
      const edgeSvg = [];
      const coreCol = SKILL_TREE.core.col;
      for (const br of SKILL_TREE.branches) {
        const t1 = SKILL_TREE.nodes.find(n => n.branch === br.id && n.tier === 1);
        if (t1) edgeSvg.push(`<line x1="${svgX(coreCol)}" y1="${svgY(-1)}" x2="${svgX(t1.col)}" y2="${svgY(t1.row)}" stroke="${br.color}" stroke-opacity=".55" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`);
      }
      for (const n of SKILL_TREE.nodes) {
        for (const r of (n.req || [])) {
          const rn = SKILL_TREE_NODE[r]; if (!rn) continue;
          const on = skOwned(n.id) && skOwned(r), cross = rn.branch !== n.branch;
          const col = on ? n.color : (cross ? '#6a5a8a' : '#3d505d');
          edgeSvg.push(`<line class="st-edge ${on ? 'owned' : ''} ${cross ? 'cross' : ''}" data-edge="${n.id}|${r}" x1="${svgX(rn.col)}" y1="${svgY(rn.row)}" x2="${svgX(n.col)}" y2="${svgY(n.row)}" stroke="${col}" stroke-width="${on ? 2.2 : 1.3}" ${cross ? 'stroke-dasharray="4 3"' : ''} vector-effect="non-scaling-stroke"/>`);
        }
      }
      for (const ch of SKILL_TREE.chains) {
        const a = SKILL_TREE_NODE[ch[0]], b = SKILL_TREE_NODE[ch[1]]; if (!a || !b) continue;
        const on = skOwned(a.id) && skOwned(b.id);
        edgeSvg.push(`<line class="st-edge chain ${on ? 'owned' : ''}" data-chain="${ch[0]}|${ch[1]}" x1="${svgX(a.col)}" y1="${svgY(a.row)}" x2="${svgX(b.col)}" y2="${svgY(b.row)}" stroke="${on ? '#c9b6ff' : '#4f4a60'}" stroke-width="${on ? 2.2 : 1.4}" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>`);
      }
      // --- branch badges (fixed at the top of each branch: 3-column pill in the branch colour)
      const badgeHtml = SKILL_TREE.branches.map((b, bi) => `<div class="st-badge" data-branch-badge="${b.id}" style="--bc:${b.color};--bgl:${b.color}40;--bgs:${b.color}12;left:calc(${bi * 4} * var(--stcw) + 2px);width:calc(3 * var(--stcw) - 4px)" title="${b.sub} · ${b.theme}"><span class="bg">${b.glyph}</span><span class="bn">${b.name}</span></div>`).join('');
      // --- nodes
      const nodeHtml = SKILL_TREE.nodes.map(n => {
        const lv = sk(n.id), unlocked = skUnlocked(n.id), owned = lv > 0, maxed = lv >= n.max;
        const state = maxed ? 'maxed' : owned ? 'owned' : unlocked ? 'available' : 'locked';
        const br = SKILL_TREE.branches[n.bi];
        return `<button type="button" class="st-node ${state} ${n.awaken ? 'awaken' : ''} ${n.id === sel ? 'sel' : ''}" data-node="${n.id}" data-state="${state}" data-lv="${lv}" data-max="${n.max}" data-sp="${n.sp}" data-tier="${n.tier}" data-branch="${n.branch}" style="left:calc(${n.col} * var(--stcw) + (var(--stcw) - var(--stn)) / 2);top:calc(var(--stbh) + ${n.row + 1} * var(--stch) + (var(--stch) - var(--stn)) / 2);--bc:${br.color}"><span class="g">${n.glyph}</span><span class="lv">${lv}/${n.max}</span></button>`;
      }).join('');
      const coreHtml = `<div class="st-core" style="left:calc(${coreCol} * var(--stcw) + var(--stcw) / 2);top:calc(var(--stbh) + 0.5 * var(--stch))"><span class="g">${SKILL_TREE.core.glyph}</span><span class="nm">${SKILL_TREE.core.name}</span></div>`;
      // --- detail panel for the selected node
      const br = SKILL_TREE.branches[nSel.bi];
      const lv = sk(nSel.id), unlocked = skUnlocked(nSel.id), maxed = lv >= nSel.max, canUp = skCanInvest(nSel.id);
      let stateTxt;
      if (maxed) stateTxt = '최대 레벨 달성';
      else if (!unlocked) {
        const names = (nSel.req || []).map(r => (SKILL_TREE_NODE[r] || {}).name || r).join(' 또는 ');
        stateTxt = (nSel.awaken ? '선행 「' + names + '」을 최대로 올려야 각성한다' : '선행 노드 필요: ' + names);
      } else if (sp < nSel.sp) stateTxt = 'SP 부족 — 보유 ' + sp + ' · 필요 ' + nSel.sp + ' (기억의 파편으로 SP를 구매하세요)';
      else stateTxt = '투자 가능 — SP ' + nSel.sp + ' 소비';
      const nextLvTxt = maxed ? '' : `<span class="st-next">· 다음 레벨: Lv ${lv + 1} / ${nSel.max}</span>`;
      const detail = `<div class="st-dglyph" style="--bc:${br.color}">${nSel.glyph}</div>
        <div class="st-dbody">
          <div class="st-dname">${nSel.name} <em>T${nSel.tier} · ${br.name}</em> <span class="st-lvbig">Lv ${lv}/${nSel.max}</span>${nSel.awaken ? ' <em class="aw">최종 각성</em>' : ''}</div>
          <div class="st-ddesc">${nSel.desc}${nSel.req && nSel.req.length ? ` <span class="st-req">· 선행: ${nSel.req.map(r => (SKILL_TREE_NODE[r] || {}).name || r).join(' 또는 ')}</span>` : ''} ${nextLvTxt} <span class="st-dstate ${canUp ? 'ok' : ''}">· ${stateTxt}</span></div>
        </div>
        <div class="st-dact"><button type="button" class="btn gold sm" id="st-up" data-invest="${nSel.id}" ${canUp ? '' : 'disabled'}>강화 · SP ${nSel.sp}</button></div>`;
      el.className = 'panel skill-panel temple-bg';
      el.innerHTML = `<div class="st-head">
          <h2>🌊 기억의 제단 <small>회귀의 낙인</small></h2>
          <div class="st-stat">기억의 파편 ✦ ${fmt(meta.ash)} · 보유 SP <b id="st-sp">${sp}</b> · 투자 <b id="st-inv">${invSp}</b> <span class="st-cnt">(${invCnt}노드)</span></div>
          <div class="st-buyrow">
            <button type="button" class="btn gold sm" id="st-buy" data-spbuy="1">SP 구매 ✦${buyCost}</button>
            <button type="button" class="btn sm" id="st-buymax" data-spbuy="max">연속 구매</button>
            <button type="button" class="btn sm" id="st-relicmem" title="유물 기억하기">📖 유물 기억</button>
          </div>
          <div class="st-zoom"><button type="button" class="st-zoombtn" data-zoom="1" title="확대">＋</button><button type="button" class="st-zoombtn" data-zoom="-1" title="축소">－</button><button type="button" class="st-zoombtn fit" data-zoom="fit" title="전체 보기">⤢</button></div>
          <span class="st-hint">드래그 이동 · 노드 탭 선택</span>
          <span class="x" data-close>✕</span>
        </div>
        <div class="st-view" id="st-view" data-pan-x="${pan.x.toFixed(1)}" data-pan-y="${pan.y.toFixed(1)}" data-zoom="${pan.zoom.toFixed(2)}">
          <div class="st-world" id="st-world">
            <div class="st-legend" id="st-legend">${badgeHtml}</div>
            <svg class="st-edges" viewBox="0 0 ${COLS} ${ROWS}" preserveAspectRatio="none">${edgeSvg.join('')}</svg>
            ${coreHtml}${nodeHtml}
          </div>
        </div>
        <div class="st-bottom">
          <div class="st-detail" id="st-detail" data-sel-node="${nSel.id}">${detail}</div>
          <div class="st-actions">
            <button type="button" class="btn sm danger" id="st-reset" data-reset="1" ${invSp > 0 ? '' : 'disabled'}>초기화 · RESET${invSp > 0 ? ' (SP ' + invSp + ' 환급)' : ''}</button>
            <button type="button" class="btn primary" data-close>제단에서 물러나기 (닫기)</button>
          </div>
        </div>`;

      const view = el.querySelector('#st-view'), world = el.querySelector('#st-world');
      if (fitWorld()) applyPan(view, world);
      window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (fitWorld()) applyPan(view, world); }, 90); }, { signal: sig });

      // ---- pointer drag pan (rotation-aware: works in landscape and the 90° rotated portrait frame)
      let drag = null;
      view.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.st-zoom')) return;
        drag = { id: e.pointerId, lx: e.clientX, ly: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
      }, { signal: sig });
      window.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
        drag.moved = true;
        const dd = rotateDelta(e.clientX - drag.lx, e.clientY - drag.ly);
        pan.x += dd.x; pan.y += dd.y; drag.lx = e.clientX; drag.ly = e.clientY;
        applyPan(view, world); e.preventDefault();
      }, { passive: false, signal: sig });
      const endDrag = (e) => { if (!drag || (e && e.pointerId !== drag.id)) return; if (drag.moved) suppressClickUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 90; drag = null; };
      window.addEventListener('pointerup', endDrag, { signal: sig });
      window.addEventListener('pointercancel', endDrag, { signal: sig });
      view.addEventListener('click', (e) => {
        if ((typeof performance !== 'undefined' ? performance.now() : Date.now()) < suppressClickUntil) { e.stopPropagation(); e.preventDefault(); return; }
        const nb = e.target.closest ? e.target.closest('.st-node') : null;
        if (nb && nb.dataset.node) { sel = nb.dataset.node; G.stAltarSel = sel; sfx('ui'); render(); }
      }, { signal: sig });
      // zoom around the view centre (wheel on desktop / ＋－ buttons) + ⤢ back to the one-glance fit view
      const applyZoom = (z1) => {
        const z0 = pan.zoom; z1 = clamp(z1, ZMIN, ZMAX); if (Math.abs(z1 - z0) < 1e-4) return false;
        const mx = view.clientWidth / 2, my = view.clientHeight / 2;
        pan.x = mx - (mx - pan.x) * (z1 / z0); pan.y = my - (my - pan.y) * (z1 / z0); pan.zoom = z1;
        applyPan(view, world); return true;
      };
      view.addEventListener('wheel', (e) => {
        e.preventDefault();
        applyZoom(pan.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
      }, { passive: false, signal: sig });
      el.querySelectorAll('.st-zoombtn').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.zoom === 'fit') { pan.zoom = 1; pan.x = 0; pan.y = 0; applyPan(view, world); sfx('ui'); return; }
        if (applyZoom(pan.zoom * (b.dataset.zoom === '1' ? 1.15 : 1 / 1.15))) sfx('ui');
      }, { signal: sig }));

      // ---- actions
      const onBuy = (n) => {
        const bought = skBuySp(n);
        if (bought <= 0) { toast('기억의 파편이 부족합니다 (SP ' + skNextSpCost() + ' ✦ 필요)', 1.5); return; }
        sfx('q'); toast('스킬 포인트(SP) +' + bought + ' 구매 — 보유 SP ' + (meta.sp || 0), 1.6); render();
      };
      const buyBtn = el.querySelector('#st-buy'); if (buyBtn) buyBtn.addEventListener('click', () => onBuy(1), { signal: sig });
      const rmBtn = el.querySelector('#st-relicmem'); if (rmBtn) rmBtn.addEventListener('click', () => { sfx('ui'); openPanel('relicMemory'); }, { signal: sig });
      const buyMax = el.querySelector('#st-buymax'); if (buyMax) buyMax.addEventListener('click', () => onBuy(50), { signal: sig });
      const upBtn = el.querySelector('#st-up'); if (upBtn) upBtn.addEventListener('click', () => {
        if (!skCanInvest(sel)) { sfx('ui'); return; }
        const n = SKILL_TREE_NODE[sel];
        if (skInvest(sel)) {
          sfx('q'); addFx({ type: 'ring', x: P.x, y: P.y - 20, r0: 10, r1: 70, life: 0.5, color: '#4de3d2', width: 4 });
          if (sk(sel) >= n.max) toast('「' + n.name + '」 최대 레벨 달성!', 1.5);
          render();
        }
      }, { signal: sig });
      const rsBtn = el.querySelector('#st-reset'); if (rsBtn) rsBtn.addEventListener('click', () => {
        const refund = skReset();
        if (refund <= 0) return;
        sfx('swap'); toast('스킬 초기화 완료 — 투자했던 SP ' + refund + ' 전액 환급 (보유 SP ' + (meta.sp || 0) + ')', 2.2);
        addFx({ type: 'ring', x: P.x, y: P.y - 20, r0: 10, r1: 90, life: 0.5, color: '#b98cff', width: 4 });
        render();
      }, { signal: sig });
      el.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { sfx('ui'); closeOverlay(); }, { signal: sig }));
    };
    render(); setOverlay('panel', el);
    // the panel is laid out only after it joins #overlay — size the cells to the live view and centre the fitted tree then
    const kickFit = () => { const v = el.querySelector('#st-view'), w = el.querySelector('#st-world'); if (v && w) { if (fitWorld()) applyPan(v, w); } };
    kickFit(); setTimeout(kickFit, 0); setTimeout(kickFit, 100);
  }

  // ---------- chest / loot / relic replace ----------
  function openChest() {
    const c = G.room.chest; if (!c || c.opened) return;
    c.opened = true;
    const items = [];
    // fragments & souls
    const fr = Math.max(1, Math.round(randi(8, 16) * greedMul())); meta.ash += fr; P.fragments += fr; items.push({ kind: 'ash', n: fr });
    P.souls += Math.round(randi(10, 20) * greedMul());
    // relic: 60% (unlocked pool) else maybe new
    if (Math.random() < 0.72) {
      const rid = rollRelicReward(0.38);
      if (rid != null) items.push({ kind: 'relic', id: rid }); else { const n = relicDupAsh(); meta.ash += n; P.fragments += n; items.push({ kind: 'ash', n: n, dupFallback: true }); }
    }
    // blueprint
    const lockedW = WEAPONS.filter(w => !meta.unlockedWeapons.includes(w.id) && !meta.designs.weapon.includes(w.id));
    const lockedA = lockedArmorParts();
    if (lockedW.length && Math.random() < blueprintChance(0.6)) {
      const w = choice(lockedW); meta.designs.weapon.push(w.id); items.push({ kind: 'bprint', weapon: w });
    } else if (lockedA.length && Math.random() < 0.75) {
      const bp = rollArmorPartDesignItem(); if (bp) items.push(bp);
    } else {
      const f2 = randi(6, 12); meta.ash += f2; items.push({ kind: 'ash', n: f2 });
    }
    // consumable ember chance (once per run, only if slots < 8)
    if (!hasRelic(25) && meta.passives.slot7 && Math.random() < 0.45) items.push({ kind: 'consumable' });
    saveMeta();
    addFx({ type: 'ring', x: c.x, y: c.y - 18, r0: 6, r1: 44, life: 0.4, color: '#e9c46a', width: 3 });
    sfx('q');
    panelLoot(items);
  }

  function applyRelic(rid) {
    if (hasRelic(rid)) return false;
    discoverRelic(rid);   // v1.4.7 — 손에 넣은 유물은 슬롯 여유와 무관하게 '발견'으로 영구 기록된다
    if (P.relics.length >= P.maxRelics) return false;
    P.relics.push(rid); if (rid === 25) { } recalcStats(); hudRenderRelics(); return true;
  }
  function panelLoot(items, startIdx) {
    const el = document.createElement('div');
    const state = { items, idx: startIdx || 0 };
    const render = () => {
      const it = state.items[state.idx];
      if (!it) { closeOverlay(); return; }
      setOverlay('panel', el);
      let ic = '', title = '', desc = '', btns = '';
      if (it.kind === 'ash') { ic = '✦'; title = '기억의 파편 +' + it.n; desc = '회귀해도 사라지지 않는 기억의 조각. 기억의 제단·대장장이·상인에게 쓰인다.'; btns = '<button class="btn primary" id="loot-ok">줍기</button>'; }
      else if (it.kind === 'relic') {
        const r = RELICS[it.id];
        ic = `<img src="${r.icon}">`; title = r.name + (r.tags.length ? ' ' + r.tags.map(t => '[' + TAGS[t].name + ']').join('') : '');
        desc = r.desc; btns = '<button class="btn primary" id="loot-ok">장착하기</button>';
      } else if (it.kind === 'bprint') {
        if (it.weapon) { ic = `<img src="${it.weapon.icon}">`; title = '무기 설계도 · ' + it.weapon.name; desc = '기억했다! 폐허 마을 <b>대장장이</b>에게 가면 ✦' + it.weapon.craft + '에 제작할 수 있다.'; }
        else { ic = `<img src="${it.armor.img}">`; title = '방어구 제작서 · ' + armorPartLabel(it.armor, it.part); desc = '기억했다! 폐허 마을 <b>대장장이</b>에게 가면 <b>' + (ARMOR_PARTS[it.part] || '') + '</b> 파츠를 ✦' + it.armor.cost + '에 제작할 수 있다.'; }
        btns = '<button class="btn primary" id="loot-ok">기억하기</button>';
      } else if (it.kind === 'consumable') {
        ic = `<img src="${RELICS[16].icon}">`; title = '기억의 잔불 (소모품 유물)'; desc = '1삶에 1회 한정 · 유물 슬롯 <b>+1칸</b> 개방 (최대 8칸). 슬롯이 가득 차도 이 유물은 한 칸을 열고 들어간다.';
        btns = '<button class="btn primary" id="loot-ok">유물 슬롯 확장 (+1칸)</button>';
      }
      el.className = 'panel';
      el.innerHTML = `<h2>전리품 <small>${state.idx + 1} / ${state.items.length}</small></h2>
        <div class="card sel"><div class="ic" style="display:flex;align-items:center;justify-content:center;font-size:max(16px,3.4cqh);color:#ffe9ad">${ic}</div>
        <div class="body"><div class="nm">${title}</div><div class="ds">${desc}</div></div></div>
        <div class="btn-row">${btns}</div>`;
      $('loot-ok').onclick = () => onLootOk(it, state, render);
    };
    setOverlay('panel', el); render();
  }
  function onLootOk(it, state, render) {
    sfx('q');
    if (it.kind === 'ash') { /* already added */ }
    else if (it.kind === 'relic') {
      if (applyRelic(it.id)) { toast(RELICS[it.id].name + ' 장착!', 1.4); }
      else { panelRelicPick(it.id, () => { panelLoot(state.items, state.idx + 1); }); return; }
    } else if (it.kind === 'consumable') {
      P.relics.push(25); recalcStats(); hudRenderRelics(); toast('유물 슬롯 +1칸 개방! (최대 8칸)', 1.6);
    } else if (it.kind === 'bprint') { toast('기억했다! 마을 대장장이에게 가보자.', 1.6); }
    state.idx++; render();
  }
  function panelRelicPick(newId, onDone) {
    const r = RELICS[newId];
    const el = document.createElement('div');
    const finish = () => { sfx('swap'); closeOverlay(); if (onDone) onDone(); };
    const render = () => {
      el.className = 'panel';
      el.innerHTML = `<h2>유물 슬롯이 가득 찼다 <small>${P.relics.length} / ${P.maxRelics}</small></h2>
        <div class="sub">새 유물 <b style="color:#8ff5ea">${r.name}</b> — ${r.desc}<br>어느 유물을 버리고 교체할까요?</div>
        <div class="scroll">${P.relics.map((rid, i) => {
        const o = relicById(rid);
        return `<div class="card"><div class="ic"><img src="${o.icon}"></div><div class="body"><div class="nm">${o.name}</div><div class="ds">${o.desc}</div></div><div class="act"><button class="btn danger sm" data-rep="${i}">버리기</button></div></div>`;
      }).join('')}</div>
        <div class="btn-row"><button class="btn" id="rp-skip">새 유물 포기</button></div>`;
      el.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => {
        const i = +b.dataset.rep; P.relics.splice(i, 1); P.relics.push(newId); discoverRelic(newId); recalcStats(); hudRenderRelics(); saveMeta(); toast('유물 교체 완료!', 1.4); finish();
      });
      $('rp-skip').onclick = () => finish();
    };
    setOverlay('panel', el); render();
  }

  // ---------- boss rewards ----------
  function bossRewards() {
    const act = G.room.act || 1;
    const items = [];
    const fr = Math.round((25 + act * 10) * greedMul()); meta.ash += fr; P.fragments += fr; items.push({ kind: 'ash', n: fr });
    const lockedW = WEAPONS.filter(w => !meta.unlockedWeapons.includes(w.id) && !meta.designs.weapon.includes(w.id));
    const lockedA = lockedArmorParts();
    // guaranteed blueprint
    if (lockedW.length && (act % 2 === 1 || Math.random() < blueprintChance(0.5) || !lockedA.length)) { const w = choice(lockedW); meta.designs.weapon.push(w.id); items.push({ kind: 'bprint', weapon: w }); }
    else if (lockedA.length) { const bp = rollArmorPartDesignItem(); if (bp) items.push(bp); }
    // relic
    const rid = rollRelicReward(0.5);
    if (rid != null) items.push({ kind: 'relic', id: rid }); else { const n = relicDupAsh(); meta.ash += n; P.fragments += n; items.push({ kind: 'ash', n: n, dupFallback: true }); }
    // open exit
    G.room.exitOpen = true;
    saveMeta();
    P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.25));
    panelLoot(items);
    setTimeout(() => { if (!G.overlay && G.scene === 'boss') toast('오른쪽 <b>여명의 문</b>으로 진행하세요', 2.4); }, 100);
  }

  // ---------- v1.3.0 중간 보스 보상 ----------
  function midBossRewards() {
    const act = G.room.act || 1;
    const items = [];
    const fr = Math.round((16 + act * 9) * greedMul()); meta.ash += fr; P.fragments += fr; items.push({ kind: 'ash', n: fr });
    gainBloodstone(2);
    P.souls += Math.round((30 + act * 8) * greedMul());
    const rid = rollRelicReward(0.5);
    if (rid != null) items.push({ kind: 'relic', id: rid }); else { const n = relicDupAsh(); meta.ash += n; P.fragments += n; items.push({ kind: 'ash', n: n, dupFallback: true }); }
    const lockedW = WEAPONS.filter(w => !meta.unlockedWeapons.includes(w.id) && !meta.designs.weapon.includes(w.id));
    const lockedA = lockedArmorParts();
    if (Math.random() < 0.35) {
      if (lockedW.length && Math.random() < blueprintChance(0.5)) { const w = choice(lockedW); meta.designs.weapon.push(w.id); items.push({ kind: 'bprint', weapon: w }); }
      else if (lockedA.length) { const bp = rollArmorPartDesignItem(); if (bp) items.push(bp); }
    }
    G.room.exitOpen = true;
    saveMeta();
    P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.18));
    panelLoot(items);
    setTimeout(() => { if (!G.overlay && G.room && G.room.kind === 'midboss') toast('중간 보스 격파 · 오른쪽 문으로 진행하세요', 2.2); }, 100);
  }

  // ---------- ending ----------
  function enterEnding() {
    G.scene = 'ending'; hudShow(false); $('bossbar').classList.add('hidden'); setBgm('village');
    meta.stats.ending = true; meta.regressions++; saveMeta();
    clearRoom(); G.room = null;
    const el = document.createElement('div');
    el.className = 'screen';
    el.style.background = 'radial-gradient(ellipse at 50% 30%, #f7e8c0 0%, #d9b98a 14%, #3a4a5c 34%, #0a1620 70%, #04070c 100%)';
    el.innerHTML = `<div class="ending-title">🌅 여명</div>
      <div class="ending-body">${ENDING_TEXT}</div>
      <div class="btn-row" style="margin-top:1.4cqh"><button class="btn primary" id="end-ok">폐허 마을로 돌아가기</button></div>`;
    setOverlay('ending', el);
    $('end-ok').onclick = () => { closeOverlay(); startRun(); transitionTo(() => enterVillage(false), 0.6); };
  }

  // ---------------------------------------------------------- main loop
  let lastT = 0, acc = 0;
  function loop(now) {
    const dtRaw = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    try {
      if (G.paused) { }
      else update(dtRaw);
      render();
    } catch (err) { console.error(err); }
    requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------- input binding
  function bindInput() {
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      keys[e.code] = true;
      if (G.overlay === 'opening') { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF') { if (openState) { sfx('ui'); openState.advance(); } } return; }
      if (G.overlay === 'dialog') { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF' || e.code === 'KeyJ' || e.code === 'KeyK') advanceDlg(true); return; }
      if (G.overlay) {
        if (G.overlay === 'panel') {
          if (e.code === 'Escape') { if (G.scene !== 'title') { const el = overlayConfirmEl(); if (el) el.click(); else closeOverlay(); } return; }
          if (e.code === 'KeyF' || e.code === 'KeyJ' || e.code === 'KeyK' || e.code === 'Enter' || e.code === 'NumpadEnter') { overlayInteractKey(); return; }   // v1.3.0 상호작용 키 = 닫기/확인
        }
        return;
      }
      if (e.code === 'KeyW' || e.code === 'Space' || e.code === 'ArrowUp') pressQ.jump = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL') pressQ.dash = true;
      if (e.code === 'KeyJ' || e.code === 'KeyK') pressQ.atk = true;
      if (e.code === 'KeyQ') pressQ.q = true;
      if (e.code === 'KeyE' || e.code === 'Tab') pressQ.swap = true;
      if (e.code === 'KeyF') pressQ.interact = true;
      if (e.code === 'Escape') { if (['village', 'temple', 'combat', 'boss'].includes(G.scene)) openPanel('pause'); }
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

    // canvas: pure ATTACK input (or bow aim/shot) only — never interaction. Interacting is reserved for the
    // ATTACK button while it shows 상호작용 (#btn-atk.interact) or the keyboard F/J/K keys.
    cv.addEventListener('pointerdown', (e) => {
      initAudio();
      if (G.overlay) return;
      if (G.scene === 'combat' || G.scene === 'boss') {
        pressQ.atk = true; pressQ.atkCanvas = true;   // pure attack: never runs the interact branch
        // canvas click is a single tap for melee; only the longbow needs the brief held pulse to release its shot
        if (curWeapon().id === 'w4') { btnState.atk = true; setTimeout(() => { btnState.atk = false; }, 90); }
      }
    });

    // touch buttons — per-pointer tracking so multi-touch (JUMP + ATTACK, ATTACK + DASH …) never eats an input,
    // and a finger sliding from one button onto another hands the press over (pad-style slide).
    const PAD = {
      'btn-jump': { onDown() { pressQ.jumpBtn = true; btnState.jump = true; }, onUp() { btnState.jump = false; } },
      'btn-dash': { onDown() { pressQ.dashBtn = true; } },
      'btn-atk': { onDown() {
        if (G.overlay === 'dialog' && G.dlg) { advanceDlg(true); return; }
        if (G.overlay === 'panel') { overlayInteractKey(); return; }   // v1.3.0 패널이 열려 있으면 상호작용 키가 닫기/확인
        if (G.overlay) return;
        pressQ.atkBtn = true; btnState.atk = true;
      }, onUp() { btnState.atk = false; } },
      'btn-q': { onDown() { pressQ.qBtn = true; } },
      'btn-swap': { onDown() { pressQ.swapBtn = true; } },
    };
    const padPtr = new Map();    // pointerId -> button element
    const padHeld = new Map();   // button element -> Set(pointerId)
    const padRelease = (id) => {
      const b = padPtr.get(id); if (!b) return;
      padPtr.delete(id);
      const set = padHeld.get(b);
      if (!set) return;
      set.delete(id);
      if (set.size === 0) {
        padHeld.delete(b);
        b.classList.remove('down');
        const cfg = PAD[b.id]; if (cfg && cfg.onUp) cfg.onUp();
      }
    };
    const padPress = (b, id) => {
      if (padPtr.get(id) === b) return;
      if (padPtr.has(id)) padRelease(id);
      padPtr.set(id, b);
      let set = padHeld.get(b); if (!set) { set = new Set(); padHeld.set(b, set); }
      set.add(id);
      b.classList.add('down');
      const cfg = PAD[b.id]; if (cfg && cfg.onDown) cfg.onDown();
    };
    const padHit = (x, y) => {
      const el = document.elementFromPoint(x, y);
      const btn = el && el.closest ? el.closest('.gbtn') : null;
      return btn && PAD[btn.id] ? btn : null;
    };
    for (const id of Object.keys(PAD)) {
      const b = $(id); if (!b) continue;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation(); initAudio();
        try { b.setPointerCapture(e.pointerId); } catch (err) { }
        padPress(b, e.pointerId);
      });
      b.addEventListener('pointermove', (e) => {
        if (padPtr.get(e.pointerId) !== b) return;
        // slide onto a neighbouring button: hand the press over to it (e.g. ATTACK → DASH)
        const hit = padHit(e.clientX, e.clientY);
        if (hit && hit !== b) padPress(hit, e.pointerId);
      });
      const end = (e) => { padRelease(e.pointerId); };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
      b.addEventListener('lostpointercapture', end);
    }
    window.addEventListener('blur', () => { for (const id of [...padPtr.keys()]) padRelease(id); });

    // joystick (rotation-aware: screen deltas are mapped back into the frame's local axes)
    const joy = $('joy'), knob = $('joy-knob');
    let joyId = null;
    const joyMove = (e) => {
      const r = joy.getBoundingClientRect();
      const cxp = r.left + r.width / 2, cyp = r.top + r.height / 2;
      const ld = rotateDelta(e.clientX - cxp, e.clientY - cyp);
      const jw = joy.offsetWidth || 100, jh = joy.offsetHeight || 100;
      let dx = ld.x / (jw / 2), dy = ld.y / (jh / 2);
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      input.joyX = dx; input.joyY = dy; input.joyActive = true;
      const kx = dx * jw * 0.26, ky = dy * jh * 0.26;   // knob travel scales with the enlarged joystick (stays inside the ring)
      knob.style.transform = `translate(${kx}px, ${ky}px)`;
    };
    joy.addEventListener('pointerdown', (e) => { e.preventDefault(); initAudio(); joyId = e.pointerId; try { joy.setPointerCapture(joyId); } catch (err) { } joyMove(e); });
    joy.addEventListener('pointermove', (e) => { if (joyId === e.pointerId) joyMove(e); });
    const joyEnd = (e) => { if (joyId === e.pointerId) { joyId = null; input.joyX = 0; input.joyY = 0; input.joyActive = false; knob.style.transform = 'translate(0,0)'; } };
    joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);

    // dialogue is never advanced by tapping the backdrop/dialog box — only #btn-atk (다음/확인), #dlg-next, or keys

    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', () => setTimeout(layout, 120));
  }
  function dlgIsOpen() { return G.overlay === 'dialog'; }

  // ---------------------------------------------------------- boot
  function boot() {
    loadMeta();
    layout();
    bindInput();
    bindModalScroll();
    const total = IMG_LIST.length;
    let real = 0, built = false;
    const startTitle = () => {
      if (bootAborted) return;
      G.scene = 'title';
      showTitle();
      requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(loop); });
    };
    if (window.__skipLoading) {      // QA·자동화 호환: 부팅 로딩 화면 생략
      loadImages().then(() => { buildHeroVariants(); buildFxTints(); startTitle(); });
      return;
    }
    // v1.4.13 — B안 로딩 화면: 최초 부팅 시 IMG_LIST 전체 로드 + 진화 팔레트/색조 시트 굽기까지 0% → 100%
    showLoadingScreen();
    const pLoad = loadImages((n) => { real = Math.max(real, 0.70 * (n / Math.max(1, total))); });
    pLoad.then(() => {
      real = Math.max(real, 0.70);
      buildHeroVariants();           // 주인공 방어구·잔상 실루엣
      real = 0.84;
      buildFxTints();                // 이펙트 색조 + T2/T3 진화 팔레트 램프 시트(전 시트 굽기)
      real = 1; built = true;
    });
    runLoading({ minMs: LOAD_MIN_MS, real: () => real, ready: () => built, onDone: startTitle });
  }

  // ---------------------------------------------------------- QA hooks
  window.__BMS = {
    get G() { return G; }, get P() { return P; }, get meta() { return meta; }, get input() { return input; }, get pressQ() { return pressQ; }, get btnState() { return btnState; },
    state() {
      return {
        scene: G.scene, overlay: G.overlay, act: G.room ? G.room.act : null, idx: G.room ? G.room.idx : null, kind: G.room ? G.room.kind : null, biome: G.room ? G.room.biome : null, floorY: G.room ? G.room.floorY : null,
        x: P.x, y: P.y, hp: P.hp, maxHp: P.maxHp, mp: P.mp, weapons: P.weapons.slice(), cur: P.cur, relics: P.relics.slice(),
        tags: JSON.parse(JSON.stringify(statCache.tags)), maxRelics: P.maxRelics, souls: P.souls, ash: meta.ash,
        enemiesAlive: G.enemies.filter(e => !e.dead).length,
        boss: G.boss ? { num: G.boss.num, hp: G.boss.hp, maxHp: G.boss.maxHp, state: G.boss.state, phase: G.boss.phase, enraged: G.boss.enraged, alive: !G.boss.dead,
          poise: Math.round(G.boss.poise), poiseMax: G.boss.poiseMax, stagger: G.boss.state === 'stagger', staggerT: +(G.boss.state === 'stagger' ? G.boss.t : 0).toFixed(2) } : null,
        pStop: +(P.stopT || 0).toFixed(3), qWindT: +(P.qWindT || 0).toFixed(3), zoom: +(G.zoom || 1).toFixed(3),
        roomW: G.room ? G.room.w : 0, exitOpen: G.room ? !!G.room.exitOpen : false,
        regressions: meta.regressions, combo: G.combo, dashCharges: P.dashCharges, onGround: P.onGround,
        armor: P.armor, armorParts: P.armorParts,
        interact: currentInteract ? currentInteract.kind : null, interactLabel: currentInteract ? currentInteract.label : null,
        bloodstone: meta.bloodstone || 0, truths: (meta.truths || []).slice(),
      };
    },
    title() { return showTitle(); },
    startNew(reset) { cancelBootLoading(); if (reset) resetMeta(); showOpening(); },
    skipOpening() { cancelBootLoading(); finishOpening(true); },
    skipAllDialog() { if (G.overlay === 'dialog' && G.dlg) { G.dlg.i = G.dlg.lines.length; advanceDlg(false); } },
    closeOverlay() { closeOverlay(); },
    warp(act, idx) { cancelBootLoading(); startRun(); G.transition = null; fadeEl.classList.remove('on'); enterActRoom(act, idx || 0); },
    spawnEnemyAt(type, x, act) { return spawnEnemy(type, x, act || 1); },
    village(wake) { cancelBootLoading(); enterVillage(wake === undefined ? false : wake); },
    temple() { cancelBootLoading(); enterTemple(); },
    god(on) { P._god = on; },
    hurt(dmg) { P.invuln = 0; P.dashT = 0; hurtPlayer(dmg == null ? 9999 : dmg, P.x + (P.dir > 0 ? -20 : 20)); },
    hurtRaw(dmg) { P.dashT = 0; hurtPlayer(dmg == null ? 10 : dmg, P.x + (P.dir > 0 ? -20 : 20)); },   // v1.4.1 QA: 피격 무적(P.invuln)을 건드리지 않고 실제 피격 경로만 탄다
    hurtInvulnT() { return HURT_INVULN_T; },
    setHp(v) { P.hp = v; },
    killAll() {
      // QA 전용 일괄 격파: 증원 웨이브/챌린지 웨이브가 뒤늦게 끼어들지 않도록 대기 중인 웨이브도 닫는다
      if (G.room && G.room.def && G.room.def.waves) G.room.waveIdx = G.room.def.waves.length;
      if (G.room && G.room.challenge) G.room.challenge.done = true;
      for (const e of G.enemies.slice()) if (!e.dead) killEnemy(e);
      if (G.boss && !G.boss.dead) { G.boss.hp = 1; hitEnemyRaw(G.boss, 3.0, {}); }
    },
    weakenBoss(frac) { if (G.boss) { G.boss.hp = Math.max(1, Math.round(G.boss.maxHp * frac)); if (frac <= 0.4) G.boss.enrageDone = false; } },
    giveRelic(id) { discoverRelic(id); if (!P.relics.includes(id)) { P.relics.push(id); recalcStats(); hudRenderRelics(); } },
    // v1.4.7 QA hooks — 유물 기억하기(발견/해금/시작 유물 1슬롯)
    relicMemory() {
      return { discovered: (meta.discoveredRelics || []).slice(), unlocked: (meta.unlockedRelics || []).slice(), startRelic: meta.startRelic,
        discoveredCount: (meta.discoveredRelics || []).length, unlockedCount: (meta.unlockedRelics || []).length,
        costs: RELICS.map((_, i) => relicMemoryCost(i)), tiers: RELICS.map((_, i) => relicMemoryTierInfo(i).name),
        startGranted: P.startRelicGranted == null ? null : P.startRelicGranted, liveRelics: P.relics.slice(), ash: meta.ash };
    },
    discoverRelic(id) { return discoverRelic(id); },
    unlockRelicMemory(id) { return unlockRelicMemory(id); },
    setStartRelic(id) { return setStartRelic(id); },
    migrateRelicMemory() { migrateRelicMemory(); return true; },
    // v1.4.8 QA hooks — 유물 중복 등장 차단(보유 유물 제외) · 방어구 파츠별 제작서/제작
    relicDropInfo() {
      return { pool: relicDropPool(), owned: P.relics.slice(), discovered: (meta.discoveredRelics || []).slice(), total: RELICS.length };
    },
    relicRollSample(n, chance) { const out = []; for (let i = 0; i < (n || 200); i++) out.push(rollRelicReward(chance)); return out; },
    relicRewardItem(chance) { return relicRewardItem(chance); },
    armorInfo() {
      const sets = {};
      for (const a of ARMORS) sets[a.id] = { crafted: armorCraftedCount(a.id), designs: armorDesignCount(a.id), parts: [0, 1, 2, 3].map(p => ({ part: p, design: armorHasPartDesign(a.id, p), crafted: armorIsPartCrafted(a.id, p) })), active: meta.activeArmor === a.id };
      return { sets, designsArmor: (meta.designs.armor || []).slice(), craftedParts: (meta.armorCraftedParts || []).slice(), armorCrafted: JSON.parse(JSON.stringify(meta.armorCrafted || {})), activeArmor: meta.activeArmor, lockedParts: lockedArmorParts().map(x => x.key), partNames: ARMOR_PARTS.slice(), liveArmor: P.armor, liveParts: P.armorParts };
    },
    giveArmorDesign(key) { const m = /^(assassin|heavy|blood|dawn):([0-3])$/.exec(key || ''); if (!m) return false; addArmorPartDesign(m[1], +m[2]); saveMeta(); return true; },
    craftArmorPart(key) { const m = /^(assassin|heavy|blood|dawn):([0-3])$/.exec(key || ''); if (!m) return false; return craftArmorPart(m[1], +m[2]); },
    migrateArmorParts() { migrateArmorParts(false); return true; },
    saveMeta() { saveMeta(); return true; },
    rollArmorDesignItem() { return rollArmorPartDesignItem(); },
    openAltar3() { if (G.room && G.room.altar3 && !G.room.altar3.used) { openAltar3Panel(); return true; } return false; },
    panelBlacksmith(t) { panelBlacksmith(t || 'armor'); },
    openGroundChest() { if (G.room && G.room.chest && !G.room.chest.opened) { openChest(); return true; } return false; },
    bossRewards() { if (G.room) { bossRewards(); return true; } return false; },
    midBossRewards() { if (G.room) { midBossRewards(); return true; } return false; },
    giveWeapon(id, slot) { P.weapons[slot == null ? 1 : slot] = id; recalcStats(); hudRenderRelics(); },
    giveArmor(set, parts) { meta.activeArmor = set; const n = parts == null ? 4 : parts; meta.armorCraftedParts = (meta.armorCraftedParts || []).filter(k => k.indexOf(set + ':') !== 0); for (let p = 0; p < n; p++) meta.armorCraftedParts.push(armorPartKey(set, p)); meta.armorCrafted[set] = n; recalcStats(true); hudRenderRelics(); },
    giveAsh(n) { meta.ash += n; },
    interact() { computeInteract(); doInteract(); },
    computed() { return currentInteract; },
    setBossHp(v) { if (G.boss) G.boss.hp = v; },
    forceOpenBossExit() { if (G.room) G.room.exitOpen = true; },
    panel(name, arg) { openPanel(name, arg); },
    addTime(sec) { // advance simulation deterministically (QA)
      for (let i = 0; i < sec * 60; i++) update(1 / 60);
    },
    step(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt); },   // v1.2.0 QA: arbitrary frame dt (low-fps tunnelling checks)
    pinRandom(v) { if (v == null) { if (window.__origRand) Math.random = window.__origRand; window.__origRand = null; } else { if (!window.__origRand) window.__origRand = Math.random; const r = v; Math.random = () => r; } },
    audioState() { return AC ? AC.state : 'none'; },
    audioInfo() { return audioInfo(); },
    audioSetBgm(name, act) { if (!AC || !audio) { BGM_WANT = { name: name, act: act || 0 }; return; } audio.bgm = null; setBgm(name, act || 0); },
    audioSfx(kind, wid) { sfx(kind, wid); },
    audioSfxKinds() { return { kinds: SFX_KINDS.slice(), weapons: Object.keys(WPN_SFX_GROUP), groups: SFX_GROUPS.slice(), metalRatios: METAL_RATIOS.slice(), metalRatiosBright: METAL_RATIOS_BRIGHT.slice() }; },
    audioStopBgm() { stopBgm(); },
    audioSpectrum() { if (!audio || !audio.analyser) return null; const n = audio.analyser.frequencyBinCount; const a = new Float32Array(n); audio.analyser.getFloatFrequencyData(a); const binHz = AC.sampleRate / audio.analyser.fftSize; const o = []; for (let i = 0; i < n; i++) o.push([+(i * binHz).toFixed(1), +a[i].toFixed(1)]); return { binHz: +binHz.toFixed(2), sr: AC.sampleRate, bins: o }; },
    rotated() { return isRotated; },
    // v1.4.13 QA hooks — B안 로딩 화면 상태
    loadingInfo() {
      const E = loadingEls(); const R = E.root;
      const src = E.bg ? String(E.bg.getAttribute('src') || '') : '';
      return {
        visible: !!(R && !R.classList.contains('hidden') && !R.classList.contains('fadeout')),
        fadeout: !!(R && R.classList.contains('fadeout')), hidden: !!(R && R.classList.contains('hidden')),
        active: !!(ldRun && ldRun.active), shown: ldRun ? +ldRun.shown.toFixed(3) : null,
        pct: E.pct ? E.pct.textContent : null, barW: E.bar ? E.bar.style.width : null,
        tip: E.tip ? E.tip.textContent : null, tipSwap: !!(E.tip && E.tip.classList.contains('swap')),
        bgSrc: src.slice(0, 48), bgOk: !!(E.bg && E.bg.complete && E.bg.naturalWidth > 0), bgW: E.bg ? E.bg.naturalWidth : 0, bgH: E.bg ? E.bg.naturalHeight : 0,
        minMs: LOAD_MIN_MS, fadeMs: LOAD_FADE_MS, tips: LOADING_TIPS.slice(),
      };
    },
    loading() { return !!(ldRun && ldRun.active); },
    wake() { return { state: P.state, wakeT: +(P.wakeT || 0).toFixed(2), stage: wakeStageOf(P.wakeT || 0), locked: P.controlsLockT > 0, weapon: P.weapons[P.cur] }; },
    fxSheetNames() { return Object.keys(FXS); },
    hasSheet(name) { return !!FXS[name]; },
    fxSheetMeta(name) { const S = FXS[name]; return S ? { frames: S.frames, cw: S.cw, ch: S.ch, hasImg: !!(S.canvas || IMG[S.src]) } : null; },
    imgOk(name) { return !!IMG[name]; },
    fxSheetURL(name) { const S = FXS[name]; if (!S) return null; try { if (S.canvas) return S.canvas.toDataURL('image/png'); const img = IMG[S.src]; if (!img) return null; const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/png'); } catch (e) { return null; } },
    renderScale() { return renderScale; },
    canvasSize() { return { w: cv.width, h: cv.height, W: W, H: H }; },
    frameSize() { return { w: frame.offsetWidth, h: frame.offsetHeight }; },
    platforms() { return G.room && G.room.platforms ? G.room.platforms.map(p => ({ x: +p.x.toFixed(2), y: +p.y.toFixed(2), w: +p.w.toFixed(2) })) : []; },
    animState(obj) {   // v1.0: the dot-animation frame an enemy / boss is showing right now (QA hook)
      if (!obj) return null;
      const isB = !!obj.isBoss; const key = isB ? ('boss' + obj.num) : ('enemy' + (obj.def ? obj.def.sprite : 0));
      const A = animAtlas(isB, key); if (!A) return { key, idx: null, frames: null };
      const idx = isB ? bossAnimIdx(obj, A) : enemyAnimIdx(obj, A);
      return { key, idx, frames: A.M.frames, cw: A.M.cw, ch: A.M.ch };
    },
    punch() { return { x: +(G.punchX || 0).toFixed(2), y: +(G.punchY || 0).toFixed(2), t: +(G.punchT || 0).toFixed(3), zoom: +(G.zoom || 1).toFixed(4) }; },
    dlgInfo() { return G.dlg ? { i: G.dlg.i, n: G.dlg.lines.length, pos: Math.floor(G.dlg.pos), len: G.dlg.cur.length, speaker: G.dlg.speaker } : null; },
    strikeList() { return G.strikes.map(s => ({ x: +s.x.toFixed(2), y: +s.y.toFixed(2), w: +s.w.toFixed(2), h: +s.h.toFixed(2), tag: s.tag, follow: !!s.follow })); },
    fxList() { return G.fx.filter(f => f.type === 'sheet').map(f => ({ id: f._id, sheet: f.sheet, x: +f.x.toFixed(2), y: +f.y.toFixed(2), w: +f.w.toFixed(2), h: +(f.h || f.w * (FXS[f.sheet].ch / FXS[f.sheet].cw)).toFixed(2), rot: f.rot || 0, flipY: !!f.flipY, dir: f.dir || 1, life: f.life, delay: f.delay || 0, t: +(f.t || 0).toFixed(3), anchored: !!f.anchored, follow: !!f.follow })); },
    fxInkRect(f) { const r = fxInkRectWorld(f); return r ? { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.w.toFixed(2), h: +r.h.toFixed(2) } : null; },
    debugBoxes(on) { G.debugBoxes = !!on; },
    heroFrame() { const f = heroSpriteFrame(); const m = hsFrame(f.sheet + '_' + f.i); return { key: f.sheet + '_' + f.i, hasAtlas: HS_ARMORS.every(a => !!hsAtlas(a)), hand: m && m.hand || null }; },
    heroInfo() { return { djumpT: +(P.djumpT || 0).toFixed(3), landT: +(P.landT || 0).toFixed(3), lungeT: +(P.lungeT || 0).toFixed(3), trail: P.trail.length, onGround: P.onGround, vy: +P.vy.toFixed(1), comboStep: P.comboStep, lastAtkStep: P.lastAtkStep, attackKind: P.attackKind, attackAnimT: +(P.attackAnimT || 0).toFixed(3) }; },
    // v0.9 weapon swing motion QA hooks
    swingInfo() { const sw = currentSwing(); if (!sw) return null; const fr = heroSpriteFrame(); return { wid: sw.wid, step: sw.step, kind: sw.kind, k: +sw.k.toFixed(4), kHit: +(sw.kHit || 0).toFixed(3), ang: sw.ang == null ? null : +sw.ang.toFixed(4), poke: +(sw.poke || 0).toFixed(2), hist: P.swingHist ? P.swingHist.length : 0, frame: fr.sheet + '_' + fr.i }; },
    swingCurve(wid, step, hitK, n) {
      const arr = SWING[wid] || []; const spec = arr[Math.min(step || 0, arr.length - 1)]; if (!spec) return null;
      const out = [], N = n || 24, H = hitK == null ? 0.25 : hitK, S0 = REST_ANG[wid] != null ? REST_ANG[wid] : -0.45;
      const start = spec.carry != null ? spec.carry : lerp(spec.wind, S0, 0.45);
      for (let i = 0; i <= N; i++) out.push(+swingAngleAt(spec, i / N, H, start).toFixed(4));
      return out;
    },
    swingSpec(wid, step) { const arr = SWING[wid] || []; return arr[step || 0] ? JSON.parse(JSON.stringify(arr[step || 0])) : null; },
    atkAnim(wid) { return ATK_ANIM[wid] ? Object.assign({}, ATK_ANIM[wid]) : null; },
    // v0.9.1 attack fx ↔ swing sync QA hooks
    atkFxKinds() { return JSON.parse(JSON.stringify(ATK_FX_KIND)); },
    atkInk(wid, step, dir, x, y, tier, fin) { return atkFxInkUnion(wid, step, dir == null ? 1 : dir, x == null ? 0 : x, y == null ? 0 : y, tier || 1, !!fin); },
    atkCover() { return ATK_FX_HITBOX_COVER; },
    chargeInfo() { return { charging: !!P.charging, chargeT: +(P.chargeT || 0).toFixed(3), fullFx: !!P.chargeFullFx, atkCd: +(P.atkCd || 0).toFixed(3), flipBack: !!P.flipBack, landGhost: +(P.w4FlipLandT || 0).toFixed(3) }; },
    atkFxPlan(wid, step, dir) { return atkFxPlan(wid, step, dir == null ? P.dir : dir, P.x, P.y); },
    handLocal(key) { const m = hsFrame(key); return m && m.hand ? { x: +((m.hand[0] - m.ax) * DOT).toFixed(2), y: +((m.hand[1] - m.ay) * DOT).toFixed(2), ang: m.hand[2] } : null; },
    // v1.4.9 — 활 그립·시위·화살촉 실좌표(bowAnchor) + 발사 빛살/풀차지 별빛 fx 목록
    bowAnchor(pull, twang) { const a = bowAnchor(pull == null ? (P.charging ? P.chargeT : 0) : pull, twang || 0); return { tipX: +a.tipX.toFixed(2), tipY: +a.tipY.toFixed(2), nockX: +a.nockX.toFixed(2), nockY: +a.nockY.toFixed(2), limbTopX: +a.limbTopX.toFixed(2), limbTopY: +a.limbTopY.toFixed(2), limbBotX: +a.limbBotX.toFixed(2), limbBotY: +a.limbBotY.toFixed(2), gripX: +a.gripX.toFixed(2), gripY: +a.gripY.toFixed(2), A: +a.A.toFixed(4), dir: a.dir, pull: a.pull }; },
    bowFx() { return G.fx.filter(f => f.type === 'arrowStreak' || f.type === 'bowGlint').map(f => ({ type: f.type, x: f.x, y: f.y, dir: f.dir, ang: +(f.ang || 0).toFixed(4), tier: f.tier, full: !!f.full, len: +(f.len || 0).toFixed(1), life: f.life, stringX: f.stringX == null ? null : f.stringX, stringTop: f.stringTop, stringBot: f.stringBot, t: +(f.t || 0).toFixed(3) })); },
    fxArc(sheet) { const A = FX_ARC[sheet], S = FXS[sheet]; return A && S ? { pcx: A.pcx, pcy: A.pcy, r: A.r, cw: S.cw, ch: S.ch } : null; }, 
    weaponReach(wid) { return WEAPON_REACH[wid] || 0; }, 
    hwpn() { return JSON.parse(JSON.stringify(HWPN)); },
    w11Arm() { return JSON.parse(JSON.stringify(W11_ARM)); },   // v1.4.18 — 가시 피 건틀릿 프레임별 팔뚝 방향 테이블(QA)
    restAng(wid) { return REST_ANG[wid] != null ? REST_ANG[wid] : -0.45; },
    capeState() { return { a1: +P.capeA1.toFixed(3), a2: +P.capeA2.toFixed(3), v1: +P.capeV1.toFixed(3), v2: +P.capeV2.toFixed(3), bend: +(P.capeA2 - P.capeA1).toFixed(3), t1: +(P.capeT1 || 0).toFixed(3), t2: +(P.capeT2 || 0).toFixed(3) }; },
    capeSettle(sec) { const n = Math.max(1, Math.round((sec || 0.5) * 60)); for (let i = 0; i < n; i++) updateCape(1 / 60); return this.capeState(); },   // QA: advance only the cloth spring toward the pose the hero has now
    // ---- v1.1.0 QA hooks ----
    v11() { return Object.assign({}, G.v11); },
    biome() { return G.room ? { biome: G.room.biome, bg: G.room.bg, floorY: G.room.floorY, kind: G.room.kind, idx: G.room.idx, n: actRooms(G.room.act).length } : null; },
    roomInfo() {
      const r = G.room; if (!r) return null;
      return {
        kind: r.kind, act: r.act, idx: r.idx, biome: r.biome, bg: r.bg, floorY: r.floorY, w: r.w, layout: r.layout || null,
        crates: (r.crates || []).filter(c => !c.dead).map(c => ({ x: c.x, type: c.type })),
        cratesDead: (r.crates || []).filter(c => c.dead).length,
        spikes: (r.spikes || []).map(s => ({ x: s.x, w: s.w })),
        pendulums: (r.pendulums || []).map(pd => { const b = pendulumBlade(pd); return { x: pd.x, bx: +b.x.toFixed(1), by: +b.y.toFixed(1), len: pd.len }; }),
        gates: (r.gates || []).map(g => ({ x: g.x, open: g.open, openK: +g.openK.toFixed(2) })),
        lever: r.lever ? { x: r.lever.x, pulled: r.lever.pulled } : null,
        secretWalls: (r.secretWalls || []).map(w => ({ x: w.x, w: w.w, h: w.h, hp: w.hp, broken: w.broken, cage: { x: w.cage.x, freed: w.cage.freed, truth: w.cage.truth }, chest: w.chest ? { x: w.chest.x, opened: w.chest.opened } : null })),
        bonfire: r.bonfire ? { x: r.bonfire.x, used: r.bonfire.used } : null,
        scribe: r.scribe ? { x: r.scribe.x } : null,
        altar3: r.altar3 ? { x: r.altar3.x, used: r.altar3.used } : null,
        minibossWave: r.minibossWave || 0, eliteRewarded: !!r.eliteRewarded,
        wide: !!r.wide, worldH: r.worldH || 360, waveIdx: r.waveIdx || 0, waves: (r.def && r.def.waves) ? r.def.waves.length : 0,
        event: r.event ? { type: r.event.type, x: r.event.x, y: r.event.y, used: r.event.used, plays: r.event.plays, last: r.event.last } : null,
        challenge: r.challenge ? { t: +r.challenge.t.toFixed(2), idx: r.challenge.idx, done: r.challenge.done, duration: r.challenge.duration } : null,
        branch: r.branch ? { left: r.branch.left, right: r.branch.right } : null, next: (r.def && r.def.next != null) ? r.def.next : null,
        miniBoss: G.enemies.filter(e => e.miniBoss && !e.dead).map(e => ({ x: e.x, hp: e.hp, maxHp: e.maxHp }))[0] || null,
      };
    },
    // ---- v1.3.0 QA hooks ----
    camInfo() { return { x: +G.camX.toFixed(1), y: +(G.camY || 0).toFixed(1), worldH: G.room ? (G.room.worldH || 360) : 360 }; },
    bgCanvasURL() { const bg = G.room && IMG[G.room.bg]; if (!bg) return null; try { if (bg.toDataURL) return bg.toDataURL('image/png'); const c = document.createElement('canvas'); c.width = bg.width; c.height = bg.height; c.getContext('2d').drawImage(bg, 0, 0); return c.toDataURL('image/png'); } catch (e) { return null; } },
    wideSurfaces(layout) { const L = (typeof WIDE_LAYOUTS !== 'undefined') ? (WIDE_LAYOUTS[layout] || null) : null; return L ? JSON.parse(JSON.stringify(L.surfaces)) : null; },
    wideLayouts() { const o = {}; for (const k in (typeof WIDE_LAYOUTS !== 'undefined' ? WIDE_LAYOUTS : {})) o[k] = { id: WIDE_LAYOUTS[k].id, name: WIDE_LAYOUTS[k].name, en: WIDE_LAYOUTS[k].en, n: WIDE_LAYOUTS[k].surfaces.length }; return o; },
    wideOrder() { return JSON.parse(JSON.stringify(typeof WIDE_LAYOUT_ORDER !== 'undefined' ? WIDE_LAYOUT_ORDER : [])); },
    wideBg() { return JSON.parse(JSON.stringify(typeof WIDE_BG !== 'undefined' ? WIDE_BG : {})); },
    // v1.4.17 QA — 현재 넓은 방의 합성에서 목재 발판(k:'wood' — 빔·깃발·AO 전부)만 뺀 '배경 기준' 캔버스 URL.
    //   합성 캔버스와 픽셀 비교해 목재 빔이 걷는 줄(합성 y sy) 위/아래로 삐져나온 픽셀(난간·경사 상판·기둥)이 0 임을 검증한다.
    wideBackOnlyURL() {
      const r = G.room; if (!r || !r.wide) return null;
      const L = (typeof WIDE_LAYOUTS !== 'undefined') ? WIDE_LAYOUTS[r.layout || 'A'] : null; if (!L) return null;
      const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 960;
      const x = cv.getContext('2d');
      const bgSrc = IMG[(typeof WIDE_BG !== 'undefined' && WIDE_BG[r.act]) || ('assets/bg_wide_act' + r.act + '.webp')];
      if (bgSrc) { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(bgSrc, 0, 0, 1280, 960); }
      x.imageSmoothingEnabled = false;
      const g = x.createLinearGradient(0, 0, 0, 960);
      g.addColorStop(0, 'rgba(4,7,12,0.34)'); g.addColorStop(0.30, 'rgba(4,7,12,0.07)'); g.addColorStop(0.70, 'rgba(4,7,12,0.0)'); g.addColorStop(1, 'rgba(4,7,12,0.26)');
      x.fillStyle = g; x.fillRect(0, 0, 1280, 960);
      paintWideRoom(x, r.act, { surfaces: (L.surfaces || []).filter(s => s.k !== 'wood') }, wsData(r.act));
      try { return cv.toDataURL('image/png'); } catch (e) { return null; }
    },
    wideStructInfo() { const o = { hasDef: typeof WIDE_STRUCT !== 'undefined', atlas: {}, pieces: {}, stair: null, geo: null }; if (typeof WIDE_STRUCT === 'undefined') return o; for (const k in WIDE_STRUCT.atlas) { const src = WIDE_STRUCT.atlas[k]; const im = IMG[src] || IMG[A(src)]; o.atlas[k] = { src: src, w: im ? im.width : 0, h: im ? im.height : 0 }; } for (const p in WIDE_STRUCT.pieces) o.pieces[p] = WIDE_STRUCT.pieces[p].length; o.stair = WIDE_STRUCT.stair || null; o.geo = WIDE_STRUCT.geo || null; return o; },
    wideGeom() { return JSON.parse(JSON.stringify(WIDE_GEOM)); },
    roomDefs(act) { return actRooms(act).map((d, i) => ({ i, kind: d.kind, wide: !!d.wide, layout: d.layout || null, w: d.w, biome: d.biome || null, event: d.event || null, branch: d.branch ? { left: d.branch.left, right: d.branch.right } : null, next: d.next != null ? d.next : i + 1, miniboss: d.miniboss || null, mid: d.mid || null, boss: d.boss || null, enemies: (d.enemies || []).length, waves: (d.waves || []).length, mbWaves: (d.mbWaves || []).length, spikes: (d.spikes || []).length, pendulums: (d.pendulums || []).length, gate: !!d.gate, secretWalls: (d.secretWalls || []).length })); },
    enemyMovesDef() { const o = {}; for (const k in ENEMY_DEFS) o[k] = (ENEMY_DEFS[k].moves || []).slice(); return o; },
    enemyMoveDefs() { return JSON.parse(JSON.stringify(ENEMY_MOVES)); },
    enemyState() { return G.enemies.map(e => ({ type: e.type, x: +e.x.toFixed(1), y: +e.y.toFixed(1), tier: e.tier || 1, perched: !!e.perched, fly: !!e.fly, moves: (e.def.moves || []).slice(), move: e.move || null, state: e.state, lastMove: e.lastMove || null, hp: e.hp, maxHp: e.maxHp, dmg: e.dmg, cd: +e.cd.toFixed(2), elite: !!e.elite, mini: !!e.miniBoss })); },
    midInfo() { const b = G.boss; if (!b) return null; return { isMid: !!b.isMid, midAct: b.midAct || null, name: b.def.name, hp: b.hp, maxHp: b.maxHp, phase: b.phase, enraged: !!b.enraged, state: b.state, atk: b.atk || '', x: +b.x.toFixed(1), scale: b.scale || 1 }; },
    branchInfo() { const r = G.room; if (!r || !r.branch) return null; return { left: r.branch.left, right: r.branch.right, exitOpen: !!r.exitOpen, open: G.overlay === 'panel' }; },
    branchPick(side) { const r = G.room; if (!r || !r.branch) return false; const ti = side === 'left' ? r.branch.left : r.branch.right; closeOverlay(); transitionTo(() => enterActRoom(r.act, ti)); return true; },
    midbossHp(frac) { if (G.boss && G.boss.isMid) { G.boss.hp = Math.max(1, Math.round(G.boss.maxHp * frac)); if (frac <= 0.5) G.boss.enrageDone = false; G.boss.poise = 0; return true; } return false; },
    diffInfo() { return JSON.parse(JSON.stringify(typeof ACT_DIFF !== 'undefined' ? ACT_DIFF : {})); },
    bossReachInfo() { return JSON.parse(JSON.stringify(meta.bossReach || {})); },
    bossReachNow() { return G.boss ? { reach: G.boss.reach || 0, isMid: !!G.boss.isMid, name: G.boss.def.name, line: (G.boss.lineQueue && G.boss.lineQueue[0]) || '' } : null; },
    setRegressions(n) { meta.regressions = n; saveMeta(); },
    resetBossReach() { meta.bossReach = defaultMeta().bossReach; saveMeta(); },
    bossLineAt(act, isMid, reach) { const d = isMid ? MIDBOSSES[act] : BOSSES[act]; return { intro: bossLine(d, 'intro', reach), enrage: bossLine(d, 'enrage', reach) }; },
    bossToast() { const t = document.getElementById('toast'); return t ? t.innerText : ''; },
    overlayKey() { return overlayInteractKey(); },
    overlayAtkInfo() { const b = $('btn-atk'); const fr = $('frame'); return { label: $('btn-atk-label') ? $('btn-atk-label').textContent : '', dlg: b ? b.classList.contains('dlg') : false, interact: b ? b.classList.contains('interact') : false, ovPanel: fr ? fr.classList.contains('ov-panel') : false, confirm: (overlayConfirmEl() || {}).id || null }; },
    setPact(v) { P.pactDmg = v; },
    pogo() { return doPogo(); },
    bindState() { return { binding: false, bindT: 0, interrupted: false, bindCd: 0, removed: true }; },   // v1.4.14 — 집중(FOCUS) 시스템 제거(호환용 스텁)
    forge() { return { grade: JSON.parse(JSON.stringify(meta.grade || {})), bloodstone: meta.bloodstone || 0, sharpen: Object.assign({}, P.sharpen || {}), engrave: JSON.parse(JSON.stringify(P.engrave || {})), weaponGrade: weaponGrade().name, gradeMul: weaponGrade().atk, atkPower: +atkPower().toFixed(2), armorGrade: armorGrade().name, armorDmgMul: armorGradeDmgMul(), maxHp: P.maxHp }; },
    grantBloodstone(n) { meta.bloodstone = (meta.bloodstone || 0) + n; saveMeta(); hudDirty = true; },
    revealMap(act) { revealActMap(act || (G.room && G.room.act) || 1); },
    revealed() { return Object.assign({}, G.revealed || {}); },
    checkpoint() { return G.checkpoint ? G.checkpoint.openedActs.slice() : []; },
    bossStaggerPose() { const b = G.boss; if (!b) return null; const k = bossKneel(b); return { state: b.state, kneel: +k.toFixed(3), scaleY: +(1 - 0.085 * k).toFixed(3), x: +b.x.toFixed(2), staggerT: +b.t.toFixed(2) }; },
    sfxKinds() { return SFX_KINDS.slice(); },
    atkAnimAll() { return JSON.parse(JSON.stringify(ATK_ANIM)); },
    passives() { const o = {}; for (const k in SKILL_TREE.legacyMap) o[k] = sk(SKILL_TREE.legacyMap[k]); return o; },   // v1.4.0 레거시 패시브 10종 → 트리 노드 투자 레벨 미러
    setPassive(id, lv) { const nid = SKILL_TREE.legacyMap[id]; if (!nid) { meta.passives[id] = lv; recalcStats(); saveMeta(); return meta.passives[id]; } const n = SKILL_TREE_NODE[nid]; meta.tree.nodes[nid] = clamp(lv | 0, 0, n.max); syncLegacyMirror(); recalcStats(); saveMeta(); return sk(nid); },
    // ---- v1.4.0 QA hooks: weapon evolution tiers + skill tree / SP economy ----
    weaponTier(id) { return weaponTier(id); },
    weaponEvoInfo() {
      const o = { grades: JSON.parse(JSON.stringify(WEAPON_GRADES)), tiers: JSON.parse(JSON.stringify(WEAPON_TIERS)), weapons: {} };
      for (const w of WEAPONS) {
        const g = gradeIdx(meta.grade && meta.grade.weapons, w.id), tier = weaponTier(w.id);
        const held = WEAPON_EVO_HELD[w.id], icon = WEAPON_EVO_ICON[w.id];
        o.weapons[w.id] = { grade: g, gradeName: WEAPON_GRADES[g].name, tier: tier, tierName: WEAPON_TIERS[tier].name,
          held: held[tier - 1], icon: icon[tier - 1], heldAll: held.slice(), iconAll: icon.slice(),
          heldDims: held.map(p => { const im = IMG[p]; return im ? [im.width, im.height] : null; }),
          iconDims: icon.map(p => { const im = IMG[p]; return im ? [im.width, im.height] : null; }),
          hwpn: HWPN[w.id] };
      }
      return o;
    },
    evoFor(id, tier) { return { held: weaponEvoHeldSrc(id, tier), icon: weaponEvoIconSrc(id, tier), tier: tier || weaponTier(id) }; },
    // v1.4.2 QA hooks: 진화 스킬 스펙 · 진화 팔레트 시트(은빛/혈월/월식) 목록
    evoSkillInfo() { return JSON.parse(JSON.stringify(typeof WEAPON_EVO_SKILLS !== 'undefined' ? WEAPON_EVO_SKILLS : {})); },
    evoFxInfo() {
      const out = { silver: [], blood: [], eclipse: [], flame: [], abyss: [] };
      for (const k in FXS) { const m = k.match(/_(silver|blood|eclipse|flame|abyss)$/); if (m) out[m[1]].push(k); }
      return out;
    },
    evoSelftest() { return { scale: EVO_SCALE_T.slice(), scales: [1, 2, 3].map(t => evoS(t)), hitScale: EVO_SCALE_HIT.slice(), hitScales: [1, 2, 3].map(t => evoHitS(t)), accent: Object.fromEntries(WEAPONS.map(w => [w.id, evoAccent(w.id)])), glow: Object.fromEntries(WEAPONS.map(w => [w.id, EVO3_GLOW[w.id]])), samples: ['fx_slash_teal', 'fx_q_slash', 'fx_q_wave', 'fx_boss_aoe'].map(k => [k, evoSheet(k, 1, 'blood'), evoSheet(k, 2, 'blood'), evoSheet(k, 3, 'blood')]), samplesAcc: ['blood', 'eclipse', 'flame', 'abyss'].map(a => [a, evoSheet('fx_slash_teal', 3, a)]) }; },
    skillTree() { return JSON.parse(JSON.stringify(SKILL_TREE)); },
    skillState() {
      const nodes = {}; for (const n of SKILL_TREE.nodes) if (sk(n.id) > 0) nodes[n.id] = sk(n.id);
      return { sp: meta.sp || 0, spBought: meta.spBought || 0, nextSpCost: skNextSpCost(), investedSp: skInvestedSp(), investedCount: skInvestedCount(),
        nodes: nodes, passives: this.passives(), awaken: { blood: sk('blood_t6a') > 0, dawn: sk('dawn_t6a') > 0, eclipse: sk('eclipse_t6a') > 0, ember: sk('ember_t6a') > 0, archive: sk('archive_t6a') > 0 } };
    },
    skillFx() { const o = {}; for (const k in SK_FX_INDEX) o[k] = +skVal(k).toFixed(4); return o; },
    skillVal(k) { return skVal(k); },
    skillUnlocked(id) { return skUnlocked(id); },
    skillInvest(id) { return skInvest(id); },
    skillSet(id, lv) { const n = SKILL_TREE_NODE[id]; if (!n) return 0; if (lv > 0) meta.tree.nodes[id] = clamp(lv | 0, 0, n.max); else delete meta.tree.nodes[id]; syncLegacyMirror(); recalcStats(); saveMeta(); return sk(id); },
    skillReset() { return skReset(); },
    skillBuySp(n) { return skBuySp(n == null ? 1 : n); },
    skillNodeCount() { return SKILL_TREE.nodes.length; },
    runState() { return { frenzyT: +(P.frenzyT || 0).toFixed(2), shadowCloneT: +(P.shadowCloneT || 0).toFixed(2), swapCritForceT: +(P.swapCritForceT || 0).toFixed(2), guardShield: +(P.guardShield || 0).toFixed(1), dawnReviveUsed: !!P.dawnReviveUsed, awTMax: P.awTMax || 8, awT: +(P.awT || 0).toFixed(2), dashHits: P.dashHitSet ? P.dashHitSet.size : 0 }; },
    runStart() { startRun(); return this.skillState(); },
    panelAltarSel(id) { if (SKILL_TREE_NODE[id]) G.stAltarSel = id; },
    recalc() { recalcStats(); return true; },
    requestQ() { requestQ(); return true; },
    castQNow() { requestQ(); return true; },
    statSheet() { return { atkPower: +atkPower().toFixed(4), aspd: +aspdMul().toFixed(4), moveSpeed: +moveSpeed().toFixed(3), maxHp: P.maxHp, maxMp: P.maxMp, mpRegen: +P.mpRegen.toFixed(3), dashMax: P.dashMax, maxRelics: P.maxRelics, swapMult: +swapMult().toFixed(4), projSpeedMul: +projSpeedMul().toFixed(4), projPierce: projPierceBonus(), greedMul: +greedMul().toFixed(4), blueprintChance60: +blueprintChance(0.6).toFixed(4), qMp0: qMpCost(weaponById(P.weapons[0])) }; },
    bleedApply(n) { const e = G.enemies.find(x => !x.dead); if (!e) return null; e.bleed = 0; e.bleedT = 0; applyBleed(e, n); return { bleed: e.bleed }; },
    bleedExplode(stacks) { const e = G.enemies.find(x => !x.dead); if (!e) return null; e.hp = 999999; e.bleed = stacks || 5; e.bleedT = 4; const before = e.hp; explodeBleed(e); return { dmg: before - e.hp }; },
    gainStoneTest(n) { const b0 = meta.bloodstone || 0; const g = gainBloodstone(n); return { gained: g, delta: (meta.bloodstone || 0) - b0 }; },
    corpseBlast(x, y, mult) { corpseExplode(x, y, mult == null ? 1.0 : mult); return true; },
    gainAwakeTest(n) { gainAwake(n); return { aw: +P.aw.toFixed(2), awT: +P.awT.toFixed(2), awTMax: P.awTMax || 8 }; },
    trailInfo(wid) { const tier = weaponTier(wid); const spec = (SWING[wid] || [])[0] || {}; const base = spec.trail || [170, 240, 240]; return { tier: tier, base: base, col: evoTrailMix(wid, tier, base), glow: EVO3_GLOW[wid] || null, haloPass: tier >= 3, extraLayers: tier >= 2, heldSrc: weaponEvoHeldSrc(wid, tier) }; },
    setBleedOn(e, n) { if (e) { e.bleed = n; e.bleedT = 4; } return e ? e.bleed : -1; },
    // v1.4.19 QA hooks — 상태이상 도트 FX(화상·출혈) · w8/w9 화염 무기 Q
    setBurnOn(e, n) { if (e) { e.burn = n; e.burnT = 4; } return e ? e.burn : -1; },
    statusInfo(e) { if (e == null) e = G.enemies.find(x => !x.dead) || G.boss; if (!e) return null; return { type: e.type || 'boss', x: +e.x.toFixed(1), y: +e.y.toFixed(1), w: e.w, h: e.h, hp: e.hp, maxHp: e.maxHp, burn: e.burn, burnT: +e.burnT.toFixed(2), burnTick: +e.burnTick.toFixed(3), bleed: e.bleed, bleedT: +e.bleedT.toFixed(2), slowT: +(e.slowT || 0).toFixed(2), stun: +e.stun.toFixed(2), vx: +e.vx.toFixed(1) }; },
    fxAll() { return G.fx.map(f => ({ id: f._id, type: f.type, sheet: f.sheet || null, x: +(f.x != null ? f.x : (f.x1 != null ? f.x1 : 0)).toFixed(1), y: +(f.y != null ? f.y : (f.y1 != null ? f.y1 : 0)).toFixed(1), w: f.w ? +f.w.toFixed(1) : 0, r: f.r ? +f.r.toFixed(1) : 0, life: f.life || 0, delay: f.delay || 0, t: +(f.t || 0).toFixed(3), tier: f.tier || null, wisps: f.wisps || 0, power: f.power || 0, arcH: f.arcH || 0, y0: f.y0 != null ? +f.y0.toFixed(1) : null, x0: f.x0 != null ? +f.x0.toFixed(1) : null, x1: f.x1 != null ? +f.x1.toFixed(1) : null })); },
    fxOfType(type) { return G.fx.filter(f => f.type === type).map(f => ({ id: f._id, type: f.type, sheet: f.sheet || null, x: +(f.x != null ? f.x : 0).toFixed(1), y: +(f.y != null ? f.y : 0).toFixed(1), w: f.w ? +f.w.toFixed(1) : 0, r: f.r ? +f.r.toFixed(1) : 0, life: f.life || 0, t: +(f.t || 0).toFixed(3), tier: f.tier || null, wisps: f.wisps || 0, arcH: f.arcH || 0, x0: f.x0 != null ? +f.x0.toFixed(1) : null, x1: f.x1 != null ? +f.x1.toFixed(1) : null,
      variant: f.variant == null ? null : f.variant, ox: f.ox != null ? +f.ox.toFixed(2) : null, oy: f.oy != null ? +f.oy.toFixed(2) : null, k: f.k != null ? +f.k.toFixed(3) : null, dir: f.dir || null, tipX: f.tipX != null ? +f.tipX.toFixed(2) : null, tipY: f.tipY != null ? +f.tipY.toFixed(2) : null })); },
    // v1.4.20 QA hooks — w8 청록 채찍 펼쳐짐(변형 테이블·기하·손잡이 각도·마지막 채찍)
    whipInfo() { return { vars: JSON.parse(JSON.stringify(WHIP_VAR)), handleLen: WHIP_HANDLE_LEN, life: WHIP_LIFE }; },
    whipInkFor(variant, dir, ox, oy, scale) { return whipInk(whipGeom(variant, dir, ox, oy, scale)); },
    whipHandleAngle() { const sw = currentSwing(); return sw ? +whipHandleAngle(sw).toFixed(4) : null; },
    whipLast() { return P._whipLast ? JSON.parse(JSON.stringify(P._whipLast)) : null; },
    whipCurveAt(variant, dir, ox, oy, scale, uMax, tt, n) { return whipCurve(whipGeom(variant, dir, ox, oy, scale), uMax, tt, n || 14); },
    drawStats(reset) { const o = Object.assign({}, DRAW_STAT); if (reset) { DRAW_STAT.heldW8 = 0; DRAW_STAT.whipHandle = 0; DRAW_STAT.whipPass = 0; } return o; },
    sheetFx() { return G.fx.filter(f => f.type === 'sheet').map(f => ({ sheet: f.sheet, x: +f.x.toFixed(1), y: +f.y.toFixed(1), w: +f.w.toFixed(1), delay: +(f.delay || 0).toFixed(2), t: +(f.t || 0).toFixed(2), life: f.life })); },
    statusTexts() { return G.texts.filter(t => t.kind === 'burn' || t.kind === 'bleed').map(t => ({ str: t.str, kind: t.kind, color: t.color, size: t.size, x: +t.x.toFixed(1), y: +t.y.toFixed(1) })); },
    spriteBox(e) { if (e == null) e = G.enemies.find(x => !x.dead); if (!e || e.isBoss) return null; const A = animAtlas(false, 'enemy' + (e.def ? e.def.sprite : 0)); const img = IMG[e.sprite]; let dw, dh; if (A) { dw = A.M.cw * DOT; dh = A.M.ch * DOT; } else if (img) { dh = e.def.h + 4; dw = dh * img.width / img.height; } else return null; return { x: +(e.x - dw / 2).toFixed(2), y: +(e.y - dh).toFixed(2), w: +dw.toFixed(2), h: +dh.toFixed(2), atlas: !!A, cw: A ? A.M.cw : img.width, ch: A ? A.M.ch : img.height }; },
    aspd() { return +aspdMul().toFixed(3); },
    truths() { return (meta.truths || []).slice(); },
    setMetaGrade(map, id, g) { if (!meta.grade) meta.grade = { weapons: {}, armor: {} }; meta.grade[map][id] = g; recalcStats(); saveMeta(); return meta.grade[map][id]; },
    enemyDef(type) { return ENEMY_DEFS[type] ? Object.assign({}, ENEMY_DEFS[type]) : null; },
    enemyAnimKeys() { return Object.keys(typeof ENEMY_ANIM !== 'undefined' ? ENEMY_ANIM : {}); },
    spawnAt(type, x, act) { const e = spawnEnemy(type, x || 400, act || (G.room ? G.room.act : 1), false); return { type: e.type, hp: e.hp, x: e.x, y: e.y, fly: e.fly }; },
    enemyAt(i) { return G.enemies[i] || null; },
    dmgTo(e, mult, opts) { if (!e) return 0; return hitEnemy(e, mult == null ? 1 : mult, opts || {}); },
    panelForge(t) { panelForge(t || 'weapon'); },
    // v1.2.0 QA hooks: cooldown UI state (logic + DOM), weapon list, gate state
    cdInfo() {
      const pr = cdProgress();
      const dom = {};
      for (const [k, id] of [['dash', 'btn-dash'], ['q', 'btn-q'], ['swap', 'btn-swap']]) {
        const b = $(id), chip = $('cd-' + k);
        dom[k] = b ? { cdOn: b.classList.contains('cd-on'), cooling: b.classList.contains('cooling'), num: (b.querySelector('.cdnum') || {}).textContent || '', cdVar: b.style.getPropertyValue('--cd'),
          chip: chip ? { cool: chip.classList.contains('cool'), text: (chip.querySelector('b') || {}).textContent || '' } : null } : null;
      }
      return { progs: pr, dom };
    },
    weaponsAll() { return WEAPONS.map(w => ({ id: w.id, name: w.name, en: w.en, icon: w.icon, tags: w.tags.slice(), q: w.q.name, sw: w.sw.name, craft: w.craft })); },
    gateInfo() { const r = G.room; return r && r.gates ? r.gates.map(g => ({ x: g.x, w: g.w, open: !!g.open, openK: +g.openK.toFixed(3) })) : []; },
    // v1.4.15 — 감옥 철문 C-2안 제원(검사 프루브용): 3/4 측면 세로 철창문 · 천장 하우징 · 도르래 · 사슬 · 레버 정렬 실좌표
    gateGeomInfo() { const r = G.room; if (!r || !r.gates || !r.gates.length) return null; const q = gateGeom(r, r.gates[0]); const g0 = r.gates[0];
      const up = gateOpenAmt(g0);
      return { cx: q.cx, x0: q.x0, x1: q.x1, half: q.HALF, wSpan: q.W_SPAN, B: q.B, floorY: q.f, gateTop: q.gateTop, gateH: q.gateH,
        hFang: q.HH.fang, hBot: q.HH.bot, hLow: q.HH.low, hMid: q.HH.mid, hUp: q.HH.up, hTop: q.HH.top, hCrown: q.HH.crown,
        shift: q.SHIFT, bars: q.BARS, chainXs: q.chainXs.slice(), pulleyY: q.PULLEY_Y, pulleyR: q.PULLEY_R, hy0: q.HY0, hy1: q.HY1, hx0: q.hx0, hx1: q.hx1,
        leverX: q.leverX, leverChainX: q.leverChainX, leverToGateGap: q.leverToGateGap, leverTopY: q.leverTopY,
        open: !!g0.open, openK: +g0.openK.toFixed(3), up: +up.toFixed(3), tipY: +(q.B - up * q.SHIFT).toFixed(2), cacheN: Object.keys(GATE_C2_CACHE).length }; },
    gateC2URL() { const r = G.room; if (!r || !r.gates || !r.gates.length) return null; const q = gateGeom(r, r.gates[0]);
      const ck = q.act + '|' + q.cx.toFixed(1) + '|' + q.B.toFixed(1) + '|' + (q.A ? 'a' : 'n'); const c = GATE_C2_CACHE[ck];
      return c ? c.toDataURL('image/png') : null; },
    enemySpawns() { return G.enemies.map(e => ({ type: e.type, x: Math.round(e.x), y: Math.round(e.y), perched: !!e.perched, elite: !!e.elite, tier: e.tier || 1 })); },
  };

  boot();
})();
