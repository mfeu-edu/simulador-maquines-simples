# Taller de màquines simples

Simulador web i activitat **pràctica** sobre **màquines simples** per a 3r d'ESO (Tecnologia i Digitalització). Es fa durant la unitat, en paral·lel a la teoria: no cal haver acabat el temari per començar.

L'**activitat principal** és la pantalla **Màquina de Rube Goldberg**: l'alumnat, en equips de 2 o 3, construeix una màquina que encadena màquines simples fins a fer una tasca útil (marcar un gol, regar una planta, reciclar un envàs...) i després n'analitza les palanques. Abans, la pantalla **Palanques** els ajuda a descobrir els tres graus de palanca.

El taller està pensat per créixer: en el futur s'hi poden afegir pantalles de politges o de pla inclinat.

- Sense comptes ni dades personals: res del que s'escriu surt del navegador.
- Funciona en ordinador, tauleta i mòbil (es recomana ordinador o tauleta gran).
- Versió 2.1.

### Novetats de la versió 2.1
- **Enllaç sempre al dia:** l'adreça del navegador s'actualitza a cada canvi. Si la màquina ha canviat des de l'últim cop que es va copiar l'enllaç, el botó es torna taronja («🔗 Copia l'enllaç nou») i el navegador avisa abans de tancar la pàgina. L'enllaç porta la data i l'hora en què es va desar la màquina.
- **Recuperar la versió nova:** si s'obre un enllaç més antic que la màquina desada en aquest ordinador, el simulador pregunta quina es vol obrir.
- **Copiar l'enllaç:** el botó «Copia l'enllaç» tanca la finestra i mostra «Enllaç copiat. Enganxa'l a la teva presentació.»
- **Diverses peces alhora:** botó «☑ Diverses», Ctrl + clic, Ctrl + arrossegar pel fons (requadre) o Ctrl+A. Les peces seleccionades es mouen, es dupliquen o s'eliminen juntes.
- **Correccions:** la canya de pescar i el carretó ja no poden girar sense parar quan una peça els empeny fort (topall superior i límit de velocitat a totes les palanques). La càmera cinema segueix el fruit del trencanous i el peix de la canya fins a l'objectiu.

## Les pantalles

- **1 · Palanques** (`palanques.html`, primera sessió, menys d'una hora): teoria guiada per descobrir P, C i A i els tres graus, i 12 palanques per classificar (o 6 en el mode «amb ajuda»). Cada alumne la fa individualment. Acaba amb un resum amb el grup i les inicials, la data i el mode.
- **Inici** (`index.html`): pantalla per triar la 1 o la 2. Els enllaços de màquines antics s’obren directament al simulador.
- **2 · Màquina de Rube Goldberg** (`maquina.html`) · **activitat principal**: el simulador. Les palanques de la pantalla 1 hi són com a peces.
- **3 · Llei de la palanca** (`palanques.html?llei`, quan la màquina ja està feta, en equip): l'equip escriu el grup de classe i les inicials dels membres. Tres reptes per descobrir Fa · Da = Fc · Dc i, després, el càlcul d'una palanca de la seva màquina. Acaba amb una fitxa amb l'esquema i el càlcul.

## Com es fa l'activitat

1. **Palanques** (pantalla 1, individual): cada alumne descobreix P, C i A i els graus de palanca, i desa la imatge del resum.
2. **Màquina de Rube Goldberg** (pantalla 2, en equip): ha d'arribar a l'objectiu amb com a mínim 5 màquines simples, una d'elles palanca. Es guarda l'enllaç.
3. **Llei de la palanca** (pantalla 3, en equip): tres reptes i el càlcul d'una palanca de la màquina; es desa la fitxa amb l'esquema.
4. **Presentació a Google Slides** (en equip): portada, enllaç de la màquina, peces numerades, resums de Palanques, fitxa de la llei, punt feble i millora. Tots els membres hi contribueixen.
5. **Lliurament a Classroom**: cada membre lliura l'enllaç de la presentació de l'equip.

## Nomenclatura

P = punt de suport (fulcre) · C o Fc = força de càrrega · A o Fa = força aplicada · Da i Dc = distàncies de A i de C fins a P.

## Controls del simulador

- **Posar una peça:** tria-la a l'esquerra i fes clic al tauler.
- **Seleccionar, moure, duplicar o eliminar:** botó 🖱️ Cursor (o Esc) i fes clic a la peça.
- **Girar:** ↺ ↻ o Q / E. **Voltejar:** ⇋ ⇅ o H / V.
- **Desfer / refer:** Ctrl+Z / Ctrl+Y. Per afegir o moure peces cal prémer Reinicia (simulació aturada).
- **Vista:** arrossega el fons, fletxes del teclat o dos dits; zoom amb la roda o pessigant; botó dret per girar; tecla 0 per centrar.
- **Versió lleugera** (botó taronja o `?lleuger=1`): sense ombres, per a ordinadors lents. També s'activa sola si va lent.
- `?analitza=1` obre el simulador amb l'anàlisi activada.

## Publicar-lo

No funciona obrint `index.html` directament del disc (els navegadors bloquegen els mòduls): cal publicar-lo amb GitHub Pages o servir-lo en local amb `python3 -m http.server`. El fitxer `.nojekyll` ha de ser a l'arrel.

## Autoria i llicències

- Autoria: © Mercè Feu (Institut Vil·la Romana, La Garriga).
- **Continguts** (textos, activitats i dibuixos): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ca). Text complet a `LICENSE-CONTINGUTS.txt`.
- **Codi** (HTML, CSS i JavaScript): [GNU AGPL v3](https://www.gnu.org/licenses/agpl-3.0.html). Text complet a `LICENSE`. Cada fitxer de codi comença amb la línia `SPDX-License-Identifier: AGPL-3.0-only`.
- Ús d'IA: [nivell 4 del MIAE](https://jjdeharo.github.io/miae/ca/?nivel=4) (elaborat amb Claude, d'Anthropic, el desembre de 2026).
- Privacitat: no es demana cap dada que surti de l'ordinador. A la pantalla de Palanques només s'escriuen el grup i les inicials (per exemple, «3rE AFM») i, a la pantalla 3, el grup de classe i les inicials de l'equip, que només es mostren al resum; la màquina es desa automàticament només en aquest navegador (`localStorage`).

## Com està organitzat el projecte

| Fitxer o carpeta | Per a què serveix |
|---|---|
| `index.html` | Pantalla d'inici: tria entre les pantalles 1, 2 i 3. Redirigeix els enllaços de màquines antics al simulador. |
| `palanques.html`, `palanques.css`, `js/palanques.js` | Pantalla 1 (Palanques) i pantalla 3 (`?llei`, llei de la palanca). |
| `maquina.html`, `style.css` | Pantalla 2: simulador de la màquina de Rube Goldberg. |
| `js/main.js` | Escena 3D, interacció (posar, moure, girar peces), desfer/refer, càmera, anàlisi, desament automàtic. |
| `js/pieces.js` | Construcció física i visual de les peces (rampes, palanques, carretó, trencanous, canya...). |
| `js/mech.js` | Politja, polispast, cargol i objectiu final. |
| `js/goals.js` | Els 16 objectius en 3D i les seves animacions. |
| `js/data.js` | Catàleg de peces (textos i ajuda), objectius i reptes inicials. |
| `js/ui.js` | Paleta de peces, panell de la peça seleccionada, anàlisi i reptes. |
| `js/link.js` | Codifica i descodifica l'«enllaç de la màquina» (sense servidor). |
| `lib/` | Llibreries externes: three.js i cannon-es (MIT). Incloses al projecte: funciona sense internet un cop descarregat (cal servir-lo amb un servidor local). |
| `LICENSE`, `LICENSE-CONTINGUTS.txt` | Llicències del codi i dels continguts. |

## Llibreries

Carpeta `lib/`: [three.js](https://threejs.org) i [cannon-es](https://github.com/pmndrs/cannon-es), ambdues amb llicència MIT.
