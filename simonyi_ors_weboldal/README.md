# ORS Digital – weboldal és mintaprojektek

Simonyi Örs (ORS Digital) üzleti oldala és portfóliója. Az oldal statikus HTML, CSS és JavaScript, a háttérben Vercel Functions kezeli az űrlapokat és az időpontfoglalást.

## Mappák

| Mappa | Tartalom |
|---|---|
| [`public/`](public/) | A nyilvánosan kiszolgált oldal (főoldal, szolgáltatások, GYIK, kapcsolat stb.) |
| [`public/projects/`](public/projects/) | A mintaprojektek, projektenként egy mappa (lásd lent) |
| [`api/`](api/) | Vercel Functions: űrlapok és foglalás, szabad időpontok, admin belépés |
| [`lib/`](lib/) | Közös szerveroldali kód |
| [`test/`](test/) | Automata tesztek (`npm test`) |
| [`legacy-php/`](legacy-php/) | A korábbi PHP háttér, csak referenciaként |

Üzemeltetési leírás és a szükséges környezeti változók: [`README_VERCEL.md`](README_VERCEL.md).

## Mintaprojektek

Ezek **saját koncepcióprojektek, nem valódi ügyfélmunkák**. A cégek, a vélemények és a számok kitaláltak, a weboldalak a technikai tudásomat és a megközelítésemet mutatják be.

| Projekt | Téma | Mappa |
|---|---|---|
| **PolarKlíma** | Klímaszerelő vállalkozás, Pest megye | [`public/projects/polar-klima/`](public/projects/polar-klima/) |
| **ThermoFlow** | Épületgépészeti vállalkozás, Szeged | [`public/projects/thermoflow/`](public/projects/thermoflow/) |
| **SimMosó** | Autómosó időpontfoglalással | [`public/projects/simmoso/`](public/projects/simmoso/) |
| **Pillér Építő** | Építőipari vállalkozás költségbecslővel | [`public/projects/epitoipar/`](public/projects/epitoipar/) |

## Futtatás helyben

```bash
npm install
npm test
```

A statikus oldalt a `public/` mappából bármilyen egyszerű fájlszerverrel meg lehet nyitni, a Vercel Functions a `vercel dev` paranccsal próbálható ki.
