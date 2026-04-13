// @ts-nocheck
"use client";

import { useCallback, useState } from "react";

export type Role = "teacher" | "student";
export type CourseBand = "12" | "34";
export type ChallengeId = 0 | 1 | 2 | 3 | 4 | "4b" | 5 | 6 | 7 | 8 | 9 | 10;
export type AtlasTeam = { nome: string; puntos: number };

// ═══════════════════════════════════════════════════════════════════
// VERIFIED IMAGE URLs — WIKIMEDIA COMMONS (PUBLIC DOMAIN)
// ═══════════════════════════════════════════════════════════════════
const IMGS = {
  goya_saturno:    "https://upload.wikimedia.org/wikipedia/commons/8/82/Francisco_de_Goya%2C_Saturno_devorando_a_su_hijo_%281819-1823%29.jpg",
  velazquez_meninas: "https://upload.wikimedia.org/wikipedia/commons/3/31/Las_Meninas%2C_by_Diego_Vel%C3%A1zquez%2C_from_Prado_in_Google_Earth.jpg",
  bosco_xardin:    "https://upload.wikimedia.org/wikipedia/commons/a/ae/El_jard%C3%ADn_de_las_Delicias%2C_de_El_Bosco.jpg",
  bruegel_icaro:   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Pieter_Bruegel_the_Elder_-_Landscape_with_the_Fall_of_Icarus_-_WGA03321.jpg/1280px-Pieter_Bruegel_the_Elder_-_Landscape_with_the_Fall_of_Icarus_-_WGA03321.jpg",
  castelao_feixistas: "https://castelaonarede.wordpress.com/wp-content/uploads/2011/10/mart1.jpg",
};

// ═══════════════════════════════════════════════════════════════════
// ATTRIBUTION CONSTANTS
// ═══════════════════════════════════════════════════════════════════
const CITAS = {
  negro:       "Carlos Negro, Aplicación instantánea, Xerais, 2018.",
  bechopoemas: "Leire Bilbao, Bechopoemas e outras bestas, trad. Isaac Xubín, il. Maite Mutuberria, Kalandraka, 2014.",
  goya:        "Francisco de Goya, Saturno devorando ao seu fillo (1820-23). Museo del Prado. PD / Wikimedia Commons.",
  velazquez:   "Diego Velázquez, As Meninas (1656). Museo del Prado. PD / Wikimedia Commons.",
  bosco:       "Hieronymus Bosch, O Xardín das Delicias (c.1490-1510). Museo del Prado. PD / Wikimedia Commons.",
  bruegel:     "Atrib. Pieter Bruegel o Vello, Paisaxe coa caída de Ícaro (c.1560). Real Museo de Belas Artes, Bruxelas. PD / Wikimedia Commons.",
  castelao:    "Alfonso Daniel Rodríguez Castelao, Galicia Mártir (Valencia, 1937). Ministerio de Propaganda da República. Dominio público (†1950, PD-UE desde 2021). Orixinal: Museo de Pontevedra.",
  cajigal_arte:"Miguel Ángel Cajigal Vera (El Barroquista), Otra historia del arte, Lunwerg, 2021.",
  cajigal_arq: "Miguel Ángel Cajigal Vera (El Barroquista), Otra historia de la arquitectura, Lunwerg, 2021.",
  negro_mas:   "Carlos Negro, Masculino singular, Xerais, 2016.",
  garcia_gual: "Carlos García Gual, Historia mínima de la mitología, Turner/El Colegio de México, 2014.",
  madoz:       "Chema Madoz, fotografías. Copyright do autor. Ver: chema-madoz.com",
  bloch:       "Serge Bloch, ilustrador. Ver obras en editorial Gallimard / Albin Michel.",
  bal:         "Vicent Bal, ilustrador. Ver obras en editorial Lumen / Penguin.",
};

// ═══════════════════════════════════════════════════════════════════
// GLOSARIO DE TERMOS
// ═══════════════════════════════════════════════════════════════════
const GLOSARIO = [
  {
    termo: "Teor", nivel: 1,
    sinxelo: "Plano REAL da metáfora\nA parte que describe algo que existe ou pode existir na realidade.",
    formula: "TEOR (A) = o que se describe",
    def: "O teor é o plano real (A) da metáfora: aquilo que realmente se está a describir. A metáfora constrúese pola relación de semellanza —o fundamento— entre este plano real (A) e o plano imaxinativo (B) ou vehículo.",
    diagrama: "In praesentia — os dous planos están presentes na frase:\n\n«Medrar foi meter os dedos nos enchufes prohibidos»\n   ↑ (A)              ↑ (B)\n  TEOR             VEHÍCULO\nplano real      plano imaxinativo\n\nIn absentia — só aparece o plano imaxinativo (B).\nO teor (A) hai que deducilo desde o contexto:\n\n«...porque devoro a curiosidade»\n              ↑ (B)\n           VEHÍCULO\n    Quen devora? → o teor (A)\n  dedúcese: a persoa curiosa/voraz",
    ex: "Carlos Negro, Aplicación instantánea, p.8: o teor «medrar» está presente na frase. É o plano real. Todo o poema fala desa experiencia: os enchufes son só a imaxe escollida para describila.",
  },
  {
    termo: "Vehículo", nivel: 1,
    sinxelo: "Plano IMAXINATIVO da metáfora\nA imaxe ou concepto que o autor/a usa para describir o plano real.",
    formula: "VEHÍCULO (B) = a imaxe escollida",
    def: "O vehículo é o plano imaxinativo (B) da metáfora: a imaxe ou concepto que o autor/a escolle para describir o teor (A). A metáfora constrúese pola relación de semellanza —o fundamento— entre este plano imaxinativo (B) e o plano real (A).",
    diagrama: "In praesentia — os dous planos están presentes na frase:\n\n«Medrar foi meter os dedos nos enchufes prohibidos»\n   ↑ (A)              ↑ (B)\n  TEOR             VEHÍCULO\nplano real      plano imaxinativo\n\nIn absentia — só aparece o vehículo (B). É o único plano visible:\n\n«...porque devoro a curiosidade»\n              ↑ (B)\n           VEHÍCULO\n    o teor (A) está ausente:\n  hai que deducilo dende o contexto",
    ex: "Carlos Negro, Aplicación instantánea, p.8: o vehículo «meter os dedos nos enchufes prohibidos» é a imaxe que Carlos Negro escolle para describir «medrar». Esta imaxe concreta trae electricidade, risco e límites prohibidos — e iso é o que ilumina o teor.",
  },
  {
    termo: "Fundamento", nivel: 1,
    sinxelo: "A conexión entre o TEOR (A) e o VEHÍCULO (B)\nO que teñen en común o TEOR (A) e o VEHÍCULO (B).",
    formula: "FUNDAMENTO = característica compartida",
    def: "O fundamento é a semellanza que comparten o teor (A) e o vehículo (B): a analoxía que fai posible a metáfora. Sen fundamento, a comparación non funciona. O fundamento nunca aparece explícito na frase, sempre hai que deducilo.",
    diagrama: "TEOR (A) ←——[FUNDAMENTO]——→ VEHÍCULO (B)\nplano real    semellanza    plano imaxinativo\n\nCon Carlos Negro, Aplicación instantánea, p.8:\n\nTEOR (A)       FUNDAMENTO            VEHÍCULO (B)\n  medrar  ← cruzar límites         → meter os dedos\n             + risco de descarga     nos enchufes",
    ex: "O fundamento non é obvio. Por iso a metáfora ilumina algo de «medrar» que a palabra soa nunca podería dicir.",
  },
  {
    termo: "Dominio fonte", nivel: 2,
    sinxelo: "De onde procede o VEHÍCULO (B)\nO campo conceptual ao que pertence a imaxe escollida.",
    formula: "DOMINIO FONTE = campo do VEHÍCULO (B)",
    def: "O dominio fonte é o campo conceptual ao que pertence o vehículo (B). Cando o autor/a escolle unha imaxe para construír a metáfora, o dominio fonte estrutura o modo en que entendemos o teor (A).",
    diagrama: "DOMINIO FONTE         DOMINIO META\n  (campo do             (campo do\n  vehículo B)   →→→    teor A)\n\n  a imaxe               o que se describe\n  vén de aquí           está aquí\n\nCon Carlos Negro, Aplicación instantánea, p.8:\n\nVEHÍCULO (B)                   DOMINIO FONTE\nmeter os dedos          →      electricidade\nnos enchufes prohibidos        + perigo físico\n                               + prohibición",
    ex: "Carlos Negro non escolle calquera imaxe: escolle unha do campo da electricidade doméstica. Iso é o que carga a metáfora de risco e límites.",
  },
  {
    termo: "Dominio meta", nivel: 2,
    sinxelo: "Cara a onde apunta o TEOR (A)\nO campo conceptual ao que pertence o que se está a describir.",
    formula: "DOMINIO META = campo do TEOR (A)",
    def: "O dominio meta é o campo conceptual ao que pertence o teor (A). A transferencia vai sempre do dominio fonte cara ao dominio meta: as características do vehículo (B) iluminan o teor (A).",
    diagrama: "DOMINIO FONTE         DOMINIO META\n  (campo do             (campo do\n  vehículo B)   →→→    teor A)\n\n  a imaxe               o que se describe\n  vén de aquí           está aquí\n\nCon Carlos Negro, Aplicación instantánea, p.8:\n\nTEOR (A)          DOMINIO META\nmedrar      →     adolescencia\n                  + límites\n                  + identidade",
    ex: "O dominio meta é o mundo de «medrar» e a adolescencia. A metáfora ilumina ese mundo usando imaxes do dominio da electricidade doméstica.",
  },
  {
    termo: "Metáfora morta", nivel: 1,
    sinxelo: "Metáfora tan usada que xa non se percibe como tal.",
    formula: "METÁFORA MORTA = metáfora + uso repetido → invisible",
    def: "A metáfora morta é unha metáfora que de tanto usala perdeu a súa capacidade de sorprender: pasou a formar parte da lingua común sen que ninguén repare xa na imaxe orixinal.",
    diagrama: "«A pata da cadeira»   →  ninguén pensa nunha pata de animal\n«A boca do río»       →  ninguén pensa nunha boca humana",
    ex: null,
  },
  {
    termo: "Metáfora conceptual", nivel: 2,
    sinxelo: "Metáfora que estrutura o noso pensamento e a nosa visión do mundo.\nRepreséntase como: X É Y",
    formula: "METÁFORA CONCEPTUAL = dominio fonte → dominio meta",
    def: "Algunhas metáforas non son só figuras literarias: están tan integradas na lingua que estruturan o xeito en que pensamos. Sen nos decatar, usamos metáforas para entender cousas abstractas (o tempo, as emocións, a vida) a través de cousas concretas. Cando dicimos «perdín o tempo» ou «gañei a discusión», estamos a pensar con metáforas sen sabelo. A estrutura é sempre: un dominio fonte coñecido (B) ilumina un dominio abstracto (A). Estas metáforas chámanse conceptuais porque non describen: organizan o pensamento.",
    diagrama: "METÁFORA CONCEPTUAL: X É Y\n\nX = dominio meta (A)        Y = dominio fonte (B)\no que se describe           a imaxe que estrutura\n\nExemplo: DISCUTIR É A GUERRA\n  X = discutir (dominio meta)\n  Y = a guerra (dominio fonte)\n\nSe DISCUTIR É A GUERRA →\n  «atacou os argumentos»\n  «defendeu a súa posición»\n  «gañou o debate»",
    ex: "As metáforas conceptuais non as inventamos: xa están na lingua. Usalas reforza un xeito concreto de ver o mundo. Se cambiamos a metáfora, cambia a forma en que pensamos o tema. (Lakoff e Johnson)",
  },
  {
    termo: "Metáfora visual", nivel: 2,
    sinxelo: "Metáfora na que o vehículo (B) é unha imaxe, non unha palabra.",
    formula: "METÁFORA VISUAL = vehículo (B) → imaxe visual",
    def: "A metáfora visual funciona igual cá lingüística: un vehículo (B) ilumina un teor (A) a través dun fundamento. A diferenza é que o vehículo non é unha palabra senón unha imaxe: un cadro, un debuxo, unha fotografía, un logo.",
    diagrama: "TEOR (A)              VEHÍCULO (B)\no que se describe  ←  imaxe visual\n                       (cadro, foto, logo)\n     ↑________________________↑\n           FUNDAMENTO\n       (característica compartida)\n\nEstada — Red Bull:\n\nTEOR (A)           FUNDAMENTO          VEHÍCULO (B)\nenerxía       ←   elevación        ←   ás (voar)\n+ vitalidade       + liberdade",
    ex: "Red Bull non di «dáche enerxía». Amósache unhas ás. O vehículo é visual, pero o mecanismo é o mesmo.",
  },
  {
    termo: "Sinestesia", nivel: 3,
    sinxelo: "Cando unha sensación (son, cor, cheiro...) se describe mediante atributos que normalmente pertencen a outra esfera sensorial.",
    formula: "SINESTESIA = percepción (sentido A) → vocabulario (sentido B)",
    def: "A sinestesia prodúcese cando un estímulo percibido por un sentido se expresa mediante atributos ou cualidades propias doutro sentido distinto. A diferenza da metáfora, a sinestesia non cruza dominios conceptuais: cruza esferas sensoriais.",
    diagrama: "METÁFORA  → cruza dominios conceptuais\n             (electricidade → adolescencia)\n\nSINESTESIA → cruza esferas sensoriais\n             (tacto → oído, vista → olfacto...)\n\nEstada:\n\n«Un silencio frío»\n  percepción: oído (silencio)\n  vocabulario: tacto (frío)\n\n«Unha voz dourada»\n  percepción: oído (voz)\n  vocabulario: vista (dourada)\n\n«Un perfume escuro»\n  percepción: olfacto (perfume)\n  vocabulario: vista (escuro)",
    ex: null,
  },
  {
    termo: "Símbolo", nivel: 2,
    sinxelo: "Imaxe con significado fixado polo contexto cultural.\nO seu significado non o crea o autor/a: xa existe na comunidade que o usa.",
    formula: "SÍMBOLO = imaxe + convención cultural → significado fixo",
    def: "O símbolo é unha imaxe que por convención cultural representa algo abstracto. A diferenza da metáfora, o símbolo non necesita contexto: o seu significado está fixado polo uso colectivo ao longo do tempo.",
    diagrama: "METÁFORA → o autor/a escolle a imaxe\n            o significado créase no texto\n\nSÍMBOLO  → a imaxe xa ten significado\n            antes de que o autor/a a use\n\nEstada:\n\nA pomba   →  paz (en cultura occidental)\nA gadaña  →  morte",
    ex: null,
  },
  {
    termo: "Alegoría", nivel: 3,
    sinxelo: "Texto ou imaxe onde as personaxes, obxectos e accións teñen un significado oculto que vai máis alá do que se ve.",
    formula: "ALEGORÍA = conxunto de símbolos → significado global",
    def: "A alegoría é unha construción na que todos os elementos —as personaxes, os obxectos, as accións— representan algo máis alá do seu significado literal. A diferenza do símbolo illado, a alegoría é un sistema completo de significados.",
    diagrama: "SÍMBOLO   → un elemento = un significado\n             (a pomba = paz)\n\nALEGORÍA  → un conxunto de elementos\n             cada un cun significado\n             que forman un sistema\n\nEstada — Castelao, Este é o Deus dos feixistas (1937):\n\nA figura xigante sentada   →  o poder fascista como ídolo\nOs cranios no ventre       →  as vítimas como alimento do poder\nA multitude que adora      →  a sociedade sometida\n\nNon é un símbolo illado: é un sistema completo.",
    ex: null,
    link: { etiq:"Ver imaxe — Museo de Pontevedra", url:"https://riasbaixasfilm.depo.gal/es/web/museo/coleccion/explora-a-coleccion/-/patrimonio/40515" },
  },
  {
    termo: "Personificación", nivel: 1,
    sinxelo: "Atribuír características humanas a algo que non é humano.",
    formula: "PERSONIFICACIÓN = animal / obxecto / natureza → actúa ou sente como persoa",
    def: "A personificación é unha figura que consiste en atribuír características, accións ou emocións humanas a animais, plantas, obxectos ou fenómenos naturais.",
    diagrama: "A personificación É un tipo de metáfora:\n  TEOR (A)       = o animal / obxecto / fenómeno\n  VEHÍCULO (B)   = a persoa humana\n  FUNDAMENTO     = a característica humana atribuída\n\nEstada:\n\n«A cidade acorda enfadada»\n  TEOR (A)    = a cidade\n  VEHÍCULO (B)= persoa que acorda con mal humor\n  FUNDAMENTO  = estado emocional ao espertar",
    ex: null,
  },
  {
    termo: "Caligrama", nivel: 3,
    sinxelo: "Poema no que as súas palabras e versos están dispostos en forma de debuxos.",
    formula: "CALIGRAMA = forma gráfica do texto → significado",
    def: "O caligrama é unha composición na que as palabras están dispostas de xeito que a forma que debuxan no papel reproduce ou reforza o significado do texto. A forma é parte do contido.",
    diagrama: "CALIGRAMA → a forma visual É o vehículo (B)\n             o significado do texto É o teor (A)\n             a semellanza visual É o fundamento",
    ex: "Na ligazón podes ver caligramas de autores galegos como Agustín Fernández Paz, Uxío Novoneyra ou Emma Pedreira, xunto con exemplos históricos de Lewis Carroll e Guillaume Apollinaire. Observa como a forma de cada poema reproduce o que describe. Despois responde: que relación ves entre a forma e o significado en cada un?",
    link: { etiq:"Caligramas: debuxar con versos — Xogos de Lingua", url:"http://xogosdelingua.blogspot.com/2012/07/caligramas-debuxar-con-versos.html" },
  },
  {
    termo: "Greguería", nivel: 2,
    sinxelo: "Frase breve e sorprendente que une dous elementos inesperados.",
    formula: "GREGUERÍA = observación + salto conceptual inesperado",
    def: "A greguería é unha frase curta que conecta dous elementos mediante un salto conceptual sorprendente. O seu inventor, Ramón Gómez de la Serna, definíaa así: humor + metáfora = greguería. Non sempre é divertida: pode ser poética ou inquietante.",
    diagrama: "GREGUERÍA → é unha metáfora moi comprimida:\n  TEOR (A)    = o fenómeno observado\n  VEHÍCULO (B)= o elemento inesperado\n  FUNDAMENTO  = a semellanza sorprendente\n\nEstada:\n\n«O arco da vella é o cinturón da chuvia»\n  TEOR (A)    = o arco da vella\n  VEHÍCULO (B)= cinturón\n  FUNDAMENTO  = rodea, abraza, dá forma\n\n«Os peixes son os dedos do mar»\n  TEOR (A)    = os peixes\n  VEHÍCULO (B)= dedos\n  FUNDAMENTO  = prolongacións do corpo do mar",
    ex: null,
  },
  {
    termo: "Iconografía", nivel: 3,
    sinxelo: "Sistema de símbolos visuais propio dunha época ou cultura.",
    formula: "ICONOGRAFÍA = imaxe + código cultural → significado histórico fixo",
    def: "A iconografía é o conxunto de símbolos visuais que nunha época ou cultura determinada teñen un significado convencional. Para interpretar unha obra de arte, cómpre coñecer o código iconográfico da súa época: o que significaba cada animal, cor, obxecto ou xesto.",
    diagrama: "SÍMBOLO      → un elemento con significado fixado\n                pola cultura en xeral\n\nICONOGRAFÍA  → sistema completo de símbolos\n                propio dunha época ou tradición\n                concreta\n\nEstada — Hieronymus Bosch, O Xardín das Delicias (c.1490-1510):\n\nO moucho       →  demo / mal agoiro\n                  (iconografía medieval)\nO ovo          →  fraxilidade da alma humana\nA mazá         →  pecado / tentación\n                  (iconografía cristiá)\n\nSen coñecer este código, a obra parece un soño estraño.\nCon el, é unha advertencia moral completa.",
    ex: null,
    link: { etiq:"O Xardín das Delicias — análise", url:"https://mice-laugh-n3s.craft.me/BuPrTOpjSQtxm7" },
  },
  {
    termo: "Écfrase", nivel: 3,
    sinxelo: "Descrición ou recreación literaria dunha obra visual.",
    formula: "ÉCFRASE = obra visual → texto literario",
    def: "A écfrase é a descrición ou recreación literaria dunha obra de arte visual. Non é unha simple descrición: é un diálogo entre dúas linguaxes, a visual e a escrita. O texto non reproduce a imaxe, interprétaa.",
    diagrama: "ÉCFRASE → o texto usa a obra visual como vehículo (B)\n           para expresar algo que o autor/a quere dicir\n           sobre o mundo (teor A)\n\nEstada — W.H. Auden sobre Bruegel:\n\nO poema Musée des Beaux Arts (1938) de W.H. Auden\nparte do cadro Paisaxe coa caída de Ícaro de Bruegel.\nAuden non describe o cadro: usa a caída de Ícaro,\nignorada por todos, para falar da indiferenza humana\nante o sufrimento alleo.",
    ex: null,
    link: { etiq:"Ver cadro — Paisaxe coa caída de Ícaro", url:"https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Landscape_with_the_Fall_of_Icarus_-_WGA03321.jpg" },
  },
];

// ═══════════════════════════════════════════════════════════════════
// RETO → TERMOS que se introducen en cada reto (para TermsBar inline)
// ═══════════════════════════════════════════════════════════════════
const RETO_TERMOS = {
  0:   ["Teor","Vehículo","Fundamento","Metáfora morta","Personificación"],
  1:   ["Teor","Vehículo","Fundamento","Personificación","Metáfora morta"],
  2:   ["Metáfora visual","Símbolo","Caligrama"],
  3:   ["Dominio fonte","Dominio meta","Metáfora conceptual"],
  4:   ["Metáfora visual","Iconografía","Alegoría","Écfrase"],
  "4b":["Símbolo","Metáfora conceptual"],
  5:   ["Dominio fonte","Dominio meta","Metáfora conceptual"],
  6:   ["Caligrama","Greguería","Metáfora visual"],
  7:   ["Metáfora conceptual","Alegoría"],
  8:   ["Écfrase","Iconografía"],
  9:   ["Metáfora conceptual"],
  10:  ["Sinestesia","Greguería","Caligrama"],
};

// ═══════════════════════════════════════════════════════════════════
// 9LOURO — LETRAS CON ATRIBUCIÓN
// ═══════════════════════════════════════════════════════════════════
const MUSICA_9LOURO = [
  {
    id: "nin", titulo: "Nin me emosiono", artista: "9Louro", ano: "2024",
    spotify: "https://open.spotify.com/artist/3LhbS7hPU5INF3h9riSXwp",
    yt_q: "9Louro Nin me emosiono",
    fragmento: `[Verso 1]\nPecho un bolo por cinco sueldos e resulta que nin me emociono\nEu non dixen que fora o primeiro, brother, pero eu cambieino todo\nPorque os nenos aprenden gallego pa' cantarme os temas no bolo\nSi non levan a hoodie de Adidas, flexean o polo de Polo\n\n[Refrán]\nFíxeno eu só (Yeah)\nPuto, fíxeno eu só\nFíxeno eu só (Yeah)\nNon me jodas, fíxeno eu só`,
    metaforas_marcadas: ["cambieino todo","nin me emociono","flexean o polo de Polo","Fíxeno eu só"],
    vocab: {
      "bolo": "Actuación ou concerto dun artista.",
      "sueldos": "Soldos (castelanismo). Cartos que cobras por traballar.",
      "brother": "Colega, amigo (do inglés).",
      "pa'": "Para (forma coloquial e apocopada).",
      "hoodie": "Suadoiro con carapucha. Roupa urbana asociada á cultura hip-hop.",
      "flexean o polo de Polo": "Presumen levando unha camiseta da marca Polo Ralph Lauren. 'Flexear' significa exhibir o que tes para impresionar. 'Polo de Polo' é un xogo de palabras: polo (tipo de camiseta) + Polo (a marca). É un símbolo de estatus social: quen o leva quere demostrar que ten cartos.",
    },
    metaforas: ["desapego como armadura","carreira artística como combate","éxito como ascenso vertical","galego como decisión política"],
    esquema: "CARREIRA É COMBATE / ÉXITO É ASCENSO",
    scaffolding_1eso: [
      { k:"que_ve", lbl:"Que está a contar? (en 1-2 frases sinxelas)" },
      { k:"imaxe", lbl:"Que imaxe ou comparación che chama máis a atención?" },
    ],
  },
  {
    id: "mortos", titulo: "Estaremos Mortos", artista: "9Louro feat. Lil Chachi & Yuly", ano: "2024",
    spotify: "https://open.spotify.com/artist/3LhbS7hPU5INF3h9riSXwp",
    yt_q: "9Louro Estaremos Mortos",
    fragmento: `[Verso 1]\nBusquei milagros nunha caixa chea de sensacións\nCando cheguedes a onda min, eu xa estou morto\nPuxen o dedo no gatillo, disparei corazóns\nCando cheguedes a onda min, eu xa estou morto\nQue a vida segue, polo visto non espera, brother\nAsí que bailo pola noite c'as estrellas\nSe queren guerra, eu poño escudo, non me afecta\nQue cando morra van chorar por estas letras`,
    metaforas_marcadas: ["caixa chea de sensacións","eu xa estou morto","disparei corazóns","poño escudo","bailo pola noite c'as estrellas","van chorar por estas letras"],
    vocab: {
      "gatillo": "Disparador dunha arma de fogo.",
      "escudo": "Aquí non é literal: é a protección emocional que usa para non deixarse afectar.",
      "brother": "Colega, amigo (do inglés).",
      "a onda min": "Ao meu nivel, onde eu estou (expresión coloquial).",
    },
    metaforas: ["morte como legado artístico","disparar corazóns (amor como arma)","escudo emocional","bailar con estrelas (transcendencia)"],
    esquema: "A MORTE É LEGADO / ARTE É ARMA",
    scaffolding_1eso: [
      { k:"que_ve", lbl:"Que está a contar? (en 1-2 frases sinxelas)" },
      { k:"imaxe", lbl:"Que imaxe ou comparación che chama máis a atención?" },
    ],
  },
  {
    id: "medo", titulo: "Eu Teño Medo", artista: "9Louro feat. Lil Chachi & Yuly", ano: "2024",
    spotify: "https://open.spotify.com/artist/3LhbS7hPU5INF3h9riSXwp",
    yt_q: "9Louro Eu Teño Medo",
    fragmento: `[Verso 2: 9Louro]\nLevasme o seo, un morreo no recreo\nEu xa non che creo e non che vou mentir\nEla me dixo ven que eu non che vou morder\nPero eu teño medo de que teñas medo\nDe que eu teña medo a enamorarme de ti\n\n[Outro]\nEu teño medo de que teñas medo de que eu teña medo a enamorarme de ti`,
    metaforas_marcadas: ["Levasme o seo","non che vou morder","medo a enamorarme","teño medo de que teñas medo de que eu teña medo"],
    vocab: {
      "seo": "Mágoa, pena fonda. Expresión coloquial galega.",
      "morreo": "Bico intenso e longo (forma coloquial).",
      "recreo": "Recreo escolar. Aquí úsase para situar o encontro nun espazo cotiá.",
      "morder": "Aquí non é literal: alude á ameaza animal, á sedución perigosa.",
    },
    metaforas: ["medo como barreira física","morder (ameaza animal/sedución)","recursividade do medo como abismo"],
    esquema: "O AMOR É PERIGO / VULNERABILIDADE É MEDO FÍSICO",
    scaffolding_1eso: [
      { k:"que_ve", lbl:"Que está a contar? (en 1-2 frases sinxelas)" },
      { k:"imaxe", lbl:"Que imaxe ou comparación che chama máis a atención?" },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════
// CARLOS NEGRO — FRAGMENTOS CON ATRIBUCIÓN
// ═══════════════════════════════════════════════════════════════════
const NEGRO_POEMAS = [
  {
    id: "adolescencia", titulo: "Adolescencia", pg: 8,
    fragmento: "Medrar\nfoi meter os dedos\nnos enchufes prohibidos.\n\nE quitalos\nun segundo antes\nde que todo rematase en desastre.",
    esquema: "MEDRAR É TOCAR O PERIGO", tenor: "Adolescencia/madurez", vehiculo: "Meter os dedos nun enchufe",
  },
  {
    id: "musa", titulo: "@musa_morta_08", pg: 5,
    fragmento: "Din que son unha larpeira porque devoro\na curiosidade.\nDe nena pisaba todos os charcos; agora,\nsalto sobre os espellos.",
    esquema: "IDEAS SON ALIMENTO", tenor: "Voracidade intelectual", vehiculo: "Devorar / ser larpeira",
  },
  {
    id: "descenso", titulo: "Descenso acelerado das nubes", pg: 10,
    fragmento: "Cando descubrín que o azul dos contos\nera unha braga manchada de mentiras.\n\nE que as princesas eran manequíns recortables,\nenredos das mamás para amansarnos.",
    esquema: "MODELOS FEMININOS SON INSTRUMENTOS DE CONTROL", tenor: "Roles de xénero impostos", vehiculo: "Manequíns recortables",
  },
  {
    id: "coidado", titulo: "Ten coidado co que dis, nena", pg: 17,
    fragmento: "Ollo coas palabras.\nNunca son neutras,\nnunca se din como se nada.\nOllo con elas, ás veces curan,\npero cando mancan, van ata o fondo.",
    esquema: "AS PALABRAS SON ARMAS (curan e feriden)", tenor: "O poder das palabras", vehiculo: "Curar / mancarse",
  },
  {
    id: "bilingüismo", titulo: "Bilingüismo harmónico", pg: 16,
    fragmento: "Porque aprendín a vivir noutro idioma\ne cando ti me chamas zorra\ncoma quen cospe un esgarro\neu entendo adrede outra cousa\ne subo lixeira\nnese carriño con esquís\nque me leva montaña abaixo\nlonxe\nmoi lonxe\nde ti",
    esquema: "RESISTENCIA LINGÜÍSTICA É MOVEMENTO / INSULTO É ESPAZO DO QUE ESCAPAR", tenor: "Resistencia á violencia verbal", vehiculo: "Carriño con esquís montaña abaixo",
  },
];

// ═══════════════════════════════════════════════════════════════════
// OBRAS VISUAIS — MUSEO CON SCAFFOLDING COMPLETO
// ═══════════════════════════════════════════════════════════════════
const OBRAS = [
  {
    id: "goya_saturno", titulo: "Saturno devorando ao seu fillo", autor: "Francisco de Goya",
    ano: "1820-23", museo: "Museo del Prado, Madrid", img: IMGS.goya_saturno, cita: CITAS.goya,
    img_link: "https://commons.wikimedia.org/wiki/File:Francisco_de_Goya,_Saturno_devorando_a_su_hijo_(1819-1823).jpg",
    mito: `MITO: Saturno (Cronos grego) era o titán do tempo. Segundo García Gual, a profecía anunciaba que un dos seus fillos o destronería. Para evitalo, devoraba cada fillo ao nacer. Xúpiter (Zeus) salvouse porque a súa nai substituíu o bebé por unha pedra. → Castelao García Gual, Historia mínima de la mitología, 2014.`,
    contexto: `Goya pintou esta obra directamente na parede do seu fogar entre 1820-23, xordo, ancián e esgotado polas guerras napoleónicas e a Inquisición. Nunca lle puxo título. As 14 pinturas negras non foron creadas para ser expostas — son un diario mental privado. Pode representar: o tempo que devora todo; España devorando os seus fillos nas guerras; o poder que destrúe o que produce.`,
    metaforas: ["O poder como depredador que devora o máis feble","O tempo como forza destructiva e insaciable","A loucura do control: destruír o propio para non ser substituído","O corpo fragmentado como representación da violencia do Estado"],
    preguntas: ["Que é o TEOR? O tempo? O poder político? O medo á vellez?","Que elementos son o VEHÍCULO? A escala? O xesto? A escuridade?","Que metáfora conceptual cotiá activa? PODER É DEPREDADOR? TEMPO É DESTRUCIÓN?","Escríbelle un título alternativo: máximo 5 palabras que sexan en si mesmos unha metáfora.","★ Compara con «Estaremos Mortos» (9Louro): en que se parecen os modos de representar a relación co poder?"],
  },
  {
    id: "velazquez_meninas", titulo: "As Meninas", autor: "Diego Velázquez",
    ano: "1656", museo: "Museo del Prado, Madrid", img: IMGS.velazquez_meninas, cita: CITAS.velazquez,
    img_link: "https://commons.wikimedia.org/wiki/File:Las_Meninas,_by_Diego_Velázquez,_from_Prado_in_Google_Earth.jpg",
    mito: null,
    contexto: `A infanta Margarita de Austria no centro. O pintor (Velázquez) aparece na esquerda pintando un lenzo enorme. No espello ao fondo reflíctense os reis (Felipe IV e Mariana de Austria) — o obxectivo real do cadro que estamos a ver. O espectador ocupa exactamente o lugar onde estarían os reis. Cajigal sinala que Velázquez se coa no cadro por «manifesto deseo de prestigio» — é o primeiro gran autorretrato estratéxico da historia da pintura.`,
    metaforas: ["O espello: a realidade só se ve reflectida, nunca directa","O pintor dentro do cadro: o arte que se conciencia de si mesmo","A mirada da infanta ao espectador: rompemento do cuarto muro","O cuadro dentro do cuadro: a representación do acto de representar"],
    preguntas: ["Traza o diagrama de miradas: quen mira a quen?","O espello ao fondo: que función metafórica ten? Que é o TEOR e que é o VEHÍCULO?","«O arte é un espello da realidade»: este cadro confirma ou cuestiona esa metáfora?","Velázquez métese no cadro que está pintando. Que nos di iso de QUEN CONTROLA A REPRESENTACIÓN?","★ Compara coa mecánica de Insta/TikTok: o creador que aparece no seu propio contido. É a mesma estratexia? En que se diferenza?"],
  },
  {
    id: "bosco_xardin", titulo: "O Xardín das Delicias", autor: "Hieronymus Bosch (O Bosco)",
    ano: "c.1490-1510", museo: "Museo del Prado, Madrid", img: IMGS.bosco_xardin, cita: CITAS.bosco,
    img_link: "https://commons.wikimedia.org/wiki/File:El_jardín_de_las_Delicias,_de_El_Bosco.jpg",
    mito: null,
    contexto: `O Bosco pertencía á Cofradía de Nosa Señora, ortodoxa e rigorosa: censuraba a sociedade abandonada aos prazeres. O tríptico léese de esquerda a dereita: Paraíso (Edén/Adán e Eva) → Terra (delicias/pecado) → Inferno (castigo eterno). Eva é sinalada explicitamente como fonte de perdición: nela comeza a caída. ICONOGRAFÍA MEDIEVAL: búo = demo; froitos vermellos = luxuria; cristais = fugacidade dos prazeres; instrumentos musicais no inferno = castigo polo que nos deleitou.`,
    metaforas: ["O PRACER É TRAMPA: cada pracer do panel central ten o seu espello de castigo no inferno","O TEMPO É XUÍZO: a secuencia dos tres paneis é o tempo desde a creación ata a condena","A MULLER É FONTE DE PERDICIÓN (visión medieval contestable feminísticamente)","OS INSTRUMENTOS MUSICAIS SON INSTRUMENTOS DE TORTURA: a beleza vólvese arma"],
    preguntas: ["Identifica 3 elementos visuais no panel central e o seu correspondente castigo no panel dereito. Cal é a metáfora que conecta cada par?","Cal é o TEOR do tríptico enteiro? O pecado? O medo? O pracer? A condena?","A muller (Eva) é representada como orixe do mal. Que metáfora conceptual activa iso? Que consecuencias ten esa metáfora para a vida real?","★ Compara con «Estaremos Mortos» (9Louro): os dous falan de cousas que non van durar. Cal é máis fatalista?","★ Eixo arquitectura (Cajigal arq.): que tipo de arquitectura aparece no panel do inferno? Que metáfora do poder representa?"],
  },
  {
    id: "bruegel_icaro", titulo: "Paisaxe coa caída de Ícaro", autor: "Atrib. Pieter Bruegel o Vello",
    ano: "c.1560", museo: "Real Museo de Belas Artes, Bruxelas", img: IMGS.bruegel_icaro, cita: CITAS.bruegel,
    img_link: "https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Landscape_with_the_Fall_of_Icarus_-_WGA03321.jpg",
    mito: `MITO: Dédalo construíu ás de plumas e cera para escapar con seu fillo Ícaro da prisión en Creta. Advertiulle: non voes demasiado baixo (a humidade mollará as plumas) nin demasiado alto (o sol derretirá a cera). Ícaro ignorou o aviso, voou cara ao sol, derretéronse as ás e caeu ao mar. García Gual: o mito narra o castigo á desmesura (hybris). → García Gual, Historia mínima de la mitología, 2014.`,
    contexto: `O paradoxo visual: Ícaro é case invisible. As pernas saen das augas no canto inferior dereito mentres un labrego ara, un pastor mira cara ao ceo, un pescador pesca e un barco navega — todos indiferentes. W.H. Auden escribiu «Musée des Beaux-Arts» sobre este cadro: «About suffering they were never wrong, / The Old Masters: how well they understood / Its human position». A atribución a Bruegel é debatida — probablemente é copia dun orixinal perdido.`,
    metaforas: ["A AMBICIÓN EXCESIVA É VÓO QUE CAE (hybris)","A SOCIEDADE É INDIFERENTE AO FRACASO INDIVIDUAL","O LABREGO QUE ARA = a vida cotiá segue independentemente das traxedias","A ESCALA = canto máis pequeno é Ícaro, máis grande é a indiferenza"],
    preguntas: ["Onde está Ícaro na composición? Por que o pintor o fai tan pequeno e pouco visible?","Cal é a METÁFORA CONCEPTUAL do cadro? AMBICIÓN É VÓO? SOCIEDADE É INDIFERENZA?","O labrego, o pastor e o pescador non ollan cara a Ícaro. Que nos di iso da relación entre o fracaso individual e a comunidade?","★ Compara con «Adolescencia» de Carlos Negro: os dous falan de riscos e de límites. Que diferenza hai entre «meter os dedos no enchufe» e «voar cara ao sol»?","★ Eixo videoxogo: Celeste trata da mesma metáfora? En que se parece e en que difire a mecánica de xogo á narrativa de Ícaro?"],
  },
  {
    id: "castelao_cousas", titulo: "«Cousas da vida» — Colección de debuxos", autor: "Alfonso Daniel Rodríguez Castelao",
    ano: "1920-1935", museo: "Museo de Pontevedra (Edificio Castelao)", img: null, cita: CITAS.castelao,
    img_link: "https://museo.depo.gal/ano-castelao",
    pdf_link: "https://1drv.ms/b/c/e2314c09fa69cbd2/IQAlhJXQiAtnRKDRmJkuXM8iAffQEDJo7rPiFvVYsotvsNw?e=I3cNCf",
    desc_visual: "Debuxos en tinta negra sobre papel crema. Escena cotiá galega (campesiños, obreiros, vellos) + pé de foto demoledor en letra manuscrita. Humor e denuncia social nunha soa imaxe.",
    buscar_q: "Castelao Cousas da vida debuxos Museo Pontevedra",
    mito: null,
    contexto: `Castelao foi humorista gráfico antes que político. As «Cousas» son debuxos de humor social cunha estrutura fixa: unha escena cotián galega → un pé de foto curto e demoledor que transforma o que vemos. A metáfora non está no debuxo nin no texto por separado: está na tensión entre os dous. En 2025, o Ano Castelao, o Museo de Pontevedra ten máis de 300 obras nas súas salas do edificio que leva o seu nome.`,
    metaforas: ["O HUMOR É DENUNCIA POLÍTICA (a risa como arma social)","A VIDA GALEGA COTIÁ É RESISTENCIA (a dignidade nos obxectos mínimos)","O CORPO HUMANO É DOCUMENTO SOCIAL (posturas, roupas, expresión como clase social)","O PÉ DE FOTO CAMBIA O SIGNIFICADO DA IMAXE: a metáfora créase no choque"],
    preguntas: ["Describe o que ves no debuxo antes de ler o pé de foto. Despois léo. Que cambia?","Cal é o TEOR (realidade social/política) que Castelao representa? Cal é o VEHÍCULO (a escena cotián)?","O humor é unha metáfora? Podes describir como funciona o xogo entre o que se representa e o que se critica?","★ Compara con «Nin me emosiono» (9Louro): os dous usan a estratexia do desapego aparente para facer crítica social. En que se parecen?","★ Écfrase inversa: escribe un pé de foto para un debuxo de Castelao que convertería a escena nunha metáfora diferente."],
  },
  {
    id: "castelao_deus", titulo: "«Este é o Deus dos feixistas»", autor: "Alfonso Daniel Rodríguez Castelao",
    ano: "1937", museo: "Álbum «Galicia Mártir» (Valencia, 1937). Orixinal: Museo de Pontevedra",
    img: IMGS.castelao_feixistas, cita: CITAS.castelao,
    img_link: "https://museo.depo.gal/ano-castelao",
    pdf_link: "https://1drv.ms/b/c/e2314c09fa69cbd2/IQAlhJXQiAtnRKDRmJkuXM8iAffQEDJo7rPiFvVYsotvsNw?e=I3cNCf",
    desc_visual: "Figura xigante sentada en posición de ídolo: casco militar con punta, corpo muscular cubista, ventre aberto con cranios humanos acumulados. Multitude diminuta agáchase e adora aos seus pés. Lápiz sobre papel en sepia. Pé manuscrito: «Este é o Deus dos feixistas».",
    buscar_q: "Castelao Este é o Deus dos feixistas Galicia Mártir 1937",
    mito: `REFERENCIA: O debuxo activa dous mitos á vez. (1) Saturno/Cronos: a divindade que devora os propios fillos — a mesma metáfora que Goya 100 anos antes. (2) O Moloch bíblico: divindade semítica á que se ofrecían sacrificios humanos, especialmente nenos. Castelao coñecía ambas as referencias e fusiónaas nunha figura que é simultáneamente deus, militar e monstro.`,
    contexto: `Castelao publicou «Galicia Mártir» en Valencia en febreiro de 1937, en plena guerra civil, como denuncia internacional da represión franquista en Galicia. As 10 estampas tiñan texto en galego, castelán, francés e inglés — pensadas para circular polo mundo. Xesús Alonso Montero chamoulles o «Guernica» de Castelao. A figura do ídolo militar con cranios no ventre é a metáfora visual máis contundente do álbum: o fascismo non é ideoloxía. "Este é o Deus dos feixistas" e o fascismo, para Castelao, é un deus devorador. Castelao morreu no exilio de Bos Aires en 1950. Os orixinais están no Museo de Pontevedra.`,
    metaforas: ["O FASCISMO É UN DEUS QUE DEVORA (ídolo = poder absoluto que exixe sacrificios humanos)","O PODER MILITAR É RELIXIÓN (a multitude adora o que a mata — metáfora da ideoloxía como fe)","A VIOLENCIA DO ESTADO É SAGRADA (o uniforme militar convertido en iconografía divina)","OS MORTOS SON ALIMENTO DO PODER (cranios no ventre = a acumulación de vítimas como fonte de forza)"],
    preguntas: ["Describe só o que ves: a figura, a postura, o que hai no ventre, as persoas aos pés. Sen interpretar aínda.","Cal é o TEOR? Cal é o VEHÍCULO? A metáfora conceptual principal é PODER É ___? Escríbea en formato X É Y.","Compara con Saturno de Goya (1820): son a mesma metáfora conceptual? Que cambia entre 1820 e 1937?","A multitude adora a figura que a devora. Que metáfora do poder político activa iso hoxe? Ves exemplos actuais?","★ Castelao publicou isto para que circulara polo mundo. Era publicidade política. Funciona como os slogans do Reto 4b?"],
  },
];

// ═══════════════════════════════════════════════════════════════════
// PUBLICIDADE — DATOS PARA RETO 4b
// ═══════════════════════════════════════════════════════════════════
const CAMPANAS_PUB = [
  {
    id: "redbull", marca: "Red Bull", slogan: "Dáche ás / Gives You Wings",
    tenor: "Enerxía/vitalidade", vehiculo: "Voar, ás",
    dominio_fonte: "Voo/liberdade física",
    esquema: "A ENERXÍA É VÓO / CONSUMIR É TRANSCENDER",
    yt_q: "Red Bull Gives You Wings original commercial",
    paradoxo: "Red Bull usa a metáfora de Ícaro invertida: dar ás non é perigoso, é liberador. Compara co mito orixinal.",
    quien_beneficia: "A empresa: asociar un produto estimulante con liberdade e transcendencia oculta os riscos.",
    contramensaxe: "«Red Bull encadéate ao traballo»",
    cajigal_conexion: "Cajigal Vera: as letras e logos son abstraccións absolutas que usamos sen reparar niso.",
  },
  {
    id: "apple", marca: "Apple", slogan: "Think Different / Pensa diferente",
    tenor: "Creatividade/rebeldía intelectual", vehiculo: "Pensar distinto/herexía",
    dominio_fonte: "Disidencia relixiosa ou política",
    esquema: "A CREATIVIDADE É HEREXÍA / O CONSUMIDOR CREATIVO É REBELDE",
    yt_q: "Apple Think Different original 1997 advertisement",
    paradoxo: "Apple converte o acto de mercar produtos caros en acto de rebeldía. É posible ser rebelde comprando a mesma marca que millóns de persoas?",
    quien_beneficia: "A empresa converte consumidores en crentes nunha tribo identitaria.",
    contramensaxe: "«Think Compliant / Pensa igual»",
    cajigal_conexion: "Cajigal Vera: a mazá de Apple activa referencias bíblicas (tentación), newtonianas (gravidade) e de Branca de Neve (encanto) ao mesmo tempo. É un símbolo multicapa.",
  },
  {
    id: "nike", marca: "Nike", slogan: "Just Do It / Faino e xa",
    tenor: "Acción inmediata/esforzo atlético", vehiculo: "Imperativo sen obxecto (faino e xa)",
    dominio_fonte: "Mandato relixioso / obrigación moral",
    esquema: "A ACCIÓN É FE / A DÚBIDA É PECADO",
    yt_q: "Nike Just Do It original 1988 advertisement",
    paradoxo: "O slogan non di que facer nin por que. É un imperativo absoluto. Conecta co imperativo relixioso: «Cre e serás salvo».",
    quien_beneficia: "Converte a inseguridade e a procrastinación (problemas reais) en problemas que se resolven comprando zapatillas.",
    contramensaxe: "«Just Doubt It / Dubida e xa»",
    cajigal_conexion: "O swoosh de Nike é abstracción pura: un trazo que comunica velocidade, victoria e movemento sen ningún elemento figurativo.",
  },
];

// ═══════════════════════════════════════════════════════════════════
// VIDEOXOGOS
// ═══════════════════════════════════════════════════════════════════
const VIDEOXOGOS = [
  {
    id: "journey", titulo: "Journey (2012)", dev: "thatgamecompany",
    resumo: "Unha personaxe anónima camiña cara a un outeiro. Sen palabras. Sen explicacións.",
    esquema: "A VIDA É UNA VIAXE CARA A UN OBXECTIVO DESCOÑECIDO",
    mecanicas: ["Non podes retroceder — o pasado péchase","Outros xogadores aparecen como compañeiros silenciosos","O voo só é posible cando colaboras — a liberdade require ao outro","A morte e renacemento como ciclo, non como fracaso"],
  },
  {
    id: "celeste", titulo: "Celeste (2018)", dev: "Maddy Thorson & Noel Berry",
    resumo: "Madeline escala un monte cheo de obstáculos. A narrativa é sobre saúde mental.",
    esquema: "A ENFERMIDADE MENTAL É UN MONTE QUE ESCALAR",
    mecanicas: ["O «corazón de plumas» (parte oscura de ti) que te persegue = autoboicot","Morir mil veces pero sempre continuar = resiliencia como mecánica","O monte non desaparece, chegas á cima CON el = integración, non eliminación"],
  },
  {
    id: "inside", titulo: "Inside (2016)", dev: "Playdead",
    resumo: "Un neno fuxe dunha sociedade de control totalitario. Sen palabras.",
    esquema: "A SOCIEDADE É UN MECANISMO DE CONTROL / O INDIVIDUO É UN TÍTERE",
    mecanicas: ["O neno é controlado polo xogador = meta-metáfora sobre a liberdade","A masa humana que te absorbe = presión social como forza física","A fuga constante sen destino = resistencia como proceso sen vitoria final"],
  },
  {
    id: "papers_please", titulo: "Papers, Please (2013)", dev: "Lucas Pope",
    resumo: "Es funcionario de fronteira nun Estado totalitario. Decides quen entra e quen non.",
    esquema: "A BUROCRACIA É VIOLENCIA NORMALIZADA / O PODER É UN SELO",
    mecanicas: ["Cada decisión ten consecuencias — a neutralidade non existe","A rutina dehumaniza: os papeis son persoas que o xogador aprende a esquecer","Non hai «solución correcta» — o xogo non te deixa ser heroe"],
  },
];

// ═══════════════════════════════════════════════════════════════════
// RETOS / CHALLENGES STRUCTURE
// ═══════════════════════════════════════════════════════════════════
export const NIVELES = [
  { id:1, nome:"Recoñecer",  sub:"e distinguir",         cor:"#22c55e", bg:"rgba(34,197,94,.1)",   icon:"🔭", retos:[1,2] },
  { id:2, nome:"Identificar", sub:"dominios e función",  cor:"#3b82f6", bg:"rgba(59,130,246,.1)",  icon:"🧭", retos:[3,4,"4b"] },
  { id:3, nome:"Transformar", sub:"e crear",             cor:"#f59e0b", bg:"rgba(245,158,11,.1)",  icon:"⚗️",  retos:[5,6] },
  { id:4, nome:"Análise",    sub:"crítica e ideolóxica", cor:"#ef4444", bg:"rgba(239,68,68,.1)",   icon:"🔬", retos:[7,8] },
  { id:5, nome:"Deseño",     sub:"autónomo e reflexión", cor:"#a855f7", bg:"rgba(168,85,247,.1)", icon:"✨", retos:[9,10] },
];

export const CHALLENGES = [
  // ── RETO 0: GLOSARIO INTRODUTORIO ────────────────────────────────
  {
    id:0, nivel:0, titulo:"Zona Cero: Os Termos do Mapa",
    subtitulo:"Antes de comezar — os conceptos que usarás en todos os retos",
    modalidades:["texto"], icon:"📖", duracion:"10–15 min", agrup:"Clase completa", pts:0,
    tipo:"glosario_intro",
    bloques:[
      {
        nivel_nome:"Nivel 1 — Recoñecer",
        cor:"#22c55e",
        termos:["Teor","Vehículo","Fundamento","Metáfora morta","Personificación"],
        actividade:"Para cada termo: (1) escribe a definición coas túas palabras, (2) pon un exemplo cotiá propio, (3) identifica se xa o usas sen sabelo.",
      },
      {
        nivel_nome:"Nivel 2 — Identificar",
        cor:"#3b82f6",
        termos:["Dominio fonte","Dominio meta","Metáfora conceptual","Metáfora visual","Símbolo"],
        actividade:"Para cada par (dominio fonte / dominio meta): debuxa unha frecha. O dominio fonte ilumina o dominio meta. Escolle 2 exemplos da vida cotiá onde o vexa.",
      },
      {
        nivel_nome:"Niveis 3–5 — Crear e Analizar",
        cor:"#a855f7",
        termos:["Sinestesia","Alegoría","Caligrama","Greguería","Iconografía","Écfrase"],
        actividade:"Estes termos aprenderémolos dentro dos retos. Por agora: le a definición e escribe unha pregunta que che xurda.",
      },
    ],
  },
  // ── NIVEL 1 ───────────────────────────────────────────────────────
  {
    id:1, nivel:1, titulo:"Caza de Metáforas Cotiás",
    subtitulo:"Os 3 pasos: comparación → metáfora → poema",
    modalidades:["texto"], icon:"🔍", duracion:"15–20 min", agrup:"Grupos de 3–4", pts:15,
    tipo:"tres_pasos",
    intro:"Este reto ten dúas fases. Na Fase A clasificas. Na Fase B practicas os tres pasos da metáfora segundo Mar Benegas.",
    items:[
      { id:"a", txt:"Teño un nó no estómago antes do exame.", resp:"M",
        tenor:"Ansiedade", vehiculo:"Nó no estómago", esquema:"EMOCIÓNS SON SENSACIÓNS FÍSICAS",
        exp:"Ningún nó literalmente existe nun estómago. Transfírese o dominio das cordas/nós ao dominio emocional.", negro:null },
      { id:"b", txt:"A profesora entrou pola porta ás nove.", resp:"L",
        exp:"Acción física concreta. Sen transferencia de dominios.", negro:null },
      { id:"c", txt:"Medrar foi meter os dedos nos enchufes prohibidos.", resp:"M",
        tenor:"Adolescencia/madurez", vehiculo:"Tocar enchufes perigosos", esquema:"MEDRAR É TOCAR O PERIGO",
        exp:"Ningún neno que medra toca literalmente enchufes. A metáfora condensa toda a tensión da adolescencia nun acto físico.",
        negro:{ ref:"Carlos Negro, «Adolescencia», Aplicación instantánea, Xerais 2018, p.8." }},
      { id:"d", txt:"Chove con forza desde as tres.", resp:"L", exp:"Dato meteorolóxico directo.", negro:null },
      { id:"e", txt:"Din que son unha larpeira porque devoro a curiosidade.", resp:"M",
        tenor:"Voracidade intelectual", vehiculo:"Devorar / ser larpeira", esquema:"IDEAS SON ALIMENTO",
        exp:"Non se devora literalmente a curiosidade. Actívase IDEAS SON ALIMENTO, un esquema conceptual cotián.",
        negro:{ ref:"Carlos Negro, «@musa_morta_08», Aplicación instantánea, Xerais 2018, p.5." }},
      { id:"f", txt:"As princesas eran manequíns recortables, enredos das mamás para amansarnos.", resp:"M",
        tenor:"Modelos femininos como mecanismo de control", vehiculo:"Manequíns recortables",
        esquema:"IDENTIDADE IMPOSTA É XOGUETE",
        exp:"Non se fala de bonecas literais. A metáfora é crítica: os modelos femininos son ferramentas de adestramento de xénero.",
        negro:{ ref:"Carlos Negro, «Descenso acelerado das nubes», Aplicación instantánea, Xerais 2018, p.10." }},
    ],
    tres_pasos:[
      { n:1, titulo:"Paso 1: Comparamos", instruccion:"Usa «parece», «é como», «semella».", ex:"«O exame parece unha trampa».", frases:["6. O nerviosismo parece...","7. O instituto é como...","8. Medrar semella..."] },
      { n:2, titulo:"Paso 2: Metáfora", instruccion:"Elimina o «parece/como». Di directamente «é».", ex:"«O exame é unha trampa».", frases:["6. O nerviosismo é...","7. O instituto é...","8. Medrar é..."] },
      { n:3, titulo:"Paso 3: Verso", instruccion:"Amplía a túa metáfora con 2-3 versos. Pregunta: que pasa dentro da metáfora?", ex:"«O exame é unha trampa / onde os saberes se perden / entre as patas do reloxo».", frases:["6. Continúa o verso:","7. Continúa o verso:","8. Continúa o verso:"] },
    ],
  },
  {
    id:2, nivel:1, titulo:"Metáforas Visuais — Debuxar Versos",
    subtitulo:"Chema Madoz, Serge Bloch, Vicent Bal: cando a imaxe É a metáfora",
    modalidades:["visual","corpo"], icon:"🏛️", duracion:"15–20 min", agrup:"Clase completa", pts:12,
    tipo:"visual_debuxo",
    intro:"As metáforas visuais funcionan igual cás escritas: un elemento é o vehículo, outro é o teor. Pero a imaxe pode dicilo sen palabras.",
    madoz_link: "https://1drv.ms/f/c/e2314c09fa69cbd2/IgBJGWtUvLv6Sr5bOwa733zcAZTy5f0dN6fRHJ91g4aimx0?e=H00i1X",
    madoz_exemplos:[
      { id:"m1", desc:"Unha fotografía en branco e negro na que se ve unha chave antiga de ferro. O lugar onde normalmente está o anel da chave está ocupado pola lente circular dunha lupa. O cabo da chave fai de mango da lupa.", pregunta:"Que é o TEOR? Que é o VEHÍCULO? Que metáfora sobre o coñecemento activa esta combinación?", esquema:"O COÑECEMENTO É UNHA CHAVE / COMPRENDER É VER CON MÁIS DETALLE" },
      { id:"m2", desc:"Unha fotografía en branco e negro na que aparece a tapa dun libro escuro e antigo. No centro da tapa hai instalada unha pechadura metálica de porta, coma se o libro fose unha porta que require a chave correcta para abrirse.", pregunta:"Que é o TEOR? Que é o VEHÍCULO? Que metáfora sobre o saber activa esta imaxe?", esquema:"O SABER É UN ESPAZO PECHADO / OS LIBROS SON PORTAS" },
      { id:"m3", desc:"Unha fotografía en branco e negro na que se ve un camiño formado por lousas planas de pedra dispostas en perspectiva. Pero cada lousa ten a forma exacta dunha poza de auga, coma se o camiño estivese feito de auga sólida ou de auga que quedou conxelada no chan.", pregunta:"Que é o TEOR? Que é o VEHÍCULO? Que metáfora sobre o paso do tempo ou a vida activa esta imaxe?", esquema:"A VIDA É UN CAMIÑO / O TEMPO É AUGA QUE SE SOLIDIFICA" },
    ],
    madoz_nota: "Chema Madoz é un fotógrafo español que combina obxectos cotiáns para activar metáforas conceptuais mediante imaxes. Copyright do autor — estas son descricións das súas obras para fins educativos. Ver: chema-madoz.com",
    cita_madoz: CITAS.madoz,
    debuxar_versos: {
      intro: "Serge Bloch (Francia) e Vicent Bal (Bélxica) son ilustradores que 'debuxan' os versos de forma literal: se un poema di «o meu corazón está cheo de buracos», debúxase un corazón cheo de buracos. O resultado é a metáfora visual do poema. A actividade: collen un verso de Carlos Negro e debúxano LITERALMENTE.",
      frases_negro:[
        { verso:"«dinque son unha larpeira porque devoro a curiosidade»", poema:"@musa_morta_08, p.5", instruccion:"Debuxa literalmente: alguén comendo curiosidades. Que forma ten a curiosidade como obxecto?" },
        { verso:"«medrar foi meter os dedos nos enchufes prohibidos»", poema:"Adolescencia, p.8", instruccion:"Debuxa a man nos enchufes. Que transmite a imaxe? É a mesma metáfora que o texto?" },
        { verso:"«as princesas eran manequíns recortables»", poema:"Descenso acelerado, p.10", instruccion:"Debuxa a princesa como manequín de cartón. O que debuxa cambia a mensaxe feminista do poema?" },
      ],
      ref_bloch: CITAS.bloch,
      ref_bal: CITAS.bal,
      link: "https://1drv.ms/b/c/e2314c09fa69cbd2/IQDzJFBqhf3CQKULvxSKjir0AWQ43AyDCaMvGrJLn1xLnpM?e=Kb8WR2",
    },
    bechopoema: {
      titulo:"Metáfora da cara (Bechopoemas, p.61)",
      fragmento:"No canto de cellas e ollos,\ndous peixes metidos nun pozo.\nNo canto de orellas abertas,\ngrandes ás de bolboreta.\nNo canto de labios e boca,\nlingua vermella de cobra.",
      cita: CITAS.bechopoemas,
      pregunta:"Que partes da cara son os TEORES (A)? Que animais son os VEHÍCULOS (B)? Que trazos se transfiren en cada substitución e que efecto poético produce?",
    },
  },

  // ── NIVEL 2 ───────────────────────────────────────────────────────
  {
    id:3, nivel:2, titulo:"Playlist Metafórica — 9Louro",
    subtitulo:"Analiza metáforas reais en música galega contemporánea",
    modalidades:["audio","texto"], icon:"🎵", duracion:"20–25 min", agrup:"Grupos de 3–4", pts:15,
    tipo:"audio_9louro",
    instruccion:"Escoita os fragmentos. Para cada un: identifica TEOR, VEHÍCULO, ESQUEMA CONCEPTUAL. Compara as tres visións da vida nas tres cancións.",
    cancions: MUSICA_9LOURO,
    preguntas_t:[
      "As tres cancións están en galego. É accidental ou é unha decisión? Que di «Nin me emosiono» explicitamente sobre iso?",
      "Compara as metáforas do éxito nas tres cancións: cal é máis positiva? cal máis crítica? cal máis ambivalente?",
      "★ Avanzado: «Os nenos aprenden gallego pa' cantarme os temas no bolo». Compara con Curros Enríquez no s. XIX: é a mesma decisión política? En que se parece e en que difire?",
    ],
  },
  {
    id:4, nivel:2, titulo:"Museo de Metáforas",
    subtitulo:"Análise visual: 3 pasos de scaffolding antes de cada obra",
    modalidades:["visual"], icon:"🎨", duracion:"25 min", agrup:"Un cadro por grupo", pts:15,
    tipo:"museo_obras",
    scaffolding_intro:"Antes de analizar cada obra, o grupo DEBE completar os 3 pasos seguintes:",
    scaffolding:[
      { paso:1, titulo:"CONTEXTO", pregunta:"Quen pintou isto? Cando? En que situación persoal e histórica? Que sabía o público orixinal que nós non sabemos?" },
      { paso:2, titulo:"O QUE VEXO", pregunta:"Describe só o que ves. Cores, formas, posicións, expresións. SEN INTERPRETAR aínda. 3 observacións concretas." },
      { paso:3, titulo:"METÁFORA", pregunta:"Agora si: que é o TEOR? Que elementos son o VEHÍCULO? Que metáfora conceptual activa? Escríbea en formato X É Y." },
    ],
    obras: OBRAS,
  },
  {
    id:"4b", nivel:2, titulo:"Publicidade: Metáforas que Venden",
    subtitulo:"Deconstruír slogans, identificar quen se beneficia, crear contramensaxes",
    modalidades:["visual","texto"], icon:"📢", duracion:"20 min", agrup:"Grupos de 4", pts:12,
    tipo:"publicidade",
    marco:"Cajigal Vera explica que «a abstracción é algo que gozamos de forma inconsciente en case todos os planos estéticos que rodean o noso día a día. As letras e grafías que usamos son abstraccións absolutas». Os logos e slogans son metáforas visuais comprimidas ao máximo: só vehículo, o teor está oculto.",
    marco_cita: CITAS.cajigal_arte,
    arquitecura_conexion:"★ Conexión coa arquitectura (Cajigal Vera, Otra historia de la arquitectura, 2021): a Torre Eiffel era publicidade do poder industrial francés. Un edificio pode ser un slogan. Que edificio galego coñeces que funcione como slogan? Que metáfora do poder representa?",
    arq_cita: CITAS.cajigal_arq,
    campanas: CAMPANAS_PUB,
    instruccion:"Para cada campaña: (1) Identifica TEOR, VEHÍCULO, ESQUEMA. (2) Identifica QUEN SE BENEFICIA de que esa metáfora circule. (3) Crea un CONTRAMENSAXE que use a metáfora oposta.",
  },

  // ── NIVEL 3 ───────────────────────────────────────────────────────
  {
    id:5, nivel:3, titulo:"De Literal a Metafórico",
    subtitulo:"Os 3 pasos aplicados + Carlos Negro desde dentro",
    modalidades:["texto","xogo"], icon:"✍️", duracion:"20–25 min", agrup:"Individual/parellas", pts:15,
    tipo:"creacion_xogo",
    frases:[
      { id:"f1", literal:"Estou moi nervioso/a antes do exame.", ex_a:"Teño un volcán no peito.", ex_b:"Son un cable pelado antes de que chegue a corrente." },
      { id:"f2", literal:"Hai moito ruído na clase.", ex_a:"Esta clase é un mercado.", ex_b:"As voces nesta aula son un río sen canle." },
      { id:"f3", literal:"Non entendo o que me explican.", ex_a:"Estou totalmente perdido/a.", ex_b:"Escoito palabras pero son paxaros que voan sen pousar." },
    ],
    videoxogos: VIDEOXOGOS,
    conexion_negro: {
      texto:"Carlos Negro usa a mesma técnica en «Adolescencia» (p.8): «Medrar foi meter os dedos nos enchufes prohibidos». Paso 1 sería «medrar parece meter os dedos nun enchufe». Paso 2: «medrar é meter os dedos nun enchufe». Paso 3: el engade «e quitalos un segundo antes de que todo rematase en desastre».",
      ref: CITAS.negro,
      reto:"Carlos Negro construíu as súas metáforas escollendo imaxes moi precisas. Que pasa se as eliminamos?\n\nPara cada metáfora: (1) copia a frase orixinal, (2) escribe a versión sen imaxe (só co significado directo), (3) explica que se perde.",
    },
  },
  {
    id:6, nivel:3, titulo:"Obradoiro de Creación Multimodal",
    subtitulo:"5 mecánicas: fotografía, 3 pasos, caligrama, recortes, farmapoesía",
    modalidades:["visual","corpo","texto"], icon:"🎭", duracion:"30 min", agrup:"Libre", pts:15,
    tipo:"multimodal_mecanicas",
    mecanicas:[
      {
        id:"m1", titulo:"Fotografía con valor metafórico", icon:"📷",
        instruccion:"Fotografa algo co móbil que che chame a atención: un obxecto, un recuncho, unha textura, unha sombra... Despois describe: (1) que fotografiaches e por que che chamou a atención, (2) que idea ou sentimento queres expresar a partir desa foto, (3) que ten en común o que ves coa idea que queres transmitir, (4) formula a metáfora en formato: [O que fotografiaches] É [a idea].",
        con_api:false,
        prompt_api:{
          basico:`Es un docente de Lingua e Literatura Galega que dá feedback formativo a un estudante de 1º-2º ESO. O teu obxectivo é axudar ao estudante a mellorar o seu proceso de pensamento metafórico (CE4, Decreto 156/2022). Analiza esta descrición dunha fotografía metafórica. Responde en galego normativo. Fai: (1) Identifica o teor (o que se describe) e o vehículo (a imaxe usada) — dilles se os identificaron ben ou onde hai confusión. (2) Fai unha pregunta aberta para que reflexionen sobre a conexión entre os dous elementos. (3) Suxire un pequeno paso concreto para mellorar. Non avalíes como correcto/incorrecto: guía o proceso. Máximo 100 palabras.`,
          avanzado:`Es un docente de Lingua e Literatura Galega que dá feedback formativo a un estudante de 3º-4º ESO. O teu obxectivo é desenvolver a competencia de análise metafórica (CE4, criterio 4.2, Decreto 156/2022). Analiza esta descrición dunha fotografía metafórica. Responde en galego normativo. Fai: (1) Identifica o dominio fonte e o dominio meta — valora se a transferencia de significado é coherente. (2) Formula o esquema conceptual X É Y que activa a imaxe. (3) Propón como enriquecer ou cuestionar a metáfora: que outras interpretacións permite a mesma imaxe. Non avalíes como correcto/incorrecto: amplía o pensamento. Máximo 120 palabras.`,
        },
        ex:"Fotografía dun espello roto → TEOR: identidade fragmentada / VEHÍCULO: espello en anacos",
        ref:"Inspirado en Chema Madoz. "+CITAS.madoz,
      },
      {
        id:"m2", titulo:"Acción cotiá → Metáfora escrita → Metáfora visual", icon:"🔄",
        instruccion:"Tres pasos: (1) Describe unha acción física cotiá (lavar os pratos, peitearte, perder o autobús...). (2) Constrúe unha metáfora escrita con esa acción. (3) Describe como a representarías visualmente sen palabras.",
        con_api:false,
        prompt_api:{
          basico:`Es un docente de Lingua e Literatura Galega que dá feedback formativo a un estudante de 1º-2º ESO. Traballas o paso de comparación á metáfora (CE4, saberes básicos, Decreto 156/2022). Analiza estes 3 pasos. Responde en galego normativo. Fai: (1) Comproba se o Paso 1 (comparación) e o Paso 2 (metáfora) son coherentes entre si: explica a diferenza de forma sinxela se non o son. (2) Valora se o Paso 3 (imaxe) transmite o mesmo que o texto — pode haber diferenzas interesantes. (3) Fai unha soa pregunta que os axude a melloralo. Céntrate no proceso, non no resultado final. Máximo 100 palabras.`,
          avanzado:`Es un docente de Lingua e Literatura Galega que dá feedback formativo a un estudante de 3º-4º ESO. Traballas a creación poética multimodal (CE4, criterio 4.3, Decreto 156/2022). Analiza estes 3 pasos. Responde en galego normativo. Fai: (1) Verifica se o teor e o vehículo se manteñen coherentes nos tres pasos ou se mutan — e valora se ese cambio é enriquecedor ou confuso. (2) Identifica o esquema conceptual X É Y que atravesa os tres pasos. (3) Suxire como un dos pasos podería profundizar na metáfora sen facela máis literal. Orienta o proceso de mellora, non o produto. Máximo 120 palabras.`,
        },
        ex:"Acción: lavar os pratos → Metáfora: borrar os rastros do día → Visual: mans que borran liñas nun papel",
      },
      {
        id:"m3", titulo:"Caligrama ou Nube de Palabras", icon:"✏️",
        instruccion:"Escribe un verso ou frase curta e decide como a forma gráfica do texto reforza o significado. Ex: un poema sobre a choiva onde os versos caen en diagonal. Describe o teu caligrama e explica a relación forma-significado.",
        con_api:false,
        prompt_api:{
          basico:`Es un docente de Lingua e Literatura Galega que dá feedback formativo a un estudante de 1º-2º ESO. Traballas a relación entre forma visual e significado poético (CE4, Decreto 156/2022). Analiza este caligrama ou nube de palabras. Responde en galego normativo. Fai: (1) Describe con palabras propias o que o estudante intentou facer: así confirmará se te entendeu. (2) Pregúntalle se a forma que escolleu reforza ou contradí o que di o texto — e por que pode ser interesante se hai tensión. (3) Proponlle un cambio moi concreto e pequeno. Non emitas un xuízo global de calidade. Máximo 90 palabras.`,
          avanzado:`Es un docente de Lingua e Literatura Galega que dá feedback formativo a un estudante de 3º-4º ESO. Traballas a metáfora visual e a poesía concreta (CE4, criterio 4.3, Decreto 156/2022). Analiza este caligrama ou nube de palabras. Responde en galego normativo. Fai: (1) Identifica que metáfora conceptual activa a decisión formal: a forma é o vehículo, o significado é o teor — son coherentes. (2) Valora se a relación forma-contido é convencional ou orixinal, e que gañaría cun tratamento máis inesperado. (3) Propón como o caligrama podería cuestionar ou ampliar o significado do texto en lugar de ilustralo. Orienta cara á profundidade, non á corrección. Máximo 110 palabras.`,
        },
        ex:"«A raiba» escrita en letras cada vez maiores que explotan cara aos bordos da páxina",
        ref:"Referencia: Guillaume Apollinaire, Caligramas (1918). Poesía Hexágono (Notion).",
      },
      {
        id:"m4", titulo:"Recortes Líricos", icon:"✂️",
        instruccion:"Recorta palabras ou frases de xornais e revistas vellas. Recompoñas para crear: (1) unha metáfora nova, (2) un pequeno poema de 3-5 versos con polo menos unha metáfora identificable. Non hai feedback automático — a avaliación é da clase.",
        con_api:false,
        ex:"Recortar «CRISE», «FAMILIA», «FUTURO», «CHAMAS» → «A crise é a familia das chamas»",
        ref:"Inspirado na «poesía atopada» de Mar Benegas (Notion). "+CITAS.negro+" usa o mesmo principio.",
      },
      {
        id:"m5", titulo:"Farmapoesía", icon:"💊",
        instruccion:"Crea un «medicamento poético» que cure un mal do alma. (1) Nome do medicamento (combina o mal + solución). (2) Prospecto con linguaxe técnica (composición, posología, contraindicaciones). (3) Poema-prospecto: os versos son as instrucións de uso. Analiza a metáfora conceptual do teu medicamento.",
        con_api:false,
        ex:"«Ibuprofeno Nostálxico 400mg». Composición: 3 partes de memoria, 1 de distancia. Posología: ler un verso cada vez que a realidade lle faga dano.",
        ref:"Baseado en Farmapoesía de Berta Ocaña. Notion: Farmapoesía, obradoiro de poesía.",
      },
    ],
  },

  // ── NIVEL 4 ───────────────────────────────────────────────────────
  {
    id:7, nivel:4, titulo:"Metáforas que Mandan na Nosa Cabeza",
    subtitulo:"Análise crítica: escola, xénero e Carlos Negro como corpus",
    modalidades:["texto"], icon:"🧠", duracion:"25 min", agrup:"Grupos de 4", pts:15,
    tipo:"critica_feminista",
    nivel_recomendado:"3º-4º ESO (análise ideolóxica e crítica — Bloom N5-6)",
    temas:[
      {
        id:"escolar", tema:"O TRABALLO ESCOLAR",
        expresions:["sacar boas notas","suspender materias","estar afogado/a de deberes","queimarse estudando","escalar posicións","a escola é unha carreira","tirar o tempo pola fiestra","competir polos mellores resultados"],
        preguntas:["Que metáforas conceptuais aparecen? (ESTUDO É GUERRA? É CARREIRA? É CARGA?)","Que consecuencias ten cada metáfora na forma de vivir a escola?","★ Carlos Negro: que metáforas alternativas propón? Compara con «medrar foi meter os dedos nos enchufes prohibidos» (p.8).","Cal destas alternativas che parece máis honesta para a túa experiencia?"],
      },
      {
        id:"xenero", tema:"OS MODELOS FEMININOS — Carlos Negro, Aplicación instantánea",
        expresions_negro:[
          { txt:"as princesas eran manequíns recortables, enredos das mamás para amansarnos", ref:"«Descenso acelerado das nubes», p.10" },
          { txt:"son atea compulsiva, das que foxen dos altares onde pretendes instalarme", ref:"«Alternativa á relixión», p.13" },
          { txt:"cando berro, son Heidi no cume da montaña", ref:"«@musa_morta_08», p.5" },
          { txt:"e non acepto ningún trato que me transforme nun sucedáneo das estatuas", ref:"«Cal é a túa situación sentimental?», p.9" },
        ],
        cita: CITAS.negro,
        preguntas:["Que metáforas usa Carlos Negro para os modelos femininos impostos? (MULLER É ESTATUA? É MANEQUÍN? É XOGUETE?)","Que metáforas usa para a resistencia feminina? (MULLERES SON ATLETAS? SON GUERREIRAS? SON VIAXEIRAS?)","Compara os dous grupos: cal corresponde á voz dominante e cal á voz resistente?","★ O Bosco sinalaba a Eva como orixe do mal. Carlos Negro sinala as «mamás» que «amansan» ás nenas. Que metáfora comparten? Cal é a diferenza de época e intención?"],
      },
      {
        id:"masculino", tema:"OS MODELOS MASCULINOS — Carlos Negro, Masculino singular",
        expresions_negro:[
          { txt:"Permanece latente, acazapado nun lugar lamacento entre o ventre e o cerebro. Leva séculos nas vísceras, a devorar os sedimentos que o instinto deita na conciencia, as miasmas putrefactas da tradición e do rito.", ref:"«Alien», p.32" },
          { txt:"Son mutantes. Insubmisos emocionais. Homes sen himno, sen rifle, sen biblia. Homes en tránsito, elásticos e volátiles.", ref:"«X-Men», p.56" },
          { txt:"meu pai non manda / meu pai aconsella. meu pai non pega / meu pai agarima. meu pai non cala / meu pai si fala.", ref:"«Cadernos Rubio», p.48" },
          { txt:"a funesta cólera do pélida Aquiles, humillado, non polos altos muros dos aqueos, si polo ciclo curto dunha lavadora.", ref:"«A cólera de Aquiles», p.57" },
        ],
        cita: CITAS.negro_mas,
        preguntas:[
          "«Alien» describe a violencia machista como un parásito interior. Que metáfora conceptual activa? (A VIOLENCIA É UN PARASITO? A MASCULINIDADE TÓXICA É UN ORGANISMO?)","Os «X-Men» son «homes en tránsito, elásticos e volátiles». Que metáfora opón á masculinidade tradicional? Que imaxe usa Carlos Negro para os homes que cambian?","En «Cadernos Rubio» a paternidade constrúese por negacións: «non manda / aconsella». Que metáfora conceptual propón sobre ser pai?","★ Compara os dous temas: quen impón os modelos femininos en *Aplicación instantánea*? Quen impón os masculinos en *Masculino singular*? É o mesmo sistema?","★ «A heroicidade de Aquiles» reducida ao ciclo dunha lavadora: que metáfora desmonta Carlos Negro? Por que é máis eficaz o humor que a denuncia directa?",
        ],
        conexion_feminino:"En *Aplicación instantánea* a voz feminina rexeita «manequíns recortables». En *Masculino singular* a voz masculina rexeita «Alien» — o parásito machista interior. As dúas voces apuntan ao mesmo sistema: un patriarcado que dana tanto a quen o sofre como a quen o reproduce.",
      },
    ],
  },
  {
    id:8, nivel:4, titulo:"Canción vs Cadro vs Videoxogo",
    subtitulo:"Análise comparativa en tres linguaxes: 4 pares temáticos",
    modalidades:["audio","visual","xogo"], icon:"⚖️", duracion:"25–30 min", agrup:"Grupos de 4", pts:15,
    tipo:"comparacion_triple",
    instruccion:"Usa a rutina 'Compara e contrasta' en catro pasos: (1) activa o que xa sabes, (2) analiza cada peza por separado, (3) compara e contrasta, (4) propón o teu terceiro elemento.",
    guia:["1. ACTIVACIÓN — Que imaxe ou palabra che suxire o tema antes de ver as obras?","2. ANÁLISE — Le/escoita cada peza. Que metáfora usa? Cal é o teor (A) e o vehículo (B)?","3. COMPARA E CONTRASTA — Que teñen en común? En que difiren? Que non encaixa?","4. INTEGRACIÓN — Propón un terceiro elemento (videoxogo, película, anuncio, outra canción...) que comparta a mesma metáfora. Xustifica con evidencia."],
    pares:[
      {
        tema:"ISTO É O QUE SE SUPÓN QUE CHE TEN QUE GUSTAR",
        cancion:"«Estaremos Mortos» — 9Louro feat. Lil Chachi & Yuly (2024)",
        yt_q:"9Louro Estaremos Mortos",
        fragmento_cancion:"Busquei milagros nunha caixa chea de sensacións\nCando cheguedes a onda min, eu xa estou morto\nPuxen o dedo no gatillo, disparei corazóns\nQue a vida segue, polo visto non espera, brother",
        cadro:"O Bosco: O Xardín das Delicias (c.1490-1510)",
        cadro_link:"https://commons.wikimedia.org/wiki/File:El_jardín_de_las_Delicias,_de_El_Bosco.jpg",
        activacion:"Algunha vez tiveches que finxir que che gustaba algo —unha música, un deporte, un grupo— para encaixar? Que pasou cando o fixeches? Como te sentiste?",
        guia_cancion:"Atención á frase «busquei milagros nunha caixa chea de sensacións». A industria musical ofrécelle ao cantante pracer envasado, como nun supermercado. El o acepta, pero «nin me emosiono». Que metáfora usa para ese pracer baleiro? Que diferenza hai entre «buscar milagros» e «non emocionarse»?",
        guia_cadro:"Fixa a atención no panel CENTRAL do tríptico —o máis grande—: está cheo de figuras nuas que comen froitos xigantes, montan animais estraños, nadan en lagos. Parece un paraíso de pracer libre. Agora mira o panel da DEREITA: é o inferno, e as figuras están a ser torturadas exactamente cos mesmos obxectos —instrumentos musicais, froitos, animais— que lles daban pracer no panel central. O Bosco está dicindo que ese pracer era unha trampa desde o principio. Como conectas iso coa «caixa de sensacións» de 9Louro?",
        conexion:"Os dous falan de pracer que parece real pero que te baleira ou te atrapa. En que se parece a «caixa de sensacións» ao panel central do Bosco? En que difiren as respostas de cada un ante esa trampa?",
      },
      {
        tema:"QUE CHE PASA CANDO FRACASAS?",
        cancion:"«Adolescencia» — Carlos Negro, Aplicación instantánea (Xerais 2018, p.8)",
        fragmento_cancion:"Medrar\nfoi meter os dedos\nnos enchufes prohibidos.\n\nE quitalos\nun segundo antes\nde que todo rematase en desastre.",
        cadro:"Pieter Bruegel: Paisaxe coa caída de Ícaro (c.1560)",
        cadro_link:"https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Landscape_with_the_Fall_of_Icarus_-_WGA03321.jpg",
        activacion:"Pensas que é mellor intentar algo e fracasar, ou non intentalo para non fallar? Conta un momento no que fallaches en algo. Que aprendiches? Alguén se decatou?",
        guia_cancion:"Carlos Negro di «quitalos UN SEGUNDO ANTES de que todo rematase en desastre». Non di que os quitou moito antes por prudencia, nin que nunca os meteu por medo. O risco foi real e o tempo foi xusto. Que metáfora usa para a adolescencia? Por que un enchufe e non outro tipo de perigo? Que ten de especial o enchufe como imaxe?",
        guia_cadro:"Busca no cadro as PERNAS de Ícaro saíndo da auga na esquina inferior dereita —son o único que se ve del. O labrego segue arando sen mirar cara á dereita, o pastor mira ao ceo pero non á auga, o pescador atende o seu anzol. Bruegel pinta a caída máis famosa da mitoloxía grega como algo que non lle importa a ninguén. Que metáfora está construíndo sobre como o mundo reacciona ao fracaso alleo?",
        conexion:"Carlos Negro quitou os dedos «un segundo antes». Ícaro non os quitou. Bruegel mostra que caer non lle importa a ninguén ao redor. Que visión diferente do fracaso e do risco propón cada un? Cal che parece máis honesta?",
      },
      {
        tema:"QUEN DECIDE COMO TE VEN?",
        cancion:"«Bilingüismo harmónico» — Carlos Negro, Aplicación instantánea (Xerais 2018, p.16)",
        fragmento_cancion:"Porque aprendín a vivir noutro idioma\ne cando ti me chamas zorra\ncoma quen cospe un esgarro\neu entendo adrede outra cousa\ne subo lixeira\nnese carriño con esquís\nque me leva montaña abaixo\nlonxe\nmoi lonxe\nde ti",
        cadro:"Diego Velázquez: As Meninas (1656)",
        cadro_link:"https://commons.wikimedia.org/wiki/File:Las_Meninas,_by_Diego_Velázquez,_from_Prado_in_Google_Earth.jpg",
        activacion:"Algunha vez cambiaches o que ías dicir ou facer porque había xente mirando? Cambiaches de idioma, de xeito de vestir, de actitude? Por que o fixeches?",
        guia_cancion:"A voz do poema recibe o insulto «zorra» e en vez de responder, «entende adrede outra cousa» e escapa cun «carriño con esquís montaña abaixo». Usa o galego —«vivir noutro idioma»— como un escudo: fai que as palabras do outro non cheguen. Que metáfora usa para escapar? Que papel concreto xoga o galego nesa estratexia de defensa?",
        guia_cadro:"Mira con atención QUEN aparece no espello do fondo do cadro: o rei e a raíña de España, case invisibles, pequenos, reflexados. Son os que están sendo retratados, os que teñen o poder real, pero Velázquez colócaos ao fondo. Velázquez aparece grande, no centro, co pincel na man, mirando cara a nós. Quen controla realmente o cadro: o pintor ou o monarca? E a infanta, no centro da escena: todos a miran, pero ela non mira a ninguén. Quen ten aquí o poder da mirada?",
        conexion:"No poema, a voz usa o idioma para decidir quen a pode ferir. No cadro, Velázquez usa a composición para decidir quen aparece e como. Os dous manipulan quen mira e quen é mirado. En que se parecen? En que se diferencian?",
      },
      {
        tema:"SEGUIR SENDO TI CANDO TODO PRESIONA",
        cancion:"«Nin me emosiono» — 9Louro (2024)",
        yt_q:"9Louro Nin me emosiono",
        fragmento_cancion:"Pecho un bolo por cinco sueldos e resulta que nin me emociono\nPorque os nenos aprenden gallego pa' cantarme os temas no bolo\nFíxeno eu só (Yeah)\nNon me jodas, fíxeno eu só",
        cadro:"Castelao: «Este é o Deus dos feixistas» (Galicia Mártir, 1937)",
        cadro_link:"https://riasbaixasfilm.depo.gal/es/web/museo/coleccion/explora-a-coleccion/-/patrimonio/40515",
        activacion:"Coñeces a alguén que faga algo diferente —música, lingua, xeito de vivir— e que se manteña firme aínda que outros non o entendan ou o critiquen? Que admiras desa persoa? Tiveches que facelo ti algunha vez?",
        guia_cancion:"9Louro actúa en galego en 2024, nun xénero onde o galego case non existe. Di «os nenos aprenden gallego pa' cantarme os temas no bolo»: non é nostalxia, é poder real. E di «Fíxeno eu só» como remate. Que metáfora usa para a carreira artística? Por que escolle o desapego —«nin me emosiono»— como resposta ao éxito?",
        guia_cadro:"Castelao debuxou «Este é o Deus dos feixistas» no exilio en 1937, en plena guerra civil, cando non tiña acceso á prensa nin á radio. A figura xigante ten o uniforme militar e cranios humanos no ventre. A multitude adora o que as devora. Castelao usou o debuxo —e o galego no pé de foto— como única arma dispoñible. Que ten en común esa decisión coa de 9Louro de cantar en galego cando non era o esperado?",
        conexion:"Hai 87 anos de diferenza entre Castelao e 9Louro. Os dous usan a arte e o galego como acto de resistencia nun contexto adverso. É a mesma decisión? Que cambiou? Que segue igual?",
      },
    ],
    bonus_arq:"★ BONUS arquitectura (Cajigal arq.): escolle un edificio galego que coñezas. Que metáfora do poder ou da identidade representa a súa arquitectura? Pódese incorporar ao teu par como cuarto elemento?",
    bonus_cita: CITAS.cajigal_arq,
  },

  // ── NIVEL 5 ───────────────────────────────────────────────────────
  {
    id:9, nivel:5, titulo:"Campaña Metafórica",
    subtitulo:"De consumidores a creadores: deconstrúe e constrúe a túa propia campaña",
    modalidades:["texto","visual","audio"], icon:"📢", duracion:"30–40 min", agrup:"Grupos de 4–5", pts:20,
    tipo:"campana",
    temas:[
      { id:"galego", etiq:"O galego é cousa miña", ex:"Usas galego? En que situacións? Con quen? Por que non o usas noutras? É unha decisión ou algo que simplemente che pasa?" },
      { id:"corpo", etiq:"A miña cabeza contra o meu corpo", ex:"Algunha vez sentiches presión polo teu aspecto? De onde vén esa presión? De quen? Como che afecta?" },
      { id:"planeta", etiq:"O planeta non pode esperar", ex:"Preocúpache o cambio climático? Falas diso? Sentes que podes facer algo ou que é demasiado grande?" },
      { id:"saude", etiq:"Estar ben non é estar feliz todo o tempo", ex:"Canto tempo levas de media mirando o móbil? Cando foi a última vez que te aburriste sen recorrer á pantalla?" },
      { id:"galicia", etiq:"Quedar ou marchar", ex:"Coñeces a alguén que marchara de Galicia? Tes pensado tu marcharte? Que perderías? Que ganarías?" },
      { id:"traballo", etiq:"Traballar para vivir ou vivir para traballar", ex:"Que imaxes tes do traballo que che agarda? Que queres que sexa a túa vida en 10 anos?" },
      { id:"redes", etiq:"A versión de ti nas redes", ex:"Que mostras nas redes? Que ocultas? É a mesma persoa que a que existe fóra da pantalla?" },
    ],
    exemplo_referencia:{
      marca:"Red Bull",
      slogan:"Dáche ás / Gives You Wings",
      analise:"TEOR (A): enerxía e vitalidade → VEHÍCULO (B): ás, voar → ESQUEMA: A ENERXÍA É VÓO / CONSUMIR É TRANSCENDER. Red Bull non di que dá enerxía. Amósache un corpo que voa. O teor está oculto, o vehículo fai todo o traballo.",
      pregunta:"Por que é máis eficaz a metáfora que dicir directamente 'Red Bull dáche enerxía'?",
    },
    pasos:[
      { paso:1, etiq:"ELIXE O TEU TEMA", desc:"Escolle o tema que máis che importe ou que máis te afecte. Non o que pareza 'máis serio': o que che move de verdade.", ph:"O tema que escollemos é... porque..." },
      { paso:2, etiq:"ACTIVA O QUE SABES", desc:"Antes de crear nada: que metáforas xa circulan sobre este tema? Busca exemplos en cancións, anuncios, frases feitas, redes sociais. Anota polo menos dúas.", ph:"Metáfora que xa existe 1: ...\nMetáfora que xa existe 2: ...\nQuen se beneficia de que circule esa metáfora?" },
      { paso:3, etiq:"DECONSTRÚE UN EXEMPLO", desc:"Analiza a campaña de referencia (Red Bull) usando o esquema TEOR / VEHÍCULO / ESQUEMA. Despois aplica o mesmo esquema a unha campaña que vós coñezades.", ph:"Campaña que escollemos: ...\nTEOR (A): ...\nVEHÍCULO (B): ...\nESQUEMA X É Y: ...\nQuen se beneficia de que circule esta metáfora?" },
      { paso:4, etiq:"CONSTRÚE O VOSO SLOGAN", desc:"Crea un slogan metafórico para o voso tema. Máximo 10 palabras. NON use adxectivos nin explicacións: só a metáfora. Indica o TEOR, o VEHÍCULO e o ESQUEMA.", ph:"Slogan: ...\nTEOR (A): ...\nVEHÍCULO (B): ...\nESQUEMA X É Y: ...\nPor que esta metáfora e non outra?" },
      { paso:5, etiq:"DESEÑA A IMAXE", desc:"Describe ou bosquexa un cartaz que desenvolva a mesma metáfora visualmente. Que elementos visuais son o VEHÍCULO? Que queda oculto (o TEOR)?", ph:"Descrición do cartaz: ...\nElementos visuais que son o vehículo: ...\nQue sente quen o ve antes de lelo?" },
      { paso:6, etiq:"PROPÓN UNHA CANCIÓN", desc:"Que canción galega comparte o mesmo esquema metafórico? Cita o verso concreto que o demostra.", ph:"Canción: ...\nVersO/fragmento: ...\nPor que comparte o mesmo esquema?" },
      { paso:7, etiq:"CONTRAMENSAXE", desc:"Crea un slogan alternativo coa metáfora OPOSTA sobre o mesmo tema. Que visión diferente do mundo constrúe?", ph:"Contramensaxe: ...\nQue esquema conceptual OPOSTO activa?\nQuen se beneficiaría desta versión?" },
    ],
  },
  {
    id:10, nivel:5, titulo:"O Meu Mapa de Metáforas Vitais",
    subtitulo:"Descobre as metáforas que xa usas para entender a túa vida",
    modalidades:["texto","visual"], icon:"🗺️", duracion:"30 min", agrup:"Individual → grupos", pts:20,
    tipo:"metacognicion",
    areas:[
      { id:"a1", etiq:"A miña vida", ex:"Un camiño? Un xogo? Unha loita? Un labirinto? Un videoxogo?" },
      { id:"a2", etiq:"O meu aprendizaxe", ex:"Carga? Construción? Exploración? Un nivel de videoxogo?" },
      { id:"a3", etiq:"O meu futuro", ex:"Precipicio? Horizonte? Meta dunha carreira? Terra descoñecida?" },
      { id:"a4", etiq:"As miñas relacións", ex:"Rede de apoio? Campo de batalla? Xardín que coidar?" },
      { id:"a5", etiq:"A miña identidade", ex:"Carlos Negro usa: volcán, enchufe, espello, manequín, Heidi, atleta..." },
    ],
    sinestesia: {
      intro:"Yolanda Castaño pregunta: «De que cor é para ti a letra A? E o número cinco? De que cor percibes a alegría?». Kandinsky dicía que ía as cores na mente cando escoitaba música.",
      preguntas:["De que cor é a tristeza para ti? E a raiba? E a esperanza?","Que son, en forma, os medos? E as ilusións?","Se a túa vida actual fose un son, cal sería?"],
      ref:"Yolanda Castaño, «A poesía non morde!», en Poesía Hexágono. Ollada e Experiencia. Proposta e Resposta nas Aulas, Apiario 2021.",
    },
    greguerias: {
      intro:"Ramón Gómez de la Serna inventou a greguería: observou cousas cotiás e formulou a metáfora máis sorprendente posible. Exemplo: «O arco da vella é o cinturón da chuvia». «Os peixes son os dedos do mar».",
      instruccion:"Crea 3 greguerías sobre a escola, o futuro e a túa identidade.",
      ref:"Mar Benegas, obradoiro poético. Notion: Obradoiro poético de Mar Benegas.",
    },
    farmapoesia_persoal: {
      intro:"Farmapoesía (Berta Ocaña): crea un medicamento que cure o mal do alma que sentes neste momento do curso.",
      instruccion:"Nome + composición + posoloxía + 1 poema curto (3-5 versos). Que esquema X É Y usa o teu medicamento?",
      ref:"Farmapoesía: un obradoiro de poesía. Notion.",
    },
    negro_final: {
      txt:"Carlos Negro en «@musa_morta_08» (p.5): «Rara (a etiqueta que me apoñen) / Distinta (o alcume que concedo) / Antítese (o nome que realmente merezo)». Non acepta a metáfora que outros lle impoñen. Propón a súa propia.",
      ref: CITAS.negro,
    },
  },
];

// ═══════════════════════════════════════════════════════════════════
// CSS
// ═══════════════════════════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;900&family=Crimson+Text:ital,wght@0,400;0,600;1,400;1,600&family=Jost:wght@300;400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body,html{background:#060d1f;min-height:100vh}
.atlas{background:#060d1f;min-height:100vh;font-family:'Crimson Text',Georgia,serif;color:#e8d5a3;overflow-x:hidden}
.atlas-bg{background:radial-gradient(ellipse at 20% 10%,rgba(40,60,130,.4),transparent 50%),radial-gradient(ellipse at 80% 80%,rgba(80,30,60,.3),transparent 50%)}
h1,h2,h3,.serif{font-family:'Cinzel',serif}
.jost{font-family:'Jost',sans-serif}
.card{background:rgba(255,255,255,.04);border:1px solid rgba(212,168,83,.18);border-radius:12px;transition:all .25s}
.card:hover{border-color:rgba(212,168,83,.45);transform:translateY(-2px)}
.card-flat{background:rgba(255,255,255,.03);border:1px solid rgba(212,168,83,.12);border-radius:10px}
.btn{border:none;cursor:pointer;transition:all .2s;font-family:'Jost',sans-serif}
.btn-gold{background:linear-gradient(135deg,#c9a84c,#8b6914);color:#fff;padding:10px 26px;border-radius:8px;font-family:'Cinzel',serif;font-size:.85rem;letter-spacing:.08em}
.btn-gold:hover{background:linear-gradient(135deg,#d9b86c,#9b7a20);transform:translateY(-2px);box-shadow:0 6px 18px rgba(212,168,83,.3)}
.btn-ghost{background:transparent;color:#e8d5a3;border:1px solid rgba(212,168,83,.3);padding:8px 20px;border-radius:8px;font-size:.82rem}
.btn-ghost:hover{border-color:rgba(212,168,83,.7);background:rgba(212,168,83,.08)}
.btn-sm{padding:5px 12px;border-radius:7px;font-size:.78rem}
.btn-green{background:rgba(34,197,94,.15);color:#86efac;border:1px solid rgba(34,197,94,.35)}
.btn-green:hover{background:rgba(34,197,94,.25)}
.btn-blue{background:rgba(59,130,246,.15);color:#93c5fd;border:1px solid rgba(59,130,246,.35)}
.btn-blue:hover{background:rgba(59,130,246,.25)}
.btn-red{background:rgba(239,68,68,.15);color:#fca5a5;border:1px solid rgba(239,68,68,.35)}
.btn-red:hover{background:rgba(239,68,68,.25)}
.btn-purple{background:rgba(168,85,247,.15);color:#d8b4fe;border:1px solid rgba(168,85,247,.35)}
.btn-purple:hover{background:rgba(168,85,247,.25)}
.btn-amber{background:rgba(245,158,11,.15);color:#fcd34d;border:1px solid rgba(245,158,11,.35)}
.btn-amber:hover{background:rgba(245,158,11,.25)}
textarea,input[type=text]{background:rgba(255,255,255,.05);border:1px solid rgba(212,168,83,.25);border-radius:8px;color:#e8d5a3;font-family:'Crimson Text',serif;font-size:1rem;padding:10px 14px;width:100%;outline:none;resize:vertical}
textarea:focus,input[type=text]:focus{border-color:rgba(212,168,83,.65);background:rgba(255,255,255,.08)}
.tag{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-family:'Jost',sans-serif;font-size:.72rem;font-weight:500;letter-spacing:.05em;text-transform:uppercase}
.cita{font-family:'Jost',sans-serif;font-size:.7rem;color:rgba(212,168,83,.5);font-style:italic;border-top:1px solid rgba(212,168,83,.12);padding-top:5px;margin-top:6px}
.blockquote{padding:14px 20px;border-left:3px solid rgba(212,168,83,.4);background:rgba(212,168,83,.05);border-radius:0 8px 8px 0;font-style:italic;line-height:1.9;white-space:pre-line;margin:10px 0}
.glosario-pill{display:inline-block;padding:1px 6px;background:rgba(212,168,83,.15);border-radius:4px;font-size:.75em;cursor:pointer;border-bottom:1px dashed rgba(212,168,83,.5)}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.fade-up{animation:fadeUp .5s ease forwards}
.progress-wrap{height:5px;background:rgba(255,255,255,.08);border-radius:3px;overflow:hidden}
.progress-fill{height:100%;background:linear-gradient(90deg,#c9a84c,#f0c060);border-radius:3px;transition:width .6s ease}
.glosario-panel{position:fixed;right:0;top:0;height:100vh;width:360px;background:#111827;border-left:2px solid rgba(212,168,83,.35);z-index:1000;overflow-y:auto;padding:0;transform:translateX(100%);transition:transform .3s ease}
.glosario-panel.open{transform:translateX(0)}
.glosario-btn-float{position:fixed;bottom:24px;right:24px;z-index:999;background:rgba(212,168,83,.9);color:#060d1f;border:none;width:52px;height:52px;border-radius:50%;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(212,168,83,.4);transition:all .2s}
.glosario-btn-float:hover{background:rgba(212,168,83,1);transform:scale(1.1)}
.feedback-box{padding:14px 18px;background:rgba(34,197,94,.07);border:1px solid rgba(34,197,94,.25);border-radius:10px;margin-top:12px;min-height:60px}
.feedback-loading{opacity:.6;font-style:italic}
::-webkit-scrollbar{width:5px}
::-webkit-scrollbar-track{background:rgba(255,255,255,.03)}
::-webkit-scrollbar-thumb{background:rgba(212,168,83,.3);border-radius:10px}
`;

// ═══════════════════════════════════════════════════════════════════
// DIAGRAMA TEOR / VEHÍCULO / FUNDAMENTO — compoñente reutilizable
// ═══════════════════════════════════════════════════════════════════
function DiagramaMetafora({ markerId = "arrowDiag" }) {
  return (
    <div className="card-flat" style={{padding:"20px 24px",marginBottom:20,textAlign:"left"}}>
      <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.7)",letterSpacing:".08em",marginBottom:16}}>OS TRES COMPOÑENTES DE TODA METÁFORA</p>
      <svg width="100%" viewBox="0 0 580 300" xmlns="http://www.w3.org/2000/svg" style={{display:"block"}}>
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M2 1L8 5L2 9" fill="none" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </marker>
        </defs>
        {/* TEOR */}
        <rect x="20" y="50" width="170" height="88" rx="8" fill="rgba(56,100,220,.12)" stroke="rgba(56,100,220,.45)" strokeWidth="0.8"/>
        <text x="105" y="82" textAnchor="middle" fontFamily="'Cinzel',serif" fontSize="13" fontWeight="600" fill="#93c5fd">Teor</text>
        <text x="105" y="101" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fill="rgba(147,197,253,.75)">Plano real (A)</text>
        <text x="105" y="120" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fontStyle="italic" fill="rgba(147,197,253,.55)">ex: os dentes</text>
        {/* VEHÍCULO */}
        <rect x="390" y="50" width="170" height="88" rx="8" fill="rgba(220,80,60,.12)" stroke="rgba(220,80,60,.45)" strokeWidth="0.8"/>
        <text x="475" y="82" textAnchor="middle" fontFamily="'Cinzel',serif" fontSize="13" fontWeight="600" fill="#fca5a5">Vehículo</text>
        <text x="475" y="101" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fill="rgba(252,165,165,.75)">Plano imaxinativo (B)</text>
        <text x="475" y="120" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fontStyle="italic" fill="rgba(252,165,165,.55)">ex: as perlas</text>
        {/* Arrow label above */}
        <text x="290" y="76" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fill="rgba(212,168,83,.9)">A é B</text>
        {/* Arrow TEOR → VEHÍCULO */}
        <line x1="192" y1="94" x2="388" y2="94" stroke="#c9a84c" strokeWidth="1.2" markerEnd={`url(#${markerId})`}/>
        <text x="290" y="113" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fontStyle="italic" fill="rgba(212,168,83,.6)">metáfora</text>
        {/* Dashed lines to FUNDAMENTO */}
        <line x1="105" y1="140" x2="248" y2="202" stroke="rgba(212,168,83,.35)" strokeWidth="0.9" strokeDasharray="5 4"/>
        <line x1="475" y1="140" x2="332" y2="202" stroke="rgba(212,168,83,.35)" strokeWidth="0.9" strokeDasharray="5 4"/>
        <text x="158" y="180" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="10" fontStyle="italic" fill="rgba(212,168,83,.45)">comparte</text>
        <text x="422" y="180" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="10" fontStyle="italic" fill="rgba(212,168,83,.45)">comparte</text>
        {/* FUNDAMENTO */}
        <rect x="200" y="202" width="180" height="80" rx="8" fill="rgba(15,110,86,.15)" stroke="rgba(15,110,86,.5)" strokeWidth="0.8"/>
        <text x="290" y="230" textAnchor="middle" fontFamily="'Cinzel',serif" fontSize="13" fontWeight="600" fill="#5eead4">Fundamento</text>
        <text x="290" y="249" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fill="rgba(94,234,212,.75)">Característica compartida</text>
        <text x="290" y="268" textAnchor="middle" fontFamily="'Jost',sans-serif" fontSize="11" fontStyle="italic" fill="rgba(94,234,212,.55)">ex: brancura, dureza</text>
      </svg>
      <p className="jost" style={{fontSize:".76rem",color:"rgba(212,168,83,.5)",textAlign:"center",marginTop:8,fontStyle:"italic"}}>«Os seus dentes son perlas» — dentes (teor) son perlas (vehículo) pola brancura e dureza (fundamento)</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
function Cita({ t }) { return <p className="cita">Fonte: {t}</p>; }
function Tag({ m }) {
  const MAP = {
    texto:{l:"Texto",c:"#93c5fd",b:"rgba(96,165,250,.15)"},
    audio:{l:"Audio",c:"#86efac",b:"rgba(74,222,128,.15)"},
    visual:{l:"Visual",c:"#fde047",b:"rgba(250,204,21,.15)"},
    corpo:{l:"Corpo",c:"#fdba74",b:"rgba(249,115,22,.15)"},
    xogo:{l:"Xogo",c:"#c4b5fd",b:"rgba(167,139,250,.15)"},
  };
  const t = MAP[m]; if(!t) return null;
  return <span className="tag" style={{background:t.b,color:t.c}}>{t.l}</span>;
}
function Done() {
  return (
    <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 20px",background:"rgba(34,197,94,.08)",border:"1px solid rgba(34,197,94,.3)",borderRadius:10,marginTop:16}}>
      <span style={{fontSize:"1.5rem"}}>✅</span>
      <div>
        <p className="serif" style={{color:"#86efac",fontSize:".95rem"}}>Reto completado</p>
        <p className="jost" style={{color:"rgba(134,239,172,.6)",fontSize:".78rem"}}>Volvede ao mapa para continuar</p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// API FEEDBACK COMPONENT
// ═══════════════════════════════════════════════════════════════════
function FeedbackAPI({ prompt, input, label="Obter feedback de IA", curso="34" }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const promptText = typeof prompt === "object"
    ? (curso === "12" ? prompt.basico : prompt.avanzado)
    : prompt;

  const getFeedback = useCallback(async () => {
    if (!input.trim()) { setError("Escribe algo primeiro."); return; }
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          messages:[{ role:"user", content:`${promptText}\n\nTraballo do/da estudante:\n${input}` }],
        }),
      });
      const d = await res.json();
      const txt = d.content?.map(b=>b.text||"").join("") || "Sen resposta.";
      setResult(txt);
    } catch(e) {
      setError("Erro de conexión. Comproba a rede.");
    } finally { setLoading(false); }
  }, [promptText, input]);

  return (
    <div>
      <button className="btn btn-green btn-sm" onClick={getFeedback} disabled={loading}>
        {loading ? "Analizando..." : `🤖 ${label}`}
      </button>
      {error && <p className="jost" style={{color:"#fca5a5",fontSize:".8rem",marginTop:6}}>{error}</p>}
      {result && (
        <div className="feedback-box">
          <p className="jost" style={{fontSize:".72rem",color:"#86efac",marginBottom:6}}>
            FEEDBACK DA IA · {curso==="12"?"1º-2º ESO":"3º-4º ESO"}
          </p>
          <p style={{fontSize:".9rem",lineHeight:1.7}}>{result}</p>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// GLOSARIO PANEL
// ═══════════════════════════════════════════════════════════════════
function GlosarioPanel({ open, onClose, highlight }) {
  const [expandido, setExpandido] = useState(null);

  const NIV = {
    1: { label:"N1 — Básico",    bg:"#14532d", border:"#22c55e", cor:"#86efac", icon:"🟢" },
    2: { label:"N2 — Intermedio", bg:"#1e3a5f", border:"#3b82f6", cor:"#93c5fd", icon:"🔵" },
    3: { label:"N3 — Avanzado",  bg:"#3b1f6e", border:"#a855f7", cor:"#d8b4fe", icon:"🟣" },
  };

  // Agrupamos por nivel para facilitar a navegación (DUA — múltiples medios de acceso)
  const porNivel = [1,2,3].map(n=>({ n, termos: GLOSARIO.filter(g=>g.nivel===n) }));

  return (
    <>
      <div className={`glosario-panel ${open?"open":""}`} role="dialog" aria-label="Glosario de termos">

        {/* ── CABECEIRA FIXA ─────────────────────────────────────── */}
        <div style={{
          position:"sticky", top:0, zIndex:10,
          background:"#111827",
          borderBottom:"2px solid rgba(212,168,83,.3)",
          padding:"16px 18px",
          display:"flex", justifyContent:"space-between", alignItems:"center"
        }}>
          <div>
            <h2 className="serif" style={{fontSize:"1.1rem",color:"#f0c060",letterSpacing:".04em"}}>📖 Glosario de Termos</h2>
            <p className="jost" style={{fontSize:".72rem",color:"#9ca3af",marginTop:2}}>{GLOSARIO.length} termos · toca calquera para ampliar</p>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Pechar glosario"
            style={{color:"#e5e7eb",borderColor:"rgba(255,255,255,.2)",fontSize:"1rem",width:36,height:36,padding:0,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:"50%"}}>
            ✕
          </button>
        </div>

        {/* ── CONTIDO POR NIVEL ──────────────────────────────────── */}
        <div style={{padding:"16px 14px"}}>
          {porNivel.map(({n, termos})=>(
            <div key={n} style={{marginBottom:24}}>
              {/* Cabeceira de nivel */}
              <div style={{
                display:"flex", alignItems:"center", gap:8, marginBottom:10,
                padding:"6px 10px", borderRadius:8,
                background: NIV[n].bg+"55",
                border:`1px solid ${NIV[n].border}44`
              }}>
                <span style={{fontSize:".85rem"}}>{NIV[n].icon}</span>
                <span className="jost" style={{fontSize:".78rem",fontWeight:600,color:NIV[n].cor,letterSpacing:".04em"}}>
                  {NIV[n].label}
                </span>
              </div>

              {/* Tarxetas de termos */}
              {termos.map(g=>{
                const isHL  = g.termo === highlight;
                const isExp = expandido === g.termo;
                return (
                  <div
                    key={g.termo}
                    onClick={()=>setExpandido(isExp ? null : g.termo)}
                    style={{
                      marginBottom:8, borderRadius:10, cursor:"pointer",
                      border:`1.5px solid ${isHL ? NIV[n].border : isExp ? NIV[n].border+"88" : "rgba(255,255,255,.1)"}`,
                      background: isHL ? NIV[n].bg+"99" : isExp ? NIV[n].bg+"55" : "rgba(255,255,255,.04)",
                      transition:"all .2s",
                      overflow:"hidden"
                    }}
                    role="button"
                    aria-expanded={isExp}
                    tabIndex={0}
                    onKeyDown={e=>e.key==="Enter"&&setExpandido(isExp?null:g.termo)}
                  >
                    {/* Fila de título (sempre visible) */}
                    <div style={{display:"flex",alignItems:"center",gap:10,padding:"11px 14px"}}>
                      <span style={{
                        width:8, height:8, borderRadius:"50%",
                        background:NIV[n].border, flexShrink:0,
                        boxShadow:`0 0 6px ${NIV[n].border}88`
                      }}/>
                      <span className="serif" style={{
                        fontSize:"1rem", fontWeight:600,
                        color:"#f3f4f6", flex:1, lineHeight:1.3
                      }}>{g.termo}</span>
                      <span style={{
                        fontSize:".65rem", color:NIV[n].cor,
                        fontFamily:"'Jost',sans-serif", letterSpacing:".05em",
                        opacity:.9
                      }}>{isExp?"▲":"▼"}</span>
                    </div>

                    {/* Capa sinxela — sempre visible */}
                    <div style={{padding:"0 14px 10px 32px"}}>
                      <p style={{fontSize:".82rem", color:"#d1d5db", lineHeight:1.6, whiteSpace:"pre-line"}}>
                        {g.sinxelo}
                      </p>
                      {g.formula&&(
                        <p style={{
                          fontFamily:"'Courier New',monospace", fontSize:".8rem",
                          color:NIV[n].cor, marginTop:6, padding:"4px 8px",
                          background:"rgba(0,0,0,.25)", borderRadius:5,
                          display:"inline-block"
                        }}>
                          {g.formula}
                        </p>
                      )}
                    </div>

                    {/* Capa expandida — definición técnica + diagrama + exemplo */}
                    {isExp&&(
                      <div style={{
                        borderTop:`1px solid ${NIV[n].border}33`,
                        padding:"12px 14px 14px 14px",
                        background:"rgba(0,0,0,.25)"
                      }}>
                        <p className="jost" style={{fontSize:".65rem",color:NIV[n].cor,letterSpacing:".08em",marginBottom:6,textTransform:"uppercase"}}>
                          Definición completa
                        </p>
                        <p style={{fontSize:".85rem",color:"#e5e7eb",lineHeight:1.65,marginBottom:12}}>
                          {g.def}
                        </p>
                        {g.diagrama&&(
                          <pre style={{
                            fontFamily:"'Courier New',monospace", fontSize:".76rem",
                            color:"#d1d5db", lineHeight:1.7,
                            background:"rgba(0,0,0,.35)", borderRadius:8,
                            padding:"12px 14px", marginBottom:12,
                            overflowX:"auto", whiteSpace:"pre",
                            border:`1px solid ${NIV[n].border}33`
                          }}>
                            {g.diagrama}
                          </pre>
                        )}
                        <div style={{
                          padding:"10px 12px",
                          background:NIV[n].bg+"88",
                          border:`1px solid ${NIV[n].border}44`,
                          borderRadius:8,
                          borderLeft:`3px solid ${NIV[n].border}`
                        }}>
                          <p className="jost" style={{fontSize:".65rem",color:NIV[n].cor,letterSpacing:".06em",marginBottom:4,textTransform:"uppercase"}}>Estada</p>
                          <p style={{fontSize:".83rem",color:"#d1d5db",lineHeight:1.6,fontStyle:"italic"}}>
                            {g.ex}
                          </p>
                        </div>
                        {g.link&&(
                          <a
                            href={g.link.url}
                            target="_blank"
                            rel="noopener"
                            onClick={e=>e.stopPropagation()}
                            style={{
                              display:"inline-flex", alignItems:"center", gap:6,
                              marginTop:10, padding:"6px 12px",
                              background:"rgba(59,130,246,.15)",
                              border:"1px solid rgba(59,130,246,.35)",
                              borderRadius:8, textDecoration:"none",
                              color:"#93c5fd", fontSize:".8rem",
                              fontFamily:"'Jost',sans-serif"
                            }}>
                            🔗 {g.link.etiq}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <button
        className="glosario-btn-float"
        onClick={()=>onClose()}
        aria-label={open?"Pechar glosario":"Abrir glosario"}
        style={{background:open?"#ef4444":"rgba(212,168,83,.9)"}}>
        {open ? "✕" : "📖"}
      </button>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
// SCORE PANEL
// ═══════════════════════════════════════════════════════════════════
function ScorePanel({ equipos, setEquipos, activeEq, setActiveEq, canEdit = false }) {
  const [newName, setNewName] = useState("");
  const [addMode, setAddMode] = useState(false);
  const colors = ["#22c55e","#3b82f6","#f59e0b","#ef4444","#a855f7","#ec4899"];
  const adj = (i,d) => setEquipos(p=>p.map((e,idx)=>idx===i?{...e,puntos:Math.max(0,e.puntos+d)}:e));
  const add = () => { if(!newName.trim()) return; setEquipos(p=>[...p,{nome:newName.trim(),puntos:0}]); setNewName(""); setAddMode(false); };
  const rem = i => { if(equipos.length<=1) return; setEquipos(p=>p.filter((_,idx)=>idx!==i)); if(activeEq>=equipos.length-1) setActiveEq(0); };
  return (
    <div className="card-flat" style={{padding:"14px 18px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <span className="serif" style={{fontSize:".85rem",color:"rgba(212,168,83,.8)",letterSpacing:".06em"}}>EQUIPOS</span>
        {canEdit ? (
          <button className="btn btn-ghost btn-sm" onClick={()=>setAddMode(v=>!v)}>{addMode?"−":"+ Engadir"}</button>
        ) : (
          <span className="jost" style={{fontSize:".72rem",color:"rgba(232,213,163,.45)"}}>Marcador da aula</span>
        )}
      </div>
      {canEdit && addMode && (
        <div style={{display:"flex",gap:8,marginBottom:10}}>
          <input type="text" value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Nome do equipo" style={{fontSize:".85rem",padding:"6px 10px"}} onKeyDown={e=>e.key==="Enter"&&add()} />
          <button className="btn btn-gold btn-sm" onClick={add}>OK</button>
        </div>
      )}
      {equipos.map((eq,i)=>(
        <div key={i} onClick={()=>setActiveEq(i)} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:8,cursor:"pointer",background:activeEq===i?`${colors[i%6]}18`:"rgba(255,255,255,.02)",border:`1px solid ${activeEq===i?colors[i%6]+"44":"rgba(255,255,255,.06)"}`,marginBottom:5,transition:"all .2s"}}>
          <div style={{width:9,height:9,borderRadius:"50%",background:colors[i%6],flexShrink:0}}/>
          <span style={{flex:1,fontSize:".88rem"}}>{eq.nome}</span>
          {canEdit && <button onClick={e=>{e.stopPropagation();adj(i,-1);}} className="btn btn-ghost btn-sm" style={{padding:"1px 7px"}}>−</button>}
          <span className="serif" style={{minWidth:26,textAlign:"center",color:colors[i%6],fontSize:".95rem"}}>{eq.puntos}</span>
          {canEdit && <button onClick={e=>{e.stopPropagation();adj(i,1);}} className="btn btn-ghost btn-sm" style={{padding:"1px 7px"}}>+</button>}
          {canEdit && <button onClick={e=>{e.stopPropagation();rem(i);}} style={{background:"none",border:"none",color:"rgba(239,68,68,.4)",cursor:"pointer",fontSize:".7rem",padding:"0 2px"}}>✕</button>}
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// TERMS BAR — termos relevantes expandibles por reto
// ═══════════════════════════════════════════════════════════════════
function TermsBar({ chId }) {
  const [expanded, setExpanded] = useState(null);
  const termos = (RETO_TERMOS[chId] || []).map(t => GLOSARIO.find(g => g.termo === t)).filter(Boolean);
  if (!termos.length) return null;
  const niv_colors = ["#22c55e","#3b82f6","#a855f7"];
  return (
    <div style={{ marginBottom: 20, padding: "12px 16px", background: "rgba(212,168,83,.05)", border: "1px solid rgba(212,168,83,.18)", borderRadius: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: expanded ? 12 : 0, flexWrap: "wrap" }}>
        <span className="jost" style={{ fontSize: ".72rem", color: "rgba(212,168,83,.6)", letterSpacing: ".05em", textTransform: "uppercase" }}>📚 Termos deste reto</span>
        {termos.map(g => (
          <button key={g.termo} onClick={() => setExpanded(e => e === g.termo ? null : g.termo)}
            style={{ background: expanded === g.termo ? `rgba(${g.nivel===1?"34,197,94":g.nivel===2?"59,130,246":"168,85,247"},.2)` : "rgba(255,255,255,.06)",
              border: `1px solid ${expanded===g.termo?(niv_colors[g.nivel-1]+"66"):"rgba(255,255,255,.1)"}`,
              color: expanded === g.termo ? niv_colors[g.nivel-1] : "rgba(232,213,163,.7)",
              padding: "3px 10px", borderRadius: 20, fontSize: ".75rem", cursor: "pointer",
              fontFamily: "'Jost', sans-serif", transition: "all .2s" }}>
            {g.termo} {expanded === g.termo ? "▲" : "▼"}
          </button>
        ))}
      </div>
      {expanded && (() => {
        const g = termos.find(t => t.termo === expanded);
        if (!g) return null;
        return (
          <div style={{ padding: "10px 14px", background: "rgba(255,255,255,.04)", borderRadius: 8, borderLeft: `3px solid ${niv_colors[g.nivel-1]}` }}>
            <p className="jost" style={{ fontSize: ".72rem", color: niv_colors[g.nivel-1], marginBottom: 4, fontWeight: 600 }}>{g.termo}</p>
            <p style={{ fontSize: ".88rem", lineHeight: 1.6, marginBottom: 5 }}>{g.def}</p>
            <p className="jost" style={{ fontSize: ".78rem", color: "rgba(212,168,83,.55)", fontStyle: "italic" }}>{g.ex}</p>
          </div>
        );
      })()}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// RETO 0 — GLOSARIO INTRODUTORIO
// ═══════════════════════════════════════════════════════════════════
function ChallengeGlosario({ ch, onComplete }) {
  const [forms, setForms] = useState({});
  const [openBloque, setOpenBloque] = useState(0);
  const [done, setDone] = useState(false);
  const niv_colors = ["#22c55e","#3b82f6","#a855f7"];

  return (
    <div>
      <DiagramaMetafora markerId="arrowReto0"/>
      <div className="card-flat" style={{ padding: "14px 18px", marginBottom: 20, borderLeft: "3px solid #c9a84c" }}>
        <p style={{ fontSize: ".9rem", lineHeight: 1.7 }}>
          Antes de comezar os retos, imos construír o vocabulario de base. Estes termos aparecerán en todos os niveis — canto mellor os manexes, máis precisa será a túa análise.
        </p>
        <p className="jost" style={{ fontSize: ".78rem", color: "rgba(212,168,83,.6)", marginTop: 8 }}>
          Nos retos, cada termo aparecerá coa súa definición expandible na barra de termos da parte superior. Podes volver aquí en calquera momento.
        </p>
      </div>

      {ch.bloques.map((bloque, bi) => (
        <div key={bi} className="card-flat" style={{ marginBottom: 12, borderColor: `${bloque.cor}33` }}>
          <button onClick={() => setOpenBloque(ob => ob === bi ? -1 : bi)}
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: "16px 18px",
              display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: bloque.cor, flexShrink: 0 }} />
            <span className="serif" style={{ fontSize: ".95rem", color: bloque.cor, flex: 1 }}>{bloque.nivel_nome}</span>
            <span style={{ color: "rgba(212,168,83,.5)", fontSize: ".85rem" }}>{openBloque === bi ? "▲" : "▼"}</span>
          </button>
          {openBloque === bi && (
            <div style={{ padding: "0 18px 18px" }}>
              {bloque.termos.map(tNome => {
                const g = GLOSARIO.find(x => x.termo === tNome);
                if (!g) return null;
                return (
                  <div key={tNome} style={{ padding: "12px 14px", background: "rgba(255,255,255,.03)", borderRadius: 8, marginBottom: 10, borderLeft: `2px solid ${bloque.cor}55` }}>
                    <p className="serif" style={{ fontSize: ".9rem", color: bloque.cor, marginBottom: 5 }}>{g.termo}</p>
                    <p style={{ fontSize: ".88rem", lineHeight: 1.6, marginBottom: 5 }}>{g.def}</p>
                    <p className="jost" style={{ fontSize: ".78rem", color: "rgba(212,168,83,.5)", fontStyle: "italic", marginBottom: 10 }}>Exemplo: {g.ex}</p>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <div>
                        <p className="jost" style={{ fontSize: ".7rem", color: "rgba(212,168,83,.6)", marginBottom: 3 }}>COAS MIÑAS PALABRAS</p>
                        <textarea rows={2} placeholder="Explícao sen mirar a definición..." value={(forms[tNome]||{}).def||""} onChange={e=>setForms(p=>({...p,[tNome]:{...(p[tNome]||{}),def:e.target.value}}))} style={{ fontSize: ".85rem" }} />
                      </div>
                      <div>
                        <p className="jost" style={{ fontSize: ".7rem", color: "rgba(212,168,83,.6)", marginBottom: 3 }}>EXEMPLO PROPIO COTIÁ</p>
                        <textarea rows={2} placeholder="Escribe un exemplo do día a día..." value={(forms[tNome]||{}).ex||""} onChange={e=>setForms(p=>({...p,[tNome]:{...(p[tNome]||{}),ex:e.target.value}}))} style={{ fontSize: ".85rem" }} />
                      </div>
                    </div>
                  </div>
                );
              })}
              <div style={{ padding: "10px 14px", background: `${bloque.cor}11`, border: `1px solid ${bloque.cor}33`, borderRadius: 8, marginTop: 4 }}>
                <p className="jost" style={{ fontSize: ".72rem", color: bloque.cor, marginBottom: 6 }}>ACTIVIDADE DO BLOQUE</p>
                <p style={{ fontSize: ".88rem", lineHeight: 1.6, marginBottom: 8 }}>{bloque.actividade}</p>
                <textarea rows={3} placeholder="Resposta do grupo..." value={(forms[`bloque_${bi}`])||""} onChange={e=>setForms(p=>({...p,[`bloque_${bi}`]:e.target.value}))} style={{ fontSize: ".88rem" }} />
              </div>
            </div>
          )}
        </div>
      ))}

      {!done && (
        <button className="btn btn-gold" onClick={() => { setDone(true); onComplete(0); }}>
          Completar Zona Cero → Comezar Nivel 1
        </button>
      )}
      {done && <Done />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CHALLENGE COMPONENTS
// ═══════════════════════════════════════════════════════════════════

// RETO 1 — Tres pasos
function ChallengeTresPasos({ ch, onComplete }) {
  const [tab, setTab] = useState("clasifica");
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [paso, setPaso] = useState(1);
  const [forms, setForms] = useState({});
  const [done, setDone] = useState(false);

  const reveal = (id, val) => {
    if(revealed[id]) return;
    setAnswers(p=>({...p,[id]:val})); setRevealed(p=>({...p,[id]:true}));
  };
  const correct = ch.items.filter(i=>revealed[i.id]&&answers[i.id]===i.resp).length;

  return (
    <div>
      <div style={{display:"flex",gap:8,marginBottom:20}}>
        {["clasifica","tres_pasos"].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`btn btn-sm ${tab===t?"btn-gold":"btn-ghost"}`}>
            {t==="clasifica"?"FASE A: Clasifica":"FASE B: Os 3 Pasos"}
          </button>
        ))}
      </div>

      {tab==="clasifica" && <>
        <div className="card-flat" style={{padding:"12px 16px",marginBottom:16,borderLeft:"3px solid #22c55e"}}>
          <p style={{fontSize:".9rem",lineHeight:1.6}}>{ch.intro}</p>
        </div>
        {ch.items.map(item=>{
          const rev=revealed[item.id]; const ok=answers[item.id]===item.resp;
          return (
            <div key={item.id} className="card-flat" style={{padding:"16px 18px",marginBottom:10,borderColor:rev?(ok?"rgba(34,197,94,.5)":"rgba(239,68,68,.5)"):"rgba(212,168,83,.12)",background:rev?(ok?"rgba(34,197,94,.06)":"rgba(239,68,68,.06)"):"rgba(255,255,255,.02)"}}>
              <p style={{fontSize:"1rem",marginBottom:8,lineHeight:1.6,fontStyle:"italic"}}>«{item.txt}»</p>
              {!rev&&<div style={{display:"flex",gap:8}}>
                <button className="btn btn-green btn-sm" onClick={()=>reveal(item.id,"M")}>Metáfora</button>
                <button className="btn btn-blue btn-sm" onClick={()=>reveal(item.id,"L")}>Literal</button>
              </div>}
              {rev&&<div style={{padding:"10px 14px",borderRadius:8,background:"rgba(255,255,255,.04)",marginTop:8}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                  <span>{ok?"✅":"❌"}</span>
                  <span className="jost" style={{fontSize:".82rem",color:ok?"#86efac":"#fca5a5",fontWeight:600}}>{ok?"Correcto":"Incorrecto — é "+(item.resp==="M"?"METÁFORA":"LITERAL")}</span>
                </div>
                {item.negro&&<p className="cita" style={{marginBottom:6}}>Fonte: {item.negro.ref}</p>}
                <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:8}}>{item.exp}</p>
                {item.tenor&&<div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  <span className="tag" style={{background:"rgba(96,165,250,.15)",color:"#93c5fd",textTransform:"none"}}>Teor: {item.tenor}</span>
                  <span className="tag" style={{background:"rgba(250,204,21,.15)",color:"#fde047",textTransform:"none"}}>Vehículo: {item.vehiculo}</span>
                  <span className="tag" style={{background:"rgba(168,85,247,.15)",color:"#d8b4fe",textTransform:"none"}}>{item.esquema}</span>
                </div>}
              </div>}
            </div>
          );
        })}
        {Object.keys(revealed).length===ch.items.length&&(
          <div style={{padding:"16px 20px",background:"rgba(34,197,94,.07)",border:"1px solid rgba(34,197,94,.3)",borderRadius:10,marginTop:12,textAlign:"center"}}>
            <p className="serif" style={{color:"#86efac",fontSize:"1.1rem",marginBottom:6}}>{correct}/{ch.items.length} correctas</p>
            <button className="btn btn-ghost btn-sm" onClick={()=>setTab("tres_pasos")}>Continuar Fase B →</button>
          </div>
        )}
      </>}

      {tab==="tres_pasos" && <>
        <div style={{display:"flex",gap:8,marginBottom:16}}>
          {ch.tres_pasos.map(p=>(
            <button key={p.n} onClick={()=>setPaso(p.n)} className={`btn btn-sm ${paso===p.n?"btn-gold":"btn-ghost"}`}>
              {p.titulo}
            </button>
          ))}
        </div>
        {ch.tres_pasos.filter(p=>p.n===paso).map(ps=>(
          <div key={ps.n}>
            <div className="card-flat" style={{padding:"14px 18px",marginBottom:14,borderLeft:"3px solid #f59e0b"}}>
              <p className="jost" style={{fontSize:".75rem",color:"#fcd34d",marginBottom:4}}>{ps.instruccion}</p>
              <p style={{fontSize:".9rem",fontStyle:"italic",color:"rgba(232,213,163,.8)"}}>Exemplo: «{ps.ex}»</p>
            </div>
            {ps.frases.map((f,i)=>(
              <div key={i} style={{marginBottom:12}}>
                <p className="jost" style={{fontSize:".78rem",color:"rgba(245,158,11,.8)",marginBottom:4}}>{f}</p>
                <textarea rows={ps.n===3?4:2} placeholder="Escribe aquí..." value={(forms[`p${ps.n}_${i}`])||""} onChange={e=>setForms(p=>({...p,[`p${ps.n}_${i}`]:e.target.value}))} style={{fontSize:".9rem"}}/>
              </div>
            ))}
          </div>
        ))}
        {!done&&<button className="btn btn-gold" style={{marginTop:12}} onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 1 → +{ch.pts} pts</button>}
        {done&&<Done/>}
      </>}
    </div>
  );
}

// RETO 2 — Visual + Debuxar Versos
function ChallengeVisualDebuxo({ ch, onComplete }) {
  const [tab, setTab] = useState("madoz");
  const [forms, setForms] = useState({});
  const [revealedMadoz, setRevealedMadoz] = useState({});
  const [done, setDone] = useState(false);
  const upd = (k,v) => setForms(p=>({...p,[k]:v}));

  return (
    <div>
      <div style={{display:"flex",gap:8,marginBottom:20,flexWrap:"wrap"}}>
        {["madoz","debuxar","bechopoema"].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`btn btn-sm ${tab===t?"btn-gold":"btn-ghost"}`}>
            {t==="madoz"?"Chema Madoz":t==="debuxar"?"Debuxar Versos":"Bechopoemas"}
          </button>
        ))}
      </div>

      {tab==="madoz"&&<>
        <div className="card-flat" style={{padding:"14px 18px",marginBottom:16,borderLeft:"3px solid #fde047"}}>
          <p className="jost" style={{fontSize:".75rem",color:"#fde047",marginBottom:6}}>FOTOGRAFÍA METAFÓRICA — CHEMA MADOZ</p>
          <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:6}}>{ch.intro}</p>
          <p style={{fontSize:".85rem",color:"rgba(253,224,71,.7)",lineHeight:1.55}}>
            Para cada obra: <strong style={{color:"#fde047"}}>1)</strong> le a descrición, <strong style={{color:"#fde047"}}>2)</strong> fai un debuxo no papel e explica as túas decisións, <strong style={{color:"#fde047"}}>3)</strong> analiza a metáfora, <strong style={{color:"#fde047"}}>4)</strong> comproba na ligazón como é a imaxe real.
          </p>
          <Cita t={ch.madoz_nota}/>
        </div>

        {ch.madoz_exemplos.map((m,i)=>{
          const isRev = revealedMadoz[m.id];
          return (
            <div key={m.id} className="card-flat" style={{padding:"16px 18px",marginBottom:12}}>
              <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.7)",marginBottom:6}}>OBRA {i+1} — Descrición</p>
              <p style={{fontSize:".95rem",lineHeight:1.6,marginBottom:10,fontStyle:"italic"}}>{m.desc}</p>

              {/* PASO 1: Debuxo */}
              <div style={{padding:"10px 14px",background:"rgba(253,224,71,.05)",border:"1px solid rgba(253,224,71,.2)",borderRadius:8,marginBottom:10}}>
                <p className="jost" style={{fontSize:".7rem",color:"#fde047",letterSpacing:".06em",marginBottom:6}}>PASO 1 — ANTES DE VER A IMAXE</p>
                <p style={{fontSize:".85rem",color:"rgba(232,213,163,.7)",marginBottom:8}}>Fai un debuxo no papel baseándote só na descrición. Logo explica: que decisións tomaches? Por que?</p>
                <textarea rows={2} placeholder="Explica o teu debuxo e as túas decisións..." value={forms[`deb_${m.id}`]||""} onChange={e=>upd(`deb_${m.id}`,e.target.value)} style={{fontSize:".88rem"}}/>
              </div>

              {/* PASO 2: Análise da metáfora */}
              <p style={{fontSize:".88rem",color:"rgba(232,213,163,.7)",marginBottom:8}}>{m.pregunta}</p>
              <textarea rows={3} placeholder="Teor / Vehículo / Esquema conceptual..." value={forms[m.id]||""} onChange={e=>upd(m.id,e.target.value)} style={{fontSize:".88rem",marginBottom:10}}/>

              {/* PASO 3: Ver imaxe real */}
              {!isRev&&(
                <button className="btn btn-ghost btn-sm" onClick={()=>setRevealedMadoz(p=>({...p,[m.id]:true}))}>
                  Ver esquema conceptual
                </button>
              )}
              {isRev&&(
                <div style={{marginTop:6,display:"flex",flexWrap:"wrap",alignItems:"center",gap:10}}>
                  <span className="tag" style={{background:"rgba(250,204,21,.1)",color:"#fde047",textTransform:"none"}}>{m.esquema}</span>
                </div>
              )}
            </div>
          );
        })}

        <div style={{display:"flex",gap:12,marginTop:12,flexWrap:"wrap",alignItems:"center"}}>
          <a href={ch.madoz_link} target="_blank" rel="noopener" className="btn btn-gold btn-sm" style={{textDecoration:"none"}}>🔗 Ver imaxes de Chema Madoz →</a>
          <button className="btn btn-ghost btn-sm" onClick={()=>setTab("debuxar")}>Continuar →</button>
        </div>
      </>}

      {tab==="debuxar"&&<>
        <div className="card-flat" style={{padding:"14px 18px",marginBottom:16,borderLeft:"3px solid #c4b5fd"}}>
          <p className="jost" style={{fontSize:".75rem",color:"#c4b5fd",marginBottom:6}}>DEBUXAR VERSOS — BLOCH / BAL</p>
          <p style={{fontSize:".9rem",lineHeight:1.6}}>{ch.debuxar_versos.intro}</p>
          <Cita t={`${ch.debuxar_versos.ref_bloch} ${ch.debuxar_versos.ref_bal}`}/>
          {ch.debuxar_versos.link&&(
            <a href={ch.debuxar_versos.link} target="_blank" rel="noopener" className="btn btn-purple btn-sm" style={{textDecoration:"none",display:"inline-flex",marginTop:10}}>
              🔗 Ver ilustracións de Bloch e Bal →
            </a>
          )}
        </div>
        {ch.debuxar_versos.frases_negro.map((f,i)=>(
          <div key={i} className="card-flat" style={{padding:"16px 18px",marginBottom:12}}>
            <div className="blockquote" style={{marginBottom:10}}>«{f.verso}»</div>
            <Cita t={`Carlos Negro, ${f.poema}, Aplicación instantánea, Xerais 2018.`}/>
            <p style={{fontSize:".88rem",color:"rgba(232,213,163,.7)",margin:"10px 0 8px"}}>{f.instruccion}</p>
            <textarea rows={3} placeholder="Describe o teu debuxo ou a túa interpretación visual..." value={forms[`deb_${i}`]||""} onChange={e=>upd(`deb_${i}`,e.target.value)} style={{fontSize:".88rem"}}/>
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" style={{marginTop:8}} onClick={()=>setTab("bechopoema")}>Continuar →</button>
      </>}

      {tab==="bechopoema"&&<>
        <div className="card-flat" style={{padding:"18px 20px",marginBottom:16}}>
          <h3 className="serif" style={{fontSize:"1rem",color:"#e8d5a3",marginBottom:12}}>«{ch.bechopoema.titulo}»</h3>
          <div className="blockquote">{ch.bechopoema.fragmento}</div>
          <Cita t={ch.bechopoema.cita}/>

          {/* ACTIVIDADE 1 — Debuxo */}
          <div style={{padding:"12px 14px",background:"rgba(253,224,71,.05)",border:"1px solid rgba(253,224,71,.2)",borderRadius:8,margin:"14px 0 10px"}}>
            <p className="jost" style={{fontSize:".7rem",color:"#fde047",letterSpacing:".06em",marginBottom:6}}>ACTIVIDADE 1 — DEBUXO</p>
            <p style={{fontSize:".88rem",color:"rgba(232,213,163,.8)",lineHeight:1.6,marginBottom:8}}>Le o poema. Antes de analizalo, debuxa no papel un retrato da cara que describe Leire Bilbao: ollos, cellas, orellas e boca tal e como as descrebe o poema, con animais no lugar de cada parte. Logo explica brevemente as túas decisións.</p>
            <textarea rows={2} placeholder="Explica o teu debuxo: que decisións tomaches e por que..." value={forms.becho_deb||""} onChange={e=>upd("becho_deb",e.target.value)} style={{fontSize:".88rem"}}/>
          </div>

          {/* ACTIVIDADE 2 — Análise */}
          <div style={{padding:"12px 14px",background:"rgba(196,181,253,.05)",border:"1px solid rgba(196,181,253,.2)",borderRadius:8,marginBottom:10}}>
            <p className="jost" style={{fontSize:".7rem",color:"#c4b5fd",letterSpacing:".06em",marginBottom:6}}>ACTIVIDADE 2 — ANÁLISE</p>
            <p style={{fontSize:".88rem",color:"rgba(232,213,163,.8)",lineHeight:1.6,marginBottom:8}}>{ch.bechopoema.pregunta}</p>
            <textarea rows={5} placeholder={"TEOR (A): [parte da cara] → VEHÍCULO (B): [animal]\nTRAZOS que se transfiren: [característica compartida]\nEfecto poético: [que di sobre a cara/a persoa]\n---\nRepite para cada par do poema."} value={forms.becho||""} onChange={e=>upd("becho",e.target.value)} style={{fontSize:".88rem"}}/>
          </div>
        </div>
        {!done&&<button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 2 → +{ch.pts} pts</button>}
        {done&&<Done/>}
      </>}
    </div>
  );
}

// RETO 3 — 9Louro
function Challenge9Louro({ ch, onComplete, curso="34" }) {
  const [active, setActive] = useState(null);
  const [forms, setForms] = useState({});
  const [showT, setShowT] = useState(false);
  const [done, setDone] = useState(false);
  const [tooltip, setTooltip] = useState(null); // {word, def, x, y}
  const is1eso = curso === "12";

  // Renderiza o fragmento marcando metáforas e vocab con spans clicables
  const renderFragmento = (c) => {
    const linhas = c.fragmento.split("\n");
    return linhas.map((linha, li) => {
      if(!linha.trim()) return <br key={li}/>;

      // Divide a liña en tokens para marcar metáforas e vocab
      let parts = [{ text: linha, type: "plain" }];

      // Marca metáforas primeiro
      if(c.metaforas_marcadas) {
        c.metaforas_marcadas.forEach(m => {
          parts = parts.flatMap(p => {
            if(p.type !== "plain") return [p];
            const idx = p.text.indexOf(m);
            if(idx === -1) return [p];
            const res = [];
            if(idx > 0) res.push({ text: p.text.slice(0, idx), type:"plain" });
            res.push({ text: m, type:"metafora" });
            if(idx + m.length < p.text.length) res.push({ text: p.text.slice(idx + m.length), type:"plain" });
            return res;
          });
        });
      }

      // Marca vocab nas partes aínda "plain"
      if(c.vocab) {
        Object.keys(c.vocab).forEach(w => {
          parts = parts.flatMap(p => {
            if(p.type !== "plain") return [p];
            const idx = p.text.indexOf(w);
            if(idx === -1) return [p];
            const res = [];
            if(idx > 0) res.push({ text: p.text.slice(0, idx), type:"plain" });
            res.push({ text: w, type:"vocab", def: c.vocab[w] });
            if(idx + w.length < p.text.length) res.push({ text: p.text.slice(idx + w.length), type:"plain" });
            return res;
          });
        });
      }

      return (
        <span key={li} style={{display:"block",marginBottom:2}}>
          {parts.map((p, pi) => {
            if(p.type === "metafora") {
              const def = c.vocab?.[p.text];
              return (
                <span key={pi}
                  onClick={def ? e=>{e.stopPropagation(); setTooltip(prev=>prev?.word===p.text?null:{word:p.text,def}); } : undefined}
                  style={{
                    background:"rgba(34,197,94,.2)",
                    borderBottom: def ? "2px dashed #fbbf24" : "2px solid #22c55e",
                    borderRadius:3, padding:"0 2px", color:"#86efac", fontWeight:600,
                    cursor: def ? "pointer" : "default"
                  }}
                  title={def ? "🌿 Metáfora · toca para ver significado" : "🌿 Metáfora"}>
                  {p.text}
                </span>
              );
            }
            if(p.type === "vocab") return (
              <span key={pi}
                onClick={e=>{
                  e.stopPropagation();
                  setTooltip(prev => prev?.word===p.text ? null : { word:p.text, def:p.def });
                }}
                style={{
                  background:"rgba(251,191,36,.15)", borderBottom:"1px dashed #fbbf24",
                  borderRadius:3, padding:"0 2px", color:"#fde68a",
                  cursor:"pointer", userSelect:"none"
                }}>
                {p.text}
              </span>
            );
            return <span key={pi}>{p.text}</span>;
          })}
        </span>
      );
    });
  };

  return (
    <div onClick={()=>setTooltip(null)}>
      {/* Lenda */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:16,padding:"10px 14px",background:"rgba(255,255,255,.03)",borderRadius:8,border:"1px solid rgba(255,255,255,.08)"}}>
        <span style={{fontSize:".8rem",color:"rgba(232,213,163,.7)"}}>Lenda:</span>
        <span style={{fontSize:".8rem"}}><span style={{background:"rgba(34,197,94,.2)",borderBottom:"2px solid #22c55e",borderRadius:3,padding:"0 4px",color:"#86efac"}}>texto</span> = metáfora</span>
        <span style={{fontSize:".8rem"}}><span style={{background:"rgba(251,191,36,.15)",borderBottom:"1px dashed #fbbf24",borderRadius:3,padding:"0 4px",color:"#fde68a"}}>texto</span> = toca para ver significado</span>
        <span style={{fontSize:".8rem"}}><span style={{background:"rgba(34,197,94,.2)",borderBottom:"2px dashed #fbbf24",borderRadius:3,padding:"0 4px",color:"#86efac"}}>texto</span> = metáfora + toca para ver significado</span>
      </div>

      <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:"3px solid #22c55e"}}>
        <p style={{fontSize:".9rem",lineHeight:1.6}}>{ch.instruccion}</p>
      </div>

      {ch.cancions.map(c=>(
        <div key={c.id} className="card-flat" style={{padding:"18px 20px",marginBottom:14,position:"relative"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,flexWrap:"wrap",gap:8}}>
            <div>
              <h3 className="serif" style={{fontSize:"1rem",color:"#86efac"}}>«{c.titulo}»</h3>
              <p className="jost" style={{fontSize:".78rem",color:"rgba(134,239,172,.6)"}}>{c.artista} · {c.ano}</p>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-green btn-sm" onClick={()=>window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(c.yt_q)}`, "_blank","noopener")}>▶ YouTube</button>
              <button className="btn btn-purple btn-sm" onClick={()=>window.open(c.spotify,"_blank","noopener")}>♪ Spotify</button>
            </div>
          </div>

          {/* Fragmento con marcas */}
          <div className="blockquote" style={{fontFamily:"'Crimson Text',serif",lineHeight:1.9}}>
            {renderFragmento(c)}
          </div>

          {/* Tooltip vocab flotante */}
          {tooltip&&(
            <div onClick={e=>e.stopPropagation()} style={{
              position:"absolute", zIndex:50,
              background:"#1e293b", border:"1px solid #fbbf24",
              borderRadius:10, padding:"10px 14px",
              maxWidth:260, boxShadow:"0 8px 24px rgba(0,0,0,.5)",
              bottom:"100%", left:20, marginBottom:8
            }}>
              <p className="jost" style={{fontSize:".72rem",color:"#fbbf24",marginBottom:4,letterSpacing:".04em"}}>{tooltip.word}</p>
              <p style={{fontSize:".88rem",color:"#e2e8f0",lineHeight:1.55}}>{tooltip.def}</p>
              <button onClick={()=>setTooltip(null)} style={{position:"absolute",top:6,right:8,background:"none",border:"none",color:"rgba(255,255,255,.4)",cursor:"pointer",fontSize:".85rem"}}>✕</button>
            </div>
          )}

          <button className="btn btn-ghost btn-sm" style={{margin:"10px 0"}} onClick={()=>setActive(a=>a===c.id?null:c.id)}>
            {active===c.id?"Ocultar análise de referencia":"Ver análise de referencia"}
          </button>
          {active===c.id&&(
            <div style={{padding:"12px 14px",borderRadius:8,background:"rgba(212,168,83,.07)",border:"1px solid rgba(212,168,83,.2)",marginBottom:12}}>
              <p className="jost" style={{fontSize:".7rem",color:"rgba(212,168,83,.8)",marginBottom:8}}>ANÁLISE DE REFERENCIA</p>
              {[["Metáforas",c.metaforas?.join(" / ")],["Esquema",c.esquema]].map(([k,v])=>(
                <p key={k} style={{fontSize:".85rem",lineHeight:1.6}}><span style={{color:"rgba(212,168,83,.7)"}}>▸ {k}:</span> {v}</p>
              ))}
            </div>
          )}

          {/* Campos de análise: simplificados para 1ºESO, completos para 3º-4º */}
          {is1eso ? (
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {c.scaffolding_1eso.map(f=>(
                <div key={f.k}>
                  <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.7)",marginBottom:4}}>{f.lbl.toUpperCase()}</p>
                  <textarea rows={2} value={(forms[c.id]||{})[f.k]||""} onChange={e=>setForms(p=>({...p,[c.id]:{...(p[c.id]||{}),[f.k]:e.target.value}}))} placeholder="..." style={{fontSize:".88rem"}}/>
                </div>
              ))}
            </div>
          ) : (
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[["tenor","Teor (A) — que se describe"],["vehiculo","Vehículo (B) — a imaxe usada"],["emocion","Emoción ou idea que reforza"],["esquema","Esquema conceptual (X É Y)"]].map(([k,lbl])=>(
                <div key={k}>
                  <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.7)",marginBottom:4}}>{lbl.toUpperCase()}</p>
                  <textarea rows={2} value={(forms[c.id]||{})[k]||""} onChange={e=>setForms(p=>({...p,[c.id]:{...(p[c.id]||{}),[k]:e.target.value}}))} placeholder="..." style={{fontSize:".88rem"}}/>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {!done&&<button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 3 → +{ch.pts} pts</button>}
      {done&&<Done/>}
    </div>
  );
}

// RETO 4 — Museo con scaffolding
function ChallengeMuseo({ ch, onComplete, niv }) {
  const [activeObra, setActiveObra] = useState(null);
  const [paso, setPaso] = useState({});
  const [forms, setForms] = useState({});
  const [showCtx, setShowCtx] = useState({});
  const [showMito, setShowMito] = useState({});
  const [done, setDone] = useState(false);

  const setPasoObra = (oid, p) => setPaso(prev=>({...prev,[oid]:p}));
  const upd = (oid,k,v) => setForms(p=>({...p,[oid]:{...(p[oid]||{}),[k]:v}}));

  return (
    <div>
      <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:`3px solid ${niv.cor}`}}>
        <p className="jost" style={{fontSize:".75rem",color:niv.cor,marginBottom:8}}>GUÍA DE LECTURA — 3 PASOS OBRIGATORIOS</p>
        {ch.scaffolding.map(s=>(
          <div key={s.paso} style={{display:"flex",gap:10,marginBottom:8}}>
            <div style={{width:22,height:22,borderRadius:"50%",background:niv.bg,border:`1px solid ${niv.cor}55`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <span className="serif" style={{fontSize:".75rem",color:niv.cor}}>{s.paso}</span>
            </div>
            <div>
              <span className="jost" style={{fontSize:".78rem",color:niv.cor,fontWeight:600}}>{s.titulo}: </span>
              <span style={{fontSize:".85rem",color:"rgba(232,213,163,.75)"}}>{s.pregunta}</span>
            </div>
          </div>
        ))}
        <p className="jost" style={{fontSize:".75rem",color:"rgba(59,130,246,.7)",marginTop:8}}>⚠️ Obras antigas: necesitan contextualización histórica/mitolóxica ANTES de analizar metáforas. Le sempre o contexto primeiro.</p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:14,marginBottom:20}}>
        {ch.obras.map(ob=>(
          <div key={ob.id} className="card" style={{padding:"16px 18px",borderColor:activeObra===ob.id?`${niv.cor}55`:"rgba(212,168,83,.15)"}}>
            <div style={{marginBottom:10}}>
              <h3 className="serif" style={{fontSize:".9rem",color:niv.cor,marginBottom:2}}>{ob.titulo}</h3>
              <p className="jost" style={{fontSize:".75rem",color:"rgba(232,213,163,.5)"}}>{ob.autor} · {ob.ano}</p>
              <p className="jost" style={{fontSize:".72rem",color:"rgba(232,213,163,.4)"}}>{ob.museo}</p>
            </div>
            {ob.img&&(
              <div style={{marginBottom:10}}>
                <div style={{borderRadius:8,overflow:"hidden",border:"1px solid rgba(212,168,83,.2)",background:"rgba(0,0,0,.3)",height:160,display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}} id={`img-wrap-${ob.id}`}>
                  <img src={ob.img} alt={ob.titulo} style={{maxWidth:"100%",maxHeight:160,objectFit:"contain"}}
                    onError={e=>{
                      const wrap = document.getElementById(`img-wrap-${ob.id}`);
                      if(wrap){ wrap.style.display="none"; }
                      const fb = document.getElementById(`img-fb-${ob.id}`);
                      if(fb){ fb.style.display="block"; }
                    }}/>
                </div>
                {ob.img_link&&(
                  <div style={{marginTop:6,display:"flex",gap:6}}>
                    <a href={ob.img_link} target="_blank" rel="noopener" className="btn btn-blue btn-sm" style={{display:"inline-block",textDecoration:"none"}}>🔗 Ver cadro en alta resolución →</a>
                  </div>
                )}
                <div id={`img-fb-${ob.id}`} style={{display:"none",padding:"10px 12px",background:"rgba(59,130,246,.06)",border:"1px solid rgba(59,130,246,.2)",borderRadius:8,marginTop:6}}>
                  <p className="jost" style={{fontSize:".72rem",color:"#93c5fd",marginBottom:6}}>📽 PROXECTAR NO ENCERADO</p>
                  {ob.desc_visual&&<p style={{fontSize:".82rem",lineHeight:1.55,color:"rgba(147,197,253,.8)",marginBottom:8,fontStyle:"italic"}}>{ob.desc_visual}</p>}
                  <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                    {ob.img_link&&<a href={ob.img_link} target="_blank" rel="noopener" className="btn btn-blue btn-sm" style={{display:"inline-block",textDecoration:"none"}}>🔗 Ver cadro →</a>}
                    {ob.pdf_link&&<a href={ob.pdf_link} target="_blank" rel="noopener" className="btn btn-ghost btn-sm" style={{display:"inline-block",textDecoration:"none"}}>📄 175 debuxos PDF →</a>}
                  </div>
                </div>
              </div>
            )}
            {!ob.img&&(
              <div style={{padding:"12px 14px",background:"rgba(59,130,246,.06)",border:"1px solid rgba(59,130,246,.2)",borderRadius:8,marginBottom:10}}>
                <p className="jost" style={{fontSize:".72rem",color:"#93c5fd",marginBottom:6}}>📽 PROXECTAR NO ENCERADO</p>
                {ob.desc_visual&&<p style={{fontSize:".82rem",lineHeight:1.55,color:"rgba(147,197,253,.8)",marginBottom:8,fontStyle:"italic"}}>{ob.desc_visual}</p>}
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {ob.img_link&&<a href={ob.img_link} target="_blank" rel="noopener" className="btn btn-blue btn-sm" style={{display:"inline-block",textDecoration:"none"}}>🔗 Ver cadro →</a>}
                  {ob.pdf_link&&<a href={ob.pdf_link} target="_blank" rel="noopener" className="btn btn-ghost btn-sm" style={{display:"inline-block",textDecoration:"none"}}>📄 175 debuxos PDF →</a>}
                  {ob.buscar_q&&<button className="btn btn-ghost btn-sm" onClick={()=>window.open(`https://www.google.com/search?q=${encodeURIComponent(ob.buscar_q)}&tbm=isch`,"_blank","noopener")}>🔍 Buscar imaxes →</button>}
                </div>
              </div>
            )}
            <Cita t={ob.cita}/>
            <div style={{marginTop:10,display:"flex",gap:8,flexWrap:"wrap"}}>
              {ob.mito&&<button className="btn btn-ghost btn-sm" onClick={()=>setShowMito(p=>({...p,[ob.id]:!p[ob.id]}))}>
                📚 {showMito[ob.id]?"Ocultar mito":"Ver mito"}
              </button>}
              <button className="btn btn-ghost btn-sm" onClick={()=>setShowCtx(p=>({...p,[ob.id]:!p[ob.id]}))}>
                🏛️ {showCtx[ob.id]?"Ocultar contexto":"Ver contexto histórico"}
              </button>
              <button className={`btn btn-sm ${activeObra===ob.id?"btn-gold":"btn-amber"}`} onClick={()=>setActiveObra(a=>a===ob.id?null:ob.id)}>
                {activeObra===ob.id?"Pechar análise":"Analizar →"}
              </button>
            </div>
            {showMito[ob.id]&&<div style={{padding:"10px 12px",background:"rgba(168,85,247,.06)",border:"1px solid rgba(168,85,247,.2)",borderRadius:8,marginTop:8}}>
              <p className="jost" style={{fontSize:".7rem",color:"#d8b4fe",marginBottom:4}}>CONTEXTO MITOLÓXICO</p>
              <p style={{fontSize:".85rem",lineHeight:1.6}}>{ob.mito}</p>
            </div>}
            {showCtx[ob.id]&&<div style={{padding:"10px 12px",background:"rgba(59,130,246,.06)",border:"1px solid rgba(59,130,246,.2)",borderRadius:8,marginTop:8}}>
              <p className="jost" style={{fontSize:".7rem",color:"#93c5fd",marginBottom:4}}>CONTEXTO HISTÓRICO</p>
              <p style={{fontSize:".85rem",lineHeight:1.6}}>{ob.contexto}</p>
            </div>}
          </div>
        ))}
      </div>

      {activeObra&&(()=>{
        const ob = ch.obras.find(o=>o.id===activeObra);
        const pAct = paso[ob.id]||1;
        return (
          <div className="card-flat" style={{padding:"20px 22px",marginBottom:20,borderColor:`${niv.cor}33`}}>
            <h3 className="serif" style={{fontSize:"1rem",color:niv.cor,marginBottom:4}}>{ob.titulo} — Análise</h3>
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              {ch.scaffolding.map(s=>(
                <button key={s.paso} onClick={()=>setPasoObra(ob.id,s.paso)} className={`btn btn-sm ${pAct===s.paso?"btn-gold":"btn-ghost"}`}>
                  {s.paso}: {s.titulo}
                </button>
              ))}
            </div>
            {ch.scaffolding.filter(s=>s.paso===pAct).map(s=>(
              <div key={s.paso} style={{marginBottom:14}}>
                <p style={{fontSize:".9rem",lineHeight:1.6,color:"rgba(232,213,163,.75)",marginBottom:10}}>{s.pregunta}</p>
                <textarea rows={3} placeholder={`Paso ${s.paso}: ${s.titulo}...`} value={(forms[ob.id]||{})[`paso_${s.paso}`]||""} onChange={e=>upd(ob.id,`paso_${s.paso}`,e.target.value)} style={{fontSize:".88rem"}}/>
              </div>
            ))}
            <div style={{marginBottom:12}}>
              <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.7)",marginBottom:6}}>METÁFORAS VISUAIS (para guiar a análise)</p>
              {ob.metaforas.map((m,i)=>(
                <div key={i} style={{display:"flex",gap:8,padding:"4px 0"}}>
                  <span style={{color:`${niv.cor}cc`,fontSize:".8rem",flexShrink:0}}>▸</span>
                  <p style={{fontSize:".85rem",lineHeight:1.5}}>{m}</p>
                </div>
              ))}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {ob.preguntas.map((q,qi)=>(
                <div key={qi}>
                  <p className="jost" style={{fontSize:".72rem",color:`${niv.cor}cc`,marginBottom:4}}>P{qi+1}: {q}</p>
                  <textarea rows={2} value={(forms[ob.id]||{})[`q_${qi}`]||""} onChange={e=>upd(ob.id,`q_${qi}`,e.target.value)} placeholder="Resposta..." style={{fontSize:".88rem"}}/>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
      {!done&&<button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 4 → +{ch.pts} pts</button>}
      {done&&<Done/>}
    </div>
  );
}

// RETO 4b — Publicidade
function ChallengePublicidade({ ch, onComplete, niv }) {
  const [active, setActive] = useState(null);
  const [forms, setForms] = useState({});
  const [done, setDone] = useState(false);

  return (
    <div>
      <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:`3px solid ${niv.cor}`}}>
        <p className="jost" style={{fontSize:".75rem",color:niv.cor,marginBottom:6}}>PUNTO DE PARTIDA</p>
        <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:8}}>{ch.marco}</p>
        <Cita t={ch.marco_cita}/>
      </div>
      <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:"3px solid #fde047"}}>
        <p style={{fontSize:".9rem",lineHeight:1.6}}>{ch.instruccion}</p>
      </div>

      {ch.campanas.map(c=>(
        <div key={c.id} className="card-flat" style={{padding:"16px 18px",marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10,flexWrap:"wrap",gap:8}}>
            <div>
              <h3 className="serif" style={{fontSize:".95rem",color:"#f9a8d4"}}>{c.marca}</h3>
              <p style={{fontSize:"1.05rem",fontStyle:"italic",color:"rgba(232,213,163,.8)"}}>{c.slogan}</p>
            </div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {c.yt_q&&<button className="btn btn-red btn-sm" onClick={()=>window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(c.yt_q)}`,"_blank","noopener")}>▶ Ver anuncio</button>}
              <button className={`btn btn-sm ${active===c.id?"btn-gold":"btn-ghost"}`} onClick={()=>setActive(a=>a===c.id?null:c.id)}>
                {active===c.id?"Ocultar":"Analizar"}
              </button>
            </div>
          </div>
          {active===c.id&&(
            <div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
                {[["tenor","Teor (que se quer comunicar)"],["vehiculo","Vehículo (imaxe usada)"],["dominio","Dominio fonte → meta"],["esquema","Esquema conceptual X É Y"]].map(([k,lbl])=>(
                  <div key={k}>
                    <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.7)",marginBottom:4}}>{lbl.toUpperCase()}</p>
                    <p style={{fontSize:".8rem",color:"rgba(212,168,83,.5)",marginBottom:4,fontStyle:"italic"}}>{c[k]||c.dominio_fonte||c.esquema||""}</p>
                    <textarea rows={2} placeholder={`Resposta...`} value={(forms[c.id]||{})[k]||""} onChange={e=>setForms(p=>({...p,[c.id]:{...(p[c.id]||{}),[k]:e.target.value}}))} style={{fontSize:".88rem"}}/>
                  </div>
                ))}
              </div>
              <div style={{padding:"10px 14px",background:"rgba(239,68,68,.06)",border:"1px solid rgba(239,68,68,.2)",borderRadius:8,marginBottom:10}}>
                <p className="jost" style={{fontSize:".72rem",color:"#fca5a5",marginBottom:4}}>PARADOXO / QUEN SE BENEFICIA</p>
                <p style={{fontSize:".85rem",lineHeight:1.6,marginBottom:8}}>{c.paradoxo}</p>
                <p style={{fontSize:".85rem",lineHeight:1.6}}>{c.quien_beneficia}</p>
              </div>
              <div style={{padding:"10px 14px",background:"rgba(34,197,94,.06)",border:"1px solid rgba(34,197,94,.2)",borderRadius:8,marginBottom:10}}>
                <p className="jost" style={{fontSize:".72rem",color:"#86efac",marginBottom:4}}>CONTRAMENSAXE PROPOSTA</p>
                <p style={{fontSize:".88rem",fontStyle:"italic"}}>{c.contramensaxe}</p>
              </div>
              <div>
                <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.7)",marginBottom:4}}>CREA O TEU PROPIO CONTRAMENSAXE</p>
                <textarea rows={2} placeholder="Slogan alternativo coa metáfora oposta..." value={(forms[c.id]||{}).contra||""} onChange={e=>setForms(p=>({...p,[c.id]:{...(p[c.id]||{}),contra:e.target.value}}))} style={{fontSize:".88rem"}}/>
              </div>
              {c.cajigal_conexion&&<p className="cita" style={{marginTop:8}}>{c.cajigal_conexion} [{ch.marco_cita}]</p>}
            </div>
          )}
        </div>
      ))}

      <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:"3px solid #a855f7"}}>
        <p className="jost" style={{fontSize:".75rem",color:"#d8b4fe",marginBottom:6}}>★ CONEXIÓN ARQUITECTURA</p>
        <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:6}}>{ch.arquitecura_conexion}</p>
        <Cita t={ch.arq_cita}/>
        <textarea rows={3} placeholder="Que edificio galego funciona como slogan? Que metáfora do poder representa?" value={forms.arq||""} onChange={e=>setForms(p=>({...p,arq:e.target.value}))} style={{fontSize:".88rem",marginTop:10}}/>
      </div>

      {!done&&<button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 4b → +{ch.pts} pts</button>}
      {done&&<Done/>}
    </div>
  );
}

// RETO 5 — Creación + Videoxogos
function ChallengeCreacionXogo({ ch, onComplete }) {
  const [tab, setTab] = useState("frases");
  const [forms, setForms] = useState({});
  const [done, setDone] = useState(false);

  return (
    <div>
      <div style={{display:"flex",gap:8,marginBottom:20}}>
        {["frases","negro"].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`btn btn-sm ${tab===t?"btn-gold":"btn-ghost"}`}>
            {t==="frases"?"Fase A: 3 Pasos":"Fase B: Carlos Negro"}
          </button>
        ))}
      </div>

      {tab==="frases"&&<>
        {ch.frases.map(fr=>(
          <div key={fr.id} className="card-flat" style={{padding:"16px 18px",marginBottom:12}}>
            <div style={{padding:"10px 14px",background:"rgba(245,158,11,.08)",border:"1px solid rgba(245,158,11,.2)",borderRadius:8,marginBottom:10}}>
              <p className="jost" style={{fontSize:".72rem",color:"#fcd34d",marginBottom:2}}>ORACIÓN</p>
              <p style={{fontSize:"1rem",lineHeight:1.6}}>{fr.literal}</p>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              {[
                ["a","(Paso 2) Metáfora cotiá","Ex.: «Son un volcán prestes a explotar»\nUsa «é», «son», sen comparar: di directamente que É a frase literal."],
                ["b","(Paso 3) Versión poética","Ex.: «Son un cable pelado antes de que chegue a corrente»\nAmplía a metáfora: engade detalles, sensacións ou imaxes que a fagan máis expresiva."],
                ["c","Dominios + efecto","Dominio fonte (B): de onde vén a imaxe (volcáns, electricidade...)\nDominio meta (A): que describe realmente (o nerviosismo, o medo...)\nEfecto: que consegue a metáfora que non consegue a frase literal?"]
              ].map(([k,lbl,ph])=>(
                <div key={k}>
                  <p className="jost" style={{fontSize:".72rem",color:"rgba(245,158,11,.7)",marginBottom:4}}>{lbl}</p>
                  <textarea rows={4} value={(forms[`${fr.id}_${k}`])||""} onChange={e=>setForms(p=>({...p,[`${fr.id}_${k}`]:e.target.value}))} placeholder={ph} style={{fontSize:".85rem"}}/>
                </div>
              ))}
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:8}}>
              <span className="tag" style={{background:"rgba(245,158,11,.1)",color:"#fcd34d",textTransform:"none"}}>Cotiá: {fr.ex_a}</span>
              <span className="tag" style={{background:"rgba(168,85,247,.1)",color:"#d8b4fe",textTransform:"none"}}>Orixinal: {fr.ex_b}</span>
            </div>
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={()=>setTab("negro")}>Continuar →</button>
      </>}

      {tab==="negro"&&<>
        <div className="card-flat" style={{padding:"16px 18px",marginBottom:16}}>
          <p className="jost" style={{fontSize:".75rem",color:"rgba(212,168,83,.7)",marginBottom:8}}>CARLOS NEGRO: OS 3 PASOS DESDE DENTRO</p>
          <p style={{fontSize:".92rem",lineHeight:1.7,marginBottom:8}}>{ch.conexion_negro.texto}</p>
          <Cita t={ch.conexion_negro.ref}/>
        </div>
        <div className="card-flat" style={{padding:"14px 16px",marginBottom:20}}>
          <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:8}}>{ch.conexion_negro.reto}</p>
          <textarea rows={8} placeholder={"METÁFORA 1\nOrixinal (Carlos Negro): «Medrar foi meter os dedos nos enchufes prohibidos»\nSen imaxe: Medrar foi facer cousas perigosas e arriscadas\nQue se perde: pérdese a sensación física do risco, a curiosidade prohibida, o formigueiro\n\nMETÁFORA 2\nOrixinal: ...\nSen imaxe: ...\nQue se perde: ...\n\nMETÁFORA 3\n..."} style={{fontSize:".85rem"}}/>
        </div>
        {!done&&<button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 5 → +{ch.pts} pts</button>}
        {done&&<Done/>}
      </>}
    </div>
  );
}

// RETO 6 — 5 mecánicas manipulativas
function ChallengeMultimodal({ ch, onComplete, curso="34" }) {
  const [tab, setTab] = useState("m1");
  const [forms, setForms] = useState({});
  const [done, setDone] = useState(false);
  const upd = (k,v) => setForms(p=>({...p,[k]:v}));

  return (
    <div>
      <div style={{display:"flex",gap:6,marginBottom:20,flexWrap:"wrap"}}>
        {ch.mecanicas.map(m=>(
          <button key={m.id} onClick={()=>setTab(m.id)} className={`btn btn-sm ${tab===m.id?"btn-gold":"btn-ghost"}`} style={{fontSize:".78rem"}}>
            {m.icon} {m.titulo.split(" ").slice(0,2).join(" ")}
          </button>
        ))}
      </div>
      {ch.mecanicas.filter(m=>m.id===tab).map(mec=>(
        <div key={mec.id}>
          <div className="card-flat" style={{padding:"14px 18px",marginBottom:16,borderLeft:"3px solid #c4b5fd"}}>
            <p className="serif" style={{fontSize:".95rem",color:"#e8d5a3",marginBottom:8}}>{mec.icon} {mec.titulo}</p>
            <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:mec.ref?8:0}}>{mec.instruccion}</p>
            {mec.ref&&<Cita t={mec.ref}/>}
          </div>
          <div style={{padding:"10px 14px",background:"rgba(245,158,11,.06)",border:"1px solid rgba(245,158,11,.15)",borderRadius:8,marginBottom:12}}>
            <p className="jost" style={{fontSize:".72rem",color:"#fcd34d",marginBottom:4}}>EXEMPLO</p>
            <p style={{fontSize:".88rem",fontStyle:"italic",lineHeight:1.6}}>{mec.ex}</p>
          </div>
          <textarea rows={5} value={forms[mec.id]||""} onChange={e=>upd(mec.id,e.target.value)} placeholder={`Resposta para «${mec.titulo}»...`} style={{fontSize:".9rem",marginBottom:10}}/>
        </div>
      ))}
      {!done&&<button className="btn btn-gold" style={{marginTop:20}} onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 6 → +{ch.pts} pts</button>}
      {done&&<Done/>}
    </div>
  );
}

// RETO 7 — Crítica feminista
function ChallengeCritica({ ch, onComplete, niv }) {
  const [tab, setTab] = useState(ch.temas[0].id);
  const [done, setDone] = useState(false);
  const tema = ch.temas.find(t=>t.id===tab);
  return (
    <div>
      <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:`3px solid ${niv.cor}`}}>
        <p style={{fontSize:".9rem",lineHeight:1.6}}>{ch.instruccion||"Analiza as metáforas conceptuais que estruturan estes discursos e as súas consecuencias."}</p>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:20}}>
        {ch.temas.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} className={`btn btn-sm ${tab===t.id?"btn-gold":"btn-ghost"}`}>{t.tema.slice(0,20)}...</button>
        ))}
      </div>
      {tema&&(
        <div>
          <h3 className="serif" style={{fontSize:".95rem",color:niv.cor,marginBottom:12}}>{tema.tema}</h3>
          {tema.expresions&&(
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:16}}>
              {tema.expresions.map(ex=>(
                <span key={ex} className="tag" style={{background:"rgba(255,255,255,.05)",color:"rgba(232,213,163,.6)",border:"1px solid rgba(255,255,255,.08)",textTransform:"none"}}>«{ex}»</span>
              ))}
            </div>
          )}
          {tema.expresions_negro&&(
            <div style={{marginBottom:16}}>
              <p className="jost" style={{fontSize:".75rem",color:"rgba(239,68,68,.8)",marginBottom:8}}>
                CORPUS: CARLOS NEGRO — {tema.id==="masculino"?"MASCULINO SINGULAR (XERAIS 2016)":"APLICACIÓN INSTANTÁNEA (XERAIS 2018)"}
              </p>
              {tema.expresions_negro.map((ex,i)=>(
                <div key={i} style={{padding:"10px 14px",background:"rgba(239,68,68,.05)",borderRadius:8,border:"1px solid rgba(239,68,68,.15)",marginBottom:8}}>
                  <p style={{fontStyle:"italic",lineHeight:1.6,fontSize:".9rem",marginBottom:4}}>«{ex.txt}»</p>
                  <Cita t={`Carlos Negro, ${ex.ref}, ${tema.id==="masculino"?"Masculino singular, Xerais 2016":"Aplicación instantánea, Xerais 2018"}.`}/>
                </div>
              ))}
            </div>
          )}
          {tema.conexion_feminino&&(
            <div style={{padding:"12px 14px",background:"rgba(168,85,247,.06)",border:"1px solid rgba(168,85,247,.25)",borderRadius:8,marginBottom:16}}>
              <p className="jost" style={{fontSize:".72rem",color:"#d8b4fe",marginBottom:6}}>★ CONEXIÓN ENTRE OS DOUS TEMAS</p>
              <p style={{fontSize:".88rem",lineHeight:1.6,color:"rgba(232,213,163,.85)"}}>{tema.conexion_feminino}</p>
            </div>
          )}
          {tema.preguntas.map((q,qi)=>(
            <div key={qi} style={{marginBottom:12}}>
              <p style={{fontSize:".9rem",lineHeight:1.6,color:"rgba(232,213,163,.85)",marginBottom:6}}>
                <span style={{color:`${niv.cor}cc`,marginRight:6}}>⬥</span>{q}
              </p>
              <textarea rows={2} placeholder="Reflexión..." style={{fontSize:".88rem"}}/>
            </div>
          ))}
        </div>
      )}
      {!done&&<div style={{marginTop:20}}>
        <button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 7 → +{ch.pts} pts</button>
      </div>}
      {done&&<Done/>}
    </div>
  );
}

// RETO 8 — Compara e contrasta
function ChallengeTriple({ ch, onComplete, niv }) {
  const [done, setDone] = useState(false);
  const [forms, setForms] = useState({});
  const [activePar, setActivePar] = useState(0);
  const [fase, setFase] = useState({});
  const upd = (par,k,v) => setForms(p=>({...p,[`${par}_${k}`]:v}));
  const getFase = (i) => fase[i]||1;
  const setF = (i,f) => setFase(p=>({...p,[i]:f}));

  const FASES = [
    { n:1, etiq:"1 · Activación", cor:"#fde047" },
    { n:2, etiq:"2 · Análise", cor:"#86efac" },
    { n:3, etiq:"3 · Compara e contrasta", cor:"#93c5fd" },
    { n:4, etiq:"4 · Integración", cor:"#d8b4fe" },
  ];

  return (
    <div>
      {/* Guía da rutina */}
      <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:`3px solid ${niv.cor}`}}>
        <p className="jost" style={{fontSize:".75rem",color:niv.cor,marginBottom:8}}>RUTINA DE PENSAMENTO: COMPARA E CONTRASTA</p>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          {FASES.map(f=>(
            <div key={f.n} style={{display:"flex",gap:10,alignItems:"flex-start"}}>
              <span className="jost" style={{fontSize:".75rem",color:f.cor,flexShrink:0,minWidth:80}}>{f.etiq}</span>
              <p style={{fontSize:".85rem",lineHeight:1.5,color:"rgba(232,213,163,.75)"}}>{ch.guia[f.n-1]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Selector de par */}
      <div style={{display:"flex",gap:8,marginBottom:20,flexWrap:"wrap"}}>
        {ch.pares.map((par,i)=>(
          <button key={i} onClick={()=>setActivePar(i)}
            className={`btn btn-sm ${activePar===i?"btn-gold":"btn-ghost"}`}
            style={{fontSize:".78rem",maxWidth:200,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
            {par.tema.split(" / ")[0]}
          </button>
        ))}
      </div>

      {ch.pares.map((par,i)=> activePar!==i ? null : (
        <div key={i}>
          {/* Cabeceira do par */}
          <div style={{padding:"12px 16px",background:`${niv.cor}11`,border:`1px solid ${niv.cor}33`,borderRadius:10,marginBottom:16}}>
            <p className="serif" style={{fontSize:"1rem",color:niv.cor,marginBottom:2}}>{par.tema}</p>
          </div>

          {/* Selector de fase */}
          <div style={{display:"flex",gap:6,marginBottom:20,flexWrap:"wrap"}}>
            {FASES.map(f=>(
              <button key={f.n} onClick={()=>setF(i,f.n)}
                className={`btn btn-sm ${getFase(i)===f.n?"btn-gold":"btn-ghost"}`}
                style={{fontSize:".78rem",color:getFase(i)===f.n?undefined:f.cor}}>
                {f.etiq}
              </button>
            ))}
          </div>

          {/* FASE 1 — Activación */}
          {getFase(i)===1&&(
            <div>
              <div style={{padding:"14px 16px",background:"rgba(253,224,71,.06)",border:"1px solid rgba(253,224,71,.25)",borderRadius:10,marginBottom:14}}>
                <p className="jost" style={{fontSize:".72rem",color:"#fde047",marginBottom:6}}>ACTIVACIÓN — ANTES DE VER AS OBRAS</p>
                <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:10}}>{par.activacion}</p>
                {[
                  ["act1","Resposta do grupo:"],
                  ["act2","Coñecedes algunha canción, película ou xogo que trate algo parecido? Cal?"],
                ].map(([k,q])=>(
                  <div key={k} style={{marginBottom:10}}>
                    <p style={{fontSize:".88rem",color:"rgba(232,213,163,.75)",marginBottom:6}}>{q}</p>
                    <textarea rows={2} value={forms[`${i}_${k}`]||""} onChange={e=>upd(i,k,e.target.value)} placeholder="Escribe o que che veña á cabeza..." style={{fontSize:".88rem"}}/>
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={()=>setF(i,2)}>Continuar á análise →</button>
            </div>
          )}

          {/* FASE 2 — Análise individual */}
          {getFase(i)===2&&(
            <div>
              {/* Canción / Poema */}
              <div style={{padding:"14px 16px",background:"rgba(34,197,94,.06)",border:"1px solid rgba(34,197,94,.25)",borderRadius:10,marginBottom:14}}>
                <p className="jost" style={{fontSize:".72rem",color:"#86efac",marginBottom:6}}>🎵 CANCIÓN / POEMA</p>
                <p style={{fontSize:".88rem",color:"rgba(134,239,172,.8)",marginBottom:8}}>{par.cancion}</p>
                {par.yt_q&&(
                  <button className="btn btn-green btn-sm" style={{marginBottom:10}}
                    onClick={()=>window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(par.yt_q)}`,"_blank","noopener")}>
                    ▶ Escoitar en YouTube
                  </button>
                )}
                <div className="blockquote" style={{fontFamily:"'Crimson Text',serif",lineHeight:1.9,marginBottom:10}}>
                  {par.fragmento_cancion.split("\n").map((l,li)=>l?<span key={li} style={{display:"block"}}>{l}</span>:<br key={li}/>)}
                </div>
                <div style={{padding:"10px 12px",background:"rgba(34,197,94,.08)",borderRadius:8,marginBottom:10}}>
                  <p className="jost" style={{fontSize:".7rem",color:"#86efac",marginBottom:4}}>GUÍA DE ANÁLISE</p>
                  <p style={{fontSize:".85rem",lineHeight:1.55}}>{par.guia_cancion}</p>
                </div>
                <textarea rows={3} value={forms[`${i}_cancion`]||""} onChange={e=>upd(i,"cancion",e.target.value)} placeholder={"Teor (A): ...\nVehículo (B): ...\nMetáfora conceptual: ..."} style={{fontSize:".88rem"}}/>
              </div>

              {/* Cadro */}
              <div style={{padding:"14px 16px",background:"rgba(59,130,246,.06)",border:"1px solid rgba(59,130,246,.25)",borderRadius:10,marginBottom:14}}>
                <p className="jost" style={{fontSize:".72rem",color:"#93c5fd",marginBottom:6}}>🖼️ CADRO</p>
                <p style={{fontSize:".88rem",color:"rgba(147,197,253,.8)",marginBottom:8}}>{par.cadro}</p>
                {par.cadro_link&&(
                  <a href={par.cadro_link} target="_blank" rel="noopener" className="btn btn-blue btn-sm" style={{textDecoration:"none",display:"inline-block",marginBottom:10}}>
                    🔗 Ver cadro →
                  </a>
                )}
                <div style={{padding:"10px 12px",background:"rgba(59,130,246,.08)",borderRadius:8,marginBottom:10}}>
                  <p className="jost" style={{fontSize:".7rem",color:"#93c5fd",marginBottom:4}}>GUÍA DE ANÁLISE</p>
                  <p style={{fontSize:".85rem",lineHeight:1.55}}>{par.guia_cadro}</p>
                </div>
                <textarea rows={3} value={forms[`${i}_cadro`]||""} onChange={e=>upd(i,"cadro",e.target.value)} placeholder={"Teor (A): ...\nVehículo (B): ...\nMetáfora conceptual: ..."} style={{fontSize:".88rem"}}/>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={()=>setF(i,3)}>Continuar á comparación →</button>
            </div>
          )}

          {/* FASE 3 — Compara e contrasta */}
          {getFase(i)===3&&(
            <div>
              <div style={{padding:"14px 16px",background:"rgba(147,197,253,.06)",border:"1px solid rgba(147,197,253,.25)",borderRadius:10,marginBottom:14}}>
                <p className="jost" style={{fontSize:".72rem",color:"#93c5fd",marginBottom:8}}>COMPARA E CONTRASTA</p>
                <p style={{fontSize:".85rem",color:"rgba(232,213,163,.7)",marginBottom:12,fontStyle:"italic"}}>{par.conexion}</p>
                {[
                  ["semellanza","🟢 En que se parecen as dúas obras? Que teñen en común?","Semellanzas: dominio, tema, emoción que activan..."],
                  ["diferenza","🔴 En que se diferencian? Que usa cada un de forma distinta?","Diferenzas: punto de vista, época, xénero artístico, efecto..."],
                  ["esquema","⬥ Que metáfora conceptual comparten as dúas? Escríbea en formato X É Y.","Ex: A VIDA É UNA VIAXE / O PRACER É TRAMPA..."],
                ].map(([k,q,ph])=>(
                  <div key={k} style={{marginBottom:12}}>
                    <p style={{fontSize:".88rem",color:"rgba(232,213,163,.85)",marginBottom:6}}>{q}</p>
                    <textarea rows={3} value={forms[`${i}_${k}`]||""} onChange={e=>upd(i,k,e.target.value)} placeholder={ph} style={{fontSize:".88rem"}}/>
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={()=>setF(i,4)}>Continuar á integración →</button>
            </div>
          )}

          {/* FASE 4 — Integración: propón o terceiro elemento */}
          {getFase(i)===4&&(
            <div>
              <div style={{padding:"14px 16px",background:"rgba(196,181,253,.06)",border:"1px solid rgba(196,181,253,.25)",borderRadius:10,marginBottom:14}}>
                <p className="jost" style={{fontSize:".72rem",color:"#d8b4fe",marginBottom:6}}>INTEGRACIÓN — O VOSO TERCEIRO ELEMENTO</p>
                <p style={{fontSize:".88rem",lineHeight:1.6,marginBottom:12}}>
                  A metáfora conceptual que identificastes, <strong style={{color:"#d8b4fe"}}>onde máis aparece?</strong> Procurade un terceiro elemento — pode ser un videoxogo, película, anuncio, canción, obra de arte, noticias — que comparta a mesma metáfora. Xustificade a escolla.
                </p>
                {[
                  ["terceiro_que","Que obra, produto ou elemento escollestes? (título, autor, ano)"],
                  ["terceiro_como","Como aparece a mesma metáfora conceptual nel? Que teor (A) e vehículo (B) usa?"],
                  ["terceiro_por","Por que este elemento e non outro? Que engade ou cuestiona á comparación?"],
                ].map(([k,q])=>(
                  <div key={k} style={{marginBottom:12}}>
                    <p style={{fontSize:".88rem",color:"rgba(232,213,163,.85)",marginBottom:6}}>{q}</p>
                    <textarea rows={2} value={forms[`${i}_${k}`]||""} onChange={e=>upd(i,k,e.target.value)} placeholder="..." style={{fontSize:".88rem"}}/>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      {ch.bonus_arq&&(
        <div className="card-flat" style={{padding:"14px 18px",marginBottom:20,marginTop:16,borderLeft:"3px solid #a855f7"}}>
          <p className="jost" style={{fontSize:".75rem",color:"#d8b4fe",marginBottom:6}}>★ BONUS ARQUITECTURA</p>
          <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:8}}>{ch.bonus_arq}</p>
          <Cita t={ch.bonus_cita}/>
          <textarea rows={3} placeholder="Edificio galego + metáfora do poder que representa..." value={forms.arq||""} onChange={e=>setForms(p=>({...p,arq:e.target.value}))} style={{fontSize:".88rem",marginTop:10}}/>
        </div>
      )}

      {!done&&<button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>Completar Reto 8 → +{ch.pts} pts</button>}
      {done&&<Done/>}
    </div>
  );
}

// RETOS 9 e 10 — Xenérico
function ChallengeXenerica({ ch, onComplete, niv }) {
  const [done, setDone] = useState(false);
  const [forms, setForms] = useState({});
  const isR9 = ch.tipo==="campana";
  const isR10 = ch.tipo==="metacognicion";

  return (
    <div>
      {ch.instruccion&&<div className="card-flat" style={{padding:"14px 18px",marginBottom:20,borderLeft:`3px solid ${niv.cor}`}}>
        <p style={{fontSize:".9rem",lineHeight:1.6}}>{ch.instruccion}</p>
      </div>}

      {isR9&&<>
        {/* FASE 1 — ACTIVACIÓN: elixir tema desde a experiencia */}
        <div style={{padding:"14px 16px",background:`${niv.cor}11`,border:`1px solid ${niv.cor}33`,borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:niv.cor,marginBottom:8}}>1 · ACTIVACIÓN — ELIXE O TEU TEMA</p>
          <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:12}}>Antes de crear nada, cada persoa do grupo responde en silencio: cal destes temas me afecta máis? Cal me move de verdade? Despois compartides as respostas e escollede un.</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:8,marginBottom:12}}>
            {ch.temas.map(t=>(
              <div key={t.id} style={{padding:"10px 12px",background:"rgba(255,255,255,.04)",borderRadius:8,border:`1px solid ${niv.cor}22`}}>
                <p className="jost" style={{fontSize:".78rem",color:niv.cor,marginBottom:4}}>{t.etiq}</p>
                <p style={{fontSize:".78rem",color:"rgba(232,213,163,.5)",fontStyle:"italic",lineHeight:1.4}}>{t.ex}</p>
              </div>
            ))}
          </div>
          <textarea rows={2} placeholder="O tema que escollemos é... porque nos afecta / nos interesa / nos preocupa..." style={{fontSize:".88rem"}}/>
        </div>

        {/* FASE 2 — DEMOSTRACIÓN: deconstruír Red Bull */}
        <div style={{padding:"14px 16px",background:"rgba(239,68,68,.06)",border:"1px solid rgba(239,68,68,.25)",borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:"#fca5a5",marginBottom:8}}>2 · DEMOSTRACIÓN — APRENDE A DECONSTRUÍR</p>
          <p style={{fontSize:".88rem",lineHeight:1.6,marginBottom:10}}>Antes de crear a vosa campaña, ides aprender a analizar como funciona unha metáfora publicitaria. Facédeo en dous pasos:</p>
          <div style={{padding:"10px 12px",background:"rgba(239,68,68,.08)",borderRadius:8,marginBottom:10}}>
            <p className="jost" style={{fontSize:".7rem",color:"#fca5a5",marginBottom:4}}>EXEMPLO: RED BULL — «Dáche ás / Gives You Wings»</p>
            <p style={{fontSize:".85rem",lineHeight:1.6,marginBottom:6}}>{ch.exemplo_referencia.analise}</p>
            <p style={{fontSize:".85rem",color:"rgba(252,165,165,.7)",fontStyle:"italic"}}>{ch.exemplo_referencia.pregunta}</p>
          </div>
          <textarea rows={2} placeholder="Por que a metáfora é máis eficaz que dicir directamente 'Red Bull dáche enerxía'? Que consegue a imaxe das ás que as palabras non conseguen?" style={{fontSize:".88rem",marginBottom:10}}/>
          <div style={{padding:"10px 12px",background:"rgba(255,255,255,.03)",borderRadius:8}}>
            <p className="jost" style={{fontSize:".7rem",color:"#fca5a5",marginBottom:6}}>AGORA VOSOUTROS: aplicade o mesmo esquema a unha campaña que coñezades</p>
            <textarea rows={4} placeholder={"Campaña que escollemos: ...\nTEOR (A) — que se quer comunicar realmente: ...\nVEHÍCULO (B) — a imaxe que usan: ...\nESQUEMA X É Y: ...\nQuen se beneficia de que circule esta metáfora?"} style={{fontSize:".88rem"}}/>
          </div>
        </div>

        {/* FASE 3 — APLICACIÓN: construír paso a paso */}
        <div style={{padding:"14px 16px",background:"rgba(168,85,247,.06)",border:"1px solid rgba(168,85,247,.25)",borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:"#d8b4fe",marginBottom:8}}>3 · APLICACIÓN — CREA A VOSA CAMPAÑA</p>
          <p style={{fontSize:".88rem",lineHeight:1.6,marginBottom:12}}>Agora creades a vosa campaña paso a paso. Cada paso constrúe sobre o anterior.</p>
          {ch.pasos.filter(p=>p.paso>=2).map(p=>(
            <div key={p.paso} style={{marginBottom:12,padding:"10px 14px",background:"rgba(255,255,255,.03)",borderRadius:8,borderLeft:"2px solid rgba(168,85,247,.4)"}}>
              <p className="jost" style={{fontSize:".7rem",color:"#d8b4fe",marginBottom:4}}>{p.etiq}</p>
              <p style={{fontSize:".85rem",color:"rgba(232,213,163,.75)",lineHeight:1.55,marginBottom:8}}>{p.desc}</p>
              <textarea rows={p.paso===5?4:3} placeholder={p.ph} style={{fontSize:".88rem"}}/>
            </div>
          ))}
        </div>

        {/* FASE 4 — INTEGRACIÓN: presentar e defender */}
        <div style={{padding:"14px 16px",background:`${niv.cor}11`,border:`1px solid ${niv.cor}33`,borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:niv.cor,marginBottom:6}}>4 · INTEGRACIÓN — PRESENTADE E DEFENDEDE</p>
          <p style={{fontSize:".88rem",lineHeight:1.6}}>Presentade a vosa campaña ao resto da clase: slogan + imaxe + canción + contramensaxe. O grupo que escoita ten que identificar o TEOR, o VEHÍCULO e o ESQUEMA. Quen o consegue, gana o debate.</p>
        </div>
      </>}

      {isR10&&<>
        {/* FASE 1 — ACTIVACIÓN: as metáforas que xa usas */}
        <div style={{padding:"14px 16px",background:`${niv.cor}11`,border:`1px solid ${niv.cor}33`,borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:niv.cor,marginBottom:8}}>1 · ACTIVACIÓN — AS METÁFORAS QUE XA USAS</p>
          <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:12}}>
            Sen pensar moito, completa estas frases. Non hai respostas correctas: escolle a primeira imaxe que che veña á cabeza.
          </p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:8,marginBottom:14}}>
            {ch.areas.map(ar=>(
              <div key={ar.id} style={{padding:"10px 12px",background:"rgba(255,255,255,.04)",borderRadius:8,border:`1px solid ${niv.cor}22`}}>
                <p className="jost" style={{fontSize:".75rem",color:niv.cor,marginBottom:4}}>{ar.etiq} é...</p>
                <p style={{fontSize:".75rem",color:"rgba(232,213,163,.4)",fontStyle:"italic",marginBottom:6,lineHeight:1.4}}>{ar.ex}</p>
                <textarea rows={2} placeholder="A miña metáfora..." style={{fontSize:".85rem"}}/>
              </div>
            ))}
          </div>
          <div style={{padding:"10px 12px",background:"rgba(255,255,255,.04)",borderRadius:8}}>
            <p className="jost" style={{fontSize:".72rem",color:niv.cor,marginBottom:4}}>Agora comparte co grupo:</p>
            <p style={{fontSize:".85rem",color:"rgba(232,213,163,.7)",marginBottom:6}}>Que metáforas coinciden? Cales son moi diferentes? Que di iso sobre como vivides a escola ou a vida de forma distinta?</p>
            <textarea rows={2} placeholder="O que observamos ao comparar as nosas respostas..." style={{fontSize:".85rem"}}/>
          </div>
        </div>

        {/* FASE 2 — DEMOSTRACIÓN: Carlos Negro + sinestesia */}
        <div style={{padding:"14px 16px",background:"rgba(168,85,247,.06)",border:"1px solid rgba(168,85,247,.25)",borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:"#d8b4fe",marginBottom:8}}>2 · DEMOSTRACIÓN — COMO O FAN OS POETAS</p>
          <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:10}}>
            Carlos Negro non acepta as etiquetas que outros lle poñen. Constrúe a súa propia metáfora para dicir quen é:
          </p>
          <div style={{padding:"10px 12px",background:"rgba(168,85,247,.08)",borderRadius:8,marginBottom:10}}>
            <p style={{fontStyle:"italic",lineHeight:1.8,marginBottom:6}}>{ch.negro_final.txt}</p>
            <Cita t={ch.negro_final.ref}/>
          </div>
          <p style={{fontSize:".88rem",color:"rgba(232,213,163,.7)",marginBottom:10}}>
            Fíxate: el escolle TRES metáforas para a mesma cousa. Por que non abonda cunha? Que engade cada palabra nova?
          </p>
          <textarea rows={2} placeholder="O que engade cada metáfora: 'rara' di..., 'distinta' di..., 'antítese' di..." style={{fontSize:".88rem",marginBottom:14}}/>

          <p className="jost" style={{fontSize:".72rem",color:"#fde047",marginBottom:6}}>SINESTESIA: CANDO OS SENTIDOS SE MESTURAN</p>
          <p style={{fontSize:".88rem",lineHeight:1.6,marginBottom:10}}>{ch.sinestesia.intro}</p>
          <Cita t={ch.sinestesia.ref}/>
          <div style={{marginTop:10}}>
            {ch.sinestesia.preguntas.map((q,i)=>(
              <div key={i} style={{marginBottom:10}}>
                <p style={{fontSize:".88rem",color:"rgba(232,213,163,.85)",marginBottom:4}}><span style={{color:"#fde047",marginRight:6}}>⬥</span>{q}</p>
                <textarea rows={2} placeholder="..." style={{fontSize:".88rem"}}/>
              </div>
            ))}
          </div>
        </div>

        {/* FASE 3 — APLICACIÓN: greguerías + farmapoesía */}
        <div style={{padding:"14px 16px",background:"rgba(236,72,153,.06)",border:"1px solid rgba(236,72,153,.25)",borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:"#f9a8d4",marginBottom:8}}>3 · APLICACIÓN — CREA AS TÚAS PROPIAS METÁFORAS</p>

          <p className="jost" style={{fontSize:".7rem",color:"#f9a8d4",letterSpacing:".05em",marginBottom:6}}>GREGUERÍAS</p>
          <p style={{fontSize:".88rem",lineHeight:1.6,marginBottom:6}}>{ch.greguerias.intro}</p>
          <p style={{fontSize:".85rem",color:"rgba(232,213,163,.6)",marginBottom:10}}>{ch.greguerias.instruccion}</p>
          <Cita t={ch.greguerias.ref}/>
          <textarea rows={4} placeholder={"1. A escola é...\n2. O futuro é...\n3. Eu son..."} style={{fontSize:".88rem",marginTop:10,marginBottom:14}}/>

          <p className="jost" style={{fontSize:".7rem",color:"#86efac",letterSpacing:".05em",marginBottom:6}}>FARMAPOESÍA</p>
          <p style={{fontSize:".88rem",lineHeight:1.6,marginBottom:6}}>{ch.farmapoesia_persoal.intro}</p>
          <p style={{fontSize:".85rem",color:"rgba(232,213,163,.6)",marginBottom:10}}>{ch.farmapoesia_persoal.instruccion}</p>
          <Cita t={ch.farmapoesia_persoal.ref}/>
          <textarea rows={6} placeholder={"Nome do medicamento: ...\nComposición: ...\nPosoloxía: ...\n\nPoema (3-5 versos):\n...\n\nEsquema X É Y que activa: ..."} style={{fontSize:".88rem",marginTop:10}}/>
        </div>

        {/* FASE 4 — INTEGRACIÓN: o teu mapa */}
        <div style={{padding:"14px 16px",background:`${niv.cor}11`,border:`1px solid ${niv.cor}33`,borderRadius:10,marginBottom:16}}>
          <p className="jost" style={{fontSize:".72rem",color:niv.cor,marginBottom:8}}>4 · INTEGRACIÓN — O TEU MAPA DE METÁFORAS</p>
          <p style={{fontSize:".9rem",lineHeight:1.6,marginBottom:12}}>
            Xa creaches metáforas para a túa vida, para os teus sentidos, para a escola e para o que necesitas curar. Agora xunta todo nun só mapa: escribe <strong style={{color:niv.cor}}>tres metáforas que te definen</strong> — como fai Carlos Negro — e explica por que escollestes cada unha.
          </p>
          <textarea rows={4} placeholder={"Metáfora 1: Eu son ... porque ...\nMetáfora 2: Eu son ... porque ...\nMetáfora 3: Eu son ... porque ...\n\nQue metáforas rexeito que outros me poñen?"} style={{fontSize:".88rem",marginBottom:12}}/>
          <div style={{padding:"10px 12px",background:"rgba(255,255,255,.04)",borderRadius:8}}>
            <p className="jost" style={{fontSize:".72rem",color:niv.cor,marginBottom:4}}>PARA COMPARTIR CO GRUPO (se queres)</p>
            <p style={{fontSize:".85rem",color:"rgba(232,213,163,.6)",marginBottom:8}}>Le en voz alta as túas tres metáforas. O grupo ten que adiviñar: que parte da túa vida descrebe cada unha? Que revela? Que oculta?</p>
          </div>
        </div>
      </>}

      {!done&&<button className="btn btn-gold" onClick={()=>{setDone(true);onComplete(ch.pts);}}>
        Completar Reto {ch.id} → +{ch.pts} pts
      </button>}
      {done&&<Done/>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CHALLENGE ROUTER
// ═══════════════════════════════════════════════════════════════════
function ChallengeScreen({ chId, onBack, onComplete, equipos, activeEq, curso="34" }) {
  const ch = CHALLENGES.find(c=>c.id===chId);
  const niv = NIVELES.find(n=>n.retos.includes(chId));
  const eq = equipos[activeEq]||equipos[0];
  const colors = ["#22c55e","#3b82f6","#f59e0b","#ef4444","#a855f7","#ec4899"];
  const eqColor = colors[activeEq%colors.length];

  return (
    <div className="atlas atlas-bg" style={{minHeight:"100vh",padding:"24px 20px 80px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24,flexWrap:"wrap",gap:10}}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Volver ao mapa</button>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:eqColor}}/>
          <span className="jost" style={{fontSize:".85rem",color:"rgba(232,213,163,.7)"}}>{eq.nome}</span>
          <span className="serif" style={{color:eqColor,fontSize:".9rem"}}>{eq.puntos} pts</span>
        </div>
      </div>
      <div style={{maxWidth:860,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:10}}>
          <div style={{fontSize:"2rem"}}>{ch.icon}</div>
          <div style={{flex:1}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
              {niv&&<span className="tag" style={{background:niv.bg,color:niv.cor,border:`1px solid ${niv.cor}44`,textTransform:"none"}}>N{niv.id} · {niv.nome}</span>}
              {ch.modalidades.map(m=><Tag key={m} m={m}/>)}
              <span className="tag" style={{background:"rgba(255,255,255,.05)",color:"rgba(232,213,163,.5)"}}>⏱ {ch.duracion}</span>
              <span className="tag" style={{background:"rgba(255,255,255,.05)",color:"rgba(232,213,163,.5)"}}>⭐ {ch.pts}pts</span>
            </div>
            <h1 className="serif" style={{fontSize:"clamp(1.2rem,2.5vw,1.6rem)",color:"#e8d5a3",marginBottom:4}}>
              Reto {ch.id}{ch.id==="4b"?"b":""}: {ch.titulo}
            </h1>
            <p className="jost" style={{fontSize:".85rem",color:"rgba(232,213,163,.5)",fontStyle:"italic"}}>{ch.subtitulo}</p>
            {ch.nivel_recomendado&&(
              <span className="tag" style={{background:"rgba(245,158,11,.1)",color:"#fcd34d",border:"1px solid rgba(245,158,11,.25)",marginTop:6,display:"inline-flex",textTransform:"none",letterSpacing:0}}>
                📚 {ch.nivel_recomendado}
              </span>
            )}
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12,margin:"16px 0"}}>
          <div style={{flex:1,height:1,background:"rgba(212,168,83,.15)"}}/>
          <span style={{color:"rgba(212,168,83,.4)",fontSize:".75rem"}}>✦</span>
          <div style={{flex:1,height:1,background:"rgba(212,168,83,.15)"}}/>
        </div>
        <TermsBar chId={chId}/>
        {ch.tipo==="glosario_intro"       && <ChallengeGlosario ch={ch} onComplete={onComplete} />}
        {ch.tipo==="tres_pasos"           && <ChallengeTresPasos ch={ch} onComplete={onComplete} />}
        {ch.tipo==="visual_debuxo"        && <ChallengeVisualDebuxo ch={ch} onComplete={onComplete} />}
        {ch.tipo==="audio_9louro"       && <Challenge9Louro ch={ch} onComplete={onComplete} curso={curso}/>}
        {ch.tipo==="museo_obras"        && <ChallengeMuseo ch={ch} onComplete={onComplete} niv={niv} />}
        {ch.tipo==="publicidade"        && <ChallengePublicidade ch={ch} onComplete={onComplete} niv={niv} />}
        {ch.tipo==="creacion_xogo"      && <ChallengeCreacionXogo ch={ch} onComplete={onComplete} />}
        {ch.tipo==="multimodal_mecanicas" && <ChallengeMultimodal ch={ch} onComplete={onComplete} curso={curso}/>}
        {ch.tipo==="critica_feminista"  && <ChallengeCritica ch={ch} onComplete={onComplete} niv={niv} />}
        {ch.tipo==="comparacion_triple" && <ChallengeTriple ch={ch} onComplete={onComplete} niv={niv} />}
        {ch.tipo==="campana"            && <ChallengeXenerica ch={ch} onComplete={onComplete} niv={niv} />}
        {ch.tipo==="metacognicion"      && <ChallengeXenerica ch={ch} onComplete={onComplete} niv={niv} />}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// INTRO SCREEN
// ═══════════════════════════════════════════════════════════════════
function IntroScreen({ onStart }) {
  return (
    <div className="atlas atlas-bg" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"100vh",padding:"40px 20px",textAlign:"center"}}>
      <div className="fade-up" style={{marginBottom:24,fontSize:"3.5rem"}}>🗺️</div>
      <h1 className="serif fade-up" style={{fontSize:"clamp(2rem,5vw,3.5rem)",lineHeight:1.2,color:"#e8d5a3",marginBottom:8}}>O Atlas Metafórico</h1>
      <p className="serif fade-up" style={{fontSize:"1.1rem",color:"rgba(212,168,83,.8)",marginBottom:32,fontStyle:"italic"}}>Recoñecer · Identificar · Transformar · Crear · Cuestionar</p>
      <div className="card fade-up" style={{maxWidth:640,padding:"28px 36px",marginBottom:32,textAlign:"left"}}>
        <p style={{fontSize:".95rem",lineHeight:1.75,marginBottom:16}}>Un xogo por niveis para explorar os mecanismos da metáfora: desde a lingua cotiá ata a poesía de Carlos Negro, a música de 9Louro, as pinturas de Goya, O Bosco, Bruegel e Velázquez, os debuxos de Castelao, e as mecánicas de videoxogos como Journey, Celeste, Inside ou Papers Please.</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>
          {NIVELES.map(n=>(
            <div key={n.id} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 12px",borderRadius:20,background:n.bg,border:`1px solid ${n.cor}44`}}>
              <span>{n.icon}</span>
              <span className="jost" style={{fontSize:".78rem",color:n.cor}}>{n.nome}</span>
            </div>
          ))}
        </div>
        <div style={{padding:"10px 14px",background:"rgba(212,168,83,.06)",borderRadius:8,border:"1px solid rgba(212,168,83,.15)"}}>
          <p className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.6)",marginBottom:5}}>NOVO: Reto 4b Publicidade · Glosario flotante · Feedback IA no Reto 6 · O Bosco · Bruegel · Castelao</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
            {["Carlos Negro, Xerais 2018","9Louro 2024","Goya · O Bosco · Bruegel","Velázquez · Castelao","Cajigal 2021 · García Gual 2014","Chema Madoz · Bloch · Bal"].map(t=>(
              <span key={t} className="tag" style={{background:"rgba(212,168,83,.07)",color:"rgba(212,168,83,.6)",border:"1px solid rgba(212,168,83,.12)",textTransform:"none",letterSpacing:0}}>{t}</span>
            ))}
          </div>
        </div>
      </div>
      <DiagramaMetafora markerId="arrowIntro"/>
      <button className="btn btn-gold fade-up" onClick={onStart} style={{fontSize:"1rem",padding:"14px 40px",letterSpacing:".12em"}}>COMEZAR EXPEDICIÓN</button>
      <p className="jost fade-up" style={{fontSize:".68rem",color:"rgba(212,168,83,.35)",marginTop:20,textAlign:"center",lineHeight:1.6}}>
        Aplicación desenvolta por Gabriel Pérez Durán (2026)<br/>
        <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.gl" target="_blank" rel="noopener" style={{color:"rgba(212,168,83,.45)",textDecoration:"none"}}>
          CC BY-NC 4.0 — Licenza Creative Commons Atribución-NonComercial
        </a>
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAPA SCREEN
// ═══════════════════════════════════════════════════════════════════
function MapaScreen({
  completed,
  onStart,
  equipos,
  setEquipos,
  activeEq,
  setActiveEq,
  curso,
  setCurso,
  canEditScores = false,
  canChangeCourse = false,
  canUseTeacherMode = false,
}) {
  const total = CHALLENGES.length;
  const done = completed.size;
  const pct = Math.round((done/total)*100);
  const [modoDocente, setModoDocente] = useState(false);

  // ── LÓXICA DE DESBLOQUEO ──────────────────────────────────────────
  // Un nivel desbloquéase cando se completa ≥1 reto do nivel anterior.
  // Reto 4b: require ademais que Reto 4 esté completado.
  // Modo docente: desbloquea todo.
  const retosNivel = (nId) => CHALLENGES.filter(c => {
    const niv = NIVELES.find(n => n.retos.includes(c.id));
    return niv && niv.id === nId;
  });

  const nivelDesbloqueado = (nId) => {
    if(modoDocente) return true;
    if(nId === 1) return completed.has(0);   // Nivel 1: require Zona Cero
    const anterior = retosNivel(nId - 1);
    return anterior.some(c => completed.has(c.id));
  };

  const retoDesbloqueado = (ch) => {
    if(modoDocente) return true;
    const niv = NIVELES.find(n => n.retos.includes(ch.id));
    if(!niv) return true;
    if(!nivelDesbloqueado(niv.id)) return false;
    // Reto 4b require que Reto 4 esté completado
    if(ch.id === "4b") return completed.has(4);
    return true;
  };

  const requisitoNivel = (nId) => {
    if(nId === 1) return "Completa a Zona Cero primeiro";
    const nomePrev = NIVELES.find(n => n.id === nId - 1)?.nome || `Nivel ${nId-1}`;
    return `Completa polo menos un reto do Nivel ${nId-1} — ${nomePrev}`;
  };

  return (
    <div className="atlas atlas-bg" style={{minHeight:"100vh",padding:"24px 20px 80px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:16,marginBottom:28}}>
        <div>
          <h1 className="serif" style={{fontSize:"clamp(1.4rem,3vw,2rem)",color:"#e8d5a3",letterSpacing:".03em"}}>O Atlas Metafórico</h1>
          <p className="jost" style={{fontSize:".82rem",color:"rgba(212,168,83,.6)",marginTop:4}}>{done}/{total} retos · {pct}%</p>
          <div className="progress-wrap" style={{width:200,marginTop:8}}>
            <div className="progress-fill" style={{width:`${pct}%`}}/>
          </div>
          <div style={{display:"flex",gap:6,marginTop:12,alignItems:"center",flexWrap:"wrap"}}>
            <span className="jost" style={{fontSize:".72rem",color:"rgba(212,168,83,.55)",letterSpacing:".06em"}}>CURSO:</span>
            {canChangeCourse ? (
              [["12","1º-2º ESO"],["34","3º-4º ESO"]].map(([val,lbl])=>(
                <button key={val} onClick={()=>setCurso(val)}
                  className={`btn btn-sm ${curso===val?"btn-gold":"btn-ghost"}`}
                  style={{fontSize:".75rem",padding:"4px 10px"}}>
                  {lbl}
                </button>
              ))
            ) : (
              <span className="tag" style={{background:"rgba(212,168,83,.08)",color:"rgba(232,213,163,.65)",border:"1px solid rgba(212,168,83,.2)",textTransform:"none",letterSpacing:0}}>
                {curso==="12" ? "1º-2º ESO" : "3º-4º ESO"}
              </span>
            )}
            {canUseTeacherMode && (
              <button
                onClick={()=>setModoDocente(v=>!v)}
                className={`btn btn-sm ${modoDocente?"btn-amber":"btn-ghost"}`}
                style={{fontSize:".75rem",padding:"4px 10px",marginLeft:4}}>
                {modoDocente?"🔓 Docente ON":"🔒 Modo docente"}
              </button>
            )}
          </div>
          {canUseTeacherMode && modoDocente&&(
            <p className="jost" style={{fontSize:".7rem",color:"rgba(245,158,11,.7)",marginTop:6}}>
              Todos os niveis desbloqueados · Os estudantes ven a versión con desbloqueo progresivo
            </p>
          )}
        </div>
        <div style={{minWidth:260,maxWidth:340,flex:1}}>
          <ScorePanel equipos={equipos} setEquipos={setEquipos} activeEq={activeEq} setActiveEq={setActiveEq} canEdit={canEditScores}/>
        </div>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:20,maxWidth:860,margin:"0 auto"}}>
        {/* ── ZONA CERO ─────────────────────────────────────────── */}
        {(() => {
          const reto0 = CHALLENGES.find(c=>c.id===0);
          const isDone0 = completed.has(0);
          return (
            <div className="fade-up">
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                <div style={{width:40,height:40,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(212,168,83,.1)",border:"2px solid rgba(212,168,83,.4)",fontSize:"1.1rem",flexShrink:0}}>📖</div>
                <div>
                  <h2 className="serif" style={{fontSize:"1.05rem",color:"#c9a84c",letterSpacing:".04em"}}>Zona Cero — Antes de comezar</h2>
                  <p className="jost" style={{fontSize:".78rem",color:"rgba(212,168,83,.5)"}}>Glosario de termos · activa a barra de definicións en cada reto</p>
                </div>
                <div style={{flex:1,height:1,background:"linear-gradient(90deg,rgba(212,168,83,.4),transparent)",marginLeft:8}}/>
              </div>
              <div style={{paddingLeft:52}}>
                <div className="card" style={{padding:"16px 18px",maxWidth:400,borderColor:isDone0?"rgba(212,168,83,.5)":"rgba(212,168,83,.15)",background:isDone0?"rgba(212,168,83,.07)":"rgba(255,255,255,.02)",position:"relative"}}>
                  {isDone0&&<div style={{position:"absolute",top:10,right:12,fontSize:"1.1rem"}}>✅</div>}
                  <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:8}}>
                    <span style={{fontSize:"1.3rem",flexShrink:0}}>📖</span>
                    <div>
                      <h3 className="serif" style={{fontSize:".92rem",color:"#e8d5a3",marginBottom:2}}>{reto0.titulo}</h3>
                      <p className="jost" style={{fontSize:".73rem",color:"rgba(232,213,163,.5)",fontStyle:"italic"}}>{reto0.subtitulo}</p>
                    </div>
                  </div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
                    <span className="tag" style={{background:"rgba(212,168,83,.08)",color:"rgba(212,168,83,.6)",border:"1px solid rgba(212,168,83,.2)"}}>⏱ {reto0.duracion}</span>
                    <span className="tag" style={{background:"rgba(212,168,83,.08)",color:"rgba(212,168,83,.6)",border:"1px solid rgba(212,168,83,.2)"}}>Glosario completo</span>
                    <span className="tag" style={{background:"rgba(212,168,83,.08)",color:"rgba(212,168,83,.6)",border:"1px solid rgba(212,168,83,.2)"}}>🔑 Desbloquea Nivel 1</span>
                  </div>
                  <button className="btn btn-gold" style={{width:"100%",fontSize:".82rem",padding:"8px 16px",opacity:isDone0?.75:1}} onClick={()=>onStart(0)}>
                    {isDone0?"Revisar termos":"Comezar aquí →"}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ── NIVEIS 1–5 ────────────────────────────────────────── */}
        {NIVELES.map((niv,ni)=>{
          const retos = CHALLENGES.filter(c=>niv.retos.includes(c.id));
          const isNivUnlocked = nivelDesbloqueado(niv.id);
          const retosNivDone = retos.filter(c=>completed.has(c.id)).length;
          const nivelCompleto = retosNivDone === retos.length;

          return (
            <div key={niv.id} className="fade-up" style={{animationDelay:`${ni*.08}s`,opacity:isNivUnlocked?1:.55,transition:"opacity .4s"}}>
              {/* Cabeceira do nivel */}
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                <div style={{
                  width:40,height:40,borderRadius:"50%",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  background: isNivUnlocked ? niv.bg : "rgba(255,255,255,.04)",
                  border: `2px solid ${isNivUnlocked ? niv.cor+"55" : "rgba(255,255,255,.1)"}`,
                  fontSize:"1.1rem",flexShrink:0,
                  filter: isNivUnlocked ? "none" : "grayscale(1)"
                }}>
                  {isNivUnlocked ? niv.icon : "🔒"}
                </div>
                <div>
                  <h2 className="serif" style={{fontSize:"1.05rem",color: isNivUnlocked ? niv.cor : "rgba(232,213,163,.3)",letterSpacing:".04em"}}>
                    Nivel {niv.id} — {niv.nome}
                    {nivelCompleto&&<span style={{marginLeft:8,fontSize:".75rem"}}>✅</span>}
                  </h2>
                  <p className="jost" style={{fontSize:".78rem",color:"rgba(232,213,163,.45)"}}>
                    {isNivUnlocked ? `${niv.sub} · ${retosNivDone}/${retos.length} retos` : requisitoNivel(niv.id)}
                  </p>
                </div>
                <div style={{flex:1,height:1,background:`linear-gradient(90deg,${isNivUnlocked?niv.cor+"44":"rgba(255,255,255,.08)"},transparent)`,marginLeft:8}}/>
              </div>

              {/* Cards dos retos */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12,paddingLeft:52}}>
                {retos.map(ch=>{
                  const isDone = completed.has(ch.id);
                  const isRetoUnlocked = retoDesbloqueado(ch);
                  const locked = !isRetoUnlocked;

                  return (
                    <div key={ch.id} className="card" style={{
                      padding:"16px 18px",
                      position:"relative",
                      borderColor: isDone ? `${niv.cor}55` : locked ? "rgba(255,255,255,.06)" : "rgba(212,168,83,.15)",
                      background: isDone ? niv.bg : locked ? "rgba(255,255,255,.01)" : "rgba(255,255,255,.02)",
                      filter: locked ? "grayscale(.7)" : "none",
                      opacity: locked ? .6 : 1,
                      transition:"all .3s"
                    }}>
                      {isDone&&<div style={{position:"absolute",top:10,right:12,fontSize:"1.1rem"}}>✅</div>}
                      {locked&&<div style={{position:"absolute",top:10,right:12,fontSize:"1rem"}}>🔒</div>}
                      {ch.id==="4b"&&!locked&&<span className="tag" style={{background:"rgba(244,114,182,.15)",color:"#f9a8d4",border:"1px solid rgba(244,114,182,.3)",marginBottom:6,display:"inline-block"}}>NOVO</span>}
                      <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:8}}>
                        <span style={{fontSize:"1.3rem",flexShrink:0}}>{ch.icon}</span>
                        <div>
                          <h3 className="serif" style={{fontSize:".92rem",color: locked?"rgba(232,213,163,.35)":"#e8d5a3",marginBottom:2}}>
                            Reto {ch.id}{ch.id==="4b"?"b":""}: {ch.titulo}
                          </h3>
                          <p className="jost" style={{fontSize:".73rem",color:"rgba(232,213,163,.5)",fontStyle:"italic"}}>{ch.subtitulo}</p>
                        </div>
                      </div>
                      {locked&&ch.id==="4b"&&(
                        <p className="jost" style={{fontSize:".75rem",color:"rgba(239,68,68,.6)",marginBottom:8}}>
                          🔒 Completa primeiro o Reto 4 — Museo de Metáforas
                        </p>
                      )}
                      <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
                        {ch.modalidades.map(m=><Tag key={m} m={m}/>)}
                        <span className="tag" style={{background:"rgba(255,255,255,.04)",color:"rgba(232,213,163,.45)"}}>⏱ {ch.duracion}</span>
                        <span className="tag" style={{background:"rgba(255,255,255,.04)",color:"rgba(232,213,163,.45)"}}>⭐ {ch.pts}</span>
                      </div>
                      <button
                        className={`btn ${locked?"btn-ghost":"btn-gold"}`}
                        style={{width:"100%",fontSize:".82rem",padding:"8px 16px",opacity: locked ? .5 : isDone?.75:1,cursor:locked?"not-allowed":"pointer"}}
                        onClick={()=>!locked&&onStart(ch.id)}
                        disabled={locked}>
                        {locked ? "🔒 Bloqueado" : isDone?"Ver de novo":"Iniciar reto"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function getChallengeById(challengeId) {
  return CHALLENGES.find((challenge) => challenge.id === challengeId) ?? null;
}

export function getChallengePoints(challengeId) {
  return getChallengeById(challengeId)?.pts ?? 0;
}

export function AtlasIntroView({ onStart }) {
  return <IntroScreen onStart={onStart} />;
}

export function AtlasMapView({
  completed,
  onStart,
  equipos,
  setEquipos,
  activeEq,
  setActiveEq,
  curso,
  setCurso,
  canEditScores = false,
  canChangeCourse = false,
  canUseTeacherMode = false,
}) {
  return (
    <MapaScreen
      completed={completed}
      onStart={onStart}
      equipos={equipos}
      setEquipos={setEquipos}
      activeEq={activeEq}
      setActiveEq={setActiveEq}
      curso={curso}
      setCurso={setCurso}
      canEditScores={canEditScores}
      canChangeCourse={canChangeCourse}
      canUseTeacherMode={canUseTeacherMode}
    />
  );
}

export function AtlasChallengeView({
  chId,
  onBack,
  onComplete,
  equipos,
  activeEq,
  curso,
}) {
  return (
    <ChallengeScreen
      chId={chId}
      onBack={onBack}
      onComplete={onComplete}
      equipos={equipos}
      activeEq={activeEq}
      curso={curso}
    />
  );
}

export function AtlasGlossary({ open, onClose, highlight }) {
  return <GlosarioPanel open={open} onClose={onClose} highlight={highlight} />;
}

// ═══════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════
export default function AtlasMetaforico() {
  const [screen, setScreen] = useState("intro");
  const [activeChId, setActiveChId] = useState(null);
  const [completed, setCompleted] = useState(new Set());
  const [glosarioOpen, setGlosarioOpen] = useState(false);
  const [glosarioHL, setGlosarioHL] = useState(null);
  const [curso, setCurso] = useState("34");
  const [equipos, setEquipos] = useState([
    {nome:"Equipo 1",puntos:0},{nome:"Equipo 2",puntos:0},{nome:"Equipo 3",puntos:0},
  ]);
  const [activeEq, setActiveEq] = useState(0);

  const startCh = id => { setActiveChId(id); setScreen("challenge"); };
  const completeCh = pts => {
    setCompleted(p=>new Set([...p,activeChId]));
    if(pts) setEquipos(prev=>prev.map((e,i)=>i===activeEq?{...e,puntos:e.puntos+pts}:e));
  };
  const toggleGlosario = () => setGlosarioOpen(v=>!v);

  return (
    <>
      <style>{CSS}</style>
      {screen==="intro"     && <IntroScreen onStart={()=>setScreen("mapa")}/>}
      {screen==="mapa"      && <MapaScreen completed={completed} onStart={startCh} equipos={equipos} setEquipos={setEquipos} activeEq={activeEq} setActiveEq={setActiveEq} curso={curso} setCurso={setCurso}/>}
      {screen==="challenge" && <ChallengeScreen chId={activeChId} onBack={()=>setScreen("mapa")} onComplete={completeCh} equipos={equipos} activeEq={activeEq} curso={curso}/>}
      <GlosarioPanel open={glosarioOpen} onClose={toggleGlosario} highlight={glosarioHL}/>
      <button className="glosario-btn-float" onClick={toggleGlosario}>{glosarioOpen?"✕":"📖"}</button>
    </>
  );
}
