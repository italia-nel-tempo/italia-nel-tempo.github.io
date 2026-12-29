# Attribuzioni

Una voce per ogni fonte dei dati e per ogni elemento di terzi copiato nella pagina, con la licenza e il testo di attribuzione che la fonte chiede. I testi chiesti in inglese sono riportati così come la fonte li scrive. Indirizzi, numero di file e date di scarico di ogni fonte stanno nella pagina «Come è fatto» (`docs/come-e-fatto.html`), che li legge da `docs/data/report.json`. Il piè di pagina della plancia riporta le stesse attribuzioni in breve.

## Dati

### Coste, laghi e fiumi — Natural Earth

- **Dati**: Natural Earth 1:10m, da https://github.com/nvkelso/natural-earth-vector: le terre, i laghi (file generale e supplemento europeo) e i fiumi (file generale e supplemento europeo).
- **Licenza**: pubblico dominio. Dai termini d'uso (https://www.naturalearthdata.com/about/terms-of-use/): «All versions of Natural Earth raster + vector map data found on this website are in the public domain. […] No permission is needed to use Natural Earth. Crediting the authors is unnecessary.»
- **Attribuzione** (facoltativa, nella forma suggerita): Made with Natural Earth. Free vector and raster map data @ naturalearthdata.com.

### Quote e fondali — tessere altimetriche Terrarium

- **Dati**: Terrain Tiles di Mapzen nel formato Terrarium, dal bucket pubblico `elevation-tiles-prod` di AWS (https://registry.opendata.aws/terrain-tiles/).
- **Licenza**: la scheda del Registry of Open Data on AWS rimanda, come licenza, alla pagina delle attribuzioni del progetto: https://github.com/tilezen/joerd/blob/master/docs/attribution.md. Le tessere uniscono più fonti, ognuna con le sue condizioni; la pagina chiede questa attribuzione:

```
* Mapzen
* ArcticDEM terrain data DEM(s) were created from DigitalGlobe, Inc., imagery and
  funded under National Science Foundation awards 1043681, 1559691, and 1542736;
* Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017;
* Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM)
  Österreich;
* Canada terrain data contains information licensed under the Open Government
  Licence – Canada;
* Europe terrain data produced using Copernicus data and information funded by the
  European Union - EU-DEM layers;
* Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration
* Mexico terrain data source: INEGI, Continental relief, 2016;
* New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New
  Zealand and the New Zealand Government (All rights reserved);
* Norway terrain data © Kartverket;
* United Kingdom terrain data © Environment Agency copyright and/or database right
  2015. All rights reserved;
* United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data
  courtesy of the U.S. Geological Survey.
```

Le tessere a zoom 9 danno il rilievo, le quote degli esagoni e la quota dei laghi; quelle a zoom 7 la classe e la copertura della scheda, il terreno attorno al riquadro e il fondale dove a zoom 9 manca.

- **Modifiche**: le tessere non sono ridistribuite. Se ne ricavano le quote (`docs/data/board-h.bin`, `quote.png`, `contorno.png`) e l'ombreggiatura (`rilievo.webp`, `contorno.webp`); si tolgono i pixel isolati evidentemente falsi e ogni lago è portato a una quota sola.

La pagina delle attribuzioni dà due elenchi: uno generale e uno, con in più «Mapzen», per chi usa il servizio di Mapzen. Qui si riporta il secondo, che contiene anche il primo.

### Copertura del suolo — MODIS IGBP da NASA GIBS

- **Dati**: strato `MODIS_Combined_L3_IGBP_Land_Cover_Type_Annual` e la sua legenda, dal servizio Global Imagery Browse Services (GIBS) della NASA (https://gibs.earthdata.nasa.gov/).
- **Licenza**: dati NASA. La documentazione di GIBS (https://nasa-gibs.github.io/gibs-api-docs/) dice: «NASA promotes full and open sharing of data» e chiede il riconoscimento qui sotto.
- **Attribuzione**: We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS).

### Comuni, province e regioni — ISTAT, nella versione openpolis geojson-italy

- **Dati**: confini dei comuni (`limits_IT_municipalities.geojson`) dal repository `geojson-italy`, scaricati dall'indirizzo di openpolis (https://github.com/openpolis/geojson-italy); il repository oggi risponde come https://github.com/guglielmo/geojson-italy.
- **Licenza**: Creative Commons Attribuzione 4.0 Internazionale (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/deed.it. Il README del repository: «The administrative limits are copyrighted by ISTAT and released under CC-BY. The data generated and published here are released under the same licence. Keep the ISTAT attribution when redistributing.» Il file `LICENSE` del repository è il testo della CC BY 4.0, «Copyright 2018-2021 Openpolis».
- **Attribuzione**: Confini amministrativi © ISTAT, CC BY 4.0, nella versione openpolis geojson-italy (© 2018-2021 Openpolis, CC BY 4.0).
- **Modifiche**: i confini non sono ridistribuiti. Se ne ricavano il comune di ogni tessera (campo `com` di `docs/data/board.json`) e gli elenchi di comuni, province e regioni (`docs/data/places.json`: nome e codice ISTAT del comune, sigla e nome della provincia, nome della regione).

### Capoluoghi di provincia — ISTAT, Elenco dei comuni italiani

- **Dati**: «Elenco dei comuni italiani» dell'ISTAT, file CSV (https://www.istat.it/storage/codici-unita-amministrative/Elenco-comuni-italiani.csv), dalla pagina dei codici statistici delle unità amministrative (https://www.istat.it/classificazione/codici-dei-comuni-delle-province-e-delle-regioni/); si legge la colonna «Flag Comune capoluogo di provincia/città metropolitana/libero consorzio».
- **Licenza**: Creative Commons Attribuzione 4.0 Internazionale (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/deed.it. Le note legali dell'ISTAT (https://www.istat.it/note-legali/): «Salvo diversa indicazione, tutti i contenuti pubblicati su questo sito sono soggetti alla licenza Creative Commons – Attribuzione – versione 4.0».
- **Attribuzione**: Elenco dei comuni italiani © ISTAT, CC BY 4.0.
- **Modifiche**: l'elenco non è ridistribuito. Se ne ricava solo quali comuni di `docs/data/places.json` sono capoluoghi (campo `capoluoghi`, indici dei comuni), unendo per codice ISTAT del comune e, per i codici cambiati con il riordino delle province sarde, per nome del comune nella stessa regione.

### Territori — OpenHistoricalMap

- **Dati**: relazioni di OpenHistoricalMap con date di inizio e fine, dall'interfaccia Overpass (https://overpass-api.openhistoricalmap.org/).
- **Licenza**: dalla pagina del copyright (https://www.openhistoricalmap.org/copyright): «Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication.» La stessa pagina dice che alcuni elementi della banca dati sono sotto licenze aperte, come CC BY o CC BY-SA, «as noted in license=* tags on individual elements». La pagina della chiave `license` (https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Tags/Key/license) aggiunge che l'etichetta di una relazione vale anche per le sue vie senza etichette e che un elemento senza l'etichetta è di pubblico dominio.
- **Etichette `license` delle relazioni usate**: sono contate in `docs/data/report.json`, chiave `ohm` (per ruolo e in totale, con il numero di relazioni per etichetta), e mostrate nella pagina «Come è fatto», sezione «Limiti».
- **Etichette `license` e `licence` delle vie**: si sono lette anche sulle vie che formano i confini delle relazioni usate, com'erano il giorno dello scarico. Sulla plancia arrivano due gruppi di vie sotto licenza, con le attribuzioni qui sotto: tratti del confine della Slovenia di oggi (e dei confini di altri stati che lo seguono) dall'autorità geodetica slovena, CC BY 4.0; tratti di fiumi e di costa importati da OpenStreetMap, CC BY-SA 2.0. Le altre vie con una licenza CC BY cadono fuori dal riquadro della plancia.
- **Attribuzione** (la pagina la gradisce, non la impone): Map data courtesy of the OpenHistoricalMap project, in the public domain unless otherwise noted. In italiano: dati cartografici del progetto OpenHistoricalMap, di pubblico dominio salvo diversa indicazione.

### Tratti di confine sloveni dentro OpenHistoricalMap — Geodetska uprava Republike Slovenije

- **Dati**: vie di OpenHistoricalMap con le etichette `license=CC-BY 4.0`, `attribution=Surveying and Mapping Authority of the Republic of Slovenia`, `source:name=National border record` e `source=https://ipi.eprostor.gov.si/jgp/data`: il registro del confine di stato sloveno, usato in OpenHistoricalMap per il confine della Slovenia di oggi e per i confini di altri stati che lo seguono.
- **Licenza**: Creative Commons Attribuzione 4.0 Internazionale (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/deed.it. Dalle condizioni generali dell'autorità (https://www.e-prostor.gov.si/fileadmin/struktura/EGP/General_terms.pdf): «The data user shall indicate the data source in every publication of data or products. Such indications shall include the following data: "Surveying and Mapping Authority of the Republic of Slovenia, the type of data and the time to which the data refer and/or the date of the database."»
- **Attribuzione**: Surveying and Mapping Authority of the Republic of Slovenia, National border record (registro del confine di stato), CC BY 4.0, tramite OpenHistoricalMap. Le etichette delle vie non riportano la data della banca dati; la plancia usa le vie com'erano in OpenHistoricalMap il giorno dello scarico (pagina «Come è fatto», tabella delle fonti, riga «Territori»).
- **Modifiche**: le vie non sono ridistribuite. Concorrono, con le altre vie delle relazioni, a decidere lo stato delle tessere.

### Fiumi e coste dentro OpenHistoricalMap — OpenStreetMap

- **Dati**: vie di fiumi e di costa che OpenHistoricalMap ha importato da OpenStreetMap nel 2013 (https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Imports/OpenStreetMap_water) e che alcune relazioni usano come tratti di confine.
- **Licenza**: Creative Commons Attribuzione-Condividi allo stesso modo 2.0 (CC BY-SA 2.0), https://creativecommons.org/licenses/by-sa/2.0/deed.it. La pagina delle fonti di OpenHistoricalMap (https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Sources): «Coastlines, bodies of water, and streams were imported from OpenStreetMap based on a 2012 distribution under the Creative Commons Attribution-ShareAlike 2.0 license. These elements, some of which have been modified since for accuracy, continue to be available under the same license.»
- **Attribuzione** (nella forma della stessa pagina): Map data © OpenStreetMap contributors, CC BY-SA.
- **Modifiche**: le vie non sono ridistribuite. Concorrono, con le altre vie delle relazioni, a decidere lo stato delle tessere. Le coste e i fiumi disegnati sulla plancia vengono da Natural Earth, non da queste vie.

### Battaglie — Wikidata

- **Dati**: elementi di Wikidata (luogo, data, guerra), dal servizio di interrogazione https://query.wikidata.org/.
- **Licenza**: CC0. Da https://www.wikidata.org/wiki/Wikidata:Licensing: «All structured data (i.e. the main, Property, Lexeme, and EntitySchema namespaces) is released into the public domain under Creative Commons Zero.»
- **Attribuzione**: non richiesta; la scheda di ogni battaglia porta la riga «Dati: Wikidata, CC0».

### Testi delle schede — Wikipedia in italiano

- **Dati**: incipit delle voci di Wikipedia in italiano, dall'interfaccia https://it.wikipedia.org/w/api.php.
- **Licenza**: Creative Commons Attribuzione-Condividi allo stesso modo 4.0 (CC BY-SA 4.0), https://creativecommons.org/licenses/by-sa/4.0/deed.it.
- **Attribuzione**: le condizioni d'uso di Wikimedia (https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) ammettono l'attribuzione «through hyperlink (where possible) or URL to the article». Ogni testo in `docs/data/battles.json` porta l'indirizzo della sua voce (campo `url`); la scheda della battaglia mostra il link alla voce e la riga «Testo: Wikipedia in italiano, CC BY-SA 4.0».
- **Modifiche**: dell'incipit si tengono le prime frasi intere, entro un limite di lunghezza; la prima frase resta sempre. Spazi e a capo sono ridotti a uno spazio; si tolgono le virgole e i punti e virgola rimasti soli dove la voce ha un modello che il testo semplice non riporta, come la pronuncia di un nome. Vale per gli incipit di tutte le schede.

### Contendenti, comandanti ed esito — riquadri delle voci di Wikipedia in italiano

- **Dati**: schieramenti, comandanti ed esito del riquadro dei conflitti delle voci di Wikipedia in italiano, letti dal testo sorgente delle voci e dai modelli espansi dall'interfaccia https://it.wikipedia.org/w/api.php.
- **Licenza**: CC BY-SA 4.0, come i testi delle schede.
- **Attribuzione**: ogni battaglia con contendenti ed esito in `docs/data/battles.json` porta l'indirizzo della sua voce (campo `url`).
- **Modifiche**: dei valori del riquadro resta il testo mostrato, una voce per riga, senza bandierine, note e marcatori; dei collegamenti resta il testo, e di quello di un comandante si conserva in `docs/data/battles.json` l'elemento di Wikidata della voce a cui porta (campo `cq`); le intestazioni che finiscono con «:» si tolgono e una riga fatta solo di una parentesi si attacca alla voce che la precede; dell'esito tutte le righe, unite da « · », entro 200 caratteri. Le potenze associate ai nomi degli schieramenti, nell'anno della battaglia, vengono da `tables/schieramenti.csv`, compilata dall'autore.
- **Copie nelle prove**: `pipeline/tests/fixtures/infobox/` contiene l'inizio del testo sorgente (fino all'incipit) delle voci Battaglia di Canne, Battaglia di Legnano, Battaglia di Pavia (1525), Battaglia di Solferino e San Martino, Battaglia di Caporetto e Canne (città antica), il modello Template:Conflitto, la sua pagina di prova Template:Conflitto/Sandbox e le espansioni dei modelli usati nei loro riquadri, scaricati il 19 dicembre 2026; restano con la licenza CC BY-SA 4.0 e la cronologia degli autori sta nelle pagine delle voci su https://it.wikipedia.org/.

### Meraviglie — voci di Wikipedia, coordinate di Wikidata e pagine citate nella tabella

- **Dati**: le opere di `tables/meraviglie.csv`, compilata dall'autore. Per ogni opera la riga cita la voce che dà l'anno e l'evento di quell'anno (colonna `fonte`): una voce di Wikipedia in italiano, o in inglese per Castel Nuovo (https://en.wikipedia.org/wiki/Castel_Nuovo) e per la Torre di Pisa (https://en.wikipedia.org/wiki/Leaning_Tower_of_Pisa), dove la voce in italiano non scrive l'anno. Il testo della scheda è l'incipit della voce in italiano (colonna `voce`), dall'interfaccia https://it.wikipedia.org/w/api.php. Le coordinate sono la coordinata (proprietà P625) dell'elemento di Wikidata della voce in italiano, la prima di rango preferito, altrimenti la prima di rango normale, mai una deprecata, letta dall'interfaccia https://www.wikidata.org/w/api.php (`wbgetentities`); la tabella le riporta e il passo `meraviglie` della preparazione controlla che non se ne scostino di più di circa 10 m. Fanno eccezione le opere lunghe con un punto rappresentativo (strade, ferrovie, gallerie, canali): il loro punto viene dalla pagina citata nella colonna `fonte_punto`, un elemento di Wikidata o una voce di Wikipedia in italiano, e non si confronta con la coordinata di Wikidata della voce. Gli anni e gli eventi della perdita di un'opera, e della sua ricostruzione, vengono dalla pagina citata nella colonna `fonte_perdita`, una voce di Wikipedia in italiano.
- **Licenza**: voci di Wikipedia in italiano e in inglese, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); dati di Wikidata, CC0, come per le battaglie.
- **Attribuzione**: con un collegamento alla pagina, come ammettono le condizioni d'uso di Wikimedia. Ogni meraviglia in `docs/data/wonders.json` porta l'indirizzo della voce del testo (campo `url`), della voce dell'anno (campo `source`), della pagina di ogni perdita (campo `source` di ogni periodo di `lost`) e, per un punto rappresentativo, della pagina che lo situa (campo `point`). La scheda mostra i link alla voce e alla fonte dell'anno, il link «fonte» di ogni riga della perdita e la riga «Testo: Wikipedia in italiano, CC BY-SA 4.0 · Coordinate: Wikidata, CC0 · Anno: tabella dell'autore»; per un punto rappresentativo, al posto delle coordinate, «Punto: fonte» col link alla pagina del punto e la sua licenza, «(Wikidata, CC0)» o «(Wikipedia in italiano, CC BY-SA 4.0)». La pagina «Come è fatto» elenca tutte le opere con il link alla voce che dà l'anno, alla pagina di ogni perdita e alla pagina di ogni punto rappresentativo.
- **Modifiche**: dell'incipit si tengono le prime frasi intere, entro un limite di lunghezza, come per i testi delle battaglie. Dalle voci si riprendono anno, evento e testo, da Wikidata le coordinate delle opere senza punto rappresentativo, dalle pagine citate i punti rappresentativi e gli anni e gli eventi delle perdite; il nome dell'opera e il tipo li scrive l'autore.

### Misure dei modelli delle meraviglie — pagine citate nella tabella

- **Dati**: `tables/forme.csv`, compilata dall'autore: lunghezze, larghezze, altezze, diametri, numeri di archi, colonne e campate, angoli e percentuali da cui vengono le proporzioni dei modelli. Ogni riga cita la pagina da cui viene la misura e, dove serve, ha una nota che dice come è stata letta o ricavata. Le pagine sono voci di Wikipedia in più lingue, immagini e disegni di Wikimedia Commons, elementi di OpenStreetMap e studi pubblicati in rete.
- **Licenza**: voci di Wikipedia, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); immagini di Wikimedia Commons, ognuna con la licenza scritta nella sua pagina; OpenStreetMap, Open Database License (https://www.openstreetmap.org/copyright); gli studi restano ai loro autori ed editori.
- **Attribuzione**: © OpenStreetMap contributors. La pagina «Come è fatto» elenca ogni misura con il link alla sua pagina e la nota (`docs/data/report.json`, chiave `forme`).
- **Modifiche**: dalle pagine si riprendono solo le misure; da immagini, disegni e contorni di OpenStreetMap alcune sono ricavate dall'autore, come dice la nota. Testi, immagini e disegni non sono ridistribuiti. I modelli li disegna il codice della pagina.

### Personaggi — Wikidata, voci di Wikipedia in italiano e tabella delle categorie

- **Dati**: le persone sono elementi di Wikidata, con data e luogo di nascita e di morte (proprietà P569, P570, P19, P20; per le date anche il qualificatore P1480, «circa»), sesso o genere (P21), occupazioni (P106), cariche (P39), stato di canonizzazione (P411) e numero di edizioni di Wikipedia con una voce sulla persona, dal servizio di interrogazione https://query.wikidata.org/. Dalla voce di Wikipedia in italiano di ogni persona, dall'interfaccia https://it.wikipedia.org/w/api.php, vengono l'incipit, testo della scheda, e il riquadro biografico (modello {{Bio}}) dell'apertura della voce: le attività (Attività, Attività2, Attività3), le date di nascita e di morte, che servono solo a scegliere fra le date che Wikidata dà alla pari, e, quando Wikidata non dà il luogo o dà un'area, il luogo di nascita o di morte. La categoria di ogni persona viene da `tables/categorie_personaggi.csv`, compilata dall'autore, che dà una categoria a un'attività del {{Bio}}, a un'occupazione, a una carica o a uno stato di canonizzazione, mai a una persona.
- **Licenza**: dati di Wikidata, CC0, come per le battaglie; incipit, attività e luoghi del {{Bio}} dalle voci di Wikipedia in italiano, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it).
- **Attribuzione**: con un collegamento alla pagina, come ammettono le condizioni d'uso di Wikimedia. Ogni persona in `docs/data/people.json` porta l'indirizzo della sua voce (campo `url`) e il suo elemento di Wikidata (campo `q`). La scheda mostra il link alla voce e all'elemento di Wikidata e la riga delle fonti, per esempio «Testo: Wikipedia in italiano, CC BY-SA 4.0 · Date, luoghi, occupazioni e cariche: Wikidata, CC0 · Categoria: tabella dell'autore»; quando le attività o un luogo vengono dal {{Bio}}, la riga lo scrive con «Wikipedia in italiano».
- **Modifiche**: dell'incipit si tengono le prime frasi intere, entro un limite di lunghezza, come per i testi delle battaglie. Del {{Bio}} si leggono solo i campi delle attività, delle date e dei luoghi; un luogo vale solo se porta a un centro abitato. Nome, date e luoghi sono quelli delle fonti; la categoria la dà la tabella dell'autore.
- **Copie nelle prove**: `pipeline/tests/fixtures/people/bio.json` contiene l'apertura del testo sorgente, col modello {{Bio}}, delle voci Andrea Sacchi, Fede Galizia, Giuseppe Garibaldi, Marco Licinio Crasso, Massimo Troisi, Rodolfo il Glabro e Ugo Tognazzi, scaricata il 21 dicembre 2026; resta con la licenza CC BY-SA 4.0 e la cronologia degli autori sta nelle pagine delle voci su https://it.wikipedia.org/.

### Tabelle scritte a mano

`tables/territori.csv` (territori: prima del 1000 la fonte principale dentro l'Italia di oggi, dopo dove OpenHistoricalMap ha buchi), `tables/riferimenti.csv` (date di riferimento dal 900 a.C. al 1000, ciascuna con la carta della penisola), `tables/limiti.csv` (province lasciate senza stato a una data di riferimento, con il motivo), `tables/ere.csv` (ere), `tables/citta.csv` (coordinate e anni di fondazione delle città), `tables/stati.csv` e `tables/potenze.csv` (nomi degli stati e colori delle potenze), `tables/tipi_battaglie.csv` (tipo di alcune battaglie: di terra, navale o assedio, ognuna con la voce di Wikipedia, in italiano o in un'altra lingua, o l'elemento di Wikidata da cui viene), `tables/date_battaglie.csv` (data di alcune battaglie, ognuna con la voce di Wikipedia in italiano che la dà), `tables/schieramenti.csv` (potenze dei nomi degli schieramenti per periodo, con la ragione dell'associazione e la fonte del periodo), `tables/vincitori.csv` (chi ha vinto ogni battaglia, dall'esito nel riquadro della sua voce di Wikipedia in italiano), `tables/scene.csv` (chi assediava e gli elementi della scena, ognuno con la voce di Wikipedia della battaglia, in italiano o in inglese, e la frase da cui viene), `tables/uniformi.csv` (colori delle uniformi per potenza e periodo, ognuno con la voce di Wikipedia, in italiano, inglese o tedesco, che li dice), `tables/meraviglie.csv` (meraviglie, con anno, evento, coordinate, tipo e voce citata), `tables/forme.csv` (misure dei modelli delle meraviglie, ognuna con la pagina citata), `tables/laghi.csv` e `tables/fiumi.csv` (nomi in italiano dei laghi e dei fiumi di Natural Earth, con la verifica su Wikidata o su OpenStreetMap), `tables/fiumi_tagli.csv` (punti in cui la linea di Natural Earth smette di essere quel fiume, col motivo), `tables/categorie_personaggi.csv` (categorie dei personaggi per attività del {{Bio}}, occupazione, carica o stato di canonizzazione) sono compilate dall'autore. Ogni riga di territori, date di riferimento, ere e città cita la voce o la carta consultata con il suo indirizzo. Le brevi frasi tra virgolette nella colonna `nota` di `vincitori.csv`, `scene.csv` e `uniformi.csv` vengono dalle voci di Wikipedia citate (per i vincitori, quella della battaglia, campo `url` di `docs/data/battles.json`), CC BY-SA 4.0, salvo quelle con un altro indirizzo nella nota: Polibio, *Storie*, II, 20, nella traduzione inglese di E. S. Shuckburgh (https://www.gutenberg.org/ebooks/44125), di pubblico dominio negli Stati Uniti; la *Periocha* XII di Livio nel testo latino di The Latin Library (https://www.thelatinlibrary.com/livy/liv.per12.shtml); una riga della scheda storica di defensa.com sul reggimento Cantabria (https://www.defensa.com/laminas-historicas/granadero-regimiento-infanteria-cantabria-espana-1727). Per l'anno di fondazione ogni città cita la voce di Wikipedia in italiano che lo dà (colonna `fonte_fondazione`), salvo Salerno: la sua voce si contraddice sulla data della colonia romana, e l'anno viene da Livio, *Ab Urbe condita*, libro XXXIV, 45, nel testo latino di The Latin Library (https://www.thelatinlibrary.com/livy/liv.34.shtml), da cui si ricava solo l'anno. Per Salerno le fonti sono discordanti: l'anno che la voce dà alla colonia romana è scritto accanto (colonne `altra_fondazione` e `fonte_altra_fondazione`), con la voce come fonte; i testi delle fonti citate restano con la licenza della fonte.

### Territori dei comuni meno documentati — enciclopedie, libri e siti citati nella tabella

Oltre alle voci di Wikipedia, alcune righe di `tables/territori.csv` citano le pagine che seguono. Sono state lette per scrivere chi governava e in quali anni; i testi non sono ridistribuiti.

- **Istituto della Enciclopedia Italiana Treccani**, voci «Amalfi» (https://www.treccani.it/enciclopedia/amalfi_(Enciclopedia-Italiana)/) e «Chieri» (https://www.treccani.it/enciclopedia/chieri_(Enciclopedia-Italiana)/) dell'Enciclopedia Italiana, «Bertrando del Poggetto» (https://www.treccani.it/enciclopedia/bertrando-del-poggetto_(Dizionario-Biografico)/) del Dizionario Biografico degli Italiani: diritti dell'editore.
- **Internet Archive**, copie digitali di libri di autori morti da più di 70 anni: Girolamo Ghilini, *Annali di Alessandria*, 1666 (https://archive.org/details/annalidialessand00ghil); Luigi Cibrario, *Delle storie di Chieri*, edizione del 1855 (https://archive.org/details/dellestoriedichi00cibr); *Codex Astensis qui de Malabayla communiter nuncupatur*, a cura di Quintino Sella, 1887 (https://archive.org/details/codexastensisqui01sell).
- **Consiglio regionale del Piemonte**, schede dei comuni delle province di Torino e di Alessandria, nelle copie della Wayback Machine (https://web.archive.org/web/20170707033951/http://www.cr.piemonte.it/dwd/pubblicazioni/ebook/mobi/Comuni_prov_TO.mobi e https://web.archive.org/web/20170707073231/http://www.cr.piemonte.it/dwd/pubblicazioni/ebook/mobi/Comuni_prov_AL.mobi): diritti dell'editore.
- **Il Piccolo** di Alessandria, articoli sulla storia di Valenza (https://www.ilpiccolo.net/2022/10/02/cronologia-storica-di-valenza-seconda-parte e gli altri citati nelle note della tabella): diritti dell'editore.

### Dati del quiz

`docs/quiz-v3/` è una copia ferma dei file della versione 3.3: plancia, comuni, territori, battaglie e città; le date delle battaglie sono quelle della plancia. Le fonti, le licenze e le attribuzioni sono quelle delle voci di questo elenco: Natural Earth, Terrarium, MODIS, ISTAT e openpolis, OpenHistoricalMap, Wikidata, Wikipedia in italiano e le tabelle dell'autore.

### Carte storiche — tabella a mano e date di riferimento

Carte citate nelle righe di `tables/territori.csv` (colonna `fonte`) e nelle date di riferimento di `tables/riferimenti.csv` (colonna `indirizzo`), più quelle lette come confronto per scegliere le date di riferimento (segnate «confronto»). Sono state lette per scrivere le righe della tabella e per scegliere le date; non sono ridistribuite né mostrate nella pagina. Autore e licenza sono quelli che dà la pagina di ogni file.

- **W. R. Shepherd, Historical Atlas** (New York, Henry Holt and Company, 1911), nella scansione della Perry-Castañeda Library della University of Texas (https://maps.lib.utexas.edu/maps/historical/history_shepherd_1911.html):
  - p. 12, Greek and Phoenician Settlements in the Mediterranean Basin about 550 B.C.: https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-012.jpg
  - p. 29, The Growth of Roman Power in Italy (confronto): https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-029.jpg
  - p. 32, Rome and Carthage at the Beginning of the Second Punic War, 218 B.C.: https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-032.jpg
  - p. 34-35, Territorial Expansion of Rome: https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-034-035.jpg
  - p. 54-55, The Carolingian and Byzantine Empires and the Califate about 814: https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-054-055.jpg
  - p. 56, Disruption of the Carolingian Empire, 843-888 (confronto): https://maps.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-056.jpg
  - **Licenza**: dalla pagina delle domande della biblioteca (https://maps.lib.utexas.edu/maps/faq.html): «Most of the maps scanned by the University of Texas Libraries and served from this web site are in the public domain. No permissions are needed to copy them. […] We appreciate credit to "University of Texas Libraries" as the source of the scanned images.»
  - **Attribuzione**: University of Texas Libraries.
- **Wikimedia Commons**:
  - [Italia - età del ferro.png](https://commons.wikimedia.org/wiki/File:Italia_-_et%C3%A0_del_ferro.png), di Xoil, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [Etruscan civilization italian map.png](https://commons.wikimedia.org/wiki/File:Etruscan_civilization_italian_map.png), di MM, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [West Mediterranean sea areas of influence 509 BC.png](https://commons.wikimedia.org/wiki/File:West_Mediterranean_sea_areas_of_influence_509_BC.png), di Cristiano64, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [Italy 400bC It.svg](https://commons.wikimedia.org/wiki/File:Italy_400bC_It.svg), di Decan, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/);
  - [Gallia Cisalpina-it.svg](https://commons.wikimedia.org/wiki/File:Gallia_Cisalpina-it.svg), di Jtorquy, derivata da Gallia_Cisalpina-en.svg di Nancy Todd, doppia licenza Free Art License (https://artlibre.org/licence/lal/en/) e CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/);
  - [Roman conquest of Italy.PNG](https://commons.wikimedia.org/wiki/File:Roman_conquest_of_Italy.PNG), di Javierfv1212, pubblico dominio;
  - [Kingdom of Italy - 476 to 479 AD.png](https://commons.wikimedia.org/wiki/File:Kingdom_of_Italy_-_476_to_479_AD.png), di Shuaaa2, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/);
  - [Map of The Ostrogothic Kingdom in 523 AD.png](https://commons.wikimedia.org/wiki/File:Map_of_The_Ostrogothic_Kingdom_in_523_AD.png), di Tajus123, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/);
  - [Justinien 527-565.svg](https://commons.wikimedia.org/wiki/File:Justinien_527-565.svg), autore dichiarato come presunto («Neuceu assumed (based on copyright claims)»), CC BY-SA 2.5 (https://creativecommons.org/licenses/by-sa/2.5/);
  - [Alboin's Italy-it.svg](https://commons.wikimedia.org/wiki/File:Alboin%27s_Italy-it.svg), [Agilulf's Italy-it.svg](https://commons.wikimedia.org/wiki/File:Agilulf%27s_Italy-it.svg) e [Aistulf's Italy-it.svg](https://commons.wikimedia.org/wiki/File:Aistulf%27s_Italy-it.svg), di Castagna, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [Mappa Italia bizantina e longobarda-it.svg](https://commons.wikimedia.org/wiki/File:Mappa_Italia_bizantina_e_longobarda-it.svg), di Carlomorino, derivata da una carta di Salli, pubblico dominio;
  - [Development of the Papal State.jpg](https://commons.wikimedia.org/wiki/File:Development_of_the_Papal_State.jpg), autore e fonte dichiarati «uoregon.edu», CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/);
  - [Spruner-Menke Handatlas 1880 Karte 22.jpg](https://commons.wikimedia.org/wiki/File:Spruner-Menke_Handatlas_1880_Karte_22.jpg), di Heinrich Theodor Menke e Karl Spruner von Mertz (Hand-Atlas für die Geschichte des Mittelalters und der neueren Zeit, 3ª edizione, Gotha, Justus Perthes), pubblico dominio.
- **Wikimedia Commons, carte lette come confronto per le date di riferimento**:
  - [Iron Age Italy.svg](https://commons.wikimedia.org/wiki/File:Iron_Age_Italy.svg), di Ewan ar born, derivata da Iron_Age_Italy.png di Dbachmann, traduzione di Manlleus, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [Kingdom of the Lombards 572-it.svg](https://commons.wikimedia.org/wiki/File:Kingdom_of_the_Lombards_572-it.svg), di Glz19, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/);
  - [Rotari's Italy-it.svg](https://commons.wikimedia.org/wiki/File:Rotari%27s_Italy-it.svg) e [Liutprand's Italy-it.svg](https://commons.wikimedia.org/wiki/File:Liutprand%27s_Italy-it.svg), di Castagna, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [Conquête musulmane de la Sicile au IXe siècle.svg](https://commons.wikimedia.org/wiki/File:Conqu%C3%AAte_musulmane_de_la_Sicile_au_IXe_si%C3%A8cle.svg), di Democ-soc, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/);
  - [Kingdom of Italy (HRE) - 962.png](https://commons.wikimedia.org/wiki/File:Kingdom_of_Italy_(HRE)_-_962.png), di Shuaaa2, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).

## Suoni

I cinque suoni delle battaglie (`docs/audio/antica.mp3`, `medievale.mp3`, `moderna.mp3`, `ottocentesca.mp3`, `novecentesca.mp3`) sono messa in scena: li prepara il passo `suoni` della preparazione (`pipeline/sounds.py`), che taglia pezzi di registrazioni di Wikimedia Commons, li mescola con ffmpeg, chiude ogni suono con una dissolvenza e lo comprime in MP3. Le stesse attribuzioni, con la data di scarico, stanno in `docs/audio/sources.json`, da cui le legge la pagina «Come è fatto».

- **antica.mp3** (carnyx, passi e cozzo d'armi):
  - [Carnyx.ogg](https://commons.wikimedia.org/wiki/File:Carnyx.ogg), di Kabuto 7, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [Feet shuffling in gravel (Gravity Sound).mp3](https://commons.wikimedia.org/wiki/File:Feet_shuffling_in_gravel_(Gravity_Sound).mp3), [Sword Clash (Gravity Sound).mp3](https://commons.wikimedia.org/wiki/File:Sword_Clash_(Gravity_Sound).mp3), [Sword 2 (Gravity Sound).mp3](https://commons.wikimedia.org/wiki/File:Sword_2_(Gravity_Sound).mp3), di Gravity Sound, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
  - Poiché contiene un pezzo in CC BY-SA 3.0, `antica.mp3` si distribuisce con la stessa licenza, CC BY-SA 3.0.
- **medievale.mp3** (cavallo e spade):
  - [Wiehern.ogg](https://commons.wikimedia.org/wiki/File:Wiehern.ogg), di Hü, pubblico dominio;
  - [Sword Clash (Gravity Sound).mp3](https://commons.wikimedia.org/wiki/File:Sword_Clash_(Gravity_Sound).mp3), [Sword 1 (Gravity Sound).mp3](https://commons.wikimedia.org/wiki/File:Sword_1_(Gravity_Sound).mp3), [Sword 2 (Gravity Sound).mp3](https://commons.wikimedia.org/wiki/File:Sword_2_(Gravity_Sound).mp3), [Sword 5 (Gravity Sound).mp3](https://commons.wikimedia.org/wiki/File:Sword_5_(Gravity_Sound).mp3), di Gravity Sound, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
- **moderna.mp3** (archibugi e cannone):
  - [3 Volley Salute - US Army Funeral.ogg](https://commons.wikimedia.org/wiki/File:3_Volley_Salute_-_US_Army_Funeral.ogg), dello United States Army, pubblico dominio;
  - [01 Salute Cannon Reveille.ogg](https://commons.wikimedia.org/wiki/File:01_Salute_Cannon_Reveille.ogg), autore sconosciuto (registrazione della banda della United States Military Academy), pubblico dominio.
- **ottocentesca.mp3** (artiglieria e fucileria):
  - [Sexton artillery firing.oga](https://commons.wikimedia.org/wiki/File:Sexton_artillery_firing.oga), di LouiseBrown1981, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/);
  - [3 Volley Salute - US Army Funeral.ogg](https://commons.wikimedia.org/wiki/File:3_Volley_Salute_-_US_Army_Funeral.ogg) e [01 Salute Cannon Reveille.ogg](https://commons.wikimedia.org/wiki/File:01_Salute_Cannon_Reveille.ogg), come sopra.
  - Poiché contiene un pezzo in CC BY-SA 3.0, `ottocentesca.mp3` si distribuisce con la stessa licenza, CC BY-SA 3.0.
- **novecentesca.mp3** (sirena antiaerea e piccola esplosione):
  - [Civil-defense-siren-waver.ogg](https://commons.wikimedia.org/wiki/File:Civil-defense-siren-waver.ogg), di Techtonic, pubblico dominio;
  - [Explosion-LS100155.ogg](https://commons.wikimedia.org/wiki/File:Explosion-LS100155.ogg), di Fg2, pubblico dominio.
- **Modifiche**: pezzi tagliati, spostati nel tempo e mescolati, volume cambiato, dissolvenza finale, conversione in mono e in MP3. Le registrazioni originali non sono ridistribuite.

## Elementi della pagina

### three.js

- **Dove**: `docs/vendor/three/` (versione r187).
- **Licenza**: MIT, «Copyright © 2010-2026 three.js authors». Testo completo in `docs/vendor/three/LICENSE`.

### Bodoni Moda

- **Dove**: `docs/vendor/fonts/bodoni-moda/` (peso 500, tondo e corsivo, sottoinsieme latino).
- **Licenza**: SIL Open Font License 1.1, «Copyright 2020 The Bodoni Moda Project Authors (https://github.com/indestructible-type/Bodoni)». Testo completo in `docs/vendor/fonts/bodoni-moda/LICENSE`.

### Titillium Web

- **Dove**: `docs/vendor/fonts/titillium-web/` (pesi 400 e 600, sottoinsieme latino).
- **Licenza**: SIL Open Font License 1.1, «Copyright (c) 2009-2011 by Accademia di Belle Arti di Urbino and students of MA course of Visual design». Testo completo in `docs/vendor/fonts/titillium-web/LICENSE`.
