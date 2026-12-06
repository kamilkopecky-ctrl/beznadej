# BEZNADĚJ: Konec a začátek – nová verze

Hra i editor jsou čisté **HTML + JavaScript**. Nic se neinstaluje a nic se nekompiluje.

## Spuštění

| Co | Jak |
|---|---|
| **Hra** | Otevři `index.html` v Chrome (stačí dvojklik). |
| **Editor** | Otevři `editor.html` v **Chrome nebo Edge** (ukládání do složky jinde nefunguje). |

### Ukládání v editoru
1. Poprvé klikni na **💾 Uložit** (nebo **Ctrl+S**). Chrome se zeptá na složku: vyber `B:\Projekty\Beznadej\new`.
2. Povol úpravy. Od té doby **Ctrl+S** ukládá rovnou do `data/game.js`.
3. Každé uložení nejdřív zazálohuje předchozí verzi do `data/zalohy/` (drží se posledních 40).
4. Neuložené změny se průběžně drží v prohlížeči. Když editor zavřeš bez uložení, příště nabídne jejich obnovení.

Tlačítka **▶ Hrát** a **▶ Vyzkoušet místnost** spustí hru i s neuloženými změnami.

## Struktura

```
new/
├─ index.html          hra
├─ editor.html         editor
├─ data/game.js        VŠECHNA data hry (místnosti, předměty, deník, Erebus) – zapisuje editor
├─ data/assets.js      seznam obrázků a zvuků (editor ho obnovuje sám)
├─ assets/images, sounds, music, voices
├─ css/shared.css      styly společné pro hru i editor (scéna, deník, terminál)
├─ js/common.js        pozicování, podmínky, vykreslení deníku (sdílené)
├─ js/effects.js       celoobrazovkové efekty (spad, déšť, mlha, jiskry…)
├─ js/engine.js        herní engine
├─ js/editor*.js       editor
└─ api/erebus.php      serverová část chatu s AI (jen na webu)
```

## Jak se pozicují objekty
Všechny scény mají **1456 × 816 px**. Objekt má `x`, `y` (levý horní roh) a šířku `w`, volitelně výšku `h`.
Všechno je **v pixelech originálního obrázku**. Hra i editor to převádějí na procenta:

```
left = x / 1456 · 100 %     top = y / 816 · 100 %     width = w / 1456 · 100 %
```

Objekt proto sedí na stejném místě na každé obrazovce a v editoru vypadá stejně jako ve hře.
(Stará verze to dělala přes `margin-left` a přepočet v JS při každé změně místnosti. Výsledek je stejný, jen to bylo křehké.)

Velikost písma v textových panelech, terminálu a deníku je v jednotkách `cqw`, takže se zvětšuje spolu se scénou.

**Tip:** tlačítko „⊡ původní velikost“ nastaví šířku podle souboru. Obrázky předmětů kreslené pro scénu 1456 px pak sedí 1:1.

## Logika hry (akce a podmínky)
V editoru se vše skládá z výběrových polí. Pro orientaci, co data umí:

- **Pravidlo / varianta**: *kde* (místnost) + *podmínky* + *akce*. Použije se **první** platná varianta.
  Používá se u předmětů (použití), kliknutí na objekt, najetí myší, vstupu do místnosti a spouštěčů v chatu.
- **Podmínky**: navštívil / nenavštívil místnost, má / nemá předmět, někdy našel předmět, příznak zapnutý / vypnutý, „aspoň jedna z“.
- **Akce**: zpráva, zvuk, hudba, dát / odebrat předmět, příznak, zobrazit / skrýt východ, zobrazit / skrýt objekt,
  změnit obrázek místnosti / objektu, popis, popisek, text panelu, zvuk při najetí, animovaný posun objektu,
  krátký efekt (GIF), počasí, záblesk, přechod do místnosti, smrt, restart, konec příběhu a **🧩 hádanka**.

### Hádanka – spojit dráty
Akce „🧩 Hádanka – spojit dráty“ otevře minihru: vlevo konce kabelů, vpravo zdířky se značkami v náhodném pořadí.
Hráč táhne (nebo klikne kabel a pak zdířku) – špatné spojení zajiskří, správné zůstane. Nastavuje se:
- **Zadání / nápověda** – text na „štítku“ (např. legenda barev; část může být rozmazaná `<span class="smudge">`),
- **Dráty** – `barva:značka` oddělené čárkou, např. `červená:⚡, modrá:⇄, žlutá:⏚` (barvy: červená, modrá, žlutá, zelená, bílá, oranžová, fialová, černá, hnědá, šedá, růžová),
- **Co se stane po vyřešení** – vnořený seznam akcí (zpráva, příznaky, animace…). Hádanku jde zavřít a zkusit později.
Použito u robota Alfa (#48): autobaterie ho oživí → kapitánská čepice z letadla ho přesvědčí, že jsi velitel →
zapojit kabely paměťového jádra → robot přehraje vzkaz Dr. Zvědavé a jde s tebou (v útoku kudlanky #66 se pak může obětovat).

Stav hry (inventář, navštívená místa, příznaky, změny místností) se ukládá do prohlížeče automaticky, do **dvou slotů**:
- **poslední pozice** – po každém kroku (smrt se neukládá, takže je to stav těsně před ní),
- **pozice před 5 minutami** herního času (z průběžných snímků každou minutu).

Po smrti hra nabídne „↺ Zkusit to znovu“ a „⏪ Vrátit se o kus zpět“, v menu jsou obě pozice taky. Nová hra / „Tak zase od začátku“ obě smaže.

### God mód (pro testování)
Ve hře napiš **g o d** (zapne/vypne, platí do zavření karty, vlevo dole svítí ⚡ GOD):
- **P** – všechny předměty do inventáře,
- **l e v** – okno se všemi místnostmi (náhledy, hledání podle čísla/názvu, Enter = první výsledek) pro okamžitý skok.

## Pohyb příšer
U obrázku v editoru → „Chování“ jdou zapnout (a kombinovat) pohyby: **Dýchání**, **Škubání**, **Houpání** (visí ze stropu),
**Plazení**, **Cupitání** (rychlé přeběhy), **Let** (vznáší se + bzučí), **Pulzování** (larvy) a **Výpad** (vymrští se při najetí myší).
Každý objekt má náhodnou fázi, takže se dvě stejné příšery nehýbou naráz. Při „omezit pohyb“ v systému se pohyb vypne.

Karta **🐜 Pohyblivá hlava**: zadáš střed a velikost hlavy (v % obrázku) a hlava se pak pomalu natáčí ze strany na stranu
(kopie obrázku s měkkou maskou, otáčí se kolem krku). Nejlépe funguje u tvorů z pohledu zepředu (kudlanka) nebo z boku.
Kdyby bylo potřeba víc (mávání křídly, klepeta), stačí nechat vygenerovat danou část zvlášť jako samostatný PNG
a vložit ji jako další obrázek s vlastním pohybem.

Volba **Stín na zemi** (u obrázku v editoru → „Chování“) dá pod příšeru měkký stín, takže nevypadá nalepená na scénu.

**Nápisy na zdech:** přidej objekt typu Text a v „Styl nápisu“ vyber sprej (rudý, bílý, žlutý, zelený, černý) nebo křídu. Velikost písma se řídí šířkou objektu, doladit ji jde polem „Velikost písma (×)“, náklon polem „Otočení“, sytost „Průhledností“. Zalomení řádku je `<br>`. Font Rubik Wet Paint se načítá z Google Fonts. Ve městě jsou nápisy už přímo v pozadích (banka, knihovna, zastávka, nemocnice, ulička) – na nich je jen neviditelná klikací plocha s hláškou.

**Pohyblivé díly:** u obrázku tvora (karta „🦋 Pohyblivé díly“) přidáš vrstvu – křídla, hlavu nebo nohu – se stejným plátnem jako tělo. Díl se hýbe kolem „kloubu“ (bod v % obrázku): mávání, mávání do stran (křídla zepředu), kývání, kopnutí, kmitání, houpání (visící nohy za letu) nebo cvakání kusadly (levé + pravé cvakají spolu). Tělo musí být bez toho dílu (dokreslené místo pod ním). Zaškrtnutím „díl je ZA tělem“ se díl vykreslí pod tělo (křídla můry). Takhle animovaná je vosa (33 – křídla i 5 nohou), kudlanka (65), kobylka (42) a můra (30).

**Nepřítel:** přepínač „Nepřítel“ (třída `enemy`) – přes tvora stoupají rudé jiskry, aby si ho hráč všiml.

**Svítící oči** (karta „👁️ Svítící oči“): barevné body se září, hodí se pro černobílé příšery. Občas mrknou.

**Kapky** (karta „💧 Kapky“): místa v % obrázku, odkud kape sliz (nebo krev – barva jde změnit). Můra v místnosti 30.

**Fáze** (karta „🎞️ Fáze“): další snímky k hlavnímu obrázku (tlama zavřená → pootevřená → otevřená, hlava dole → výš → nejvýš). Hra je občas přehraje tam a zpátky. Snímky musí mít stejné plátno a tvora na stejném místě. Bestie v místnostech 40 a 47.

**Stín na zemi:** přepínač „Stín na zemi“ (třída `ground`) – tmavá elipsa pod nohama.

Akce **🫨 Škubnutí / výpad objektu**: příšera se jednou vymrští a vrátí zpět (např. po kliknutí cvakne klepety).
Dává se do pravidla „Po kliknutí“ spolu se zvukem a zprávou – viz obrněný brouk v místnosti 54.

## Předměty k sebrání
Předměty, které jde sebrat, jemně pulzují září a probleskují u nich hvězdičky. Vypíná se v editoru → Nastavení.

## Deník
Stránky se píší v editoru (záložka 📖 Deník), přímo do náhledu knihy nebo do polí pod ní.
Každá stránka i každý odstavec může mít podmínku, například „hráč navštívil místnost #43“. Ve hře se pak objeví
upozornění „📖 Nový zápis v deníku“ a ikona deníku pulzuje.

## Efekty
U místnosti v části „Počasí a efekty“: ☢️ spad, ❄️ sníh, ⚫ popel, 🌧️ déšť, 🧪 kyselý déšť, ⛈️ bouřka,
🔴 rudý popel (na červené scény), 🔥 jiskry, 🌪️ písečná bouře, ✨ poletující prach (interiéry, nejhustší u země), 🌫️ mlha, 📺 porucha obrazu, ⚡ elektrické výboje, 💧 kapky ze stropu (kapka naroste, spadne a rozstříkne se o zem), 💡 poblikávající světla (zablikání, kolísání napětí, krátké výpadky; při „omezit pohyb“ v systému jen jemně), 🦗 roj sarančat (vlnící se mračno hmyzu na obloze, prolétá scénou a zase se vrací – síla = hustota roje). Efekty jde kombinovat a měnit akcí „Změnit počasí“.

V úvodním menu vylétají ze spodní části obrazovky **jiskřičky** jako ve staré verzi (`js/sparks.js`). Po spuštění hry zmizí.
Vypínají se v editoru → Nastavení → „Jiskřičky v úvodu“.

## Hlas – předčítání popisů (ElevenLabs)
Ve hře je u popisu místnosti tlačítko 🔊 (nebo klávesa **V**). Přehraje nahrávku z `assets/voices/`, hudba se mezitím ztiší.

V editoru:
- **Nastavení → Hlas**: klíč, výběr hlasu (přednastaven český hlas *Jan*), model (výchozí **Eleven v4**; nahrávky jiným modelem editor označí k přegenerování), stabilita, styl, rychlost, zkouška hlasu
  a tlačítko **Vygenerovat všechny chybějící** (ukáže, kolik znaků kreditu to spotřebuje).
- **Místnost → Hlas** (pod popisem): stav nahrávky (✓ namluveno / ⚠ text se změnil / bez hlasu) a tlačítka
  Vygenerovat / Přegenerovat / Přehrát. Namluvit jde i popisy, které se mění akcí „Změnit popis místnosti“.
- Editor pozná změněný text sám: u nahrávky si pamatuje otisk textu. Ve hře se stará nahrávka k novému textu nepřehraje.

**API klíč:** editor ho bere ze souboru `eleven_new.key` ve složce `new/`, případně z pole v Nastavení (pak zůstane jen v prohlížeči).
Do `data/game.js` se nikdy neukládá a hra ho nepotřebuje.
⚠️ **`eleven_new.key` nenahrávej na web.** `new/.htaccess` ho sice blokuje, ale bezpečnější je ho na server vůbec nedávat.

## Erebus (chat s AI)
Terminál je objekt typu **Terminál AI** (místnost #99). Persona, úvodní text, offline odpovědi a spouštěče se upravují v editoru.

- **Z disku** (bez serveru) Erebus odpovídá offline hláškami podle klíčových slov.
- **Na webu** posílá dotazy na `api/erebus.php`. Ten si personu načte z `data/game.js` (z prohlížeče se neposílá)
  a přidá stav hry (kde hráč byl, co nese).

Zprovoznění na serveru s PHP:
1. Zkopíruj `api/config.example.php` jako `api/config.php` a vlož **nový** API klíč.
2. `config.php` nikdy nedávej do veřejného repozitáře. `api/.htaccess` k němu blokuje přímý přístup.
3. V `config.php` je limit dotazů na návštěvníka a volitelný log.

⚠️ Stará verze (`old/erebus.php`, `old/chat.php`, `old/gpt_help.php`) měla API klíče přímo v kódu. Pokud byly
na webu, klíče na platform.openai.com zruš a vytvoř nové.

## Počítadlo návštěv
Na webu s PHP se vlevo dole u „O HŘE“ ukazuje počet návštěv. Každá návštěva (relace prohlížeče) se započítá jednou,
testování z editoru se nepočítá. Hodnota je v `api/counter.txt` (navazuje na staré číslo 1682).
Soubor musí být zapisovatelný pro PHP. Vypnout nebo přesměrovat jde v editoru → Nastavení.

## Buy Me a Coffee
Tlačítko podpory (účet `kopeckyk`) je vpravo dole ve hře. Účet a text se mění v editoru → Nastavení,
prázdné ID ho vypne. Při testování z editoru se nezobrazuje.

## Nasazení na web
Nahraj obsah složky `new/` **bez `eleven_new.key`** a bez `data/zalohy/`. Hra běží na jakémkoli hostingu. PHP je potřeba jen pro Ereba
a počítadlo návštěv.
**Pozor při aktualizaci:** `api/counter.txt` na serveru nepřepisuj, jinak se počítadlo vrátí na starou hodnotu.

## Konce příběhu
V Nastavení editoru je karta „🏁 Konce příběhu“ (název, druh dobrý/zvrat/špatný, text, obrázek, hudba). Konec spustí akce „🏁 Konec příběhu“ u cesty, objektu nebo předmětu. Hra si nalezené konce pamatuje (`beznadej.endings.v1` v prohlížeči, přežije i novou hru) a ukazuje je v menu jako „NALEZENÉ KONCE x / y“. Na závěrečné obrazovce může hráč pokračovat těsně před koncem a hledat další.

Aktuální konce: 🌅 Feromon, 🌅 Nový začátek, 🔁 Smyčka, 💀 Matka.

Každý konec může mít **doslov** – odstavce, které se přidají jen když platí podmínka (např. robot Alfa přežil / obětoval se,
hráč zjistil svou identitu). Edituje se v kartě konce → „Doslov podle toho, co hráč zažil“.

**Útok po kliknutí** (karta „⚔️ Útok po kliknutí“): tvor po kliknutí zaútočí přes celou obrazovku – *skok se slizem* (žabí bažiňák), *výpad, který mine* (brouk, vosa, můra), *přiběhnutí a odehnání rukama* (mravenci, stonožky) nebo *hod blátem* (bažiňáci). Lze nastavit zvuk útoku, namluvenou hlášku na konci (hlas_uff, hlas_potvora, hlas_ksa) a barvu skvrn. Hlášky z „Po kliknutí“ se ukážou až po útoku.

**Uložení pozice:** v menu je „Uložit pozici“ a „Načíst uloženou pozici“ – ruční slot vedle automatického ukládání; nová hra ho nemaže.

**Hvězdičky u aktivních míst:** kolem všeho, s čím se dá něco udělat (aktivní plochy, dveře, páky, terminály, objekty s akcí „Po kliknutí“), blikají třpytivé hvězdičky – stejně jako u věcí k sebrání, jen méně a pomaleji. Nepřátelé je nemají (mají rudé jiskry). Hráč je může vypnout v menu („Hvězdičky u aktivních míst“).
