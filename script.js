const tekst = document.getElementById("tekst");
const arab = document.getElementById("arab");
const ssylka = document.getElementById("ssylka");
const kubik = document.getElementById("kubik");
const knopkaPoisk = document.getElementById("knopkaPoisk");
const knopkaSerdce = document.getElementById("knopkaSerdce");
const knopkaKopiya = document.getElementById("knopkaKopiya");
const panel = document.getElementById("panel");
const forma = document.getElementById("forma");
const pole = document.getElementById("pole");
const rezultaty = document.getElementById("rezultaty");
const duaSpisok = document.getElementById("duaSpisok");
const izbrannoeSpisok = document.getElementById("izbrannoeSpisok");
const knopkiYazyka = document.querySelectorAll("[data-yazyk]");
const knopkiVkladok = document.querySelectorAll("[data-vkladka]");
const vkladki = document.querySelectorAll(".vkladka");
const slovaNaStranice = document.querySelectorAll("[data-slovo]");

const klyuch = "";
const adres = "https://api.alquran.cloud/v1/";
const redakcii = "quran-uthmani,ru.kuliev,en.sahih";
const redakciyaPoiska = { ru: "ru.kuliev", en: "en.sahih" };

const spisok = [
  "2:152", "94:5", "94:6", "13:28", "65:3",
  "2:153", "39:53", "3:139", "9:40", "2:186",
  "50:16", "57:4", "20:46", "14:7", "2:216",
  "3:159", "8:46", "29:69", "65:2", "93:3",
  "93:5", "16:128", "40:60", "3:173", "55:13"
];

const dua = [
  { ssylka: "28:24", ru: "Богатство и достаток", en: "Wealth and provision" },
  { ssylka: "20:114", ru: "Знания", en: "Knowledge" },
  { ssylka: "2:250", ru: "Терпение", en: "Patience" },
  { ssylka: "7:23", ru: "Прощение грехов", en: "Forgiveness" },
  { ssylka: "25:74", ru: "Семья и дети", en: "Family and children" },
  { ssylka: "17:24", ru: "Родители", en: "Parents" },
  { ssylka: "20:25", ru: "Облегчение дел", en: "Ease in tasks" },
  { ssylka: "1:6", ru: "Прямой путь", en: "The right path" },
  { ssylka: "2:201", ru: "Благо в обоих мирах", en: "Good in both worlds" },
  { ssylka: "21:83", ru: "Исцеление от беды", en: "Relief from hardship" }
];

const slova = {
  ru: {
    poisk: "Поиск",
    dua: "Дуа",
    izbrannoe: "Избранное",
    iskat: "Найти",
    pole: "Слово, например: милость",
    zhdem: "Ищем...",
    net: "Ничего не найдено",
    pusto: "Пока пусто",
    oshibka: "Не удалось загрузить",
    skopirovano: "Скопировано",
    oshibkaKopii: "Не удалось скопировать",
    koran: "Коран"
  },
  en: {
    poisk: "Search",
    dua: "Duas",
    izbrannoe: "Favorites",
    iskat: "Find",
    pole: "A word, for example: mercy",
    zhdem: "Searching...",
    net: "Nothing found",
    pusto: "Nothing here yet",
    oshibka: "Could not load",
    skopirovano: "Copied",
    oshibkaKopii: "Could not copy",
    koran: "Quran"
  }
};

let yazyk = localStorage.getItem("yazyk") || "ru";
let izbrannoe = JSON.parse(localStorage.getItem("izbrannoe")) || [];

let seychas = {
  ssylka: "2:152",
  arab: "فَاذْكُرُونِي أَذْكُرْكُمْ",
  ru: "Поминайте Меня, и Я буду помнить о вас.",
  en: "So remember Me; I will remember you."
};

function sdelatZapros(put) {
  const nastroyki = {};
  if (klyuch !== "") {
    nastroyki.headers = { Authorization: "Bearer " + klyuch };
  }
  return fetch(adres + put, nastroyki);
}

async function poluchitAyat(nomer) {
  const otvet = await sdelatZapros("ayah/" + nomer + "/editions/" + redakcii);
  const dannye = await otvet.json();

  return {
    ssylka: nomer,
    arab: dannye.data[0].text,
    ru: dannye.data[1].text,
    en: dannye.data[2].text
  };
}

function sluchayniyNomer() {
  const index = Math.floor(Math.random() * spisok.length);
  return spisok[index];
}

function ayatVIzbrannom(nomer) {
  return izbrannoe.some(function (ayat) {
    return ayat.ssylka === nomer;
  });
}

function sozdatStroku(nomer, slovo, nazhatie) {
  const stroka = document.createElement("li");
  const knopka = document.createElement("button");
  const metka = document.createElement("span");

  let korotko = slovo;
  if (slovo.length > 90) {
    korotko = slovo.slice(0, 90) + "…";
  }

  metka.textContent = nomer;
  knopka.className = "element";
  knopka.append(metka, korotko);
  knopka.addEventListener("click", nazhatie);
  stroka.append(knopka);

  return stroka;
}

function pokazatSpisok(ul, stroki, pustoeSlovo) {
  ul.replaceChildren();

  if (stroki.length === 0) {
    const stroka = document.createElement("li");
    stroka.className = "soobshenie";
    stroka.textContent = pustoeSlovo;
    ul.append(stroka);
    return;
  }

  for (const stroka of stroki) {
    ul.append(stroka);
  }
}

function narisovatDua() {
  const stroki = [];

  for (const odno of dua) {
    stroki.push(sozdatStroku(odno.ssylka, odno[yazyk], function () {
      zagruzit(odno.ssylka);
    }));
  }

  pokazatSpisok(duaSpisok, stroki, "");
}

function narisovatIzbrannoe() {
  const stroki = [];

  for (const ayat of izbrannoe) {
    const stroka = sozdatStroku(ayat.ssylka, ayat[yazyk], function () {
      pokazat(ayat);
      panel.hidden = true;
    });

    const udalit = document.createElement("button");
    udalit.className = "udalit";
    udalit.textContent = "×";
    udalit.addEventListener("click", function () {
      udalitIzIzbrannogo(ayat.ssylka);
    });

    stroka.append(udalit);
    stroki.push(stroka);
  }

  pokazatSpisok(izbrannoeSpisok, stroki, slova[yazyk].pusto);
}

function obnovit() {
  const perevod = seychas[yazyk];

  tekst.textContent = "«" + perevod + "»";
  tekst.classList.toggle("dlinniy", perevod.length > 200);
  arab.textContent = seychas.arab;
  ssylka.textContent = seychas.ssylka;
  knopkaSerdce.classList.toggle("aktivno", ayatVIzbrannom(seychas.ssylka));

  narisovatDua();
  narisovatIzbrannoe();
}

function pokazat(ayat) {
  seychas = ayat;
  obnovit();
}

async function zagruzit(nomer) {
  try {
    const ayat = await poluchitAyat(nomer);
    pokazat(ayat);
    panel.hidden = true;
  } catch (oshibka) {
    tekst.textContent = slova[yazyk].oshibka;
  }
}

async function novayaTsitata() {
  kubik.disabled = true;
  await zagruzit(sluchayniyNomer());
  kubik.disabled = false;
}

async function iskat(slovo) {
  pokazatSpisok(rezultaty, [], slova[yazyk].zhdem);

  try {
    const put = "search/" + encodeURIComponent(slovo) + "/all/" + redakciyaPoiska[yazyk];
    const otvet = await sdelatZapros(put);
    const dannye = await otvet.json();

    if (!otvet.ok || !dannye.data.matches) {
      pokazatSpisok(rezultaty, [], slova[yazyk].net);
      return;
    }

    const stroki = [];
    const naydeno = dannye.data.matches.slice(0, 20);

    for (const odno of naydeno) {
      const nomer = odno.surah.number + ":" + odno.numberInSurah;
      stroki.push(sozdatStroku(nomer, odno.text, function () {
        zagruzit(nomer);
      }));
    }

    pokazatSpisok(rezultaty, stroki, slova[yazyk].net);
  } catch (oshibka) {
    pokazatSpisok(rezultaty, [], slova[yazyk].oshibka);
  }
}

function sohranitIzbrannoe() {
  localStorage.setItem("izbrannoe", JSON.stringify(izbrannoe));
  obnovit();
}

function pereklyuchitIzbrannoe() {
  if (ayatVIzbrannom(seychas.ssylka)) {
    udalitIzIzbrannogo(seychas.ssylka);
  } else {
    izbrannoe.push(seychas);
    sohranitIzbrannoe();
  }
}

function udalitIzIzbrannogo(nomer) {
  izbrannoe = izbrannoe.filter(function (ayat) {
    return ayat.ssylka !== nomer;
  });
  sohranitIzbrannoe();
}

async function kopirovat() {
  const gotovyyTekst = seychas.arab + "\n" + seychas[yazyk] + "\n— " + slova[yazyk].koran + " " + seychas.ssylka;
  let soobshenie = slova[yazyk].skopirovano;

  try {
    await navigator.clipboard.writeText(gotovyyTekst);
  } catch (oshibka) {
    soobshenie = slova[yazyk].oshibkaKopii;
  }

  ssylka.textContent = soobshenie;
  setTimeout(function () {
    ssylka.textContent = seychas.ssylka;
  }, 1500);
}

function pokazatVkladku(imya) {
  for (const knopka of knopkiVkladok) {
    knopka.classList.toggle("aktivno", knopka.dataset.vkladka === imya);
  }

  for (const vkladka of vkladki) {
    vkladka.hidden = vkladka.id !== imya;
  }
}

function ustanovitYazyk(novyy) {
  yazyk = novyy;
  localStorage.setItem("yazyk", yazyk);
  document.documentElement.lang = yazyk;

  for (const knopka of knopkiYazyka) {
    knopka.classList.toggle("aktivno", knopka.dataset.yazyk === yazyk);
  }

  for (const element of slovaNaStranice) {
    element.textContent = slova[yazyk][element.dataset.slovo];
  }

  pole.placeholder = slova[yazyk].pole;
  rezultaty.replaceChildren();
  obnovit();
}

kubik.addEventListener("click", novayaTsitata);
knopkaSerdce.addEventListener("click", pereklyuchitIzbrannoe);
knopkaKopiya.addEventListener("click", kopirovat);

knopkaPoisk.addEventListener("click", function () {
  panel.hidden = !panel.hidden;
  if (!panel.hidden) {
    pokazatVkladku("vPoisk");
  }
});

forma.addEventListener("submit", function (sobytie) {
  sobytie.preventDefault();
  const slovo = pole.value.trim();
  if (slovo !== "") {
    iskat(slovo);
  }
});

for (const knopka of knopkiYazyka) {
  knopka.addEventListener("click", function () {
    ustanovitYazyk(knopka.dataset.yazyk);
  });
}

for (const knopka of knopkiVkladok) {
  knopka.addEventListener("click", function () {
    pokazatVkladku(knopka.dataset.vkladka);
  });
}

pokazatVkladku("vPoisk");
ustanovitYazyk(yazyk);
