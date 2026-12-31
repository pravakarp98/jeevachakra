import { RASHIS } from './celestial-data';
import { KundliReport, PlanetId } from './types';
import { AvakahadaInfo, JaiminiExtras } from './vedic-extensions';

export interface ReportSection {
  id: string;
  title: string;
  subtitle: string;
  rating: 'Strong' | 'Balanced' | 'Focus Area';
  keyFactors: string[];
  paragraphs: string[];
}

export interface LagnaProfile {
  overview: string;
  strengths: string[];
  watchouts: string[];
  careerAffinities: string;
  relationshipStyle: string;
  healthTendency: string;
}

const LAGNA_PROFILES: Record<number, LagnaProfile> = {
  0: {
    overview: 'Aries (Mesha) rising brings direct initiative, pioneering energy, and an instinct to act first and refine along the way.',
    strengths: ['Courage under pressure', 'Fast decision-making', 'Self-starting leadership'],
    watchouts: ['Impatience with slow processes', 'Burnout from over-committing', 'Reactive speech in conflict'],
    careerAffinities: 'Engineering, defense, surgery, athletics, startups, and operations leadership.',
    relationshipStyle: 'Warm, protective, and candid — values autonomy alongside wholehearted loyalty.',
    healthTendency: 'Strong vitality with sensitivity around the head, heat, and pacing rest.',
  },
  1: {
    overview: 'Taurus (Vrishabha) rising grounds life in steadiness, sensory refinement, persistence, and a natural instinct for enduring value.',
    strengths: ['Emotional poise & patience', 'Financial stewardship', 'Artistic & aesthetic sensibility'],
    watchouts: ['Resistance to sudden change', 'Over-attachment to comfort', 'Stubbornness during stalemates'],
    careerAffinities: 'Finance, architecture, design, hospitality, agriculture, luxury, and media.',
    relationshipStyle: 'Devoted, consistent, and deeply loyal — builds trust slowly and protects it fiercely.',
    healthTendency: 'Sturdy constitution; care around the throat, neck, voice, and dietary balance.',
  },
  2: {
    overview: 'Gemini (Mithuna) rising radiates curiosity, agility, wit, and a gift for translating complex ideas across people and disciplines.',
    strengths: ['Rapid learning & communication', 'Adaptability', 'Analytical versatility'],
    watchouts: ['Scattered attention across projects', 'Over-thinking emotional questions', 'Restless nervous energy'],
    careerAffinities: 'Software, writing, journalism, trading, education, consulting, and product design.',
    relationshipStyle: 'Playful, conversational, and mentally stimulated — thrives on shared curiosity.',
    healthTendency: 'Active nervous system; benefits from steady sleep, breathing habits, and shoulder/arm mobility.',
  },
  3: {
    overview: 'Cancer (Karka) rising combines deep emotional intelligence with protective warmth, strong intuition, and dedication to home and belonging.',
    strengths: ['Empathy & caretaking', 'Retentive memory', 'Creative imagination'],
    watchouts: ['Mood sensitivity to surroundings', 'Holding onto past hurts', 'Indirect communication when guarded'],
    careerAffinities: 'Healthcare, counseling, hospitality, real estate, teaching, marine/food industries, and design.',
    relationshipStyle: 'Nurturing, fiercely loyal, and family-oriented — seeks emotional safety above flash.',
    healthTendency: 'Sensitive digestion and chest/fluid balance; thrives in calm routines.',
  },
  4: {
    overview: 'Leo (Simha) rising carries solar warmth, natural dignity, creative presence, and an innate drive to lead with generosity and purpose.',
    strengths: ['Charismatic authority', 'Loyalty & big-heartedness', 'Creative self-expression'],
    watchouts: ['Pride hindering feedback', 'Need for constant recognition', 'Over-extending for others'],
    careerAffinities: 'Executive leadership, governance, entertainment, law, architecture, and entrepreneurship.',
    relationshipStyle: 'Romantic, proud, and protective — thrives when appreciated sincerely.',
    healthTendency: 'Robust constitution; mindful care for the heart, upper spine, and eye strain.',
  },
  5: {
    overview: 'Virgo (Kanya) rising excels at discernment, craftsmanship, structured problem-solving, and turning vision into reliable reality.',
    strengths: ['Precision & analytical rigor', 'Helpful service mindset', 'Practical resourcefulness'],
    watchouts: ['Perfectionism delaying launches', 'Self-criticism & worry', 'Over-analyzing small flaws'],
    careerAffinities: 'Data science, medicine, accounting, editing, engineering, auditing, and wellness.',
    relationshipStyle: 'Attentive, thoughtful, and dependable — shows love through consistent practical care.',
    healthTendency: 'Sensitive digestive/solar-plexus rhythm; thrives on clean routines and low clutter.',
  },
  6: {
    overview: 'Libra (Tula) rising seeks proportion, fairness, social grace, and harmony — naturally perceiving both sides of every equation.',
    strengths: ['Diplomacy & negotiation', 'Refined taste & balance', 'Partnership intelligence'],
    watchouts: ['Indecision under pressure', 'People-pleasing at personal cost', 'Avoidance of necessary conflict'],
    careerAffinities: 'Law, diplomacy, design, marketing, PR, fashion, architecture, and strategic partnerships.',
    relationshipStyle: 'Idealistic, cooperative, and deeply relational — flourishes in equal partnership.',
    healthTendency: 'Balanced temperament; keep hydration, lower-back posture, and kidney wellness steady.',
  },
  7: {
    overview: 'Scorpio (Vrishchika) rising possesses quiet intensity, emotional depth, investigative sharpness, and extraordinary capacity for reinvention.',
    strengths: ['Unshakable resilience', 'Psychological insight', 'Strategic focus'],
    watchouts: ['Guarded secrecy', 'All-or-nothing extremes', 'Slowness to forgive betrayal'],
    careerAffinities: 'Research, cybersecurity, surgery, psychology, crisis management, finance, and investigation.',
    relationshipStyle: 'Deeply committed, transformative, and fiercely private — values absolute honesty.',
    healthTendency: 'Strong regenerative capacity; balance stress release and pelvic/reproductive health.',
  },
  8: {
    overview: 'Sagittarius (Dhanu) rising moves through life with philosophical optimism, principled integrity, curiosity for truth, and a broad horizon.',
    strengths: ['Big-picture wisdom', 'Ethical candor', 'Natural teaching ability'],
    watchouts: ['Blunt honesty', 'Restlessness with routine detail', 'Over-optimistic risk taking'],
    careerAffinities: 'Education, law, publishing, philosophy, international trade, travel, and advisory roles.',
    relationshipStyle: 'Open-hearted, honest, and freedom-respecting — loves growing alongside a partner.',
    healthTendency: 'Energetic frame; maintain hip/thigh flexibility and balanced liver/metabolic habits.',
  },
  9: {
    overview: 'Capricorn (Makara) rising embodies steady ambition, patience, structural discipline, and the ability to climb higher with every passing decade.',
    strengths: ['Long-horizon perseverance', 'Dependable judgment', 'Executive maturity'],
    watchouts: ['Carrying too much alone', 'Excessive austerity or pessimism', 'Workaholism crowding out rest'],
    careerAffinities: 'Engineering, finance, administration, infrastructure, law, operations, and institutional leadership.',
    relationshipStyle: 'Reserved at first, deeply steadfast over time — demonstrates love through loyalty and provision.',
    healthTendency: 'Enduring stamina that matures with age; care for knees, joints, bones, and recovery time.',
  },
  10: {
    overview: 'Aquarius (Kumbha) rising brings independent thinking, civic vision, inventive originality, and a humanitarian lens on society and systems.',
    strengths: ['Original systems thinking', 'Objective fairness', 'Community vision'],
    watchouts: ['Emotional detachment under strain', 'Fixed intellectual stances', 'Feeling misunderstood in convention'],
    careerAffinities: 'Technology, science, AI/systems design, social innovation, aviation, and network platforms.',
    relationshipStyle: 'Friendship-first, respectful of individuality, and drawn to shared ideals.',
    healthTendency: 'Sensitive circulation and calves/ankles; benefits from regular walking and screen breaks.',
  },
  11: {
    overview: 'Pisces (Meena) rising blends boundless empathy, poetic imagination, contemplative wisdom, and subtle attunement to the unseen.',
    strengths: ['Compassion & intuition', 'Artistic creativity', 'Grace under transition'],
    watchouts: ['Porous emotional boundaries', 'Escapism during stress', 'Over-idealizing commitments'],
    careerAffinities: 'Design, music, medicine, psychology, spiritual education, cinema, research, and philanthropy.',
    relationshipStyle: 'Tender, devoted, and soulful — flourishes with clarity, warmth, and grounding.',
    healthTendency: 'Sensitive nervous system and feet; thrives with restful sleep, hydration, and calm spaces.',
  },
};

const ratingFromBindus = (pts: number): ReportSection['rating'] =>
  pts >= 30 ? 'Strong' : pts >= 25 ? 'Balanced' : 'Focus Area';

function describeOccupants(report: KundliReport, houseIdx: number): string {
  const h = report.houses[houseIdx];
  if (h.occupants.length === 0) {
    return `House ${h.house} (${h.rashi.english}) holds no natal planets, so its results are guided mainly by its lord ${h.lord} placed in House ${h.lordHouse} and aspects from ${h.aspectingPlanets.length ? h.aspectingPlanets.join(', ') : 'no classical graha'}.`;
  }
  const names = h.occupants.map((id) => {
    const p = report.planets.find((x) => x.id === id);
    return p ? `${p.name} (${p.dignity}${p.isRetrograde ? ', R' : ''})` : id;
  });
  return `Occupied by ${names.join(', ')}, directly activating House ${h.house} themes (${h.signification.toLowerCase()}).`;
}

export function generateLifeReport(report: KundliReport): ReportSection[] {
  const h = report.houses;
  const byId = Object.fromEntries(report.planets.map((p) => [p.id, p]));
  const venus = byId.Venus;
  const jup = byId.Jupiter;
  const sat = byId.Saturn;
  const moon = byId.Moon;
  const merc = byId.Mercury;
  const sun = byId.Sun;

  const yogasNames = report.yogas
    .filter((y) => y.category !== 'Dosha' && !y.cancelled && y.id !== 'papa-kartari-lagna' && y.id !== 'guru-chandala' && y.id !== 'shakata-yoga')
    .map((y) => y.name)
    .slice(0, 5);

  return [
    {
      id: 'personality',
      title: 'Mind, Identity & Vitality',
      subtitle: 'Houses 1 & 5 · Sun & Moon signature',
      rating: ratingFromBindus(h[0].savBindus),
      keyFactors: [
        `Lagna: ${RASHIS[report.lagna.rashi].english} (Lord ${h[0].lord} in H${h[0].lordHouse})`,
        `Moon: ${report.moonRashi.english} · ${report.panchang.nakshatra.name}`,
        `Sun: ${report.sunRashi.english} (H${sun.house})`,
      ],
      paragraphs: [
        `With ${RASHIS[report.lagna.rashi].english} rising (${report.lagna.dmsShort}): ${LAGNA_PROFILES[report.lagna.rashi].overview}`,
        `${describeOccupants(report, 0)} Meanwhile, the Moon in ${report.moonRashi.english} (${moon.nakshatra.name} Pada ${moon.pada}) shapes emotional instincts, while the Sun in ${report.sunRashi.english} (${sun.dignity}) anchors self-expression and confidence.`,
      ],
    },
    {
      id: 'career',
      title: 'Work, Karma & Career',
      subtitle: 'Houses 10 & 6 · Saturn & Sun · D10 lens',
      rating: ratingFromBindus(h[9].savBindus),
      keyFactors: [
        `10th House: ${h[9].rashi.english} (${h[9].savBindus} SAV pts)`,
        `10th Lord: ${h[9].lord} in House ${h[9].lordHouse}`,
        `Saturn: ${RASHIS[sat.rashi].english} (H${sat.house}, ${sat.dignity})`,
      ],
      paragraphs: [
        `Your 10th house of karma, career, and occupation falls in ${h[9].rashi.english}, ruled by ${h[9].lord} placed in House ${h[9].lordHouse} (${h[h[9].lordHouse - 1].signification.toLowerCase()}). ${describeOccupants(report, 9)}`,
        `Natural career strengths tilt toward ${LAGNA_PROFILES[report.lagna.rashi].careerAffinities.toLowerCase()} Cross-checking D10 (Dashamsa) alongside Saturn's placement in House ${sat.house} highlights where sustained effort compounds into lasting authority.`,
      ],
    },
    {
      id: 'money',
      title: 'Money, Savings & Income',
      subtitle: 'Houses 2 & 11 · Jupiter & Dhana Yogas',
      rating: ratingFromBindus(Math.round((h[1].savBindus + h[10].savBindus) / 2)),
      keyFactors: [
        `2nd House (Wealth): ${h[1].rashi.english} · ${h[1].savBindus} pts`,
        `11th House (Income): ${h[10].rashi.english} · ${h[10].savBindus} pts`,
        `Jupiter: ${RASHIS[jup.rashi].english} (H${jup.house}, ${jup.dignity})`,
      ],
      paragraphs: [
        `Sustained wealth and family resources are mapped by your 2nd house (${h[1].rashi.english}, lord ${h[1].lord} in H${h[1].lordHouse}) and incoming cashflow by your 11th house (${h[10].rashi.english}, lord ${h[10].lord} in H${h[10].lordHouse}).`,
        `${describeOccupants(report, 10)} ${yogasNames.length ? `Supportive chart patterns detected include ${yogasNames.join(', ')}.` : 'Financial growth stays steadier through disciplined long-term accumulation rather than impulsive risk.'}`,
      ],
    },
    {
      id: 'love',
      title: 'Love, Marriage & Partnerships',
      subtitle: 'Houses 7 & 5 · Venus & D9 Navamsa',
      rating: ratingFromBindus(h[6].savBindus),
      keyFactors: [
        `7th House: ${h[6].rashi.english} (${h[6].savBindus} SAV pts)`,
        `7th Lord: ${h[6].lord} in House ${h[6].lordHouse}`,
        `Venus: ${RASHIS[venus.rashi].english} (H${venus.house}, D9: ${RASHIS[venus.navamsaRashi].short})`,
      ],
      paragraphs: [
        `Partnership and marriage themes sit in your 7th house (${h[6].rashi.english}), governed by ${h[6].lord} in House ${h[6].lordHouse}. ${describeOccupants(report, 6)}`,
        `Venus in ${RASHIS[venus.rashi].english} (${venus.dignity}) shapes affection and relational style — ${LAGNA_PROFILES[report.lagna.rashi].relationshipStyle.toLowerCase()} ${report.manglik.isManglik ? `Note: Mars stands in House ${report.manglik.marsHouseLagna}, signaling strong passion and directness in close bonds.` : 'No strong Kuja Dosha from the Ascendant is indicated.'}`,
      ],
    },
    {
      id: 'health',
      title: 'Health, Energy & Body Areas',
      subtitle: 'Houses 1, 6 & 8 · Twelve-House Anatomy',
      rating: ratingFromBindus(h[0].savBindus),
      keyFactors: [
        `1st House Vitality: ${h[0].savBindus} SAV pts`,
        `6th House (Sickness / Routine): ${h[5].rashi.english} (${h[5].body})`,
        `8th House (Chronic / Longevity): ${h[7].rashi.english} (${h[7].body})`,
      ],
      paragraphs: [
        `General vitality draws from your ${RASHIS[report.lagna.rashi].english} rising sign — ${LAGNA_PROFILES[report.lagna.rashi].healthTendency.toLowerCase()}`,
        `From the Twelve Houses framework, sensitive body zones relate most directly to houses holding active malefics or low bindu counts (6th: ${h[5].body.toLowerCase()}; 8th: ${h[7].body.toLowerCase()}; 12th: ${h[11].body.toLowerCase()}). Treat astrology as reflective wellness awareness, never medical advice.`,
      ],
    },
    {
      id: 'home-learning',
      title: 'Home, Family & Decision Ability',
      subtitle: 'Houses 4 & 5 · Mercury & Moon',
      rating: ratingFromBindus(Math.round((h[3].savBindus + h[4].savBindus) / 2)),
      keyFactors: [
        `4th House (Home / Mother): ${h[3].rashi.english} (${h[3].savBindus} pts)`,
        `5th House (Intellect): ${h[4].rashi.english} (${h[4].savBindus} pts)`,
        `Mercury: ${RASHIS[merc.rashi].english} (H${merc.house}, ${merc.dignity})`,
      ],
      paragraphs: [
        `Home, emotional peace, and heart matters connect to your 4th house (${h[3].rashi.english}), ruled by ${h[3].lord} in House ${h[3].lordHouse}. ${describeOccupants(report, 3)}`,
        `Intelligence, creativity, and decision ability operate through your 5th house (${h[4].rashi.english}) alongside Mercury in ${RASHIS[merc.rashi].english} (${merc.dignity}${merc.isRetrograde ? ', retrograde reflective thinker' : ''}).`,
      ],
    },
    {
      id: 'dharma-growth',
      title: 'Wisdom, Philosophy & Foreign Horizons',
      subtitle: 'Houses 9 & 12 · Jupiter & Spiritual Path',
      rating: ratingFromBindus(h[8].savBindus),
      keyFactors: [
        `9th House (Guru / Dharma): ${h[8].rashi.english} (${h[8].savBindus} pts)`,
        `12th House (Foreign / Retreat): ${h[11].rashi.english} (${h[11].savBindus} pts)`,
        `Atmakaraka: ${report.atmakaraka.name} (${report.atmakaraka.dmsShort})`,
      ],
      paragraphs: [
        `Your 9th house of guru, teacher, and higher philosophy sits in ${h[8].rashi.english} with lord ${h[8].lord} in House ${h[8].lordHouse}. Your Atmakaraka (soul significator) is ${report.atmakaraka.name} in ${RASHIS[report.atmakaraka.rashi].english} (D9: ${RASHIS[report.atmakaraka.navamsaRashi].english}).`,
        `The 12th house (${h[11].rashi.english}) governs solitude, ashrams, foreign lands, and time away. ${describeOccupants(report, 11)}`,
      ],
    },
  ];
}

export function generateLagnaReport(report: KundliReport) {
  const lagnaIdx = report.lagna.rashi;
  const rashi = RASHIS[lagnaIdx];
  const profile = LAGNA_PROFILES[lagnaIdx];
  const h1 = report.houses[0];
  const lagnaLordPos = report.planets.find((p) => p.id === h1.lord)!;
  const d9Lagna = RASHIS[report.charts.D9.lagnaRashi];

  return {
    rashi,
    dms: report.lagna.dms,
    nakshatra: report.lagna.nakshatra,
    pada: report.lagna.pada,
    lord: h1.lord,
    lordHouse: h1.lordHouse,
    lordSign: RASHIS[lagnaLordPos.rashi].english,
    lordDignity: lagnaLordPos.dignity,
    lordMeaning: report.houses[h1.lordHouse - 1].signification,
    d9Lagna,
    occupants: h1.occupants as PlanetId[],
    aspects: h1.aspectingPlanets,
    savBindus: h1.savBindus,
    profile,
  };
}

export function generateMoonNakshatraReport(
  report: KundliReport,
  avakahada: AvakahadaInfo,
  jaimini: JaiminiExtras,
) {
  const moonPos = report.planets.find((p) => p.id === 'Moon')!;
  const baseProfile = LAGNA_PROFILES[moonPos.rashi];
  const moonProfile = {
    ...baseProfile,
    overview: baseProfile.overview.replace(
      /\brising\b/i,
      'Moon sign',
    ),
  };
  return {
    moonRashi: report.moonRashi,
    moonDms: moonPos.dms,
    moonHouse: moonPos.house,
    moonDignity: moonPos.dignity,
    nakshatra: moonPos.nakshatra,
    pada: moonPos.pada,
    syllable: avakahada.nameSyllable,
    allSyllables: avakahada.allSyllables,
    moonProfile,
    ishtDevataSign: RASHIS[jaimini.ishtDevataSign].english,
    ishtDevataDeities: jaimini.ishtDevataDeities,
  };
}
