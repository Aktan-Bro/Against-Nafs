const tekst = document.getElementById("tekst");
const arab = document.getElementById("arab");
const kubik = document.getElementById("kubik");

const klyuch = "";
const adres = "https://api.alquran.cloud/v1/ayah/";
const redakcii = "/editions/quran-uthmani,ru.kuliev";

const spisok = [
  "2:152", "94:5", "94:6", "13:28", "65:3",
  "2:153", "39:53", "3:139", "9:40", "2:186",
  "50:16", "57:4", "20:46", "14:7", "2:216",
  "3:159", "8:46", "29:69", "65:2", "93:3",
  "93:5", "16:128", "40:60", "3:173", "55:13"
];

function sdelatZapros(nomer) {
  const nastroyki = {};
  if (klyuch !== "") {
    nastroyki.headers = { Authorization: "Bearer " + klyuch };
  }
  return fetch(adres + nomer + redakcii, nastroyki);
}

function sluchayniyNomer() {
  const index = Math.floor(Math.random() * spisok.length);
  return spisok[index];
}

async function novayaTsitata() {
  kubik.disabled = true;

  try {
    const otvet = await sdelatZapros(sluchayniyNomer());
    const dannye = await otvet.json();

    arab.textContent = dannye.data[0].text;
    tekst.textContent = "«" + dannye.data[1].text + "»";
  } catch (oshibka) {
    tekst.textContent = "Не удалось загрузить цитату";
  }

  kubik.disabled = false;
}

kubik.addEventListener("click", novayaTsitata);