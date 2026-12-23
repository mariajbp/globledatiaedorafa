export const languages = { en: 'English', fr: 'Français', pt: 'Português' };

export const text = {
  en: {
    countries: 'Countries', capitals: 'Capitals', which: 'Game', playOther: { countries: 'Play countries', capitals: 'Play capitals' },
    scores: 'Scores', play: 'Play', leave: 'Change player', myScores: 'My scores',
    guess: 'Guess', placeholder: { countries: 'Type a country', capitals: 'Type a capital' },
    start: { countries: 'Guess any country. The redder it gets, the closer you are.', capitals: 'Guess any capital city. The redder the dot, the closer you are.' },
    unknown: { countries: 'That’s not a country on the list.', capitals: 'That’s not a capital on the list.' }, already: n => `You already tried ${n}.`,
    border: 'Shares a border', away: (n, d) => `${n} is ${d} away.`, touching: n => `${n} shares a border with it!`,
    giveUp: 'Give up', sure: { countries: 'Give up on today’s country? This counts as a loss.', capitals: 'Give up on today’s capital? This counts as a loss.' }, keep: 'Keep playing',
    won: n => (n === 1 ? 'First try!' : `Found in ${n} guesses`), lost: 'You gave up', itWas: { countries: n => `The country was ${n}.`, capitals: n => `The capital was ${n}.` }, tomorrow: 'New game at midnight.',
    rivalWon: (p, n) => `${p} needed ${n} ${n === 1 ? 'guess' : 'guesses'}.`, rivalLost: p => `${p} gave up.`, rivalWaiting: p => `${p} hasn’t finished yet.`,
    youWin: 'You win today!', youLose: p => `${p} wins today.`, tie: 'It’s a tie today!',
    notSaved: 'Your last guess wasn’t saved. Check your connection.', retry: 'Try again', loadFailed: 'Couldn’t load the game. Check your connection.', loading: 'Loading…',
    week: 'Week', month: 'Month', previous: 'Previous', next: 'Next',
    ahead: p => `${p} is ahead`, level: 'All square', alone: 'Your scores',
    days: 'Days won', found: { countries: 'Countries found', capitals: 'Capitals found' }, average: 'Average guesses', best: 'Best game', streak: 'Current streak (days)',
    byDay: 'Day by day', day: 'Day', gaveUp: 'Gave up', none: 'No finished games here yet.',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', globe: 'Globe with your guesses. Drag to turn it.', results: 'Your guesses, closest first',
  },
  fr: {
    countries: 'Pays', capitals: 'Capitales', which: 'Jeu', playOther: { countries: 'Jouer aux pays', capitals: 'Jouer aux capitales' },
    scores: 'Scores', play: 'Jouer', leave: 'Changer de joueur', myScores: 'Mes scores',
    guess: 'Deviner', placeholder: { countries: 'Écris un pays', capitals: 'Écris une capitale' },
    start: { countries: 'Propose un pays. Plus il est rouge, plus tu es proche.', capitals: 'Propose une capitale. Plus le point est rouge, plus tu es proche.' },
    unknown: { countries: 'Ce pays n’est pas dans la liste.', capitals: 'Cette capitale n’est pas dans la liste.' }, already: n => `Tu as déjà essayé : ${n}.`,
    border: 'Frontière commune', away: (n, d) => `${n} : à ${d}.`, touching: n => `${n} : frontière commune !`,
    giveUp: 'Abandonner', sure: { countries: 'Abandonner le pays du jour ? Ça compte comme une défaite.', capitals: 'Abandonner la capitale du jour ? Ça compte comme une défaite.' }, keep: 'Continuer',
    won: n => (n === 1 ? 'Du premier coup !' : `Trouvé en ${n} essais`), lost: 'Tu as abandonné', itWas: { countries: n => `Le pays était : ${n}.`, capitals: n => `La capitale était : ${n}.` }, tomorrow: 'Nouvelle partie à minuit.',
    rivalWon: (p, n) => `${p} a trouvé en ${n} ${n === 1 ? 'essai' : 'essais'}.`, rivalLost: p => `${p} a abandonné.`, rivalWaiting: p => `${p} n’a pas encore fini.`,
    youWin: 'Tu gagnes aujourd’hui !', youLose: p => `${p} gagne aujourd’hui.`, tie: 'Égalité aujourd’hui !',
    notSaved: 'Ton dernier essai n’est pas enregistré. Vérifie ta connexion.', retry: 'Réessayer', loadFailed: 'Impossible de charger le jeu. Vérifie ta connexion.', loading: 'Chargement…',
    week: 'Semaine', month: 'Mois', previous: 'Précédent', next: 'Suivant',
    ahead: p => `${p} est en tête`, level: 'Égalité', alone: 'Tes scores',
    days: 'Jours gagnés', found: { countries: 'Pays trouvés', capitals: 'Capitales trouvées' }, average: 'Essais en moyenne', best: 'Meilleure partie', streak: 'Série en cours (jours)',
    byDay: 'Jour par jour', day: 'Jour', gaveUp: 'Abandon', none: 'Aucune partie terminée ici.',
    zoomIn: 'Zoomer', zoomOut: 'Dézoomer', globe: 'Globe avec tes essais. Fais-le glisser pour le tourner.', results: 'Tes essais, du plus proche au plus loin',
  },
  pt: {
    countries: 'Países', capitals: 'Capitais', which: 'Jogo', playOther: { countries: 'Jogar aos países', capitals: 'Jogar às capitais' },
    scores: 'Pontuação', play: 'Jogar', leave: 'Mudar de jogador', myScores: 'A minha pontuação',
    guess: 'Tentar', placeholder: { countries: 'Escreve um país', capitals: 'Escreve uma capital' },
    start: { countries: 'Tenta um país qualquer. Quanto mais vermelho, mais perto estás.', capitals: 'Tenta uma capital qualquer. Quanto mais vermelho o ponto, mais perto estás.' },
    unknown: { countries: 'Esse país não está na lista.', capitals: 'Essa capital não está na lista.' }, already: n => `Já tentaste: ${n}.`,
    border: 'Faz fronteira', away: (n, d) => `${n}: a ${d}.`, touching: n => `${n}: faz fronteira!`,
    giveUp: 'Desistir', sure: { countries: 'Desistir do país de hoje? Conta como derrota.', capitals: 'Desistir da capital de hoje? Conta como derrota.' }, keep: 'Continuar',
    won: n => (n === 1 ? 'À primeira!' : `Encontrado em ${n} tentativas`), lost: 'Desististe', itWas: { countries: n => `O país era: ${n}.`, capitals: n => `A capital era: ${n}.` }, tomorrow: 'Novo jogo à meia-noite.',
    rivalWon: (p, n) => `${p} precisou de ${n} ${n === 1 ? 'tentativa' : 'tentativas'}.`, rivalLost: p => `${p} desistiu.`, rivalWaiting: p => `${p} ainda não acabou.`,
    youWin: 'Ganhaste hoje!', youLose: p => `${p} ganhou hoje.`, tie: 'Empate hoje!',
    notSaved: 'A tua última tentativa não foi guardada. Verifica a ligação.', retry: 'Tentar de novo', loadFailed: 'Não foi possível carregar o jogo. Verifica a ligação.', loading: 'A carregar…',
    week: 'Semana', month: 'Mês', previous: 'Anterior', next: 'Seguinte',
    ahead: p => `${p} vai à frente`, level: 'Empate', alone: 'A tua pontuação',
    days: 'Dias ganhos', found: { countries: 'Países encontrados', capitals: 'Capitais encontradas' }, average: 'Média de tentativas', best: 'Melhor jogo', streak: 'Série atual (dias)',
    byDay: 'Dia a dia', day: 'Dia', gaveUp: 'Desistiu', none: 'Ainda não há jogos terminados aqui.',
    zoomIn: 'Aproximar', zoomOut: 'Afastar', globe: 'Globo com as tuas tentativas. Arrasta para o rodar.', results: 'As tuas tentativas, da mais perto à mais longe',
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
