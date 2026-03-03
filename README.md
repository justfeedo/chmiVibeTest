# CHMI.cz Smoke Testy (Playwright)

Tento projekt obsahuje sadu automatizovaných E2E u2u smoke testů v **Playwrightu** pro stránku Českého hydrometeorologického ústavu (CHMI). Zahrnuje přes 20 testovacích scénářů ověřujících zdraví klíčových vizuálních a funkčních komponent, se zvláštním důrazem na renderování radarových dat OpenLayers a vrstev.

---

## 🚀 Rychlý start

### 1. Prerekvizity
- **Node.js** (verze 18 a novější)
- Správce balíčků **npm**

### 2. Instalace
Nejprve naklonujte projekt a nainstalujte potřebné npm závislosti včetně prohlížečů, které Playwright vyžaduje:

```bash
# Instalace potřebných balíčků
npm install

# (Při prvním spuštění) Instalace Chromium prohlížeče
npx playwright install chromium
```

---

## 🏃 Jak spustit testy

V projektu (v lokálním souboru `package.json`) jsou připravené aliasy (skripty) pro běžné úkony:

### Bezhlavý mód (nejběžnější)
Tento příkaz spustí testy na pozadí a do terminálu vypíše přehledný list s progresem:
```bash
npm run test
```
*Tento příkaz za oponou spouští: `npx playwright test`*

### Vizuální spuštění (Headed)
Pokud chcete vidět, nakolik reálně robot kliká v prohlížeči a co se na stránce děje, spusťte:
```bash
npm run test:headed
```

### Zobrazení HTML Test Reportu
Po doběhnutí testů se automaticky sestaví přehledný report díky knihovně `monocart-reporter`. Pro jeho interaktivní prohlížení zadejte:
```bash
npm run test:report
```

---

## 🛠 Spouštění konkrétních testů (Debugging)

Playwright umožňuje velkou flexibilitu, pokud Vám některý test spadne a vyžaduje údržbu:

#### Spuštění podle názvu (Grep)
Můžete omezit běh na testy, které v názvu obsahují určitý text:
```bash
npx playwright test -g "Cookie consent"
```

#### Debug a Inspektor
Playwright má perfektní grafický UI inspektor, který provádí test krok za krokem a umožňuje snímat nové lokátory kódových elementů:
```bash
npm run test:debug
```

#### Testování konkrétního souboru
```bash
npx playwright test tests/chmi-smoke.spec.ts
```

---

## 📁 Struktura projektu

- `tests/chmi-smoke.spec.ts` – Zde leží logika samotných 24 testovacích případů. Vše v jediném prehledném souboru.
- `playwright.config.ts` – Globální konfigurace (např. automatické retry, screenshoty u padajících testů, timeouty snížené na 10 sekund a nastavení `monocart-reporter`).
- `test-results/` – Adresář generovaný automaticky po každém běhu, do kterého se nahrávají trace soubory a buildí komplexní krásný *Monocart* report v indexním `report.html`.

## 📌 Co projekt testuje?
1. Odolnost proti modalu / **Cookie consentu** (odkliknutí "Přijmout vše" a zajištění stabilní stránky k další práci).
2. Přítomnost a existenci hlavní hlavičky a navigačního hamburger menu.
3. Přehled aktuálního počasí ("Dnes", zbrazení validních °C atd.).
4. Searchbar formulář s validními placeholdry.
5. Všechny nástroje nad renderovaným OpenLayers canvasem (tlačítka fullscreen, +/- zoom, legenda).
6. Slider a Play/Pause tlačítko timeline v historii a sekci "Předpověď".
7. Rozpad menu mapy "Počasí radary" a zobrazení validních Checkboxů a Labelů ("Radary, Kraje, ORP, Dílčí povodí").
8. URL Parametry a jejich vliv na renderování.
"# chmiVibeTest" 
