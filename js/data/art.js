// 创意台与自由创作模块的手绘 SVG 图形：纸感、低饱和、无闪烁动画。
// 全部内联 SVG，不依赖外链资源。

const CHARACTER_SVGS = {
  fox: `
    <ellipse cx="112" cy="198" rx="58" ry="9" fill="#23302D" opacity=".10"/>
    <path d="M168 152c26 4 40 24 34 44-6 18-28 24-46 12 10-16 14-36 12-56z" fill="#C77B5C"/>
    <path d="M168 166c14 5 22 16 20 27-4-2-8-2-12 0 2-10 0-19-8-27z" fill="#F4E3DA"/>
    <path d="M74 82 56 34l42 22z" fill="#C77B5C"/>
    <path d="M146 82l18-48-42 22z" fill="#C77B5C"/>
    <path d="M74 72 65 47l23 12z" fill="#F4E3DA"/>
    <path d="M146 72l9-25-23 12z" fill="#F4E3DA"/>
    <path d="M110 60c33 0 56 24 56 54 0 24-12 44-30 54-8 5-17 8-26 8s-18-3-26-8c-18-10-30-30-30-54 0-30 23-54 56-54z" fill="#D08B6B"/>
    <path d="M110 116c20 0 34 12 34 28 0 12-14 24-34 24s-34-12-34-24c0-16 14-28 34-28z" fill="#F7E9DB"/>
    <path d="M92 130c3-4 8-4 11 0M117 130c3-4 8-4 11 0" stroke="#3D4A45" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <ellipse cx="110" cy="143" rx="4.8" ry="3.6" fill="#3D4A45"/>
    <path d="M104 151c2 3 4 4 6 4s4-1 6-4" stroke="#3D4A45" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <circle cx="84" cy="126" r="5" fill="#E5967E" opacity=".45"/>
    <circle cx="136" cy="126" r="5" fill="#E5967E" opacity=".45"/>`,
  whale: `
    <ellipse cx="108" cy="196" rx="66" ry="9" fill="#23302D" opacity=".10"/>
    <path d="M58 128c0-34 28-58 64-58 42 0 72 30 72 66 0 30-26 48-64 48-42 0-72-22-72-56z" fill="#7C97B0"/>
    <path d="M62 134c10 24 36 34 72 34 26 0 44-8 56-22-10 24-32 38-62 38-40 0-66-22-66-50z" fill="#F2EADF"/>
    <path d="M190 132c16-6 24-20 26-34 8 8 10 22 4 34 8 2 14 8 16 16-16 4-34 0-46-16z" fill="#7C97B0"/>
    <circle cx="130" cy="106" r="4.2" fill="#23302D"/>
    <path d="M114 120c6 4 12 5 18 4" stroke="#23302D" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <circle cx="92" cy="112" r="6" fill="#E8957D" opacity=".38"/>
    <path d="M88 78c-2-12 4-20 12-26M96 76c4-10 12-14 20-14M104 80c8-8 18-8 26-4" stroke="#8FB0C4" stroke-width="3.4" stroke-linecap="round" fill="none" opacity=".85"/>`,
  bear: `
    <ellipse cx="110" cy="198" rx="58" ry="9" fill="#23302D" opacity=".10"/>
    <circle cx="72" cy="62" r="22" fill="#A98467"/><circle cx="72" cy="62" r="11" fill="#E8D6C2"/>
    <circle cx="148" cy="62" r="22" fill="#A98467"/><circle cx="148" cy="62" r="11" fill="#E8D6C2"/>
    <path d="M110 58c34 0 58 24 58 56 0 28-16 50-40 60-6 2-12 4-18 4s-12-2-18-4c-24-10-40-32-40-60 0-32 24-56 58-56z" fill="#B99678"/>
    <ellipse cx="110" cy="132" rx="28" ry="23" fill="#F2E6D6"/>
    <path d="M90 117c3-4 8-4 11 0M119 117c3-4 8-4 11 0" stroke="#3D4A45" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <ellipse cx="110" cy="127" rx="4.8" ry="3.6" fill="#3D4A45"/>
    <path d="M105 136c2 3 3 3.5 5 3.5s3-.5 5-3.5" stroke="#3D4A45" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <circle cx="82" cy="128" r="5" fill="#D98F78" opacity=".4"/>
    <circle cx="138" cy="128" r="5" fill="#D98F78" opacity=".4"/>`,
  star: `
    <ellipse cx="108" cy="194" rx="52" ry="8" fill="#23302D" opacity=".10"/>
    <path d="M110 32l19 41 45 6-33 31 8 45-39-21-39 21 8-45-33-31 45-6z" fill="#E7BD69" stroke="#D3A54A" stroke-width="4" stroke-linejoin="round"/>
    <path d="M94 106c3-4 8-4 11 0M116 106c3-4 8-4 11 0" stroke="#4A3B1F" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <path d="M104 120c4 4 8 4 12 0" stroke="#4A3B1F" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    <circle cx="88" cy="119" r="5" fill="#E98F6E" opacity=".5"/>
    <circle cx="132" cy="119" r="5" fill="#E98F6E" opacity=".5"/>`,
};

export function renderCharacter(id) {
  const body = CHARACTER_SVGS[id] || CHARACTER_SVGS.star;
  return `<svg class="art-character art-char-${id}" viewBox="0 0 220 220" role="img" aria-label="角色插画" focusable="false">${body}</svg>`;
}

const SCENE_DECOR = {
  room: `
    <rect x="0" y="386" width="800" height="114" fill="#C9AE8C" opacity=".42"/>
    <rect x="66" y="64" width="210" height="250" rx="10" fill="#FFF9EE" opacity=".82"/>
    <rect x="66" y="64" width="210" height="250" rx="10" fill="none" stroke="#B99A76" stroke-width="7" opacity=".55"/>
    <path d="M171 64v250M66 189h210" stroke="#B99A76" stroke-width="5" opacity=".5"/>
    <circle cx="650" cy="128" r="48" fill="#E8C98B" opacity=".55"/>
    <ellipse cx="420" cy="452" rx="250" ry="34" fill="#C77B5C" opacity=".16"/>
    <rect x="672" y="330" width="20" height="90" rx="8" fill="#A98467" opacity=".55"/>
    <path d="M642 350c0-48 14-84 40-112 26 28 40 64 40 112-28 14-54 14-80 0z" fill="#7C9B83" opacity=".62"/>
    <rect x="520" y="118" width="106" height="84" rx="8" fill="#FFFDF8" opacity=".55"/>
    <rect x="520" y="118" width="106" height="84" rx="8" fill="none" stroke="#B99A76" stroke-width="5" opacity=".45"/>
    <path d="M554 164c12-20 26-20 38-4 10-12 22-10 30 4" stroke="#7C9B83" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>`,
  meadow: `
    <circle cx="642" cy="112" r="56" fill="#F0D08F" opacity=".9"/>
    <circle cx="642" cy="112" r="82" fill="#F0D08F" opacity=".22"/>
    <path d="M0 340c120-70 240-70 360-18 120 50 270-40 440-30v208H0z" fill="#A9C1A2" opacity=".8"/>
    <path d="M0 402c150-60 310-50 440 0 130 48 250 22 360-8v106H0z" fill="#86A58A" opacity=".85"/>
    <path d="M120 438c0-26 8-40 16-48 8 8 16 22 16 48M560 448c0-22 6-34 14-42 8 8 14 20 14 42" stroke="#5D7E68" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/>
    <circle cx="136" cy="388" r="8" fill="#F3E4C8" opacity=".9"/><circle cx="586" cy="400" r="7" fill="#F3E4C8" opacity=".9"/>
    <circle cx="334" cy="430" r="7" fill="#E7B7A2" opacity=".85"/><circle cx="454" cy="396" r="6" fill="#F3E4C8" opacity=".85"/>
    <path d="M244 170c20-12 42-12 62 0M496 190c18-10 36-10 54 0" stroke="#FFFDF8" stroke-width="12" stroke-linecap="round" fill="none" opacity=".65"/>`,
  sea: `
    <circle cx="620" cy="118" r="54" fill="#F2D59D" opacity=".9"/>
    <path d="M0 326c90 24 170-16 270 4 100 20 190 36 286 12 88-22 168-12 244 8v150H0z" fill="#9DBFD0" opacity=".78"/>
    <path d="M0 368c110 22 200-18 310 0 110 18 200 26 310 4 70-14 130-10 180 2v126H0z" fill="#7FA6BA" opacity=".72"/>
    <path d="M0 450c140-26 260 20 400 4 140-16 260-20 400-2v48H0z" fill="#DFC9A6" opacity=".92"/>
    <path d="M90 350c22-12 44-12 66 0M360 368c20-10 40-10 60 0M590 350c18-10 36-10 54 0" stroke="#FFFDF8" stroke-width="8" stroke-linecap="round" fill="none" opacity=".55"/>
    <path d="M510 448l16-42 16 42M480 414h92" stroke="#8A6F4D" stroke-width="4" stroke-linecap="round" opacity=".6" fill="none"/>
    <path d="M526 406v-44l36 28z" fill="#FFFDF8" opacity=".85"/>`,
  night: `
    <circle cx="634" cy="120" r="56" fill="#F3DDA6"/>
    <circle cx="612" cy="104" r="50" fill="#22313F"/>
    <circle cx="120" cy="90" r="3" fill="#F6E9C8"/><circle cx="210" cy="150" r="2.4" fill="#F6E9C8"/><circle cx="306" cy="76" r="2.8" fill="#F6E9C8"/><circle cx="420" cy="128" r="2.2" fill="#F6E9C8"/><circle cx="500" cy="64" r="2.6" fill="#F6E9C8"/><circle cx="720" cy="200" r="2.4" fill="#F6E9C8"/><circle cx="80" cy="200" r="2.2" fill="#F6E9C8"/><circle cx="280" cy="190" r="2" fill="#F6E9C8"/>
    <path d="M0 380c140-64 280-76 420-20 130 52 250 20 380-4v144H0z" fill="#3D5564" opacity=".9"/>
    <path d="M0 436c160-40 300-26 430 4 130 30 240 14 370-10v70H0z" fill="#2B3D4A" opacity=".95"/>
    <path d="M108 436l14-36 14 36M360 430l12-30 12 30" stroke="#22313F" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>`,
};

export function renderSceneDecor(id) {
  return `<svg class="scene-decor" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${SCENE_DECOR[id] || SCENE_DECOR.room}</svg>`;
}

export const SCENE_BACKGROUNDS = {
  room: 'linear-gradient(165deg, #F7EFE2 0%, #EADBC7 58%, #DFC9AB 100%)',
  meadow: 'linear-gradient(180deg, #EEF3E7 0%, #DCE9D6 55%, #C6D8BC 100%)',
  sea: 'linear-gradient(180deg, #F0F5F6 0%, #DDEBF0 52%, #C2DCE5 100%)',
  night: 'linear-gradient(180deg, #243442 0%, #2E4353 55%, #3B5564 100%)',
};

const STICKER_SVGS = {
  star: '<path d="M50 10l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#E7BD69" stroke="#D3A54A" stroke-width="3" stroke-linejoin="round"/>',
  moon: '<path d="M64 16a36 36 0 1 0 18 60 30 30 0 0 1-18-60z" fill="#F0D48F" stroke="#D9B45F" stroke-width="3"/>',
  sun: '<circle cx="50" cy="50" r="19" fill="#EDC167"/><g stroke="#D9A94B" stroke-width="4" stroke-linecap="round"><path d="M50 16v10M50 74v10M16 50h10M74 50h10M26 26l7 7M67 67l7 7M74 26l-7 7M33 67l-7 7"/></g>',
  cloud: '<path d="M72 68H32a16 16 0 1 1 13-26 20 20 0 0 1 38 5 11 11 0 0 1-11 21z" fill="#F7F2E8" stroke="#C9BFAE" stroke-width="3"/>',
  flower: '<path d="M50 56v30" stroke="#6F8F7E" stroke-width="4" stroke-linecap="round"/><path d="M50 74c-10-8-18-8-24-2 2 8 12 12 24 2z" fill="#8FAE96"/><g fill="#E7B7A2"><circle cx="50" cy="30" r="10"/><circle cx="35" cy="40" r="10"/><circle cx="65" cy="40" r="10"/><circle cx="42" cy="54" r="10"/><circle cx="58" cy="54" r="10"/></g><circle cx="50" cy="43" r="8" fill="#EDC167"/>',
  tree: '<rect x="45" y="62" width="10" height="28" rx="4" fill="#A98467"/><circle cx="50" cy="40" r="24" fill="#8FAE96"/><circle cx="32" cy="52" r="16" fill="#7C9B83"/><circle cx="68" cy="52" r="16" fill="#7C9B83"/>',
  heart: '<path d="M50 82S14 60 14 36a18 18 0 0 1 36-6 18 18 0 0 1 36 6c0 24-36 46-36 46z" fill="#E39C86" stroke="#C77B5C" stroke-width="3" stroke-linejoin="round"/>',
  balloon: '<ellipse cx="50" cy="38" rx="22" ry="27" fill="#9DBFD0" stroke="#7FA6BA" stroke-width="3"/><path d="M50 64c2 6-3 8 0 14 3 8-2 12 0 18" stroke="#8A7B68" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M44 66l6 8 6-8z" fill="#7FA6BA"/>',
  rainbow: '<path d="M14 76a36 36 0 0 1 72 0" fill="none" stroke="#E39C86" stroke-width="8" stroke-linecap="round"/><path d="M25 76a25 25 0 0 1 50 0" fill="none" stroke="#EDC167" stroke-width="8" stroke-linecap="round"/><path d="M36 76a14 14 0 0 1 28 0" fill="none" stroke="#8FAE96" stroke-width="8" stroke-linecap="round"/>',
  music: '<path d="M42 68V28l30-8v38" fill="none" stroke="#6F8BA6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="34" cy="70" rx="12" ry="9" fill="#6F8BA6"/><ellipse cx="64" cy="60" rx="12" ry="9" fill="#6F8BA6"/>',
  book: '<path d="M12 26c12-4 26-4 38 4 12-8 26-8 38-4v48c-12-4-26-4-38 4-12-8-26-8-38-4z" fill="#F4EADB" stroke="#B99A76" stroke-width="3" stroke-linejoin="round"/><path d="M50 30v48" stroke="#B99A76" stroke-width="3"/>',
  boat: '<path d="M16 58h68l-10 22H26z" fill="#C77B5C" stroke="#A45F43" stroke-width="3" stroke-linejoin="round"/><path d="M50 14v42" stroke="#8A7B68" stroke-width="3"/><path d="M54 18l24 34H54z" fill="#F7F2E8" stroke="#C9BFAE" stroke-width="3" stroke-linejoin="round"/>',
};

export function renderSticker(id) {
  const body = STICKER_SVGS[id] || STICKER_SVGS.star;
  return `<svg class="art-sticker art-sticker-${id}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${body}</svg>`;
}
