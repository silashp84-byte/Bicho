
export const ANIMAL_GROUPS = [
  { group: 1, name: 'Avestruz', numbers: ['01', '02', '03', '04'] },
  { group: 2, name: 'Águia', numbers: ['05', '06', '07', '08'] },
  { group: 3, name: 'Burro', numbers: ['09', '10', '11', '12'] },
  { group: 4, name: 'Borboleta', numbers: ['13', '14', '15', '16'] },
  { group: 5, name: 'Cachorro', numbers: ['17', '18', '19', '20'] },
  { group: 6, name: 'Cabra', numbers: ['21', '22', '23', '24'] },
  { group: 7, name: 'Carneiro', numbers: ['25', '26', '27', '28'] },
  { group: 8, name: 'Camelo', numbers: ['29', '30', '31', '32'] },
  { group: 9, name: 'Cobra', numbers: ['33', '34', '35', '36'] },
  { group: 10, name: 'Coelho', numbers: ['37', '38', '39', '40'] },
  { group: 11, name: 'Cavalo', numbers: ['41', '42', '43', '44'] },
  { group: 12, name: 'Elefante', numbers: ['45', '46', '47', '48'] },
  { group: 13, name: 'Galo', numbers: ['49', '50', '51', '52'] },
  { group: 14, name: 'Gato', numbers: ['53', '54', '55', '56'] },
  { group: 15, name: 'Jacaré', numbers: ['57', '58', '59', '60'] },
  { group: 16, name: 'Leão', numbers: ['61', '62', '63', '64'] },
  { group: 17, name: 'Macaco', numbers: ['65', '66', '67', '68'] },
  { group: 18, name: 'Porco', numbers: ['69', '70', '71', '72'] },
  { group: 19, name: 'Pavão', numbers: ['73', '74', '75', '76'] },
  { group: 20, name: 'Peru', numbers: ['77', '78', '79', '80'] },
  { group: 21, name: 'Touro', numbers: ['81', '82', '83', '84'] },
  { group: 22, name: 'Tigre', numbers: ['85', '86', '87', '88'] },
  { group: 23, name: 'Urso', numbers: ['89', '90', '91', '92'] },
  { group: 24, name: 'Veado', numbers: ['93', '94', '95', '96'] },
  { group: 25, name: 'Vaca', numbers: ['97', '98', '99', '00'] },
];

export const getAnimalByNumber = (numStr: string): string => {
  const lastTwo = numStr.slice(-2);
  const val = parseInt(lastTwo);
  if (val === 0) return 'Vaca'; // Special case for 00
  const groupIdx = Math.ceil(val / 4) - 1;
  const clampedIdx = Math.max(0, Math.min(24, isNaN(groupIdx) ? 0 : groupIdx));
  return ANIMAL_GROUPS[clampedIdx].name;
};
