const BACKGROUNDS = 'b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf';

// Per-style options that keep every generated avatar male-presenting, with natural skin and hair colours.
const STYLE_PARAMS = {
  adventurer: 'hair=short01,short02,short03,short04,short05,short06,short07,short08,short09,short10,short11,short12,short13,short14,short15,short16,short17,short18,short19&earringsProbability=0&skinColor=763900,9e5622,ecad80&hairColor=0e0e0e,562306,6a4e35',
  avataaars: 'top=shortFlat,shortRound,shortWaved,shortCurly,theCaesar,theCaesarAndSidePart,sides,dreads01,dreads02,frizzle,shaggy&facialHairProbability=40&accessoriesProbability=0&skinColor=614335,ae5d29,d08b5b,edb98a&hairColor=2c1b18,4a312c,724133&facialHairColor=2c1b18,4a312c',
  micah: 'hair=fonze,mrT,dougFunny,mrClean,dannyPhantom&facialHairProbability=40&earringsProbability=0&baseColor=77311d,ac6651,f9c9b6&hairColor=000000,77311d&facialHairColor=000000,77311d',
  personas: 'hair=shortCombover,shortComboverChops,buzzcut,fade,balding,bald,curlyHighTop&facialHairProbability=40&skinColor=623d36,92594b,b16a5b,d78774,e5a07e&hairColor=362c47,6c4545',
};
const SEEDS = ['Kofi', 'Yaw', 'Kojo', 'Kwesi', 'Kwabena', 'Fiifi', 'Nana', 'Ebo', 'Atta'];

export const AVATAR_OPTIONS = Object.keys(STYLE_PARAMS).flatMap(style => SEEDS.map(seed => `${style}/${seed}`));

// `avatar` is a stored "style/seed" choice; without one the avatar is generated from the name.
export function avatarUrl(avatar, name) {
  const [style, seed] = avatar ? avatar.split('/') : ['adventurer', name || 'user'];
  const params = STYLE_PARAMS[style] ? `&${STYLE_PARAMS[style]}` : '';
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${BACKGROUNDS}${params}`;
}
