// Les recettes et la composition de chaque sandwich.
// PLACE : pour chaque ingredient, la place exacte de chaque morceau (x, y depuis le centre du pain, taille, rotation).
// L'ordre z est fixe par ingredient : tout reste visible, quel que soit l'ordre des gestes.
export const NOM = { pita: 'Pita', painrond: 'Pain rond', poulet: 'Poulet', falafel: 'Falafel', salade: 'Salade', oignon: 'Oignon', cornichon: 'Cornichon', navet: 'Navet', houmous: 'Houmous', aioli: 'Aïoli', saucemix: 'Sauce Mix', concombre: 'Concombre', tomate: 'Tomate', tzatziki: 'Tzatziki', feta: 'Feta', chou: 'Chou rouge' };
export const SAUCE = { aioli: ['#fbf3dc', '#d9c491', '#fffdf4'], houmous: ['#dcae62', '#9c6a2c', '#f3d598'], tzatziki: ['#f7faf0', '#b9c7a4', '#ffffff'], saucemix: ['#f08a2c', '#b4520f', '#ffc07a'] };
export const BACS = { a: ['pita', 'poulet', 'falafel', 'salade', 'oignon', 'cornichon', 'navet', 'houmous', 'aioli', 'saucemix'], b: ['pita', 'poulet', 'salade', 'oignon', 'concombre', 'tomate', 'tzatziki', 'cornichon', 'feta', 'chou'] };
export const REC = {
  shawarma: { nom: 'Shawarma poulet', court: 'Shawarma', bacs: 'a', pain: 'pita', items: ['pita', 'poulet', 'salade', 'oignon', 'cornichon', 'aioli'], dit: 'Avec de la sauce aïoli, s’il vous plaît !', fin: 'fini-shawarma' },
  berliner: { nom: 'Le Berliner', court: 'Berliner', bacs: 'b', pain: 'painrond', items: ['painrond', 'poulet', 'salade', 'tomate', 'oignon', 'chou', 'feta', 'tzatziki'], dit: 'Un Berliner bien garni, s’il vous plaît !', fin: 'fini-berliner' },
  gyros: { nom: 'Gyros poulet', court: 'Gyros', bacs: 'b', pain: 'pita', items: ['pita', 'poulet', 'salade', 'oignon', 'concombre', 'tomate', 'tzatziki'], dit: 'Un gyros avec du tzatziki, merci !', fin: 'fini-gyros' },
  falafel: { nom: 'Sandwich falafel', court: 'Falafel', bacs: 'a', pain: 'pita', items: ['pita', 'houmous', 'falafel', 'salade', 'cornichon', 'navet'], dit: 'Un falafel avec du houmous, merci !', fin: 'fini-falafel' },
};
export const Z = { salade: 1, chou: 2, tomate: 3, concombre: 3.2, poulet: 4, falafel: 4, navet: 5, oignon: 6, cornichon: 7, feta: 8 };
export const PLACE = {
  shawarma: {
    salade: [[-158, 4, .52, -34], [-92, -50, .50, -8], [0, -64, .52, 6], [92, -52, .50, 20], [160, 2, .52, 48], [-70, 40, .50, -50], [66, 42, .50, 60]],
    poulet: [[-112, 2, .56, 14], [-40, -26, .54, 6], [46, -24, .56, 14], [116, 0, .54, 24], [-34, 26, .56, 8], [48, 28, .56, 16]],
    oignon: [[-128, -18, .40, -10], [2, -38, .40, 4], [130, -14, .40, 12]],
    cornichon: [[-74, -20, .38, 0, 0], [62, -28, .38, 0, 1], [-4, 12, .40, 0, 0], [112, 24, .36, 0, 1]],
  },
  gyros: {
    salade: [[-158, 4, .52, -34], [-92, -52, .50, -8], [0, -66, .52, 6], [92, -54, .50, 20], [160, 2, .52, 48], [-70, 40, .50, -50], [66, 42, .50, 60]],
    tomate: [[-126, -16, .47, -6], [-6, -44, .47, 0], [122, -20, .47, 8]],
    concombre: [[-66, -36, .42, 0], [62, -38, .42, 6], [154, 14, .40, 10]],
    poulet: [[-96, 14, .53, 14], [-20, 0, .53, 6], [58, 4, .53, 14], [-44, 36, .52, 10], [34, 38, .52, 18]],
    oignon: [[-128, 14, .36, -8], [8, -14, .37, 4], [118, 20, .36, 10]],
  },
  falafel: {
    salade: [[-158, 4, .52, -34], [-92, -52, .50, -8], [0, -66, .52, 6], [92, -54, .50, 20], [160, 2, .52, 48], [-70, 40, .50, -50], [66, 42, .50, 60]],
    falafel: [[-122, -4, .46, 0], [-42, -22, .48, 60], [42, -22, .48, 140], [122, -4, .46, 220], [0, 22, .50, 300]],
    navet: [[-82, 28, .42, -8], [82, 30, .42, 20], [4, -46, .38, 4], [150, 26, .34, -20]],
    cornichon: [[-128, 34, .35, 0, 0], [-78, -44, .34, 0, 1], [84, -44, .34, 0, 0], [40, 42, .35, 0, 1]],
  },
  berliner: {
    salade: [[-142, 14, .50, -40], [-86, -42, .50, -10], [2, -58, .50, 6], [90, -40, .50, 24], [144, 16, .50, 52], [-62, 50, .50, -56], [62, 50, .50, 64]],
    chou: [[-108, 34, .40, 10], [0, 48, .42, 80], [108, 34, .40, 150], [-20, -30, .38, 40]],
    tomate: [[-106, -10, .45, -6], [0, -34, .45, 0], [106, -10, .45, 8]],
    poulet: [[-74, 18, .50, 12], [2, 2, .52, 6], [72, 20, .50, 18], [-26, 38, .48, 10], [38, 42, .46, 20]],
    oignon: [[-92, -16, .36, -10], [92, -18, .36, 10], [2, -20, .34, 0]],
    feta: [[-116, 30, .25, 0], [-44, -8, .27, 12], [42, -10, .26, -10], [112, 32, .25, 8], [-4, 40, .27, 4], [66, 44, .24, 16]],
  },
};
export const SPRITES = { poulet: 3, salade: 2, oignon: 1, cornichon: 2, navet: 2 };
