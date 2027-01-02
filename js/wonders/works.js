// Registro delle opere col modello proprio, per la preparazione e le prove in node: WORKS[q](fine) → [parti], q = elemento
// di Wikidata. La pagina non importa questo file: wonders.js carica il modello di un'opera a richiesta dal suo file in opere/.
// Le quattro viste per gruppo servono alle prove che misurano le opere famiglia per famiglia.
import colosseo from "./opere/colosseo.js";
import cupola_del_brunelleschi from "./opere/cupola-del-brunelleschi.js";
import tempio_di_nettuno_a_paestum from "./opere/tempio-di-nettuno-a-paestum.js";
import tempio_della_concordia_ad_agrigento from "./opere/tempio-della-concordia-ad-agrigento.js";
import arena_di_verona from "./opere/arena-di-verona.js";
import pantheon from "./opere/pantheon.js";
import basilica_di_sant_apollinare_in_classe from "./opere/basilica-di-sant-apollinare-in-classe.js";
import basilica_di_santa_maria_assunta_ad_aquileia from "./opere/basilica-di-santa-maria-assunta-ad-aquileia.js";
import basilica_di_san_marco from "./opere/basilica-di-san-marco.js";
import basilica_di_san_francesco_ad_assisi from "./opere/basilica-di-san-francesco-ad-assisi.js";
import duomo_di_monreale from "./opere/duomo-di-monreale.js";
import basilica_di_santa_maria_di_collemaggio from "./opere/basilica-di-santa-maria-di-collemaggio.js";
import basilica_di_superga from "./opere/basilica-di-superga.js";
import torre_di_pisa from "./opere/torre-di-pisa.js";
import castel_del_monte from "./opere/castel-del-monte.js";
import grattacielo_pirelli from "./opere/grattacielo-pirelli.js";
import mole_antonelliana from "./opere/mole-antonelliana.js";
import torre_del_mangia from "./opere/torre-del-mangia.js";
import lanterna_di_genova from "./opere/lanterna-di-genova.js";
import torre_dell_elefante from "./opere/torre-dell-elefante.js";
import maschio_angioino from "./opere/maschio-angioino.js";
import forte_di_bard from "./opere/forte-di-bard.js";
import castello_di_miramare from "./opere/castello-di-miramare.js";
import palazzo_te from "./opere/palazzo-te.js";
import reggia_di_venaria_reale from "./opere/reggia-di-venaria-reale.js";
import reggia_di_caserta from "./opere/reggia-di-caserta.js";
import ponte_di_tiberio from "./opere/ponte-di-tiberio.js";
import ponte_dell_ammiraglio from "./opere/ponte-dell-ammiraglio.js";
import ponte_vecchio from "./opere/ponte-vecchio.js";
import ponte_di_castelvecchio from "./opere/ponte-di-castelvecchio.js";
import ponte_di_rialto from "./opere/ponte-di-rialto.js";
import viadotto_polcevera from "./opere/viadotto-polcevera.js";
import viadotto_italia from "./opere/viadotto-italia.js";
import viadotto_sfalassa from "./opere/viadotto-sfalassa.js";
import ponte_visconteo_di_valeggio from "./opere/ponte-visconteo-di-valeggio.js";
import ponte_del_diavolo_a_cividale from "./opere/ponte-del-diavolo-a-cividale.js";
import ponte_sul_basento from "./opere/ponte-sul-basento.js";
import pont_d_ael from "./opere/pont-d-ael.js";
import acquedotto_claudio from "./opere/acquedotto-claudio.js";
import acquedotto_carolino from "./opere/acquedotto-carolino.js";
import diga_di_santa_chiara from "./opere/diga-di-santa-chiara.js";
import diga_di_santa_giustina from "./opere/diga-di-santa-giustina.js";
import diga_del_vajont from "./opere/diga-del-vajont.js";
import porto_di_civitavecchia from "./opere/porto-di-civitavecchia.js";
import porto_di_traiano from "./opere/porto-di-traiano.js";
import duomo_di_milano from "./opere/duomo-di-milano.js";
import palazzo_ducale_venezia from "./opere/palazzo-ducale-venezia.js";
import fontana_di_trevi from "./opere/fontana-di-trevi.js";
import arco_di_costantino from "./opere/arco-di-costantino.js";
import duomo_di_pisa from "./opere/duomo-di-pisa.js";
import battistero_di_san_giovanni_pisa from "./opere/battistero-di-san-giovanni-pisa.js";
import villa_almerico_capra from "./opere/villa-almerico-capra.js";
import teatro_alla_scala from "./opere/teatro-alla-scala.js";
import su_nuraxi from "./opere/su-nuraxi.js";
import san_gimignano from "./opere/san-gimignano.js";
import pompei_citta_antica from "./opere/pompei-citta-antica.js";
import stazione_di_reggio_emilia_av_mediopadana from "./opere/stazione-di-reggio-emilia-av-mediopadana.js";
import abbazia_di_montecassino from "./opere/abbazia-di-montecassino.js";
import ara_pacis from "./opere/ara-pacis.js";
import arco_di_tito from "./opere/arco-di-tito.js";
import basilica_di_san_giovanni_in_laterano from "./opere/basilica-di-san-giovanni-in-laterano.js";
import basilica_di_san_lorenzo_fuori_le_mura from "./opere/basilica-di-san-lorenzo-fuori-le-mura.js";
import basilica_di_san_paolo_fuori_le_mura from "./opere/basilica-di-san-paolo-fuori-le-mura.js";
import basilica_di_santa_maria_maggiore from "./opere/basilica-di-santa-maria-maggiore.js";
import basilica_di_santa_maria_in_cosmedin from "./opere/basilica-di-santa-maria-in-cosmedin.js";
import castel_sant_angelo from "./opere/castel-sant-angelo.js";
import chiesa_del_gesu from "./opere/chiesa-del-gesu.js";
import chiesa_di_sant_agnese_in_agone from "./opere/chiesa-di-sant-agnese-in-agone.js";
import chiesa_di_sant_ivo_alla_sapienza from "./opere/chiesa-di-sant-ivo-alla-sapienza.js";
import colonna_traiana from "./opere/colonna-traiana.js";
import fontana_dei_quattro_fiumi from "./opere/fontana-dei-quattro-fiumi.js";
import mausoleo_di_augusto from "./opere/mausoleo-di-augusto.js";
import mercati_di_traiano from "./opere/mercati-di-traiano.js";
import mura_aureliane from "./opere/mura-aureliane.js";
import necropoli_della_banditaccia from "./opere/necropoli-della-banditaccia.js";
import ostia_citta_antica from "./opere/ostia-citta-antica.js";
import palazzetto_dello_sport_roma from "./opere/palazzetto-dello-sport-roma.js";
import palazzo_farnese_caprarola from "./opere/palazzo-farnese-caprarola.js";
import palazzo_farnese_roma from "./opere/palazzo-farnese-roma.js";
import palazzo_dei_papi_viterbo from "./opere/palazzo-dei-papi-viterbo.js";
import palazzo_del_quirinale from "./opere/palazzo-del-quirinale.js";
import palazzo_della_civilta_italiana from "./opere/palazzo-della-civilta-italiana.js";
import piazza_di_spagna from "./opere/piazza-di-spagna.js";
import piramide_cestia from "./opere/piramide-cestia.js";
import ponte_sant_angelo from "./opere/ponte-sant-angelo.js";
import porta_maggiore from "./opere/porta-maggiore.js";
import santuario_della_fortuna_primigenia from "./opere/santuario-della-fortuna-primigenia.js";
import stadio_olimpico_roma from "./opere/stadio-olimpico-roma.js";
import stazione_di_roma_termini from "./opere/stazione-di-roma-termini.js";
import teatro_di_marcello from "./opere/teatro-di-marcello.js";
import tempio_di_saturno from "./opere/tempio-di-saturno.js";
import terme_di_caracalla from "./opere/terme-di-caracalla.js";
import villa_adriana from "./opere/villa-adriana.js";
import villa_d_este_tivoli from "./opere/villa-d-este-tivoli.js";
import vittoriano from "./opere/vittoriano.js";
import abbazia_di_san_galgano from "./opere/abbazia-di-san-galgano.js";
import basilica_di_san_lorenzo_firenze from "./opere/basilica-di-san-lorenzo-firenze.js";
import basilica_di_san_miniato_al_monte from "./opere/basilica-di-san-miniato-al-monte.js";
import basilica_di_santa_croce from "./opere/basilica-di-santa-croce.js";
import basilica_di_santa_maria_novella from "./opere/basilica-di-santa-maria-novella.js";
import basilica_di_santo_spirito from "./opere/basilica-di-santo-spirito.js";
import battistero_di_san_giovanni_firenze from "./opere/battistero-di-san-giovanni-firenze.js";
import campanile_di_giotto from "./opere/campanile-di-giotto.js";
import cappella_pazzi from "./opere/cappella-pazzi.js";
import cattedrale_di_san_martino_lucca from "./opere/cattedrale-di-san-martino-lucca.js";
import chiesa_di_san_biagio_montepulciano from "./opere/chiesa-di-san-biagio-montepulciano.js";
import chiesa_di_santa_maria_della_spina from "./opere/chiesa-di-santa-maria-della-spina.js";
import cisternone_livorno from "./opere/cisternone-livorno.js";
import duomo_di_siena from "./opere/duomo-di-siena.js";
import galleria_degli_uffizi from "./opere/galleria-degli-uffizi.js";
import loggia_della_signoria from "./opere/loggia-della-signoria.js";
import monteriggioni from "./opere/monteriggioni.js";
import palazzo_medici_riccardi from "./opere/palazzo-medici-riccardi.js";
import palazzo_pitti from "./opere/palazzo-pitti.js";
import palazzo_pubblico_siena from "./opere/palazzo-pubblico-siena.js";
import palazzo_rucellai from "./opere/palazzo-rucellai.js";
import palazzo_strozzi from "./opere/palazzo-strozzi.js";
import palazzo_vecchio from "./opere/palazzo-vecchio.js";
import spedale_degli_innocenti from "./opere/spedale-degli-innocenti.js";
import stadio_artemio_franchi from "./opere/stadio-artemio-franchi.js";
import stazione_di_firenze_santa_maria_novella from "./opere/stazione-di-firenze-santa-maria-novella.js";
import torre_guinigi from "./opere/torre-guinigi.js";
import castello_di_duino from "./opere/castello-di-duino.js";
import castello_di_san_giusto from "./opere/castello-di-san-giusto.js";
import castello_di_udine from "./opere/castello-di-udine.js";
import cattedrale_di_san_giusto_trieste from "./opere/cattedrale-di-san-giusto-trieste.js";
import faro_della_vittoria_trieste from "./opere/faro-della-vittoria-trieste.js";
import loggia_del_lionello from "./opere/loggia-del-lionello.js";
import sacrario_militare_di_redipuglia from "./opere/sacrario-militare-di-redipuglia.js";
import santuario_mariano_di_monte_grisa from "./opere/santuario-mariano-di-monte-grisa.js";
import tempio_serbo_ortodosso_della_santissima_trinita_e_di_san_spiridione from "./opere/tempio-serbo-ortodosso-della-santissima-trinita-e-di-san-spiridione.js";
import abbazia_di_novacella from "./opere/abbazia-di-novacella.js";
import castel_beseno from "./opere/castel-beseno.js";
import castel_roncolo from "./opere/castel-roncolo.js";
import castel_tirolo from "./opere/castel-tirolo.js";
import castello_del_buonconsiglio from "./opere/castello-del-buonconsiglio.js";
import duomo_di_bolzano from "./opere/duomo-di-bolzano.js";
import duomo_di_trento from "./opere/duomo-di-trento.js";
import forte_di_fortezza from "./opere/forte-di-fortezza.js";
import muse_museo from "./opere/muse-museo.js";
import monastero_di_sabiona from "./opere/monastero-di-sabiona.js";
import arsenale_di_venezia from "./opere/arsenale-di-venezia.js";
import basilica_palladiana from "./opere/basilica-palladiana.js";
import basilica_dei_santi_giovanni_e_paolo_venezia from "./opere/basilica-dei-santi-giovanni-e-paolo-venezia.js";
import basilica_del_redentore from "./opere/basilica-del-redentore.js";
import basilica_di_san_giorgio_maggiore from "./opere/basilica-di-san-giorgio-maggiore.js";
import basilica_di_san_zeno from "./opere/basilica-di-san-zeno.js";
import basilica_di_sant_antonio_di_padova from "./opere/basilica-di-sant-antonio-di-padova.js";
import basilica_di_santa_maria_assunta_torcello from "./opere/basilica-di-santa-maria-assunta-torcello.js";
import basilica_di_santa_maria_gloriosa_dei_frari from "./opere/basilica-di-santa-maria-gloriosa-dei-frari.js";
import basilica_di_santa_maria_della_salute from "./opere/basilica-di-santa-maria-della-salute.js";
import ca_foscari_palazzo from "./opere/ca-foscari-palazzo.js";
import ca_rezzonico from "./opere/ca-rezzonico.js";
import ca_d_oro from "./opere/ca-d-oro.js";
import campanile_di_san_marco from "./opere/campanile-di-san-marco.js";
import cappella_degli_scrovegni from "./opere/cappella-degli-scrovegni.js";
import gran_teatro_la_fenice from "./opere/gran-teatro-la-fenice.js";
import mose from "./opere/mose.js";
import memoriale_brion from "./opere/memoriale-brion.js";
import mura_di_cittadella from "./opere/mura-di-cittadella.js";
import orto_botanico_di_padova from "./opere/orto-botanico-di-padova.js";
import palazzo_contarini_del_bovolo from "./opere/palazzo-contarini-del-bovolo.js";
import palazzo_della_ragione_padova from "./opere/palazzo-della-ragione-padova.js";
import ponte_pietra from "./opere/ponte-pietra.js";
import ponte_vecchio_bassano_del_grappa from "./opere/ponte-vecchio-bassano-del-grappa.js";
import ponte_dei_sospiri from "./opere/ponte-dei-sospiri.js";
import ponte_della_costituzione from "./opere/ponte-della-costituzione.js";
import teatro_olimpico from "./opere/teatro-olimpico.js";
import tempio_canoviano from "./opere/tempio-canoviano.js";
import torre_dell_orologio_venezia from "./opere/torre-dell-orologio-venezia.js";
import villa_barbaro from "./opere/villa-barbaro.js";
import abbazia_di_san_fruttuoso from "./opere/abbazia-di-san-fruttuoso.js";
import cattedrale_di_san_lorenzo_genova from "./opere/cattedrale-di-san-lorenzo-genova.js";
import palazzo_ducale_genova from "./opere/palazzo-ducale-genova.js";
import palazzo_rosso_genova from "./opere/palazzo-rosso-genova.js";
import porta_soprana from "./opere/porta-soprana.js";
import viadotto_genova_san_giorgio from "./opere/viadotto-genova-san-giorgio.js";
import basilica_di_san_lorenzo_milano from "./opere/basilica-di-san-lorenzo-milano.js";
import basilica_di_sant_ambrogio from "./opere/basilica-di-sant-ambrogio.js";
import basilica_di_sant_andrea_mantova from "./opere/basilica-di-sant-andrea-mantova.js";
import bosco_verticale from "./opere/bosco-verticale.js";
import casa_del_fascio_como from "./opere/casa-del-fascio-como.js";
import castello_scaligero_sirmione from "./opere/castello-scaligero-sirmione.js";
import castello_sforzesco from "./opere/castello-sforzesco.js";
import certosa_di_pavia from "./opere/certosa-di-pavia.js";
import chiesa_di_santa_maria_delle_grazie_milano from "./opere/chiesa-di-santa-maria-delle-grazie-milano.js";
import crespi_d_adda from "./opere/crespi-d-adda.js";
import duomo_di_monza from "./opere/duomo-di-monza.js";
import galleria_vittorio_emanuele_ii from "./opere/galleria-vittorio-emanuele-ii.js";
import palazzo_ducale_mantova from "./opere/palazzo-ducale-mantova.js";
import ponte_san_michele from "./opere/ponte-san-michele.js";
import stadio_giuseppe_meazza from "./opere/stadio-giuseppe-meazza.js";
import stazione_di_milano_centrale from "./opere/stazione-di-milano-centrale.js";
import torrazzo_di_cremona from "./opere/torrazzo-di-cremona.js";
import torre_unicredit from "./opere/torre-unicredit.js";
import torre_velasca from "./opere/torre-velasca.js";
import basilica_di_san_gaudenzio from "./opere/basilica-di-san-gaudenzio.js";
import duomo_di_torino from "./opere/duomo-di-torino.js";
import forte_di_fenestrelle from "./opere/forte-di-fenestrelle.js";
import lingotto_comprensorio from "./opere/lingotto-comprensorio.js";
import palazzina_di_caccia_di_stupinigi from "./opere/palazzina-di-caccia-di-stupinigi.js";
import palazzo_borromeo_isola_bella from "./opere/palazzo-borromeo-isola-bella.js";
import palazzo_carignano from "./opere/palazzo-carignano.js";
import palazzo_madama_e_casaforte_degli_acaja from "./opere/palazzo-madama-e-casaforte-degli-acaja.js";
import palazzo_reale_torino from "./opere/palazzo-reale-torino.js";
import palazzo_del_lavoro from "./opere/palazzo-del-lavoro.js";
import ponte_del_diavolo_lanzo_torinese from "./opere/ponte-del-diavolo-lanzo-torinese.js";
import porta_palatina from "./opere/porta-palatina.js";
import sacra_di_san_michele from "./opere/sacra-di-san-michele.js";
import santuario_di_vicoforte from "./opere/santuario-di-vicoforte.js";
import arco_di_augusto_aosta from "./opere/arco-di-augusto-aosta.js";
import castel_savoia from "./opere/castel-savoia.js";
import castello_di_fenis from "./opere/castello-di-fenis.js";
import castello_di_issogne from "./opere/castello-di-issogne.js";
import castello_di_verres from "./opere/castello-di-verres.js";
import cattedrale_di_aosta from "./opere/cattedrale-di-aosta.js";
import porta_pretoriana_aosta from "./opere/porta-pretoriana-aosta.js";
import skyway_monte_bianco from "./opere/skyway-monte-bianco.js";
import teatro_romano_di_aosta from "./opere/teatro-romano-di-aosta.js";
import abbazia_di_san_giovanni_in_venere from "./opere/abbazia-di-san-giovanni-in-venere.js";
import alba_fucens from "./opere/alba-fucens.js";
import castello_piccolomini_celano from "./opere/castello-piccolomini-celano.js";
import castello_di_rocca_calascio from "./opere/castello-di-rocca-calascio.js";
import duomo_di_atri from "./opere/duomo-di-atri.js";
import fontana_delle_99_cannelle from "./opere/fontana-delle-99-cannelle.js";
import forte_spagnolo from "./opere/forte-spagnolo.js";
import ponte_del_mare from "./opere/ponte-del-mare.js";
import basilica_di_san_petronio from "./opere/basilica-di-san-petronio.js";
import basilica_di_san_vitale_ravenna from "./opere/basilica-di-san-vitale-ravenna.js";
import basilica_di_sant_apollinare_nuovo from "./opere/basilica-di-sant-apollinare-nuovo.js";
import battistero_neoniano from "./opere/battistero-neoniano.js";
import battistero_di_parma from "./opere/battistero-di-parma.js";
import castello_estense from "./opere/castello-estense.js";
import duomo_di_modena from "./opere/duomo-di-modena.js";
import forte_di_san_leo from "./opere/forte-di-san-leo.js";
import ghirlandina from "./opere/ghirlandina.js";
import mausoleo_di_galla_placidia from "./opere/mausoleo-di-galla-placidia.js";
import mausoleo_di_teodorico from "./opere/mausoleo-di-teodorico.js";
import palazzo_dei_diamanti from "./opere/palazzo-dei-diamanti.js";
import ponte_dei_trepponti from "./opere/ponte-dei-trepponti.js";
import rocchetta_mattei from "./opere/rocchetta-mattei.js";
import santuario_della_madonna_di_san_luca from "./opere/santuario-della-madonna-di-san-luca.js";
import tempio_malatestiano from "./opere/tempio-malatestiano.js";
import torri_di_bologna from "./opere/torri-di-bologna.js";
import arco_di_traiano_ancona from "./opere/arco-di-traiano-ancona.js";
import basilica_della_santa_casa from "./opere/basilica-della-santa-casa.js";
import castello_di_gradara from "./opere/castello-di-gradara.js";
import duomo_di_ancona from "./opere/duomo-di-ancona.js";
import lazzaretto_di_ancona from "./opere/lazzaretto-di-ancona.js";
import palazzo_ducale_urbino from "./opere/palazzo-ducale-urbino.js";
import ponte_romano_di_solesta from "./opere/ponte-romano-di-solesta.js";
import rocca_roveresca_mondavio from "./opere/rocca-roveresca-mondavio.js";
import sferisterio_di_macerata from "./opere/sferisterio-di-macerata.js";
import basilica_santuario_di_maria_santissima_addolorata from "./opere/basilica-santuario-di-maria-santissima-addolorata.js";
import castello_monforte from "./opere/castello-monforte.js";
import fontana_fraterna from "./opere/fontana-fraterna.js";
import santuario_italico_di_pietrabbondante from "./opere/santuario-italico-di-pietrabbondante.js";
import basilica_di_santa_chiara from "./opere/basilica-di-santa-chiara.js";
import basilica_di_santa_maria_degli_angeli from "./opere/basilica-di-santa-maria-degli-angeli.js";
import duomo_di_orvieto from "./opere/duomo-di-orvieto.js";
import fontana_maggiore from "./opere/fontana-maggiore.js";
import palazzo_dei_consoli from "./opere/palazzo-dei-consoli.js";
import palazzo_dei_priori_perugia from "./opere/palazzo-dei-priori-perugia.js";
import ponte_delle_torri from "./opere/ponte-delle-torri.js";
import rocca_albornoziana_spoleto from "./opere/rocca-albornoziana-spoleto.js";
import tempio_di_minerva_assisi from "./opere/tempio-di-minerva-assisi.js";
import tempio_di_santa_maria_della_consolazione from "./opere/tempio-di-santa-maria-della-consolazione.js";
import castello_di_lagopesole from "./opere/castello-di-lagopesole.js";
import castello_di_melfi from "./opere/castello-di-melfi.js";
import complesso_della_santissima_trinita from "./opere/complesso-della-santissima-trinita.js";
import sassi_di_matera from "./opere/sassi-di-matera.js";
import castello_aragonese_reggio_calabria from "./opere/castello-aragonese-reggio-calabria.js";
import cattolica_di_stilo from "./opere/cattolica-di-stilo.js";
import santuario_di_santa_maria_dell_isola from "./opere/santuario-di-santa-maria-dell-isola.js";
import tempio_di_hera_lacinia from "./opere/tempio-di-hera-lacinia.js";
import anfiteatro_campano from "./opere/anfiteatro-campano.js";
import anfiteatro_romano_di_pompei from "./opere/anfiteatro-romano-di-pompei.js";
import arco_di_traiano_benevento from "./opere/arco-di-traiano-benevento.js";
import castel_sant_elmo from "./opere/castel-sant-elmo.js";
import castel_dell_ovo from "./opere/castel-dell-ovo.js";
import castello_aragonese_ischia from "./opere/castello-aragonese-ischia.js";
import certosa_di_padula from "./opere/certosa-di-padula.js";
import duomo_di_amalfi from "./opere/duomo-di-amalfi.js";
import duomo_di_napoli from "./opere/duomo-di-napoli.js";
import galleria_umberto_i from "./opere/galleria-umberto-i.js";
import museo_nazionale_di_capodimonte from "./opere/museo-nazionale-di-capodimonte.js";
import palazzo_reale_napoli from "./opere/palazzo-reale-napoli.js";
import scavi_archeologici_di_ercolano from "./opere/scavi-archeologici-di-ercolano.js";
import stazione_di_napoli_afragola from "./opere/stazione-di-napoli-afragola.js";
import teatro_di_san_carlo from "./opere/teatro-di-san-carlo.js";
import alberobello from "./opere/alberobello.js";
import basilica_di_san_nicola from "./opere/basilica-di-san-nicola.js";
import basilica_di_santa_croce_lecce from "./opere/basilica-di-santa-croce-lecce.js";
import castello_aragonese_taranto from "./opere/castello-aragonese-taranto.js";
import castello_di_otranto from "./opere/castello-di-otranto.js";
import castello_normanno_svevo_bari from "./opere/castello-normanno-svevo-bari.js";
import cattedrale_di_trani from "./opere/cattedrale-di-trani.js";
import faro_di_capo_santa_maria_di_leuca from "./opere/faro-di-capo-santa-maria-di-leuca.js";
import metaponto_sito_archeologico from "./opere/metaponto-sito-archeologico.js";
import ponte_di_san_francesco_di_paola from "./opere/ponte-di-san-francesco-di-paola.js";
import santuario_di_san_michele_arcangelo from "./opere/santuario-di-san-michele-arcangelo.js";
import stadio_san_nicola from "./opere/stadio-san-nicola.js";
import tempio_delle_tavole_palatine from "./opere/tempio-delle-tavole-palatine.js";
import basilica_di_saccargia from "./opere/basilica-di-saccargia.js";
import bastione_san_remy from "./opere/bastione-san-remy.js";
import chiesa_di_nostra_signora_di_mesumundu from "./opere/chiesa-di-nostra-signora-di-mesumundu.js";
import monte_d_accoddi from "./opere/monte-d-accoddi.js";
import nuraghe_santu_antine from "./opere/nuraghe-santu-antine.js";
import porto_flavia from "./opere/porto-flavia.js";
import santuario_nuragico_di_santa_cristina from "./opere/santuario-nuragico-di-santa-cristina.js";
import tharros from "./opere/tharros.js";
import castello_maniace from "./opere/castello-maniace.js";
import castello_di_lombardia from "./opere/castello-di-lombardia.js";
import castello_di_venere from "./opere/castello-di-venere.js";
import cattedrale_di_noto from "./opere/cattedrale-di-noto.js";
import cattedrale_di_palermo from "./opere/cattedrale-di-palermo.js";
import chiesa_di_san_cataldo_palermo from "./opere/chiesa-di-san-cataldo-palermo.js";
import duomo_di_cefalu from "./opere/duomo-di-cefalu.js";
import duomo_di_san_giorgio_modica from "./opere/duomo-di-san-giorgio-modica.js";
import duomo_di_siracusa from "./opere/duomo-di-siracusa.js";
import la_zisa from "./opere/la-zisa.js";
import palazzo_dei_normanni from "./opere/palazzo-dei-normanni.js";
import scalinata_di_santa_maria_del_monte from "./opere/scalinata-di-santa-maria-del-monte.js";
import segesta from "./opere/segesta.js";
import selinunte from "./opere/selinunte.js";
import teatro_massimo_vittorio_emanuele from "./opere/teatro-massimo-vittorio-emanuele.js";
import teatro_antico_di_taormina from "./opere/teatro-antico-di-taormina.js";
import teatro_greco_di_siracusa from "./opere/teatro-greco-di-siracusa.js";
import tonnara_di_scopello from "./opere/tonnara-di-scopello.js";
import villa_romana_del_casale from "./opere/villa-romana-del-casale.js";

export const TEMPLI = {
  Q10285: colosseo,
  Q3699556: cupola_del_brunelleschi,
  Q453634: tempio_di_nettuno_a_paestum,
  Q3983202: tempio_della_concordia_ad_agrigento,
  Q641556: arena_di_verona,
  Q99309: pantheon,
  Q744552: basilica_di_sant_apollinare_in_classe,
  Q810128: basilica_di_santa_maria_assunta_ad_aquileia,
  Q172988: basilica_di_san_marco,
  Q207486: basilica_di_san_francesco_ad_assisi,
  Q1303856: duomo_di_monreale,
  Q2034923: basilica_di_santa_maria_di_collemaggio,
  Q1145261: basilica_di_superga,
};
export const TORRI = {
  Q39054: torre_di_pisa,
  Q215897: castel_del_monte,
  Q920809: grattacielo_pirelli,
  Q201902: mole_antonelliana,
  Q2472396: torre_del_mangia,
  Q776666: lanterna_di_genova,
  Q3995469: torre_dell_elefante,
  Q781219: maschio_angioino,
  Q2255867: forte_di_bard,
  Q165069: castello_di_miramare,
  Q1261544: palazzo_te,
  Q19838: reggia_di_venaria_reale,
  Q327983: reggia_di_caserta,
};
export const PONTI = {
  Q2063557: ponte_di_tiberio,
  Q1262976: ponte_dell_ammiraglio,
  Q208633: ponte_vecchio,
  Q1809027: ponte_di_castelvecchio,
  Q52505: ponte_di_rialto,
  Q3907993: viadotto_polcevera,
  Q15228912: viadotto_italia,
  Q7459703: viadotto_sfalassa,
  Q2103742: ponte_visconteo_di_valeggio,
  Q3908079: ponte_del_diavolo_a_cividale,
  Q17651437: ponte_sul_basento,
};
export const ACQUE = {
  Q844246: pont_d_ael,
  Q622930: acquedotto_claudio,
  Q841554: acquedotto_carolino,
  Q21793980: diga_di_santa_chiara,
  Q126681064: diga_di_santa_giustina,
  Q22335: diga_del_vajont,
  Q3909229: porto_di_civitavecchia,
  Q2037271: porto_di_traiano,
};
export const LOTTO_A = {
  Q5786: arco_di_costantino,
  Q1278477: battistero_di_san_giovanni_pisa,
  Q18068: duomo_di_milano,
  Q1754247: duomo_di_pisa,
  Q185382: fontana_di_trevi,
  Q189883: palazzo_ducale_venezia,
  Q43332: pompei_citta_antica,
  Q91413: san_gimignano,
  Q1155591: stazione_di_reggio_emilia_av_mediopadana,
  Q253241: su_nuraxi,
  Q5471: teatro_alla_scala,
  Q505574: villa_almerico_capra,
};
export const LOTTO_B = {
  Q334051: abbazia_di_montecassino,
  Q623612: ara_pacis,
  Q723887: arco_di_tito,
  Q84090: basilica_di_san_giovanni_in_laterano,
  Q738214: basilica_di_san_lorenzo_fuori_le_mura,
  Q231699: basilica_di_san_paolo_fuori_le_mura,
  Q186282: basilica_di_santa_maria_maggiore,
  Q609293: basilica_di_santa_maria_in_cosmedin,
  Q486382: castel_sant_angelo,
  Q719794: chiesa_del_gesu,
  Q1192577: chiesa_di_sant_agnese_in_agone,
  Q1324617: chiesa_di_sant_ivo_alla_sapienza,
  Q192784: colonna_traiana,
  Q655470: fontana_dei_quattro_fiumi,
  Q770847: mausoleo_di_augusto,
  Q478642: mercati_di_traiano,
  Q625149: mura_aureliane,
  Q859735: necropoli_della_banditaccia,
  Q1012797: ostia_citta_antica,
  Q2033373: palazzetto_dello_sport_roma,
  Q597957: palazzo_farnese_caprarola,
  Q848386: palazzo_farnese_roma,
  Q1639175: palazzo_dei_papi_viterbo,
  Q223079: palazzo_del_quirinale,
  Q1283476: palazzo_della_civilta_italiana,
  Q15124814: piazza_di_spagna,
  Q725404: piramide_cestia,
  Q870476: ponte_sant_angelo,
  Q751318: porta_maggiore,
  Q3949669: santuario_della_fortuna_primigenia,
  Q159884: stadio_olimpico_roma,
  Q754485: stazione_di_roma_termini,
  Q659138: teatro_di_marcello,
  Q746721: tempio_di_saturno,
  Q502098: terme_di_caracalla,
  Q272777: villa_adriana,
  Q746063: villa_d_este_tivoli,
  Q506234: vittoriano,
};
export const LOTTO_C = {
  Q306153: abbazia_di_san_galgano,
  Q573881: basilica_di_san_lorenzo_firenze,
  Q844337: basilica_di_san_miniato_al_monte,
  Q51177: basilica_di_santa_croce,
  Q51175: basilica_di_santa_maria_novella,
  Q1519975: basilica_di_santo_spirito,
  Q732511: battistero_di_san_giovanni_firenze,
  Q1140023: campanile_di_giotto,
  Q600355: cappella_pazzi,
  Q1282278: cattedrale_di_san_martino_lucca,
  Q1883452: chiesa_di_san_biagio_montepulciano,
  Q1426967: chiesa_di_santa_maria_della_spina,
  Q3678246: cisternone_livorno,
  Q282554: duomo_di_siena,
  Q51252: galleria_degli_uffizi,
  Q839746: loggia_della_signoria,
  Q91228: monteriggioni,
  Q911047: palazzo_medici_riccardi,
  Q29286: palazzo_pitti,
  Q1190961: palazzo_pubblico_siena,
  Q923702: palazzo_rucellai,
  Q521619: palazzo_strozzi,
  Q271928: palazzo_vecchio,
  Q1257947: spedale_degli_innocenti,
  Q270474: stadio_artemio_franchi,
  Q800761: stazione_di_firenze_santa_maria_novella,
  Q2265902: torre_guinigi,
};
export const LOTTO_D = {
  Q2276731: castello_di_duino,
  Q1048860: castello_di_san_giusto,
  Q1153749: castello_di_udine,
  Q1736225: cattedrale_di_san_giusto_trieste,
  Q752327: faro_della_vittoria_trieste,
  Q28009640: loggia_del_lionello,
  Q498934: sacrario_militare_di_redipuglia,
  Q3949586: santuario_mariano_di_monte_grisa,
  Q1273657: tempio_serbo_ortodosso_della_santissima_trinita_e_di_san_spiridione,
  Q385925: abbazia_di_novacella,
  Q3662081: castel_beseno,
  Q376571: castel_roncolo,
  Q1654198: castel_tirolo,
  Q247451: castello_del_buonconsiglio,
  Q1895970: duomo_di_bolzano,
  Q621060: duomo_di_trento,
  Q212164: forte_di_fortezza,
  Q15057316: muse_museo,
  Q1227395: monastero_di_sabiona,
  Q1262248: arsenale_di_venezia,
  Q284719: basilica_palladiana,
  Q155225: basilica_dei_santi_giovanni_e_paolo_venezia,
  Q830807: basilica_del_redentore,
  Q713558: basilica_di_san_giorgio_maggiore,
  Q1763642: basilica_di_san_zeno,
  Q810139: basilica_di_sant_antonio_di_padova,
  Q1149886: basilica_di_santa_maria_assunta_torcello,
  Q224961: basilica_di_santa_maria_gloriosa_dei_frari,
  Q52531: basilica_di_santa_maria_della_salute,
  Q957551: ca_foscari_palazzo,
  Q1052171: ca_rezzonico,
  Q820872: ca_d_oro,
  Q754194: campanile_di_san_marco,
  Q963954: cappella_degli_scrovegni,
  Q223942: gran_teatro_la_fenice,
  Q770350: mose,
  Q3992600: memoriale_brion,
  Q110971862: mura_di_cittadella,
  Q598892: orto_botanico_di_padova,
  Q1585745: palazzo_contarini_del_bovolo,
  Q2517428: palazzo_della_ragione_padova,
  Q540546: ponte_pietra,
  Q608492: ponte_vecchio_bassano_del_grappa,
  Q52517: ponte_dei_sospiri,
  Q52501: ponte_della_costituzione,
  Q902532: teatro_olimpico,
  Q3983177: tempio_canoviano,
  Q966625: torre_dell_orologio_venezia,
  Q1071495: villa_barbaro,
};
export const LOTTO_E = {
  Q334365: abbazia_di_san_fruttuoso,
  Q1306549: cattedrale_di_san_lorenzo_genova,
  Q2047566: palazzo_ducale_genova,
  Q2034331: palazzo_rosso_genova,
  Q835461: porta_soprana,
  Q84709324: viadotto_genova_san_giorgio,
  Q810080: basilica_di_san_lorenzo_milano,
  Q1071570: basilica_di_sant_ambrogio,
  Q1581882: basilica_di_sant_andrea_mantova,
  Q2501413: bosco_verticale,
  Q2719120: casa_del_fascio_como,
  Q3662370: castello_scaligero_sirmione,
  Q23354: castello_sforzesco,
  Q654443: certosa_di_pavia,
  Q244952: chiesa_di_santa_maria_delle_grazie_milano,
  Q726842: crespi_d_adda,
  Q1236608: duomo_di_monza,
  Q51112: galleria_vittorio_emanuele_ii,
  Q1635704: palazzo_ducale_mantova,
  Q636691: ponte_san_michele,
  Q133566: stadio_giuseppe_meazza,
  Q801193: stazione_di_milano_centrale,
  Q2368198: torrazzo_di_cremona,
  Q963111: torre_unicredit,
  Q1156274: torre_velasca,
  Q2639843: basilica_di_san_gaudenzio,
  Q958699: duomo_di_torino,
  Q256790: forte_di_fenestrelle,
  Q1478414: lingotto_comprensorio,
  Q19834: palazzina_di_caccia_di_stupinigi,
  Q3889703: palazzo_borromeo_isola_bella,
  Q19829: palazzo_carignano,
  Q19826: palazzo_madama_e_casaforte_degli_acaja,
  Q19824: palazzo_reale_torino,
  Q3891308: palazzo_del_lavoro,
  Q18288893: ponte_del_diavolo_lanzo_torinese,
  Q1054755: porta_palatina,
  Q19881: sacra_di_san_michele,
  Q3471751: santuario_di_vicoforte,
  Q1891991: arco_di_augusto_aosta,
  Q112485: castel_savoia,
  Q607126: castello_di_fenis,
  Q1147746: castello_di_issogne,
  Q937190: castello_di_verres,
  Q978797: cattedrale_di_aosta,
  Q3908766: porta_pretoriana_aosta,
  Q23012356: skyway_monte_bianco,
  Q3527911: teatro_romano_di_aosta,
};
export const LOTTO_F = {
  Q3603228: abbazia_di_san_giovanni_in_venere,
  Q944515: alba_fucens,
  Q3662360: castello_piccolomini_celano,
  Q1166100: castello_di_rocca_calascio,
  Q2942549: duomo_di_atri,
  Q3076103: fontana_delle_99_cannelle,
  Q1438933: forte_spagnolo,
  Q3908081: ponte_del_mare,
  Q810103: basilica_di_san_petronio,
  Q721817: basilica_di_san_vitale_ravenna,
  Q832278: basilica_di_sant_apollinare_nuovo,
  Q1256487: battistero_neoniano,
  Q2883692: battistero_di_parma,
  Q1048836: castello_estense,
  Q753721: duomo_di_modena,
  Q1753598: forte_di_san_leo,
  Q569767: ghirlandina,
  Q644288: mausoleo_di_galla_placidia,
  Q289427: mausoleo_di_teodorico,
  Q2047639: palazzo_dei_diamanti,
  Q17651429: ponte_dei_trepponti,
  Q1775907: rocchetta_mattei,
  Q2004104: santuario_della_madonna_di_san_luca,
  Q1268593: tempio_malatestiano,
  Q1784259: torri_di_bologna,
  Q1509102: arco_di_traiano_ancona,
  Q654996: basilica_della_santa_casa,
  Q3662625: castello_di_gradara,
  Q52861: duomo_di_ancona,
  Q3828230: lazzaretto_di_ancona,
  Q1267721: palazzo_ducale_urbino,
  Q2103727: ponte_romano_di_solesta,
  Q3939407: rocca_roveresca_mondavio,
  Q1060110: sferisterio_di_macerata,
  Q16600397: basilica_santuario_di_maria_santissima_addolorata,
  Q3662339: castello_monforte,
  Q3747321: fontana_fraterna,
  Q21552374: santuario_italico_di_pietrabbondante,
  Q810106: basilica_di_santa_chiara,
  Q4706745: basilica_di_santa_maria_degli_angeli,
  Q10924: duomo_di_orvieto,
  Q1435815: fontana_maggiore,
  Q3361073: palazzo_dei_consoli,
  Q2004573: palazzo_dei_priori_perugia,
  Q16591375: ponte_delle_torri,
  Q3939371: rocca_albornoziana_spoleto,
  Q11836: tempio_di_minerva_assisi,
  Q3585432: tempio_di_santa_maria_della_consolazione,
};
export const LOTTO_G = {
  Q3662646: castello_di_lagopesole,
  Q3662690: castello_di_melfi,
  Q3685200: complesso_della_santissima_trinita,
  Q2350404: sassi_di_matera,
  Q3662304: castello_aragonese_reggio_calabria,
  Q747888: cattolica_di_stilo,
  Q41354479: santuario_di_santa_maria_dell_isola,
  Q3621968: tempio_di_hera_lacinia,
  Q474970: anfiteatro_campano,
  Q2015116: anfiteatro_romano_di_pompei,
  Q2142241: arco_di_traiano_benevento,
  Q1048627: castel_sant_elmo,
  Q645041: castel_dell_ovo,
  Q1048809: castello_aragonese_ischia,
  Q1051820: certosa_di_padula,
  Q686306: duomo_di_amalfi,
  Q256486: duomo_di_napoli,
  Q1007726: galleria_umberto_i,
  Q290549: museo_nazionale_di_capodimonte,
  Q426339: palazzo_reale_napoli,
  Q178813: scavi_archeologici_di_ercolano,
  Q3970269: stazione_di_napoli_afragola,
  Q628491: teatro_di_san_carlo,
  Q51812: alberobello,
  Q550514: basilica_di_san_nicola,
  Q844111: basilica_di_santa_croce_lecce,
  Q450145: castello_aragonese_taranto,
  Q3239505: castello_di_otranto,
  Q790430: castello_normanno_svevo_bari,
  Q513023: cattedrale_di_trani,
  Q28375947: faro_di_capo_santa_maria_di_leuca,
  Q1058770: metaponto_sito_archeologico,
  Q844249: ponte_di_san_francesco_di_paola,
  Q1448870: santuario_di_san_michele_arcangelo,
  Q328698: stadio_san_nicola,
  Q3981620: tempio_delle_tavole_palatine,
};
export const LOTTO_H = {
  Q1543539: basilica_di_saccargia,
  Q3636123: bastione_san_remy,
  Q1189476: chiesa_di_nostra_signora_di_mesumundu,
  Q1945976: monte_d_accoddi,
  Q56258655: nuraghe_santu_antine,
  Q3909152: porto_flavia,
  Q2222846: santuario_nuragico_di_santa_cristina,
  Q736689: tharros,
  Q587949: castello_maniace,
  Q841683: castello_di_lombardia,
  Q21551902: castello_di_venere,
  Q749677: cattedrale_di_noto,
  Q1478407: cattedrale_di_palermo,
  Q2066497: chiesa_di_san_cataldo_palermo,
  Q1354756: duomo_di_cefalu,
  Q587824: duomo_di_san_giorgio_modica,
  Q1736222: duomo_di_siracusa,
  Q1000054: la_zisa,
  Q1473825: palazzo_dei_normanni,
  Q3057824: scalinata_di_santa_maria_del_monte,
  Q692847: segesta,
  Q952173: selinunte,
  Q261439: teatro_massimo_vittorio_emanuele,
  Q747484: teatro_antico_di_taormina,
  Q1058967: teatro_greco_di_siracusa,
  Q16616273: tonnara_di_scopello,
  Q505617: villa_romana_del_casale,
};
// Le opere della versione 7: il loro posto è quello del provvisorio del loro tipo (wonders.js, planWonders).
export const NUOVE = { ...LOTTO_A, ...LOTTO_B, ...LOTTO_C, ...LOTTO_D, ...LOTTO_E, ...LOTTO_F, ...LOTTO_G, ...LOTTO_H };
export const WORKS = { ...TEMPLI, ...TORRI, ...PONTI, ...ACQUE, ...NUOVE };
