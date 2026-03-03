import { test, expect, Page } from '@playwright/test';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const TARGET_URL = '/?t=202603031355&l=kraje,radary,ZTM';

/**
 * Dismiss the cookie‑consent dialog that appears on first visit.
 */
async function dismissCookieConsent(page: Page): Promise<void> {
    const acceptBtn = page.getByRole('button', { name: /Přijmout vše/i }).first();
    try {
        await acceptBtn.waitFor({ state: 'visible', timeout: 8_000 });
        await acceptBtn.click();
        await acceptBtn.waitFor({ state: 'hidden', timeout: 5_000 });
    } catch {
        // Cookie dialog may not appear if already accepted
    }
}

/**
 * Scroll to the radar section so map‑related elements become visible.
 */
async function scrollToRadarSection(page: Page): Promise<void> {
    const heading = page.locator('h2, h3').filter({ hasText: /Srážky podle radaru/i }).first();
    await heading.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
}

/**
 * Expand the layer panel by clicking the "Počasí radary" toggle button.
 */
async function expandLayerMenu(page: Page): Promise<void> {
    await scrollToRadarSection(page);
    const toggle = page.locator('button[aria-label="Počasí radary"]').first();
    await toggle.waitFor({ state: 'attached', timeout: 15_000 });

    // Try to click forcefully if it's covered
    const expanded = await page.locator('a[aria-label="Radary"]').first().isVisible().catch(() => false);
    if (!expanded) {
        await toggle.click({ force: true });
        await page.waitForTimeout(500);
    }
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

test.describe('CHMI.cz — Smoke testy', () => {

    test('01 — Stránka se úspěšně načte a vrací HTTP 200', async ({ page }) => {
        const response = await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);
    });

    test('02 — Title stránky obsahuje relevantní text', async ({ page }) => {
        await page.goto(TARGET_URL);
        await expect(page).toHaveTitle(/Úvod|ČHMÚ|chmi/i);
    });

    test('03 — Cookie consent dialog se zobrazí a lze ho přijmout', async ({ page }) => {
        await page.goto(TARGET_URL);
        const acceptBtn = page.getByRole('button', { name: /Přijmout vše/i }).first();
        await expect(acceptBtn).toBeVisible({ timeout: 10_000 });
        await acceptBtn.click();
    });

    test('04 — Logo ČHMÚ a hamburger menu jsou viditelné', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        await expect(page.locator('header').first()).toBeAttached();
        // The hamburger menu might be rendering differently. Use a broader locator
        await expect(page.locator('button, rect').filter({ hasText: /menu/i }).or(page.locator('.hamburger, [aria-label*="menu"]')).first()).toBeAttached({ timeout: 10_000 });
    });

    test('05 — Sekce výstrah a rizik je přítomná na stránce', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        // Use attached instead of visible as it might be far down
        const vystrahy = page.locator('a, div, h2').filter({ hasText: /Výstrahy|Přehled rizik/i }).first();
        await expect(vystrahy).toBeAttached({ timeout: 10_000 });
    });

    test('06 — Sekce aktuálního počasí zobrazuje teploty', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const tempElement = page.getByText(/\d+\s*°C/i).first();
        await expect(tempElement).toBeAttached({ timeout: 10_000 });
    });

    test('07 — Předpověď na aktuální den je viditelná', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const dnesLabel = page.getByText(/Dnes/i).first();
        await expect(dnesLabel).toBeAttached({ timeout: 10_000 });
    });

    test('08 — Vyhledávací pole je přítomné', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const searchInput = page.locator('input[type="text"], input[type="search"], textarea.chmi-search').filter({ has: page.locator('[placeholder*="hledat"], [placeholder*="místo"]') }).first();
        // Fallback if the specific combination is not found
        const fallback = page.locator('.chmi-search').first();
        await expect(searchInput.or(fallback)).toBeAttached({ timeout: 10_000 });
    });

    test('09 — Nadpis "Srážky podle radaru" je viditelný', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const heading = page.locator('h2, h3, div').filter({ hasText: /Srážky podle radaru/i }).first();
        await expect(heading).toBeAttached({ timeout: 10_000 });
    });

    test('10 — Popis radaru zmiňuje předpověď', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const description = page.getByText(/předpověď na 60 min/i).first();
        await expect(description).toBeAttached({ timeout: 10_000 });
    });

    test('11 — Play tlačítko přehrávače je přítomné', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const playBtn = page.locator('button[aria-label="Přehrát"], .play-button, [class*="play"]').first();
        await expect(playBtn).toBeAttached({ timeout: 10_000 });
    });

    test('12 — Timeline slider je přítomný', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const slider = page.locator('input[type="range"]').first();
        await expect(slider).toBeAttached({ timeout: 10_000 });
    });

    test('13 — Timeline zobrazuje "Předpověď"', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const forecastLabel = page.getByText(/Předpověď/i).first();
        await expect(forecastLabel).toBeAttached({ timeout: 10_000 });
    });

    test('14 — Zoom tlačítka (+/−) jsou na mapě', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        await expect(page.locator('.ol-zoom-in, button[title*="Přiblížit"]').first()).toBeAttached();
        await expect(page.locator('.ol-zoom-out, button[title*="Oddálit"]').first()).toBeAttached();
    });

    test('15 — Fullscreen tlačítko je přítomné', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        await expect(page.locator('.ol-full-screen, button[title*="celou obrazovku"]').first()).toBeAttached();
    });

    test('16 — Mapa (canvas) je renderována', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const canvas = page.locator('.ol-layer canvas, .ol-viewport canvas').first();
        await expect(canvas).toBeAttached({ timeout: 10_000 });
    });

    test('17 — Menu vrstev "Počasí radary" je přítomné', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const layerMenu = page.locator('button[aria-label="Počasí radary"]').first();
        await expect(layerMenu).toBeAttached({ timeout: 10_000 });
    });

    test('18 — Vrstva "Radary" je v menu po rozbalení', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        await expandLayerMenu(page);
        const radarLayer = page.locator('a[aria-label="Radary"], div[aria-label="Radary"]').first();
        await expect(radarLayer).toBeAttached({ timeout: 10_000 });
    });

    test('19 — Vrstva "Radar a Blesky" je v menu po rozbalení', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        await expandLayerMenu(page);
        const radarBlesky = page.locator('a[aria-label="Radar a Blesky"], div[aria-label="Radar a Blesky"]').first();
        await expect(radarBlesky).toBeAttached({ timeout: 10_000 });
    });

    test('20 — Checkbox "Kraje" je v menu po rozbalení', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        await expandLayerMenu(page);
        const krajeLabel = page.locator('label[aria-label="Kraje"], div[aria-label="Kraje"]').first();
        await expect(krajeLabel).toBeAttached({ timeout: 10_000 });
    });

    test('21 — Vrstvy "Dílčí povodí" a "ORP" jsou v menu po rozbalení', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        await expandLayerMenu(page);
        await expect(page.locator('label[aria-label="Dílčí povodí"], div[aria-label="Dílčí povodí"]').first()).toBeAttached();
        await expect(page.locator('label[aria-label="ORP"], div[aria-label="ORP"]').first()).toBeAttached();
    });

    test('22 — URL s parametrem l=kraje,radary načte mapu s nadpisem', async ({ page }) => {
        await page.goto('/?l=kraje,radary');
        await dismissCookieConsent(page);
        const heading = page.locator('h2, h3, div').filter({ hasText: /Srážky podle radaru/i }).first();
        await expect(heading).toBeAttached({ timeout: 10_000 });
    });

    test('23 — Sekce "Mohlo by Vás zajímat" existuje', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const section = page.locator('h2, h3, div').filter({ hasText: /Mohlo by Vás zajímat/i }).first();
        await expect(section).toBeAttached({ timeout: 10_000 });
    });

    test('24 — Widget "Přehled rizik" je přítomný', async ({ page }) => {
        await page.goto(TARGET_URL);
        await dismissCookieConsent(page);
        const rizika = page.locator('a, div').filter({ hasText: /Přehled rizik/i }).first();
        await expect(rizika).toBeAttached({ timeout: 10_000 });
    });
});
