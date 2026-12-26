
/* Firebase: account tecnico condiviso. La password non viene salvata nel codice. */
const firebaseConfig = {
  apiKey: "AIzaSyBvr7QMTxUKzeivUygRA5UViNfocP4CJms",
  authDomain: "ordini-ristorante-a4117.firebaseapp.com",
  databaseURL: "https://ordini-ristorante-a4117-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "ordini-ristorante-a4117",
  storageBucket: "ordini-ristorante-a4117.firebasestorage.app",
  messagingSenderId: "866179744507",
  appId: "1:866179744507:web:1cc9b58087c3577cdb665e"
};
let sharedDatabase = null, remoteReady = false, applyingRemote = false;
let remoteWriteTimer = null;

function startFirebase() {
  try {
    firebase.initializeApp(firebaseConfig);
    sharedDatabase = firebase.database();
    connectSharedData();
  } catch (error) {
    console.error("Firebase non disponibile:", error);
    toast("Collegamento al database non riuscito.");
  }
}

function connectSharedData() {
  if (!sharedDatabase || remoteReady) return;
  const sharedRef = sharedDatabase.ref("ordiniRistorante/sharedState");
  sharedRef.on("value", snapshot => {
    const remoteState = snapshot.val();
    applyingRemote = true;
    if (remoteState && Array.isArray(remoteState.products)) {
      state = remoteState;
      state.selected = state.selected || {};
      state.history = state.history || [];
      state.notes = state.notes || [];
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e) {}
      render();
    } else {
      sharedRef.set(state).catch(error => {
        console.error(error);
        toast("Non riesco a inizializzare i dati condivisi.");
      });
    }
    applyingRemote = false;
    remoteReady = true;
  }, error => {
    console.error(error);
    toast("Errore di sincronizzazione: controlla le regole Firebase.");
  });
}

function queueRemoteSave() {
  if (!sharedDatabase || !remoteReady || applyingRemote) return;
  clearTimeout(remoteWriteTimer);
  remoteWriteTimer = setTimeout(() => {
    sharedDatabase.ref("ordiniRistorante/sharedState").set(state).catch(error => {
      console.error(error);
      toast("Sincronizzazione non riuscita. Verifica la connessione.");
    });
  }, 350);
}

const DEFAULT = [
["Acqua e bevande",[
"Acqua naturale","Acqua frizzante",
"Bottigliette acqua naturale","Bottigliette acqua frizzante",
"Succo ACE","Succo arancia rossa","Succo ananas"]],
["Latte e derivati",[
"Latte","Latte senza lattosio","Latte di soia"]],
["Marmellate",[
"Marmellata fragola (vaso)","Marmellata albicocca (vaso)",
"Marmellata fragola","Marmellata albicocca","Marmellata pesca",
"Marmellata prugna","Marmellata arancia",
"Marmellata ciliegia","Marmellata frutti di bosco",
"Marmellata light"]],
["Cereali, semi e biscotti",[
"Cereali Cornflakes","Cereali riso al cioccolato",
"Cereali riso bianco","Muesli frutta","Muesli cioccolato",
"Frutta esotica (confezione)","Semi di lino",
"Semi di girasole","Biscotti"]],
["Yogurt e formaggi",[
"Yogurt naturale (kg)","Yogurt naturale monoporzione",
"Yogurt frutta (kg)","Yogurt frutta monoporzione",
"Yogurt senza lattosio monoporzione","Ricottine",
"Philadelphia monoporzione","Formaggini monoporzione"]],
["Tè e infusi",[
"Tè classico","Tè verde","Tè frutti rossi","Camomilla"]],
["Creme e prodotti da colazione",[
"Nutella Ferrero monoporzione","Nocciolata monoporzione",
"Miele monoporzione","Burrini monoporzione",
"Fette biscottate classiche","Fette biscottate integrali"]],
["Pasticceria e prodotti da forno",[
"Krapfen","Cornetti cioccolato","Cornetti crema",
"Cornetti marmellata","Cornetti vuoti"]],
["Pane",[
"Filone nero","Pane crosta","Pane mix","Baguette","Pan bauletto"]],
["Prodotti senza glutine",[
"Cornetti celiaci","Pane celiaco","Torta per celiaci",
"Merendine per celiaci","Biscotti celiaci"]],
["Frutta fresca",[
"Kiwi","Arance","Mandarini","Mele","Ananas","Melone"]],
["Surgelati e dessert",[
"Gelato vaschetta","Torta gelato"]],
["Vini",[
"1. Prosecco “Trevisano Dry”",
"2. Prosecco DOCG “Valdobbiadene Brut”",
"3. Trento DOC 36 mesi “Blanc de Blancs”",
"4. Trento DOC “Alperegis”",
"5. Trento DOC “Brut”"
]]
];

const KEY = "ordiniRistorante_v2";
const uid = () => Math.random().toString(36).slice(2,10);

function initialProducts() {
  return DEFAULT.flatMap(([category,names]) =>
    names.map(name => ({id:uid(),name,category}))
  );
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.products)) return saved;
  } catch(e) {}
  return {products:initialProducts(),selected:{},history:[],bakeryHistory:[]};
}

const BACKUP_PRODUCTS = [{"id":"i2bb4zta","name":"Acqua naturale","category":"Acqua e bevande"},{"id":"c3h1qib8","name":"Acqua frizzante","category":"Acqua e bevande"},{"id":"zicdmenj","name":"Bottigliette acqua naturale","category":"Acqua e bevande"},{"id":"lzignc0o","name":"Bottigliette acqua frizzante","category":"Acqua e bevande"},{"id":"eg87ukhs","name":"Succo ACE","category":"Acqua e bevande"},{"id":"6uwk61n0","name":"Succo arancia rossa","category":"Acqua e bevande"},{"id":"u69lbpna","name":"Succo ananas","category":"Acqua e bevande"},{"id":"y36hl9qb","name":"Latte","category":"Latte e derivati"},{"id":"m9gnzb61","name":"Latte senza lattosio","category":"Latte e derivati"},{"id":"qnksjcw0","name":"Latte di soia","category":"Latte e derivati"},{"id":"azrl8d1y","name":"Marmellata fragola (vaso)","category":"Marmellate"},{"id":"1sipmzon","name":"Marmellata albicocca (vaso)","category":"Marmellate"},{"id":"7wn9djcy","name":"Marmellata fragola","category":"Marmellate"},{"id":"aatnuf54","name":"Marmellata albicocca","category":"Marmellate"},{"id":"k2nqiet3","name":"Marmellata pesca","category":"Marmellate"},{"id":"9tyj5nux","name":"Marmellata prugna","category":"Marmellate"},{"id":"kown4ez2","name":"Marmellata arancia","category":"Marmellate"},{"id":"znqa26m9","name":"Marmellata ciliegia","category":"Marmellate"},{"id":"1xpsykpe","name":"Marmellata frutti di bosco","category":"Marmellate"},{"id":"yfohsbur","name":"Marmellata light","category":"Marmellate"},{"id":"nmu53jno","name":"Cereali Cornflakes","category":"Cereali, semi e biscotti"},{"id":"7lth40kg","name":"Cereali riso al cioccolato","category":"Cereali, semi e biscotti"},{"id":"gscczos6","name":"Cereali riso bianco","category":"Cereali, semi e biscotti"},{"id":"y02a62v3","name":"Muesli frutta","category":"Cereali, semi e biscotti"},{"id":"gabaav5x","name":"Muesli cioccolato","category":"Cereali, semi e biscotti"},{"id":"lle29dii","name":"Frutta esotica (confezione)","category":"Cereali, semi e biscotti"},{"id":"kc1q9745","name":"Semi di lino","category":"Cereali, semi e biscotti"},{"id":"l1ufz2n1","name":"Semi di girasole","category":"Cereali, semi e biscotti"},{"id":"0ibs46q7","name":"Biscotti","category":"Cereali, semi e biscotti"},{"id":"f713t92n","name":"Yogurt naturale (kg)","category":"Yogurt e formaggi"},{"id":"17osuss1","name":"Yogurt naturale monoporzione","category":"Yogurt e formaggi"},{"id":"lsabtt1b","name":"Yogurt frutta (kg)","category":"Yogurt e formaggi"},{"id":"lq9f67ee","name":"Yogurt frutta monoporzione","category":"Yogurt e formaggi"},{"id":"6gaibaps","name":"Yogurt senza lattosio monoporzione","category":"Yogurt e formaggi"},{"id":"47jyguzf","name":"Ricottine","category":"Yogurt e formaggi"},{"id":"umydntgd","name":"Philadelphia monoporzione","category":"Yogurt e formaggi"},{"id":"1mfwshoz","name":"Formaggini monoporzione","category":"Yogurt e formaggi"},{"id":"ycou9k64","name":"Tè classico","category":"Tè e infusi"},{"id":"qks7bx0m","name":"Tè verde","category":"Tè e infusi"},{"id":"z6xotozz","name":"Tè frutti rossi","category":"Tè e infusi"},{"id":"d69m9hdv","name":"Camomilla","category":"Tè e infusi"},{"id":"to820562","name":"Nutella Ferrero monoporzione","category":"Creme e prodotti da colazione"},{"id":"ine8y5gf","name":"Nocciolata monoporzione","category":"Creme e prodotti da colazione"},{"id":"y0fkome8","name":"Miele monoporzione","category":"Creme e prodotti da colazione"},{"id":"oeacesus","name":"Burrini monoporzione","category":"Creme e prodotti da colazione"},{"id":"9br7oteu","name":"Fette biscottate classiche","category":"Creme e prodotti da colazione"},{"id":"l8rdxzt8","name":"Fette biscottate integrali","category":"Creme e prodotti da colazione"},{"id":"vabdu6gf","name":"Krapfen","category":"Pasticceria e prodotti da forno"},{"id":"oap1tlch","name":"Cornetti cioccolato","category":"Pasticceria e prodotti da forno"},{"id":"nkmbf1fr","name":"Cornetti crema","category":"Pasticceria e prodotti da forno"},{"id":"rkbjvpcr","name":"Cornetti marmellata","category":"Pasticceria e prodotti da forno"},{"id":"xz8asgfa","name":"Cornetti vuoti","category":"Pasticceria e prodotti da forno"},{"id":"jiq16jsb","name":"Filone nero","category":"Pane"},{"id":"s5svxjet","name":"Pane crosta","category":"Pane"},{"id":"bvhnexno","name":"Pane mix","category":"Pane"},{"id":"xu395abj","name":"Baguette","category":"Pane"},{"id":"azqbe4vj","name":"Pan bauletto","category":"Pane"},{"id":"r6gl7pfr","name":"Cornetti celiaci","category":"Prodotti senza glutine"},{"id":"8wc787xb","name":"Pane celiaco","category":"Prodotti senza glutine"},{"id":"5iru6zht","name":"Torta per celiaci","category":"Prodotti senza glutine"},{"id":"rdbvuj1n","name":"Merendine per celiaci","category":"Prodotti senza glutine"},{"id":"k0076c8o","name":"Biscotti celiaci","category":"Prodotti senza glutine"},{"id":"431afiyv","name":"Kiwi","category":"Frutta fresca"},{"id":"wlbnsxg5","name":"Arance","category":"Frutta fresca"},{"id":"c409bsvb","name":"Mandarini","category":"Frutta fresca"},{"id":"2ykemaw4","name":"Mele","category":"Frutta fresca"},{"id":"tmw8485e","name":"Ananas","category":"Frutta fresca"},{"id":"0ads4u0o","name":"Melone","category":"Frutta fresca"},{"id":"5mmjay3h","name":"Gelato vaschetta","category":"Surgelati e dessert"},{"id":"xndvfpe9","name":"Torta gelato","category":"Surgelati e dessert"},{"id":"fete8m5j","name":"1. Prosecco “Trevisano Dry”","category":"Vini","subtitle":"De Faveri, Veneto"},{"id":"bj0hh8lb","name":"2. Prosecco DOCG “Valdobbiadene Brut”","category":"Vini","subtitle":"De Faveri, Veneto"},{"id":"n1huf15s","name":"3. Trento DOC 36 mesi “Blanc de Blancs”","category":"Vini","subtitle":"Madonna delle Vittorie, Trentino"},{"id":"j4n54xx7","name":"4. Trento DOC “Alperegis”","category":"Vini","subtitle":"Rotari, Trentino"},{"id":"7uzqfmpg","name":"5. Trento DOC “Brut”","category":"Vini","subtitle":"Revi, Trentino"},{"id":"gowydpg7","name":"6. Trento DOC “Dosaggio Zero”","category":"Vini","subtitle":"Revi, Trentino"},{"id":"ambrx9uv","name":"7. Trento DOC “Pinot Nero Rosé”","category":"Vini","subtitle":"Madonna delle Vittorie, Trentino"},{"id":"m4b64y1r","name":"8. Trento DOC Blanc de Blancs “Maximum Brut”","category":"Vini","subtitle":"Ferrari, Trentino"},{"id":"rr0933t6","name":"9. Trento DOC Perlè “60 Mesi”","category":"Vini","subtitle":"Ferrari, Trentino"},{"id":"ynwehnwn","name":"10. Trento DOC Magnum 1,5 L “Maximum Brut”","category":"Vini","subtitle":"Ferrari, Trentino"},{"id":"6ezzwtlw","name":"11. Champagne “Réserve Impériale”","category":"Vini","subtitle":"Maison Moët & Chandon, Francia"},{"id":"82vayehn","name":"12. Champagne Dom Pérignon “Vintage Brut”","category":"Vini","subtitle":"Maison Moët & Chandon, Francia"},{"id":"q9zi34eb","name":"13. Müller Thurgau frizzante","category":"Vini","subtitle":"Concilio, Trentino"},{"id":"kwmwjhdb","name":"14. Müller Thurgau","category":"Vini","subtitle":"Bellaveder, Trentino"},{"id":"6b041i4o","name":"15. Chardonnay “Caliz”","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"k6i0uxq4","name":"16. Chardonnay","category":"Vini","subtitle":"Bellaveder, Trentino"},{"id":"ie59maqh","name":"17. Chardonnay Riserva","category":"Vini","subtitle":"Castel Firmian, Trentino"},{"id":"is5xua4l","name":"18. Pinot Bianco","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"ptcjtoay","name":"19. Pinot Bianco","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"a0wufre9","name":"20. Pinot Grigio “Contessa Manci”","category":"Vini","subtitle":"Cantina Trento, Trentino"},{"id":"5togq416","name":"21. Pinot Grigio","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"a5xajbsc","name":"22. Pinot Grigio Ramato","category":"Vini","subtitle":"Monfort, Trentino"},{"id":"zjrgrmd6","name":"23. Sauvignon Blanc “Argent”","category":"Vini","subtitle":"Cantina di Trento, Trentino"},{"id":"h8hha2lt","name":"24. Sauvignon Blanc “Kofl”","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"zr52xhdz","name":"25. Gewürztraminer","category":"Vini","subtitle":"Concilio, Trentino"},{"id":"09r0fw4a","name":"26. Gewürztraminer","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"mh1marnp","name":"27. Gewürztraminer “Arenis”","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"fpju6fu5","name":"28. Gewürztraminer","category":"Vini","subtitle":"Bellaveder, Trentino"},{"id":"h5y6goi5","name":"29. Teroldego Rotaliano “Braide”","category":"Vini","subtitle":"Cantina Trento, Trentino"},{"id":"jpiev8tp","name":"30. Teroldego Rotaliano","category":"Vini","subtitle":"Monfort, Trentino"},{"id":"12yohbg7","name":"31. Teroldego Rotaliano","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"rttxxgr1","name":"32. Teroldego Rotaliano Riserva","category":"Vini","subtitle":"Castel Firmian, Trentino"},{"id":"4r0jxxr9","name":"33. Teroldego Rotaliano Riserva “Sangue di Drago”","category":"Vini","subtitle":"Marco Donati, Trentino"},{"id":"zazl5seb","name":"34. Marzemino “Mozart”","category":"Vini","subtitle":"Cantina Trento, Trentino"},{"id":"xkc37qfk","name":"35. Marzemino","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"cibslpon","name":"36. Rebo","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"oynh265s","name":"37. Lagrein Dunkel","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"064zuns1","name":"38. Lagrein Dunkel","category":"Vini","subtitle":"Madonna delle Vittorie, Trentino"},{"id":"xlx9e3lv","name":"39. Lagrein Dunkel","category":"Vini","subtitle":"Bellaveder, Trentino"},{"id":"nhrmzbyq","name":"40. Lagrein Dunkel Riserva","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"nvtilsjg","name":"41. Cabernet Sauvignon","category":"Vini","subtitle":"Castel Firmian, Trentino"},{"id":"c1nybtpc","name":"42. Cabernet Sauvignon","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"kuwz6bhf","name":"43. Merlot","category":"Vini","subtitle":"Concilio, Trentino"},{"id":"dy7oihgm","name":"44. Merlot","category":"Vini","subtitle":"Simoncelli, Trentino"},{"id":"vqzzk5i1","name":"45. Merlot","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"fus6yra5","name":"46. Cabernet & Merlot “Curtis”","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"kxvz27s2","name":"47. Cabernet & Merlot “Summo Laco”","category":"Vini","subtitle":"Madonna delle Vittorie, Trentino"},{"id":"rr0jti4n","name":"48. Cabernet & Merlot “Mori Vecio”","category":"Vini","subtitle":"Cantina Trento, Trentino"},{"id":"u4hu21pp","name":"49. Pinot Nero","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"z2gk8zlp","name":"50. Pinot Nero","category":"Vini","subtitle":"Monfort, Trentino"},{"id":"88ezf95z","name":"51. Pinot Nero","category":"Vini","subtitle":"Fondazione Mach, Trentino"},{"id":"4h5paons","name":"52. Pinot Nero “San Lorenz”","category":"Vini","subtitle":"Bellaveder, Trentino"},{"id":"6dmqsqfg","name":"53. Pinot Nero Riserva “Glen”","category":"Vini","subtitle":"Kurtatsch, Alto Adige"},{"id":"178a3s0c","name":"54. Teroldego Rosato “Rosé”","category":"Vini","subtitle":"Marco Donati, Trentino"},{"id":"1s8tcmdw","name":"55. Chianti Superiore DOCG “Poggio Spino”","category":"Vini","subtitle":"Cantina Gentili, Toscana"},{"id":"ft62cilt","name":"56. Chianti Riserva DOCG “Le Cerrine”","category":"Vini","subtitle":"Cantina Gentili, Toscana"},{"id":"6fv2h3sl","name":"57. Supertuscan Merlot/Cabernet “Le Favorite”","category":"Vini","subtitle":"Cantina Gentili, Toscana"},{"id":"lzg8gz4c","name":"58. Rosso di Montalcino","category":"Vini","subtitle":"Castello Banfi, Toscana"},{"id":"74b91ir2","name":"59. Brunello di Montalcino","category":"Vini","subtitle":"Castello Banfi, Toscana"},{"id":"kop3wvtx","name":"60. Valpolicella Ripasso","category":"Vini","subtitle":"Santa Sofia, Veneto"},{"id":"ckdejd7v","name":"61. Valpolicella Classico “Montegrandella”","category":"Vini","subtitle":"Santa Sofia, Veneto"},{"id":"m6egixlk","name":"62. Amarone della Valpolicella","category":"Vini","subtitle":"Santa Sofia, Veneto"},{"id":"smfqk2qa","name":"63. Barolo DOCG","category":"Vini","subtitle":"Ca' Bianca, Piemonte"},{"id":"mksor4gd","name":"64. Gocce di Sole 0,375 L IGT","category":"Vini","subtitle":"Azienda Agricola Zanini, Trentino"},{"id":"t1er6jfg","name":"Cioccolata colazioni","category":"Pasticceria e prodotti da forno"},{"id":"e76ygoyd","name":"Caffé solubile","category":"Creme e prodotti da colazione"},{"id":"7yqnn7ir","name":"Caffé colazione","category":"Creme e prodotti da colazione"},{"id":"nx5e9mfl","name":"Olio extravergine","category":"Condimenti"},{"id":"emt8ylxm","name":"Olio piccante","category":"Condimenti"},{"id":"8wz4wzzj","name":"Aceto","category":"Condimenti"},{"id":"b8o5zmvw","name":"Aceto balsamico","category":"Condimenti"},{"id":"qj65efut","name":"Biscotti Natale","category":"Pasticceria e prodotti da forno"},{"id":"k9yzvhzr","name":"Maionese monoporzione","category":"Condimenti"},{"id":"tkh41v7v","name":"Ketchup monoporzione","category":"Condimenti"},{"id":"qj5lu02z","name":"Latte in polvere","category":"Creme e prodotti da colazione"},{"id":"w785p3nr","name":"Caffè in chicchi","category":"Creme e prodotti da colazione"},{"id":"yf18ul0y","name":"Anguria","category":"Frutta fresca"},{"id":"x1cryasg","name":"Fragole","category":"Frutta fresca"},{"id":"k1nr2777","name":"Gelato per celiaci","category":"Prodotti senza glutine"},{"id":"n8z1wpf3","name":"Vaschette in plastica","category":"Materiale e utensili"},{"id":"fy3tjxjf","name":"Pellicola trasparente","category":"Materiale e utensili"},{"id":"bj8s9egd","name":"Buste sacchetto colazione","category":"Materiale e utensili"},{"id":"pdnckjl2","name":"Bustine alimenti colazione","category":"Materiale e utensili"},{"id":"xtewvwpu","name":"Carta da forno","category":"Materiale e utensili"},{"id":"0xz052dm","name":"Forchette e coltelli plastica","category":"Materiale e utensili"},{"id":"8tccyaf1","name":"Buste alimenti trasparenti","category":"Materiale e utensili"},{"id":"svwe9g6i","name":"Calici vino","category":"Materiale e utensili"},{"id":"0vl7c4nj","name":"Calicini acqua","category":"Materiale e utensili"},{"id":"6dfbbxfh","name":"Bicchieri acqua colazione","category":"Materiale e utensili"},{"id":"36t0silw","name":"Bicchieri di plastica","category":"Materiale e utensili"},{"id":"1gdyre8i","name":"Tovaglioli colazione","category":"Materiale e utensili"},{"id":"4hg3zblr","name":"Tovaglioli cena","category":"Materiale e utensili"},{"id":"5u226msl","name":"Tovaglioli personale","category":"Materiale e utensili"},{"id":"3xcabg3v","name":"Tovaglioli zuppa","category":"Materiale e utensili"},{"id":"4jfqh42t","name":"Cavatappi","category":"Materiale e utensili"}];

let state = loadState();
state.bakeryHistory = Array.isArray(state.bakeryHistory) ? state.bakeryHistory : [];
state.notes = Array.isArray(state.notes) ? state.notes : [];
const WINE_SUBTITLES = {
  "1. Prosecco “Trevisano Dry”":"De Faveri, Veneto",
  "2. Prosecco DOCG “Valdobbiadene Brut”":"De Faveri, Veneto",
  "3. Trento DOC 36 mesi “Blanc de Blancs”":"Madonna delle Vittorie, Trentino",
  "4. Trento DOC “Alperegis”":"Rotari, Trentino",
  "5. Trento DOC “Brut”":"Revi, Trentino",
  "6. Trento DOC “Dosaggio Zero”":"Revi, Trentino",
  "7. Trento DOC “Pinot Nero Rosé”":"Madonna delle Vittorie, Trentino",
  "8. Trento DOC Blanc de Blancs “Maximum Brut”":"Ferrari, Trentino",
  "9. Trento DOC Perlè “60 Mesi”":"Ferrari, Trentino",
  "10. Trento DOC Magnum 1,5 L “Maximum Brut”":"Ferrari, Trentino",
  "11. Champagne “Réserve Impériale”":"Maison Moët & Chandon, Francia",
  "12. Champagne Dom Pérignon “Vintage Brut”":"Maison Moët & Chandon, Francia",
  "13. Müller Thurgau frizzante":"Concilio, Trentino",
  "14. Müller Thurgau":"Bellaveder, Trentino",
  "15. Chardonnay “Caliz”":"Kurtatsch, Alto Adige",
  "16. Chardonnay":"Bellaveder, Trentino",
  "17. Chardonnay Riserva":"Castel Firmian, Trentino",
  "18. Pinot Bianco":"Kurtatsch, Alto Adige",
  "19. Pinot Bianco":"Fondazione Mach, Trentino",
  "20. Pinot Grigio “Contessa Manci”":"Cantina Trento, Trentino",
  "21. Pinot Grigio":"Fondazione Mach, Trentino",
  "22. Pinot Grigio Ramato":"Monfort, Trentino",
  "23. Sauvignon Blanc “Argent”":"Cantina di Trento, Trentino",
  "24. Sauvignon Blanc “Kofl”":"Kurtatsch, Alto Adige",
  "25. Gewürztraminer":"Concilio, Trentino",
  "26. Gewürztraminer":"Fondazione Mach, Trentino",
  "27. Gewürztraminer “Arenis”":"Kurtatsch, Alto Adige",
  "28. Gewürztraminer":"Bellaveder, Trentino",
  "29. Teroldego Rotaliano “Braide”":"Cantina Trento, Trentino",
  "30. Teroldego Rotaliano":"Monfort, Trentino",
  "31. Teroldego Rotaliano":"Fondazione Mach, Trentino",
  "32. Teroldego Rotaliano Riserva":"Castel Firmian, Trentino",
  "33. Teroldego Rotaliano Riserva “Sangue di Drago”":"Marco Donati, Trentino",
  "34. Marzemino “Mozart”":"Cantina Trento, Trentino",
  "35. Marzemino":"Fondazione Mach, Trentino",
  "36. Rebo":"Fondazione Mach, Trentino",
  "37. Lagrein Dunkel":"Kurtatsch, Alto Adige",
  "38. Lagrein Dunkel":"Madonna delle Vittorie, Trentino",
  "39. Lagrein Dunkel":"Bellaveder, Trentino",
  "40. Lagrein Dunkel Riserva":"Kurtatsch, Alto Adige",
  "41. Cabernet Sauvignon":"Castel Firmian, Trentino",
  "42. Cabernet Sauvignon":"Fondazione Mach, Trentino",
  "43. Merlot":"Concilio, Trentino",
  "44. Merlot":"Simoncelli, Trentino",
  "45. Merlot":"Fondazione Mach, Trentino",
  "46. Cabernet & Merlot “Curtis”":"Kurtatsch, Alto Adige",
  "47. Cabernet & Merlot “Summo Laco”":"Madonna delle Vittorie, Trentino",
  "48. Cabernet & Merlot “Mori Vecio”":"Cantina Trento, Trentino",
  "49. Pinot Nero":"Kurtatsch, Alto Adige",
  "50. Pinot Nero":"Monfort, Trentino",
  "51. Pinot Nero":"Fondazione Mach, Trentino",
  "52. Pinot Nero “San Lorenz”":"Bellaveder, Trentino",
  "53. Pinot Nero Riserva “Glen”":"Kurtatsch, Alto Adige",
  "54. Teroldego Rosato “Rosé”":"Marco Donati, Trentino",
  "55. Chianti Superiore DOCG “Poggio Spino”":"Cantina Gentili, Toscana",
  "56. Chianti Riserva DOCG “Le Cerrine”":"Cantina Gentili, Toscana",
  "57. Supertuscan Merlot/Cabernet “Le Favorite”":"Cantina Gentili, Toscana",
  "58. Rosso di Montalcino":"Castello Banfi, Toscana",
  "59. Brunello di Montalcino":"Castello Banfi, Toscana",
  "60. Valpolicella Ripasso":"Santa Sofia, Veneto",
  "61. Valpolicella Classico “Montegrandella”":"Santa Sofia, Veneto",
  "62. Amarone della Valpolicella":"Santa Sofia, Veneto",
  "63. Barolo DOCG":"Ca' Bianca, Piemonte",
  "64. Gocce di Sole 0,375 L IGT":"Azienda Agricola Zanini, Trentino"
};
state.products.forEach(p => {
  if (WINE_SUBTITLES[p.name]) p.subtitle = WINE_SUBTITLES[p.name];
  const pluralNames = {
    "Cornetto crema":"Cornetti crema",
    "Cornetto marmellata":"Cornetti marmellata",
    "Cornetto vuoto":"Cornetti vuoti"
  };
  if(pluralNames[p.name]) p.name = pluralNames[p.name];
});
if(!state.products.some(p=>p.name.toLocaleLowerCase("it")==="marmellata pesca".toLocaleLowerCase("it"))) {
  state.products.push({id:uid(),name:"Marmellata pesca",category:"Marmellate"});
}
Object.entries(WINE_SUBTITLES).forEach(([name,subtitle]) => {
  if (!state.products.some(p => p.name === name)) {
    state.products.push({id:uid(),name,category:"Vini",subtitle});
  }
});

// Aggiorna automaticamente il catalogo con i prodotti del backup senza cancellare
// prodotti personalizzati, selezioni o storico già presenti sul dispositivo.
const knownCatalogItems = new Set(state.products.map(p => `${p.name}\u0000${p.category}`));
BACKUP_PRODUCTS.forEach(p => {
  const key = `${p.name}\u0000${p.category}`;
  if (!knownCatalogItems.has(key)) {
    state.products.push({id:p.id || uid(), name:p.name, category:p.category, ...(p.subtitle ? {subtitle:p.subtitle} : {})});
    knownCatalogItems.add(key);
  } else {
    const existing = state.products.find(x => x.name === p.name && x.category === p.category);
    if (existing && p.subtitle && !existing.subtitle) existing.subtitle = p.subtitle;
  }
});
let activeCategory = "Tutte";
persist();

function persist() {
  localStorage.setItem(KEY,JSON.stringify(state));
  queueRemoteSave();
}

function escapeHTML(s) {
  return String(s ?? "").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}

function categories() {
  const all = [...new Set([
    ...DEFAULT.map(([category])=>category),
    ...state.products.map(p=>p.category)
  ])];
  return all.filter(c=>c!=="Vini").sort((a,b)=>a.localeCompare(b,"it"))
    .concat(all.includes("Vini") ? ["Vini"] : []);
}

function chosen() {
  return state.products.filter(p=>state.selected[p.id]);
}

function switchAppTab(which) {
  const tabs = ["create","order","bakery"];
  tabs.forEach(tab => {
    const active = tab === which;
    const page = document.getElementById(tab === "create" ? "createTab" : tab === "order" ? "orderTab" : "bakeryTab");
    const button = document.getElementById(tab === "create" ? "createTabButton" : tab === "order" ? "orderTabButton" : "bakeryTabButton");
    page.classList.toggle("active", active);
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  if (which === "bakery") renderBakeryList();
}

function render() {
  document.getElementById("totalProducts").textContent=state.products.length;
  document.getElementById("selectedProducts").textContent=chosen().length;
  document.getElementById("totalCategories").textContent=categories().length;
  document.getElementById("today").textContent=
    "Data: "+new Date().toLocaleDateString("it-IT");
  renderTabs();
  renderProducts();
  renderOrder();
}

function renderTabs() {
  const all=["Tutte",...categories()];
  document.getElementById("tabs").innerHTML=all.map(c=>
    `<button class="tab ${activeCategory===c?"active":""}"
      onclick="setCategory('${escapeHTML(c)}')">${escapeHTML(c)}</button>`
  ).join("");
  const label=document.getElementById("categoryPickerLabel");
  if(label) label.textContent="Categorie: "+activeCategory;
}

function setCategory(c) {
  activeCategory=c;
  renderTabs();
  renderProducts();
  document.getElementById("categoryPickerLabel").textContent=
    "Categorie: "+c;
  document.getElementById("categoryPicker").open=false;
}

function renderProducts() {
  const q=document.getElementById("search").value.toLowerCase();
  const list=state.products.filter(p=>
    (activeCategory==="Tutte"||p.category===activeCategory) &&
    (p.name.toLowerCase().includes(q)||(p.subtitle||"").toLowerCase().includes(q)||p.category.toLowerCase().includes(q))
  ).sort((a,b)=>{
    const categoryOrder = categories().indexOf(a.category)-categories().indexOf(b.category);
    if (categoryOrder !== 0) return categoryOrder;
    if (a.category === "Vini" && b.category === "Vini") {
      const numberA = parseInt(a.name.match(/^\d+/)?.[0] || "0", 10);
      const numberB = parseInt(b.name.match(/^\d+/)?.[0] || "0", 10);
      return numberA-numberB;
    }
    return a.name.localeCompare(b.name,"it");
  });

  const cardHTML = p => `
    <div class="product ${state.selected[p.id]?"selected":""}">
      <label class="product-info">
        <input type="checkbox" ${state.selected[p.id]?"checked":""}
          onchange="toggleProduct('${p.id}',this.checked)">
        <span>${escapeHTML(p.name)}
          <small>${escapeHTML(p.subtitle || p.category)}</small>
        </span>
      </label>
      <select class="catalog-quantity" aria-label="Quantità per ${escapeHTML(p.name)}"
        ${state.selected[p.id]?"":"disabled"}
        onchange="changeCatalogQuantity('${p.id}',this.value)">
        ${["x1","x2","x3","x4"].map(q=>
          `<option value="${q}" ${(state.selected[p.id]||"x1")===q?"selected":""}>${q}</option>`
        ).join("")}
      </select>
    </div>`;

  const separateWines = activeCategory === "Tutte";
  const foods = separateWines ? list.filter(p=>p.category!=="Vini") : list;
  const wines = separateWines ? list.filter(p=>p.category==="Vini") : [];
  document.getElementById("products").innerHTML=foods.map(cardHTML).join("") ||
    (separateWines ? '<div class="empty">Nessun prodotto trovato.</div>' : '<div class="empty">Nessun prodotto trovato.</div>');

  const wineHost=document.getElementById("wineDisclosure");
  if (separateWines && wines.length) {
    const wasOpen=wineHost.querySelector("details")?.open || false;
    wineHost.innerHTML=`<details class="wine-disclosure" ${wasOpen?"open":""}>
      <summary><span>Vini (${wines.length})</span><span class="category-chevron">⌄</span></summary>
      <div class="products">${wines.map(cardHTML).join("")}</div>
    </details>`;
  } else {
    wineHost.innerHTML="";
  }
}

function toggleProduct(id,checked) {
  if(checked) state.selected[id]="x1";
  else delete state.selected[id];
  persist();
  render();
}

function renderOrder() {
  const list=chosen();
  const totalLines=list.length+state.notes.length;
  document.getElementById("orderCount").textContent=
    totalLines+" voci";

  const productRows=list.map(p=>`
      <div class="order-item">
        <div class="order-item-head">
          <div class="order-name">${escapeHTML(p.name)}${p.subtitle?`<small class="muted" style="display:block">${escapeHTML(p.subtitle)}</small>`:""}</div>
          <button type="button" class="remove" onclick="removeProduct('${p.id}')">Elimina</button>
        </div>
        <div class="order-controls">
          <select aria-label="Quantità per ${escapeHTML(p.name)}"
            onchange="changeQuantity('${p.id}',this.value)">
            ${["x1","x2","x3","x4"].map(q=>
              `<option value="${q}" ${state.selected[p.id]===q?"selected":""}>${q}</option>`
            ).join("")}
          </select>
        </div>
      </div>
    `).join("");

  const noteRows=state.notes.map((note,index)=>`
      <div class="order-item manual-note">
        <div class="order-item-head">
          <div class="order-name">${escapeHTML(note)}</div>
          <button type="button" class="remove" onclick="removeManualNote(${index})">Elimina</button>
        </div>
        <small class="muted">Aggiunta manuale</small>
      </div>
    `).join("");

  document.getElementById("orderList").innerHTML=totalLines ?
    productRows+noteRows :
    '<div class="empty">Nessun prodotto selezionato.<br>Spunta un alimento dal catalogo oppure aggiungi una nota.</div>';
}

function toggleOrderPanel() {
  const body=document.getElementById("orderBody");
  const button=document.getElementById("orderToggle");
  const willCollapse=!body.hidden;
  body.hidden=willCollapse;
  button.textContent=willCollapse?"Espandi":"Riduci";
  button.setAttribute("aria-expanded",String(!willCollapse));
}

function addManualNote() {
  const dialog=document.getElementById("manualNoteDialog");
  const input=document.getElementById("manualNoteInput");
  input.value="";
  dialog.showModal();
  setTimeout(()=>input.focus(),50);
}

function confirmManualNote() {
  const input=document.getElementById("manualNoteInput");
  const note=input.value.trim();
  if(!note) { input.focus(); toast("Scrivi una nota prima di aggiungerla."); return; }
  state.notes.push(note);
  persist();
  renderOrder();
  closeDialog("manualNoteDialog");
  toast("Nota aggiunta all’ordine.");
}

function removeManualNote(index) {
  if(index<0||index>=state.notes.length)return;
  state.notes.splice(index,1);
  persist();
  renderOrder();
}

function changeQuantity(id,value) {
  if(["x1","x2","x3","x4"].includes(value)) {
    state.selected[id]=value;
    persist();
    renderOrder();
  }
}

function changeCatalogQuantity(id,value) {
  if(!["x1","x2","x3","x4"].includes(value))return;
  state.selected[id]=value;
  persist();
  render();
}

function removeProduct(id) {
  delete state.selected[id];
  persist();
  render();
}

function resetOrder() {
  if(!chosen().length&&!state.notes.length)return;
  if(confirm("Vuoi azzerare tutte le selezioni e le aggiunte manuali?")) {
    state.selected={};
    state.notes=[];
    persist();
    render();
    toast("Selezione azzerata");
  }
}

function printOrder() {
  activePdfOrderDate = new Date();
  const list=chosen();
  if(!list.length&&!state.notes.length){toast("Seleziona almeno un prodotto o aggiungi una nota.");return;}

  let last="";
  let rows="";
  [...list].sort((a,b)=>a.category.localeCompare(b.category,"it")||
    a.name.localeCompare(b.name,"it")).forEach(p=>{
      if(last!==p.category) {
        last=p.category;
        rows+=`<tr class="category-row"><td colspan="2">${escapeHTML(last)}</td></tr>`;
      }
      rows+=`<tr><td>${escapeHTML(p.name)}${p.category==="Vini" && p.subtitle?`<small class="pdf-subtitle">${escapeHTML(p.subtitle)}</small>`:""}</td><td class="qty-cell">${escapeHTML(state.selected[p.id])}</td></tr>`;
    });
  if(state.notes.length) {
    rows+=`<tr class="category-row"><td colspan="2">Aggiunte manuali</td></tr>`;
    state.notes.forEach(note=>{
      rows+=`<tr><td>${escapeHTML(note)}</td></tr>`;
    });
  }

  document.getElementById("printRows").innerHTML=rows;
  document.getElementById("printDate").textContent=
    "Data ordine: "+new Date().toLocaleDateString("it-IT");
  showPrintPreview();
}

function showPrintPreview() {
  const area=document.getElementById("printArea");
  const preview=document.getElementById("printPreviewContent");
  if(!area||!preview) {
    toast("Impossibile preparare l'anteprima.");
    return;
  }
  preview.innerHTML=area.innerHTML;
  const dialog=document.getElementById("printPreviewDialog");
  if(!dialog.open) dialog.showModal();
}

let activePdfOrderDate = null;
let generatedOrderPDF = null;
let generatedOrderPDFUrl = null;

function pdfSafeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function getOrderPdfFilename() {
  const now = activePdfOrderDate || new Date();
  const day = now.getDate();
  const month = now.toLocaleDateString("it-IT", { month: "long" });
  return `${day} ${month} - lista sala.pdf`;
}

function buildOrderPDF() {
  const rowsEl = document.querySelector("#printArea #printRows");
  if (!rowsEl || !rowsEl.children.length) throw new Error("Ordine vuoto.");

  const orderDate = activePdfOrderDate || new Date();
  const dateLabel = "Data ordine: " + orderDate.toLocaleDateString("it-IT");

  // Mantiene le categorie e, per i vini, stampa numero, titolo e sottotitolo.
  const entries = [];
  let currentCategory = "";
  const wineNames = Object.keys(WINE_SUBTITLES);
  Array.from(rowsEl.children).forEach(tr => {
    const cells = tr.querySelectorAll("td");
    if (!cells.length) return;
    if (tr.classList.contains("category-row")) {
      currentCategory = cells[0].textContent.trim();
      entries.push({type:"category", name:currentCategory});
      return;
    }
    const nameEl = cells[0].querySelector(".pdf-title") || cells[0];
    const small = cells[0].querySelector(".pdf-subtitle, small");
    const name = (nameEl === cells[0] ? Array.from(cells[0].childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim() : nameEl.textContent.trim()) || cells[0].textContent.trim();
    const isWine = currentCategory.toLocaleLowerCase("it") === "vini";
    const wineIndex = isWine ? wineNames.indexOf(name) : -1;
    const subtitle = isWine ? ((small && small.textContent.trim()) || WINE_SUBTITLES[name] || "") : "";
    // I nomi dei primi vini contengono già il numero: non aggiungerlo una seconda volta.
    // Se il dato contiene prefissi duplicati, conserva una sola numerazione iniziale.
    let displayName = name.replace(/^(\s*\d+\.\s*)+/, (prefix) => {
      const match = prefix.match(/\d+/);
      return match ? `${match[0]}. ` : "";
    });
    if (isWine && !/^\s*\d+\.\s*/.test(displayName) && wineIndex >= 0) {
      displayName = `${wineIndex+1}. ${displayName}`;
    }
    const quantity = cells[1] && cells[1].textContent.trim() !== "x1" ? cells[1].textContent.trim() : "";
    entries.push({type:"item", name:displayName, subtitle, quantity, isWine});
  });
  if (!entries.length) throw new Error("Nessun alimento da esportare.");

  // PDF A4: titolo e sottotitolo dei vini con la stessa dimensione tipografica.
  const pageW = 595, pageH = 842;
  const margin = 48;
  const bottom = 54;
  const pages = [];
  let page = [];
  let y = 735;
  function wrapPdfLine(text, maxChars=78) {
    const words = String(text || "").split(/\s+/);
    const lines = []; let line = "";
    words.forEach(word => {
      const test = line ? line + " " + word : word;
      if (test.length > maxChars && line) { lines.push(line); line = word; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }
  function newPage(first) {
    if (page.length) pages.push(page);
    page = []; y = 735;
    if (first) {
      page.push({ kind: "title", y: 790, text: "ORDINE PRODOTTI SALA - HOTEL BELLEVUE" });
      page.push({ kind: "date", y: 766, text: dateLabel });
      page.push({ kind: "rule", y: 748 });
      page.push({ kind: "tableHeader", y: 728 });
      y = 700;
    } else {
      page.push({ kind: "continued", y: 790, text: "ORDINE PRODOTTI SALA - HOTEL BELLEVUE" });
      page.push({ kind: "rule", y: 772 });
    }
  }
  function itemLayout(entry) {
    if (entry.isWine) {
      const wineLine = entry.subtitle ? `${entry.name} - ${entry.subtitle}` : entry.name;
      return { height:25, titleLines:[wineLine], subtitleLines:[], isWine:true };
    }
    const titleLines = wrapPdfLine(entry.name, 76);
    const subtitleLines = entry.subtitle ? wrapPdfLine(entry.subtitle, 76) : [];
    const lineStep = 16;
    const subtitleGap = subtitleLines.length ? 9 : 0;
    const height = Math.max(23, titleLines.length * lineStep + subtitleGap + subtitleLines.length * lineStep + 8);
    return { height, titleLines, subtitleLines, isWine:false };
  }

  newPage(true);
  for (let i=0; i<entries.length; i++) {
    const entry = entries[i];
    if (entry.type === "category") {
      // Evita di lasciare il titolo di una nuova categoria in fondo alla pagina:
      // riserva spazio per il titolo e per i primi 2-3 prodotti (o tutti se sono meno).
      let firstItemsHeight = 0;
      let firstItemsCount = 0;
      for (let j=i+1; j<entries.length && entries[j].type === "item" && firstItemsCount<3; j++) {
        firstItemsHeight += itemLayout(entries[j]).height;
        firstItemsCount++;
      }
      const categoryStartHeight = 29 + firstItemsHeight;
      if (y - categoryStartHeight < bottom) newPage(false);
      page.push({kind:"category", y, name:entry.name});
      y -= 29;
    } else {
      // Una categoria già avviata può proseguire nella pagina successiva.
      const layout = itemLayout(entry);
      if (y - layout.height < bottom) newPage(false);
      page.push({
        kind:"item", y,
        titleLines:layout.titleLines,
        subtitleLines:layout.subtitleLines,
        quantity:entry.quantity,
        isWine:layout.isWine
      });
      y -= layout.height;
    }
  }
  if (page.length) pages.push(page);

  const objects = [];
  const reserve = () => { objects.push(""); return objects.length; };
  const add = value => { objects.push(value); return objects.length; };
  const catalogId = reserve();
  const pagesId = reserve();
  const fontId = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const boldFontId = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const pageIds = [];

  pages.forEach(pageContent => {
    let stream = "";
    pageContent.forEach(row => {
      if (row.kind === "title") {
        stream += `0.08 0.23 0.18 rg\nBT /F2 20 Tf ${margin} ${row.y} Td (${pdfSafeText(row.text)}) Tj ET\n`;
      } else if (row.kind === "date") {
        stream += `0.35 0.39 0.36 rg\nBT /F1 10 Tf ${margin} ${row.y} Td (${pdfSafeText(row.text)}) Tj ET\n`;
      } else if (row.kind === "continued") {
        stream += `0.08 0.23 0.18 rg\nBT /F2 20 Tf ${margin} ${row.y} Td (${pdfSafeText(row.text)}) Tj ET\n`;
      } else if (row.kind === "rule") {
        stream += `0.72 0.76 0.73 RG 0.8 w ${margin} ${row.y} m ${pageW-margin} ${row.y} l S\n`;
      } else if (row.kind === "tableHeader") {
        stream += `0.89 0.94 0.90 rg ${margin} ${row.y-7} ${pageW-2*margin} 23 re f\n`;
        stream += `0.78 0.82 0.79 RG 0.7 w ${margin} ${row.y-7} ${pageW-2*margin} 23 re S\n`;
        stream += `0.12 0.16 0.14 rg\nBT /F2 10 Tf ${margin+9} ${row.y+1} Td (Prodotto e quantita) Tj ET\n`;
      } else if (row.kind === "category") {
        const catH = 22;
        stream += `0.84 0.90 0.85 rg ${margin} ${row.y-6} ${pageW-2*margin} ${catH} re f\n`;
        stream += `0.78 0.84 0.80 RG 0.6 w ${margin} ${row.y-6} ${pageW-2*margin} ${catH} re S\n`;
        stream += `0.08 0.23 0.18 rg\nBT /F2 10 Tf ${margin+9} ${row.y+1} Td (${pdfSafeText(row.name.toUpperCase())}) Tj ET\n`;
      } else if (row.kind === "item") {
        stream += `0.16 0.19 0.17 rg\n`;
        const qtyText = row.quantity ? pdfSafeText(row.quantity) : "";
        const textX = margin + 7;
        if (row.isWine) {
          const line = `${row.titleLines[0] || ""}${qtyText ? "  " + qtyText : ""}`;
          const availableWidth = pageW - margin - 16 - textX;
          const estimatedWidth = line.length * 5.15;
          const horizontalScale = Math.min(100, Math.max(62, (availableWidth / Math.max(1, estimatedWidth)) * 100));
          stream += `BT /F1 10 Tf ${horizontalScale.toFixed(2)} Tz ${textX} ${row.y} Td (${pdfSafeText(line)}) Tj ET\n`;
        } else {
          let textY = row.y;
          row.titleLines.forEach((line, index) => {
            const lineWithQuantity = index === 0 && qtyText ? `${line}  ${qtyText}` : line;
            stream += `BT /F1 10 Tf ${textX} ${textY} Td (${pdfSafeText(lineWithQuantity)}) Tj ET\n`;
            textY -= 16;
          });
          if (row.subtitleLines.length) {
            textY -= 9;
            row.subtitleLines.forEach(line => {
              stream += `BT /F1 10 Tf ${textX} ${textY} Td (${pdfSafeText(line)}) Tj ET\n`;
              textY -= 16;
            });
          }
        }
        const boxHeight = row.isWine ? 17 : Math.max(23, row.titleLines.length * 16 + (row.subtitleLines.length ? 9 + row.subtitleLines.length * 16 : 0) + 8);
        stream += `0.78 0.82 0.79 RG 0.6 w ${margin} ${row.y-9} ${pageW-2*margin} ${boxHeight} re S\n`;
      }
    });
    const streamId = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = add(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageW} ${pageH}] ` +
      `/Resources << /Font << /F1 ${fontId} 0 R /F2 ${boldFontId} 0 R >> >> ` +
      `/Contents ${streamId} 0 R >>`
    );
    pageIds.push(pageId);
  });

  objects[catalogId-1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId-1] = `<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, index) => {
    offsets.push(pdf.length);
    pdf += `${index+1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(offset => {
    pdf += `${String(offset).padStart(10,"0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length+1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

function exportOrderPDF() {
  try {
    const blob = buildOrderPDF();
    const pdfFilename = getOrderPdfFilename();
    generatedOrderPDF = new File([blob], pdfFilename, { type: "application/pdf" });
    if (generatedOrderPDFUrl) URL.revokeObjectURL(generatedOrderPDFUrl);
    generatedOrderPDFUrl = URL.createObjectURL(blob);
    document.getElementById("openPdfLink").href = generatedOrderPDFUrl;

    const preview = document.getElementById("printPreviewDialog");
    if (preview && preview.open) preview.close();
    document.getElementById("pdfReadyMessage").textContent =
      "PDF creato. Tocca Condividi e scegli Salva su File, oppure Apri PDF.";
    document.getElementById("pdfReadyDialog").showModal();
  } catch (error) {
    console.error("Creazione PDF fallita:", error);
    toast("Errore nella creazione del PDF. Riprova.");
  }
}

async function shareOrderPDF() {
  if (!generatedOrderPDF) {
    toast("Prima crea il PDF.");
    return;
  }
  try {
    if (navigator.share && navigator.canShare &&
        navigator.canShare({ files: [generatedOrderPDF] })) {
      await navigator.share({
        files: [generatedOrderPDF],
        title: getOrderPdfFilename().replace(/\.pdf$/i, "")
      });
    } else {
      document.getElementById("pdfReadyMessage").textContent =
        "Condivisione file non disponibile qui. Tocca Apri PDF, poi Condividi > Salva su File.";
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      document.getElementById("pdfReadyMessage").textContent =
        "Condivisione non riuscita. Tocca Apri PDF e usa il menu Condividi di iPhone.";
    }
  }
}

function closePdfDialog() {
  const dialog = document.getElementById("pdfReadyDialog");
  if (dialog && dialog.open) dialog.close();
}

let editingHistoryId = null;

function saveOrder() {
  const list=chosen();
  if(!list.length&&!state.notes.length){toast("Nessun prodotto o aggiunta da salvare.");return;}
  const items=list.map(p=>({
    name:p.name,
    category:p.category,
    quantity:state.selected[p.id]
  }));
  state.notes.forEach(note=>items.push({
    name:note,
    category:"Aggiunte manuali",
    quantity:""
  }));
  const previousHistory = state.history.slice();
  if (editingHistoryId) {
    const index = state.history.findIndex(o => o.id === editingHistoryId);
    if (index >= 0) state.history[index] = {
      ...state.history[index],
      items
    };
    else state.history.unshift({id:uid(),date:new Date().toISOString(),items});
    editingHistoryId = null;
    const saveButton = document.getElementById("saveOrderButton");
    if (saveButton) saveButton.textContent = "Registra nello storico";
  } else {
    state.history.unshift({id:uid(),date:new Date().toISOString(),items});
    state.history=state.history.slice(0,100);
  }
  try {
    persist();
    toast("Ordine salvato nello storico.");
  } catch(error) {
    state.history = previousHistory;
    toast("Salvataggio non riuscito: controlla lo spazio disponibile nel browser.");
  }
}

function openHistory() {
  const el=document.getElementById("historyList");
  const entries = [
    ...(state.history || []).map(o => ({type:"order", id:o.id, date:o.date, count:(o.items || []).length, data:o})),
    ...(state.bakeryHistory || []).map(o => ({type:"bakery", id:o.id, date:o.date, count:Object.values(o.lists || {}).reduce((n,items)=>n+(Array.isArray(items)?items.length:0),0), data:o}))
  ].sort((a,b)=>new Date(b.date)-new Date(a.date));

  // Raggruppa le registrazioni per giorno locale, mantenendo separate le due liste.
  const days = new Map();
  entries.forEach(entry => {
    const date = new Date(entry.date);
    const dayKey = Number.isNaN(date.getTime()) ? String(entry.date) :
      `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
    if (!days.has(dayKey)) days.set(dayKey, {date, entries:[]});
    days.get(dayKey).entries.push(entry);
  });

  const renderEntry = entry => `
    <div class="history-day-list-row">
      <div class="history-day-list-info">
        <strong>${entry.type === "order" ? "Lista Ordine" : "Lista Forno"}</strong>
        <span>${entry.count} voci</span>
      </div>
      <div class="history-day-list-actions">
        <button onclick="${entry.type === "order" ? `printHistory('${entry.id}')` : `printBakeryHistory('${entry.id}')`}">Ristampa</button>
        <button onclick="${entry.type === "order" ? `editHistory('${entry.id}')` : `editBakeryHistory('${entry.id}')`}">Modifica</button>
        <button class="danger" onclick="${entry.type === "order" ? `deleteHistory('${entry.id}')` : `deleteBakeryHistory('${entry.id}')`}">Elimina</button>
      </div>
    </div>`;

  el.innerHTML = days.size ? [...days.values()].map(day => `
    <section class="history-day-card">
      <div class="history-day-date">${day.date.toLocaleDateString("it-IT", {weekday:"long", day:"numeric", month:"long", year:"numeric"})}</div>
      <div class="history-day-lists">${day.entries.map(renderEntry).join("")}</div>
    </section>
  `).join("") : '<div class="empty">Nessuna lista salvata.</div>';
  document.getElementById("historyDialog").showModal();
}

let pendingHistoryDeleteId = null;
let pendingHistoryAction = "delete";
let pendingHistoryType = "order";
let pendingBakeryHistoryId = null;

function saveBakeryHistory() {
  const snapshot = {
    id: bakeryEditingHistoryId || uid(),
    date: bakeryEditingHistoryId ? ((state.bakeryHistory || []).find(x => x.id === bakeryEditingHistoryId)?.date || new Date().toISOString()) : new Date().toISOString(),
    lists: JSON.parse(JSON.stringify(bakeryLists))
  };
  state.bakeryHistory = Array.isArray(state.bakeryHistory) ? state.bakeryHistory : [];
  const index = state.bakeryHistory.findIndex(item => item.id === snapshot.id);
  if (index >= 0) state.bakeryHistory[index] = snapshot;
  else state.bakeryHistory.unshift(snapshot);
  state.bakeryHistory = state.bakeryHistory.slice(0,200);
  persist();
  bakeryEditingHistoryId = null;
  const button = document.getElementById("saveBakeryHistoryButton");
  if (button) button.textContent = "Registra nello storico";
  toast(index >= 0 ? "Lista Forno aggiornata nello storico." : "Lista Forno salvata nello storico.");
}
function requestBakeryHistoryPassword(id, action) {
  if (!(state.bakeryHistory || []).some(item => item.id === id)) return;
  pendingBakeryHistoryId = id;
  pendingHistoryType = "bakery";
  pendingHistoryAction = action;
  document.getElementById("deleteHistoryPasswordDialog").querySelector("h2").textContent = action === "edit" ? "Conferma modifica" : "Conferma eliminazione";
  document.getElementById("deleteHistoryPasswordDialog").querySelector("p").textContent = action === "edit"
    ? "Per modificare questa lista Forno, inserisci la password di conferma."
    : "Per eliminare questa lista Forno dallo storico, inserisci la password di conferma.";
  document.getElementById("deleteHistoryPasswordInput").value = "";
  document.getElementById("deleteHistoryPasswordError").textContent = "";
  document.getElementById("historyDialog").close();
  document.getElementById("deleteHistoryPasswordDialog").showModal();
  setTimeout(() => document.getElementById("deleteHistoryPasswordInput").focus(), 80);
}
function editBakeryHistory(id) { requestBakeryHistoryPassword(id, "edit"); }
function deleteBakeryHistory(id) { requestBakeryHistoryPassword(id, "delete"); }
function printBakeryHistory(id) {
  const record = (state.bakeryHistory || []).find(item => item.id === id);
  if (!record) return;
  const lists = record.lists || {};
  const sections = Object.entries(BAKERY_SECTIONS).map(([key,config]) => {
    const visible = (Array.isArray(lists[key]) ? lists[key] : []).filter(item => (Number(item.qty)||0) > 0);
    if (!visible.length) return "";
    const rows = visible.map(item => `<div class="print-item"><span>${escapeHTML(item.name)}</span><strong>x ${Number(item.qty)||0}</strong></div>`).join("");
    const content = key === "remain" ? `<div class="remain-layout"><div>${rows}</div><p class="remain-note">Ricordati che i cornetti rimasti li trovi nella cella frigo della sala e vanno riscaldati!</p></div>` : rows;
    return `<h2>${escapeHTML(config.name)}</h2>${content}`;
  }).join("");
  const dateLabel = new Date(record.date).toLocaleDateString("it-IT");
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lista Forno ${dateLabel}</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#243129;padding:18px;margin:0;background:#f3f6f3}.toolbar{display:flex;gap:10px;padding:12px;background:#183c32;border-radius:0 0 14px 14px;margin:-18px -18px 22px}.toolbar button{border:0;border-radius:10px;padding:12px 16px;font-size:15px;font-weight:700;flex:1}.printbtn{background:#dcebdd;color:#183c32}.closebtn{background:#fff;color:#183c32}.sheet{background:#fff;border-radius:12px;padding:22px;max-width:760px;margin:0 auto}h1{font-size:21px;color:#183c32;margin:0 0 6px}h2{font-size:16px;color:#183c32;background:#e6eee8;padding:9px;border-radius:6px;margin:22px 0 8px}p{color:#66756d;margin:0 0 20px}.print-item{display:flex;align-items:baseline;gap:10px;padding:10px 9px;border-bottom:1px solid #dfe7e1;font-size:15px}.print-item strong{color:#183c32;background:#edf3ee;border-radius:5px;padding:2px 7px}.remain-layout{display:grid;grid-template-columns:1.15fr .85fr;gap:12px}.remain-note{padding:10px;background:#e5f0e6;border-radius:7px;font-size:12px}@media print{body{padding:0;background:#fff}.toolbar{display:none}.sheet{padding:0}}</style></head><body><div class="toolbar"><button class="printbtn" onclick="window.print()">Stampa</button><button class="closebtn" onclick="window.close()">Chiudi finestra</button></div><main class="sheet"><h1>PRODUZIONE CORNETTI E FORNO</h1><p>Data: ${dateLabel}</p>${sections || "<p>Nessun alimento con quantità maggiore di zero.</p>"}</main></body></html>`;
  const win = window.open("", "_blank");
  if (!win) { alert("Consenti l'apertura della finestra per ristampare la lista."); return; }
  win.document.open(); win.document.write(html); win.document.close();
  setTimeout(() => { try { win.focus(); win.print(); } catch(e) {} }, 500);
}

function deleteHistory(id) {
  const order = state.history.find(o => o.id === id);
  if (!order) return;
  pendingHistoryDeleteId = id;
  pendingHistoryType = "order";
  pendingHistoryAction = "delete";
  document.getElementById("deleteHistoryPasswordDialog").querySelector("h2").textContent = "Conferma eliminazione";
  document.getElementById("deleteHistoryPasswordDialog").querySelector("p").textContent = "Per eliminare questa lista dallo storico, inserisci la password di conferma.";
  document.getElementById("deleteHistoryPasswordInput").value = "";
  document.getElementById("deleteHistoryPasswordError").textContent = "";
  document.getElementById("historyDialog").close();
  document.getElementById("deleteHistoryPasswordDialog").showModal();
  setTimeout(() => document.getElementById("deleteHistoryPasswordInput").focus(), 80);
}

document.getElementById("deleteHistoryPasswordForm").addEventListener("submit", event => {
  event.preventDefault();
  const password = document.getElementById("deleteHistoryPasswordInput").value;
  if (password !== "bellevue") {
    document.getElementById("deleteHistoryPasswordError").textContent = "Password non corretta. Operazione non eseguita.";
    document.getElementById("deleteHistoryPasswordInput").select();
    return;
  }
  if (pendingHistoryType === "bakery") {
    const bakeryId = pendingBakeryHistoryId;
    const record = (state.bakeryHistory || []).find(item => item.id === bakeryId);
    if (!record) {
      closeDialog("deleteHistoryPasswordDialog");
      pendingBakeryHistoryId = null;
      openHistory();
      return;
    }
    if (pendingHistoryAction === "edit") {
      bakeryLists = JSON.parse(JSON.stringify(record.lists || {remain:[],make:[],bread:[]}));
      ["remain","make","bread"].forEach(section => { if (!Array.isArray(bakeryLists[section])) bakeryLists[section] = []; });
      saveBakeryList();
      renderBakeryList();
      renderBakeryTotals();
      bakeryEditingHistoryId = bakeryId;
      const saveButton = document.getElementById("saveBakeryHistoryButton");
      if (saveButton) saveButton.textContent = "Aggiorna nello storico";
      pendingBakeryHistoryId = null;
      closeDialog("deleteHistoryPasswordDialog");
      closeDialog("historyDialog");
      switchAppTab("bakery");
      toast("Lista Forno caricata: modifica e salva nello storico.");
      return;
    }
    state.bakeryHistory = state.bakeryHistory.filter(item => item.id !== bakeryId);
    persist();
    pendingBakeryHistoryId = null;
    closeDialog("deleteHistoryPasswordDialog");
    openHistory();
    toast("Lista Forno eliminata dallo storico.");
    return;
  }
  const id = pendingHistoryDeleteId;
  if (pendingHistoryAction === "edit") {
    pendingHistoryDeleteId = null;
    pendingHistoryAction = "delete";
    closeDialog("deleteHistoryPasswordDialog");
    proceedEditHistory(id);
    return;
  }
  const order = state.history.find(o => o.id === id);
  if (!order) {
    closeDialog("deleteHistoryPasswordDialog");
    pendingHistoryDeleteId = null;
    openHistory();
    return;
  }
  state.history = state.history.filter(o => o.id !== id);
  persist();
  pendingHistoryDeleteId = null;
  closeDialog("deleteHistoryPasswordDialog");
  openHistory();
  toast("Lista eliminata dallo storico.");
});

function editHistory(id) {
  const order = state.history.find(o => o.id === id);
  if (!order) return;
  pendingHistoryDeleteId = id;
  pendingHistoryType = "order";
  pendingHistoryAction = "edit";
  document.getElementById("deleteHistoryPasswordDialog").querySelector("h2").textContent = "Conferma modifica";
  document.getElementById("deleteHistoryPasswordDialog").querySelector("p").textContent = "Per modificare questa lista dello storico, inserisci la password di conferma.";
  document.getElementById("deleteHistoryPasswordInput").value = "";
  document.getElementById("deleteHistoryPasswordError").textContent = "";
  document.getElementById("historyDialog").close();
  document.getElementById("deleteHistoryPasswordDialog").showModal();
  setTimeout(() => document.getElementById("deleteHistoryPasswordInput").focus(), 80);
}

function proceedEditHistory(id) {
  const order = state.history.find(o => o.id === id);
  if (!order) return;
  state.selected = {};
  state.notes = [];
  order.items.forEach(item => {
    const product = state.products.find(p => p.name === item.name);
    if (product && item.category !== "Aggiunte manuali") {
      state.selected[product.id] = item.quantity || "x1";
    } else {
      state.notes.push(item.name);
    }
  });
  editingHistoryId = id;
  const saveButton = document.getElementById("saveOrderButton");
  if (saveButton) saveButton.textContent = "Aggiorna ordine";
  persist();
  render();
  document.getElementById("historyDialog").close();
  toast("Lista caricata: modifica prodotti e quantità, poi tocca Aggiorna ordine.");
}

function printHistory(id) {
  const o=state.history.find(x=>x.id===id);
  if(!o)return;
  activePdfOrderDate = new Date(o.date);
  let last="",rows="";
  [...o.items].sort((a,b)=>a.category.localeCompare(b.category,"it")||
    a.name.localeCompare(b.name,"it")).forEach(p=>{
      if(last!==p.category) {
        last=p.category;
        rows+=`<tr class="category-row"><td colspan="2">${escapeHTML(last)}</td></tr>`;
      }
      rows+=`<tr><td>${escapeHTML(p.name)}${p.category==="Vini"?`<small class="pdf-subtitle">${escapeHTML(p.subtitle || WINE_SUBTITLES[p.name] || "")}</small>`:""}</td><td class="qty-cell">${escapeHTML(p.quantity || "")}</td></tr>`;
    });
  document.getElementById("printRows").innerHTML=rows;
  document.getElementById("printDate").textContent=
    "Data ordine: "+new Date(o.date).toLocaleString("it-IT");
  document.getElementById("historyDialog").close();
  showPrintPreview();
}

function openManage() {
  renderManage();
  document.getElementById("manageDialog").showModal();
}

function renderManage() {
  document.getElementById("manageList").innerHTML=
    state.products.slice().sort((a,b)=>a.category.localeCompare(b.category,"it")||
      a.name.localeCompare(b.name,"it")).map(p=>`
      <div class="manage-row">
        <span>${escapeHTML(p.name)}<br>
          <small>${escapeHTML(p.subtitle || p.category)}</small>
        </span>
        <span style="display:flex;gap:5px">
          <button onclick="editProduct('${p.id}')">Modifica</button>
          <button class="danger" onclick="deleteProduct('${p.id}')">Elimina</button>
        </span>
      </div>
    `).join("");
}

function addProduct() {
  document.getElementById("productForm").reset();
  document.getElementById("editId").value="";
  document.getElementById("formTitle").textContent="Aggiungi prodotto";
  document.getElementById("categoryOptions").innerHTML=
    categories().map(c=>`<option value="${escapeHTML(c)}">`).join("");
  document.getElementById("manageDialog").close();
  document.getElementById("productDialog").showModal();
}

function editProduct(id) {
  const p=state.products.find(x=>x.id===id);
  if(!p)return;
  document.getElementById("editId").value=id;
  document.getElementById("newName").value=p.name;
  document.getElementById("newCategory").value=p.category;
  document.getElementById("formTitle").textContent="Modifica prodotto";
  document.getElementById("manageDialog").close();
  document.getElementById("productDialog").showModal();
}

document.getElementById("productForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=document.getElementById("editId").value;
  const name=document.getElementById("newName").value.trim();
  const category=document.getElementById("newCategory").value.trim();
  if(!name||!category)return;
  if(id) {
    const p=state.products.find(x=>x.id===id);
    if(p){p.name=name;p.category=category;}
  } else {
    state.products.push({id:uid(),name,category});
  }
  persist();
  document.getElementById("productDialog").close();
  render();
  toast("Prodotto salvato.");
});

function deleteProduct(id) {
  const p=state.products.find(x=>x.id===id);
  if(!p||!confirm("Eliminare "+p.name+"?"))return;
  state.products=state.products.filter(x=>x.id!==id);
  delete state.selected[id];
  persist();
  render();
  renderManage();
}

function downloadBackup() {
  const backupData = {...state, bakeryHistory:Array.isArray(state.bakeryHistory)?state.bakeryHistory:[], bakeryLists:JSON.parse(JSON.stringify(typeof bakeryLists !== "undefined" ? bakeryLists : {remain:[],make:[],bread:[]}))};
  const blob=new Blob([JSON.stringify(backupData,null,2)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="backup-ordini-ristorante.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

function importBackup(event) {
  const file=event.target.files[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    try {
      const data=JSON.parse(reader.result);
      if(!Array.isArray(data.products)||!Array.isArray(data.history))
        throw new Error();
      if(confirm("Importare il backup? I dati attuali verranno sostituiti.")) {
        const restoredBakeryLists = data.bakeryLists;
        delete data.bakeryLists;
        state=data;
        state.bakeryHistory = Array.isArray(state.bakeryHistory) ? state.bakeryHistory : [];
        persist();
        if (restoredBakeryLists && typeof restoredBakeryLists === "object") {
          bakeryLists = {
            remain:Array.isArray(restoredBakeryLists.remain)?restoredBakeryLists.remain:[],
            make:Array.isArray(restoredBakeryLists.make)?restoredBakeryLists.make:[],
            bread:Array.isArray(restoredBakeryLists.bread)?restoredBakeryLists.bread:[]
          };
          saveBakeryList();
          renderBakeryList();
          renderBakeryTotals();
        }
        render();
        toast("Backup completo importato: ordini e forno.");
      }
    } catch(e) {
      alert("File di backup non valido.");
    }
  };
  reader.readAsText(file);
  event.target.value="";
}

function closeDialog(id) {
  document.getElementById(id).close();
}

function toast(message) {
  const el=document.getElementById("toast");
  el.textContent=message;
  el.style.display="block";
  setTimeout(()=>el.style.display="none",2200);
}

// Blocca lo zoom con pinch e doppio tocco nell'app, mantenendo lo scorrimento normale.
document.addEventListener("gesturestart", event => event.preventDefault(), {passive:false});
document.addEventListener("gesturechange", event => event.preventDefault(), {passive:false});
document.addEventListener("gestureend", event => event.preventDefault(), {passive:false});
document.addEventListener("touchmove", event => {
  if (event.touches && event.touches.length > 1) event.preventDefault();
}, {passive:false});

render();
startFirebase();

if("serviceWorker" in navigator &&
   (location.protocol==="https:"||location.hostname==="localhost")) {
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}
