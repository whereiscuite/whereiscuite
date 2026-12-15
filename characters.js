// 四隻角色（向量繪製，見 dressup.js）：圓圓貓、暖暖狗、憨厚熊、旅人兔
import { CHARACTERS } from "./assetsPack.js";

export const LINE = "#4A433E";
export const BASE_CHARACTERS = Object.fromEntries(Object.values(CHARACTERS).map((c) => [c.id, { ...c, variants: { default: { name: c.en } } }]));
// 舊資料：bunny → 兔、羊（1.3 以前）→ 狗
export const SPECIES_ALIAS = { bunny: "rabbit", sheep: "dog" };
export const charOf = (id) => BASE_CHARACTERS[SPECIES_ALIAS[id] || id] || BASE_CHARACTERS.cat;
