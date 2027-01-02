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

- **Dati**: le opere di `tables/meraviglie.csv`, compilata dall'autore. Per ogni opera la riga cita la voce che dà l'anno e l'evento di quell'anno (colonna `fonte`): quasi sempre una voce di Wikipedia in italiano; dove non scrive l'anno, una voce di Wikipedia in inglese o la pagina di un ente, di un museo o di un'enciclopedia, con il suo indirizzo; le brevi frasi tra virgolette nella colonna `nota` vengono dalla pagina citata e restano con la sua licenza. Il testo della scheda è l'incipit della voce in italiano (colonna `voce`), dall'interfaccia https://it.wikipedia.org/w/api.php. Le coordinate sono la coordinata (proprietà P625) dell'elemento di Wikidata della voce in italiano, la prima di rango preferito, altrimenti la prima di rango normale, mai una deprecata, letta dall'interfaccia https://www.wikidata.org/w/api.php (`wbgetentities`); la tabella le riporta e il passo `meraviglie` della preparazione controlla che non se ne scostino di più di circa 10 m. Fanno eccezione le opere lunghe (strade, ferrovie, gallerie, canali), l'area archeologica di Metaponto e il Forte di Fortezza, che hanno un punto rappresentativo: il loro punto viene dalla pagina citata nella colonna `fonte_punto`, un elemento di Wikidata o una voce di Wikipedia in italiano, e non si confronta con la coordinata di Wikidata della voce. Gli anni e gli eventi della perdita di un'opera, e della sua ricostruzione, vengono dalla pagina citata nella colonna `fonte_perdita`, una voce di Wikipedia in italiano.
- **Licenza**: voci di Wikipedia in italiano e in inglese, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); dati di Wikidata, CC0, come per le battaglie.
- **Attribuzione**: con un collegamento alla pagina, come ammettono le condizioni d'uso di Wikimedia. I testi stanno in `docs/data/wonder-texts.json`. Ogni meraviglia in `docs/data/wonders.json` porta l'indirizzo della voce del testo (campo `url`), della voce dell'anno (campo `source`), della pagina di ogni perdita (campo `source` di ogni periodo di `lost`) e, per un punto rappresentativo, della pagina che lo situa (campo `point`). La scheda mostra i link alla voce e alla fonte dell'anno, il link «fonte» di ogni riga della perdita e la riga «Testo: Wikipedia in italiano, CC BY-SA 4.0 · Coordinate: Wikidata, CC0 · Anno: tabella dell'autore»; per un punto rappresentativo, al posto delle coordinate, «Punto: fonte» col link alla pagina del punto e la sua licenza, «(Wikidata, CC0)» o «(Wikipedia in italiano, CC BY-SA 4.0)». La pagina «Come è fatto» elenca tutte le opere con il link alla voce che dà l'anno, alla pagina di ogni perdita e alla pagina di ogni punto rappresentativo.
- **Modifiche**: dell'incipit si tengono le prime frasi intere, entro un limite di lunghezza, come per i testi delle battaglie. Dalle voci si riprendono anno, evento e testo, da Wikidata le coordinate delle opere senza punto rappresentativo, dalle pagine citate i punti rappresentativi e gli anni e gli eventi delle perdite; il nome dell'opera e il tipo li scrive l'autore.

### Misure dei modelli delle meraviglie — pagine citate nella tabella

- **Dati**: `tables/forme.csv`, compilata dall'autore: lunghezze, larghezze, altezze, diametri, numeri di archi, colonne e campate, angoli e percentuali da cui vengono le proporzioni dei modelli. Ogni riga cita la pagina da cui viene la misura e, dove serve, ha una nota che dice come è stata letta o ricavata. Le pagine sono voci di Wikipedia in più lingue, immagini e disegni di Wikimedia Commons, elementi di OpenStreetMap e studi pubblicati in rete.
- **Licenza**: voci di Wikipedia, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it); immagini di Wikimedia Commons, ognuna con la licenza scritta nella sua pagina; OpenStreetMap, Open Database License (https://www.openstreetmap.org/copyright); gli studi restano ai loro autori ed editori.
- **Attribuzione**: © OpenStreetMap contributors. La pagina «Come è fatto» elenca ogni misura con il link alla sua pagina e la nota (`docs/data/report.json`, chiave `forme`).
- **Modifiche**: dalle pagine si riprendono solo le misure; da immagini, disegni e contorni di OpenStreetMap alcune sono ricavate dall'autore, come dice la nota. Testi, immagini e disegni non sono ridistribuiti. I modelli li disegna il codice della pagina.

#### Fotografie e disegni di Wikimedia Commons misurati

Per ogni opera: nome del file, pagina, autore e licenza come li dà la pagina (consultate il 2 gennaio 2027).

- **Abbazia di Montecassino**: Monte Cassino Abbey (view from Polish cemetery).jpg (https://commons.wikimedia.org/wiki/File:Monte_Cassino_Abbey_(view_from_Polish_cemetery).jpg), Adrian104, pubblico dominio; MonteCassino Abbey.jpg (https://commons.wikimedia.org/wiki/File:MonteCassino_Abbey.jpg), Monticiano, CC BY-SA 4.0.
- **Abbazia di Novacella**: Neustift 016.jpg (https://commons.wikimedia.org/wiki/File:Neustift_016.jpg), Muggmag, pubblico dominio.
- **Abbazia di San Fruttuoso**: Sanfruttuoso01.jpg (https://commons.wikimedia.org/wiki/File:Sanfruttuoso01.jpg), aloa, CC BY 2.0.
- **Abbazia di San Giovanni in Venere**: Church of San Giovanni in Venere 01.jpg (https://commons.wikimedia.org/wiki/File:Church_of_San_Giovanni_in_Venere_01.jpg), Kewerner, CC BY-SA 4.0.
- **Acquedotto Carolino**: Aqueduct of Vanvitelli three rows of arches with 55.8 m high.jpg (https://commons.wikimedia.org/wiki/File:Aqueduct_of_Vanvitelli_three_rows_of_arches_with_55.8_m_high.jpg), Tery14, CC BY-SA 4.0.
- **Alba Fucens**: Remains of Alba Fucens.jpg (https://commons.wikimedia.org/wiki/File:Remains_of_Alba_Fucens.jpg), PaestumPaestum, CC BY 4.0.
- **Alberobello**: Alberobello BW 2016-10-16 13-54-42.jpg (https://commons.wikimedia.org/wiki/File:Alberobello_BW_2016-10-16_13-54-42.jpg), Berthold Werner, CC BY-SA 3.0.
- **Anfiteatro campano**: Amphitheatre Santa Maria di Capua Vetere - EyeSky.jpg (https://commons.wikimedia.org/wiki/File:Amphitheatre_Santa_Maria_di_Capua_Vetere_-_EyeSky.jpg), Fabiobranno, CC BY-SA 4.0; The Amphitheatre of Santa Maria Capua Vetere 002.jpg (https://commons.wikimedia.org/wiki/File:The_Amphitheatre_of_Santa_Maria_Capua_Vetere_002.jpg), Dom De Felice e Carla Nunziata, CC BY-SA 3.0.
- **Anfiteatro romano di Pompei**: Panorama of exterior facade of Pompeii Amphitheatre, 2016.jpg (https://commons.wikimedia.org/wiki/File:Panorama_of_exterior_facade_of_Pompeii_Amphitheatre,_2016.jpg), Sarahhoa, CC BY-SA 2.0; Stairway of Pompeii Amphitheatre, 2016.jpg (https://commons.wikimedia.org/wiki/File:Stairway_of_Pompeii_Amphitheatre,_2016.jpg), Sarahhoa, CC BY-SA 2.0.
- **Ara Pacis**: Ara Pacis (SW).jpg (https://commons.wikimedia.org/wiki/File:Ara_Pacis_(SW).jpg), Rabax63, CC BY-SA 4.0; Ara Pacis, general.jpg (https://commons.wikimedia.org/wiki/File:Ara_Pacis,_general.jpg), Joel Bellviure, CC BY-SA 4.0.
- **Arco di Augusto (Aosta)**: Arco di Augusto 1 Aosta.jpg (https://commons.wikimedia.org/wiki/File:Arco_di_Augusto_1_Aosta.jpg), Rosalba Vaccamorta, CC BY-SA 4.0.
- **Arco di Costantino**: Arch of Constantine (Rome) - South side, from Via triumphalis.jpg (https://commons.wikimedia.org/wiki/File:Arch_of_Constantine_(Rome)_-_South_side,_from_Via_triumphalis.jpg), NikonZ7II, CC BY-SA 4.0.
- **Arco di Tito**: TitusbogenFront.jpg (https://commons.wikimedia.org/wiki/File:TitusbogenFront.jpg), Rabax63 ( Diskussion ), CC BY-SA 3.0.
- **Arco di Traiano (Ancona)**: Arco di Traiano Ancona vista frontale.JPG (https://commons.wikimedia.org/wiki/File:Arco_di_Traiano_Ancona_vista_frontale.JPG), Claudio.stanco, CC BY-SA 4.0.
- **Arco di Traiano (Benevento)**: Arco di Traiano (Benevento) 01.jpg (https://commons.wikimedia.org/wiki/File:Arco_di_Traiano_(Benevento)_01.jpg), Mongolo1984, CC BY-SA 4.0.
- **Arena di Verona**: Disegno Arena.jpg (https://commons.wikimedia.org/wiki/File:Disegno_Arena.jpg), Scipione Maffei (Verona, 1 giugno 1675 – Verona, 11 febbraio 1755), pubblico dominio.
- **Arsenale di Venezia**: Arsenale IMG 4155.JPG (https://commons.wikimedia.org/wiki/File:Arsenale_IMG_4155.JPG), Deror avi, CC BY-SA 3.0; Venetian Arsenal (50444317732).jpg (https://commons.wikimedia.org/wiki/File:Venetian_Arsenal_(50444317732).jpg), Kent Wang from Barcelona, Spain, CC BY-SA 2.0.
- **Basilica Palladiana**: Basilica Palladiana (Vicenza) - facade on Piazza dei signori.jpg (https://commons.wikimedia.org/wiki/File:Basilica_Palladiana_(Vicenza)_-_facade_on_Piazza_dei_signori.jpg), Didier Descouens, CC BY-SA 4.0; Vicenza, Basilica Palladiana e Torre Bissara.jpg (https://commons.wikimedia.org/wiki/File:Vicenza,_Basilica_Palladiana_e_Torre_Bissara.jpg), Palickap, CC BY-SA 4.0.
- **Basilica del Redentore**: Chiesa del Redentore (Venice).jpg (https://commons.wikimedia.org/wiki/File:Chiesa_del_Redentore_(Venice).jpg), Didier Descouens, CC BY-SA 4.0.
- **Basilica della Santa Casa**: Santuario della Santa Casa di Loreto.jpg (https://commons.wikimedia.org/wiki/File:Santuario_della_Santa_Casa_di_Loreto.jpg), Sebi.5.6, CC BY-SA 4.0.
- **Basilica di San Francesco ad Assisi**: Assisi - Basilica di San Francesco, campanile.jpg (https://commons.wikimedia.org/wiki/File:Assisi_-_Basilica_di_San_Francesco,_campanile.jpg), Luca Aless, CC BY-SA 4.0.
- **Basilica di San Gaudenzio**: Novara - Cupola di San Gaudenzio.jpg (https://commons.wikimedia.org/wiki/File:Novara_-_Cupola_di_San_Gaudenzio.jpg), Umby, CC BY-SA 3.0.
- **Basilica di San Giovanni in Laterano**: Lateran-north.jpg (https://commons.wikimedia.org/wiki/File:Lateran-north.jpg), Maus-Trauden, pubblico dominio; San Giovanni in Laterano 2021.jpg (https://commons.wikimedia.org/wiki/File:San_Giovanni_in_Laterano_2021.jpg), NikonZ7II, CC BY-SA 4.0.
- **Basilica di San Lorenzo (Firenze)**: Firenze Basilica di San Lorenzo Esterno Lato Nord 1.jpg (https://commons.wikimedia.org/wiki/File:Firenze_Basilica_di_San_Lorenzo_Esterno_Lato_Nord_1.jpg), Zairon, CC BY 4.0.
- **Basilica di San Lorenzo fuori le mura**: Basilica of Saint Lawrence outside the Walls.jpg (https://commons.wikimedia.org/wiki/File:Basilica_of_Saint_Lawrence_outside_the_Walls.jpg), Livioandronico2013, CC BY-SA 4.0.
- **Basilica di San Miniato al Monte**: Firenze - Chiesa di San Miniato a Monte da ponte vecchio.JPG (https://commons.wikimedia.org/wiki/File:Firenze_-_Chiesa_di_San_Miniato_a_Monte_da_ponte_vecchio.JPG), Luca Aless, CC BY-SA 3.0; San Miniato Fassade und Aufgang.jpg (https://commons.wikimedia.org/wiki/File:San_Miniato_Fassade_und_Aufgang.jpg), Barnos, CC BY-SA 4.0.
- **Basilica di San Nicola**: Bari, San Nicola, south facade.jpg (https://commons.wikimedia.org/wiki/File:Bari,_San_Nicola,_south_facade.jpg), Palickap, CC BY-SA 4.0; Basilica di San Nicola - Bari.jpg (https://commons.wikimedia.org/wiki/File:Basilica_di_San_Nicola_-_Bari.jpg), Elio Pallard, CC BY-SA 4.0.
- **Basilica di San Paolo fuori le mura**: San paolo fuori le mura.jpg (https://commons.wikimedia.org/wiki/File:San_paolo_fuori_le_mura.jpg), Pino alpino at Italian Wikipedia, pubblico dominio; StPaul.jpg (https://commons.wikimedia.org/wiki/File:StPaul.jpg), StPaul.jpg, CC BY 4.0.
- **Basilica di San Vitale (Ravenna)**: Ravenna - Basilica of San Vitale - building.jpg (https://commons.wikimedia.org/wiki/File:Ravenna_-_Basilica_of_San_Vitale_-_building.jpg), Username.Ruge, CC BY-SA 4.0.
- **Basilica di San Zeno**: Basilica di San Zeno high resolution.jpg (https://commons.wikimedia.org/wiki/File:Basilica_di_San_Zeno_high_resolution.jpg), Rainhard Findling, CC BY-SA 3.0.
- **Basilica di Sant'Ambrogio**: Milan Sant'Ambrogio 016 4923.jpg (https://commons.wikimedia.org/wiki/File:Milan_Sant'Ambrogio_016_4923.jpg), Ludvig14, CC BY-SA 4.0.
- **Basilica di Sant'Andrea (Mantova)**: Mantoue basilique saint andre bis.jpg (https://commons.wikimedia.org/wiki/File:Mantoue_basilique_saint_andre_bis.jpg), Velvet, CC BY-SA 4.0.
- **Basilica di Sant'Apollinare Nuovo**: Ravenna Basilica di Sant'Apollinare Nuovo Esterno Facciata 1.jpg (https://commons.wikimedia.org/wiki/File:Ravenna_Basilica_di_Sant'Apollinare_Nuovo_Esterno_Facciata_1.jpg), Zairon, CC BY 4.0.
- **Basilica di Sant'Apollinare in Classe**: Ravenna BW 1.JPG (https://commons.wikimedia.org/wiki/File:Ravenna_BW_1.JPG), Berthold Werner, pubblico dominio.
- **Basilica di Santa Chiara**: Assisi - Basilica di Santa Chiara - 2024-09-24 18-46-26 002.jpg (https://commons.wikimedia.org/wiki/File:Assisi_-_Basilica_di_Santa_Chiara_-_2024-09-24_18-46-26_002.jpg), Caba2011, CC BY-SA 4.0; Italy, Assisi, Basilica di Santa Chiara BW 2021-09-26 08-36-59.jpg (https://commons.wikimedia.org/wiki/File:Italy,_Assisi,_Basilica_di_Santa_Chiara_BW_2021-09-26_08-36-59.jpg), Berthold Werner, CC BY-SA 4.0.
- **Basilica di Santa Croce**: 2022 Pazzi-Kapelle.jpg (https://commons.wikimedia.org/wiki/File:2022_Pazzi-Kapelle.jpg), Bärwinkel,Klaus, CC BY-SA 4.0; ITA Firenze Basilica di Santa Croce.jpg (https://commons.wikimedia.org/wiki/File:ITA_Firenze_Basilica_di_Santa_Croce.jpg), Grueslayer, CC BY-SA 4.0.
- **Basilica di Santa Croce (Lecce)**: Lecce - Santa Croce - 01.jpg (https://commons.wikimedia.org/wiki/File:Lecce_-_Santa_Croce_-_01.jpg), Benjamin Smith, CC BY-SA 4.0.
- **Basilica di Santa Maria Assunta (Torcello)**: Torcello, cattedrale di santa maria assunta, esterno 01.jpg (https://commons.wikimedia.org/wiki/File:Torcello,_cattedrale_di_santa_maria_assunta,_esterno_01.jpg), Sailko, CC BY 3.0.
- **Basilica di Santa Maria Assunta ad Aquileia**: Aerial image of Basilica di Santa Maria Assunta, Aquileia (view from the west).jpg (https://commons.wikimedia.org/wiki/File:Aerial_image_of_Basilica_di_Santa_Maria_Assunta,_Aquileia_(view_from_the_west).jpg), Carsten Steger, CC BY-SA 4.0; Basilica Campanile.JPG (https://commons.wikimedia.org/wiki/File:Basilica_Campanile.JPG), BonBartolomeo at Italian Wikipedia, CC BY-SA 3.0.
- **Basilica di Santa Maria Gloriosa dei Frari**: Facade of Santa Maria Gloriosa dei Frari (Venice).jpg (https://commons.wikimedia.org/wiki/File:Facade_of_Santa_Maria_Gloriosa_dei_Frari_(Venice).jpg), Didier Descouens, CC BY-SA 4.0.
- **Basilica di Santa Maria Maggiore**: Apse of Santa Maria Maggiore.jpg (https://commons.wikimedia.org/wiki/File:Apse_of_Santa_Maria_Maggiore.jpg), Basilica Santa Maria Maggiore, CC BY 4.0; Basilica di Santa Maria Maggiore - Roma.jpg (https://commons.wikimedia.org/wiki/File:Basilica_di_Santa_Maria_Maggiore_-_Roma.jpg), NikonZ7II, CC BY-SA 4.0.
- **Basilica di Santa Maria Novella**: Florence, Santa Maria Novella, facade.jpg (https://commons.wikimedia.org/wiki/File:Florence,_Santa_Maria_Novella,_facade.jpg), Armin Kleiner, CC BY-SA 4.0.
- **Basilica di Santa Maria degli Angeli**: Assisi Santa Maria Angeli 1.jpg (https://commons.wikimedia.org/wiki/File:Assisi_Santa_Maria_Angeli_1.jpg), Wolfgang Sauber, CC BY-SA 3.0; Italy, Assisi, Santa Maria degli Angeli BW 2021-09-26 13-12-55.jpg (https://commons.wikimedia.org/wiki/File:Italy,_Assisi,_Santa_Maria_degli_Angeli_BW_2021-09-26_13-12-55.jpg), Berthold Werner, CC BY-SA 4.0.
- **Basilica di Santa Maria di Collemaggio**: Facciata della Basilica di Santa Maria di Collemaggio.jpg (https://commons.wikimedia.org/wiki/File:Facciata_della_Basilica_di_Santa_Maria_di_Collemaggio.jpg), Verdenex84, CC BY-SA 4.0; L'Aquila 18.jpg (https://commons.wikimedia.org/wiki/File:L'Aquila_18.jpg), Ra Boe, CC BY-SA 2.5.
- **Basilica di Santa Maria in Cosmedin**: Roma, basilica di Santa Maria in Cosmedin - Facciata.jpg (https://commons.wikimedia.org/wiki/File:Roma,_basilica_di_Santa_Maria_in_Cosmedin_-_Facciata.jpg), Felix Koenig, CC BY 4.0.
- **Basilica di Santo Spirito**: Chiesa Santo Spirito, Firenze.jpg (https://commons.wikimedia.org/wiki/File:Chiesa_Santo_Spirito,_Firenze.jpg), Lucarelli, CC BY-SA 3.0; Santospirito.JPG (https://commons.wikimedia.org/wiki/File:Santospirito.JPG), Ettore Timi, CC BY 2.5.
- **Basilica di Superga**: Torino, basilica di Superga (04).jpg (https://commons.wikimedia.org/wiki/File:Torino,_basilica_di_Superga_(04).jpg), Gianni Careddu, CC BY-SA 4.0.
- **Basilica santuario di Maria Santissima Addolorata**: Basilica minore dell'Addolorata (Castelpetroso)03.jpg (https://commons.wikimedia.org/wiki/File:Basilica_minore_dell%27Addolorata_(Castelpetroso)03.jpg), Asia, CC BY-SA 4.0.
- **Bastione San Remy**: Bastione di San Remy, prospetto.jpg (https://commons.wikimedia.org/wiki/File:Bastione_di_San_Remy,_prospetto.jpg), Elisa.Mnn, CC BY-SA 4.0.
- **Battistero Neoniano**: Battistero Neoniano da nord.jpg (https://commons.wikimedia.org/wiki/File:Battistero_Neoniano_da_nord.jpg), Congolandia.g, CC BY-SA 4.0.
- **Battistero di Parma**: Battistero Parma.jpg (https://commons.wikimedia.org/wiki/File:Battistero_Parma.jpg), autore non indicato, pubblico dominio.
- **Battistero di San Giovanni (Pisa)**: The Baptistery in Pisa Italy.jpg (https://commons.wikimedia.org/wiki/File:The_Baptistery_in_Pisa_Italy.jpg), PaestumPaestum, CC BY 4.0.
- **Ca' Foscari (palazzo)**: Palazzo Ca Foscari facciata Canal Grande.jpg (https://commons.wikimedia.org/wiki/File:Palazzo_Ca_Foscari_facciata_Canal_Grande.jpg), Wolfgang Moroder, CC BY-SA 3.0.
- **Ca' Rezzonico**: Ca' Rezzonico (Venice).jpg (https://commons.wikimedia.org/wiki/File:Ca%27_Rezzonico_(Venice).jpg), Didier Descouens, CC BY-SA 4.0.
- **Ca' d'Oro**: Ca' d'Oro facciata.jpg (https://commons.wikimedia.org/wiki/File:Ca%27_d%27Oro_facciata.jpg), Didier Descouens, CC BY-SA 4.0.
- **Campanile di Giotto**: Catedral, Florencia, Italia, 2022-09-19, DD 95.jpg (https://commons.wikimedia.org/wiki/File:Catedral,_Florencia,_Italia,_2022-09-19,_DD_95.jpg), Diego Delso, CC BY-SA 4.0.
- **Campanile di San Marco**: Campanile di San Marco con Loggia.jpg (https://commons.wikimedia.org/wiki/File:Campanile_di_San_Marco_con_Loggia.jpg), Wolfgang Moroder, CC BY-SA 3.0.
- **Cappella Pazzi**: 2022 Pazzi-Kapelle.jpg (https://commons.wikimedia.org/wiki/File:2022_Pazzi-Kapelle.jpg), Bärwinkel,Klaus, CC BY-SA 4.0.
- **Cappella degli Scrovegni**: La Cappella degli Scrovegni.JPG (https://commons.wikimedia.org/wiki/File:La_Cappella_degli_Scrovegni.JPG), Andrea Piroddi, CC BY-SA 3.0.
- **Casa del Fascio (Como)**: Casa del Fascio WLM18.jpg (https://commons.wikimedia.org/wiki/File:Casa_del_Fascio_WLM18.jpg), Riccardo Ortelli, CC BY-SA 4.0.
- **Castel Beseno**: Castel Beseno visto da Dietrobeseno 2.jpg (https://commons.wikimedia.org/wiki/File:Castel_Beseno_visto_da_Dietrobeseno_2.jpg), Syrio, CC BY-SA 4.0; Castel beseno - panoramio.jpg (https://commons.wikimedia.org/wiki/File:Castel_beseno_-_panoramio.jpg), silvano benedetti, CC BY-SA 3.0.
- **Castel Roncolo**: Burg Runkelstein.jpg (https://commons.wikimedia.org/wiki/File:Burg_Runkelstein.jpg), Rolf Kranz, CC BY-SA 4.0.
- **Castel Sant'Elmo**: Castel Sant Elmo Napoli lato est.jpg (https://commons.wikimedia.org/wiki/File:Castel_Sant_Elmo_Napoli_lato_est.jpg), Wolfgang Moroder, CC BY-SA 3.0; Castel Sant'Elmo in Naples.jpg (https://commons.wikimedia.org/wiki/File:Castel_Sant%27Elmo_in_Naples.jpg), PaestumPaestum, CC BY 4.0.
- **Castel Savoia**: CastelloSavoiaAugust192023 01.jpg (https://commons.wikimedia.org/wiki/File:CastelloSavoiaAugust192023_01.jpg), Hagai Agmon-Snir حچاي اچمون-سنير חגי אגמון-שניר, CC BY-SA 4.0.
- **Castel Tirolo**: Am Schloss Tirol.jpg (https://commons.wikimedia.org/wiki/File:Am_Schloss_Tirol.jpg), Uwelino, CC BY-SA 4.0; Schloss Tirol - Südfassade.jpg (https://commons.wikimedia.org/wiki/File:Schloss_Tirol_-_Südfassade.jpg), Thesurvived99, CC BY-SA 3.0.
- **Castel del Monte**: Castel del Monte - Andria.jpg (https://commons.wikimedia.org/wiki/File:Castel_del_Monte_-_Andria.jpg), ParisTaras, CC BY-SA 4.0.
- **Castel dell'Ovo**: Castel dell'Ovo from the north, September 2022.jpg (https://commons.wikimedia.org/wiki/File:Castel_dell%27Ovo_from_the_north,_September_2022.jpg), Richard Nevell, CC BY-SA 4.0; Castel dell'Ovo, Naples 01.jpg (https://commons.wikimedia.org/wiki/File:Castel_dell%27Ovo,_Naples_01.jpg), Simon Burchell, CC BY-SA 4.0.
- **Castello Maniace**: Castello Maniace Siracusa (cropped).jpg (https://commons.wikimedia.org/wiki/File:Castello_Maniace_Siracusa_(cropped).jpg), Misterchry82, CC BY-SA 4.0.
- **Castello Monforte**: Campobasso - Castello Monforte 01.jpg (https://commons.wikimedia.org/wiki/File:Campobasso_-_Castello_Monforte_01.jpg), Pietro, CC BY-SA 4.0.
- **Castello Piccolomini (Celano)**: Celano Castello FoNo.jpg (https://commons.wikimedia.org/wiki/File:Celano_Castello_FoNo.jpg), Chfono, CC BY-SA 3.0.
- **Castello Scaligero (Sirmione)**: Castello Scaligero Sirmione 2.jpg (https://commons.wikimedia.org/wiki/File:Castello_Scaligero_Sirmione_2.jpg), Photo2023, CC BY 4.0.
- **Castello Sforzesco**: 20110725 Castello Sforzesco Milan 5557.jpg (https://commons.wikimedia.org/wiki/File:20110725_Castello_Sforzesco_Milan_5557.jpg), Jakub Hałun, CC BY-SA 4.0.
- **Castello aragonese (Reggio Calabria)**: Reggio Calabria - Castello Aragonese - 3.jpg (https://commons.wikimedia.org/wiki/File:Reggio_Calabria_-_Castello_Aragonese_-_3.jpg), Benjamin Smith, CC BY-SA 4.0.
- **Castello del Buonconsiglio**: Castello del Buonconsiglio Trento 2017.jpg (https://commons.wikimedia.org/wiki/File:Castello_del_Buonconsiglio_Trento_2017.jpg), Alice90, CC BY-SA 4.0.
- **Castello di Duino**: Duino Aurisina - castello di Duino - 2026-09-24 22-41-28 001.jpg (https://commons.wikimedia.org/wiki/File:Duino_Aurisina_-_castello_di_Duino_-_2026-09-24_22-41-28_001.jpg), Rush62, CC BY-SA 4.0.
- **Castello di Fénis**: Castello di Fenis-16.jpg (https://commons.wikimedia.org/wiki/File:Castello_di_Fenis-16.jpg), Rufus46, CC BY-SA 3.0.
- **Castello di Gradara**: Castello di Gradara (fronte).jpg (https://commons.wikimedia.org/wiki/File:Castello_di_Gradara_(fronte).jpg), Giacomo Alessandroni, CC BY-SA 4.0; Gradara - il castello.jpg (https://commons.wikimedia.org/wiki/File:Gradara_-_il_castello.jpg), Piroetta, CC BY-SA 4.0.
- **Castello di Issogne**: IssogneJuly292023 01.jpg (https://commons.wikimedia.org/wiki/File:IssogneJuly292023_01.jpg), Hagai Agmon-Snir حچاي اچمون-سنير חגי אגמון-שניר, CC BY-SA 4.0.
- **Castello di Lagopesole**: Castello di Lagopesole.jpg (https://commons.wikimedia.org/wiki/File:Castello_di_Lagopesole.jpg), Generale Lee, CC BY-SA 3.0.
- **Castello di Lombardia**: Castello Enna2.jpg (https://commons.wikimedia.org/wiki/File:Castello_Enna2.jpg), Dedda71, CC BY 3.0.
- **Castello di Melfi**: Castello federiciano dal Campanile, Melfi (Italia).jpg (https://commons.wikimedia.org/wiki/File:Castello_federiciano_dal_Campanile,_Melfi_(Italia).jpg), Maria Belen Ramos, CC BY-SA 4.0.
- **Castello di Miramare**: Castello di miramare.jpg (https://commons.wikimedia.org/wiki/File:Castello_di_miramare.jpg), autore non indicato, CC BY-SA 3.0; Miramare castle 01.jpg (https://commons.wikimedia.org/wiki/File:Miramare_castle_01.jpg), Mihael Grmek, CC BY-SA 4.0.
- **Castello di Otranto**: Otranto Castle Bastion.jpg (https://commons.wikimedia.org/wiki/File:Otranto_Castle_Bastion.jpg), FalantoTaras, CC BY 4.0.
- **Castello di Rocca Calascio**: Calascio - Castello di Rocca Calascio - 2024-09-04 15-46-49 001.jpg (https://commons.wikimedia.org/wiki/File:Calascio_-_Castello_di_Rocca_Calascio_-_2024-09-04_15-46-49_001.jpg), Cristina Morettini 95, CC BY-SA 4.0.
- **Castello di San Giusto**: Castello-foro.jpg (https://commons.wikimedia.org/wiki/File:Castello-foro.jpg), Zinn, CC BY-SA 3.0.
- **Castello di Udine**: Castello di Udine, facciata anteriore.jpg (https://commons.wikimedia.org/wiki/File:Castello_di_Udine,_facciata_anteriore.jpg), BelPatty86, CC BY-SA 4.0.
- **Castello di Venere**: Erice - Castello di Venere - 202209140012 3.jpeg (https://commons.wikimedia.org/wiki/File:Erice_-_Castello_di_Venere_-_202209140012_3.jpeg), Gmarell, CC BY-SA 4.0; Erice - Castello di Venere - 202209140012.jpeg (https://commons.wikimedia.org/wiki/File:Erice_-_Castello_di_Venere_-_202209140012.jpeg), Gmarell, CC BY-SA 4.0.
- **Castello di Verrès**: Castello-di-Verres-da-sud-DSC 5446.JPG (https://commons.wikimedia.org/wiki/File:Castello-di-Verres-da-sud-DSC_5446.JPG), Uahlim, pubblico dominio.
- **Castello normanno-svevo (Bari)**: Bari BW 2016-10-19 12-32-30.jpg (https://commons.wikimedia.org/wiki/File:Bari_BW_2016-10-19_12-32-30.jpg), Berthold Werner, CC BY-SA 3.0.
- **Cattedrale di Aosta**: Aosta - Cattedrale di Aosta (17 August 2025).jpeg (https://commons.wikimedia.org/wiki/File:Aosta_-_Cattedrale_di_Aosta_(17_August_2025).jpeg), Olgierd Rudak, CC BY-SA 4.0.
- **Cattedrale di Noto**: Cattedrale di Noto 1.jpg (https://commons.wikimedia.org/wiki/File:Cattedrale_di_Noto_1.jpg), TeKappa, CC BY-SA 4.0.
- **Cattedrale di Palermo**: Palermo Cathedral BW 2025-04-29 11-57-44.jpg (https://commons.wikimedia.org/wiki/File:Palermo_Cathedral_BW_2025-04-29_11-57-44.jpg), Berthold Werner, CC BY-SA 4.0.
- **Cattedrale di San Giusto (Trieste)**: Trieste Cattedrale di San Giusto frontside.jpg (https://commons.wikimedia.org/wiki/File:Trieste_Cattedrale_di_San_Giusto_frontside.jpg), User:MatthiasKabel, CC BY-SA 3.0.
- **Cattedrale di San Martino (Lucca)**: Lucca Cattedrale di San Martino Esterno Facciata & Campanile 2.jpg (https://commons.wikimedia.org/wiki/File:Lucca_Cattedrale_di_San_Martino_Esterno_Facciata_&_Campanile_2.jpg), Zairon, CC BY 4.0.
- **Cattedrale di Trani**: "Die Kathedrale von Trani ist eines der wichtigsten Beispiele der apulischen romanischen Architektur" 08.jpg (https://commons.wikimedia.org/wiki/File:%22Die_Kathedrale_von_Trani_ist_eines_der_wichtigsten_Beispiele_der_apulischen_romanischen_Architektur%22_08.jpg), Holger Uwe Schmitt, CC BY-SA 4.0.
- **Cattolica di Stilo**: Cattolica di Stilo - Province of Reggio Calabria, Italy - 24 Aug. 2003.jpg (https://commons.wikimedia.org/wiki/File:Cattolica_di_Stilo_-_Province_of_Reggio_Calabria,_Italy_-_24_Aug._2003.jpg), Salvatore Migliari, CC BY 3.0.
- **Certosa di Padula**: Aerial image of Certosa di Padula (view from the southeast).jpg (https://commons.wikimedia.org/wiki/File:Aerial_image_of_Certosa_di_Padula_(view_from_the_southeast).jpg), Carsten Steger, CC BY-SA 4.0.
- **Certosa di Pavia**: Certosa di Pavia - facciata -.jpg (https://commons.wikimedia.org/wiki/File:Certosa_di_Pavia_-_facciata_-.jpg), Ugo franchini, CC BY-SA 3.0; Certosa di Pavia - panoramio - cisko66.jpg (https://commons.wikimedia.org/wiki/File:Certosa_di_Pavia_-_panoramio_-_cisko66.jpg), cisko66, CC BY 3.0.
- **Chiesa del Gesù**: Chiesa del Gesù facciata.jpg (https://commons.wikimedia.org/wiki/File:Chiesa_del_Gesù_facciata.jpg), Hugo DK, CC BY-SA 4.0; Church del Gesù from Vittoriano, Rome, Italy.jpg (https://commons.wikimedia.org/wiki/File:Church_del_Gesù_from_Vittoriano,_Rome,_Italy.jpg), Jebulon, CC0.
- **Chiesa di Nostra Signora di Mesumundu**: Siligo - Chiesa di Santa Maria di Mesumundu (01).JPG (https://commons.wikimedia.org/wiki/File:Siligo_-_Chiesa_di_Santa_Maria_di_Mesumundu_(01).JPG), Gianni Careddu, CC BY-SA 4.0.
- **Chiesa di San Biagio (Montepulciano)**: CHIESA DI SAN BIAGIO MONTEPULCIANO.jpg (https://commons.wikimedia.org/wiki/File:CHIESA_DI_SAN_BIAGIO_MONTEPULCIANO.jpg), PROPOLI87, CC BY-SA 4.0.
- **Chiesa di San Cataldo (Palermo)**: San Cataldo (Palermo) 07.jpg (https://commons.wikimedia.org/wiki/File:San_Cataldo_(Palermo)_07.jpg), Derbrauni, CC BY 4.0.
- **Chiesa di Sant'Agnese in Agone**: Sant'Agnese in Agone (Piazza Navona) September 2015-1.jpg (https://commons.wikimedia.org/wiki/File:Sant'Agnese_in_Agone_(Piazza_Navona)_September_2015-1.jpg), Alvesgaspar, CC BY-SA 4.0.
- **Chiesa di Sant'Ivo alla Sapienza**: Sant'Ivo alla Sapienza -Rome.jpg (https://commons.wikimedia.org/wiki/File:Sant'Ivo_alla_Sapienza_-Rome.jpg), Paris Orlando, CC BY-SA 4.0; Sant'ivo alla Sapienza 1.jpg (https://commons.wikimedia.org/wiki/File:Sant'ivo_alla_Sapienza_1.jpg), Hugo DK, CC BY-SA 4.0.
- **Chiesa di Santa Maria della Spina**: Santa Maria della Spina, Pisa, c1230, west front.jpg (https://commons.wikimedia.org/wiki/File:Santa_Maria_della_Spina,_Pisa,_c1230,_west_front.jpg), MenkinAlRire, CC BY-SA 4.0.
- **Chiesa di Santa Maria delle Grazie (Milano)**: Santa Maria delle Grazie (Milan).jpg (https://commons.wikimedia.org/wiki/File:Santa_Maria_delle_Grazie_(Milan).jpg), Yair Haklai, CC BY-SA 4.0; Tribuna di Santa Maria delle Grazie, Donato Bramante, Milano-Italia.jpg (https://commons.wikimedia.org/wiki/File:Tribuna_di_Santa_Maria_delle_Grazie,_Donato_Bramante,_Milano-Italia.jpg), Julian.Schindler, CC0.
- **Cisternone (Livorno)**: Livorno, Cisternone o Gran Conserva.jpg (https://commons.wikimedia.org/wiki/File:Livorno,_Cisternone_o_Gran_Conserva.jpg), Etienne (Li), CC BY-SA 3.0.
- **Colonna Traiana**: Colonne Trajane - Rome (IT62) - 2021-08-25 - 2.jpg (https://commons.wikimedia.org/wiki/File:Colonne_Trajane_-_Rome_(IT62)_-_2021-08-25_-_2.jpg), Chabe01, CC BY-SA 4.0.
- **Complesso della Santissima Trinità**: Chiesa Incompiuta ( Venosa).jpg (https://commons.wikimedia.org/wiki/File:Chiesa_Incompiuta_(_Venosa).jpg), DinaBenedettoFerrandina, CC BY-SA 4.0.
- **Crespi d'Adda**: Castello crespi adda.jpg (https://commons.wikimedia.org/wiki/File:Castello_crespi_adda.jpg), Mercurioblu, CC BY-SA 3.0; Crespi panorama.jpg (https://commons.wikimedia.org/wiki/File:Crespi_panorama.jpg), Luigi Chiesa, CC BY 3.0; Vista di Crespi d'Adda.JPG (https://commons.wikimedia.org/wiki/File:Vista_di_Crespi_d%27Adda.JPG), Dario Crespi, CC BY-SA 3.0.
- **Diga di Santa Giustina**: I ponti.jpg (https://commons.wikimedia.org/wiki/File:I_ponti.jpg), Strion, CC BY-SA 4.0.
- **Duomo di Amalfi**: Amalfi - Duomo di Sant'Andrea.jpg (https://commons.wikimedia.org/wiki/File:Amalfi_-_Duomo_di_Sant%27Andrea.jpg), Luca Aless, CC BY-SA 3.0; Amalfi BW 2013-05-15 11-53-33 DxO.jpg (https://commons.wikimedia.org/wiki/File:Amalfi_BW_2013-05-15_11-53-33_DxO.jpg), Berthold Werner, CC BY-SA 3.0.
- **Duomo di Ancona**: Ancona - Duomo di San Ciriaco - veduta aerea.jpg (https://commons.wikimedia.org/wiki/File:Ancona_-_Duomo_di_San_Ciriaco_-_veduta_aerea.jpg), Anonymous Unknown author, pubblico dominio; Ancona, San Ciriaco SW 2015-09.jpg (https://commons.wikimedia.org/wiki/File:Ancona,_San_Ciriaco_SW_2015-09.jpg), HerrAdams, CC BY-SA 4.0.
- **Duomo di Atri**: Atri - Duomo 01.jpg (https://commons.wikimedia.org/wiki/File:Atri_-_Duomo_01.jpg), Luca Aless, CC BY-SA 4.0.
- **Duomo di Bolzano**: Duomo di bolzano 02.JPG (https://commons.wikimedia.org/wiki/File:Duomo_di_bolzano_02.JPG), sailko, CC BY-SA 3.0.
- **Duomo di Cefalù**: Cefalù veduta maggio 2022 f05.jpg (https://commons.wikimedia.org/wiki/File:Cefalù_veduta_maggio_2022_f05.jpg), Marcok/itwiki, CC BY-SA 4.0.
- **Duomo di Modena**: Duomo di Modena - Modena, Italia - 1 Dicembre 2024 002.jpg (https://commons.wikimedia.org/wiki/File:Duomo_di_Modena_-_Modena,_Italia_-_1_Dicembre_2024_002.jpg), GiorgioGaleotti, CC BY-SA 4.0.
- **Duomo di Monreale**: Monreale Cathedral exterior BW 2012-10-09 10-23-10.jpg (https://commons.wikimedia.org/wiki/File:Monreale_Cathedral_exterior_BW_2012-10-09_10-23-10.jpg), Berthold Werner, CC BY-SA 3.0.
- **Duomo di Monza**: Monza, Duomo.jpg (https://commons.wikimedia.org/wiki/File:Monza,_Duomo.jpg), Giorgio Pallavicini, CC BY-SA 4.0.
- **Duomo di Orvieto**: Orvieto - Veduta dalla Torre del Moro, Duomo.jpg (https://commons.wikimedia.org/wiki/File:Orvieto_-_Veduta_dalla_Torre_del_Moro,_Duomo.jpg), Luca Aless, CC BY-SA 4.0; Orvieto Cathedral - north side.jpg (https://commons.wikimedia.org/wiki/File:Orvieto_Cathedral_-_north_side.jpg), SRP1998, CC BY 4.0.
- **Duomo di Pisa**: Cattedrale, abside. - panoramio.jpg (https://commons.wikimedia.org/wiki/File:Cattedrale,_abside._-_panoramio.jpg), Carlo Pelagalli, CC BY-SA 3.0.
- **Duomo di San Giorgio (Modica)**: DuomoSanGiorgioModica.jpg (https://commons.wikimedia.org/wiki/File:DuomoSanGiorgioModica.jpg), Gameworks, CC BY-SA 4.0.
- **Duomo di Siena**: Duomo di Siena (02296p).jpg (https://commons.wikimedia.org/wiki/File:Duomo_di_Siena_(02296p).jpg), Rhododendrites, CC BY-SA 4.0.
- **Duomo di Siracusa**: Syrakus BW 2012-10-06 14-43-38.JPG (https://commons.wikimedia.org/wiki/File:Syrakus_BW_2012-10-06_14-43-38.JPG), Berthold Werner, CC BY-SA 3.0.
- **Duomo di Torino**: Turin Cathedral facade, bell tower, and Chapel of the Holy Shroud dome.jpg (https://commons.wikimedia.org/wiki/File:Turin_Cathedral_facade,_bell_tower,_and_Chapel_of_the_Holy_Shroud_dome.jpg), ΣΙΤ, CC BY-SA 4.0.
- **Duomo di Trento**: Trento Cattedrale San Vigilio Vescovo Nordseite 1.jpg (https://commons.wikimedia.org/wiki/File:Trento_Cattedrale_San_Vigilio_Vescovo_Nordseite_1.jpg), Zairon, CC BY-SA 4.0; Trento, cattedrale di San Vigilio 2.jpg (https://commons.wikimedia.org/wiki/File:Trento,_cattedrale_di_San_Vigilio_2.jpg), Syrio, CC BY-SA 4.0.
- **Faro della Vittoria (Trieste)**: Trieste - Faro della Vittoria 006.jpg (https://commons.wikimedia.org/wiki/File:Trieste_-_Faro_della_Vittoria_006.jpg), Original uploader was Tiesse at it.wikipedia, pubblico dominio.
- **Faro di Capo Santa Maria di Leuca**: Faro di Santa Maria di Leuca 01.jpg (https://commons.wikimedia.org/wiki/File:Faro_di_Santa_Maria_di_Leuca_01.jpg), Bernard Gagnon, CC0; Santa Maria di Leuca Faro-3179.jpg (https://commons.wikimedia.org/wiki/File:Santa_Maria_di_Leuca_Faro-3179.jpg), Isiwal, CC BY-SA 4.0.
- **Fontana Fraterna**: Isernia, fontana fraterna, riassemblata del 1853 da frammenti tre-quattrocenteschi di due fontane, 01.jpg (https://commons.wikimedia.org/wiki/File:Isernia,_fontana_fraterna,_riassemblata_del_1853_da_frammenti_tre-quattrocenteschi_di_due_fontane,_01.jpg), Sailko, CC BY 3.0.
- **Fontana Maggiore**: Fontana Maggiore (Perugia).jpg (https://commons.wikimedia.org/wiki/File:Fontana_Maggiore_(Perugia).jpg), Livioandronico2013, CC BY-SA 4.0; Fontana Maggiore - Piazza IV Novembre 01.jpg (https://commons.wikimedia.org/wiki/File:Fontana_Maggiore_-_Piazza_IV_Novembre_01.jpg), Claudioas, CC BY-SA 3.0.
- **Fontana dei Quattro Fiumi**: Obelisco Fontana dei Fiumi Piazza Navona Roma.jpg (https://commons.wikimedia.org/wiki/File:Obelisco_Fontana_dei_Fiumi_Piazza_Navona_Roma.jpg), Wolfgang Moroder, CC BY-SA 3.0.
- **Fontana delle 99 cannelle**: L'Aquila - Fontana delle 99 cannelle - Marcok 2024-04-19 001.jpg (https://commons.wikimedia.org/wiki/File:L%27Aquila_-_Fontana_delle_99_cannelle_-_Marcok_2024-04-19_001.jpg), Marcok, CC BY-SA 4.0.
- **Fontana di Trevi**: Trevi Fountain - Roma.jpg (https://commons.wikimedia.org/wiki/File:Trevi_Fountain_-_Roma.jpg), NikonZ7II, CC BY-SA 4.0.
- **Forte di Bard**: Forte di Bard-DSCF8332.JPG (https://commons.wikimedia.org/wiki/File:Forte_di_Bard-DSCF8332.JPG), Twice25, CC BY 2.5.
- **Forte di Fenestrelle**: Fenestrelle - Forte di Fenestrelle - 2024-09-02 16-57-15 001.jpg (https://commons.wikimedia.org/wiki/File:Fenestrelle_-_Forte_di_Fenestrelle_-_2024-09-02_16-57-15_001.jpg), Colombo Nicola, CC BY-SA 4.0.
- **Forte di Fortezza**: Franzensfeste am Brenner - Obere Feste Aug 2026 1.jpg (https://commons.wikimedia.org/wiki/File:Franzensfeste_am_Brenner_-_Obere_Feste_Aug_2026_1.jpg), Kasa Fue, CC BY-SA 4.0.
- **Forte di San Leo**: Panoramica fortezza di San Leo.jpg (https://commons.wikimedia.org/wiki/File:Panoramica_fortezza_di_San_Leo.jpg), Roberto Gelmetti, CC BY-SA 4.0; San Leo e la sua Rocca.jpg (https://commons.wikimedia.org/wiki/File:San_Leo_e_la_sua_Rocca.jpg), Carlo grifone, CC BY-SA 4.0.
- **Forte spagnolo**: Forte spagnolo AQ.JPG (https://commons.wikimedia.org/wiki/File:Forte_spagnolo_AQ.JPG), Michele Modica, pubblico dominio.
- **Galleria Vittorio Emanuele II**: Veduta della Galleria Vittorio Emanuele II da piazza del Duomo, Milano.jpg (https://commons.wikimedia.org/wiki/File:Veduta_della_Galleria_Vittorio_Emanuele_II_da_piazza_del_Duomo,_Milano.jpg), Paolobon140, CC BY-SA 4.0.
- **Galleria degli Uffizi**: Firenze, loggia dei lanzi (2020) 01.jpg (https://commons.wikimedia.org/wiki/File:Firenze,_loggia_dei_lanzi_(2020)_01.jpg), Francesco Bini, CC BY-SA 4.0; Florence, Italy - panoramio (125).jpg (https://commons.wikimedia.org/wiki/File:Florence,_Italy_-_panoramio_(125).jpg), Arek N., CC BY-SA 3.0.
- **Gran Teatro La Fenice**: Teatro La Fenice (Venice) - Facade.jpg (https://commons.wikimedia.org/wiki/File:Teatro_La_Fenice_(Venice)_-_Facade.jpg), Didier Descouens, CC BY-SA 4.0.
- **La Zisa**: La Zisa (Palermo)-msu-1093.jpg (https://commons.wikimedia.org/wiki/File:La_Zisa_(Palermo)-msu-1093.jpg), Matthias Süßen, CC BY-SA 4.0.
- **Lanterna di Genova**: Genova - La Lanterna.JPG (https://commons.wikimedia.org/wiki/File:Genova_-_La_Lanterna.JPG), Theego76, CC BY-SA 4.0.
- **Lazzaretto di Ancona**: 0420025141 - Mole Vanvitelliana (Lazzaretto) - Ancona (Italy).jpg (https://commons.wikimedia.org/wiki/File:0420025141_-_Mole_Vanvitelliana_(Lazzaretto)_-_Ancona_(Italy).jpg), Davide Toccaceli, CC BY-SA 4.0.
- **Lingotto (comprensorio)**: Lhéliport du Lingotto (Turin) (2860291485).jpg (https://commons.wikimedia.org/wiki/File:Lhéliport_du_Lingotto_(Turin)_(2860291485).jpg), Jean-Pierre Dalbéra from Paris, France, CC BY 2.0.
- **Loggia della Signoria**: Firenze, loggia dei lanzi (2020) 01.jpg (https://commons.wikimedia.org/wiki/File:Firenze,_loggia_dei_lanzi_(2020)_01.jpg), Francesco Bini, CC BY-SA 4.0.
- **MOSE**: Control de mareas en la laguna.jpg (https://commons.wikimedia.org/wiki/File:Control_de_mareas_en_la_laguna.jpg), Alfredobi, pubblico dominio.
- **MUSE (museo)**: MuSe esterno 1.JPG (https://commons.wikimedia.org/wiki/File:MuSe_esterno_1.JPG), Libens libenter, CC BY-SA 3.0.
- **Mausoleo di Augusto**: Mausoleo di Augusto 16.jpg (https://commons.wikimedia.org/wiki/File:Mausoleo_di_Augusto_16.jpg), Hugo DK, CC BY-SA 4.0.
- **Mausoleo di Galla Placidia**: Mausoleo di Galla Placidia da ovest.jpg (https://commons.wikimedia.org/wiki/File:Mausoleo_di_Galla_Placidia_da_ovest.jpg), Congolandia.g, CC BY-SA 4.0.
- **Mausoleo di Teodorico**: Ravenna - Mausoleo di Teodorico - 2025-09-11 10-45-49 001.jpg (https://commons.wikimedia.org/wiki/File:Ravenna_-_Mausoleo_di_Teodorico_-_2025-09-11_10-45-49_001.jpg), Redrumstudio, CC BY-SA 4.0.
- **Memoriale Brion**: Altivole - Tomba Brion - 2024-09-28 20-27-56 021.jpg (https://commons.wikimedia.org/wiki/File:Altivole_-_Tomba_Brion_-_2024-09-28_20-27-56_021.jpg), Viaggiamocela, CC BY-SA 4.0.
- **Mercati di Traiano**: Mercati di Traiano - Roma.jpg (https://commons.wikimedia.org/wiki/File:Mercati_di_Traiano_-_Roma.jpg), NikonZ7II, CC BY-SA 4.0.
- **Metaponto (sito archeologico)**: Metapontum theater AvL.JPG (https://commons.wikimedia.org/wiki/File:Metapontum_theater_AvL.JPG), AlexanderVanLoon, CC BY-SA 3.0; Resti di colonne complesso archeologico metaponto.jpg (https://commons.wikimedia.org/wiki/File:Resti_di_colonne_complesso_archeologico_metaponto.jpg), Manuele Dellanave, CC BY-SA 4.0.
- **Mole Antonelliana**: Turin. The Mole Antonelliana, section as of 1973 2009 - Touring Club Italiano GR Torino-0246.tif (https://commons.wikimedia.org/wiki/File:Turin._The_Mole_Antonelliana,_section_as_of_1973_2009_-_Touring_Club_Italiano_GR_Torino-0246.tif), Touring Club Italiano, CC BY-SA 4.0.
- **Monastero di Sabiona**: Kloster Säben msu 2018 -7867.jpg (https://commons.wikimedia.org/wiki/File:Kloster_Säben_msu_2018_-7867.jpg), User:Matthias Süßen, CC BY-SA 4.0; Kloster Säben, east view 20250804 1.jpg (https://commons.wikimedia.org/wiki/File:Kloster_Säben,_east_view_20250804_1.jpg), DXR, CC BY-SA 4.0.
- **Monteriggioni**: Aerial image of Monteriggioni (view from the east).jpg (https://commons.wikimedia.org/wiki/File:Aerial_image_of_Monteriggioni_(view_from_the_east).jpg), Carsten Steger, CC BY-SA 4.0.
- **Mura aureliane**: L06 883e Porta San Sebastiano.jpg (https://commons.wikimedia.org/wiki/File:L06_883e_Porta_San_Sebastiano.jpg), Falk2, CC BY-SA 4.0.
- **Necropoli della Banditaccia**: Cerveteri, tumulo II, 01.jpg (https://commons.wikimedia.org/wiki/File:Cerveteri,_tumulo_II,_01.jpg), Sailko, CC BY 3.0.
- **Ostia (città antica)**: Ostia Antica..JPG (https://commons.wikimedia.org/wiki/File:Ostia_Antica..JPG), Livioandronico2013, CC BY-SA 3.0.
- **Palazzetto dello Sport (Roma)**: Palazzetto Nervi.tif (https://commons.wikimedia.org/wiki/File:Palazzetto_Nervi.tif), MaT12Vi, CC BY-SA 4.0.
- **Palazzina di caccia di Stupinigi**: Nichelino Palazzina di Caccia di Stupinigi Esterno 09.jpg (https://commons.wikimedia.org/wiki/File:Nichelino_Palazzina_di_Caccia_di_Stupinigi_Esterno_09.jpg), Zairon, CC BY-SA 4.0.
- **Palazzo Borromeo (Isola Bella)**: Isola Bella (11).JPG (https://commons.wikimedia.org/wiki/File:Isola_Bella_(11).JPG), JoJan, CC BY 3.0; Isola Bella Palazzo Borromeo da Baveno.JPG (https://commons.wikimedia.org/wiki/File:Isola_Bella_Palazzo_Borromeo_da_Baveno.JPG), Torsade de Pointes, CC0.
- **Palazzo Carignano**: Palazzo Carignano (Turin) facade.jpg (https://commons.wikimedia.org/wiki/File:Palazzo_Carignano_(Turin)_facade.jpg), autore non indicato, CC BY 3.0; Palazzo Carignano - back.jpg (https://commons.wikimedia.org/wiki/File:Palazzo_Carignano_-_back.jpg), Anassagora, CC BY 3.0.
- **Palazzo Contarini del Bovolo**: Scala Contarini del Bovolo (Venice).jpg (https://commons.wikimedia.org/wiki/File:Scala_Contarini_del_Bovolo_(Venice).jpg), Didier Descouens, CC BY-SA 4.0.
- **Palazzo Ducale (Mantova)**: Mantova-Castel San Giorgio.jpg (https://commons.wikimedia.org/wiki/File:Mantova-Castel_San_Giorgio.jpg), Massimo Telò, CC BY-SA 3.0; Mantua2 BMK.jpg (https://commons.wikimedia.org/wiki/File:Mantua2_BMK.jpg), User:BMK, CC BY-SA 2.0 de.
- **Palazzo Ducale (Urbino)**: Palazzo Ducale (Urbino).jpg (https://commons.wikimedia.org/wiki/File:Palazzo_Ducale_(Urbino).jpg), NikonZ7II, CC BY-SA 4.0.
- **Palazzo Ducale (Venezia)**: (Venice) Doge's Palace facing the sea.jpg (https://commons.wikimedia.org/wiki/File:(Venice)_Doge%27s_Palace_facing_the_sea.jpg), Didier Descouens, CC BY-SA 4.0.
- **Palazzo Farnese (Caprarola)**: Palazzo Farnese (Caprarola).jpg (https://commons.wikimedia.org/wiki/File:Palazzo_Farnese_(Caprarola).jpg), Livioandronico2013, CC BY-SA 4.0.
- **Palazzo Madama e Casaforte degli Acaja**: P1160919 (2) vista di palazzo Madama e castello Acaia.jpg (https://commons.wikimedia.org/wiki/File:P1160919_(2)_vista_di_palazzo_Madama_e_castello_Acaia.jpg), G.gio, CC BY-SA 4.0; Palazzo Madama retro.JPG (https://commons.wikimedia.org/wiki/File:Palazzo_Madama_retro.JPG), St. Miriam, CC BY-SA 3.0.
- **Palazzo Medici Riccardi**: Firenze - Florence - Via Camillo Cavour - View SW on Palazzo Medici Riccardi 1460.jpg (https://commons.wikimedia.org/wiki/File:Firenze_-_Florence_-_Via_Camillo_Cavour_-_View_SW_on_Palazzo_Medici_Riccardi_1460.jpg), Txllxt TxllxT, CC BY-SA 4.0; Palazzo medici riccardi 33 Sailko adj.JPG (https://commons.wikimedia.org/wiki/File:Palazzo_medici_riccardi_33_Sailko_adj.JPG), sailko, CC BY 2.5.
- **Palazzo Pitti**: Palazzo Pitti panorama Sep 2017.jpg (https://commons.wikimedia.org/wiki/File:Palazzo_Pitti_panorama_Sep_2017.jpg), ScareCriterion12, CC BY-SA 4.0.
- **Palazzo Pubblico (Siena)**: 03 Palazzo Pubblico Torre del Mangia Siena.jpg (https://commons.wikimedia.org/wiki/File:03_Palazzo_Pubblico_Torre_del_Mangia_Siena.jpg), Myrabella, CC BY-SA 3.0.
- **Palazzo Reale (Napoli)**: Facciata del Palazzo Reale, Napoli.jpg (https://commons.wikimedia.org/wiki/File:Facciata_del_Palazzo_Reale,_Napoli.jpg), Evvemoscia, CC BY-SA 4.0.
- **Palazzo Reale (Torino)**: Torino - Palazzo Reale - 1.jpg (https://commons.wikimedia.org/wiki/File:Torino_-_Palazzo_Reale_-_1.jpg), Benjamin Smith, CC BY-SA 4.0.
- **Palazzo Rosso (Genova)**: Palazzo rosso 00.JPG (https://commons.wikimedia.org/wiki/File:Palazzo_rosso_00.JPG), sailko, CC BY-SA 3.0.
- **Palazzo Rucellai**: Palazzo Rucellai 2018.jpg (https://commons.wikimedia.org/wiki/File:Palazzo_Rucellai_2018.jpg), M-i-k-e-v, CC BY-SA 4.0; Via della Vigna Nuova 18, palazzo rucellai, 02,0.jpg (https://commons.wikimedia.org/wiki/File:Via_della_Vigna_Nuova_18,_palazzo_rucellai,_02,0.jpg), Francesco Bini, CC BY-SA 4.0.
- **Palazzo Strozzi**: Florence, Palazzo Strozzi, North and West facade, Benedetto da Maiano, 1489-1538.jpg (https://commons.wikimedia.org/wiki/File:Florence,_Palazzo_Strozzi,_North_and_West_facade,_Benedetto_da_Maiano,_1489-1538.jpg), MenkinAlRire, CC BY-SA 4.0.
- **Palazzo Te**: Mantova 104.jpg (https://commons.wikimedia.org/wiki/File:Mantova_104.jpg), FrDr, CC BY-SA 4.0; Mantova Palazzo Te Esedra 4.jpg (https://commons.wikimedia.org/wiki/File:Mantova_Palazzo_Te_Esedra_4.jpg), Zairon, CC BY-SA 4.0.
- **Palazzo Vecchio**: Piazza della signoria, palazzo vecchio, veduta 01.jpg (https://commons.wikimedia.org/wiki/File:Piazza_della_signoria,_palazzo_vecchio,_veduta_01.jpg), Francesco Bini, CC BY-SA 4.0.
- **Palazzo dei Consoli**: Gubbio Palazzo dei Consoli z01.jpg (https://commons.wikimedia.org/wiki/File:Gubbio_Palazzo_dei_Consoli_z01.jpg), Zyance, CC BY-SA 2.5; Palazzo dei Consoli,Gubbio.jpg (https://commons.wikimedia.org/wiki/File:Palazzo_dei_Consoli,Gubbio.jpg), Livioandronico2013, CC BY-SA 4.0.
- **Palazzo dei Diamanti**: Ferrara, palazzo dei Diamanti (01).jpg (https://commons.wikimedia.org/wiki/File:Ferrara,_palazzo_dei_Diamanti_(01).jpg), Gianni Careddu, CC BY-SA 4.0.
- **Palazzo dei Normanni**: Palerme-Palazzo Reale- Place du Parlement.jpg (https://commons.wikimedia.org/wiki/File:Palerme-Palazzo_Reale-_Place_du_Parlement.jpg), Colsu, CC BY-SA 4.0; Palermo - Palazzo dei Normanni - 2025-09-24 22-30-47 001.jpg (https://commons.wikimedia.org/wiki/File:Palermo_-_Palazzo_dei_Normanni_-_2025-09-24_22-30-47_001.jpg), TeKappa, CC BY-SA 4.0.
- **Palazzo dei Papi (Viterbo)**: Viterbo Palazzo dei Papi.jpg (https://commons.wikimedia.org/wiki/File:Viterbo_Palazzo_dei_Papi.jpg), Usareo, CC BY-SA 4.0.
- **Palazzo dei Priori (Perugia)**: IMG 0678 - Perugia - Piazza IV novembre - Foto G. Dall'Orto - 5 ago 2006 - 02.jpg (https://commons.wikimedia.org/wiki/File:IMG_0678_-_Perugia_-_Piazza_IV_novembre_-_Foto_G._Dall%27Orto_-_5_ago_2006_-_02.jpg), G.dallorto, CC BY-SA 2.5 it; Palacio de los Priores, Perugia, Italia, 2022-09-20, DD 16.jpg (https://commons.wikimedia.org/wiki/File:Palacio_de_los_Priores,_Perugia,_Italia,_2022-09-20,_DD_16.jpg), Diego Delso, CC BY-SA 4.0.
- **Palazzo del Lavoro**: Palazzo del Lavoro.JPG (https://commons.wikimedia.org/wiki/File:Palazzo_del_Lavoro.JPG), Pmk58, CC BY-SA 4.0.
- **Palazzo del Quirinale**: Quirinale da Torre delle Milizie.JPG (https://commons.wikimedia.org/wiki/File:Quirinale_da_Torre_delle_Milizie.JPG), Leoman3000 at Italian Wikipedia, CC BY-SA 3.0; Quirinale palazzo e obelisco con dioscuri Roma.jpg (https://commons.wikimedia.org/wiki/File:Quirinale_palazzo_e_obelisco_con_dioscuri_Roma.jpg), Wolfgang Moroder, CC BY-SA 3.0.
- **Palazzo della Ragione (Padova)**: Padova, Palazzo della Ragione (1).jpg (https://commons.wikimedia.org/wiki/File:Padova,_Palazzo_della_Ragione_(1).jpg), Palickap, CC BY-SA 4.0.
- **Piazza di Spagna**: Barcaccia e scalinata.jpg (https://commons.wikimedia.org/wiki/File:Barcaccia_e_scalinata.jpg), WikiRomaWiki, CC BY-SA 4.0; Scalinata della Trinità dei Monti.jpg (https://commons.wikimedia.org/wiki/File:Scalinata_della_Trinità_dei_Monti.jpg), Hugo DK, CC BY-SA 4.0.
- **Pompei (città antica)**: Aerial image of Pompeii and Mount Vesuvius (view from the southeast).jpg (https://commons.wikimedia.org/wiki/File:Aerial_image_of_Pompeii_and_Mount_Vesuvius_(view_from_the_southeast).jpg), Carsten Steger, CC BY-SA 4.0.
- **Ponte Pietra**: Ponte Pietra - lato a valle.jpg (https://commons.wikimedia.org/wiki/File:Ponte_Pietra_-_lato_a_valle.jpg), Ugo franchini at Italian Wikipedia, CC BY-SA 3.0.
- **Ponte San Michele**: Pont de Paderno sur l'Adda ou pont San Michele en Lombardie.jpg (https://commons.wikimedia.org/wiki/File:Pont_de_Paderno_sur_l%27Adda_ou_pont_San_Michele_en_Lombardie.jpg), Jean1170, CC BY-SA 4.0; Ponte San Michele Paderno D'Adda.jpg (https://commons.wikimedia.org/wiki/File:Ponte_San_Michele_Paderno_D%27Adda.jpg), Flanker ITA, CC BY 2.0.
- **Ponte Sant'Angelo**: Ponte Sant'Angelo in Rome (13).jpg (https://commons.wikimedia.org/wiki/File:Ponte_Sant'Angelo_in_Rome_(13).jpg), Krzysztof Golik, CC BY-SA 4.0.
- **Ponte Vecchio (Bassano del Grappa)**: Ponte degli Alpini Bassano del Grappa 2007.jpg (https://commons.wikimedia.org/wiki/File:Ponte_degli_Alpini_Bassano_del_Grappa_2007.jpg), Patrick Denker from Athens, GA, CC BY 2.0.
- **Ponte dei Sospiri**: Antonio Contin - Ponte dei sospiri (Venice).jpg (https://commons.wikimedia.org/wiki/File:Antonio_Contin_-_Ponte_dei_sospiri_(Venice).jpg), Didier Descouens, CC BY-SA 4.0.
- **Ponte dei Trepponti**: Trepponti -- Comacchio -.jpg (https://commons.wikimedia.org/wiki/File:Trepponti_--_Comacchio_-.jpg), Vanni Lazzari, CC BY-SA 4.0.
- **Ponte del Diavolo (Lanzo Torinese)**: Lanzo Torinese Ponte del Diavolo Lato Ovest 04.jpg (https://commons.wikimedia.org/wiki/File:Lanzo_Torinese_Ponte_del_Diavolo_Lato_Ovest_04.jpg), Zairon, CC BY-SA 4.0.
- **Ponte dell'Ammiraglio**: Ponte dell'Ammiraglio (Palermo)-msu-0642.jpg (https://commons.wikimedia.org/wiki/File:Ponte_dell%27Ammiraglio_(Palermo)-msu-0642.jpg), Matthias Süßen, CC BY-SA 4.0.
- **Ponte delle Torri**: Ponte delle Torri 2016.jpg (https://commons.wikimedia.org/wiki/File:Ponte_delle_Torri_2016.jpg), Wittylama, CC BY-SA 4.0.
- **Ponte di San Francesco di Paola**: Ponte Girevole (Taranto) 2015.jpg (https://commons.wikimedia.org/wiki/File:Ponte_Girevole_(Taranto)_2015.jpg), Livioandronico2013, CC BY-SA 4.0.
- **Ponte romano di Solestà**: Cammino Francescano della Marca, Ascoli Piceno, Ponte Romano di Solestà 02.jpg (https://commons.wikimedia.org/wiki/File:Cammino_Francescano_della_Marca,_Ascoli_Piceno,_Ponte_Romano_di_Solest%C3%A0_02.jpg), Mongolo1984, CC BY-SA 4.0.
- **Ponte sul Basento**: Ponte Musmeci 2.jpg (https://commons.wikimedia.org/wiki/File:Ponte_Musmeci_2.jpg), autore non indicato, CC BY-SA 3.0.
- **Ponte visconteo di Valeggio**: Borghetto (Vallegio sul Mincio), the Visconti bridge.JPG (https://commons.wikimedia.org/wiki/File:Borghetto_(Vallegio_sul_Mincio),_the_Visconti_bridge.JPG), Dguendel, CC BY 3.0.
- **Porta Maggiore**: Porta Maggiore (Roma).jpg (https://commons.wikimedia.org/wiki/File:Porta_Maggiore_(Roma).jpg), NikonZ7II, CC BY-SA 4.0.
- **Porta Palatina**: Turin Roman palatine towers 22-3-22.jpg (https://commons.wikimedia.org/wiki/File:Turin_Roman_palatine_towers_22-3-22.jpg), Jeanne Griffin, CC BY-SA 4.0.
- **Porta Pretoriana (Aosta)**: Aosta Porta Pretoria 01.JPG (https://commons.wikimedia.org/wiki/File:Aosta_Porta_Pretoria_01.JPG), Laurom, pubblico dominio; Porta Pretoria Aosta.jpg (https://commons.wikimedia.org/wiki/File:Porta_Pretoria_Aosta.jpg), Ezio Dellosta, CC BY-SA 4.0.
- **Porta Soprana**: Porta Soprana (Genova) 05.jpg (https://commons.wikimedia.org/wiki/File:Porta_Soprana_(Genova)_05.jpg), Mongolo1984, CC BY-SA 4.0.
- **Porto Flavia**: 27 Nahaufnahme-Hafen-Porto-Flavia-Iglesias-Sardinien-Italien.jpg (https://commons.wikimedia.org/wiki/File:27_Nahaufnahme-Hafen-Porto-Flavia-Iglesias-Sardinien-Italien.jpg), DeeJay05, CC BY-SA 4.0; Porto Flavia Iglesias.jpg (https://commons.wikimedia.org/wiki/File:Porto_Flavia_Iglesias.jpg), noname, CC BY 3.0.
- **Reggia di Venaria Reale**: Reggia di Venaria Reale - Belvedere e Padiglione Garove.jpg (https://commons.wikimedia.org/wiki/File:Reggia_di_Venaria_Reale_-_Belvedere_e_Padiglione_Garove.jpg), User:Fredericks, pubblico dominio.
- **Rocca Albornoziana (Spoleto)**: Rocca Albornoziana.JPG (https://commons.wikimedia.org/wiki/File:Rocca_Albornoziana.JPG), Livioandronico2013, CC BY-SA 3.0.
- **Rocca Roveresca (Mondavio)**: Rocca Roveresca (70950).jpg (https://commons.wikimedia.org/wiki/File:Rocca_Roveresca_(70950).jpg), Accurimbono, CC BY-SA 4.0.
- **Rocchetta Mattei**: Rocchetta Mattei ,.jpg (https://commons.wikimedia.org/wiki/File:Rocchetta_Mattei_,.jpg), Aneta Malinowska ART, CC BY-SA 4.0.
- **Sacra di San Michele**: La Sacra ammantata dalla neve.jpg (https://commons.wikimedia.org/wiki/File:La_Sacra_ammantata_dalla_neve.jpg), Elio Pallard, CC BY-SA 4.0.
- **Sacrario militare di Redipuglia**: Mountain of the Dead (III) (26365843578).jpg (https://commons.wikimedia.org/wiki/File:Mountain_of_the_Dead_(III)_(26365843578).jpg), Andreas Manessinger, CC BY-SA 2.0; Redipuglia war memorial Sept 2026.jpg (https://commons.wikimedia.org/wiki/File:Redipuglia_war_memorial_Sept_2026.jpg), Kasa Fue, CC BY-SA 4.0.
- **San Gimignano**: 1 Aerial pano san gimignano (2)a.jpg (https://commons.wikimedia.org/wiki/File:1_Aerial_pano_san_gimignano_(2)a.jpg), Chensiyuan, CC BY-SA 4.0.
- **Santuario della Fortuna Primigenia**: Palais Barberini de Palestrina.JPG (https://commons.wikimedia.org/wiki/File:Palais_Barberini_de_Palestrina.JPG), LPLT, CC BY-SA 3.0.
- **Santuario della Madonna di San Luca**: Santuario Madonna di San Luca.jpg (https://commons.wikimedia.org/wiki/File:Santuario_Madonna_di_San_Luca.jpg), Michelangelo Bucci from Cesena, Italy, CC BY 2.0.
- **Santuario di San Michele Arcangelo**: Monte Sant'Angelo-Basilika01.jpg (https://commons.wikimedia.org/wiki/File:Monte_Sant%27Angelo-Basilika01.jpg), User:Nikater, CC BY-SA 3.0; Montesantangelo0002.jpg (https://commons.wikimedia.org/wiki/File:Montesantangelo0002.jpg), Idéfix~commonswiki, CC BY-SA 3.0.
- **Santuario di Santa Maria dell'Isola**: Santa Maria dell'Isola - Tropea - Italy 2015.JPG (https://commons.wikimedia.org/wiki/File:Santa_Maria_dell%27Isola_-_Tropea_-_Italy_2015.JPG), José Luiz, CC BY-SA 4.0; Tropea - Santa Maria dell'Isola - 1.jpg (https://commons.wikimedia.org/wiki/File:Tropea_-_Santa_Maria_dell%27Isola_-_1.jpg), Benjamin Smith, CC BY-SA 4.0.
- **Santuario italico di Pietrabbondante**: Teatro-Pietrabbondante.jpg (https://commons.wikimedia.org/wiki/File:Teatro-Pietrabbondante.jpg), Pietro, CC BY-SA 3.0.
- **Santuario mariano di Monte Grisa**: Santuario Mariano di Monte Grisa - Trieste, Italia - 15 Aprile 2022.jpg (https://commons.wikimedia.org/wiki/File:Santuario_Mariano_di_Monte_Grisa_-_Trieste,_Italia_-_15_Aprile_2022.jpg), GiorgioGaleotti, CC BY-SA 4.0.
- **Santuario nuragico di Santa Cristina**: S.Cristina (Oristano) Pozzo sacro.JPG (https://commons.wikimedia.org/wiki/File:S.Cristina_(Oristano)_Pozzo_sacro.JPG), Adriano, CC BY-SA 2.5.
- **Sassi di Matera**: A panorama at Matera 01.jpg (https://commons.wikimedia.org/wiki/File:A_panorama_at_Matera_01.jpg), Maksimsokolov, CC BY-SA 4.0.
- **Scalinata di Santa Maria del Monte**: Scalinata di Santa Maria del Monte.jpg (https://commons.wikimedia.org/wiki/File:Scalinata_di_Santa_Maria_del_Monte.jpg), Antonino Faro, CC BY-SA 4.0.
- **Scavi archeologici di Ercolano**: Antigua ciudad de Herculano, Italia, 2023-03-27, DD 135-138 PAN.jpg (https://commons.wikimedia.org/wiki/File:Antigua_ciudad_de_Herculano,_Italia,_2023-03-27,_DD_135-138_PAN.jpg), Diego Delso, CC BY-SA 4.0; View from above Herculaneum in 2015.jpg (https://commons.wikimedia.org/wiki/File:View_from_above_Herculaneum_in_2015.jpg), Inarajin, CC0.
- **Segesta**: Segesta AncientGreekTemple 0932.jpg (https://commons.wikimedia.org/wiki/File:Segesta_AncientGreekTemple_0932.jpg), Ludvig14, CC BY-SA 4.0.
- **Selinunte**: Temples E and F, Selinunte sel12.jpg (https://commons.wikimedia.org/wiki/File:Temples_E_and_F,_Selinunte_sel12.jpg), Michael Gunther, CC BY-SA 4.0.
- **Sferisterio di Macerata**: Macerata - Sferisterio.jpg (https://commons.wikimedia.org/wiki/File:Macerata_-_Sferisterio.jpg), Paulacastelli, CC BY-SA 4.0.
- **Skyway Monte Bianco**: Helbronner cable car station.jpg (https://commons.wikimedia.org/wiki/File:Helbronner_cable_car_station.jpg), Tiia Monto, CC BY-SA 3.0; Punta Helbronner, Skyway Mont Blanc, (3.466 m asl), Aosta Valley, Italy.jpg (https://commons.wikimedia.org/wiki/File:Punta_Helbronner,_Skyway_Mont_Blanc,_(3.466_m_asl),_Aosta_Valley,_Italy.jpg), Naturpuur, CC BY 4.0.
- **Spedale degli Innocenti**: Spedale innocenti, veduta 01.JPG (https://commons.wikimedia.org/wiki/File:Spedale_innocenti,_veduta_01.JPG), sailko, CC BY-SA 3.0.
- **Stadio Giuseppe Meazza**: Angolo Nord stadio San Siro.jpg (https://commons.wikimedia.org/wiki/File:Angolo_Nord_stadio_San_Siro.jpg), Boris Paladino, CC BY-SA 4.0.
- **Stazione di Firenze Santa Maria Novella**: Florence, Santa Maria Novella railway station, Gruppo Toscano, 1934 2.jpg (https://commons.wikimedia.org/wiki/File:Florence,_Santa_Maria_Novella_railway_station,_Gruppo_Toscano,_1934_2.jpg), MenkinAlRire, CC BY-SA 4.0.
- **Stazione di Milano Centrale**: Milan CentralStation 016 4294.jpg (https://commons.wikimedia.org/wiki/File:Milan_CentralStation_016_4294.jpg), Ludvig14, CC BY-SA 4.0.
- **Stazione di Reggio Emilia AV Mediopadana**: Stazione AV Mediopadana di Reggio Emilia.jpg (https://commons.wikimedia.org/wiki/File:Stazione_AV_Mediopadana_di_Reggio_Emilia.jpg), Mannafly, CC BY-SA 3.0.
- **Stazione di Roma Termini**: Piazzadeicinquecento.jpg (https://commons.wikimedia.org/wiki/File:Piazzadeicinquecento.jpg), Markos90, CC BY-SA 3.0.
- **Teatro Massimo Vittorio Emanuele**: Teatro Massimo facciata.jpg (https://commons.wikimedia.org/wiki/File:Teatro_Massimo_facciata.jpg), Stendhal55, CC BY-SA 4.0.
- **Teatro Olimpico**: Interior of Teatro Olimpico (Vicenza) scena .jpg (https://commons.wikimedia.org/wiki/File:Interior_of_Teatro_Olimpico_(Vicenza)_scena_.jpg), Didier Descouens, CC BY-SA 4.0.
- **Teatro alla Scala**: 20110725 Milano La Scala 5507.jpg (https://commons.wikimedia.org/wiki/File:20110725_Milano_La_Scala_5507.jpg), Jakub Hałun, CC BY-SA 4.0; Exterior Teatro Alla Scala high quality 01.jpg (https://commons.wikimedia.org/wiki/File:Exterior_Teatro_Alla_Scala_high_quality_01.jpg), John Picken, CC BY 2.0.
- **Teatro antico di Taormina**: Teatro di Taormina.JPG (https://commons.wikimedia.org/wiki/File:Teatro_di_Taormina.JPG), Maroichi, CC BY-SA 3.0.
- **Teatro di Marcello**: Teatro di Marcello intero.jpg (https://commons.wikimedia.org/wiki/File:Teatro_di_Marcello_intero.jpg), Fiat 500e, CC BY-SA 4.0.
- **Teatro di San Carlo**: Teatro San Carlo (Naples)-exterior.jpg (https://commons.wikimedia.org/wiki/File:Teatro_San_Carlo_(Naples)-exterior.jpg), Yair Haklai, CC BY-SA 4.0.
- **Teatro greco di Siracusa**: Teatro greco di Siracusa - aerea.jpg (https://commons.wikimedia.org/wiki/File:Teatro_greco_di_Siracusa_-_aerea.jpg), fotovideomike from Italia (Michele Ponzio, @michele_ponzio ), CC BY-SA 2.0.
- **Teatro romano di Aosta**: Roman theatre Aosta-6.jpg (https://commons.wikimedia.org/wiki/File:Roman_theatre_Aosta-6.jpg), Rufus46, CC BY-SA 4.0.
- **Tempio Canoviano**: Facade of Tempio Canoviano - Possagno - Province of Treviso, Veneto, Italy - 28 Dec. 2014.jpg (https://commons.wikimedia.org/wiki/File:Facade_of_Tempio_Canoviano_-_Possagno_-_Province_of_Treviso,_Veneto,_Italy_-_28_Dec._2014.jpg), mrlov, CC BY-SA 2.0.
- **Tempio delle Tavole Palatine**: Metapontum 2013.JPG (https://commons.wikimedia.org/wiki/File:Metapontum_2013.JPG), Σπάρτακος, CC BY-SA 3.0.
- **Tempio di Hera Lacinia**: Capo Colonna - Colonna.jpg (https://commons.wikimedia.org/wiki/File:Capo_Colonna_-_Colonna.jpg), Benjamin Smith, CC BY-SA 4.0.
- **Tempio di Minerva (Assisi)**: Tempio di Minerva - Assisi 02.jpg (https://commons.wikimedia.org/wiki/File:Tempio_di_Minerva_-_Assisi_02.jpg), Diego Baglieri, CC BY-SA 4.0; Tempio di Minerva con la Torre Civica.jpg (https://commons.wikimedia.org/wiki/File:Tempio_di_Minerva_con_la_Torre_Civica.jpg), Luistxo, CC BY-SA 4.0.
- **Tempio di Santa Maria della Consolazione**: Tempio di Santa Maria della Consolazione (Todi) 01.jpg (https://commons.wikimedia.org/wiki/File:Tempio_di_Santa_Maria_della_Consolazione_(Todi)_01.jpg), Mongolo1984, CC BY-SA 4.0.
- **Tempio di Saturno**: Roman Forum Temple of Saturn 1.jpg (https://commons.wikimedia.org/wiki/File:Roman_Forum_Temple_of_Saturn_1.jpg), Nhartmannphotos, CC BY-SA 4.0; Tempio di Saturno.jpg (https://commons.wikimedia.org/wiki/File:Tempio_di_Saturno.jpg), ThePhotografer, CC BY-SA 4.0.
- **Tempio malatestiano**: Rimini - Tempio Malatestiano - 2026-09-30 16-59-37 001.jpg (https://commons.wikimedia.org/wiki/File:Rimini_-_Tempio_Malatestiano_-_2026-09-30_16-59-37_001.jpg), Clarkfor, CC BY-SA 4.0.
- **Tempio serbo-ortodosso della Santissima Trinità e di San Spiridione**: Kirche der Dreifaltigkeit und des Hl. Spyridon (Triest) von oben.JPG (https://commons.wikimedia.org/wiki/File:Kirche_der_Dreifaltigkeit_und_des_Hl._Spyridon_(Triest)_von_oben.JPG), Marco Almbauer, pubblico dominio.
- **Terme di Caracalla**: Baths of Caracalla, facing Caldarium.jpg (https://commons.wikimedia.org/wiki/File:Baths_of_Caracalla,_facing_Caldarium.jpg), Ethan Doyle White, CC BY-SA 4.0.
- **Tharros**: Colonne a tharros.jpg (https://commons.wikimedia.org/wiki/File:Colonne_a_tharros.jpg), Simon.zfn, pubblico dominio; Tharros - Sardinia - Italy - 02.jpg (https://commons.wikimedia.org/wiki/File:Tharros_-_Sardinia_-_Italy_-_02.jpg), Norbert Nagel, CC BY-SA 3.0.
- **Tonnara di Scopello**: Scopello e la sua tonnara.jpg (https://commons.wikimedia.org/wiki/File:Scopello_e_la_sua_tonnara.jpg), Bubici Paolo, CC BY-SA 4.0.
- **Torrazzo di Cremona**: Torrazzo di Cremona 02.jpg (https://commons.wikimedia.org/wiki/File:Torrazzo_di_Cremona_02.jpg), Parsifall, CC BY-SA 4.0.
- **Torre Guinigi**: Torre Guinigi from Torre Torre dell'Orologio.jpg (https://commons.wikimedia.org/wiki/File:Torre_Guinigi_from_Torre_Torre_dell'Orologio.jpg), H005, pubblico dominio.
- **Torre Velasca**: Torre Velasca 01.jpg (https://commons.wikimedia.org/wiki/File:Torre_Velasca_01.jpg), autore non indicato, CC BY 2.0; Torre Velasca, Milan.jpg (https://commons.wikimedia.org/wiki/File:Torre_Velasca,_Milan.jpg), Thomas Ledl, CC BY-SA 4.0.
- **Torre del Mangia**: 03 Palazzo Pubblico Torre del Mangia Siena.jpg (https://commons.wikimedia.org/wiki/File:03_Palazzo_Pubblico_Torre_del_Mangia_Siena.jpg), Myrabella, CC BY-SA 3.0; Torre del Mangia (Siena) foreground.jpg (https://commons.wikimedia.org/wiki/File:Torre_del_Mangia_(Siena)_foreground.jpg), Livioandronico2013, CC BY-SA 4.0.
- **Torre dell'orologio (Venezia)**: St Mark's Clocktower 2.jpg (https://commons.wikimedia.org/wiki/File:St_Mark%27s_Clocktower_2.jpg), kallerna, CC BY-SA 4.0.
- **Torre di Pisa**: Leaning Tower of Pisa Cyark.png (https://commons.wikimedia.org/wiki/File:Leaning_Tower_of_Pisa_Cyark.png), CyArk, CC BY-SA 4.0.
- **Viadotto Genova San Giorgio**: Viadotto Genova San Giorgio panorama.jpg (https://commons.wikimedia.org/wiki/File:Viadotto_Genova_San_Giorgio_panorama.jpg), Al*from*Lig, CC BY-SA 4.0.
- **Viadotto Polcevera**: Genova - viadotto Polcevera - pila ovest.jpg (https://commons.wikimedia.org/wiki/File:Genova_-_viadotto_Polcevera_-_pila_ovest.jpg), Giorgio Stagni, pubblico dominio.
- **Viadotto Sfalassà**: Viadotto Sfalassa, autostrada A3-2.jpg (https://commons.wikimedia.org/wiki/File:Viadotto_Sfalassa,_autostrada_A3-2.jpg), Glabb, pubblico dominio.
- **Villa Adriana**: Serapeo di Villa Adriana (Tivoli, Lazio).jpg (https://commons.wikimedia.org/wiki/File:Serapeo_di_Villa_Adriana_(Tivoli,_Lazio).jpg), Anna Eden 86, CC BY-SA 4.0; Tivoli, Villa Adriana, Canopo (08).jpg (https://commons.wikimedia.org/wiki/File:Tivoli,_Villa_Adriana,_Canopo_(08).jpg), Palickap, CC BY-SA 4.0.
- **Villa Almerico Capra**: Palladio Rotonda (23547400).jpg (https://commons.wikimedia.org/wiki/File:Palladio_Rotonda_(23547400).jpg), Ottavio Bertotti Scamozzi, pubblico dominio.
- **Villa Barbaro**: Villa Barbaro Maser fronte 2009-07-18 f01.jpg (https://commons.wikimedia.org/wiki/File:Villa_Barbaro_Maser_fronte_2009-07-18_f01.jpg), Marcok / it.wikipedia.org, pubblico dominio.
- **Villa d'Este (Tivoli)**: Tivoli - Villa d'Este vista dai Giardini - panoramio.jpg (https://commons.wikimedia.org/wiki/File:Tivoli_-_Villa_d'Este_vista_dai_Giardini_-_panoramio.jpg), MarkusMark, CC BY-SA 3.0; Villa d'Estée - Vu du jardin.jpg (https://commons.wikimedia.org/wiki/File:Villa_d'Estée_-_Vu_du_jardin.jpg), Danielhbordeleau, CC BY-SA 4.0.
- **Villa romana del Casale**: +1997 erhob die UNESCO die Villa Casale del Romana zum Weltkulturerbe. 05.jpg (https://commons.wikimedia.org/wiki/File:+1997_erhob_die_UNESCO_die_Villa_Casale_del_Romana_zum_Weltkulturerbe._05.jpg), Holger Uwe Schmitt, CC BY-SA 4.0; Villa-del-Casale-plan-color-bjs-1.jpg (https://commons.wikimedia.org/wiki/File:Villa-del-Casale-plan-color-bjs-1.jpg), Bjs, CC0.

### Personaggi — Wikidata, voci di Wikipedia in italiano e tabella delle categorie

- **Dati**: le persone sono elementi di Wikidata, con data e luogo di nascita e di morte (proprietà P569, P570, P19, P20; per le date anche il qualificatore P1480, «circa»), sesso o genere (P21), occupazioni (P106), cariche (P39), stato di canonizzazione (P411) e numero di edizioni di Wikipedia con una voce sulla persona, dal servizio di interrogazione https://query.wikidata.org/. Dalla voce di Wikipedia in italiano di ogni persona, dall'interfaccia https://it.wikipedia.org/w/api.php, vengono l'incipit, testo della scheda, e il riquadro biografico (modello {{Bio}}) dell'apertura della voce: le attività (Attività, Attività2, Attività3), le date di nascita e di morte, che servono solo a scegliere fra le date che Wikidata dà alla pari, e, quando Wikidata non dà il luogo o dà un'area, il luogo di nascita o di morte. La categoria di ogni persona viene da `tables/categorie_personaggi.csv`, compilata dall'autore, che dà una categoria a un'attività del {{Bio}}, a un'occupazione, a una carica o a uno stato di canonizzazione, mai a una persona.
- **Licenza**: dati di Wikidata, CC0, come per le battaglie; incipit, attività e luoghi del {{Bio}} dalle voci di Wikipedia in italiano, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.it).
- **Attribuzione**: con un collegamento alla pagina, come ammettono le condizioni d'uso di Wikimedia. Ogni persona in `docs/data/people.json` porta l'indirizzo della sua voce (campo `url`) e il suo elemento di Wikidata (campo `q`). La scheda mostra il link alla voce e all'elemento di Wikidata e la riga delle fonti, per esempio «Testo: Wikipedia in italiano, CC BY-SA 4.0 · Date, luoghi, occupazioni e cariche: Wikidata, CC0 · Categoria: tabella dell'autore»; quando le attività o un luogo vengono dal {{Bio}}, la riga lo scrive con «Wikipedia in italiano».
- **Modifiche**: dell'incipit si tengono le prime frasi intere, entro un limite di lunghezza, come per i testi delle battaglie. Del {{Bio}} si leggono solo i campi delle attività, delle date e dei luoghi; un luogo vale solo se porta a un centro abitato. Nome, date e luoghi sono quelli delle fonti; la categoria la dà la tabella dell'autore.
- **Copie nelle prove**: `pipeline/tests/fixtures/people/bio.json` contiene l'apertura del testo sorgente, col modello {{Bio}}, delle voci Andrea Sacchi, Fede Galizia, Giuseppe Garibaldi, Marco Licinio Crasso, Massimo Troisi, Rodolfo il Glabro e Ugo Tognazzi, scaricata il 21 dicembre 2026; resta con la licenza CC BY-SA 4.0 e la cronologia degli autori sta nelle pagine delle voci su https://it.wikipedia.org/.

### Tabelle scritte a mano

`tables/territori.csv` (territori: prima del 1000 la fonte principale dentro l'Italia di oggi, dopo dove OpenHistoricalMap ha buchi), `tables/riferimenti.csv` (date di riferimento dal 900 a.C. al 1000, ciascuna con la carta della penisola), `tables/limiti.csv` (province lasciate senza stato a una data di riferimento, con il motivo), `tables/ere.csv` (ere), `tables/citta.csv` (coordinate e anni di fondazione delle città), `tables/stati.csv` e `tables/potenze.csv` (nomi degli stati e colori delle potenze), `tables/tipi_battaglie.csv` (tipo di alcune battaglie: di terra, navale o assedio, ognuna con la voce di Wikipedia, in italiano o in un'altra lingua, o l'elemento di Wikidata da cui viene), `tables/date_battaglie.csv` (data di alcune battaglie, ognuna con la voce di Wikipedia in italiano che la dà), `tables/schieramenti.csv` (potenze dei nomi degli schieramenti per periodo, con la ragione dell'associazione e la fonte del periodo), `tables/vincitori.csv` (chi ha vinto ogni battaglia, dall'esito nel riquadro della sua voce di Wikipedia in italiano), `tables/scene.csv` (chi assediava e gli elementi della scena, ognuno con la voce di Wikipedia della battaglia, in italiano o in inglese, e la frase da cui viene), `tables/uniformi.csv` (colori delle uniformi per potenza e periodo, ognuno con la voce di Wikipedia, in italiano, inglese o tedesco, che li dice), `tables/meraviglie.csv` (meraviglie, con anno, evento, coordinate, tipo e pagina citata), `tables/complessi.csv` (posizioni delle opere dei gruppi, ognuna dalle coordinate del suo elemento di Wikidata), `tables/opere_elementi.csv` (elemento di Wikidata e numero di edizioni di Wikipedia delle opere senza modello), `tables/forme.csv` (misure dei modelli delle meraviglie, ognuna con la pagina citata), `tables/laghi.csv` e `tables/fiumi.csv` (nomi in italiano dei laghi e dei fiumi di Natural Earth, con la verifica su Wikidata o su OpenStreetMap), `tables/fiumi_tagli.csv` (punti in cui la linea di Natural Earth smette di essere quel fiume, col motivo), `tables/categorie_personaggi.csv` (categorie dei personaggi per attività del {{Bio}}, occupazione, carica o stato di canonizzazione) sono compilate dall'autore. Ogni riga di territori, date di riferimento, ere e città cita la voce o la carta consultata con il suo indirizzo. Le brevi frasi tra virgolette nella colonna `nota` di `vincitori.csv`, `scene.csv` e `uniformi.csv` vengono dalle voci di Wikipedia citate (per i vincitori, quella della battaglia, campo `url` di `docs/data/battles.json`), CC BY-SA 4.0, salvo quelle con un altro indirizzo nella nota: Polibio, *Storie*, II, 20, nella traduzione inglese di E. S. Shuckburgh (https://www.gutenberg.org/ebooks/44125), di pubblico dominio negli Stati Uniti; la *Periocha* XII di Livio nel testo latino di The Latin Library (https://www.thelatinlibrary.com/livy/liv.per12.shtml); una riga della scheda storica di defensa.com sul reggimento Cantabria (https://www.defensa.com/laminas-historicas/granadero-regimiento-infanteria-cantabria-espana-1727). Per l'anno di fondazione ogni città cita la voce di Wikipedia in italiano che lo dà (colonna `fonte_fondazione`), salvo Salerno: la sua voce si contraddice sulla data della colonia romana, e l'anno viene da Livio, *Ab Urbe condita*, libro XXXIV, 45, nel testo latino di The Latin Library (https://www.thelatinlibrary.com/livy/liv.34.shtml), da cui si ricava solo l'anno. Per Salerno le fonti sono discordanti: l'anno che la voce dà alla colonia romana è scritto accanto (colonne `altra_fondazione` e `fonte_altra_fondazione`), con la voce come fonte; i testi delle fonti citate restano con la licenza della fonte.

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
