// SPDX-License-Identifier: AGPL-3.0-only
// Dades de l'activitat: objectius, catàleg de peces i reptes (tot en català)

export const TASKS = [
  { e: '⚽', n: 'Marcar un gol a la porteria', ok: 'Gol! La màquina ha marcat a la porteria!', g: 'gol' },
  { e: '🏀', n: 'Encistellar una pilota de bàsquet', ok: 'Cistella! Triple de la màquina!', g: 'cistella' },
  { e: '🎳', n: 'Fer un strike a les bitlles', ok: 'Strike! Totes les bitlles a terra!', g: 'bitlles' },
  { e: '🎲', n: 'Fer caure la fitxa final del joc', ok: 'La fitxa final ha caigut!', g: 'fitxa' },
  { e: '💡', n: 'Encendre un llum', ok: 'S\'ha fet la llum!', g: 'llum' },
  { e: '⏰', n: 'Fer sonar el despertador', ok: 'Dring! El despertador sona!', g: 'despertador' },
  { e: '📬', n: 'Deixar una carta a la bústia', ok: 'Carta entregada a la bústia!', g: 'bustia' },
  { e: '🚪', n: 'Tancar una porta', ok: 'La porta s\'ha tancat!', g: 'porta' },
  { e: '🐶', n: 'Omplir el plat de menjar d\'un animal', ok: 'El plat ja és ple. Bon profit!', g: 'plat' },
  { e: '🌱', n: 'Regar una planta', ok: 'La planta ja té aigua!', g: 'planta' },
  { e: '🐦', n: 'Omplir el menjador dels ocells', ok: 'El menjador dels ocells és ple!', g: 'ocells' },
  { e: '🌰', n: 'Plantar una llavor', ok: 'Llavor plantada!', g: 'llavor' },
  { e: '♻️', n: 'Reciclar: portar l\'envàs al contenidor', ok: 'Envàs reciclat correctament!', g: 'reciclar' },
  { e: '🐷', n: 'Posar una moneda a la guardiola', ok: 'Moneda estalviada!', g: 'guardiola' },
  { e: '🚩', n: 'Hissar una bandera', ok: 'La bandera és a dalt!', g: 'bandera' },
  { e: '🎈', n: 'Trencar un globus', ok: 'Pam! El globus ha petat!', g: 'globus' }
];

// cat: categoria; maq: màquina simple (nom tècnic); cl: grau de palanca; use: com s'utilitza (es mostra en seleccionar la peça)
export const CATALOG = [
  { t: 'bola', cat: 'Per començar', n: 'Bola normal', maq: 'No és una màquina simple (és la càrrega)', d: 'Bola normal (pes 1).' },
  { t: 'bolaP', cat: 'Per començar', n: 'Bola pesada', maq: 'No és una màquina simple (és la càrrega)', d: 'Bola pesada (pes 4,4). Va bé per fer caure sobre una palanca o per omplir la cistella d\'una politja.' },
  { t: 'caixa', cat: 'Per començar', n: 'Pes (caixa)', maq: 'No és una màquina simple (és la càrrega)', d: 'Un bloc pesat (pes 3) per fer de contrapès.' },
  { t: 'domino', cat: 'Per començar', n: 'Dòmino', maq: 'No és una màquina simple (transmet el moviment)', d: 'Cau i empeny el següent. Posa\'ls a prop (0,5 a 1,5 de separació).' },
  { t: 'rampa', cat: 'Rampes i rodes', n: 'Rampa', maq: 'Pla inclinat', d: 'Una superfície inclinada per fer baixar coses.' },
  { t: 'rampaL', cat: 'Rampes i rodes', n: 'Rampa llarga', maq: 'Pla inclinat', d: 'Una rampa més llarga i, per tant, menys costeruda.' },
  { t: 'prestatge', cat: 'Rampes i rodes', n: 'Prestatge', maq: 'No és una màquina simple', d: 'Una superfície horitzontal. No es pot inclinar: si vols un pla inclinat, fes servir una rampa.',
    use: 'Serveix per aguantar una bola o una peça a una alçada. La bola no rodolarà sola: l\'ha d\'empènyer una altra peça (un dòmino, una palanca o una altra bola).' },
  { t: 'roda', cat: 'Rampes i rodes', n: 'Roda', maq: 'Roda', d: 'Una roda gran que rodola.' },
  { t: 'noria', cat: 'Rampes i rodes', n: 'Roda de pales', maq: 'Roda i eix', d: 'Una roda amb pales que gira al voltant d\'un eix.' },
  { t: 'balanci', cat: 'Palanques', n: 'Balancí', maq: 'Palanca de 1r grau', cl: 1,
    d: 'Un tauler que bascula pel mig.',
    use: 'Deixa caure una bola pesada a un extrem: l\'altre extrem puja i pot empènyer una altra peça (per exemple, els mànecs del carretó).' },
  { t: 'catapulta', cat: 'Palanques', n: 'Catapulta', maq: 'Palanca de 1r grau', cl: 1,
    d: 'Posa una bola a la cullera (esquerra) i deixa caure un pes a l\'extrem curt (dreta): la bola surt disparada.',
    use: 'Com fer-la anar: posa una bola a la cullera i deixa caure un pes (la bola pesada o la caixa) sobre l\'extrem curt. Com més amunt caigui el pes, més lluny arriba la bola. Si la bola surt massa lluny, deixa caure el pes des de més avall.' },
  { t: 'tisores', cat: 'Palanques', n: 'Tisores', maq: 'Palanca de 1r grau', cl: 1,
    d: 'Tallen la corda que subjecta un pes.',
    use: 'Deixa caure una bola o un pes sobre el mànec rosa (dreta): la fulla de l\'esquerra puja, talla la corda i el pes penjat cau. Posa una rampa o altres peces sota el pes perquè la màquina continuï.' },
  { t: 'carreto', cat: 'Palanques', n: 'Carretó', maq: 'Palanca de 2n grau', cl: 2,
    d: 'Un carretó amb la roda (punt de suport) a la dreta i els mànecs a l\'esquerra. Amb ⇋ el pots girar cap a l\'altre costat.',
    use: 'Posa-hi una bola a dins. Si s\'alcen els mànecs, el carretó bolca cap a la banda de la roda i la bola surt per aquell costat. Per alçar els mànecs: col·loca un balancí amb un extrem just sota la punta dels mànecs i deixa caure la bola pesada a l\'altre extrem. També els pot alçar la càrrega (C) d\'una politja o d\'un polispast col·locada sota la punta dels mànecs, o el cargol elevador.' },
  { t: 'cascanous', cat: 'Palanques', n: 'Trencanous', maq: 'Palanca de 2n grau', cl: 2,
    d: 'Un trencanous amb una nou entre els dos braços. L\'articulació de l\'esquerra fa de punt de suport.',
    use: 'Com fer-lo anar: deixa caure una bola (millor la pesada) sobre els mànecs taronja. La nou es trenca i el fruit cau pel forat del braç de sota. Posa una rampa a sota del forat perquè la màquina continuï.' },
  { t: 'porta', cat: 'Palanques', n: 'Porta batent', maq: 'Palanca de 2n grau', cl: 2,
    d: 'Una porta penjada per dalt (la frontissa és el punt de suport) que només s\'obre cap a la dreta.',
    use: 'Com fer-la anar: una bola que ve de l\'esquerra la toca per baix i l\'obre; després la porta torna al seu lloc i no deixa passar res en sentit contrari. Col·loca-la de manera que l\'extrem de baix de la porta quedi a l\'altura de la bola que hi arriba. També la pots empènyer amb una altra peça.' },
  { t: 'martell', cat: 'Palanques', n: 'Martell', maq: 'Palanca de 3r grau', cl: 3, d: 'Penja del mànec (el punt de suport és a dalt). Si el copegen pel mig, el cap pega fort.',
    use: 'Fes que una bola el copegi pel mig del mànec: el cap gira i colpeja la peça que tingui al davant (per exemple, una bola o un dòmino).' },
  { t: 'canya', cat: 'Palanques', n: 'Canya de pescar', maq: 'Palanca de 3r grau', cl: 3,
    d: 'Una canya amb un peix penjat a la punta. La mà de l\'esquerra fa de punt de suport.',
    use: 'Com fer-la anar: el peix surt disparat quan s\'empeny el mig de la canya (on hi ha la A) cap amunt. Posa un balancí a sota amb l\'extrem tocant la canya per sota, a prop de la A, i deixa caure una bola a l\'altre extrem del balancí. Si el balancí és massa a prop de la mà, no podrà aixecar prou la canya.' },
  { t: 'politja', cat: 'Politges i cargol', n: 'Politja fixa', maq: 'Politja fixa', d: 'Una politja fixa amb una cistella i un bloc gris penjats de la corda.',
    use: 'Com fer-la anar: deixa caure una peça dins de la cistella. Si la cistella pesa més que el bloc gris, la cistella baixa i el bloc puja. El bloc gris és la càrrega (C) i la cistella fa la força aplicada (A). Amb la politja fixa, la cistella ha de pesar més que el bloc: només funciona amb la peça més pesada.' },
  { t: 'polispast', cat: 'Politges i cargol', n: 'Polispast', maq: 'Polispast (politja fixa + politja mòbil)', d: 'Una politja fixa a dalt i una politja mòbil que puja amb el bloc gris.',
    use: 'Com fer-lo anar: deixa caure una peça dins de la cistella. El bloc gris és la càrrega (C) i la cistella fa la força aplicada (A). Amb el polispast n\'hi ha prou que la cistella pesi més de la meitat que el bloc gris, així que funciona amb peces més lleugeres que amb la politja fixa. A canvi, la cistella baixa el doble del que puja el bloc.' },
  { t: 'cargol', cat: 'Politges i cargol', n: 'Cargol elevador', maq: 'Cargol', d: 'Gira i puja lentament el que té a sobre.',
    use: 'Posa-hi una bola a la plataforma: al cap d\'un moment puja i, a dalt, s\'inclina i la bola surt cap a la dreta.' },
  { t: 'diana', cat: 'Final', n: 'Objectiu final', maq: 'Final de la màquina', d: 'La màquina ha d\'arribar aquí. Tria l\'objectiu a dalt.' }
];

export const CHALLENGES = [
  { n: 'Pla inclinat: fes arribar una bola a l\'objectiu fent servir rampes poc inclinades. Com menys inclinada és la rampa, menys força cal, però el recorregut és més llarg.', need: ['rampa|rampaL', 'bola|bolaP'], types: 0, check: ps => ps.filter(p => p.t === 'rampa' || p.t === 'rampaL').every(p => { const a = ((p.r ?? 0) % 180 + 180) % 180; return Math.min(a, 180 - a) <= 10; }) },
  { n: 'Catapulta: llança una bola amb la catapulta i fes-la arribar a l\'objectiu. Prova des de quina alçada has de deixar caure el pes.', need: ['catapulta'], types: 0 },
  { n: 'Polispast: fes pujar el bloc gris del polispast deixant caure una peça dins de la cistella. Quina peça funciona? (No cal arribar a l\'objectiu.)', need: ['polispast'], types: 0, ev: 'polispast' },
  { n: 'Carretó: buida el carretó aixecant-ne els mànecs amb un balancí o una politja, i fes arribar la bola a l\'objectiu.', need: ['carreto', 'balanci|politja|polispast'], types: 0 }
];
