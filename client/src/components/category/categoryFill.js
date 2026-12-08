// Колір категорії за slug — спільний для плиток на головній і кружечків в адмінці
const FILLS = {
  snidanky: 'bg-lemon',
  'pershi-stravy': 'bg-tangerine',
  'osnovni-stravy': 'bg-sky',
  'stravy-z-ryby': 'bg-lilac',
  salaty: 'bg-lime',
  zakusky: 'bg-mint',
  vypichka: 'bg-apricot',
  deserty: 'bg-pink',
  napoi: 'bg-coral',
};
const PALETTE = Object.values(FILLS);

// Нова категорія, якої тут немає, бере колір палітри за своїм місцем у списку
export function categoryFill(slug, index) {
  return FILLS[slug] ?? PALETTE[index % PALETTE.length];
}
