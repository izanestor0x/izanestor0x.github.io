// Translations for the portfolio. Spanish lives in index.html itself and is read from the page at
// load, so only English and Catalan are written here. Keys match the data-i18n* attributes.
(() => {
  'use strict';

  // an underlined term that opens a dictionary card and lights its words in the head of words
  const term = (def, words, label) =>
    `<button class="term" type="button" data-term="${words}" data-def="${def}" aria-expanded="false" aria-controls="definicion">${label}</button>`;

  const credits = {
    en: `© 2026 Izan Estor Quero. Public-domain plates:
      <a href="https://www.artic.edu/artworks/18642">“A Moth, Butterflies, and Bees”</a>, <a href="https://www.artic.edu/artworks/160091">“Five Butterflies and a Moth”</a> and <a href="https://www.artic.edu/artworks/18637">“Three Caterpillars, a Moth, and Four Butterflies”</a>, Wenceslaus Hollar, c. 1644, CC0, Art Institute of Chicago;
      <a href="https://commons.wikimedia.org/wiki/File:Studieblad_met_paddestoelen,_de_Amanita_Rubescens_en_de_Marasmius_Rotula,_RP-T-1944-82.jpg">“Studieblad met paddestoelen”</a>, Rijksmuseum, CC0, via Wikimedia Commons;
      <a href="https://commons.wikimedia.org/wiki/File:Mary_Vaux_Walcott_-_(Untitled-Study_of_Mushrooms)_-_1970.355.215_-_Smithsonian_American_Art_Museum.jpg">“Study of Mushrooms”</a>, Mary Vaux Walcott, public domain, via Wikimedia Commons;
      <a href="https://www.artic.edu/artworks/125577">“Fern Study”, Hatton Fern Album</a>, c. 1850, CC0, Art Institute of Chicago;
      <a href="https://commons.wikimedia.org/wiki/File:Nautilus_by_Edward_Weston.jpg">“Nautilus”</a>, Edward Weston, 1927, public domain, via Wikimedia Commons.`,
    ca: `© 2026 Izan Estor Quero. Làmines de domini públic:
      <a href="https://www.artic.edu/artworks/18642">“A Moth, Butterflies, and Bees”</a>, <a href="https://www.artic.edu/artworks/160091">“Five Butterflies and a Moth”</a> i <a href="https://www.artic.edu/artworks/18637">“Three Caterpillars, a Moth, and Four Butterflies”</a>, Wenceslaus Hollar, c. 1644, CC0, Art Institute of Chicago;
      <a href="https://commons.wikimedia.org/wiki/File:Studieblad_met_paddestoelen,_de_Amanita_Rubescens_en_de_Marasmius_Rotula,_RP-T-1944-82.jpg">“Studieblad met paddestoelen”</a>, Rijksmuseum, CC0, via Wikimedia Commons;
      <a href="https://commons.wikimedia.org/wiki/File:Mary_Vaux_Walcott_-_(Untitled-Study_of_Mushrooms)_-_1970.355.215_-_Smithsonian_American_Art_Museum.jpg">“Study of Mushrooms”</a>, Mary Vaux Walcott, domini públic, via Wikimedia Commons;
      <a href="https://www.artic.edu/artworks/125577">“Fern Study”, Hatton Fern Album</a>, c. 1850, CC0, Art Institute of Chicago;
      <a href="https://commons.wikimedia.org/wiki/File:Nautilus_by_Edward_Weston.jpg">“Nautilus”</a>, Edward Weston, 1927, domini públic, via Wikimedia Commons.`,
  };

  const en = {
    'meta.title': 'Izan Estor Quero — Portfolio',
    'meta.description': 'Izan Estor Quero, systems and networks technician and web development student in Tarragona. IT support, Linux servers, Active Directory and Cloudflare.',
    'lang.label': 'Language',
    'theme.label': 'Dark mode',
    'logo.label': 'Izan, back to the top',
    'nav.label': 'Main',
    'nav.work': 'Work',
    'nav.about': 'About',
    'nav.path': 'Timeline',
    'nav.contact': 'Contact',
    'hero.label': 'Izan Estor Quero, systems technician and web development student',
    'hero.lede': 'Systems and networks technician, web development student. I look after what you can’t see so that everything else works.',
    'hero.cta': 'See the work',
    'hero.write': 'Write to me',
    'hero.caption': 'Butterflies and moths engraved by Wenceslaus Hollar, 1644.',
    'about.title': 'About me',
    'about.statement': 'I care about what holds things up: the server nobody sees, the network you only notice the day it fails.',
    'about.body1': `I’m a qualified Microcomputer Systems and Networks technician in my first year of Web Application Development at Institut Francesc Vidal i Barraquer. I’ve spent 550 hours solving incidents at a school, set up and secured servers with ${term('linux', 'LINUX APACHE SSH', 'Linux and Apache')}, and built domains with ${term('dominio', 'ACTIVE DIRECTORY SAMBA DOMAIN', 'Active Directory and Samba')}.`,
    'about.body2': `I enjoy the moment something invisible starts to work: a ${term('cloudflare', 'CLOUDFLARE TUNNEL ZERO TRUST SSL', 'Cloudflare')} tunnel that publishes a site without opening ports, a certificate that renews itself. Now I’m learning to build what sits on top, with ${term('web', 'JAVA HTML CSS', 'Java, HTML and CSS')}, without forgetting the first thing: ${term('entender', 'UNDERSTAND ASK DOUBT LISTEN', 'understand before you touch')}.`,
    'about.facts': `
          <div><dt>Now</dt><dd>First year of web development, looking for a role in IT support or systems</dd></div>
          <div><dt>Based in</dt><dd>Els Pallaresos, Tarragona</dd></div>
          <div><dt>Hours</dt><dd>Afternoon shift or part-time</dd></div>
          <div><dt>Languages</dt><dd>Catalan (C1) and Spanish native, English B1</dd></div>
        `,
    thought: 'What works goes unnoticed. That’s why I learned to care for what can’t be seen.',
    'work.title': 'Work',
    'p0.alt': 'Watercolour of mushrooms on moss by Mary Vaux Walcott, 1880',
    'p0.epi': 'Opening a site to the world without opening a single door.',
    'p0.desc': 'The new website of Institut Vidal i Barraquer, built as a team. I was in charge of the server and the infrastructure: Linux with Apache, MariaDB and PHP, WordPress Multisite with wildcard subdomains, published through Cloudflare Tunnel and protected with Zero Trust. I also wrote a plugin to sync posts between sites.',
    'p0.link': 'Visit fivebits.site',
    'p1.alt': 'Nautilus shell photographed by Edward Weston, 1927',
    'p1.name': 'One domain, two worlds',
    'p1.epi': 'Every folder is a decision about who may come in.',
    'p1.desc': 'A pair project integrating operating systems: an Active Directory and DNS domain on Windows Server 2022, Samba as a domain controller on Ubuntu Server, shared folders with restrictive permissions, NFS between Windows and Linux, printing with CUPS and centralised services with Zentyal.',
    'p2.alt': 'Cyanotype of a fern, around 1850',
    'p2.name': 'Support in the classroom',
    'p2.epi': 'Behind every incident there is someone waiting to get back to work.',
    'p2.desc': '550 hours of work placement as an IT technician at Escola Sant Salvador in Tarragona: hardware, software and network incidents for teachers and students, network configuration and upkeep of the classroom computers.',
    'p2.meta': 'IT support · Networks · Hardware · Office software',
    'p3.alt': 'Engraved plate with the Fibonacci spiral, a pentagram and the Pythagorean theorem',
    'p3.name': 'Mathematics notebook',
    'p3.epi': 'Mathematics isn’t memorised: it’s walked through.',
    'p3.desc': 'What I want to learn properly before an engineering degree: linear algebra, calculus and probability, the pieces artificial intelligence is made of. This frame is still filling up.',
    'p3.meta': 'Linear algebra · Calculus · Probability · In progress',
    'p4.alt': 'Cyanotype of a Bloch sphere and a two-qubit circuit',
    'p4.name': 'First qubits',
    'p4.epi': 'A qubit doesn’t choose until someone looks.',
    'p4.desc': 'My next project: understanding a qubit from scratch, from the Bloch sphere to a first circuit that entangles two qubits, and running it on a quantum simulator.',
    'p4.meta': 'Quantum computing · Qiskit · Next',
    cap0: 'Study of mushrooms, Mary Vaux Walcott, 1880. Like mycelium, infrastructure lives underground.',
    cap1: 'Nautilus, Edward Weston, 1927. Separate chambers, a single shell.',
    cap2: 'Fern cyanotype, Hatton album, c. 1850. What remains when something passes through light.',
    cap3: 'Plate I. The Fibonacci spiral and the golden ratio.',
    cap4: 'A qubit on its Bloch sphere, as a cyanotype.',
    'path.title': 'Timeline',
    'path.body': '“No one steps in the same river twice,” said Heraclitus. Nor does anyone live the same month twice: each red square is something I finished, and the stain is the present, which keeps on spreading.',
    'path.months': '<span>J</span><span>F</span><span>M</span><span>A</span><span>M</span><span>J</span><span>J</span><span>A</span><span>S</span><span>O</span><span>N</span><span>D</span>',
    'm0.time': 'Mar 2024', 'm0.text': 'Microsoft Office Specialist certification in Excel and Word.',
    'm1.time': 'Sep 2024', 'm1.text': 'I start the vocational course in Microcomputer Systems and Networks.',
    'm2.time': 'May 2025', 'm2.text': 'FiveBits begins. I take on the server and the infrastructure.',
    'm3.time': 'Apr 2026', 'm3.text': 'FiveBits, published and protected.',
    'm4.time': 'Jun 2026', 'm4.text': 'I finish SMX with 550 hours of IT support at Escola Sant Salvador.',
    'm5.time': 'Sep 2026', 'm5.text': 'I start DAW and join Carrefour as a shelf stocker.',
    'm6.time': 'Now', 'm6.text': 'Learning to build what sits on top of the infrastructure. And looking for where to do it.',
    'contact.title': 'Let’s talk',
    'contact.statement': 'I’m looking for a role in IT support or systems, afternoons or part-time. If you bring a hard question, even better: that’s where everything starts.',
    'contact.mail': 'Send an email',
    'contact.href': 'mailto:izestor.quero@gmail.com?subject=Hello%20Izan&body=Hi%20Izan%2C%20I%E2%80%99ve%20seen%20your%20portfolio%20and%E2%80%A6',
    'contact.cv': 'CV (PDF)',
    credits: credits.en,
    'def.close': 'Close the definition',
    'def.source': 'From Izan’s notebook',
  };

  const ca = {
    'meta.title': 'Izan Estor Quero — Portfolio',
    'meta.description': 'Izan Estor Quero, tècnic en sistemes i xarxes i estudiant de desenvolupament web a Tarragona. Suport IT, servidors Linux, Active Directory i Cloudflare.',
    'lang.label': 'Idioma',
    'theme.label': 'Mode fosc',
    'logo.label': 'Izan, tornar a l’inici',
    'nav.label': 'Principal',
    'nav.work': 'Treball',
    'nav.about': 'Sobre mi',
    'nav.path': 'Trajectòria',
    'nav.contact': 'Contacte',
    'hero.label': 'Izan Estor Quero, tècnic en sistemes i estudiant de desenvolupament web',
    'hero.lede': 'Tècnic en sistemes i xarxes, estudiant de desenvolupament web. Cuido el que no es veu perquè tota la resta funcioni.',
    'hero.cta': 'Veure la feina',
    'hero.write': 'Escriu-me',
    'hero.caption': 'Lepidòpters gravats per Wenceslaus Hollar, 1644.',
    'about.title': 'Sobre mi',
    'about.statement': 'M’interessa el que sosté les coses: el servidor que ningú no veu, la xarxa que només es nota el dia que falla.',
    'about.body1': `Sóc tècnic en Sistemes Microinformàtics i Xarxes i estudio primer de Desenvolupament d’Aplicacions Web a l’Institut Francesc Vidal i Barraquer. He passat 550 hores resolent incidències en un centre educatiu, he muntat i protegit servidors amb ${term('linux', 'LINUX APACHE SSH', 'Linux i Apache')} i he aixecat dominis amb ${term('dominio', 'ACTIVE DIRECTORY SAMBA DOMINI', 'Active Directory i Samba')}.`,
    'about.body2': `Gaudeixo del moment en què una cosa invisible comença a funcionar: un túnel de ${term('cloudflare', 'CLOUDFLARE TUNNEL ZERO TRUST SSL', 'Cloudflare')} que publica un lloc sense obrir ports, un certificat que es renova sol. Ara aprenc a construir el que va a sobre, amb ${term('web', 'JAVA HTML CSS', 'Java, HTML i CSS')}, sense oblidar el primer: ${term('entender', 'ENTENDRE PREGUNTAR DUBTAR ESCOLTAR', 'entendre abans de tocar')}.`,
    'about.facts': `
          <div><dt>Ara</dt><dd>Primer de DAW i buscant feina de suport IT o sistemes</dd></div>
          <div><dt>Base</dt><dd>Els Pallaresos, Tarragona</dd></div>
          <div><dt>Horari</dt><dd>Torn de tarda o mitja jornada</dd></div>
          <div><dt>Idiomes</dt><dd>Català (C1) i castellà natius, anglès B1</dd></div>
        `,
    thought: 'El que funciona no es nota. Per això vaig aprendre a cuidar el que no es veu.',
    'work.title': 'Treball',
    'p0.alt': 'Aquarel·la de bolets sobre molsa de Mary Vaux Walcott, 1880',
    'p0.epi': 'Obrir un lloc al món sense obrir ni una sola porta.',
    'p0.desc': 'El nou portal web de l’Institut Vidal i Barraquer, fet en equip. Em vaig encarregar del servidor i la infraestructura: Linux amb Apache, MariaDB i PHP, WordPress Multisite amb subdominis comodí, publicat amb Cloudflare Tunnel i protegit amb Zero Trust. També vaig escriure un plugin per sincronitzar entrades entre llocs.',
    'p0.link': 'Visita fivebits.site',
    'p1.alt': 'Petxina de nàutil fotografiada per Edward Weston, 1927',
    'p1.name': 'Un domini, dos mons',
    'p1.epi': 'Cada carpeta és una decisió sobre qui hi pot entrar.',
    'p1.desc': 'Projecte en parella d’integració de sistemes operatius: domini amb Active Directory i DNS a Windows Server 2022, Samba com a controlador a Ubuntu Server, carpetes compartides amb permisos restrictius, NFS entre Windows i Linux, impressió amb CUPS i serveis centralitzats amb Zentyal.',
    'p2.alt': 'Cianotípia d’una falguera, cap al 1850',
    'p2.name': 'Suport a l’aula',
    'p2.epi': 'Darrere de cada incidència hi ha algú esperant per poder treballar.',
    'p2.desc': '550 hores de pràctiques com a tècnic informàtic a l’Escola Sant Salvador de Tarragona: incidències de maquinari, programari i xarxa del professorat i l’alumnat, configuració de xarxa i manteniment dels equips de les aules.',
    'p2.meta': 'Suport IT · Xarxes · Maquinari · Ofimàtica',
    'p3.alt': 'Làmina gravada amb l’espiral de Fibonacci, un pentagrama i el teorema de Pitàgores',
    'p3.name': 'Quadern de matemàtiques',
    'p3.epi': 'Les matemàtiques no es memoritzen: es recorren.',
    'p3.desc': 'El que vull aprendre a fons abans d’una enginyeria: àlgebra lineal, càlcul i probabilitat, les peces amb què està feta la intel·ligència artificial. Aquest quadre encara s’està omplint.',
    'p3.meta': 'Àlgebra lineal · Càlcul · Probabilitat · En curs',
    'p4.alt': 'Cianotípia d’una esfera de Bloch i un circuit de dos qúbits',
    'p4.name': 'Primers qúbits',
    'p4.epi': 'Un qúbit no tria fins que algú el mira.',
    'p4.desc': 'El meu proper projecte: entendre un qúbit des de zero, de l’esfera de Bloch a un primer circuit que entrellaci dos qúbits, i executar-lo en un simulador quàntic.',
    'p4.meta': 'Computació quàntica · Qiskit · El següent',
    cap0: 'Estudi de bolets, Mary Vaux Walcott, 1880. Com el miceli, la infraestructura viu sota terra.',
    cap1: 'Nàutil, Edward Weston, 1927. Cambres separades, una sola petxina.',
    cap2: 'Cianotípia de falguera, àlbum Hatton, c. 1850. El que queda quan una cosa passa per la llum.',
    cap3: 'Làm. I. L’espiral de Fibonacci i la proporció àuria.',
    cap4: 'Un qúbit a la seva esfera de Bloch, en cianotípia.',
    'path.title': 'Trajectòria',
    'path.body': '«Ningú no es banya dues vegades al mateix riu», deia Heràclit. Tampoc no es viu dues vegades el mateix mes: cada quadre vermell és una cosa que vaig acabar, i la taca és el present, que no para d’estendre’s.',
    'path.months': '<span>G</span><span>F</span><span>M</span><span>A</span><span>M</span><span>J</span><span>J</span><span>A</span><span>S</span><span>O</span><span>N</span><span>D</span>',
    'm0.time': 'Març 2024', 'm0.text': 'Certificació Microsoft Office Specialist en Excel i Word.',
    'm1.time': 'Set. 2024', 'm1.text': 'Començo el grau mitjà de Sistemes Microinformàtics i Xarxes.',
    'm2.time': 'Maig 2025', 'm2.text': 'Arrenca FiveBits. Em quedo el servidor i la infraestructura.',
    'm3.time': 'Abr. 2026', 'm3.text': 'FiveBits, publicat i protegit.',
    'm4.time': 'Juny 2026', 'm4.text': 'Acabo SMX amb 550 hores de suport IT a l’Escola Sant Salvador.',
    'm5.time': 'Set. 2026', 'm5.text': 'Començo DAW i entro com a reposador a Carrefour.',
    'm6.time': 'Ara', 'm6.text': 'Aprenc a construir el que va a sobre de la infraestructura. I busco on fer-ho.',
    'contact.title': 'Parlem',
    'contact.statement': 'Busco feina de suport IT o sistemes, de tarda o a mitja jornada. Si portes una pregunta difícil, millor: és on comença tot.',
    'contact.mail': 'Escriure un correu',
    'contact.href': 'mailto:izestor.quero@gmail.com?subject=Hola%20Izan&body=Hola%20Izan%2C%20he%20vist%20el%20teu%20portfolio%20i%E2%80%A6',
    'contact.cv': 'CV en PDF',
    credits: credits.ca,
    'def.close': 'Tanca la definició',
    'def.source': 'Del quadern de l’Izan',
  };

  // the head of words: the tools stay, the verbs and nouns change language
  const tools = 'LINUX DEBIAN UBUNTU SSH APACHE SAMBA NFS WINDOWS SERVER ACTIVE DIRECTORY DOCKER DNS CLOUDFLARE TUNNEL ZERO TRUST SSL CERTBOT REDIS WORDPRESS MARIADB PHP JAVA HTML CSS CUPS ZENTYAL HARDWARE';
  const vocab = {
    en: tools + ' NETWORK SUPPORT BACKUPS PERMISSIONS DOMAIN NODE PORT DOOR KEY ASK LISTEN DOUBT UNDERSTAND CARE HOLD WAIT OBSERVE NAME LEARN ORDER CHAOS ROOT SILENCE TIME CALM BRIDGE PATH RIVER IDEA REASON',
    ca: tools + ' XARXA SUPORT CÒPIES PERMISOS DOMINI NODE PORT PORTA CLAU PREGUNTAR ESCOLTAR DUBTAR ENTENDRE CUIDAR SOSTENIR ESPERAR OBSERVAR ANOMENAR APRENDRE ORDRE CAOS ARREL SILENCI TEMPS CALMA PONT CAMÍ RIU IDEA RAÓ',
  };

  // dictionary cards: [word, pronunciation, grammar (etymology), sense, figurative sense]
  const defs = {
    en: {
      linux: [
        ['Linux', '/ˈlɪn.ʊks/', '(From Linus Torvalds, its creator, and Unix). n. Comput.', 'Free operating-system kernel written in 1991 and improved ever since by thousands of people who have never met. Most of the world’s servers run on it.', 'Proof that something made by many can be sturdier than something made by one.'],
        ['Apache', '/əˈpætʃ.i/', 'n. Comput.', 'Open-source web server that answers whoever knocks at a site’s door and hands over the page they asked for.', null],
      ],
      dominio: [
        ['Active Directory', '/ˈæk.tɪv daɪˈrek.tə.ri/', 'n. Comput.', 'Microsoft’s directory service that keeps track of who is who on a network: users, computers, groups and what each of them may open.', 'An office’s civil registry.'],
        ['Samba', '/ˈsæm.bə/', 'n. Comput.', 'Free software that teaches Linux to speak the language of Windows networks, to the point of running a whole domain.', 'An understanding between two worlds that look nothing alike. ‖ Also, a dance.'],
      ],
      cloudflare: [
        ['Cloudflare', '/ˈklaʊd.fleə/', '(From cloud and flare). Comput.', 'A network spread across the planet that stands between a site and its visitors, so it arrives sooner and arrives safe.', null],
        ['tunnel', '/ˈtʌn.əl/', 'n. Comput.', 'A connection that goes out from inside the server to the network, so the site is published without opening a single port.', 'A way of being present without leaving the door open.'],
      ],
      web: [
        ['Java', '/ˈdʒɑː.və/', '(After the island of Java, where the coffee came from). n. Comput.', 'Programming language born in 1995 with a promise: write once, run anywhere.', null],
        ['HTML', '/ˌeɪtʃ.tiː.emˈel/', '(Abbr. of HyperText Markup Language). n. Comput.', 'Language that gives a page its structure: it says what each thing is.', null],
        ['CSS', '/ˌsiː.esˈes/', '(Abbr. of Cascading Style Sheets). n. Comput.', 'Style sheets that say how each thing looks.', 'The first thing you notice and the last thing you finish.'],
      ],
      entender: [
        ['understand', '/ˌʌn.dəˈstænd/', '(From Old English understandan, “to stand among”). v.', 'To come to see how something works on the inside, not just what it does on the outside.', null],
        ['understand before you touch', '/ˌʌn.dəˈstænd bɪˈfɔː juː tʌtʃ/', 'phr.', 'The habit of someone who reads the logs before rebooting, asks before assuming and listens to the fault before fixing it.', 'Applied patience.'],
      ],
    },
    ca: {
      linux: [
        ['Linux', '/ˈli.nuks/', '(De Linus Torvalds, el seu creador, i Unix). m. Inform.', 'Nucli de sistema operatiu lliure, escrit el 1991 i millorat des d’aleshores per milers de persones que no es coneixen. Hi funcionen la majoria dels servidors del món.', 'Prova que una cosa feta entre molts pot ser més sòlida que una cosa feta per un de sol.'],
        ['Apache', '/əˈpa.tʃə/', 'm. Inform.', 'Servidor web de codi obert que atén qui truca a la porta d’un lloc i li lliura la pàgina que ha demanat.', null],
      ],
      dominio: [
        ['Active Directory', '/ˈæk.tɪv daɪˈrek.tə.ri/', '(De l’angl. «directori actiu»). m. Inform.', 'Servei de Microsoft que guarda qui és qui en una xarxa: usuaris, equips, grups i el que cadascú pot obrir.', 'El registre civil d’una oficina.'],
        ['Samba', '/ˈsam.bə/', 'f. Inform.', 'Programa lliure que ensenya Linux a parlar l’idioma de les xarxes de Windows, fins a poder governar un domini sencer.', 'Entesa entre dos mons que no s’assemblen. ‖ També, ball.'],
      ],
      cloudflare: [
        ['Cloudflare', '/ˈklaʊd.fleə/', '(De l’angl. cloud «núvol» i flare «esclat de llum»). Inform.', 'Xarxa repartida per tot el planeta que s’interposa entre un lloc i qui el visita perquè arribi abans i arribi segur.', null],
        ['túnel', '/ˈtu.nəl/', 'm. Inform.', 'Connexió que surt des de dins del servidor cap a la xarxa, de manera que el lloc es publica sense obrir ni un sol port.', 'Manera de ser present sense deixar la porta oberta.'],
      ],
      web: [
        ['Java', '/ˈdʒa.və/', '(Per l’illa de Java, d’on venia el cafè). m. Inform.', 'Llenguatge de programació nascut el 1995 amb una promesa: escriure una vegada i executar a qualsevol lloc.', null],
        ['HTML', '/ak ˈte ˈe.mə ˈe.lə/', '(Sigla de l’angl. HyperText Markup Language). m. Inform.', 'Llenguatge que dona estructura a una pàgina: diu què és cada cosa.', null],
        ['CSS', '/se ˈe.sə ˈe.sə/', '(Sigla de l’angl. Cascading Style Sheets). m. Inform.', 'Fulls d’estil que diuen com es veu cada cosa.', 'El primer que es nota i l’últim que s’acaba.'],
      ],
      entender: [
        ['entendre', '/ənˈten.dɾə/', '(Del llatí intendĕre «dirigir l’atenció cap a alguna cosa»). v. tr.', 'Arribar a veure com funciona una cosa per dins, i no només què fa per fora.', null],
        ['entendre abans de tocar', '/ənˈten.dɾə əˈβanz ðə tuˈka/', 'loc.', 'Costum de qui llegeix els registres abans de reiniciar, pregunta abans de suposar i escolta l’avaria abans d’arreglar-la.', 'Paciència aplicada.'],
      ],
    },
  };

  window.I18N = { en, ca, vocab, defs };
})();
