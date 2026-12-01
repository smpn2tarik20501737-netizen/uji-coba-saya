import { RobotConfig, RobotId } from '../types/game';

export const ROBOTS: RobotConfig[] = [
  {
    id: 'eco',
    name: 'ECO BOT',
    tagline: 'Lincah & Ramah Lingkungan',
    description:
      'Robot biru-putih bertenaga surya yang sangat responsif di tikungan tajam dan stabil melompati rintangan.',
    specialAbility: 'Kelincahan perpindahan jalur +18% & stabilitas tinggi',
    primaryColor: '#0EA5E9',
    secondaryColor: '#F1F5F9',
    accentColor: '#22D3EE',
    glowColor: '#38BDF8',
    stats: {
      speed: 82,
      agility: 96,
      energy: 86,
      boost: 84,
    },
    modifiers: {
      speedMult: 1.0,
      laneSwitchSpeed: 15,
      magnetRadius: 2.3,
      boostDuration: 5.0,
      boostChargeMult: 1.05,
    },
  },
  {
    id: 'fire',
    name: 'FIRE BOT',
    tagline: 'Semburan Api Nitro',
    description:
      'Robot merah-oranye dengan reaktor termal yang menghasilkan efek api menyala dan durasi BOOST lebih lama.',
    specialAbility: 'Durasi BOOST 6 detik & daya ledak nitro maksimal',
    primaryColor: '#F97316',
    secondaryColor: '#DC2626',
    accentColor: '#FACC15',
    glowColor: '#FB923C',
    stats: {
      speed: 88,
      agility: 82,
      energy: 80,
      boost: 98,
    },
    modifiers: {
      speedMult: 1.04,
      laneSwitchSpeed: 12.5,
      magnetRadius: 2.1,
      boostDuration: 6.0,
      boostChargeMult: 1.1,
    },
  },
  {
    id: 'speed',
    name: 'SPEED BOT',
    tagline: 'Kecepatan Supersonik',
    description:
      'Robot kuning aerodinamis dengan spoiler turbo dan roda energi untuk menembus rekor waktu tercepat.',
    specialAbility: 'Kecepatan dasar +12% & akselerasi puncak instan',
    primaryColor: '#FACC15',
    secondaryColor: '#1E293B',
    accentColor: '#38BDF8',
    glowColor: '#FDE047',
    stats: {
      speed: 98,
      agility: 90,
      energy: 78,
      boost: 86,
    },
    modifiers: {
      speedMult: 1.12,
      laneSwitchSpeed: 13.8,
      magnetRadius: 2.1,
      boostDuration: 5.0,
      boostChargeMult: 1.0,
    },
  },
  {
    id: 'energy',
    name: 'ENERGY BOT',
    tagline: 'Kolektor Energi Plasma',
    description:
      'Robot hijau neon dengan medan magnet plasma yang menarik koin, kristal, dan bintang dari jarak lebih jauh.',
    specialAbility: 'Radius magnet energi +40% & pengisian BOOST +25%',
    primaryColor: '#22C55E',
    secondaryColor: '#E2E8F0',
    accentColor: '#06B6D4',
    glowColor: '#4ADE80',
    stats: {
      speed: 84,
      agility: 85,
      energy: 98,
      boost: 92,
    },
    modifiers: {
      speedMult: 1.02,
      laneSwitchSpeed: 13.0,
      magnetRadius: 3.4,
      boostDuration: 5.2,
      boostChargeMult: 1.25,
    },
  },
];

export const ROBOT_MAP: Record<RobotId, RobotConfig> = {
  eco: ROBOTS[0],
  fire: ROBOTS[1],
  speed: ROBOTS[2],
  energy: ROBOTS[3],
};
