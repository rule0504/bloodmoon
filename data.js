/* ============================================================
   블러드문: 월식의 성채 (BLOODMOON: CITADEL OF THE ECLIPSE) v1.4.20 — 데이터 정의 (v1.4.20: w8 청록 화염 채찍 평타·Q 도입·스왑 '펼쳐짐' 개편 — 손잡이 + 손끝에서 목표까지 12~16마디 S자 사인파 채찍이 extend→snap→retract · 1타 수평 S파동/2타 대각 상승/3타 긴 리치 감아치기+끝단 청록 폭발 · T1 청록/T2 은빛/T3 월식+은빛 2중 잔광 · v1.4.19: 상태이상(화상·출혈) 픽셀 도트 이펙트 개편 · 화염 무기 2종 Q 차별화 — w8 「영혼 불꽃 소용돌이」 · w9 「용암 분화구 강타」 · v1.4.18: 가시 피 건틀릿(w11) 양손 착용 · v1.4.17: 목재 발판 평면 2D 철제 장식 목재 빔 · v1.4.7: 유물 기억하기 등급/비용 · NPC 대사 1~2줄 압축 · 서기관 잔영 제거 · 첫 방 청록 잔불)
   ============================================================ */
'use strict';

const TAGS = {
  bleed: { key: 'bleed', name: '출혈', color: '#e0464e' },
  combo: { key: 'combo', name: '연타', color: '#7fe8ff' },
  heavy: { key: 'heavy', name: '강타', color: '#f0b35a' },
  swap:  { key: 'swap',  name: '교대', color: '#b98cff' },
  flame: { key: 'flame', name: '화염', color: '#ff8a3c' },
  ranged:{ key: 'ranged',name: '원거리', color: '#8fe08a' },
};

const WEAPONS = [
  {
    id: 'w0', name: '녹슨 철검', en: 'RUSTY IRON SWORD', icon: 'assets/weapon0.png', tags: [],
    desc: '성채 지하에서 끝까지 놓지 않았던 낡은 검. 균형 잡힌 3연베기.',
    atk: { name: '3연베기', cd: 0.50, mult: [1.0, 1.0, 1.38], range: 44, w: 40, h: 34, kb: 70 },
    q: { name: '지면 파쇄 내려찍기', mp: 18, cd: 5.5, desc: '살짝 도약해 묵직하게 내려찍는다 — 전방 대지가 갈라지며 바위 기둥이 솟구쳐 광역 강타·기절(1.0초).' },
    sw: { name: '방패 밀치기 반격', desc: '전방을 방패로 밀쳐내 넉백시키고 0.9초 기절시킨다 (1.5배).' },
    craft: 0,
  },
  {
    id: 'w1', name: '쌍단검', en: 'TWIN BLOOD DAGGERS', icon: 'assets/weapon1.png', tags: ['combo', 'bleed'],
    desc: '초고속 4연타. 매 타격이 출혈을 쌓는다.',
    atk: { name: '4연타', cd: 0.24, mult: [0.60, 0.60, 0.66, 0.96], range: 32, w: 30, h: 30, kb: 42 },
    q: { name: '그림자 표식 암살', mp: 20, cd: 6, desc: '전방 적들의 등 뒤를 스쳐 베며 붉은 표식을 새긴다 — 0.45초 뒤 표식이 일제히 혈폭발(1.9배·출혈 3).' },
    sw: { name: '독혈 단검 투척', desc: '부채꼴로 독이 밴 단검 3자루를 던진다 (각 1.0배·출혈).' },
    craft: 0,
  },
  {
    id: 'w2', name: '피의 대낫', en: 'CRIMSON BLOOD SCYTHE', icon: 'assets/weapon2.png', tags: ['bleed', 'heavy'],
    desc: '넓은 호선 베기. 묵직한 대신 한 번에 많은 적을 쓸어담는다.',
    atk: { name: '호선 베기', cd: 0.62, mult: [1.0, 1.2, 1.55], range: 58, w: 54, h: 52, kb: 120 },
    q: { name: '피의 소용돌이', mp: 22, cd: 7, desc: '제자리에서 거대 낫을 회전시켜 주변 적을 끌어당기며 다단 베기 — 매 타격 출혈을 쌓고 체력을 소량 흡수한다.' },
    sw: { name: '사형수의 끌어오기 사슬', desc: '전방으로 갈고리 사슬을 쏘아 적중한 적을 앞으로 끌어온다 (1.35배).' },
    craft: 25,
  },
  {
    id: 'w3', name: '납도 카타나', en: 'DARK IAIDO KATANA', icon: 'assets/weapon3.png', tags: ['combo', 'swap'],
    desc: '빠른 발도. 긴 리치와 준수한 연타 속도.',
    atk: { name: '발도', cd: 0.32, mult: [0.95, 1.05, 1.45], range: 52, w: 48, h: 30, kb: 60 },
    q: { name: '일섬 · 발도 공간참', mp: 20, cd: 6, desc: '0.18초 납도 자세 후 화면을 가르는 초고속 일섬 — 0.7초 뒤 참격선이 지연 폭발한다 (1.5배 → 1.9배).' },
    sw: { name: '거합 카운터', desc: '짧은 무적·패리 판정과 함께 반격 베기 — 이 창에 피격당하면 즉시 반격한다 (2.3배).' },
    craft: 25,
  },
  {
    id: 'w4', name: '성벽 장궁', en: 'RAMPART LONGBOW', icon: 'assets/weapon4.png', tags: ['ranged', 'heavy'],
    desc: '꾹 눌러 차지하면 관통하는 강화 화살 — 풀차지에 도달해도 버튼을 떼는 순간 발사된다. 원거리에서 안전하게.',
    atk: { name: '차지 사격', cd: 0.40, mult: [0.75, 1.65], range: 280, w: 12, h: 10, kb: 80 },
    q: { name: '월식의 화살비', mp: 24, cd: 7, desc: '상공에 월식 포탈을 열어 빛의 화살비 20발을 퍼붓고, 마지막에 관통 대화살이 중심에 내리꽂혀 청록 월식 충격파와 둔화를 남긴다 (화살 0.72배 · 대화살 2.9배).' },
    sw: { name: '비상 백플립 5연사', desc: '공중으로 치솟아 뒤로 백플립하며 부채꼴 5갈래 고속 관통 화살을 쏜다 — 착지 자리에 잔상이 남는다 (각 1.05배).' },
    craft: 25,
  },
  {
    id: 'w5', name: '결투가의 레이피어', en: 'SILVER DUELIST RAPIER', icon: 'assets/weapon5.png', tags: ['combo', 'swap'],
    desc: '초고속 직선 찌르기. 좁지만 빠르고 깊다.',
    atk: { name: '직선 찌르기', cd: 0.23, mult: [0.58, 0.58, 0.92], range: 46, w: 44, h: 18, kb: 46 },
    q: { name: '결투의 반격 태세', mp: 22, cd: 6.5, desc: '0.55초 전방 반격 태세 — 피격·투사체를 튕겨내고, 적이 근접하면 초고속 5연환 관통 찌르기가 터진다.' },
    sw: { name: '관통 돌진 찌르기', desc: '전방 120px을 관통하며 돌진 찌르기 (1.95배).' },
    craft: 25,
  },
  /* ---- v1.2.0 신규 7종 (레퍼런스 시안 4·6·7·8·10·11·12) ---- */
  {
    id: 'w6', name: '거대 대검', en: 'COLOSSAL GREATSWORD', icon: 'assets/weapon6.png', tags: ['heavy'],
    desc: '등신대만 한 강철 덩어리. 느리지만 넓은 호선 베기로 무리째 쓸어담는다.',
    atk: { name: '대검 호선 베기', cd: 0.72, mult: [1.15, 1.30, 1.85], range: 68, w: 66, h: 52, kb: 170, heavy: true },
    q: { name: '단두대 참수 강타', mp: 24, cd: 8, desc: '무겁게 들어 올린 거대 대검을 수직으로 내리찍어 서릿빛 강철 충격파를 일으킨다 (2.7배·광역 강타).' },
    sw: { name: '대검 횡소거', desc: '몸을 크게 돌리며 앞뒤로 대검을 넓게 쓸어낸다 (1.75배·높은 넉백).' },
    craft: 30,
  },
  {
    id: 'w7', name: '철사슬 창', en: 'IRON CHAIN SPEAR', icon: 'assets/weapon7.png', tags: ['heavy', 'combo'],
    desc: '사슬이 감긴 긴 철창. 리치가 압도적인 직선 3연 찌르기.',
    atk: { name: '사슬 창 3연타', cd: 0.34, mult: [0.80, 0.85, 1.35], range: 86, w: 82, h: 18, kb: 85 },
    q: { name: '사슬 투창 연쇄', mp: 22, cd: 6.5, desc: '창을 던져 전방을 꿰뚫은 뒤 사슬로 회수하며 맞은 적을 앞으로 끌어당긴다 (1.5배 → 0.8배·끌어오기).' },
    sw: { name: '선풍 창술', desc: '창을 사방으로 크게 휘둘러 주변을 쓸어낸다 3회 (타당 0.8배).' },
    craft: 30,
  },
  {
    id: 'w8', name: '청록 화염 채찍', en: 'TEAL-FLAME WHIP', icon: 'assets/weapon8.png', tags: ['combo', 'flame'],
    desc: '청록 영혼 불꽃으로 타오르는 채찍. 중거리 다단 휩쓸기와 화상.',
    atk: { name: '화염 채찍 휘두르기', cd: 0.42, mult: [0.85, 0.90, 1.30], range: 86, w: 82, h: 38, kb: 55, burn: 1 },
    q: { name: '영혼 불꽃 소용돌이', mp: 24, cd: 7, desc: '채찍을 휘둘러 청록 영혼 불꽃 회오리를 일으켜 주변 적을 빨아들이며 다단 화상 피해를 입힌다 (타격 0.85배 → 회오리 다단 0.36배·화상). 회오리가 끝난 바닥에는 3초간 청록 도깨비불 장판이 남아 밟은 적에게 지속 화상 스택과 이동속도 둔화를 입힌다.' },
    sw: { name: '화염 올가미', desc: '불꽃 채찍으로 적을 휘감아 끌어당기고 태운다 (1.5배·화상 2·기절 0.8초).' },
    craft: 30,
  },
  {
    id: 'w9', name: '용광로 파괴자', en: 'FORGE DESTROYER', icon: 'assets/weapon9.png', tags: ['heavy', 'flame'],
    desc: '용융된 심장이 박힌 거대 화염 망치. 강타마다 화상과 지진.',
    atk: { name: '용광로 망치 강타', cd: 0.70, mult: [1.10, 1.25, 1.80], range: 60, w: 58, h: 56, kb: 150, heavy: true, burn: 1 },
    q: { name: '용암 분화구 강타', mp: 26, cd: 8, desc: '거대 망치로 지면을 내려찍어 초대형 화산 분화구를 폭발시킨다 (2.5배·강한 넉백·기절 1초·화상 2). 폭발과 동시에 불타는 용암 바위 3발이 높은 포물선으로 흩뿌려지며 날아가 착탄 지점마다 폭발(1.25배)하고 2.6초간 지글거리는 용암 웅덩이를 남긴다.' },
    sw: { name: '회전 망치 폭풍', desc: '거대 망치를 제자리에서 회전시켜 주변을 4회 강타하고 불꽃을 흩뿌린다 (타당 0.75배·화상).' },
    craft: 35,
  },
  {
    id: 'w10', name: '고딕 머스킷', en: 'GOTHIC MUSKET', icon: 'assets/weapon10.png', tags: ['ranged', 'combo'],
    desc: '성당 기사단의 화승총. 총탄 2연발 뒤 총검 3연 찌르기로 이어지는 혼합 콤보.',
    atk: { name: '총탄 → 총검 3연타', cd: 0.42, mult: [1.05, 1.10, 1.55], range: 56, w: 52, h: 18, kb: 60, kind: 'musket' },
    q: { name: '은탄 일제 사격', mp: 22, cd: 6.5, desc: '관통하는 고속 은탄을 3연사한다 — 반동으로 몸이 살짝 밀려난다 (타당 1.15배).' },
    sw: { name: '총검 돌진 사격', desc: '총검을 앞세워 돌진해 찌른 뒤 0대에 은탄을 한 발 쏜다 (1.6배 → 1.2배).' },
    craft: 30,
  },
  {
    id: 'w11', name: '가시 피 건틀릿', en: 'SPIKED BLOOD GAUNTLETS', icon: 'assets/weapon11.png', tags: ['combo', 'bleed'],
    desc: '피에 굶주린 가시 건틀릿 양손. 초근접 펀치·어퍼컷 4연타.',
    atk: { name: '가시 연타·어퍼컷', cd: 0.24, mult: [0.58, 0.60, 0.66, 1.12], range: 28, w: 30, h: 36, kb: 38, bleed: 1 },
    q: { name: '혈귀 연환 쇄도', mp: 20, cd: 6, desc: '전방으로 쇄도하며 연타를 퍼붓고 어퍼컷으로 폭발시킨다 (연타 4회 0.5배 → 폭발 2.0배·출혈 2).' },
    sw: { name: '지진 강타 어퍼컷', desc: '지면을 박차 올려 강력한 어퍼컷을 꽂아 넣는다 (1.7배·기절 0.9초·출혈 2).' },
    craft: 35,
  },
  {
    id: 'w12', name: '봉인된 금서', en: 'FORBIDDEN GRIMOIRE', icon: 'assets/weapon12.png', tags: ['ranged', 'swap'],
    desc: '사슬로 봉인된 금단의 마도서. 원거리 저주 마법탄을 쏘아 보낸다.',
    atk: { name: '저주 마법탄', cd: 0.52, mult: [1.0, 1.05, 1.5], range: 260, w: 16, h: 14, kb: 50, kind: 'cast' },
    q: { name: '금서 해방 · 심연의 원령', mp: 26, cd: 8, desc: '금서의 봉인이 풀리며 적을 추적하는 심연의 원령 구슬 6발을 소환한다 (타당 0.75배).' },
    sw: { name: '저주 결계 폭발', desc: '전방에 저주의 결계를 내려 0.25초 뒤 폭발시킨다 (1.9배·광역·화상 2).' },
    craft: 35,
  },
];

/* 유물 25종 — 아이콘 인덱스는 relics.png 5x5 순서와 1:1 */
const RELICS = [
  { name: '피에 굶주린 송곳니', tags: ['bleed', 'combo'], desc: '출혈 걸린 적 타격 시 피해 +15%.' },
  { name: '녹슨 혈액 주사기', tags: ['bleed', 'swap'], desc: '출혈 적 처치 시 체력 4 회복.' },
  { name: '붉은 가시 반지', tags: ['bleed', 'heavy'], desc: '피격 시 주변 적에게 출혈 3스택 반사.' },
  { name: '왕녀의 찢어진 손수건', tags: ['bleed', 'flame'], desc: '출혈 폭발 시 주변 적에게 출혈 전염.' },
  { name: '질풍의 깃털', tags: ['combo', 'swap'], desc: '15콤보 이상일 때 공속 +25% · 이속 +15%.' },
  { name: '청록 번개 인장', tags: ['combo', 'flame'], desc: '5타 적중마다 적 머리 위로 청록 번개 낙하.' },
  { name: '쌍둥이 그림자 거울', tags: ['combo', 'ranged'], desc: '25% 확률로 평타·투사체 1회 추가 발사.' },
  { name: '폭주하는 심장 태엽', tags: ['combo', 'bleed'], desc: '콤보가 유지되는 동안 치명타 확률 최대 +30%.' },
  { name: '사형수의 쇠구슬', tags: ['heavy', 'bleed'], desc: '풀피 적 첫 타격 피해 +50% + 강한 넉백.' },
  { name: '성채 돌기둥 파편', tags: ['heavy', 'ranged'], desc: '적이 벽에 부딪히면 큰 충돌 피해 + 기절 0.8초.' },
  { name: '거인의 낡은 건틀릿', tags: ['heavy', 'swap'], desc: 'Q스킬 피해 +35% · 범위 +20%.' },
  { name: '부서진 철갑 흉갑', tags: ['heavy'], desc: '평타·Q 시전 중 슈퍼아머 + 받는 피해 -15%.' },
  { name: '변화의 쌍검집', tags: ['swap', 'combo'], desc: '무기 스왑 시 2초간 공속 +40% · 치명 +20%.' },
  { name: '잔상의 망토 조각', tags: ['swap', 'ranged'], desc: '대시·스왑 자리에 1.5초 뒤 터지는 청록 잔상 생성.' },
  { name: '신속의 모래시계', tags: ['swap'], desc: '스왑 시 대기 무기의 Q 쿨타임 1.5초 감소.' },
  { name: '유령 기사 박차', tags: ['swap', 'heavy'], desc: '공중에서 스왑 시 강력한 하강 찍기 충격파.' },
  { name: '꺼지지 않는 청록 불씨', tags: ['flame', 'combo'], desc: '모든 공격이 화염 도트 부여 (최대 5중첩).' },
  { name: '재의 촛대', tags: ['flame', 'heavy'], desc: '불타는 적 처치 시 시체 폭발.' },
  { name: '금단의 저주 인형', tags: ['flame', 'bleed'], desc: '상태이상 걸린 적에게 모든 피해 +25%.' },
  { name: '월식의 검은 성배', tags: ['flame', 'swap'], desc: '화염 틱이 터질 때마다 각성 게이지 추가 충전.' },
  { name: '매의 눈 단안경', tags: ['ranged', 'heavy'], desc: '적과 멀수록 피해 최대 +40%.' },
  { name: '끝없는 화살통', tags: ['ranged', 'combo'], desc: '투사체 관통 +1 · 탄속 +30%.' },
  { name: '부서진 성물 방패', tags: [], desc: '방마다 1회 피격을 무효화하는 보호막.' },
  { name: '불사의 붉은 성흔', tags: [], desc: '한 판에 1회, 사망 시 체력 35%로 즉시 부활 + 충격파.' },
  { name: '탐욕의 황금 저울', tags: [], desc: '보유 코인 100개당 모든 피해 +6% (최대 +42%).' },
].map((r, i) => ({ ...r, id: i, icon: `assets/relic${i}.png` }));

/* v1.4.7 — 유물 기억하기: 등급/티어별 기억 비용(기억의 파편 ✦ 소모 → 영구 해금)
   태그 2개 = 일반 ✦30 · 태그 1개 = 정예 ✦45 · 태그 0개(특수) = 전설 ✦60 */
const RELIC_MEMORY_TIERS = [
  { key: 'normal', name: '일반', cost: 30, color: '#8ff5ea' },
  { key: 'elite',  name: '정예', cost: 45, color: '#c39bff' },
  { key: 'myth',   name: '전설', cost: 60, color: '#ffd76a' },
];
const RELIC_MEMORY_TIER = RELICS.map(r => r.tags.length >= 2 ? 0 : r.tags.length === 1 ? 1 : 2);
const RELIC_MEMORY_COST = RELICS.map((r, i) => RELIC_MEMORY_TIERS[RELIC_MEMORY_TIER[i]].cost);

const ARMORS = [
  { id: 'basic', name: '기본 병사', en: 'BASIC SOLDIER', img: 'assets/armor_basic.png',
    desc: '낡은 천옷과 녹슨 어깨갑옷. 아무것도 아닌 자의 출발점.', sets: [], cost: 0 },
  { id: 'assassin', name: '암살자 망토', en: 'ASSASSIN CLOAK', img: 'assets/armor_assassin.png',
    desc: '기동 · 치명 특화', cost: 12,
    sets: ['2세트 · 이속 +15% · 대시 쿨 -20%', '3세트 · 대시 후 첫 타 확정 치명', '4세트 · 스왑 타격 시 그림자 분신 추가타'] },
  { id: 'heavy', name: '중갑 기사', en: 'HEAVY KNIGHT', img: 'assets/armor_heavy.png',
    desc: '생존 · 강타 특화', cost: 12,
    sets: ['2세트 · 최대 HP +40 · 받는 피해 -15%', '3세트 · 평타·Q 시전 중 슈퍼아머', '4세트 · 피격 시 3초 피해 반감 + 반격 충격파'] },
  { id: 'blood', name: '피의 광전사', en: 'BLOOD BERSERKER', img: 'assets/armor_blood.png',
    desc: '출혈 · 폭주 특화', cost: 14,
    sets: ['2세트 · 출혈 적 공격 시 공속 +20%', '3세트 · 체력이 낮을수록 피해 최대 +45%', '4세트 · 적 처치 시 피의 폭발 + 체력 흡혈'] },
  { id: 'dawn', name: '여명의 성역 갑옷', en: 'DAWN SANCTUM ARMOR', img: 'assets/armor_dawn.png',
    desc: '붉은 달에 맞서는 청록 불씨의 최후의 인간 갑옷', cost: 18,
    sets: ['2세트 · 공격력 +15% · MP 회복 +50%', '3세트 · 각성 게이지 획득 +50% · 받는 피해 -10%', '4세트 · 각성 중 피해 +30% · 여명 파동 주기 발동'] },
];

const ARMOR_PARTS = ['투구', '흉갑', '장갑', '부츠'];   // v1.4.8 — 파츠별 제작서·파츠별 제작 단위(0 투구 · 1 흉갑 · 2 장갑 · 3 부츠)

/* 기억의 신전 패시브 (구 v1.1.0 10종 — v1.4.0 SKILL_TREE 로 흡수, 구 세이브 이관·레거시 API 용으로 보존) */
const PASSIVES = [
  { id: 'hp', name: '기억의 갑주', desc: '최대 체력 +12', max: 5, cost: lv => 25 + lv * 10 },
  { id: 'atk', name: '기억의 검날', desc: '공격력 +8%', max: 5, cost: lv => 30 + lv * 12 },
  { id: 'aspd', name: '기억의 신속', desc: '공격 속도 +6%', max: 5, cost: lv => 40 + lv * 14 },
  { id: 'crit', name: '기억의 예리함', desc: '치명타 확률 +5% · 치명타 피해 +8%', max: 5, cost: lv => 35 + lv * 12 },
  { id: 'slot7', name: '확장된 기억', desc: '유물 슬롯 7칸 개방 (기본 6칸)', max: 1, cost: () => 80 },
  { id: 'dash', name: '연회귀의 발걸음', desc: '대시 충전 +1', max: 1, cost: () => 70 },
  { id: 'mp', name: '침묵의 명상', desc: '최대 MP +15 · MP 회복 +25%', max: 3, cost: lv => 35 + lv * 10 },
  { id: 'swap', name: '균열의 걸음', desc: '무기 교대 쿨타임 -12% · 교대 일격 피해 +10%', max: 3, cost: lv => 40 + lv * 15 },
  { id: 'greed', name: '탐욕의 기억', desc: '기억의 파편 · SOULS 획득 +12%', max: 3, cost: lv => 30 + lv * 12 },
  { id: 'focus', name: '고요한 호흡', desc: '초당 체력 +0.4 재생 · 방 클리어 시 최대 체력 2% 회복', max: 3, cost: lv => 35 + lv * 12 },
];

/* ============================================================
   v1.4.0 — 기억의 신전 스킬 트리 (스토리 5갈래 × 6단 · 총 50노드)
   중심 핵 「회귀의 낙인」에서 다섯 갈래가 뻗어 나온다. 각 갈래는 6단(1~6) · 10노드며,
   인접 갈래의 T3 사슬 교차 연결(chains)로 섞어 찍는 혼합 빌드도 가능하다.
   모든 노드의 fx 키는 game.js 의 skVal(key) 로 실제 전투/스탯에 연결되어 있다.
   ============================================================ */
const SKILL_TREE = (function () {
  const branches = [
    { id: 'blood',   name: '피의 낙인',     glyph: '🩸', color: '#e0464e', sub: '출혈 · 강타 · 광폭',       theme: '2~3막 피의 납골당과 처형인의 기억',       awaken: 'blood_t6a',   awakenName: '혈월의 포식자' },
    { id: 'dawn',    name: '여명의 불씨',   glyph: '🛡', color: '#e9c46a', sub: '생존 · 재생 · 수호', theme: '폐허 마을의 청록 화훗불과 마지막 인간 기사', awaken: 'dawn_t6a',    awakenName: '꺼지지 않는 불씨' },
    { id: 'eclipse', name: '월식의 그림자', glyph: '🌙', color: '#4de3d2', sub: '신속 · 대시 · 교대 · 치명', theme: '멈춘 밤을 베고 넘나드는 무명자의 몸놀림',   awaken: 'eclipse_t6a', awakenName: '월식의 잔영' },
    { id: 'ember',   name: '성채의 업화',   glyph: '🔥', color: '#ff8a3c', sub: '화염 · 원거리 · Q 스킬',  theme: '용광로·성벽 궁수·봉인된 금서의 비술',     awaken: 'ember_t6a',   awakenName: '붉은 달의 심판' },
    { id: 'archive', name: '기억의 서고',   glyph: '👁', color: '#b98cff', sub: '유물 · 혈석 · 각성',     theme: '사제 없는 기억의 신전과 눈먼 서기관의 기록', awaken: 'archive_t6a', awakenName: '기억의 주인' },
  ];
  const SUBCOL = { l: 0, c: 1, r: 2 };
  // [tier, sub, id, name, glyph, max, sp, fx, desc, req[]]
  const raw = {
    blood: [
      [1, 'c', 'blood_t1c', '선혈의 각인', '🩸', 3, 1, { bleedDmgPct: 0.15 }, '출혈 폭발 피해 +15%', null],
      [2, 'l', 'blood_t2l', '벌어진 상처', '🗡', 3, 1, { bleedExtraStack: 0.18 }, '출혈을 새길 때 18% 확률로 1중첩 추가', ['blood_t1c']],
      [2, 'r', 'blood_t2r', '기억의 검날', '⚔', 5, 1, { atkPct: 0.08 }, '모든 공격 피해 +8%', ['blood_t1c']],
      [3, 'l', 'blood_t3l', '단죄의 강타', '🪓', 3, 1, { heavyDmgPct: 0.10 }, '강타 · Q · 교대 등 무거운 공격 피해 +10%', ['blood_t2l']],
      [3, 'c', 'blood_t3c', '갈증의 잔향', '❤', 3, 1, { bleedLifesteal: 1 }, '출혈 중인 적을 타격할 때마다 체력 +1', ['blood_t2l', 'blood_t2r']],
      [3, 'r', 'blood_t3r', '광기의 맥박', '💢', 3, 1, { lowHpDmgPct: 0.12 }, '체력 50% 이하일 때 피해 +12%', ['blood_t2r', 'dawn_t3l']],
      [4, 'l', 'blood_t4l', '파열의 쐐기', '💥', 2, 1, { bleedExplodePct: 0.20 }, '출혈 폭발 피해 +20%', ['blood_t3l', 'blood_t3c']],
      [4, 'r', 'blood_t4r', '학살의 만취', '🔥', 2, 1, { bleedKillHeal: 2 }, '출혈 중인 적 처치 시 체력 +2', ['blood_t3c', 'blood_t3r']],
      [5, 'c', 'blood_t5c', '피의 계약', '🔺', 1, 2, { bleedExplodeMult: 0.5 }, '출혈 5중첩 폭발이 1.5배로 커지고 폭발 범위 +35%', ['blood_t4l', 'blood_t4r']],
      [6, 'c', 'blood_t6a', '혈월의 포식자', '🌑', 1, 3, { awakenBlood: 1 }, '각성 — 출혈 폭발 피해 ×2.2 · 범위 +20% · 출혈 적 처치 시 2초 광폭(피해 +25% · 공속 +15%)', ['blood_t5c']],
    ],
    dawn: [
      [1, 'c', 'dawn_t1c', '기억의 갑주', '🛡', 5, 1, { maxHpFlat: 12 }, '최대 체력 +12', null],
      [2, 'l', 'dawn_t2l', '고요한 호흡', '🕊', 3, 1, { hpRegenFlat: 0.4, roomClearHealPct: 0.02 }, '초당 체력 +0.4 재생 · 방 클리어 시 최대 체력 2% 회복', ['dawn_t1c']],
      [2, 'r', 'dawn_t2r', '침묵의 명상', '📿', 3, 1, { maxMpFlat: 15, mpRegenPct: 0.25 }, '최대 MP +15 · MP 회복 +25%', ['dawn_t1c']],
      [3, 'l', 'dawn_t3l', '강건한 육신', '🏰', 3, 1, { dmgTakenPct: 0.03 }, '받는 피해 -3%', ['dawn_t2l', 'blood_t3r']],
      [3, 'c', 'dawn_t3c', '불씨의 가호', '✨', 3, 1, { emberShieldPct: 0.08 }, '전투 방 진입 시 최대 체력 8%의 불씨 보호막', ['dawn_t2l', 'dawn_t2r']],
      [3, 'r', 'dawn_t3r', '여명의 반격', '⚡', 2, 1, { counterWaveLv: 1 }, '피격 시 반격 충격파(쿨 3초) — 2레벨은 위력 1.5배 · 쿨 2초', ['dawn_t2r', 'eclipse_t3l']],
      [4, 'l', 'dawn_t4l', '성역의 결계', '❇', 2, 1, { lowHpRegen: 1.5 }, '체력 30% 이하일 때 초당 체력 +1.5 재생', ['dawn_t3l', 'dawn_t3c']],
      [4, 'r', 'dawn_t4r', '불굴의 심지', '🕯', 2, 1, { lowHpDmgReducePct: 0.08 }, '체력 50% 이하일 때 받는 피해 -8%', ['dawn_t3c', 'dawn_t3r']],
      [5, 'c', 'dawn_t5c', '새벽의 서약', '✝', 1, 2, { maxHpPct: 0.08, mpRegenPct: 0.20 }, '최대 체력 +8% · MP 회복 +20%', ['dawn_t4l', 'dawn_t4r']],
      [6, 'c', 'dawn_t6a', '꺼지지 않는 불씨', '🛡', 1, 3, { awakenDawn: 1 }, '각성 — 구역당 1회 사망을 막고 HP 25%로 부활 + 청록 파동(주변 피해 · 기절 0.6초)', ['dawn_t5c']],
    ],
    eclipse: [
      [1, 'c', 'eclipse_t1c', '기억의 신속', '⚡', 5, 1, { aspdPct: 0.06 }, '공격 속도 +6%', null],
      [2, 'l', 'eclipse_t2l', '가벼운 발놀림', '👟', 3, 1, { moveSpeedPct: 0.05 }, '이동 속도 +5%', ['eclipse_t1c']],
      [2, 'r', 'eclipse_t2r', '기억의 예리함', '🎯', 5, 1, { critChance: 0.05, critDmgPct: 0.08 }, '치명타 확률 +5% · 치명타 피해 +8%', ['eclipse_t1c']],
      [3, 'l', 'eclipse_t3l', '연회귀의 발걸음', '🌀', 1, 1, { dashCharge: 1 }, '대시 충전 +1', ['eclipse_t2l', 'dawn_t3r']],
      [3, 'c', 'eclipse_t3c', '균열의 걸음', '🔀', 3, 1, { swapCdPct: 0.12, swapDmgPct: 0.10 }, '교대 쿨타임 -12% · 교대 일격 피해 +10%', ['eclipse_t2l', 'eclipse_t2r']],
      [3, 'r', 'eclipse_t3r', '칼날의 잔상', '💠', 3, 1, { dashSlash: 0.55 }, '대시 중 스쳐 지나는 적을 잔상으로 벤다 (레벨당 0.55배)', ['eclipse_t2r', 'ember_t3l']],
      [4, 'l', 'eclipse_t4l', '월하의 검무', '🌙', 3, 1, { comboDmgPct: 0.06 }, '5콤보 이상일 때 피해 +6%', ['eclipse_t3l', 'eclipse_t3c']],
      [4, 'r', 'eclipse_t4r', '그림자 매복', '🗡', 1, 1, { swapGuaranteedCrit: 1, swapDmgPct: 0.10 }, '교대 직후 첫 교대 일격 확정 치명타 · 교대 피해 +10%', ['eclipse_t3c', 'eclipse_t3r']],
      [5, 'c', 'eclipse_t5c', '교대의 달무리', '🌗', 1, 2, { swapBuffT: 1.5, swapCdPct: 0.10 }, '교대 버프 지속 +1.5초 · 교대 쿨타임 -10%', ['eclipse_t4l', 'eclipse_t4r']],
      [6, 'c', 'eclipse_t6a', '월식의 잔영', '🌒', 1, 3, { awakenEclipse: 1 }, '각성 — 무기 교대 후 2.5초간 모든 공격에 그림자 분신이 동시 타격(0.6배)', ['eclipse_t5c']],
    ],
    ember: [
      [1, 'c', 'ember_t1c', '불씨의 손길', '🔥', 3, 1, { burnDmgPct: 0.10 }, '화상 피해 +10%', null],
      [2, 'l', 'ember_t2l', '예리한 시선', '🏹', 3, 1, { rangedDmgPct: 0.08 }, '원거리 투사체 피해 +8%', ['ember_t1c']],
      [2, 'r', 'ember_t2r', '바람의 탄도', '💨', 2, 1, { projSpeedPct: 0.12 }, '투사체 속도 +12%', ['ember_t1c']],
      [3, 'l', 'ember_t3l', '화염 폭발', '💥', 2, 1, { burnRadiusPct: 0.20 }, '불타는 적 처치 폭발 범위 +20%', ['ember_t2l', 'eclipse_t3r']],
      [3, 'c', 'ember_t3c', '빠른 주문', '⏱', 3, 1, { qCdPct: 0.08 }, 'Q 스킬 쿨타임 -8%', ['ember_t2l', 'ember_t2r']],
      [3, 'r', 'ember_t3r', '절약의 호흡', '📜', 3, 1, { qMpPct: 0.08 }, 'Q 스킬 MP 소모 -8%', ['ember_t2r', 'archive_t3l']],
      [4, 'l', 'ember_t4l', '꿰뚫는 화살', '🎯', 2, 1, { projPierce: 1 }, '투사체 관통 +1', ['ember_t3l', 'ember_t3c']],
      [4, 'r', 'ember_t4r', '겹불', '♨', 1, 1, { burnCap: 2 }, '화상 최대 중첩 +2 (5 → 7)', ['ember_t3c', 'ember_t3r']],
      [5, 'c', 'ember_t5c', '붉은 달의 인장', '🔺', 1, 2, { qDmgPct: 0.20, burnDmgPct: 0.15 }, 'Q 스킬 피해 +20% · 화상 피해 +15%', ['ember_t4l', 'ember_t4r']],
      [6, 'c', 'ember_t6a', '붉은 달의 심판', '☄', 1, 3, { awakenEmber: 1 }, '각성 — Q 스킬 발동 시 화염/월식 탄환 3발을 부채꼴로 동시 사출 (각 0.8배 · 화상 1)', ['ember_t5c']],
    ],
    archive: [
      [1, 'c', 'archive_t1c', '탐욕의 기억', '👁', 3, 1, { greedPct: 0.12 }, '기억의 파편 · SOULS 획득 +12%', null],
      [2, 'l', 'archive_t2l', '확장된 기억', '📖', 1, 1, { relicSlot: 1 }, '유물 슬롯 +1 (7칸)', ['archive_t1c']],
      [2, 'r', 'archive_t2r', '혈석의 감각', '💎', 2, 1, { bloodstoneChance: 0.25 }, '혈석을 얻을 때 25% 확률로 +1', ['archive_t1c']],
      [3, 'l', 'archive_t3l', '설계도의 기억', '📐', 2, 1, { blueprintPct: 0.20 }, '설계도 · 제작서 획득 확률 +20%', ['archive_t2l', 'ember_t3r']],
      [3, 'c', 'archive_t3c', '각성의 잔불', '✦', 3, 1, { awakeGainPct: 0.12 }, '각성 게이지 획득 +12%', ['archive_t2l', 'archive_t2r']],
      [3, 'r', 'archive_t3r', '각성의 지속', '⌛', 2, 1, { awakeDurFlat: 1.5 }, '각성 지속시간 +1.5초', ['archive_t2r']],
      [4, 'l', 'archive_t4l', '서기관의 눈', '🔍', 2, 1, { fragmentPct: 0.15 }, '기억의 파편 획득 +15%', ['archive_t3l', 'archive_t3c']],
      [4, 'r', 'archive_t4r', '여덟 번째 기억', '🕳', 1, 1, { relicSlot: 1 }, '유물 슬롯 +1 (8칸)', ['archive_t3c', 'archive_t3r']],
      [5, 'c', 'archive_t5c', '서고의 열쇠', '🔑', 1, 2, { awakeGainPct: 0.15, greedPct: 0.15 }, '각성 게이지 획득 +15% · 파편 · SOULS 획득 +15%', ['archive_t4l', 'archive_t4r']],
      [6, 'c', 'archive_t6a', '기억의 주인', '👑', 1, 3, { awakenArchive: 1 }, '각성 — 회귀 시작 시 무작위 유물 1개와 혈석 2개를 가지고 출발', ['archive_t5c']],
    ],
  };
  // 이관 매핑 (구 v1.1.0 패시브 10종 → 트리 노드)
  const legacyMap = { hp: 'dawn_t1c', atk: 'blood_t2r', aspd: 'eclipse_t1c', crit: 'eclipse_t2r', slot7: 'archive_t2l', dash: 'eclipse_t3l', mp: 'dawn_t2r', swap: 'eclipse_t3c', greed: 'archive_t1c', focus: 'dawn_t2l' };
  const legendName = { hp: 'hp', atk: 'atk', aspd: 'aspd', crit: 'crit', slot7: 'slot7', dash: 'dash', mp: 'mp', swap: 'swap', greed: 'greed', focus: 'focus' };
  const nodes = [];
  branches.forEach((br, bi) => {
    (raw[br.id] || []).forEach(function (d) {
      const tier = d[0], sub = d[1];
      let legacy = null;
      for (const k in legacyMap) if (legacyMap[k] === d[2]) legacy = k;
      nodes.push({
        id: d[2], branch: br.id, bi: bi, tier: tier, row: tier - 1, col: bi * 4 + SUBCOL[sub], sub: sub,
        name: d[3], glyph: d[4], max: d[5], sp: d[6], fx: d[7], desc: d[8], req: d[9] || [],
        legacy: legacy, awaken: tier === 6, branchName: br.name, color: br.color,
      });
    });
  });
  // 인접 갈래 T3 사슬 교차 연결 (시각적 사슬 + OR 대체 선행 조건으로 nodes.req 에 이미 포함됨)
  const chains = [['blood_t3r', 'dawn_t3l'], ['dawn_t3r', 'eclipse_t3l'], ['eclipse_t3r', 'ember_t3l'], ['ember_t3r', 'archive_t3l']];
  const core = { id: 'core', name: '회귀의 낙인', glyph: '🌒', col: 9, row: -1, desc: '월식의 군주가 찍은 불멸의 족쇄. 다섯 갈래의 기억이 여기서 뻗어 나온다.' };
  return { core: core, branches: branches, nodes: nodes, chains: chains, legacyMap: legacyMap, grid: { cols: 19, rows: 7 } };
})();
/* v1.4.0 — SP 구매 곡선: n번째(0부터) SP 가격 = 20 + min(30, floor(n/2)) × 6  (20,20,26,26,…,200 상한) */
function spBuyCost(n) { return 20 + Math.min(30, Math.floor((n || 0) / 2)) * 6; }

/* v1.1.0 — 마을 대장간 제작 등급 (영구). 회귀해도 유지된다.
   v1.4.0 — 등급 → 무기 외형 진화 티어 매핑: 일반=T1(기본) · 희귀=T2(고딕 제련) · 영웅/전설=T3(각성 성유물) */
const WEAPON_GRADES = [
  { key: 'common', name: '일반', stars: 1, atk: 1.00, tier: 1 },
  { key: 'rare',   name: '희귀', stars: 2, atk: 1.12, tier: 2 },
  { key: 'hero',   name: '영웅', stars: 3, atk: 1.26, tier: 3 },
  { key: 'legend', name: '전설', stars: 4, atk: 1.45, tier: 3 },
];
const WEAPON_TIERS = [
  null,
  { t: 1, key: 'base', name: '기본', en: 'T1 · BASE', desc: '손때 밴 원래 무기 외형 그대로.' },
  { t: 2, key: 'gothic', name: '고딕 제련', en: 'T2 · GOTHIC FORGED', desc: '정제된 은빛 고딕 각인 · 날카로운 하이라이트 · 미세한 룬 문양 (실루엣 유지).' },
  { t: 3, key: 'relic', name: '각성 성유물', en: 'T3 · AWAKENED RELIC', desc: '무기 윤곽을 감싸는 무기 테마 룬 발광(혈월 진홍 · 월식 청록 · 용암 주황 · 심연 보라) · 밀착 오라 · 강화된 궤적 잔광.' },
];
/* v1.4.0 — 무기 외형 진화 스프라이트 경로 (T1 → T2 → T3). 각 배열은 [T1, T2, T3] */
const WEAPON_EVO_HELD = {
  w0: ['assets/held_w0.png', 'assets/held_w0_t2.png', 'assets/held_w0_t3.png'],
  w1: ['assets/held_w1.png', 'assets/held_w1_t2.png', 'assets/held_w1_t3.png'],
  w2: ['assets/held_w2.png', 'assets/held_w2_t2.png', 'assets/held_w2_t3.png'],
  w3: ['assets/held_w3.png', 'assets/held_w3_t2.png', 'assets/held_w3_t3.png'],
  w4: ['assets/held_w4.png', 'assets/held_w4_t2.png', 'assets/held_w4_t3.png'],
  w5: ['assets/held_w5.png', 'assets/held_w5_t2.png', 'assets/held_w5_t3.png'],
  w6: ['assets/held_w6.png', 'assets/held_w6_t2.png', 'assets/held_w6_t3.png'],
  w7: ['assets/held_w7.png', 'assets/held_w7_t2.png', 'assets/held_w7_t3.png'],
  w8: ['assets/held_w8.png', 'assets/held_w8_t2.png', 'assets/held_w8_t3.png'],
  w9: ['assets/held_w9.png', 'assets/held_w9_t2.png', 'assets/held_w9_t3.png'],
  w10: ['assets/held_w10.png', 'assets/held_w10_t2.png', 'assets/held_w10_t3.png'],
  w11: ['assets/held_w11.png', 'assets/held_w11_t2.png', 'assets/held_w11_t3.png'],
  w12: ['assets/held_w12.png', 'assets/held_w12_t2.png', 'assets/held_w12_t3.png'],
};
const WEAPON_EVO_ICON = {
  w0: ['assets/weapon0.png', 'assets/weapon0_t2.png', 'assets/weapon0_t3.png'],
  w1: ['assets/weapon1.png', 'assets/weapon1_t2.png', 'assets/weapon1_t3.png'],
  w2: ['assets/weapon2.png', 'assets/weapon2_t2.png', 'assets/weapon2_t3.png'],
  w3: ['assets/weapon3.png', 'assets/weapon3_t2.png', 'assets/weapon3_t3.png'],
  w4: ['assets/weapon4.png', 'assets/weapon4_t2.png', 'assets/weapon4_t3.png'],
  w5: ['assets/weapon5.png', 'assets/weapon5_t2.png', 'assets/weapon5_t3.png'],
  w6: ['assets/weapon6.png', 'assets/weapon6_t2.png', 'assets/weapon6_t3.png'],
  w7: ['assets/weapon7.png', 'assets/weapon7_t2.png', 'assets/weapon7_t3.png'],
  w8: ['assets/weapon8.png', 'assets/weapon8_t2.png', 'assets/weapon8_t3.png'],
  w9: ['assets/weapon9.png', 'assets/weapon9_t2.png', 'assets/weapon9_t3.png'],
  w10: ['assets/weapon10.png', 'assets/weapon10_t2.png', 'assets/weapon10_t3.png'],
  w11: ['assets/weapon11.png', 'assets/weapon11_t2.png', 'assets/weapon11_t3.png'],
  w12: ['assets/weapon12.png', 'assets/weapon12_t2.png', 'assets/weapon12_t3.png'],
};
/* v1.4.2 — 무기 등급 진화(T1→T2→T3) 평타·Q·교대 스킬 진화 스펙.
   각 배열은 [T1, T2, T3] — 대장간 카드 표시 · QA · game.js 진화 스킬 로직이 함께 읽는다. */
const WEAPON_EVO_SKILLS = {
  w0: { atk: ['3연베기 기본 호선', '3타 은빛 이중 호선', '3타 혈월 진홍 관통 검기 + 대지 균열'],
        q:   ['지면 파쇄 — 바위 기둥 1개', '3연 은빛 충격 기둥', '혈월 대지 균열 5기둥'],
        sw:  ['방패 밀치기 + 기절 0.9초', '은빛 방패 강타 (이펙트 확대)', '방패 밀치기 + 혈월 전방 충격파'] },
  w1: { atk: ['4연타 기본', '4타 교차 스파크', '4타 그림자 분신 잔영 추가타'],
        q:   ['그림자 표식 → 0.45초 뒤 일제 혈폭발', '십자 표식 혈폭발', '분신 3기 연쇄 혈폭'],
        sw:  ['독혈 단검 부채꼴 3발', '독혈 단검 부채꼴 4발', '독혈 단검 부채꼴 5발'] },
  w2: { atk: ['호선 베기 3연 기본', '3타 사슬 회전 참격', '3타 혈월 소용돌이 + 초승달 검기'],
        q:   ['피의 소용돌이 7틱 흡인·흡혈', '사슬 소용돌이 (범위·흡인 강화)', '거대 혈월 진홍 토네이도 (흡인·흡혈 대폭 강화)'],
        sw:  ['사형수 사슬 끌어오기', '강화 사슬 끌어오기', '끌어온 뒤 혈월 폭발'] },
  w3: { atk: ['발도 3연 기본', '3타 교차 스파크', '3타 잔영 다단 베기'],
        q:   ['일섬 1선 → 지연 폭발', '일섬 십자 균열 → 지연 폭발', '3중 심연 자색 공간참 지연 폭발'],
        sw:  ['거합 카운터 반격', '강화 거합 카운터', '반격 시 원거리 검기 추가 발사'] },
  w4: { atk: ['차지 사격 (화살 1발) · 풀차지 유지 후 발사', '풀차지 은빛 관통 화살', '풀차지 3발 월식 부채꼴 일제 사격 + 착탄 충격파'],
        q:   ['월식의 화살비 20발 + 관통 대화살', '은빛 월식 화살비 26발 + 관통 대화살', '월식 화살비 32발(착탄 폭발) + 대화살 월식 충격파'],
        sw:  ['비상 백플립 5연사 (관통)', '비상 백플립 은빛 5연사', '비상 백플립 월식 5연사 (관통 강화)'] },
  w5: { atk: ['직선 찌르기 3연 기본', '3타 이중 은빛·청록 찌르기', '3타 고속 분신 직선 잔영 찌르기'],
        q:   ['결투의 반격 태세 → 5연환 찌르기', '이중 찌르기 10연', '8연환 분신 직선 관통 찌르기'],
        sw:  ['관통 돌진 찌르기', '은빛 관통 돌진', '관통 돌진 + 음파 초승달 폭발'] },
  w6: { atk: ['대검 호선 베기 3연 기본', '3타 은빛 이중 호선', '3타 거대 혈월 진홍 관통 대검기 + 균열'],
        q:   ['단두대 참수 강타 — 서릿빛 강철 충격파 1회', '이중 은빛 충격파', '거대 혈월 수직 참수 + 대지 균열'],
        sw:  ['대검 횡소거 (앞뒤 2타)', '은빛 대검 횡소거', '360° 2회전 횡소거 (4타)'] },
  w7: { atk: ['사슬 창 3연 찌르기 기본', '3타 사슬 충격파', '3타 청록 월식 다중 사슬 폭발'],
        q:   ['사슬 투창 관통 → 끌어오기', '가시 충격파로 끌어오기', '청록 월식 다중 사슬 폭발'],
        sw:  ['선풍 창술 3회전', '선풍 창술 4회전', '선풍 창술 5회전 + 끌어당김'] },
  w8: { atk: ['화염 채찍 3연 펼쳐짐 기본 (수평 S → 대각 상승 → 감아치기)', '은빛 불꽃 채찍 3연 · 3타 끝단 은빛 이중 잔광', '월식 청록·은빛 채찍 3연 · 3타 끝단 월식 폭발'],
        q:   ['영혼 불꽃 소용돌이 → 도깨비불 장판 3개', '확대된 회오리 + 은빛 도깨비불 장판 4개', '월식 청록 폭발 + 도깨비불 장판 6개'],
        sw:  ['화염 올가미 끌어오기', '강화 화염 올가미', '끌어온 뒤 광역 화상 폭발'] },
  w9: { atk: ['용광로 망치 3연 강타 기본', '3타 광역 용광로 화염 충격', '3타 용암 균열 기둥 분출'],
        q:   ['용암 분화구 강타 → 용암 바위 3발·웅덩이', '은빛 분화구 + 강화 용암 바위 3발·큰 웅덩이', '5발 용암 바위 + 월식 화염 분화구'],
        sw:  ['회전 망치 폭풍 4회', '은빛 회전 망치 폭풍', '회전 시 화염 파동 3발 사출'] },
  w10: { atk: ['총탄 2연발 → 총검 3연타', '중량 슬러그 + 포연', '혈월 관통 탄환'],
        q:    ['은탄 일제 사격 3연사', '중량 슬러그 + 포연 3연사', '혈월 룬 레일샷 관통 + 산탄 폭발'],
        sw:   ['총검 돌진 사격', '중량 총검 돌진 사격', '총검 돌진 + 영거리 3연발 사격'] },
  w11: { atk: ['가시 연타·어퍼컷 4연타 기본', '4타 가시 혈월 스파크', '4타 핏빛 가시 폭발'],
        q:    ['혈귀 연환 쇄도 → 어퍼컷 폭발', '가시 진홍 충격파', '핏빛 가시 결정 융기 피니시'],
        sw:   ['지진 강타 어퍼컷', '강화 지진 강타 어퍼컷', '지진 충격파 2연타'] },
  w12: { atk: ['저주 마법탄 (막타 3갈래)', '막타 이중 마법진 + 2발', '막타 3중 심연 빔 + 심연 폭발'],
        q:    ['심연의 원령 6발', '룬 해골 원령 9발', '심연 원령 12발 + 심연 폭발'],
        sw:   ['저주 결계 폭발', '강화 저주 결계 폭발', '심연 2중 결계 폭발'] },
};
const WEAPON_EVO_TINT = { T1: 'base', T2: 'silver', T3: 'blood·eclipse·flame·abyss (무기별 1:1 테마색)' };
const ARMOR_GRADES = [
  { key: 'common', name: '일반', stars: 1, hp: 0,  dmgMul: 1.00 },
  { key: 'rare',   name: '희귀', stars: 2, hp: 10, dmgMul: 0.96 },
  { key: 'hero',   name: '영웅', stars: 3, hp: 20, dmgMul: 0.92 },
  { key: 'legend', name: '전설', stars: 4, hp: 35, dmgMul: 0.85 },
];
// 다음 등급으로 승급하는 비용 (index = 현재 등급 0..2)
const GRADE_COST = [
  { ash: 30, stone: 2 },
  { ash: 70, stone: 5 },
  { ash: 130, stone: 9 },
];

/* v1.1.0 — 연마·혈석 각인 (현재 회차 한정, 회귀 시 사그라든다) */
const ENGRAVE_OPTS = [
  { key: 'bleed', name: '출혈 피해 +25%', desc: '출혈 폭발 피해가 25% 증가한다.' },
  { key: 'qcd',   name: 'Q 스킬 쿨타임 -15%', desc: 'Q 스킬의 재사용 대기가 15% 짧아진다.' },
  { key: 'crit',  name: '치명타 확률 +8%', desc: '치명타가 터질 확률이 8% 높아진다.' },
  { key: 'leech', name: '흡혈 · 타격당 체력 +2', desc: '적을 때릴 때마다 체력이 2씩 스며든다.' },
  { key: 'flame', name: '화염 피해 +30%', desc: '화상 틱 피해가 30% 증가한다.' },
];

/* v1.1.0 — 비밀벽 속 청록 영혼 새장이 해방하는 과거의 진실 (마을 NPC 대사 해금) */
const TRUTHS = [
  // v1.4.7 — NPC 대사 길이 억제: 기억 한 줄도 짧고 묵직하게(≤40자)
  { id: 'smith',   npc: 'blacksmith', line: '…그날 밤 난 도망쳤다. 기사들이 내가 벼린 검에 찔려 쓰러졌지.' },
  { id: 'scribe1', npc: 'scribe',     line: '…책의 첫 장은 내 필체가 아니에요. 이미 죽은 제가 쓴 이름들이죠.' },
  { id: 'merchant',npc: 'merchant',   line: '…난 도망친 적이 없소. 이 얼굴은 군주가 바꿔 쓴 옛 동료의 얼굴.' },
  { id: 'king',    npc: 'scribe',     line: '…월식의 군주도 첫 회귀자였어요. 끝나지 않는 밤을 처음 견딘 자죠.' },
];

/* v1.1.0 — 신규 바이옴 3종 배경 + 지형 (1 bg px = 0.5 world unit, drawn 1:1) */
const BIOME_DEFS = {
  aqueduct: { name: '침수 청록 수로', en: 'FLOODED TEAL AQUEDUCT', bg: 'assets/bg_aqueduct.webp', floorY: 273,
    surfaces: [{ x: 8, w: 400, y: 256 }] },                       // 좌측 돌다리 윗면 (world y 128)
  torture: { name: '매달린 새장의 고문 회랑', en: 'CAGE TORTURE GALLERY', bg: 'assets/bg_torture.webp', floorY: 320.5,
    surfaces: [{ x: 670, w: 600, y: 362 }] },                     // 2층 고문 회랑 발코니 (world y 181)
  balcony: { name: '붉은 달 외벽 발코니', en: 'BLOODMOON OUTER BALCONY', bg: 'assets/bg_balcony.webp', floorY: 287.5,
    surfaces: [{ x: 950, w: 320, y: 369 }] },                     // 우측 성벽 난간 발코니 (world y 184.5)
};

/* v1.3.0 — 적 다중 공격 모션 정의.
   모든 몬스터가 2종의 공격 모션을 가지며 ENEMY_DEFS[type].moves 순서의 첫 번째가 주 공격이다.
   wind(전조 시간) · cd[최소,최대] · range(사거리) · ady(상하 허용) · tele('circle'|'rect'|null) · fx(대표 도트 시트) */
const ENEMY_MOVES = {
  // 구울 — 2단 할퀴기 / 도약 물기
  claw2:        { name: '2단 할퀴기',    wind: 0.36, cd: [1.05, 1.75], range: 70,  ady: 70,  tele: null,     fx: 'fx_enemy_slash' },
  leap_bite:    { name: '도약 물기',      wind: 0.46, cd: [2.30, 3.10], range: 150, ady: 110, tele: null,     fx: 'fx_enemy_slash' },
  // 쇠사슬 죄수 — 사슬 채찍 / 철구 내려찍기
  chain_whip:   { name: '사슬 채찍',      wind: 0.44, cd: [1.50, 2.30], range: 130, ady: 80,  tele: 'rect',   fx: 'fx_whip_lash_crimson' },
  ball_slam:    { name: '철구 내려찍기',  wind: 0.56, cd: [2.10, 3.00], range: 110, ady: 80,  tele: 'circle', fx: 'fx_enemy_slam' },
  // 광신도 기사 — 대검 강타 / 돌진 베기
  heavy_slam:   { name: '대검 강타',      wind: 0.50, cd: [1.45, 2.25], range: 68,  ady: 80,  tele: null,     fx: 'fx_enemy_slam' },
  charge_slash: { name: '돌진 베기',      wind: 0.46, cd: [2.20, 3.20], range: 270, ady: 90,  tele: 'line',   fx: 'fx_enemy_slash' },
  // 진홍 눈알 망령 — 뼈창 사격 / 3연 분열탄
  bolt_shot:    { name: '뼈창 사격',      wind: 0.40, cd: [1.25, 2.00], range: 260, ady: 260, tele: null,     fx: 'fx_enemy_bolt' },
  tri_orb:      { name: '3연 분열탄',     wind: 0.50, cd: [1.95, 2.85], range: 250, ady: 260, tele: null,     fx: 'fx_enemy_orb' },
  // 핏빛 사냥개 — 도약 물기 돌진 / 2연 할퀴기
  lunge_bite:   { name: '물기 돌진',      wind: 0.32, cd: [0.95, 1.60], range: 140, ady: 90,  tele: null,     fx: 'fx_enemy_slash' },
  claw_dash:    { name: '2연 할퀴기',     wind: 0.34, cd: [1.55, 2.30], range: 120, ady: 80,  tele: null,     fx: 'fx_enemy_slash' },
  // 촛불 사제 — 촛불 마력탄 / 화염 장판
  candle_volley:{ name: '촛불 마력탄',    wind: 0.44, cd: [1.55, 2.35], range: 260, ady: 260, tele: null,     fx: 'fx_enemy_orb' },
  flame_field:  { name: '화염 장판',      wind: 0.58, cd: [2.70, 3.80], range: 260, ady: 260, tele: 'circle', fx: 'fx_boss_aoe_gold' },
  // 철퇴 간수 — 360도 회전 / 지면 분쇄 충격파
  spin_whirl:   { name: '360도 회전',     wind: 0.52, cd: [2.10, 3.00], range: 84,  ady: 80,  tele: 'circle', fx: 'fx_whirl' },
  quake_slam:   { name: '지면 분쇄 충격파', wind: 0.58, cd: [2.50, 3.50], range: 100, ady: 80,  tele: null,     fx: 'fx_enemy_slam' },
  // 석상 가고일 — 급강하 / 음파탄
  dive_slash:   { name: '급강하 돌진',    wind: 0.48, cd: [1.70, 2.50], range: 260, ady: 260, tele: 'line',   fx: 'fx_enemy_slash' },
  sonic_orbs:   { name: '음파탄',          wind: 0.50, cd: [2.10, 2.95], range: 260, ady: 260, tele: null,     fx: 'fx_enemy_orb_teal' },
  // 방패 성전사 — 방패 돌진 / 도끼창 찌르기
  shield_charge:{ name: '방패 돌진',      wind: 0.50, cd: [2.30, 3.30], range: 290, ady: 90,  tele: 'line',   fx: 'fx_shield_bash_gold' },
  halberd_thrust:{ name: '도끼창 찌르기', wind: 0.44, cd: [1.55, 2.35], range: 130, ady: 80,  tele: 'rect',   fx: 'fx_thrust_crimson' },
  // 익사 거머리괴물 — 돌진 물기 / 3연 거머리탄
  leech_lunge:  { name: '돌진 물기',      wind: 0.36, cd: [1.10, 1.80], range: 120, ady: 80,  tele: null,     fx: 'fx_enemy_slash' },
  spit_tri:     { name: '3연 거머리탄',   wind: 0.42, cd: [1.80, 2.60], range: 210, ady: 200, tele: null,     fx: 'fx_enemy_orb_teal' },
  // 붉은 실 인형술사 — 실 탄발 / 인형 폭발
  thread_volley:{ name: '붉은 실 탄발',   wind: 0.50, cd: [1.70, 2.50], range: 270, ady: 260, tele: null,     fx: 'fx_enemy_orb' },
  puppet_burst: { name: '인형 폭발',      wind: 0.62, cd: [2.90, 3.90], range: 270, ady: 260, tele: 'circle', fx: 'fx_boss_aoe' },
  // 혈월 사도 — 혈월탄 연사 / 혈진 폭발
  blood_volley: { name: '혈월탄 연사',    wind: 0.42, cd: [1.60, 2.40], range: 270, ady: 260, tele: null,     fx: 'fx_enemy_orb' },
  blood_nova:   { name: '혈진 폭발',      wind: 0.55, cd: [2.60, 3.70], range: 270, ady: 260, tele: 'circle', fx: 'fx_boss_aoe' },
};

/* 적 정의 — sprite: enemy{0..11}.png (v1.1.0: 기존 6종 난이도 상향 + 신규 6종 · v1.3.0: 전 몬스터 2종 공격 모션) */
const ENEMY_DEFS = {
  ghoul:   { name: '익사한 구울',      sprite: 0, hp: 40, speed: 60, dmg: 12, w: 26, h: 40, ai: 'lunge',  range: 62, act: [1], moves: ['claw2', 'leap_bite'] },
  skeleton:{ name: '쇠사슬 죄수',      sprite: 1, hp: 56, speed: 54, dmg: 13, w: 24, h: 42, ai: 'melee',  range: 46, act: [2], moves: ['chain_whip', 'ball_slam'] },
  cultist: { name: '광신도 기사',      sprite: 2, hp: 74, speed: 48, dmg: 18, w: 30, h: 42, ai: 'heavy',  range: 56, act: [1, 3, 4], moves: ['heavy_slam', 'charge_slash'] },
  eye:     { name: '진홍 눈알 망령',   sprite: 3, hp: 38, speed: 48, dmg: 11, w: 28, h: 28, ai: 'flyer',  range: 220, act: [1, 2, 4], moves: ['bolt_shot', 'tri_orb'] },
  hound:   { name: '핏빛 사냥개',      sprite: 4, hp: 48, speed: 100, dmg: 15, w: 40, h: 30, ai: 'dasher', range: 120, act: [2, 3], moves: ['lunge_bite', 'claw_dash'] },
  acolyte: { name: '촛불 사제',        sprite: 5, hp: 62, speed: 40, dmg: 13, w: 26, h: 44, ai: 'caster', range: 240, act: [3, 4], moves: ['candle_volley', 'flame_field'] },
  // ---- v1.1.0 신규 몬스터 6종 ----
  jailer:   { name: '철퇴 간수',        sprite: 6,  hp: 100, speed: 36, dmg: 22, w: 40, h: 52, ai: 'jailer',       range: 74,  act: [2, 3, 4], moves: ['spin_whirl', 'quake_slam'] },
  gargoyle: { name: '석상 가고일',      sprite: 7,  hp: 56,  speed: 64, dmg: 16, w: 38, h: 40, ai: 'gargoyle',     range: 240, act: [2, 3, 4], moves: ['dive_slash', 'sonic_orbs'] },
  templar:  { name: '방패 성전사',      sprite: 8,  hp: 90,  speed: 46, dmg: 18, w: 36, h: 50, ai: 'templar',      range: 60,  act: [3, 4], guard: true, moves: ['shield_charge', 'halberd_thrust'] },
  leech:    { name: '익사 거머리괴물',  sprite: 9,  hp: 54,  speed: 76, dmg: 15, w: 42, h: 40, ai: 'leech',        range: 160, act: [1, 2], moves: ['leech_lunge', 'spit_tri'] },
  puppeteer:{ name: '붉은 실 인형술사', sprite: 10, hp: 56,  speed: 34, dmg: 13, w: 28, h: 46, ai: 'puppeteer',    range: 260, act: [3, 4], moves: ['thread_volley', 'puppet_burst'] },
  blood_acolyte: { name: '혈월 사도',   sprite: 11, hp: 74,  speed: 40, dmg: 16, w: 28, h: 48, ai: 'blood_acolyte', range: 260, act: [3, 4], moves: ['blood_volley', 'blood_nova'] },
};

/* v1.3.0 — 회귀 난이도 곡선: 2~4막으로 갈수록 적 HP·공격력·공격 빈도·이동속도가 강해진다 */
const ACT_DIFF = {
  1: { hp: 1.30, dmg: 1.00, cd: 1.00, spd: 1.00 },
  2: { hp: 1.70, dmg: 1.15, cd: 0.92, spd: 1.04 },
  3: { hp: 2.20, dmg: 1.30, cd: 0.85, spd: 1.08 },
  4: { hp: 2.80, dmg: 1.45, cd: 0.78, spd: 1.12 },
};

/* v1.3.0 — 막 중간 보스(Mid-Boss) 4종. 각 막 중반부에 고유 패턴의 중간 보스전이 있다. */
const MIDBOSSES = {
  1: { key: 'm1', name: '속박된 수문장 · 그렐', en: 'CHAINED GATEKEEPER', srcType: 'jailer', animKey: 'enemy6', scale: 1.45, w: 62, h: 82, hp: 700, dmg: 21, speed: 44, poiseMax: 70, stagger: 1.7,
    intro: '…간수는 오래전에 죽었다. 쇠사슬만이 아직 그를 움직인다.', enrage: '쇠사슬이 붉게 달아오른다… 도망칠 곳은 없다!',
    // v1.3.0 — 보스 대사는 총 회귀 횟수가 아니라 "그 보스 방에 도달한 횟수"로 바뀐다: [1회차, 2~3회차, 4회차 이상]
    introByReach: ['…간수는 오래전에 죽었다. 쇠사슬만이 아직 그를 움직인다.', '…또… 왔…는…가… 쇠…사…슬…이… 너…를… 기…억…한…다…', '…몇… 번…이…든… 쇠…사…슬…은… 끊…기…지… 않…는…다…'],
    enrageByReach: ['쇠사슬이 붉게 달아오른다… 도망칠 곳은 없다!', '쇠사슬이 한 번 더 붉게 달아오른다… 이번엔 놓치지 않는다!', '쇠사슬이 너의 이름을 수놓으며 타오른다… 끝내자!'],
    moveNames: ['쇠사슬 분쇄', '회전 돌진', '지면 분쇄', '쇠사슬 비'] },
  2: { key: 'm2', name: '인형사 수장 · 모르가', en: 'PUPPETEER MATRIARCH', srcType: 'puppeteer', animKey: 'enemy10', scale: 1.5, w: 54, h: 82, hp: 810, dmg: 20, speed: 36, poiseMax: 76, stagger: 1.7,
    intro: '…실에 매달린 인형들이 고개를 한꺼번에 돌린다.', enrage: '붉은 실이 천장을 타고 성채 전체를 뒤덮는다!',
    introByReach: ['…실에 매달린 인형들이 고개를 한꺼번에 돌린다.', '어머, 또 왔니? 실을 이번엔 더 촘촘히 감아 뒀단다.', '몇 번을 끊든 실은 다시 이어져. 이번엔 네 손가락까지 조종해 줄게.'],
    enrageByReach: ['붉은 실이 천장을 타고 성채 전체를 뒤덮는다!', '붉은 실이 천장을 타고 다시 성채를 뒤덮는다!', '천 개의 실이 한꺼번에 팽팽해진다 — 이번엔 놓쳐 주지 않아!'],
    moveNames: ['붉은 실 부채', '인형 소환', '인형 폭발', '실의 폭풍'] },
  3: { key: 'm3', name: '배신한 성전사장 · 도르', en: 'OATHBREAKER CAPTAIN', srcType: 'templar', animKey: 'enemy8', scale: 1.5, w: 64, h: 88, hp: 970, dmg: 23, speed: 50, poiseMax: 84, stagger: 1.8,
    intro: '성전은 이미 무너졌다. 그의 창끝엔 오직 배신의 녹이 슬어 있다.', enrage: '부러진 맹세가 갑옷 안에서 비명을 지른다!',
    introByReach: ['성전은 이미 무너졌다. 그의 창끝엔 오직 배신의 녹이 슬어 있다.', '…또 왔는가. 이번엔 내 방패가 네 검을 기억할 것이다.', '몇 번을 베어도 맹세는 부러지지 않는다. …이제 끝을 내자.'],
    enrageByReach: ['부러진 맹세가 갑옷 안에서 비명을 지른다!', '부러진 맹세가 다시 비명을 지른다 — 이번엔 땅이 허물어질 때까지!', '갑옷 안의 비명이 네 이름을 외친다!'],
    moveNames: ['방패 돌진', '도끼창 3연', '지면 강타', '가고일 소환'] },
  4: { key: 'm4', name: '혈월 대사제 · 엘리사', en: 'BLOODMOON HIEROPHANT', srcType: 'blood_acolyte', animKey: 'enemy11', scale: 1.55, w: 54, h: 86, hp: 1160, dmg: 25, speed: 42, poiseMax: 92, stagger: 1.8,
    intro: '붉은 달이 그녀의 기도를 따라 천천히 기울어간다.', enrage: '혈월이 응답한다 — 성채의 모든 그림자가 피로 물든다!',
    introByReach: ['붉은 달이 그녀의 기도를 따라 천천히 기울어간다.', '또 오셨군요. 붉은 달이 벌써 몇 번째 당신을 기다렸는지 아시나요?', '몇 번이고 돌아오시는군요. 이번엔 기도가 끝나기 전에 재가 되지요.'],
    enrageByReach: ['혈월이 응답한다 — 성채의 모든 그림자가 피로 물든다!', '혈월이 다시 응답한다 — 성채의 그림자가 둘로 갈라진다!', '혈월이 온전히 기울어, 성채 전체가 피로 목을 축인다!'],
    moveNames: ['혈월탄 5연', '혈진 폭발', '혈월 기둥', '혈월 폭풍'] },
};

/* v1.3.0 — 3~4층 복층 넓은 방 지형 (1280×960 bg px 타일 · 1 bg px = 0.5 world · 홀수 타일 좌우 미러).
   1층 바닥 world y=440 (bg 880) · 2층 368 (736) · 3층 296 (592) · 4층 224 (448).
   계단 9단(단높이 8px ≤ 9.5px 보행 단차) · 나무 다리 · 발코니가 배경 그림과 1:1로 그려진다.
   v1.3.1 — 모든 넓은 방이 같은 배치를 쓰지 않도록 방 구조 4종(WIDE_LAYOUTS A~D)을 막마다 번갈아 배치하고,
   배경도 절차 벽돌 대신 막별 고퀄 도트 복층 배경(bg_wide_act1~4.webp, 1280×960)을 쓴다.
   v1.4.9 — 대각선 9단 계단(k:'stair') 제거: 1·2층 사이 자리는 배경 성당 벽면에서 부서져 튀어나온 2단 석조 파편 발판(k:'frag', one-way)이 대신한다. */
const WIDE_GEOM = { tileW: 640, bgW: 1280, bgH: 960, worldH: 490, floorY: 440, tierGap: 72, tiers: [440, 368, 296, 224] };
const WIDE_BG = { 1: 'assets/bg_wide_act1.webp', 2: 'assets/bg_wide_act2.webp', 3: 'assets/bg_wide_act3.webp', 4: 'assets/bg_wide_act4.webp' };

// <<WIDE_STRUCT>> (auto-generated by tools/process_v1417_wood.py)
const WIDE_STRUCT = {"atlas":{"1":"assets/wide_struct_act1.webp","2":"assets/wide_struct_act2.webp","3":"assets/wide_struct_act3.webp","4":"assets/wide_struct_act4.webp"},"pieces":{"stairs":[[0,0,259,300]],"column":[[260,0,64,264]],"arcade":[[325,0,391,262]],"sw":[[717,0,128,184],[846,0,128,184],[0,301,128,184]],"wbanner":[[129,301,50,130]],"arch":[[180,301,119,115]],"balc":[[453,301,36,114],[300,301,50,114],[351,301,50,114],[402,301,50,114]],"rubble":[[785,301,128,100],[490,301,128,104]],"newel":[[619,301,24,101]],"axe":[[644,301,140,100]],"slab":[[281,486,184,80],[562,486,81,80],[0,486,280,80],[466,486,95,80]],"skull":[[644,486,65,57]],"teeth":[[710,486,41,56],[752,486,29,56]],"bracket":[[782,486,58,52]],"spikes":[[841,486,88,48]],"rail":[[0,567,64,35],[930,486,65,40]],"chain":[[996,486,12,36]]},"stair":{"dx":42.07,"top":234.29,"pitch":24,"rise":16},"geo":{"slabH":80,"railH":36,"balcSurf":0,"balcMidSurf":0,"colH":264,"colW":64,"axePivot":[63.7,31.8],"swW":128,"swH":184,"spikesH":48,"balcBeam":57,"balcH":114}};
// <</WIDE_STRUCT>>
function wideP(S, wx, wy, ww, k) { S.push({ x: wx * 2, y: wy * 2, w: ww * 2, k: k || 'stone' }); }
// v1.4.9 — 석조 파편 발판(one-way): 대각선 계단 자리에 24px 단차로 어긋나게 놓이는 부서진 벽돌 발판. 바닥·전투 주행 중에는 걸리지 않는다.
function wideFrag(S, wx, wy, ww) { S.push({ x: wx * 2, y: wy * 2, w: ww * 2, k: 'frag' }); }
/* 4종 방 구조 (world 좌표, 타일 폭 640 · 도달성: 1F→2F→3F→4F 각 72px 단차는 점프/2단 점프로 닿고, 계단이 있던 자리의 파편 발판(24px 단차)을 밟고도 오른다)
   v1.4.6 — 모든 구조의 왼쪽 타일 끝(bg x 0~184 = world 0~92 · 미러 경계 world 640k 부근 world 640k-92~640k)을 비워
   감옥 철문의 '석조 벽체(bulkhead)'가 바닥에서 천장까지 이어질 수 있는 게이트 베이를 만든다. 발판은 bg x ≥ 184 에서 시작한다.
   v1.4.9 — 대각선 9단 계단을 없애고 그 자리에 2단 석조 파편 발판(wideFrag)을 놓는다: 1F→2F(24px+24px 단차) · 2F→3F 도 같은 방식. */
const WIDE_LAYOUTS = (function () {
  // A — 대성당 중앙 회랑형: 2F 중앙 대회랑 + 좌측 파편 발판 2단, 3F 상층 회랑·성가대석, 4F 좌우 고지 발코니
  const A = [];
  wideFrag(A, 266, 416, 74); wideFrag(A, 322, 392, 74); wideP(A, 384, 368, 68, 'stone'); wideP(A, 492, 368, 124, 'wood');
  wideFrag(A, 378, 344, 72); wideFrag(A, 432, 320, 72); wideP(A, 488, 296, 108, 'stone'); wideP(A, 92, 296, 136, 'wood');
  wideP(A, 100, 224, 88, 'stone'); wideP(A, 416, 224, 180, 'stone');
  // B — 수로 다리·연속 도약형: 긴 회랑 없이 3층 모두 끊긴 석조 교각 + 나무 다리, 타일 경계에 다리 연결
  const B = [];
  wideFrag(B, 170, 416, 74); wideFrag(B, 226, 392, 74); wideP(B, 95, 368, 55, 'stone'); wideP(B, 270, 368, 142, 'wood'); wideP(B, 430, 368, 118, 'stone'); wideP(B, 590, 368, 50, 'wood');
  wideP(B, 95, 296, 85, 'wood'); wideP(B, 270, 296, 150, 'stone'); wideP(B, 470, 296, 120, 'wood');
  wideP(B, 95, 224, 141, 'stone'); wideP(B, 330, 224, 140, 'stone'); wideP(B, 540, 224, 100, 'wood');
  // C — 좌우 지그재그 등반형: 파편 발판이 회랑 위로 이어지며 좌→우→좌→우로 발판이 번갈아 쌓인다
  const C = [];
  wideFrag(C, 112, 416, 74); wideFrag(C, 164, 392, 74); wideP(C, 222, 368, 130, 'stone'); wideP(C, 430, 368, 174, 'wood');
  wideFrag(C, 248, 344, 70); wideFrag(C, 300, 320, 70); wideP(C, 95, 296, 103, 'wood'); wideP(C, 360, 296, 140, 'stone');
  wideP(C, 95, 224, 121, 'wood'); wideP(C, 380, 224, 140, 'stone');
  // D — 투기장 홀·양측 발코니형: 1F는 넓게 트인 투기장, 2F 좌우 긴 관객석 발코니(우측 파편 발판), 3F·4F는 양쪽 고지
  const D = [];
  wideFrag(D, 388, 416, 74); wideFrag(D, 442, 392, 74); wideP(D, 95, 368, 167, 'wood'); wideP(D, 498, 368, 112, 'stone');
  wideP(D, 140, 296, 160, 'wood'); wideP(D, 420, 296, 170, 'stone');
  wideP(D, 95, 224, 89, 'stone'); wideP(D, 520, 224, 120, 'stone');
  return {
    A: { id: 'A', name: '대성당 중앙 회랑', en: 'CATHEDRAL NAVE GALLERY', surfaces: A },
    B: { id: 'B', name: '수로 다리 · 연속 도약', en: 'AQUEDUCT BRIDGE RUN', surfaces: B },
    C: { id: 'C', name: '좌우 지그재그 등반', en: 'ZIGZAG CLIMB', surfaces: C },
    D: { id: 'D', name: '투기장 홀 · 양측 발코니', en: 'ARENA HALL BALCONIES', surfaces: D },
  };
})();
const WIDE_LAYOUT_ORDER = ['A', 'B', 'C', 'D'];

const BOSSES = {
  1: {
    key: 'b1', name: '침수 신전의 수문장', en: 'FLOODGATE WARDEN', sprite: 'assets/boss1.png', h: 118, w: 92,
    hp: 860, dmg: 19, speed: 48,
    intro: '…크르르르… 침…묵…의… 물…을… 지…킨…다…',
    enrage: '"안 돼… 저 위에 계신 분이 보고 계셔… 물러서면 찢겨…!"',
    introByReach: ['…크르르르… 침…묵…의… 물…을… 지…킨…다…', '…또… 왔…느…냐… 물…은… 아…직… 차…갑…다…', '…몇… 번…이…든… 물…은… 네… 편…이… 아…니…다…'],
    enrageByReach: ['"안 돼… 저 위에 계신 분이 보고 계셔… 물러서면 찢겨…!"', '"또… 이… 물…을… 흐…리…는… 구…나…!"', '"물…은… 기…억…한…다… 네…가… 몇… 번… 져… 갔…는…지…!"'],
    death: '거인은 청록 물보라가 되어 무너져 내렸다.',
  },
  2: {
    key: 'b2', name: '7안의 종지기 심판관', en: 'BELL JUDGE OF SEVEN EYES', sprite: 'assets/boss2.png', h: 116, w: 78,
    hp: 1160, dmg: 20, speed: 40,
    intro: '너, 방금 전에도 이 방에서 죽지 않았나…?',
    enrage: '"버려지면 안 돼…! 버려지면… 안 돼…!"',
    introByReach: ['너, 방금 전에도 이 방에서 죽지 않았나…?', '또 왔군. …네가 몇 번째 종을 울리는지 세고 있었다.', '일곱 눈이 모두 너를 기억한다. 몇 번을 와도 종은 너를 놓지 않는다.'],
    enrageByReach: ['"버려지면 안 돼…! 버려지면… 안 돼…!"', '"또… 또 버려지는 건가…! 나는 아직… 울고 있다…!"', '"일곱 번 울린 종이… 이번엔 네 이름을 부른다…!"'],
    death: '일곱 눈이 하나씩 감기며, 낡은 종이 조용히 갈라졌다.',
  },
  3: {
    key: 'b3', name: '무두 기사단장', en: 'HEADLESS KNIGHT COMMANDER', sprite: 'assets/boss3.png', h: 112, w: 92,
    hp: 1510, dmg: 22, speed: 66,
    intro: '……(목 없는 갑옷이 대검을 들어 올린다)',
    enrage: '붉은 달의 검은 실이 끊긴 목에서 솟구쳐 양팔을 강제로 조종한다!',
    introByReach: ['……(목 없는 갑옷이 대검을 들어 올린다)', '……(목 없는 갑옷이, 사라진 누군가의 이름을 부르듯 검을 떨어뜨린다)', '……(목 없는 갑옷이 너를 알아본다. 끊긴 실이 팽팽하게 당겨진다)'],
    enrageByReach: ['붉은 달의 검은 실이 끊긴 목에서 솟구쳐 양팔을 강제로 조종한다!', '끊긴 목에서 붉은 실이 다시 솟구쳐, 기사가 무릎 꿇고 검을 쥔다!', '검은 실이 몇 겹으로 겹겹이 감기며, 기사는 이번엔 물러서지 않는다!'],
    death: '실이 끊어지자 기사는 무릎을 꿇고, 검을 꽂은 채 재로 흩어졌다.',
  },
  4: {
    key: 'b4', name: '월식의 군주', en: 'ECLIPSE LORD', sprite: 'assets/boss4.png', h: 122, w: 98,
    hp: 2430, dmg: 25, speed: 78,
    intro: '"보잘것없는 벌레 한 마리가… 끝내 여기까지 기어왔군."',
    enrage: '"…어찌… 내 검 날개가 부러졌다고…?! 네가— 감히!!"',
    introByReach: ['"보잘것없는 벌레 한 마리가… 끝내 여기까지 기어왔군."', '"또 기어왔군. 종의 울림이 아직 네 이름을 기억하고 있더군."', '"몇 번을 죽였더라… 네가 설 때마다 달이 검게 문다. 끝내자."'],
    enrageByReach: ['"…어찌… 내 검 날개가 부러졌다고…?! 네가— 감히!!"', '"…또… 내 검 날개가 부러지다니… 이번엔 다르게— 반드시!!"', '"몇 번이고— 몇 번이고—! 돌아와도 달은 영원히 내 것이다!!"'],
    death: '월식의 구멍이 산산조각 나며, 멈춰 있던 밤에 처음으로 여명이 들어온다.',
    defeatQuote: '보았느냐. 결국 넌 날 이길 수 없다.',
    defeatQuoteByReach: ['보았느냐. 결국 넌 날 이길 수 없다.', '또 왔느냐. 몇 번을 다시 일어나도 달은 지지 않는다.', '집요하군. …그 집요함이 마침내 달을 깨뜨릴 줄이야.'],
  },
};

const ACTS = {
  1: { name: '침수된 청록 지하 신전', en: 'FLOODED TEAL SANCTUM', bg: 'assets/bg_act1.webp', floorY: 245, boss: 1 },
  2: { name: '피의 납골당 & 쇠사슬 감옥', en: 'BLOOD CHAIN PRISON', bg: 'assets/bg_act2.webp', floorY: 253, boss: 2 },
  3: { name: '붉은 대성당 & 기사단 회랑', en: 'CRIMSON CATHEDRAL', bg: 'assets/bg_act3.webp', floorY: 252, boss: 3 },
  4: { name: '붉은 달 첨탑 옥좌', en: 'ROOFTOP THRONE', bg: 'assets/bg_act4.webp', floorY: 262, boss: 4 },
};

// ---- painted stone ledges: bg pixel coords inside the 1280x720 background (1 bg px = 0.5 world unit).
//      Each room's platforms are generated straight from these, so what you see painted in the background
//      (2nd-floor stone galleries, balustrades, stair steps, balconies) IS the floor you can stand on — 1:1.
const ACT_SURFACES = {
  1: [
    { x: 128, w: 109, y: 254 },   // 좌측 2층 선반
    { x: 287, w: 20, y: 244 },    // 계단 1단 (2층 회랑 바로 아래 디딤돌)
    { x: 277, w: 21, y: 257 },    // 계단 2단 (구 "상단 디딤돌 1개")
    { x: 261, w: 24, y: 270 },    // 계단 3단
    { x: 248, w: 23, y: 283 },    // 계단 4단
    { x: 237, w: 23, y: 295 },    // 계단 5단
    { x: 221, w: 22, y: 307 },    // 계단 6단
    { x: 266, w: 37, y: 315 },    // 계단 아래 우측 낮은 선반
    { x: 194, w: 29, y: 324 },    // 계단 착지대 좌
    { x: 230, w: 26, y: 325 },    // 계단 착지대 우
    { x: 308, w: 298, y: 232 },   // 중앙 2층 석조 회랑
    { x: 482, w: 107, y: 194 },   // 그 위 석조 난간 상단
    { x: 986, w: 218, y: 231 },   // 우측 발코니
  ],
  2: [
    { x: 508, w: 106, y: 249 },   // 좌측 석조 발코니 난간
    { x: 1066, w: 82, y: 249 },   // 우측 석조 발코니 난간
  ],
  3: [
    { x: 82, w: 90, y: 229 },     // 좌측 회랑 발코니 (그려진 난간 윗면 y=229 그대로)
    { x: 1134, w: 72, y: 229 },   // 우측 회랑 발코니 (그려진 난간 윗면 y=229 그대로)
  ],
  4: [
    { x: 70, w: 198, y: 481 },    // 좌측 난간
    { x: 215, w: 35, y: 474 },    // 난간 위 화로 기둥
    { x: 392, w: 196, y: 481 },   // 중앙 좌 난간
    { x: 525, w: 33, y: 474 },    // 화로 기둥
    { x: 686, w: 274, y: 481 },   // 중앙 우 난간
    { x: 742, w: 36, y: 474 },    // 화로 기둥
    { x: 966, w: 138, y: 529 }, { x: 986, w: 136, y: 513 }, { x: 1022, w: 140, y: 500 }, { x: 1052, w: 130, y: 484 }, // 옥좌 계단
  ],
};
// mirror-tiled background -> world surfaces for a room of width roomW (odd tiles are flipped horizontally like drawRoomBackground)
// v1.1.0: biome = null → the act's own painted background (ACT_SURFACES[act]); otherwise one of BIOME_DEFS (its own surfaces + floorY)
function surfacesFor(act, biome) {
  if (biome && typeof BIOME_DEFS !== 'undefined' && BIOME_DEFS[biome]) return BIOME_DEFS[biome].surfaces;
  return ACT_SURFACES[act] || [];
}
function biomeOfAct(act, biome) {
  if (biome && typeof BIOME_DEFS !== 'undefined' && BIOME_DEFS[biome]) return BIOME_DEFS[biome];
  const A = ACTS[act];
  return { name: A.name, en: A.en, bg: A.bg, floorY: A.floorY, surfaces: ACT_SURFACES[act] || [] };
}
function actPlatforms(act, roomW, biome, wide, layout) {
  const out = [];
  const src = wide ? ((WIDE_LAYOUTS[layout || 'A'] || WIDE_LAYOUTS.A).surfaces || []) : surfacesFor(act, biome), fy = wide ? WIDE_GEOM.floorY : biomeOfAct(act, biome).floorY;
  const tiles = Math.ceil((roomW + 2) / 640) + 1;
  for (let k = 0; k < tiles; k++) {
    const x0 = k * 640, flip = k % 2 === 1;
    for (const s of src) {
      const wx = flip ? x0 + (1280 - (s.x + s.w)) / 2 : x0 + s.x / 2;
      const w = s.w / 2;
      if (wx >= roomW - 31 || wx + w <= 8) continue;   // completely outside the walkable walls (hero centre max = roomW - 31) → not standable
      if (s.y / 2 >= fy - 1) continue;   // painted step at/below the floor line — cannot be stood on (inert)
      const cw = Math.min(w, roomW - wx);
      if (wide && cw < 36 && cw < w) continue;   // v1.3.1 — 벽에 잘려 나간 자투리 발판(밟을 수 없는 조각)은 제외
      out.push({ x: wx, y: s.y / 2, w: cw, h: 6, k: s.k || 'stone' });
    }
  }
  out.sort((a, b) => a.y - b.y || a.x - b.x);   // highest ledge first so a falling player lands on the top-most painted surface
  return out;
}

function makeActRooms(act) {
  const rooms = ACT_ROOMS_RAW[act] || [];
  let wc = 0;
  return rooms.map(r => {
    // v1.3.1 — 넓은 방마다 A→B→C→D 순환 배치(막이 바뀌면 시작 구조도 한 칸씩 밀려 1~4막에 4종이 모두 나온다)
    const layout = r.wide ? WIDE_LAYOUT_ORDER[(wc++ + (act - 1)) % WIDE_LAYOUT_ORDER.length] : null;
    return Object.assign({}, r, { layout, platforms: actPlatforms(act, r.w, r.biome, !!r.wide, layout) });
  });
}

// v1.3.0 — 막당 12구간 (전투 5 · 이벤트 4(갈림길 2쌍) · 중간보스 · 안식처 · 정예 수호자 · 막 보스)
//   구간 0~2: 3~4층 복층 넓은 전투방 (w 2560~2752) · 2 = 함정·철문 구역 → 갈림길 [3 피의 계약 제단 | 4 도박 상인] → 5
//   구간 5: 막 중간 보스 (wide 아레나) → 6
//   구간 6: 복층 전투방 → 갈림길 [7 생존 웨이브 챌린지 | 8 저주받은 보물방] → 9
//   구간 9: 안식처(화톳불·석판) → 10 정예 수호자 → 11 막 보스   [v1.4.7: 눈먼 서기관 잔영 제거 · 구간 0(첫 방)에도 마을 귀환 청록 잔불]
//   wide 방: wide:true (3~4층 복층 배경·발판 1:1, worldH 490, floorY 440)
//   enemies / waves / mbWaves 원소: [type, frac(1층 배치 비율), tier(1~4층), elite?] — tier 2~4 는 해당 층 발판·공중에 분산 배치
const ACT_ROOMS_RAW = {
  1: [
    { kind: 'combat', wide: true, w: 2560, bonfire: 150,
      enemies: [['ghoul', 0.04, 1], ['ghoul', 0.16, 1], ['skeleton', 0.28, 1], ['leech', 0.42, 1], ['ghoul', 0.56, 1], ['cultist', 0.9, 1],
        ['ghoul', 0, 2], ['skeleton', 0, 2], ['acolyte', 0, 3], ['eye', 0, 3], ['acolyte', 0, 4], ['eye', 0, 4]],
      waves: [[['skeleton', 0.1, 1], ['ghoul', 0.7, 1], ['eye', 0.5, 3], ['acolyte', 0.8, 4]]],
      crates: [[360, 'crate'], [2120, 'jar']] },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['leech', 0.05, 1], ['ghoul', 0.18, 1], ['skeleton', 0.32, 1], ['leech', 0.48, 1], ['ghoul', 0.64, 1], ['cultist', 0.88, 1],
        ['leech', 0, 2], ['ghoul', 0, 2], ['acolyte', 0, 3], ['eye', 0, 3], ['eye', 0, 4], ['acolyte', 0, 4]],
      waves: [[['ghoul', 0.25, 1], ['leech', 0.78, 1], ['cultist', 0.55, 2], ['acolyte', 0.15, 3]]],
      spikes: [[960, 46]],
      crates: [[420, 'jar'], [1320, 'crate']],
      secretWalls: [{ x: 2260, cage: 0, chest: true }] },
    { kind: 'combat', wide: true, w: 2752,
      enemies: [['ghoul', 0.04, 1], ['skeleton', 0.14, 1], ['cultist', 0.24, 1], ['ghoul', 0.74, 1], ['skeleton', 0.84, 1], ['leech', 0.94, 1],
        ['hound', 0, 2], ['ghoul', 0, 2], ['skeleton', 0, 2], ['acolyte', 0, 3], ['eye', 0, 3], ['eye', 0, 3], ['acolyte', 0, 4]],
      waves: [[['ghoul', 0.4, 1], ['leech', 0.9, 1], ['cultist', 0.7, 3], ['eye', 0.2, 4]]],
      pendulums: [{ x: 1120 }, { x: 1440 }, { x: 2400 }],
      spikes: [[1030, 44], [1880, 44]],
      gate: { x: 1280 }, lever: { x: 1238 },
      crates: [[380, 'crate'], [640, 'jar']],
      secretWalls: [{ x: 2480, cage: null, chest: true }],
      branch: { left: 3, right: 4, leftLabel: '왼쪽 문 · 피의 계약 제단', rightLabel: '오른쪽 문 · 도박 상인' } },
    { kind: 'event', event: 'altar', biome: 'aqueduct', w: 1500, next: 5 },
    { kind: 'event', event: 'gamble', biome: null, w: 1500, next: 5 },
    { kind: 'midboss', wide: true, w: 2560, mid: 1 },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['ghoul', 0.05, 1], ['skeleton', 0.16, 1], ['leech', 0.3, 1], ['ghoul', 0.44, 1], ['leech', 0.58, 1], ['cultist', 0.9, 1],
        ['hound', 0, 2], ['ghoul', 0, 2], ['skeleton', 0, 2], ['acolyte', 0, 3], ['eye', 0, 3], ['acolyte', 0, 3], ['eye', 0, 4], ['cultist', 0, 4]],
      waves: [[['ghoul', 0.15, 1], ['leech', 0.45, 1], ['skeleton', 0.75, 1], ['acolyte', 0.3, 3], ['eye', 0.6, 4]]],
      pendulums: [{ x: 1120 }],
      spikes: [[960, 44]],
      crates: [[360, 'jar'], [1980, 'crate']],
      branch: { left: 7, right: 8, leftLabel: '왼쪽 문 · 생존 웨이브 챌린지', rightLabel: '오른쪽 문 · 저주받은 보물방' } },
    { kind: 'challenge', wide: true, w: 2688, next: 9,
      enemies: [['ghoul', 0.06, 1], ['skeleton', 0.22, 1], ['leech', 0.4, 1], ['ghoul', 0.62, 1], ['skeleton', 0.86, 1],
        ['ghoul', 0, 2], ['skeleton', 0, 2], ['acolyte', 0, 3], ['eye', 0, 4]],
      challenge: { duration: 26, waves: [
        { t: 1.6, list: [['ghoul', 0.15, 1], ['ghoul', 0.45, 1], ['skeleton', 0.78, 1], ['eye', 0.35, 3], ['acolyte', 0.65, 4]] },
        { t: 8.0, list: [['leech', 0.2, 1], ['skeleton', 0.5, 1], ['ghoul', 0.82, 1], ['cultist', 0.4, 2], ['acolyte', 0.75, 3], ['eye', 0.25, 4]] },
        { t: 14.5, list: [['ghoul', 0.12, 1], ['ghoul', 0.36, 1], ['leech', 0.6, 1], ['cultist', 0.85, 1], ['skeleton', 0.3, 2], ['acolyte', 0.55, 3], ['eye', 0.8, 3], ['acolyte', 0.2, 4]] },
        { t: 20.5, list: [['skeleton', 0.18, 1], ['cultist', 0.42, 1], ['ghoul', 0.7, 1], ['leech', 0.9, 1], ['ghoul', 0.55, 2], ['eye', 0.35, 4], ['acolyte', 0.65, 4], ['cultist', 0.85, 3]] } ] },
      spikes: [[1240, 44], [1820, 44]],
      crates: [[380, 'crate'], [1560, 'jar']] },
    { kind: 'event', event: 'treasure', biome: 'balcony', w: 1500, next: 9 },
    { kind: 'sanctum', biome: null, w: 1500,
      bonfire: 690, altar3: 470, chest: true,
      crates: [[300, 'jar'], [1210, 'crate'], [1270, 'jar']] },
    { kind: 'elite', wide: true, w: 2560, miniboss: 'templar',
      enemies: [['ghoul', 0.06, 1], ['leech', 0.2, 1], ['skeleton', 0.9, 1], ['ghoul', 0, 2], ['skeleton', 0, 2], ['acolyte', 0, 3], ['eye', 0, 4]],
      mbWaves: [[['leech', 0.15, 1], ['ghoul', 0.85, 1], ['eye', 0.5, 3], ['acolyte', 0.3, 4]], [['skeleton', 0.2, 1], ['ghoul', 0.75, 1], ['cultist', 0.5, 2], ['acolyte', 0.7, 3], ['eye', 0.4, 4]]],
      crates: [[320, 'crate'], [2180, 'jar']] },
    { kind: 'boss', biome: null, w: 1120, enemies: [], boss: 1 },
  ],
  2: [
    { kind: 'combat', wide: true, w: 2560, bonfire: 150,
      enemies: [['skeleton', 0.05, 1], ['hound', 0.17, 1], ['ghoul', 0.3, 1], ['jailer', 0.45, 1], ['skeleton', 0.6, 1], ['hound', 0.88, 1],
        ['skeleton', 0, 2], ['hound', 0, 2], ['gargoyle', 0, 3], ['puppeteer', 0, 3], ['eye', 0, 4], ['gargoyle', 0, 4]],
      waves: [[['hound', 0.12, 1], ['skeleton', 0.55, 1], ['ghoul', 0.78, 1], ['gargoyle', 0.5, 3], ['eye', 0.25, 4]]],
      crates: [[400, 'jar'], [2160, 'crate']] },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['jailer', 0.05, 1], ['skeleton', 0.2, 1], ['hound', 0.36, 1], ['ghoul', 0.52, 1], ['skeleton', 0.68, 1], ['jailer', 0.9, 1],
        ['skeleton', 0, 2], ['hound', 0, 2], ['gargoyle', 0, 3], ['puppeteer', 0, 3], ['gargoyle', 0, 4], ['eye', 0, 4]],
      waves: [[['ghoul', 0.25, 1], ['hound', 0.75, 1], ['skeleton', 0.5, 2], ['puppeteer', 0.15, 4]]],
      spikes: [[1120, 46]],
      crates: [[420, 'crate'], [1300, 'jar']],
      secretWalls: [{ x: 2260, cage: 1, chest: true }] },
    { kind: 'combat', wide: true, w: 2752,
      enemies: [['skeleton', 0.04, 1], ['jailer', 0.15, 1], ['hound', 0.26, 1], ['skeleton', 0.74, 1], ['jailer', 0.85, 1], ['ghoul', 0.95, 1],
        ['hound', 0, 2], ['skeleton', 0, 2], ['ghoul', 0, 2], ['puppeteer', 0, 3], ['gargoyle', 0, 3], ['gargoyle', 0, 3], ['eye', 0, 4]],
      waves: [[['hound', 0.3, 1], ['jailer', 0.85, 1], ['skeleton', 0.6, 3], ['gargoyle', 0.2, 4]]],
      pendulums: [{ x: 1120 }, { x: 1440 }, { x: 2400 }],
      spikes: [[1030, 44], [1880, 44]],
      gate: { x: 1280 }, lever: { x: 1238 },
      crates: [[330, 'crate'], [640, 'jar']],
      secretWalls: [{ x: 2480, cage: null, chest: true }],
      branch: { left: 3, right: 4, leftLabel: '왼쪽 문 · 피의 계약 제단', rightLabel: '오른쪽 문 · 도박 상인' } },
    { kind: 'event', event: 'altar', biome: 'torture', w: 1500, next: 5 },
    { kind: 'event', event: 'gamble', biome: null, w: 1500, next: 5 },
    { kind: 'midboss', wide: true, w: 2560, mid: 2 },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['skeleton', 0.05, 1], ['hound', 0.16, 1], ['jailer', 0.3, 1], ['skeleton', 0.44, 1], ['hound', 0.58, 1], ['jailer', 0.9, 1],
        ['skeleton', 0, 2], ['hound', 0, 2], ['ghoul', 0, 2], ['puppeteer', 0, 3], ['gargoyle', 0, 3], ['gargoyle', 0, 3], ['eye', 0, 4], ['puppeteer', 0, 4]],
      waves: [[['hound', 0.15, 1], ['jailer', 0.45, 1], ['skeleton', 0.75, 1], ['gargoyle', 0.35, 3], ['eye', 0.65, 4]]],
      pendulums: [{ x: 1120 }],
      spikes: [[960, 44]],
      crates: [[360, 'jar'], [1980, 'crate']],
      branch: { left: 7, right: 8, leftLabel: '왼쪽 문 · 생존 웨이브 챌린지', rightLabel: '오른쪽 문 · 저주받은 보물방' } },
    { kind: 'challenge', wide: true, w: 2688, next: 9,
      enemies: [['skeleton', 0.06, 1], ['hound', 0.22, 1], ['ghoul', 0.4, 1], ['skeleton', 0.62, 1], ['jailer', 0.86, 1],
        ['hound', 0, 2], ['skeleton', 0, 2], ['puppeteer', 0, 3], ['gargoyle', 0, 4]],
      challenge: { duration: 26, waves: [
        { t: 1.6, list: [['hound', 0.15, 1], ['skeleton', 0.45, 1], ['ghoul', 0.78, 1], ['gargoyle', 0.35, 3], ['puppeteer', 0.65, 4]] },
        { t: 8.0, list: [['jailer', 0.2, 1], ['skeleton', 0.5, 1], ['hound', 0.82, 1], ['skeleton', 0.4, 2], ['gargoyle', 0.75, 3], ['eye', 0.25, 4]] },
        { t: 14.5, list: [['hound', 0.12, 1], ['ghoul', 0.36, 1], ['jailer', 0.6, 1], ['skeleton', 0.85, 1], ['hound', 0.3, 2], ['puppeteer', 0.55, 3], ['gargoyle', 0.8, 3], ['eye', 0.2, 4]] },
        { t: 20.5, list: [['skeleton', 0.18, 1], ['jailer', 0.42, 1], ['hound', 0.7, 1], ['ghoul', 0.9, 1], ['skeleton', 0.55, 2], ['gargoyle', 0.35, 4], ['puppeteer', 0.65, 4], ['jailer', 0.85, 3]] } ] },
      spikes: [[1030, 44], [1820, 44]],
      crates: [[380, 'crate'], [1560, 'jar']] },
    { kind: 'event', event: 'treasure', biome: 'torture', w: 1500, next: 9 },
    { kind: 'sanctum', biome: null, w: 1500,
      bonfire: 690, altar3: 470, chest: true,
      crates: [[300, 'jar'], [1210, 'crate']] },
    { kind: 'elite', wide: true, w: 2560, miniboss: 'templar',
      enemies: [['skeleton', 0.06, 1], ['hound', 0.2, 1], ['jailer', 0.9, 1], ['skeleton', 0, 2], ['gargoyle', 0, 3], ['puppeteer', 0, 4]],
      mbWaves: [[['hound', 0.15, 1], ['skeleton', 0.85, 1], ['gargoyle', 0.5, 3], ['puppeteer', 0.3, 4]], [['jailer', 0.2, 1], ['hound', 0.75, 1], ['skeleton', 0.5, 2], ['gargoyle', 0.7, 3], ['gargoyle', 0.4, 4]]],
      crates: [[320, 'crate'], [2180, 'jar']] },
    { kind: 'boss', biome: null, w: 1140, enemies: [], boss: 2 },
  ],
  3: [
    { kind: 'combat', wide: true, w: 2560, bonfire: 150,
      enemies: [['cultist', 0.05, 1], ['acolyte', 0.17, 1], ['templar', 0.3, 1], ['cultist', 0.45, 1], ['skeleton', 0.6, 1], ['templar', 0.88, 1],
        ['cultist', 0, 2], ['skeleton', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['acolyte', 0, 3], ['gargoyle', 0, 4], ['blood_acolyte', 0, 4]],
      waves: [[['cultist', 0.12, 1], ['templar', 0.55, 1], ['skeleton', 0.78, 1], ['gargoyle', 0.5, 3], ['puppeteer', 0.25, 4]]],
      crates: [[400, 'jar'], [2160, 'crate']] },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['cultist', 0.05, 1], ['templar', 0.2, 1], ['acolyte', 0.36, 1], ['cultist', 0.52, 1], ['skeleton', 0.68, 1], ['blood_acolyte', 0.9, 1],
        ['cultist', 0, 2], ['templar', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['acolyte', 0, 4], ['gargoyle', 0, 4]],
      waves: [[['cultist', 0.25, 1], ['templar', 0.75, 1], ['blood_acolyte', 0.5, 3], ['gargoyle', 0.15, 4]]],
      spikes: [[1120, 46]],
      crates: [[330, 'crate'], [1300, 'jar']],
      secretWalls: [{ x: 2260, cage: 2, chest: true }] },
    { kind: 'combat', wide: true, w: 2752,
      enemies: [['cultist', 0.04, 1], ['blood_acolyte', 0.15, 1], ['templar', 0.26, 1], ['cultist', 0.74, 1], ['templar', 0.85, 1], ['skeleton', 0.95, 1],
        ['templar', 0, 2], ['cultist', 0, 2], ['puppeteer', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['gargoyle', 0, 3], ['acolyte', 0, 4]],
      waves: [[['templar', 0.3, 1], ['cultist', 0.85, 1], ['blood_acolyte', 0.6, 3], ['gargoyle', 0.2, 4]]],
      pendulums: [{ x: 1120 }, { x: 1440 }, { x: 2400 }],
      spikes: [[1030, 44], [1880, 44]],
      gate: { x: 1280 }, lever: { x: 1238 },
      crates: [[380, 'crate'], [640, 'jar']],
      secretWalls: [{ x: 2480, cage: null, chest: true }],
      branch: { left: 3, right: 4, leftLabel: '왼쪽 문 · 피의 계약 제단', rightLabel: '오른쪽 문 · 도박 상인' } },
    { kind: 'event', event: 'altar', biome: 'balcony', w: 1500, next: 5 },
    { kind: 'event', event: 'gamble', biome: 'torture', w: 1500, next: 5 },
    { kind: 'midboss', wide: true, w: 2560, mid: 3 },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['cultist', 0.05, 1], ['blood_acolyte', 0.16, 1], ['templar', 0.3, 1], ['cultist', 0.44, 1], ['puppeteer', 0.58, 1], ['templar', 0.9, 1],
        ['templar', 0, 2], ['cultist', 0, 2], ['skeleton', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['acolyte', 0, 3], ['gargoyle', 0, 4], ['blood_acolyte', 0, 4]],
      waves: [[['cultist', 0.15, 1], ['templar', 0.45, 1], ['skeleton', 0.75, 1], ['gargoyle', 0.35, 3], ['puppeteer', 0.65, 4]]],
      pendulums: [{ x: 1120 }],
      spikes: [[960, 44]],
      crates: [[360, 'jar'], [1980, 'crate']],
      branch: { left: 7, right: 8, leftLabel: '왼쪽 문 · 생존 웨이브 챌린지', rightLabel: '오른쪽 문 · 저주받은 보물방' } },
    { kind: 'challenge', wide: true, w: 2688, next: 9,
      enemies: [['cultist', 0.06, 1], ['blood_acolyte', 0.22, 1], ['templar', 0.4, 1], ['cultist', 0.62, 1], ['skeleton', 0.86, 1],
        ['cultist', 0, 2], ['templar', 0, 2], ['puppeteer', 0, 3], ['gargoyle', 0, 4]],
      challenge: { duration: 26, waves: [
        { t: 1.6, list: [['cultist', 0.15, 1], ['templar', 0.45, 1], ['blood_acolyte', 0.78, 1], ['gargoyle', 0.35, 3], ['acolyte', 0.65, 4]] },
        { t: 8.0, list: [['templar', 0.2, 1], ['cultist', 0.5, 1], ['blood_acolyte', 0.82, 1], ['puppeteer', 0.4, 3], ['gargoyle', 0.75, 3], ['acolyte', 0.25, 4]] },
        { t: 14.5, list: [['cultist', 0.12, 1], ['skeleton', 0.36, 1], ['templar', 0.6, 1], ['blood_acolyte', 0.85, 1], ['templar', 0.3, 2], ['puppeteer', 0.55, 3], ['gargoyle', 0.8, 3], ['acolyte', 0.2, 4]] },
        { t: 20.5, list: [['cultist', 0.18, 1], ['templar', 0.42, 1], ['blood_acolyte', 0.7, 1], ['skeleton', 0.9, 1], ['cultist', 0.55, 2], ['gargoyle', 0.35, 4], ['puppeteer', 0.65, 4], ['blood_acolyte', 0.85, 3]] } ] },
      spikes: [[1240, 44], [1820, 44]],
      crates: [[330, 'crate'], [1560, 'jar']] },
    { kind: 'event', event: 'treasure', biome: 'balcony', w: 1500, next: 9 },
    { kind: 'sanctum', biome: null, w: 1500,
      bonfire: 690, altar3: 470, chest: true,
      crates: [[300, 'jar'], [1210, 'crate']] },
    { kind: 'elite', wide: true, w: 2560, miniboss: 'templar',
      enemies: [['cultist', 0.06, 1], ['blood_acolyte', 0.2, 1], ['templar', 0.9, 1], ['cultist', 0, 2], ['puppeteer', 0, 3], ['gargoyle', 0, 4]],
      mbWaves: [[['cultist', 0.15, 1], ['templar', 0.85, 1], ['blood_acolyte', 0.5, 3], ['puppeteer', 0.3, 4]], [['blood_acolyte', 0.2, 1], ['cultist', 0.75, 1], ['templar', 0.5, 2], ['gargoyle', 0.7, 3], ['gargoyle', 0.4, 4]]],
      crates: [[320, 'crate'], [2180, 'jar']] },
    { kind: 'boss', biome: null, w: 1160, enemies: [], boss: 3 },
  ],
  4: [
    { kind: 'combat', wide: true, w: 2560, bonfire: 150,
      enemies: [['cultist', 0.05, 1], ['blood_acolyte', 0.17, 1], ['eye', 0.3, 1], ['templar', 0.45, 1], ['puppeteer', 0.6, 1], ['jailer', 0.88, 1],
        ['cultist', 0, 2], ['hound', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['gargoyle', 0, 3], ['eye', 0, 4], ['blood_acolyte', 0, 4]],
      waves: [[['cultist', 0.12, 1], ['templar', 0.55, 1], ['hound', 0.78, 1], ['gargoyle', 0.5, 3], ['puppeteer', 0.25, 4]]],
      crates: [[330, 'jar'], [2160, 'crate']] },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['blood_acolyte', 0.05, 1], ['templar', 0.2, 1], ['cultist', 0.36, 1], ['puppeteer', 0.52, 1], ['skeleton', 0.68, 1], ['jailer', 0.9, 1],
        ['cultist', 0, 2], ['templar', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['gargoyle', 0, 4], ['eye', 0, 4]],
      waves: [[['cultist', 0.25, 1], ['templar', 0.75, 1], ['blood_acolyte', 0.5, 3], ['gargoyle', 0.15, 4]]],
      spikes: [[1120, 46]],
      crates: [[420, 'crate'], [1300, 'jar']],
      secretWalls: [{ x: 2260, cage: 3, chest: true }] },
    { kind: 'combat', wide: true, w: 2752,
      enemies: [['cultist', 0.04, 1], ['blood_acolyte', 0.15, 1], ['templar', 0.26, 1], ['cultist', 0.74, 1], ['jailer', 0.85, 1], ['hound', 0.95, 1],
        ['templar', 0, 2], ['cultist', 0, 2], ['hound', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['gargoyle', 0, 3], ['eye', 0, 4]],
      waves: [[['templar', 0.3, 1], ['cultist', 0.85, 1], ['blood_acolyte', 0.6, 3], ['gargoyle', 0.2, 4]]],
      pendulums: [{ x: 1120 }, { x: 1440 }, { x: 2400 }],
      spikes: [[1030, 44], [1880, 44]],
      gate: { x: 1280 }, lever: { x: 1238 },
      crates: [[380, 'crate'], [640, 'jar']],
      secretWalls: [{ x: 2480, cage: null, chest: true }],
      branch: { left: 3, right: 4, leftLabel: '왼쪽 문 · 피의 계약 제단', rightLabel: '오른쪽 문 · 도박 상인' } },
    { kind: 'event', event: 'altar', biome: 'balcony', w: 1500, next: 5 },
    { kind: 'event', event: 'gamble', biome: 'torture', w: 1500, next: 5 },
    { kind: 'midboss', wide: true, w: 2560, mid: 4 },
    { kind: 'combat', wide: true, w: 2688,
      enemies: [['cultist', 0.05, 1], ['blood_acolyte', 0.16, 1], ['templar', 0.3, 1], ['cultist', 0.44, 1], ['puppeteer', 0.58, 1], ['jailer', 0.9, 1],
        ['templar', 0, 2], ['cultist', 0, 2], ['hound', 0, 2], ['blood_acolyte', 0, 3], ['puppeteer', 0, 3], ['gargoyle', 0, 3], ['gargoyle', 0, 4], ['blood_acolyte', 0, 4]],
      waves: [[['cultist', 0.15, 1], ['templar', 0.45, 1], ['hound', 0.75, 1], ['gargoyle', 0.35, 3], ['puppeteer', 0.65, 4]]],
      pendulums: [{ x: 1120 }],
      spikes: [[960, 44]],
      crates: [[360, 'jar'], [1980, 'crate']],
      branch: { left: 7, right: 8, leftLabel: '왼쪽 문 · 생존 웨이브 챌린지', rightLabel: '오른쪽 문 · 저주받은 보물방' } },
    { kind: 'challenge', wide: true, w: 2688, next: 9,
      enemies: [['cultist', 0.06, 1], ['blood_acolyte', 0.22, 1], ['templar', 0.4, 1], ['puppeteer', 0.62, 1], ['jailer', 0.86, 1],
        ['cultist', 0, 2], ['templar', 0, 2], ['blood_acolyte', 0, 3], ['gargoyle', 0, 4]],
      challenge: { duration: 26, waves: [
        { t: 1.6, list: [['cultist', 0.15, 1], ['templar', 0.45, 1], ['blood_acolyte', 0.78, 1], ['gargoyle', 0.35, 3], ['puppeteer', 0.65, 4]] },
        { t: 8.0, list: [['templar', 0.2, 1], ['cultist', 0.5, 1], ['hound', 0.82, 1], ['blood_acolyte', 0.4, 3], ['gargoyle', 0.75, 3], ['eye', 0.25, 4]] },
        { t: 14.5, list: [['cultist', 0.12, 1], ['skeleton', 0.36, 1], ['templar', 0.6, 1], ['blood_acolyte', 0.85, 1], ['puppeteer', 0.55, 3], ['gargoyle', 0.8, 3], ['blood_acolyte', 0.2, 4], ['eye', 0.7, 4]] },
        { t: 20.5, list: [['jailer', 0.18, 1], ['templar', 0.42, 1], ['blood_acolyte', 0.7, 1], ['cultist', 0.9, 1], ['puppeteer', 0.55, 2], ['gargoyle', 0.35, 4], ['puppeteer', 0.65, 4], ['blood_acolyte', 0.85, 3]] } ] },
      spikes: [[1030, 44], [1820, 44]],
      crates: [[380, 'crate'], [1560, 'jar']] },
    { kind: 'event', event: 'treasure', biome: 'balcony', w: 1500, next: 9 },
    { kind: 'sanctum', biome: null, w: 1500,
      bonfire: 690, altar3: 470, chest: true,
      crates: [[300, 'jar'], [1210, 'crate']] },
    { kind: 'elite', wide: true, w: 2560, miniboss: 'templar',
      enemies: [['cultist', 0.06, 1], ['blood_acolyte', 0.2, 1], ['templar', 0.9, 1], ['cultist', 0, 2], ['puppeteer', 0, 3], ['gargoyle', 0, 4]],
      mbWaves: [[['cultist', 0.15, 1], ['templar', 0.85, 1], ['blood_acolyte', 0.5, 3], ['puppeteer', 0.3, 4]], [['blood_acolyte', 0.2, 1], ['jailer', 0.75, 1], ['templar', 0.5, 2], ['gargoyle', 0.7, 3], ['gargoyle', 0.4, 4]]],
      crates: [[320, 'crate'], [2180, 'jar']] },
    { kind: 'boss', biome: null, w: 1180, enemies: [], boss: 4 },
  ],
};

const OPENING = [
  '붉은 달이 뜬 밤, 시간은 멈추고 — 성채는 같은 밤을 무한히 반복한다.',
  '「가장 보잘것없는 벌레 한 마리… 네 념만 남겨 두면 꽤 볼만하겠군.」',
  '월식의 군주가 쓰러진 무명자를 내려다보며, 이마에 붉은 회귀의 낙인을 찍는다.',
  '눈을 뜨자 — 박살난 폐허 마을. 침묵의 화톳불이 청록빛으로 타오르고 있었다.',
];

const VILLAGE_LINES = {
  // v1.4.7 — NPC 대사 길이 억제: 누가 뭘 언급하든 짧고 묵직한 1~2줄(각 줄 ≤40자 · 기억이 쌓여도 기본 1줄 + 최근 기억 1줄)
  blacksmith: {
    name: '대장장이 · 한 팔의 노인',
    lines: [
      '왔나. 그 낡은 쇠붙이로 성채에 처박히기엔 얼굴이 아직 멀끔하군.',
      '설계도를 기억해 오면 벼려 주지. 이 청록 모루는 아직 녹슬지 않았다.',
    ],
  },
  scribe: {
    name: '기억의 서기관 · 눈을 가린 수도녀',
    lines: [
      '책에 이름을 적고 있습니다. 같은 이름이 자꾸 늘어나요.',
      '돌아올 때마다 이 책이 두꺼워져요. 제가 다 읽기 전에요.',
    ],
    lines3: [
      '…또 오셨군요. 방금 전에도 같은 말을 했던 것 같아요.',
      '이 책, 원래 이렇게 두꺼웠나요? 제 필체가 아래에 또 적혀 있어요.',
    ],
    lines7: [
      '…우린 이미 첫날 밤에 죽었어요. 군주가 세워 둔 인형이죠.',
      '그래도 당신을 백 번 천 번 기록했어요. 가세요. 이번엔 꼭—',
    ],
  },
  merchant: {
    name: '약탈자 상인 · 등에 짐을 멘 사내',
    lines: [
      '어이, 살아 돌아온 손님! 전리품 있으면 유물로 바꿔 드리지.',
      '유물은 태그를 맞춰야 터져요. 아무거나 다 챙기면 안 돼요.',
    ],
  },
  bonfire: {
    name: '침묵의 화톳불',
    lines: ['청록 불꽃이 소리 없이 타오른다. 붉은 달이 닿지 않는 단 하나의 불씨.'],
  },
};

const ENDING_TEXT = `월식의 구멍이 산산조각 나며, 멈춰 있던 성채에 처음으로 푸른 새벽빛이 들어왔다.

박살난 폐허 마을로 내려온 무명자 앞에서,
대장장이 · 서기관 · 상인은 처음으로 웃으며 말했다.

"수고했어. 이제 진짜 아침이야."

인형들은 빛의 재로 흩어져, 오랜 밤을 다한 듯 편히 잠들었다.

— 《블러드문: 월식의 성채》 —
첫 번째 아침이 밝았다.`;

// <<HERO_SPR>> (generated by tools/make_hero_sprites.py — do not edit by hand)
const HERO_SPR = {"cell":{"idle":4,"run":6,"jump":2,"fall":2,"djump":2,"dash":2,"atk1":2,"atk2":2,"atk3":2,"wake":3,"bow":2},"frames":{"idle_0":{"x":297,"y":97,"w":40,"h":80,"ax":20.0,"ay":80,"ex":27.08,"ey":10.42,"hand":[30.0,48,-0.45],"hand2":[14.0,40,0.95]},"idle_1":{"x":47,"y":97,"w":41,"h":81,"ax":20.5,"ay":81,"ex":28.32,"ey":10.6,"hand":[30.5,48,-0.45],"hand2":[14.5,41,0.95]},"idle_2":{"x":2,"y":97,"w":43,"h":82,"ax":21.5,"ay":82,"ex":21.5,"ey":13.12,"hand":[32.5,49,-0.45],"hand2":[15.5,41,0.95]},"idle_3":{"x":339,"y":97,"w":40,"h":80,"ax":20.0,"ay":80,"ex":27.91,"ey":10.61,"hand":[30.0,48,-0.45],"hand2":[14.0,40,0.95]},"run_0":{"x":2,"y":181,"w":62,"h":80,"ax":31.0,"ay":80,"ex":31.0,"ey":12.8,"hand":[55.0,28,-0.15],"hand2":[13.0,36,0.75]},"run_1":{"x":67,"y":263,"w":59,"h":79,"ax":29.5,"ay":79,"ex":29.5,"ey":12.64,"hand":[48.5,31,-0.1],"hand2":[13.5,37,0.75]},"run_2":{"x":90,"y":97,"w":62,"h":81,"ax":31.0,"ay":81,"ex":31.0,"ey":12.96,"hand":[47.0,32,-0.05],"hand2":[15.0,35,0.75]},"run_3":{"x":66,"y":181,"w":62,"h":80,"ax":31.0,"ay":80,"ex":31.0,"ey":12.8,"hand":[49.0,34,-0.15],"hand2":[15.0,32,0.75]},"run_4":{"x":130,"y":181,"w":51,"h":80,"ax":25.5,"ay":80,"ex":40.45,"ey":10.89,"hand":[36.5,38,0.05],"hand2":[16.5,36,0.75]},"run_5":{"x":183,"y":181,"w":62,"h":80,"ax":31.0,"ay":80,"ex":43.96,"ey":10.73,"hand":[53.0,32,-0.1],"hand2":[16.0,36,0.75]},"jump_0":{"x":313,"y":2,"w":64,"h":83,"ax":32.0,"ay":83,"ex":32.0,"ey":13.28,"hand":[53.0,23,-0.55],"hand2":[11.0,36,0.85]},"jump_1":{"x":2,"y":2,"w":64,"h":93,"ax":32.0,"ay":93,"ex":32.0,"ey":14.88,"hand":[55.0,10,-1.15],"hand2":[13.0,46,0.85]},"fall_0":{"x":68,"y":2,"w":79,"h":87,"ax":39.5,"ay":87,"ex":54.11,"ey":20.58,"hand":[66.5,43,-0.25],"hand2":[14.5,45,0.55]},"fall_1":{"x":149,"y":2,"w":80,"h":84,"ax":40.0,"ay":84,"ex":54.67,"ey":25.85,"hand":[73.0,46,-0.3],"hand2":[13.0,46,0.55]},"djump_0":{"x":2,"y":345,"w":66,"h":67,"ax":33.0,"ay":67,"ex":33.0,"ey":10.72,"hand":[45.0,39,0.45],"hand2":[37.0,40,0.6]},"djump_1":{"x":231,"y":2,"w":80,"h":84,"ax":40.0,"ay":84,"ex":40.0,"ey":13.44,"hand":[75.0,37,-0.2],"hand2":[17.0,35,0.8]},"dash_0":{"x":276,"y":263,"w":76,"h":69,"ax":38.0,"ay":69,"ex":69.27,"ey":11.56,"hand":[26.0,29,2.95],"hand2":[58.0,38,2.6]},"dash_1":{"x":129,"y":345,"w":80,"h":62,"ax":40.0,"ay":62,"ex":73.01,"ey":11.78,"hand":[26.0,17,2.95],"hand2":[64.0,31,2.6]},"atk1_0":{"x":247,"y":181,"w":73,"h":80,"ax":36.5,"ay":80,"ex":53.96,"ey":11.5,"hand":[10.5,22,-2.3],"hand2":[27.5,34,1.05]},"atk1_1":{"x":128,"y":263,"w":80,"h":77,"ax":40.0,"ay":77,"ex":59.49,"ey":11.79,"hand":[62.0,41,0.85],"hand2":[15.0,25,1.9]},"atk2_0":{"x":210,"y":263,"w":64,"h":74,"ax":32.0,"ay":74,"ex":47.4,"ey":11.46,"hand":[10.0,30,2.3],"hand2":[41.0,30,2.0]},"atk2_1":{"x":154,"y":97,"w":70,"h":81,"ax":35.0,"ay":81,"ex":50.0,"ey":11.34,"hand":[59.0,16,-1.05],"hand2":[41.0,40,1.0]},"atk3_0":{"x":70,"y":345,"w":57,"h":67,"ax":28.5,"ay":67,"ex":43.93,"ey":9.2,"hand":[17.5,14,-2.45],"hand2":[19.5,16,-2.45]},"atk3_1":{"x":211,"y":345,"w":59,"h":59,"ax":29.5,"ay":59,"ex":29.5,"ey":9.44,"hand":[41.5,39,0.85],"hand2":[39.5,40,0.85]},"wake_0":{"x":330,"y":345,"w":78,"h":23,"ax":39.0,"ay":23,"ex":39.0,"ey":12.5,"hand":[63.0,18,0.0],"hand2":[51.0,19,0.1]},"wake_1":{"x":272,"y":345,"w":56,"h":59,"ax":28.0,"ay":59,"ex":38.4,"ey":9.9,"hand":[42.0,33,0.9],"hand2":[20.0,55,0.05]},"wake_2":{"x":322,"y":181,"w":41,"h":80,"ax":20.5,"ay":80,"ex":28.6,"ey":10.4,"hand":[31.5,46,-0.45],"hand2":[14.5,40,0.95]},"bow_0":{"x":2,"y":263,"w":63,"h":80,"ax":31.5,"ay":80,"ex":28.41,"ey":10.69,"hand":[56.5,21,0.0],"hand2":[24.5,20,0.0]},"bow_1":{"x":226,"y":97,"w":69,"h":81,"ax":34.5,"ay":81,"ex":34.59,"ey":10.41,"hand":[59.5,22,0.0],"hand2":[26.5,20,0.0]}},"atlas":[420,414],"dot":0.75};
// <<END_HERO_SPR>>

// <<ENEMY_ANIM>> (generated by tools/process_enemy_anim.py — do not edit by hand)
const ENEMY_ANIM = {"enemy0":{"cw":93,"ch":61,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":44},"enemy1":{"cw":75,"ch":62,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":46},"enemy2":{"cw":87,"ch":87,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":46},"enemy3":{"cw":61,"ch":48,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":32},"enemy4":{"cw":101,"ch":56,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":34},"enemy5":{"cw":111,"ch":75,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":48},"enemy6":{"cw":115,"ch":110,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":56},"enemy7":{"cw":129,"ch":79,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":44},"enemy8":{"cw":107,"ch":75,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":54},"enemy9":{"cw":181,"ch":91,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":46},"enemy10":{"cw":123,"ch":68,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":50},"enemy11":{"cw":117,"ch":77,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":52}};
const BOSS_ANIM = {"boss1":{"cw":239,"ch":228,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":118},"boss2":{"cw":247,"ch":156,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":116},"boss3":{"cw":343,"ch":228,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":112},"boss4":{"cw":259,"ch":246,"frames":{"idle":0,"walk0":1,"walk1":2,"wind":3,"act":4},"dot":0.75,"h":122}};
// <<END_ENEMY_ANIM>>
