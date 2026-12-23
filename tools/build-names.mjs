// Adds the Portuguese (Portugal) country names to data/world.json. Brazilian spellings are accepted as guesses too.
import fs from 'node:fs';
import iso from 'i18n-iso-countries';

const PT = { CD: 'RD Congo', CG: 'República do Congo', MM: 'Mianmar', PS: 'Palestina', CI: 'Costa do Marfim', VA: 'Vaticano', KN: 'São Cristóvão e Neves' };
const EXTRA = { US: ['EUA', 'Estados Unidos da América'], GB: ['Grã-Bretanha', 'Inglaterra'], AE: ['EAU'], CD: ['República Democrática do Congo'], MM: ['Birmânia'], NL: ['Holanda'], CZ: ['República Checa', 'República Tcheca'], SZ: ['Suazilândia'], VA: ['Cidade do Vaticano'], TL: ['Timor'], MK: ['Macedónia'], BA: ['Bósnia'] };
const file = 'data/world.json';
const world = JSON.parse(fs.readFileSync(file));
const pt = new Intl.DisplayNames('pt-PT', { type: 'region' }), br = new Intl.DisplayNames('pt-BR', { type: 'region' });
for (const c of world.countries) {
  c.pt = PT[c.c] ?? pt.of(c.c);
  const more = [br.of(c.c), ...(EXTRA[c.c] ?? []), ...(iso.getName(c.c, 'pt', { select: 'all' }) ?? [])];
  c.alt = [...new Set([...c.alt, ...more])].filter(n => ![c.en, c.fr, c.pt].includes(n) && !(c.c === 'CD' && n === 'Congo')
    && !(c.c === 'CG' && n.startsWith('República Democrática'))); // the name list mixes up the two Congos
}
fs.writeFileSync(file, JSON.stringify(world));
console.log(world.countries.map(c => `${c.c} ${c.pt}`).join(' | '));
