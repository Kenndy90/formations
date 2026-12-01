/* Formation Réseaux pour débutant — une vidéo par chapitre.
   Format des vidéos courtes : un défi chronométré, un objet du quotidien qui se transforme,
   des cycles « Problème → Alors tu ajoutes… → C'est le [vrai nom] », un lien avec ta vie, puis « Bravo » et le schéma final numéroté.
   Chaque vidéo résume toute la page du chapitre. Les *mots entre astérisques* s'allument en jaune dans le sous-titre. */
(function () {
  const { define, video } = window.Kit;
  const TAG = 'Vidéo du chapitre';
  // petits raccourcis pour décrire les dessins
  const B = (x, y, w, h, label, o) => Object.assign({ t: 'box', x, y, w, h, label }, o || {});
  const T = (x, y, c, o) => Object.assign({ t: 'txt', x, y, c }, o || {});
  const M = (x, y, c, o) => Object.assign({ t: 'txt', x, y, c, cls: 's-txt-m' }, o || {});
  const L = (x1, y1, x2, y2, o) => Object.assign({ t: 'line', x1, y1, x2, y2 }, o || {});
  const E = (c, x, y, size, o) => Object.assign({ t: 'emoji', c, x, y, size }, o || {});
  const P = (path, label, o) => Object.assign({ t: 'pkt', path, label }, o || {});
  const X = (x, y, id) => ({ t: 'x', x, y, id });
  const OK = (x, y) => ({ t: 'ok', x, y });
  const D = (...ids) => ids.map(id => ({ t: 'del', id }));
  const S = (x, y, items) => ({ t: 'steps', x, y, items });
  const WV = (x, y, w, bits) => ({ t: 'wave', x, y, w, bits });
  const vid = (name, titre, chute, scenes) => define(name, { titre: 'Tout le chapitre en une courte vidéo', tag: TAG, init(body, ctx) { video(body, ctx, { titre, chute, scenes, audio: 'formations/reseaux/audio/' + name + '/', durees: (window.VOIX || {})[name] }); } });

  /* ===== Chapitre 0 ===== */
  vid('video-ch00', 'Si tu passes un petit mot à ton voisin, t\'as un réseau.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : comprendre ce qu\'est un réseau. On part d\'un *petit mot* qu\'on fait passer en classe.',
      add: [E('🧑', 120, 175, 54, { id: 'a' }), E('🧑', 300, 175, 54, { id: 'b' }), P([[150, 150], [270, 150]], 'Salut', { stay: true, id: 'mot' })] },
    { k: 'probleme', dit: 'Problème : ton ami est parti dans une *autre ville*. Le petit mot ne peut plus passer de main en main.',
      add: [...D('b', 'mot'), E('🧑', 540, 175, 54, { id: 'c' }), L(160, 155, 500, 155, { dash: '6 6', id: 'd' }), X(330, 155, 'd'), M(120, 215, 'Abidjan', { id: 'v1' }), M(540, 215, 'Paris', { id: 'v2' })] },
    { k: 'solution', dit: 'Alors tu relies vos deux machines par un *fil*. Le message passe tout seul, en une seconde.',
      add: [...D('a', 'c', 'd', 'v1', 'v2'), B(70, 130, 100, 50, 'Machine 1'), B(470, 130, 100, 50, 'Machine 2'), L(170, 155, 470, 155), P([[175, 140], [465, 140]], 'Salut')] },
    { k: 'nom', dit: 'Des *machines*, un *chemin*, et des *règles* communes pour se comprendre. C\'est un *réseau*.',
      add: [M(120, 205, '① des machines'), M(320, 145, '② un chemin'), M(320, 185, '③ des règles (protocoles)'), T(320, 260, '= un réseau', { bold: true, size: 20 })] },
    { k: 'probleme', dit: 'Problème : vous n\'êtes pas deux. Vous êtes des *milliards*, partout dans le monde.',
      add: [{ t: 'del', id: '__all' }, ...[[60, 60], [200, 40], [470, 50], [590, 90], [580, 220], [430, 250], [210, 250], [60, 220]].map(([x, y]) => E('💻', x, y + 20, 26))] },
    { k: 'nom', dit: 'Alors on relie les petits réseaux entre eux. Un réseau de réseaux : c\'est *Internet*.',
      add: [...[[60, 60], [200, 40], [470, 50], [590, 90], [580, 220], [430, 250], [210, 250], [60, 220]].map(([x, y]) => L(x, y + 10, 320, 150, { cls: 's-accent', w: 1.5 })), B(255, 125, 130, 50, 'Internet', { acc: true })] },
    { k: 'vecu', dit: 'Voilà pourquoi ton message WhatsApp arrive à Paris en *moins d\'une seconde*.' },
    { k: 'nom', dit: '*Quoi* : partager. *Qui* : tout le monde, et toi pour le faire marcher. *Où* : de ta maison au monde. *Quand* : depuis mille neuf cent soixante-neuf. *Pourquoi* : ne plus se déplacer.',
      add: [{ t: 'del', id: '__all' }, S(150, 70, ['Quoi : partager une information', 'Qui : tout le monde… et toi pour le réparer', 'Où : maison (LAN), entreprise, monde (Internet)', 'Quand : 1969 ARPANET, 1983 Internet, 1991 le Web', 'Pourquoi : ne plus se déplacer, partager'])] },
    { k: 'bravo', dit: 'Bravo, tu sais à quoi sert un réseau. Dans ce chapitre, tu vas voir chaque question en détail, et la carte de tout le cours.' }
  ]);

  /* ===== Chapitre 1 ===== */
  vid('video-ch01', 'Si tu fais clignoter une lampe torche, t\'as un câble réseau.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : envoyer « Salut » d\'un ordinateur à l\'autre. On part d\'une *lampe torche*.',
      add: [E('🔦', 320, 90, 50), B(40, 120, 100, 54, 'PC d\'Awa'), B(500, 120, 100, 54, 'PC de Moussa'), L(140, 147, 500, 147, { id: 'cable' })] },
    { k: 'probleme', dit: 'Problème : ton ordinateur ne comprend pas les lettres. À l\'intérieur, il n\'y a que des interrupteurs, *allumés* ou *éteints*.',
      add: [T(90, 205, 'S ?', { size: 22, bold: true, id: 'sq' }), X(130, 200)] },
    { k: 'solution', dit: 'Alors chaque lettre reçoit un numéro, écrit avec des zéros et des uns. Ce sont des *bits*. Huit bits font un *octet*.',
      add: [...D('sq'), M(90, 205, 'S → 83 → 01010011', { cls: 's-mono' })] },
    { k: 'vecu', dit: 'Dans ton PC, le *clavier* envoie la touche, le *processeur* la traduit, la *mémoire vive* la garde, et la *carte réseau* l\'envoie.',
      add: [M(320, 250, 'clavier → processeur → mémoire vive → carte réseau', { bold: true })] },
    { k: 'probleme', dit: 'Problème : un bit, c\'est une idée. Il ne peut pas voyager tout seul dans un fil.' },
    { k: 'solution', dit: 'Alors tu fais comme la lampe torche : allumé pour un, éteint pour zéro. C\'est un *signal*.',
      add: [WV(170, 120, 300, '01010011')] },
    { k: 'nom', dit: 'Dans le *cuivre*, c\'est du courant. Dans la *fibre*, de la lumière. En *Wi-Fi*, une onde radio.',
      add: [M(320, 175, 'cuivre : courant · fibre : lumière · Wi-Fi : onde')] },
    { k: 'probleme', dit: 'Problème : un parasite peut changer un zéro en un. Alors tu ajoutes un *bit de contrôle* qui révèle l\'erreur.',
      add: [P([[170, 147], [470, 147]], '0→1 ?', { bad: true }), M(320, 100, 'bit de parité, CRC')] },
    { k: 'nom', dit: 'La vitesse se compte en *bits par seconde* : c\'est le *débit*. Un gigabit, c\'est un milliard de bits par seconde.',
      add: [M(560, 100, '1 Gbit/s', { bold: true })] },
    { k: 'bravo', dit: 'Bravo, tu viens de faire passer un message : des bits, un signal, un câble, et le chemin inverse. Mais à dix machines, comment fait-on ?',
      add: [{ t: 'del', id: '__all' }, S(150, 80, ['information → bits (0 et 1)', 'bits → signal (courant, lumière, onde)', 'le signal voyage sur le support', 'de l\'autre côté : signal → bits → information'])] }
  ]);

  /* ===== Chapitre 2 ===== */
  const pcs2 = [[80, 60], [80, 240], [560, 60], [560, 240], [320, 40], [320, 260]];
  vid('video-ch02', 'Si tu poses une multiprise au milieu du bureau, t\'as un switch.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : relier tout un bureau. On part d\'une *multiprise*.',
      add: [E('🔌', 590, 290, 34), ...pcs2.map(([x, y], i) => B(x - 32, y - 16, 64, 32, 'PC ' + 'ABCDEF'[i]))] },
    { k: 'probleme', dit: 'Problème : relier chacun à chacun. Avec dix ordinateurs, il faut *quarante-cinq câbles*.',
      add: [...pcs2.flatMap((a, i) => pcs2.slice(i + 1).map(b => L(a[0], a[1], b[0], b[1], { cls: 's-sig-stroke', w: 1, id: 'mesh' }))), M(320, 150, '10 PC = 45 câbles', { id: 'mesh', bold: true })] },
    { k: 'solution', dit: 'Alors tu branches tout le monde sur une boîte au centre. Un câble par machine. C\'est l\'*étoile*.',
      add: [...D('mesh'), ...pcs2.map(([x, y]) => L(x, y, 320, 150, { cls: 's-accent' })), ...pcs2.map(([x, y], i) => B(x - 32, y - 16, 64, 32, 'PC ' + 'ABCDEF'[i])), B(270, 132, 100, 36, 'boîte', { acc: true, id: 'boite' })] },
    { k: 'probleme', dit: 'Problème : la première boîte, le *hub*, recopie tout, partout. Deux messages en même temps se cognent : *collision*.',
      add: [P([[80, 60], [320, 150]], 'A→B'), P([[560, 240], [320, 150]], 'D→C'), X(320, 112, 'col')] },
    { k: 'solution', dit: 'Alors chaque carte réseau reçoit un nom unique, gravé à l\'usine : l\'*adresse MAC*.',
      add: [M(80, 92, '3C:52:82:1A:9F:04', { cls: 's-mono', size: 9 })] },
    { k: 'nom', dit: 'Le message part dans une enveloppe qui porte les deux adresses, destinataire et expéditeur : la *trame*.',
      add: [M(160, 200, 'trame = [MAC dest | MAC source | données | contrôle]', { anchor: 'start' })] },
    { k: 'nom', dit: 'La boîte lit l\'expéditeur, note sur quel port il est, et n\'envoie qu\'au bon destinataire. C\'est le *switch*.',
      add: [...D('boite', 'col'), B(270, 132, 100, 36, 'SWITCH', { acc: true }), P([[80, 60], [320, 150], [560, 60]], 'A→C')] },
    { k: 'vecu', dit: 'Ton téléphone, lui, n\'a pas de câble : il parle par ondes radio à une borne *Wi-Fi*.',
      add: [E('📶', 450, 160, 28), E('📱', 500, 160, 28)] },
    { k: 'bravo', dit: 'Bravo, tu viens de construire un réseau local. Mais l\'adresse MAC ne dit pas *où* est une machine. Comment sortir du bâtiment ?' }
  ]);

  /* ===== Chapitre 3 ===== */
  vid('video-ch03', 'Si tu écris une adresse postale sur l\'enveloppe, t\'as une adresse IP.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : envoyer un message à l\'autre bout du monde. On part d\'une *lettre*.',
      add: [E('✉️', 590, 290, 34), B(30, 110, 110, 56, 'Ton PC'), B(500, 110, 110, 56, 'Serveur\nà Paris')] },
    { k: 'probleme', dit: 'Problème : l\'adresse MAC dit *qui* tu es, pas *où* tu es. Comme un prénom sans adresse.',
      add: [T(85, 200, 'MAC : qui ?', { id: 'q' }), X(320, 138, 'q')] },
    { k: 'nom', dit: 'Alors tu ajoutes une adresse par lieu, avec une rue et un numéro : l\'*adresse IP*.',
      add: [...D('q'), T(85, 200, '192.168.1 . 25', { cls: 's-mono', bold: true }), M(60, 220, 'rue'), M(118, 220, 'n°')] },
    { k: 'nom', dit: 'Où finit la rue ? C\'est le *masque* qui le dit. Slash vingt-quatre : les trois premiers nombres.',
      add: [M(85, 245, 'masque /24')] },
    { k: 'probleme', dit: 'Problème : le serveur n\'est pas dans ta rue.', add: [X(320, 138, 'r')] },
    { k: 'solution', dit: 'Alors tu confies le message à la porte de sortie de ta rue : la *passerelle*. C\'est un *routeur*.',
      add: [...D('r'), B(200, 115, 80, 46, 'Routeur', { acc: true }), L(140, 138, 200, 138)] },
    { k: 'solution', dit: 'Pour trouver la MAC du routeur, ton PC demande à tous : qui a cette adresse IP ? C\'est *ARP*.',
      add: [P([[140, 128], [200, 128]], 'qui a .1 ?')] },
    { k: 'nom', dit: 'Chaque routeur regarde sa *table de routage* et passe le paquet au suivant, de saut en saut.',
      add: [B(330, 115, 70, 46, 'R', { acc: true }), B(420, 70, 60, 40, 'R', { acc: true }), L(280, 138, 330, 138), L(400, 130, 420, 95), L(480, 90, 500, 125), P([[280, 128], [330, 128], [420, 90], [500, 120]], 'paquet')] },
    { k: 'probleme', dit: 'Problème : il n\'y a pas assez d\'adresses pour tout le monde. Alors ta box partage la sienne : c\'est la *NAT*. Et la vraie solution, ce sont des adresses plus longues : *IPv6*.',
      add: [M(240, 200, 'adresses privées → box (NAT) → adresse publique'), M(240, 222, 'IPv6 : 2001:db8::25')] },
    { k: 'bravo', dit: 'Bravo, ton message traverse le monde. Les adresses IP ne changent pas en route, les MAC changent à chaque rue. Mais sur l\'autre machine, à quel programme le remettre ?',
      add: [{ t: 'del', id: '__all' }, S(150, 70, ['adresse IP = rue + numéro', 'masque : chez moi ou ailleurs ?', 'ailleurs → passerelle (routeur)', 'ARP trouve la MAC', 'table de routage, saut par saut'])] }
  ]);

  /* ===== Chapitre 4 ===== */
  vid('video-ch04', 'Si tu ajoutes un numéro d\'appartement, t\'as un port.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : livrer le message au bon programme, sans rien perdre. On part d\'un *immeuble*.',
      add: [E('🏢', 590, 290, 34), B(360, 40, 250, 200, '', { id: 'imm' }), M(485, 60, 'Serveur 10.0.40.20')] },
    { k: 'probleme', dit: 'Problème : sur cette machine, plein de programmes attendent des messages. À qui remettre celui-ci ?',
      add: [B(380, 80, 100, 40, 'Web'), B(490, 80, 100, 40, 'Courriel'), B(380, 140, 100, 40, 'DNS'), B(490, 140, 100, 40, 'SSH'), T(150, 120, 'message ?', { bold: true, id: 'q' })] },
    { k: 'nom', dit: 'Alors chaque programme a son numéro d\'appartement : le *port*. Quatre cent quarante-trois pour le web sécurisé.',
      add: [...D('q'), M(430, 133, '443'), M(540, 133, '25'), M(430, 193, '53'), M(540, 193, '22'), P([[60, 100], [430, 100]], '→ :443')] },
    { k: 'probleme', dit: 'Problème : en route, des morceaux se perdent, ou arrivent dans le désordre.',
      add: [P([[60, 220], [200, 220]], 'morceau 2', { bad: true }), X(215, 220)] },
    { k: 'solution', dit: 'Alors tu numérotes chaque morceau, et l\'autre confirme ce qu\'il a reçu. Ce qui manque est renvoyé.',
      add: [M(170, 260, '1 ✓  2 ✕ → renvoyé ✓  3 ✓')] },
    { k: 'nom', dit: 'C\'est *TCP*. Il commence toujours par une poignée de main : *SYN*, *SYN-ACK*, *ACK*.',
      add: [M(170, 170, 'SYN → ← SYN-ACK  ACK →', { cls: 's-mono' })] },
    { k: 'probleme', dit: 'Problème : pour un appel vidéo, attendre un renvoi, c\'est trop lent. Alors tu envoies sans confirmation : c\'est *UDP*.',
      add: [E('📞', 60, 60, 26)] },
    { k: 'nom', dit: 'Chaque étape ajoute son enveloppe autour de la précédente : données, segment, paquet, trame, bits. C\'est le *modèle en couches*.',
      add: [{ t: 'del', id: '__all' }, ...['Application : les données', 'Transport : segment + port', 'Réseau : paquet + IP', 'Liaison : trame + MAC', 'Physique : bits → signal'].map((l, i) => B(150 + i * 12, 40 + i * 46, 340 - i * 24, 38, l, { acc: i % 2 === 0 }))] },
    { k: 'bravo', dit: 'Bravo, tu viens de construire les couches d\'un réseau. Mais qui a envie de taper des adresses en chiffres ? Rendons tout ça facile.' }
  ]);

  /* ===== Chapitre 5 ===== */
  vid('video-ch05', 'Si tu poses un accueil à l\'entrée, t\'as les services réseau.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : rendre le réseau facile à utiliser. On part de l\'*accueil d\'un hôtel*.',
      add: [E('🛎️', 590, 290, 34), B(40, 110, 110, 56, 'Nouveau PC')] },
    { k: 'probleme', dit: 'Problème : configurer chaque machine à la main, adresse, masque, passerelle, c\'est long, et on se trompe.',
      add: [M(95, 200, 'IP ? masque ? passerelle ?', { id: 'q' })] },
    { k: 'nom', dit: 'Alors un accueil distribue les adresses à chaque arrivant. C\'est le *DHCP* : Discover, Offer, Request, Ack.',
      add: [...D('q'), B(250, 110, 120, 56, 'Serveur DHCP', { acc: true }), P([[150, 125], [250, 125]], 'Discover'), P([[250, 150], [150, 150]], 'Offer'), P([[150, 125], [250, 125]], 'Request'), P([[250, 150], [150, 150]], 'Ack'), M(95, 200, '192.168.1.42 /24 ✓')] },
    { k: 'vecu', dit: 'Voilà pourquoi ton téléphone a Internet dès que tu tapes le mot de passe Wi-Fi. Et si tu vois une adresse en *cent soixante-neuf, deux cent cinquante-quatre*, c\'est que l\'accueil n\'a pas répondu.' },
    { k: 'probleme', dit: 'Problème : personne ne retient des numéros comme cent quarante-deux, deux cent cinquante, soixante-quinze, deux cent trente-huit.',
      add: [M(320, 60, '142.250.75.238 ?', { cls: 's-mono' })] },
    { k: 'nom', dit: 'Alors un annuaire traduit les noms en adresses. C\'est le *DNS*.',
      add: [B(430, 110, 120, 56, 'Serveur DNS', { acc: true }), P([[150, 110], [430, 110]], 'google.fr ?'), P([[430, 160], [150, 160]], '142.250.75.238')] },
    { k: 'nom', dit: 'Le navigateur demande une page, le serveur répond : c\'est *HTTP*. Deux cents, c\'est OK. Quatre cent quatre, page introuvable.',
      add: [M(320, 240, 'HTTP : requête → réponse 200 OK / 404')] },
    { k: 'nom', dit: 'Pour le courriel : *SMTP* pour envoyer, *IMAP* pour lire. Pour les fichiers de l\'entreprise : *SMB*.',
      add: [M(320, 265, 'SMTP envoyer · IMAP lire · SMB fichiers')] },
    { k: 'bravo', dit: 'Bravo, ton réseau est simple à utiliser. Mais tout ça passe par des chemins qui ne t\'appartiennent pas. Et si quelqu\'un écoutait ?',
      add: [{ t: 'del', id: '__all' }, S(140, 80, ['DHCP donne l\'adresse', 'DNS traduit le nom', 'TCP ouvre la connexion', 'HTTPS chiffre, HTTP demande la page', 'le serveur répond 200 OK'])] }
  ]);

  /* ===== Chapitre 6 ===== */
  vid('video-ch06', 'Si tu mets un gardien et un cadenas, t\'as un réseau sécurisé.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : protéger un réseau. On part d\'une *maison* qu\'on veut fermer à clé.',
      add: [E('🏠', 590, 290, 34), B(40, 110, 100, 54, 'Ton PC'), B(500, 110, 100, 54, 'Banque'), L(140, 137, 500, 137)] },
    { k: 'probleme', dit: 'Problème : sur le Wi-Fi d\'un café, un intrus peut *lire* tes messages au passage.',
      add: [E('🕵️', 320, 230, 34), L(320, 205, 320, 140, { cls: 's-bad-stroke', dash: '4 3' }), P([[145, 125], [495, 125]], 'motdepasse')] },
    { k: 'nom', dit: 'Alors tu brouilles le message avec une clé secrète : c\'est le *chiffrement*. C\'est le S de *HTTPS*.',
      add: [E('🔒', 320, 105, 26), P([[145, 125], [495, 125]], 'x9#Qv!2k')] },
    { k: 'probleme', dit: 'Problème : un faux site se fait passer pour ta banque.' },
    { k: 'nom', dit: 'Alors le vrai site montre sa carte d\'identité : le *certificat*. Et toi, tu prouves qui tu es avec la *double authentification*.',
      add: [M(550, 185, 'certificat ✓'), M(90, 185, 'mot de passe + téléphone')] },
    { k: 'solution', dit: 'Problème : des inconnus frappent à toutes les portes. Alors un gardien filtre l\'entrée, avec une liste de règles : le *pare-feu*.',
      add: [B(395, 95, 40, 84, 'PF', { acc: true })] },
    { k: 'solution', dit: 'Pour qu\'un intrus entré ne visite pas tout, tu sépares les pièces : les *VLAN*, et une zone à part pour le site web, la *DMZ*.' },
    { k: 'solution', dit: 'Pour travailler de loin, un tunnel chiffré jusqu\'au bureau : le *VPN*. Et le Wi-Fi se protège en *WPA3*.',
      add: [L(140, 160, 500, 160, { cls: 's-accent', w: 6 }), M(320, 180, 'tunnel VPN')] },
    { k: 'bravo', dit: 'Bravo, ton réseau est protégé. Maintenant, assemblons toutes ces pièces pour une vraie entreprise.',
      add: [{ t: 'del', id: '__all' }, S(150, 60, ['écoute → chiffrement (HTTPS, VPN)', 'faux site → certificat', 'mot de passe volé → double authentification', 'intrusion → pare-feu', 'propagation → VLAN, DMZ', 'Wi-Fi → WPA2/WPA3 Entreprise'])] }
  ]);

  /* ===== Chapitre 7 ===== */
  vid('video-ch07', 'Si tu dessines le plan de la maison, t\'as un réseau d\'entreprise.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : organiser le réseau d\'une entreprise de deux cents personnes. On part d\'un *plan d\'architecte*.',
      add: [E('📐', 590, 290, 34)] },
    { k: 'probleme', dit: 'Problème : un réseau qu\'on ne peut pas dessiner, on ne peut pas le réparer.' },
    { k: 'solution', dit: 'Alors tu dessines : Internet, le *pare-feu*, le switch de *cœur*, et un switch par *étage*.',
      add: [B(270, 20, 100, 30, 'Internet'), L(320, 50, 320, 70), B(265, 70, 110, 30, 'Pare-feu', { acc: true }), L(320, 100, 320, 120), B(255, 120, 130, 32, 'Switch cœur', { acc: true }), L(290, 152, 190, 190), L(350, 152, 450, 190), B(120, 190, 140, 32, 'Switch étage 1'), B(380, 190, 140, 32, 'Switch étage 2')] },
    { k: 'nom', dit: 'Et tu écris qui a quelle adresse : le *plan d\'adressage*. Un VLAN, une plage d\'adresses.',
      add: [M(190, 245, 'VLAN 10 : 10.0.10.0/24'), M(450, 245, 'VLAN 20 : 10.0.20.0/24')] },
    { k: 'nom', dit: 'Pour découper un bloc : deux puissance le nombre de bits libres. Slash vingt-six, c\'est *soixante-quatre* adresses, donc soixante-deux machines.',
      add: [M(320, 280, '/26 → 32−26 = 6 bits → 2⁶ = 64 adresses → 62 machines', { bold: true })] },
    { k: 'solution', dit: 'Dans le local technique, les câbles des bureaux arrivent sur un *panneau de brassage*, dans une *baie*.',
      add: [E('🗄️', 60, 120, 40)] },
    { k: 'probleme', dit: 'Problème : un deuxième câble de secours crée une *boucle*. Le réseau s\'effondre en quelques secondes.',
      add: [L(260, 206, 380, 206, { cls: 's-bad-stroke', w: 2, id: 'b' }), L(190, 190, 450, 190, { cls: 's-bad-stroke', dash: '4 3', id: 'b' })] },
    { k: 'nom', dit: 'Alors les switchs bloquent un chemin, et le rouvrent en cas de panne : c\'est le *Spanning Tree*.',
      add: [...D('b'), L(260, 206, 380, 206, { cls: 's-line', dash: '4 4' }), M(320, 170, 'chemin de secours bloqué')] },
    { k: 'solution', dit: 'Et un logiciel de *supervision* te prévient avant les utilisateurs.',
      add: [E('📈', 560, 60, 30)] },
    { k: 'bravo', dit: 'Bravo, tu viens d\'organiser un réseau d\'entreprise. Mais un switch ne se règle pas avec un tournevis. Quels sont tes outils ?' }
  ]);

  /* ===== Chapitre 8 ===== */
  vid('video-ch08', 'Si tu prends un stéthoscope, t\'as les outils du technicien.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : voir l\'invisible. On part du *stéthoscope* du médecin.',
      add: [E('🩺', 590, 290, 34)] },
    { k: 'probleme', dit: 'Problème : le réseau est invisible. Comment savoir ce qui se passe dans une machine ?' },
    { k: 'solution', dit: 'Alors tu ouvres un *terminal*, une fenêtre où tu tapes des ordres.',
      add: [B(60, 40, 520, 210, '', { id: 't' }), M(80, 64, 'C:\\>', { anchor: 'start', cls: 's-mono' })] },
    { k: 'nom', dit: '*ipconfig* : ta carte d\'identité réseau. Adresse, masque, passerelle, DNS.',
      add: [M(120, 64, 'ipconfig   → IP, masque, passerelle, DNS', { anchor: 'start', cls: 's-mono' })] },
    { k: 'nom', dit: '*ping* : tu es là ? *tracert* : par où je passe ? *nslookup* : quelle adresse pour ce nom ?',
      add: [M(80, 94, 'ping 8.8.8.8         → tu es là ?', { anchor: 'start', cls: 's-mono' }), M(80, 120, 'tracert 8.8.8.8      → par où je passe ?', { anchor: 'start', cls: 's-mono' }), M(80, 146, 'nslookup google.fr   → quelle adresse ?', { anchor: 'start', cls: 's-mono' })] },
    { k: 'probleme', dit: 'Problème : un switch n\'a ni écran ni clavier. Alors tu t\'y connectes à distance en *SSH*, ou sur place par le câble *console*.',
      add: [M(80, 180, 'ssh admin@10.0.99.11  →  SW1# show vlan brief', { anchor: 'start', cls: 's-mono' })] },
    { k: 'nom', dit: 'Pour voir les messages eux-mêmes, un microscope : *Wireshark*.',
      add: [M(80, 210, 'Wireshark : les trames, couche par couche', { anchor: 'start', cls: 's-mono' })] },
    { k: 'vecu', dit: 'Et pour t\'entraîner sans matériel, chez toi : le simulateur gratuit *Packet Tracer*.',
      add: [M(80, 236, 'Packet Tracer : ton labo gratuit', { anchor: 'start', cls: 's-mono' })] },
    { k: 'bravo', dit: 'Bravo, tu as ta boîte à outils. Le premier jour en entreprise, on va te demander des tâches précises. Voyons comment procéder.' }
  ]);

  /* ===== Chapitre 9 ===== */
  vid('video-ch09', 'Si tu suis une recette de cuisine, t\'as une procédure d\'entreprise.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : savoir procéder au travail. On part d\'une *recette de cuisine*.',
      add: [E('📖', 590, 290, 34)] },
    { k: 'probleme', dit: 'Problème : en entreprise, une modification faite au hasard peut couper tout un étage.',
      add: [X(560, 80)] },
    { k: 'solution', dit: 'Alors chaque tâche suit six étapes : comprendre, *valider*, préparer, faire, *tester*, *documenter*.',
      add: [S(60, 60, ['comprendre la demande', 'valider (droit de le faire ?)', 'préparer et sauvegarder', 'faire, selon la procédure', 'tester avec l\'utilisateur', 'documenter, fermer le ticket'])] },
    { k: 'nom', dit: 'La demande arrive dans un *ticket*. Tu le prends, tu notes tout, et tu le fermes quand l\'utilisateur confirme.',
      add: [E('🎫', 420, 70, 30)] },
    { k: 'vecu', dit: 'Nouveau poste : la bonne *prise*, le bon *VLAN*, une adresse reçue par DHCP.',
      add: [M(470, 120, 'poste : prise → VLAN → DHCP')] },
    { k: 'vecu', dit: 'Imprimante : une adresse *fixe*, testée par un ping avant de l\'installer.',
      add: [M(470, 150, 'imprimante : adresse fixe')] },
    { k: 'vecu', dit: 'Wi-Fi invités : un VLAN à part, Internet seulement, et tu vérifies que l\'intérieur est bien *bloqué*.',
      add: [M(470, 180, 'invités : Internet seulement')] },
    { k: 'vecu', dit: 'Pare-feu : qui, vers quoi, quel port, pourquoi, jusqu\'à quand. Jamais *tout vers tout*.',
      add: [M(470, 210, 'pare-feu : règle précise')] },
    { k: 'vecu', dit: 'VPN : le bon groupe, la *double authentification*, et un test depuis l\'extérieur.',
      add: [M(470, 240, 'VPN : groupe + double auth.')] },
    { k: 'bravo', dit: 'Bravo, tu sais procéder comme un professionnel. Mais lundi à neuf heures : « Je n\'ai plus Internet ! » Comment trouver la panne ?' }
  ]);

  /* ===== Chapitre 10 ===== */
  const layers = ['1. Câble, voyant', '2. Adresse (ipconfig)', '3. Passerelle (ping)', '4. Internet (ping 8.8.8.8)', '5. Nom (nslookup)', '6. Service (port, navigateur)'];
  vid('video-ch10', 'Si tu cherches comme un médecin, t\'as un diagnostic réseau.', 'Enfin… presque.', [
    { k: 'defi', dit: 'Le défi : trouver une panne. On part d\'un *médecin* qui examine un patient.',
      add: [E('👩‍⚕️', 590, 290, 34)] },
    { k: 'probleme', dit: 'Problème : « Je n\'ai plus Internet ! » Le débutant change tout au hasard, et ne sait jamais ce qui a réparé.',
      add: [E('☎️', 90, 90, 34, { id: 'tel' })] },
    { k: 'solution', dit: 'Alors, comme un médecin, tu poses d\'abord des questions : *qui* est touché ? Depuis *quand* ? Qu\'est-ce qui a *changé* ?',
      add: [M(90, 140, 'qui ? quand ?', { id: 'tel' }), M(90, 160, 'qu\'est-ce qui a changé ?', { id: 'tel' })] },
    { k: 'solution', dit: 'Puis tu testes de bas en haut : câble, adresse, passerelle, Internet, nom, service.',
      add: [...D('tel'), ...layers.map((l, i) => B(200, 250 - i * 40, 260, 32, l, { acc: true, id: 'L' + i }))] },
    { k: 'nom', dit: 'La première étape qui échoue désigne la zone de la panne. C\'est le diagnostic *couche par couche*.',
      add: [OK(480, 266), OK(480, 226), { t: 'x', x: 480, y: 186 }, M(560, 190, '← la panne', { bold: true })] },
    { k: 'vecu', dit: 'Une adresse en *cent soixante-neuf, deux cent cinquante-quatre* ? Le DHCP n\'a pas répondu.',
      add: [M(100, 230, '169.254 → DHCP')] },
    { k: 'vecu', dit: 'Le ping vers huit, huit, huit, huit marche, mais pas google point fr ? C\'est le *DNS*.',
      add: [M(100, 110, 'IP ok, nom ko → DNS')] },
    { k: 'vecu', dit: 'Tout un étage tombe d\'un coup ? Ne regarde pas les PC : va au switch de l\'étage, et cherche une *boucle*.',
      add: [M(100, 60, 'tout un étage → switch')] },
    { k: 'nom', dit: 'Une seule modification à la fois. Et à la fin, un *compte rendu* : symptôme, cause, solution.' },
    { k: 'bravo', dit: 'Bravo, tu sais trouver une panne avec méthode. Tu as maintenant les bases pour ton premier poste.' }
  ]);
})();
