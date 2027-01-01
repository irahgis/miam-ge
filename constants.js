// MIAM POYO-POYO — Slim Runtime Constants (FR / EN / RU / KA)
window.MIAM_TRANSLATIONS = {
  "FR": {
    "format_cta_tpl": "Commander le format {fmt} — {price}",
    "combo_cta_tpl": "Commander {name} — {price}",
    "combo_pill_tpl": "{name} · {save} · {price}",
    "combo_1_name": "Menu Découverte",
    "combo_2_name": "Menu Classique",
    "combo_3_name": "Menu King Size XL",
    "combo_save_standard": "Économie 2,50 ₾",
    "combo_save_xl": "Économie 3,50 ₾"
  },
  "EN": {
    "format_cta_tpl": "Order size {fmt} — {price}",
    "combo_cta_tpl": "Order {name} — {price}",
    "combo_pill_tpl": "{name} · {save} · {price}",
    "combo_1_name": "Discovery Combo",
    "combo_2_name": "Classic Combo",
    "combo_3_name": "King Size XL Combo",
    "combo_save_standard": "Save 2.50 ₾",
    "combo_save_xl": "Save 3.50 ₾"
  },
  "RU": {
    "format_cta_tpl": "Заказать размер {fmt} — {price}",
    "combo_cta_tpl": "Заказать {name} — {price}",
    "combo_pill_tpl": "{name} · {save} · {price}",
    "combo_1_name": "Комбо Старт",
    "combo_2_name": "Классик Комбо",
    "combo_3_name": "Макси Комбо XL",
    "combo_save_standard": "Выгода 2,50 ₾",
    "combo_save_xl": "Выгода 3,50 ₾"
  },
  "KA": {
    "format_cta_tpl": "შეუკვეთე ზომა {fmt} — {price}",
    "combo_cta_tpl": "შეუკვეთე {name} — {price}",
    "combo_pill_tpl": "{name} · {save} · {price}",
    "combo_1_name": "მინი კომბო",
    "combo_2_name": "კლასიკ კომბო",
    "combo_3_name": "მაქსი კომბო XL",
    "combo_save_standard": "დაზოგე 2,50 ₾",
    "combo_save_xl": "დაზოგე 3,50 ₾"
  }
};

var ASSET_BASE = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset && document.documentElement.dataset.assetBase) ? document.documentElement.dataset.assetBase : '';
window.MIAM_ASSET_BASE = ASSET_BASE;
window.MIAM_FORMAT_PRICES = { S: '12 ₾', M: '19 ₾', L: '28 ₾' };
window.MIAM_FORMATS = {
  S: { price: '12 ₾', scale: 0.84, img: ASSET_BASE + 'images/poyo-poyo-crispy-chicken-bowl-small.webp', shadow: ASSET_BASE + 'images/poyo-poyo-bowl-shadow-small.webp', kcal: { FR: '≈ 560 kcal', EN: '≈ 560 kcal', RU: '≈ 560 ккал', KA: '≈ 560 კკალ' } },
  M: { price: '19 ₾', scale: 0.94, img: ASSET_BASE + 'images/poyo-poyo-crispy-chicken-bowl-medium.webp', shadow: ASSET_BASE + 'images/poyo-poyo-bowl-shadow-medium.webp', kcal: { FR: '≈ 1 015 kcal', EN: '≈ 1 015 kcal', RU: '≈ 1 015 ккал', KA: '≈ 1 015 კკალ' } },
  L: { price: '28 ₾', scale: 1.04, img: ASSET_BASE + 'images/poyo-poyo-crispy-chicken-bowl-large.webp', shadow: ASSET_BASE + 'images/poyo-poyo-bowl-shadow-large.webp', kcal: { FR: '≈ 1 460 kcal', EN: '≈ 1 460 kcal', RU: '≈ 1 460 ккал', KA: '≈ 1 460 კკალ' } }
};
window.MIAM_COMBOS = {
  S: { index: 0, price: '23 ₾', nameKey: 'combo_1_name', saveKey: 'combo_save_standard', img: ASSET_BASE + 'images/miam-poyo-poyo-combo-small-tbilisi.webp?v=3' },
  M: { index: 1, price: '30 ₾', nameKey: 'combo_2_name', saveKey: 'combo_save_standard', img: ASSET_BASE + 'images/miam-poyo-poyo-combo-medium-tbilisi.webp?v=3' },
  L: { index: 2, price: '42 ₾', nameKey: 'combo_3_name', saveKey: 'combo_save_xl', img: ASSET_BASE + 'images/miam-poyo-poyo-combo-large-tbilisi.webp?v=3' }
};
