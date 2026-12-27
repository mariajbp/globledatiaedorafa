export const languages = { en: 'English', fr: 'Français', pt: 'Português' };

export const text = {
  en: {
    countries: 'Countries', capitals: 'Capitals', shapes: 'Shapes', flags: 'Flags', which: 'Game', playOther: { countries: 'Play countries', capitals: 'Play capitals', shapes: 'Play shapes', flags: 'Play flags' },
    scores: 'Scores', play: 'Play', leave: 'Change player', myScores: 'My scores',
    guess: 'Guess', placeholder: { countries: 'Type a country', capitals: 'Type a capital', shapes: 'Type a country', flags: 'Type a country' },
    start: { countries: 'Guess any country. Red is very close, black is very far.', capitals: 'Guess any capital city. A red dot is very close, a black one very far.', shapes: 'Which country has this shape? Each wrong guess shows how far away you are.', flags: 'Whose flag is this? Each wrong guess uncovers another piece.' },
    unknown: { countries: 'That’s not a country on the list.', capitals: 'That’s not a capital on the list.', shapes: 'That’s not a country on the list.', flags: 'That’s not a country on the list.' }, already: n => `You already tried ${n}.`,
    border: 'Shares a border', away: (n, d) => `${n} is ${d} away.`, touching: n => `${n} shares a border with it!`,
    giveUp: 'Give up', sure: { countries: 'Give up on today’s country? This counts as a loss.', capitals: 'Give up on today’s capital? This counts as a loss.', shapes: 'Give up on today’s shape? This counts as a loss.', flags: 'Give up on today’s flag? This counts as a loss.' }, keep: 'Keep playing',
    won: n => (n === 1 ? 'First try!' : `Found in ${n} guesses`), lost: 'You gave up', itWas: { countries: n => `The country was ${n}.`, capitals: n => `The capital was ${n}.`, shapes: n => `The country was ${n}.`, flags: n => `The country was ${n}.` }, tomorrow: 'New game at midnight.',
    rivalWon: (p, n) => `${p} needed ${n} ${n === 1 ? 'guess' : 'guesses'}.`, rivalLost: p => `${p} gave up.`, rivalWaiting: p => `${p} hasn’t finished yet.`,
    youWin: 'You win today!', youLose: p => `${p} wins today.`, tie: 'It’s a tie today!',
    notSaved: 'Your last guess wasn’t saved. Check your connection.', retry: 'Try again', loadFailed: 'Couldn’t load the game. Check your connection.', loading: 'Loading…',
    week: 'Week', month: 'Month', previous: 'Previous', next: 'Next',
    ahead: p => `${p} is ahead`, level: 'All square', alone: 'Your scores',
    days: 'Days won', found: { countries: 'Countries found', capitals: 'Capitals found', shapes: 'Shapes found', flags: 'Flags found' }, average: 'Average guesses', best: 'Best game', streak: 'Current streak (days)',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', globe: 'Globe with your guesses. Drag to turn it.', shape: 'Shape of the country to guess', flag: 'Flag to guess, partly covered', results: 'Your guesses, closest first',
  },
  fr: {
    countries: 'Pays', capitals: 'Capitales', shapes: 'Formes', flags: 'Drapeaux', which: 'Jeu', playOther: { countries: 'Jouer aux pays', capitals: 'Jouer aux capitales', shapes: 'Jouer aux formes', flags: 'Jouer aux drapeaux' },
    scores: 'Scores', play: 'Jouer', leave: 'Changer de joueur', myScores: 'Mes scores',
    guess: 'Deviner', placeholder: { countries: 'Écris un pays', capitals: 'Écris une capitale', shapes: 'Écris un pays', flags: 'Écris un pays' },
    start: { countries: 'Propose un pays. Rouge : tout près. Noir : très loin.', capitals: 'Propose une capitale. Point rouge : tout près. Point noir : très loin.', shapes: 'Quel pays a cette forme ? Chaque erreur te montre à quelle distance tu es.', flags: 'À quel pays est ce drapeau ? Chaque erreur en découvre un morceau.' },
    unknown: { countries: 'Ce pays n’est pas dans la liste.', capitals: 'Cette capitale n’est pas dans la liste.', shapes: 'Ce pays n’est pas dans la liste.', flags: 'Ce pays n’est pas dans la liste.' }, already: n => `Tu as déjà essayé : ${n}.`,
    border: 'Frontière commune', away: (n, d) => `${n} : à ${d}.`, touching: n => `${n} : frontière commune !`,
    giveUp: 'Abandonner', sure: { countries: 'Abandonner le pays du jour ? Ça compte comme une défaite.', capitals: 'Abandonner la capitale du jour ? Ça compte comme une défaite.', shapes: 'Abandonner la forme du jour ? Ça compte comme une défaite.', flags: 'Abandonner le drapeau du jour ? Ça compte comme une défaite.' }, keep: 'Continuer',
    won: n => (n === 1 ? 'Du premier coup !' : `Trouvé en ${n} essais`), lost: 'Tu as abandonné', itWas: { countries: n => `Le pays était : ${n}.`, capitals: n => `La capitale était : ${n}.`, shapes: n => `Le pays était : ${n}.`, flags: n => `Le pays était : ${n}.` }, tomorrow: 'Nouvelle partie à minuit.',
    rivalWon: (p, n) => `${p} a trouvé en ${n} ${n === 1 ? 'essai' : 'essais'}.`, rivalLost: p => `${p} a abandonné.`, rivalWaiting: p => `${p} n’a pas encore fini.`,
    youWin: 'Tu gagnes aujourd’hui !', youLose: p => `${p} gagne aujourd’hui.`, tie: 'Égalité aujourd’hui !',
    notSaved: 'Ton dernier essai n’est pas enregistré. Vérifie ta connexion.', retry: 'Réessayer', loadFailed: 'Impossible de charger le jeu. Vérifie ta connexion.', loading: 'Chargement…',
    week: 'Semaine', month: 'Mois', previous: 'Précédent', next: 'Suivant',
    ahead: p => `${p} est en tête`, level: 'Égalité', alone: 'Tes scores',
    days: 'Jours gagnés', found: { countries: 'Pays trouvés', capitals: 'Capitales trouvées', shapes: 'Formes trouvées', flags: 'Drapeaux trouvés' }, average: 'Essais en moyenne', best: 'Meilleure partie', streak: 'Série en cours (jours)',
    zoomIn: 'Zoomer', zoomOut: 'Dézoomer', globe: 'Globe avec tes essais. Fais-le glisser pour le tourner.', shape: 'Forme du pays à deviner', flag: 'Drapeau à deviner, en partie caché', results: 'Tes essais, du plus proche au plus loin',
  },
  pt: {
    countries: 'Países', capitals: 'Capitais', shapes: 'Formas', flags: 'Bandeiras', which: 'Jogo', playOther: { countries: 'Jogar aos países', capitals: 'Jogar às capitais', shapes: 'Jogar às formas', flags: 'Jogar às bandeiras' },
    scores: 'Pontuação', play: 'Jogar', leave: 'Mudar de jogador', myScores: 'A minha pontuação',
    guess: 'Tentar', placeholder: { countries: 'Escreve um país', capitals: 'Escreve uma capital', shapes: 'Escreve um país', flags: 'Escreve um país' },
    start: { countries: 'Tenta um país qualquer. Vermelho é muito perto, preto é muito longe.', capitals: 'Tenta uma capital qualquer. Ponto vermelho é muito perto, preto é muito longe.', shapes: 'Que país tem esta forma? Cada erro mostra a que distância estás.', flags: 'De que país é esta bandeira? Cada erro destapa mais um pedaço.' },
    unknown: { countries: 'Esse país não está na lista.', capitals: 'Essa capital não está na lista.', shapes: 'Esse país não está na lista.', flags: 'Esse país não está na lista.' }, already: n => `Já tentaste: ${n}.`,
    border: 'Faz fronteira', away: (n, d) => `${n}: a ${d}.`, touching: n => `${n}: faz fronteira!`,
    giveUp: 'Desistir', sure: { countries: 'Desistir do país de hoje? Conta como derrota.', capitals: 'Desistir da capital de hoje? Conta como derrota.', shapes: 'Desistir da forma de hoje? Conta como derrota.', flags: 'Desistir da bandeira de hoje? Conta como derrota.' }, keep: 'Continuar',
    won: n => (n === 1 ? 'À primeira!' : `Encontrado em ${n} tentativas`), lost: 'Desististe', itWas: { countries: n => `O país era: ${n}.`, capitals: n => `A capital era: ${n}.`, shapes: n => `O país era: ${n}.`, flags: n => `O país era: ${n}.` }, tomorrow: 'Novo jogo à meia-noite.',
    rivalWon: (p, n) => `${p} precisou de ${n} ${n === 1 ? 'tentativa' : 'tentativas'}.`, rivalLost: p => `${p} desistiu.`, rivalWaiting: p => `${p} ainda não acabou.`,
    youWin: 'Ganhaste hoje!', youLose: p => `${p} ganhou hoje.`, tie: 'Empate hoje!',
    notSaved: 'A tua última tentativa não foi guardada. Verifica a ligação.', retry: 'Tentar de novo', loadFailed: 'Não foi possível carregar o jogo. Verifica a ligação.', loading: 'A carregar…',
    week: 'Semana', month: 'Mês', previous: 'Anterior', next: 'Seguinte',
    ahead: p => `${p} vai à frente`, level: 'Empate', alone: 'A tua pontuação',
    days: 'Dias ganhos', found: { countries: 'Países encontrados', capitals: 'Capitais encontradas', shapes: 'Formas encontradas', flags: 'Bandeiras encontradas' }, average: 'Média de tentativas', best: 'Melhor jogo', streak: 'Série atual (dias)',
    zoomIn: 'Aproximar', zoomOut: 'Afastar', globe: 'Globo com as tuas tentativas. Arrasta para o rodar.', shape: 'Forma do país a adivinhar', flag: 'Bandeira a adivinhar, em parte tapada', results: 'As tuas tentativas, da mais perto à mais longe',
  },
};

// Login page
export const loginText = {
  en: { who: 'Who’s playing?', guest: 'Play as guest', hi: n => `Hi ${n}!`, password: 'Password', show: 'Show', hide: 'Hide', showLabel: 'Show password', hideLabel: 'Hide password', play: 'Play', back: 'Back',
    wrong: 'Wrong password. Try again.', tooMany: 'Too many tries. Wait a few minutes.', offline: 'Couldn’t sign in. Check your connection.' },
  fr: { who: 'Qui joue ?', guest: 'Jouer en invité', hi: n => `Salut ${n} !`, password: 'Mot de passe', show: 'Voir', hide: 'Cacher', showLabel: 'Voir le mot de passe', hideLabel: 'Cacher le mot de passe', play: 'Jouer', back: 'Retour',
    wrong: 'Mot de passe incorrect. Réessaie.', tooMany: 'Trop d’essais. Attends quelques minutes.', offline: 'Connexion impossible. Vérifie ta connexion internet.' },
  pt: { who: 'Quem joga?', guest: 'Jogar como convidado', hi: n => `Olá ${n}!`, password: 'Palavra-passe', show: 'Ver', hide: 'Ocultar', showLabel: 'Ver a palavra-passe', hideLabel: 'Ocultar a palavra-passe', play: 'Jogar', back: 'Voltar',
    wrong: 'Palavra-passe errada. Tenta outra vez.', tooMany: 'Demasiadas tentativas. Espera uns minutos.', offline: 'Não foi possível entrar. Verifica a tua ligação.' },
};
// First language the browser asks for that we have: ['fr-CH', 'de'] -> 'fr'
export const browserLang = (wanted = navigator.languages ?? [navigator.language]) =>
  wanted.map(l => l.toLowerCase().split('-')[0]).find(l => Object.hasOwn(loginText, l)) ?? 'en';

export const locale = { en: 'en-GB', fr: 'fr', pt: 'pt-PT' }; // how dates and numbers are written
