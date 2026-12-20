const BACKGROUNDS = 'b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf';
const STYLES = ['adventurer', 'avataaars', 'big-smile', 'lorelei', 'micah', 'personas'];
const SEEDS = ['Kofi', 'Ama', 'Yaw', 'Esi', 'Kojo', 'Abena'];

export const AVATAR_OPTIONS = STYLES.flatMap(style => SEEDS.map(seed => `${style}/${seed}`));

// `avatar` is a stored "style/seed" choice; without one the avatar is generated from the name.
export function avatarUrl(avatar, name) {
  const [style, seed] = avatar ? avatar.split('/') : ['adventurer', name || 'user'];
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${BACKGROUNDS}`;
}
