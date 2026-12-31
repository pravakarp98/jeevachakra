import { PLANET_META, RASHIS } from './celestial-data';
import {
  HouseInfo,
  KundliReport,
  PlanetId,
  PlanetPosition,
  SevenGrahaId,
  YogaResult,
} from './types';

function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

function houseDist(fromRashi: number, toRashi: number): number {
  return ((toRashi - fromRashi + 12) % 12) + 1;
}

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

const isKendra = (h: number) => h === 1 || h === 4 || h === 7 || h === 10;
const isTrikona = (h: number) => h === 1 || h === 5 || h === 9;
const isDusthana = (h: number) => h === 6 || h === 8 || h === 12;
const isUpachaya = (h: number) => h === 3 || h === 6 || h === 10 || h === 11;

const isStrongDignity = (p: PlanetPosition) =>
  p.dignity === 'Exalted' || p.dignity === 'Own Sign' || p.dignity === 'Moolatrikona';

const isFriendlyOrBetter = (p: PlanetPosition) =>
  isStrongDignity(p) || p.dignity === 'Great Friend' || p.dignity === 'Friend';

const FIVE_TARAS: SevenGrahaId[] = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const NATURAL_BENEFICS_NO_MOON: SevenGrahaId[] = ['Mercury', 'Jupiter', 'Venus'];
const ALL_BENEFICS: PlanetId[] = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
const ALL_MALEFICS: PlanetId[] = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];

export interface EvaluatedYogasBundle {
  present: YogaResult[];
  allChecked: YogaResult[];
  manglik: KundliReport['manglik'];
  kaalSarp: KundliReport['kaalSarp'];
}

/**
 * Pure deterministic BPHS classical yoga & dosha evaluator.
 * Produces both strictly `present` yogas (used by Overview, Life Report, Print, Strengths)
 * and the full `allChecked` catalog (allowing the Yogas tab to explain why famous yogas
 * like Gajakesari, Hamsa, Ruchaka, etc. are or are not active in a chart).
 * Zero remedies anywhere — strictly informational astronomical & classical mappings.
 */
export function evaluateClassicalYogas(
  lagna: PlanetPosition,
  planets: PlanetPosition[],
  byId: Record<PlanetId, PlanetPosition>,
  houses: HouseInfo[],
): EvaluatedYogasBundle {
  const allChecked: YogaResult[] = [];
  const push = (y: YogaResult) => {
    allChecked.push(y);
  };

  const sun = byId.Sun;
  const moon = byId.Moon;
  const mars = byId.Mars;
  const mercury = byId.Mercury;
  const jupiter = byId.Jupiter;
  const venus = byId.Venus;
  const saturn = byId.Saturn;
  const rahu = byId.Rahu;
  const ketu = byId.Ketu;
  const seven: PlanetPosition[] = [sun, moon, mars, mercury, jupiter, venus, saturn];

  const signName = (idx: number) => RASHIS[idx].english;
  const namesOf = (list: PlanetPosition[]) => list.map((p) => p.name).join(', ');

  // 1. Gajakesari Yoga
  const jupFromMoon = houseDist(moon.rashi, jupiter.rashi);
  const gkPresent = isKendra(jupFromMoon);
  push({
    id: 'gajakesari',
    name: 'Gajakesari Yoga',
    sanskrit: 'गजकेसरी योग',
    category: 'Auspicious',
    present: gkPresent,
    strength: !gkPresent
      ? 'Mild'
      : isStrongDignity(jupiter) || isStrongDignity(moon)
        ? 'Strong'
        : jupiter.dignity === 'Debilitated' || jupiter.isCombust
          ? 'Mild'
          : 'Moderate',
    planets: ['Jupiter', 'Moon'],
    rule: 'Jupiter occupies a Kendra (1st, 4th, 7th, or 10th) from the Moon.',
    trigger: `Jupiter (${signName(jupiter.rashi)}, H${jupiter.house}) is in the ${ordinal(jupFromMoon)} house from Moon (${signName(moon.rashi)}, H${moon.house}).`,
    description: gkPresent
      ? 'Bestows wisdom, emotional resilience, public respect, and steady prosperity that endures setbacks.'
      : 'Not active in this chart because Jupiter does not fall in a Kendra from the Moon.',
  });

  // 2. Budha-Aditya Yoga
  const baPresent = sun.rashi === mercury.rashi;
  push({
    id: 'budha-aditya',
    name: 'Budha-Aditya Yoga',
    sanskrit: 'बुधादित्य योग',
    category: 'Auspicious',
    present: baPresent,
    strength: !baPresent
      ? 'Mild'
      : mercury.isCombust
        ? 'Mild'
        : isStrongDignity(sun) || isStrongDignity(mercury)
          ? 'Strong'
          : 'Moderate',
    planets: ['Sun', 'Mercury'],
    rule: 'Sun and Mercury conjoin in the exact same sidereal zodiac sign.',
    trigger: baPresent
      ? `Sun and Mercury both occupy ${signName(sun.rashi)} (House ${sun.house})${mercury.isCombust ? ' — Mercury is combust' : ' — cleanly separated'}.`
      : `Sun is in ${signName(sun.rashi)} (H${sun.house}) while Mercury is in ${signName(mercury.rashi)} (H${mercury.house}).`,
    description: baPresent
      ? mercury.isCombust
        ? 'Sun and Mercury unite in one sign (with Mercury combust), blending sharp intellect with executive authority.'
        : 'Sun and Mercury conjoin cleanly without combustion, amplifying analytical clarity, eloquence, and leadership.'
      : 'Not active because Sun and Mercury occupy separate signs.',
  });

  // 3. Chandra-Mangala Yoga
  const maFromMo = houseDist(moon.rashi, mars.rashi);
  const cmPresent = maFromMo === 1 || maFromMo === 7;
  push({
    id: 'chandra-mangala',
    name: 'Chandra-Mangala Yoga',
    sanskrit: 'चन्द्र-मंगल योग',
    category: 'Dhana',
    present: cmPresent,
    strength: cmPresent ? (maFromMo === 1 ? 'Strong' : 'Moderate') : 'Mild',
    planets: ['Moon', 'Mars'],
    rule: 'Moon and Mars conjoin in the same sign or mutually oppose (1st / 7th axis).',
    trigger: `Mars (${signName(mars.rashi)}) is in the ${ordinal(maFromMo)} house from Moon (${signName(moon.rashi)}).`,
    description: cmPresent
      ? 'Links emotional drive with Martian action, fostering enterprising energy, commercial acumen, and financial willpower.'
      : 'Not active because Moon and Mars neither conjoin nor directly oppose each other.',
  });

  // 4. Pancha Mahapurusha Yogas (5 classical great-person yogas)
  const mahapurushaSpecs: Array<{
    id: string;
    planet: PlanetPosition;
    name: string;
    sanskrit: string;
    desc: string;
  }> = [
    {
      id: 'ruchaka-yoga',
      planet: mars,
      name: 'Ruchaka Yoga',
      sanskrit: 'रुचक योग',
      desc: 'Mars strong in a Kendra — courage, command, physical vitality, and protective leadership.',
    },
    {
      id: 'bhadra-yoga',
      planet: mercury,
      name: 'Bhadra Yoga',
      sanskrit: 'भद्र योग',
      desc: 'Mercury strong in a Kendra — keen intellect, eloquence, analytical mastery, and business skill.',
    },
    {
      id: 'hamsa-yoga',
      planet: jupiter,
      name: 'Hamsa Yoga',
      sanskrit: 'हंस योग',
      desc: 'Jupiter strong in a Kendra — ethical grace, wisdom, learning, and broad spiritual respect.',
    },
    {
      id: 'malavya-yoga',
      planet: venus,
      name: 'Malavya Yoga',
      sanskrit: 'मालव्य योग',
      desc: 'Venus strong in a Kendra — artistic sensitivity, harmony, charisma, and material refinement.',
    },
    {
      id: 'shasha-yoga',
      planet: saturn,
      name: 'Shasha Yoga',
      sanskrit: 'शश योग',
      desc: 'Saturn strong in a Kendra — discipline, enduring authority, patience, and organizational command.',
    },
  ];
  for (const spec of mahapurushaSpecs) {
    const ok = isStrongDignity(spec.planet) && isKendra(spec.planet.house);
    push({
      id: spec.id,
      name: spec.name,
      sanskrit: spec.sanskrit,
      category: 'Mahapurusha',
      present: ok,
      strength: ok ? 'Strong' : 'Mild',
      planets: [spec.planet.id],
      rule: `${spec.planet.name} sits in its own, Moolatrikona, or exaltation sign inside a Kendra (H1, H4, H7, or H10).`,
      trigger: `${spec.planet.name} is ${spec.planet.dignity} in ${signName(spec.planet.rashi)} (House ${spec.planet.house}).`,
      description: ok
        ? spec.desc
        : `Requires ${spec.planet.name} in own/exalted sign AND a Kendra house (1, 4, 7, or 10).`,
    });
  }

  // 5. Saraswati Yoga
  const saraswatiHouses = [1, 2, 4, 5, 7, 9, 10];
  const saraswatiOk =
    saraswatiHouses.includes(jupiter.house) &&
    saraswatiHouses.includes(venus.house) &&
    saraswatiHouses.includes(mercury.house) &&
    isFriendlyOrBetter(jupiter);
  push({
    id: 'saraswati-yoga',
    name: 'Saraswati Yoga',
    sanskrit: 'सरस्वती योग',
    category: 'Auspicious',
    present: saraswatiOk,
    strength: saraswatiOk && isStrongDignity(jupiter) ? 'Strong' : 'Moderate',
    planets: ['Jupiter', 'Venus', 'Mercury'],
    rule: 'Jupiter, Venus, and Mercury all occupy H1, H2, H4, H5, H7, H9, or H10, with Jupiter well dignified.',
    trigger: `Jupiter H${jupiter.house} (${jupiter.dignity}), Venus H${venus.house}, Mercury H${mercury.house}.`,
    description: saraswatiOk
      ? 'Celebrated combination for scholarship, creative expression, writing, music, and refined intellectual authority.'
      : 'Not active because one or more of Jupiter, Venus, Mercury falls outside houses 1/2/4/5/7/9/10 or Jupiter lacks dignity.',
  });

  // 6. Lakshmi Yoga
  const lord1 = byId[houses[0].lord];
  const lord9 = byId[houses[8].lord];
  const lakshmiOk =
    isStrongDignity(lord9) &&
    (isKendra(lord9.house) || isTrikona(lord9.house)) &&
    isFriendlyOrBetter(lord1) &&
    !isDusthana(lord1.house);
  push({
    id: 'lakshmi-yoga',
    name: 'Lakshmi Yoga',
    sanskrit: 'लक्ष्मी योग',
    category: 'Dhana',
    present: lakshmiOk,
    strength: lakshmiOk ? 'Strong' : 'Mild',
    planets: Array.from(new Set([lord9.id, lord1.id])),
    rule: '9th lord sits exalted/own in a Kendra or Trikona while the Lagna lord is well placed and dignified.',
    trigger: `9th lord ${lord9.name} (${lord9.dignity}, H${lord9.house}); Lagna lord ${lord1.name} (${lord1.dignity}, H${lord1.house}).`,
    description: lakshmiOk
      ? 'Combines dharmic fortune (9th) with strong personal vitality (1st), supporting lasting abundance and goodwill.'
      : 'Not active in this chart — requires strong 9th lord in Kendra/Trikona and a dignified, non-dusthana Lagna lord.',
  });

  // 7. Amala Yoga
  const beneficsIn10Lagna = NATURAL_BENEFICS_NO_MOON.map((id) => byId[id]).filter((p) => p.house === 10);
  const beneficsIn10Moon = NATURAL_BENEFICS_NO_MOON.map((id) => byId[id]).filter(
    (p) => houseDist(moon.rashi, p.rashi) === 10,
  );
  const amalaPlanets = Array.from(new Set([...beneficsIn10Lagna, ...beneficsIn10Moon].map((p) => p.id)));
  const amalaOk = amalaPlanets.length > 0;
  push({
    id: 'amala-yoga',
    name: 'Amala Yoga',
    sanskrit: 'अमल योग',
    category: 'Auspicious',
    present: amalaOk,
    strength: beneficsIn10Lagna.length > 0 && beneficsIn10Moon.length > 0 ? 'Strong' : 'Moderate',
    planets: amalaOk ? amalaPlanets : ['Jupiter', 'Venus'],
    rule: 'A natural benefic (Jupiter, Venus, or Mercury) occupies the 10th house from Lagna or Moon.',
    trigger: amalaOk
      ? `${beneficsIn10Lagna.length ? `10th from Lagna: ${namesOf(beneficsIn10Lagna)}` : ''}${beneficsIn10Lagna.length && beneficsIn10Moon.length ? ' · ' : ''}${beneficsIn10Moon.length ? `10th from Moon: ${namesOf(beneficsIn10Moon)}` : ''}.`
      : 'No natural benefic occupies the 10th house from Lagna or the Moon.',
    description: amalaOk
      ? 'Signifies clean public reputation, ethical conduct in career, and enduring respect for one’s work.'
      : 'Requires Jupiter, Venus, or Mercury in the 10th from Lagna or Moon.',
  });

  // 8. Adhi Yoga
  const adhiBenefics = NATURAL_BENEFICS_NO_MOON.map((id) => byId[id]).filter((p) =>
    [6, 7, 8].includes(houseDist(moon.rashi, p.rashi)),
  );
  const adhiOk = adhiBenefics.length >= 2;
  push({
    id: 'adhi-yoga',
    name: 'Adhi Yoga',
    sanskrit: 'अधि योग',
    category: 'Auspicious',
    present: adhiOk,
    strength: adhiBenefics.length === 3 ? 'Strong' : 'Moderate',
    planets: adhiOk ? adhiBenefics.map((p) => p.id) : ['Mercury', 'Jupiter', 'Venus'],
    rule: 'Natural benefics (Mercury, Jupiter, Venus) occupy the 6th, 7th, and/or 8th houses from the Moon.',
    trigger: adhiBenefics.length
      ? `${adhiBenefics.map((p) => `${p.name} (${ordinal(houseDist(moon.rashi, p.rashi))} from Moon)`).join(', ')}.`
      : 'None of Mercury, Jupiter, or Venus occupy the 6th, 7th, or 8th from the Moon.',
    description: adhiOk
      ? 'Classical leadership and stability yoga supporting poise under pressure, advisory influence, and trust.'
      : 'Requires at least two natural benefics in the 6th, 7th, or 8th houses counted from the Moon.',
  });

  // 9. Vasumathi Yoga
  const vasuFromLagna = NATURAL_BENEFICS_NO_MOON.every((id) => isUpachaya(byId[id].house));
  const vasuFromMoon = NATURAL_BENEFICS_NO_MOON.every((id) => isUpachaya(houseDist(moon.rashi, byId[id].rashi)));
  const vasuOk = vasuFromLagna || vasuFromMoon;
  push({
    id: 'vasumathi-yoga',
    name: 'Vasumathi Yoga',
    sanskrit: 'वसुमती योग',
    category: 'Dhana',
    present: vasuOk,
    strength: vasuFromLagna && vasuFromMoon ? 'Strong' : 'Moderate',
    planets: ['Mercury', 'Jupiter', 'Venus'],
    rule: 'Mercury, Jupiter, and Venus all occupy Upachaya houses (3rd, 6th, 10th, or 11th) from Lagna or Moon.',
    trigger: vasuOk
      ? `All three benefics occupy Upachayas from ${vasuFromLagna && vasuFromMoon ? 'both Lagna and Moon' : vasuFromLagna ? 'Lagna' : 'Moon'}.`
      : `Lagna houses: Me H${mercury.house}, Ju H${jupiter.house}, Ve H${venus.house}.`,
    description: vasuOk
      ? 'Marks self-built, compounding prosperity and steady financial independence through sustained effort.'
      : 'Not active — requires Mercury, Jupiter, and Venus together inside houses 3, 6, 10, or 11 from Lagna or Moon.',
  });

  // 10. Moon-Adjacent Yogas: Sunapha, Anapha, Durudhara & Kemadruma (with Bhanga!)
  const moon2nd = FIVE_TARAS.map((id) => byId[id]).filter((p) => houseDist(moon.rashi, p.rashi) === 2);
  const moon12th = FIVE_TARAS.map((id) => byId[id]).filter((p) => houseDist(moon.rashi, p.rashi) === 12);
  const durudharaOk = moon2nd.length > 0 && moon12th.length > 0;

  push({
    id: 'sunapha-yoga',
    name: 'Sunapha Yoga',
    sanskrit: 'सुनफा योग',
    category: 'Dhana',
    present: moon2nd.length > 0,
    strength: moon2nd.some(isStrongDignity) ? 'Strong' : 'Moderate',
    planets: moon2nd.length ? moon2nd.map((p) => p.id) : ['Moon'],
    rule: 'At least one planet (excluding Sun, Rahu, Ketu) occupies the 2nd house from the Moon.',
    trigger: moon2nd.length
      ? `${namesOf(moon2nd)} in the 2nd house from Moon (${signName((moon.rashi + 1) % 12)}).`
      : `2nd house from Moon (${signName((moon.rashi + 1) % 12)}) holds no classical planet.`,
    description: moon2nd.length
      ? 'Encourages self-earned wealth, steady judgment, and constructive resourcefulness.'
      : 'Not active in this chart.',
  });

  push({
    id: 'anapha-yoga',
    name: 'Anapha Yoga',
    sanskrit: 'अनफा योग',
    category: 'Auspicious',
    present: moon12th.length > 0,
    strength: moon12th.some(isStrongDignity) ? 'Strong' : 'Moderate',
    planets: moon12th.length ? moon12th.map((p) => p.id) : ['Moon'],
    rule: 'At least one planet (excluding Sun, Rahu, Ketu) occupies the 12th house from the Moon.',
    trigger: moon12th.length
      ? `${namesOf(moon12th)} in the 12th house from Moon (${signName((moon.rashi + 11) % 12)}).`
      : `12th house from Moon (${signName((moon.rashi + 11) % 12)}) holds no classical planet.`,
    description: moon12th.length
      ? 'Supports composure, refined taste, inner self-mastery, and a calm personal presence.'
      : 'Not active in this chart.',
  });

  push({
    id: 'durudhara-yoga',
    name: 'Durudhara Yoga',
    sanskrit: 'दुरुधरा योग',
    category: 'Dhana',
    present: durudharaOk,
    strength: durudharaOk ? 'Strong' : 'Mild',
    planets: durudharaOk ? Array.from(new Set([...moon2nd, ...moon12th].map((p) => p.id))) : ['Moon'],
    rule: 'Classical planets (excluding Sun, Rahu, Ketu) flank both the 2nd and 12th houses from the Moon.',
    trigger: durudharaOk
      ? `Flanking Moon — 2nd: ${namesOf(moon2nd)} · 12th: ${namesOf(moon12th)}.`
      : `2nd: ${moon2nd.length ? namesOf(moon2nd) : 'empty'} · 12th: ${moon12th.length ? namesOf(moon12th) : 'empty'}.`,
    description: durudharaOk
      ? 'Balances the mind with strong support on both sides, granting stability, comforts, and generous influence.'
      : 'Requires planets on both sides (2nd and 12th) of the Moon simultaneously.',
  });

  const kemadrumaRaw = moon2nd.length === 0 && moon12th.length === 0;
  const kendraFromMoonOrLagna = planets.filter(
    (p) =>
      p.id !== 'Moon' &&
      p.id !== 'Rahu' &&
      p.id !== 'Ketu' &&
      (isKendra(houseDist(moon.rashi, p.rashi)) || isKendra(p.house)),
  );
  const kemadrumaCancelled = kemadrumaRaw && kendraFromMoonOrLagna.length > 0;
  if (kemadrumaRaw) {
    push({
      id: 'kemadruma-yoga',
      name: kemadrumaCancelled ? 'Kemadruma Yoga (Bhanga)' : 'Kemadruma Yoga',
      sanskrit: 'केमद्रुम योग',
      category: 'Dosha',
      present: true,
      cancelled: kemadrumaCancelled,
      strength: kemadrumaCancelled ? 'Mild' : 'Moderate',
      planets: ['Moon'],
      rule: 'No classical planet (excluding Sun, Rahu, Ketu) sits in the 2nd or 12th from the Moon.',
      trigger: kemadrumaCancelled
        ? `Empty 2nd & 12th from Moon, but cancelled by Kendra placement of ${namesOf(kendraFromMoonOrLagna.slice(0, 3))}.`
        : `Both 2nd (${signName((moon.rashi + 1) % 12)}) and 12th (${signName((moon.rashi + 11) % 12)}) from Moon are empty.`,
      description: kemadrumaCancelled
        ? 'Classical cancellation (Kemadruma Bhanga) applies because planets occupy Kendras from Lagna or Moon, turning solitude into self-reliance.'
        : 'Can indicate periodic feelings of emotional independence or self-contained reflection; often produces strong individuality and resilience.',
    });
  } else {
    push({
      id: 'kemadruma-yoga',
      name: 'Kemadruma Yoga',
      sanskrit: 'केमद्रुम योग',
      category: 'Dosha',
      present: false,
      strength: 'Mild',
      planets: ['Moon'],
      rule: 'No classical planet (excluding Sun, Rahu, Ketu) sits in the 2nd or 12th from the Moon.',
      trigger: 'Not present because at least one planet flanks the Moon (Sunapha, Anapha, or Durudhara).',
      description: 'The Moon is supported by adjacent planets, so Kemadruma Yoga does not apply.',
    });
  }

  // 11. Sun-Adjacent Yogas: Veshi, Voshi, Ubhayachari
  const sunFlankers: PlanetPosition[] = [moon, ...FIVE_TARAS.map((id) => byId[id])].filter((p) => p.id !== 'Moon');
  const sun2nd = sunFlankers.filter((p) => houseDist(sun.rashi, p.rashi) === 2);
  const sun12th = sunFlankers.filter((p) => houseDist(sun.rashi, p.rashi) === 12);
  const ubhayachariOk = sun2nd.length > 0 && sun12th.length > 0;

  push({
    id: 'veshi-yoga',
    name: 'Veshi Yoga',
    sanskrit: 'वेशि योग',
    category: 'Special',
    present: sun2nd.length > 0,
    strength: sun2nd.some(isStrongDignity) ? 'Strong' : 'Moderate',
    planets: sun2nd.length ? sun2nd.map((p) => p.id) : ['Sun'],
    rule: 'At least one planet (excluding Moon, Rahu, Ketu) occupies the 2nd house from the Sun.',
    trigger: sun2nd.length
      ? `${namesOf(sun2nd)} in the 2nd from Sun (${signName((sun.rashi + 1) % 12)}).`
      : `2nd from Sun (${signName((sun.rashi + 1) % 12)}) holds no qualifying planet.`,
    description: sun2nd.length
      ? 'Grants balanced speech, truthful bearing, steadiness of purpose, and pragmatic optimism.'
      : 'Not active in this chart.',
  });

  push({
    id: 'voshi-yoga',
    name: 'Voshi Yoga',
    sanskrit: 'वोशि योग',
    category: 'Special',
    present: sun12th.length > 0,
    strength: sun12th.some(isStrongDignity) ? 'Strong' : 'Moderate',
    planets: sun12th.length ? sun12th.map((p) => p.id) : ['Sun'],
    rule: 'At least one planet (excluding Moon, Rahu, Ketu) occupies the 12th house from the Sun.',
    trigger: sun12th.length
      ? `${namesOf(sun12th)} in the 12th from Sun (${signName((sun.rashi + 11) % 12)}).`
      : `12th from Sun (${signName((sun.rashi + 11) % 12)}) holds no qualifying planet.`,
    description: sun12th.length
      ? 'Supports memory, scholarly discipline, generous disposition, and measured authority.'
      : 'Not active in this chart.',
  });

  push({
    id: 'ubhayachari-yoga',
    name: 'Ubhayachari Yoga',
    sanskrit: 'उभयचरी योग',
    category: 'Auspicious',
    present: ubhayachariOk,
    strength: ubhayachariOk ? 'Strong' : 'Mild',
    planets: ubhayachariOk ? Array.from(new Set([...sun2nd, ...sun12th].map((p) => p.id))) : ['Sun'],
    rule: 'Qualifying planets (excluding Moon, Rahu, Ketu) occupy both 2nd and 12th houses from the Sun.',
    trigger: ubhayachariOk
      ? `Flanking Sun — 2nd: ${namesOf(sun2nd)} · 12th: ${namesOf(sun12th)}.`
      : `2nd: ${sun2nd.length ? namesOf(sun2nd) : 'empty'} · 12th: ${sun12th.length ? namesOf(sun12th) : 'empty'}.`,
    description: ubhayachariOk
      ? 'Creates a balanced, eloquent, and commanding presence capable of sustaining broad responsibility.'
      : 'Requires qualifying planets on both sides of the Sun simultaneously.',
  });

  // 12. Parivartana Yoga (Mutual Sign Exchange between distinct house lords)
  const parivartanaSeen = new Set<string>();
  const parivartanaFound: YogaResult[] = [];
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      const lA = houses[i].lord;
      const lB = houses[j].lord;
      if (lA === lB) continue;
      const key = [lA, lB].sort().join('-');
      if (parivartanaSeen.has(key)) continue;
      const pA = byId[lA];
      const pB = byId[lB];
      const inB = houses[j].rashi.index === pA.rashi;
      const inA = houses[i].rashi.index === pB.rashi;
      if (inA && inB) {
        parivartanaSeen.add(key);
        const hA = i + 1;
        const hB = j + 1;
        const involvesDusthana = isDusthana(hA) || isDusthana(hB);
        const involves3rd = hA === 3 || hB === 3;
        const subType = involvesDusthana ? 'Dainya' : involves3rd ? 'Khala' : 'Maha';
        parivartanaFound.push({
          id: `parivartana-${hA}-${hB}`,
          name: `Parivartana Yoga (${subType})`,
          sanskrit: 'परिवर्तन योग',
          category: subType === 'Maha' ? 'Raja Yoga' : 'Special',
          present: true,
          strength: subType === 'Maha' ? 'Strong' : 'Moderate',
          planets: [lA, lB],
          rule: `Lords of House ${hA} and House ${hB} mutually occupy each other’s signs.`,
          trigger: `${pA.name} (H${hA} lord) in ${signName(pA.rashi)} (H${hB}) ↔ ${pB.name} (H${hB} lord) in ${signName(pB.rashi)} (H${hA}).`,
          description:
            subType === 'Maha'
              ? `Maha Parivartana powerfully intertwines the ${ordinal(hA)} and ${ordinal(hB)} houses, reinforcing mutual growth and prominence.`
              : subType === 'Khala'
                ? `Khala Parivartana links effort (3rd house) with the ${ordinal(hA === 3 ? hB : hA)} house, bringing success through persistence.`
                : `Dainya Parivartana exchanges a Dusthana house with another domain, sharpening resilience and unconventional problem-solving.`,
        });
      }
    }
  }
  if (parivartanaFound.length) {
    parivartanaFound.forEach(push);
  } else {
    push({
      id: 'parivartana-none',
      name: 'Parivartana Yoga',
      sanskrit: 'परिवर्तन योग',
      category: 'Raja Yoga',
      present: false,
      strength: 'Mild',
      planets: ['Jupiter', 'Venus'],
      rule: 'Two distinct house lords mutually occupy each other’s zodiac signs.',
      trigger: 'No mutual sign exchange detected among the seven classical house lords.',
      description: 'Not active in this chart.',
    });
  }

  // 13. Dhana Yoga (2nd / 5th / 9th / 11th lord links)
  const lord2 = byId[houses[1].lord];
  const lord5 = byId[houses[4].lord];
  const lord11 = byId[houses[10].lord];
  const dhanaPairs: Array<[PlanetPosition, PlanetPosition, string]> = [];
  if (lord2.id !== lord11.id && lord2.rashi === lord11.rashi) dhanaPairs.push([lord2, lord11, '2nd & 11th']);
  if (lord2.id !== lord9.id && lord2.rashi === lord9.rashi) dhanaPairs.push([lord2, lord9, '2nd & 9th']);
  if (lord5.id !== lord11.id && lord5.rashi === lord11.rashi) dhanaPairs.push([lord5, lord11, '5th & 11th']);
  if (lord2.id !== lord5.id && lord2.rashi === lord5.rashi) dhanaPairs.push([lord2, lord5, '2nd & 5th']);
  const dhanaOk = dhanaPairs.length > 0;
  push({
    id: 'dhana-yoga',
    name: 'Dhana Yoga',
    sanskrit: 'धन योग',
    category: 'Dhana',
    present: dhanaOk,
    strength: dhanaPairs.length >= 2 ? 'Strong' : 'Moderate',
    planets: dhanaOk
      ? Array.from(new Set(dhanaPairs.flatMap((d) => [d[0].id, d[1].id]))).slice(0, 3)
      : [lord2.id, lord11.id],
    rule: 'Wealth-governing house lords (2nd, 5th, 9th, or 11th) conjoin in the same sign.',
    trigger: dhanaOk
      ? `Linked lords: ${dhanaPairs.map((d) => `${d[2]} (${d[0].code}+${d[1].code} in ${signName(d[0].rashi)})`).join('; ')}.`
      : `2nd (${lord2.code}, H${lord2.house}), 5th (${lord5.code}, H${lord5.house}), 9th (${lord9.code}, H${lord9.house}), 11th (${lord11.code}, H${lord11.house}).`,
    description: dhanaOk
      ? 'Connects asset accumulation, merit, and gains houses to support financial stability and wealth creation.'
      : 'Not active by direct conjunction among the 2nd, 5th, 9th, and 11th lords.',
  });

  // 14. Dharma-Karmadhipati Raja Yoga (9th & 10th lords)
  const lord10 = byId[houses[9].lord];
  const dkrConj = lord9.rashi === lord10.rashi;
  const dkrAspect = lord9.aspectsHouses.includes(lord10.house) || lord10.aspectsHouses.includes(lord9.house);
  const dkrOk = lord9.id !== lord10.id && (dkrConj || dkrAspect);
  push({
    id: 'dharma-karma-raja',
    name: 'Dharma-Karmadhipati Raja Yoga',
    sanskrit: 'धर्म-कर्माधिपति राजयोग',
    category: 'Raja Yoga',
    present: dkrOk,
    strength: dkrConj ? 'Strong' : 'Moderate',
    planets: lord9.id !== lord10.id ? [lord9.id, lord10.id] : [lord9.id],
    rule: 'Distinct 9th (Dharma) and 10th (Karma) lords conjoin or mutually aspect.',
    trigger:
      lord9.id === lord10.id
        ? `Single Yogakaraka planet (${lord9.name}) governs both the 9th and 10th houses.`
        : `9th lord ${lord9.name} (H${lord9.house}) & 10th lord ${lord10.name} (H${lord10.house})${dkrConj ? ' — conjunct' : dkrAspect ? ' — connected by aspect' : ' — unlinked'}.`,
    description: dkrOk
      ? 'Unites higher purpose and fortune (9th) directly with career achievement and authority (10th).'
      : lord9.id === lord10.id
        ? 'Note: A single Yogakaraka rules both houses natively (e.g., Saturn for Taurus/Libra, Mars for Cancer/Leo).'
        : 'Not formed by conjunction or mutual aspect between the 9th and 10th lords.',
  });

  // 15. Additional Kendra-Trikona Raja Yogas
  const lord4 = byId[houses[3].lord];
  const lord7 = byId[houses[6].lord];
  const kendraLords = [lord1, lord4, lord7, lord10];
  const trikonaLords = [lord1, lord5, lord9];
  const rajaSeen = new Set<string>();
  let extraRajaCount = 0;
  for (const kl of kendraLords) {
    for (const tl of trikonaLords) {
      if (kl.id === tl.id) continue;
      if ((kl.id === lord9.id && tl.id === lord10.id) || (kl.id === lord10.id && tl.id === lord9.id)) continue;
      const key = [kl.id, tl.id].sort().join('-');
      if (rajaSeen.has(key)) continue;
      if (kl.rashi === tl.rashi) {
        rajaSeen.add(key);
        extraRajaCount++;
        push({
          id: `raja-${kl.id}-${tl.id}`,
          name: `Raja Yoga (${kl.code}–${tl.code})`,
          sanskrit: 'राजयोग',
          category: 'Raja Yoga',
          present: true,
          strength: isKendra(kl.house) || isTrikona(tl.house) ? 'Strong' : 'Moderate',
          planets: [kl.id, tl.id],
          rule: 'A Kendra lord (H1/H4/H7/H10) conjoins a Trikona lord (H1/H5/H9).',
          trigger: `${kl.name} and ${tl.name} conjoin in House ${kl.house} (${signName(kl.rashi)}).`,
          description: `Kendra-Trikona union of ${kl.name} and ${tl.name} supports elevation in career, reputation, and leadership.`,
        });
        if (extraRajaCount >= 4) break;
      }
    }
    if (extraRajaCount >= 4) break;
  }

  // 16. Kahala Yoga
  const kahalaDist = houseDist(lord4.rashi, lord9.rashi);
  const kahalaOk = isKendra(kahalaDist) && isFriendlyOrBetter(lord1);
  push({
    id: 'kahala-yoga',
    name: 'Kahala Yoga',
    sanskrit: 'कहल योग',
    category: 'Raja Yoga',
    present: kahalaOk,
    strength: kahalaOk && isStrongDignity(lord1) ? 'Strong' : 'Moderate',
    planets: Array.from(new Set([lord4.id, lord9.id, lord1.id])),
    rule: '4th and 9th lords occupy mutual Kendras from each other while the Lagna lord is strong.',
    trigger: `4th lord ${lord4.name} & 9th lord ${lord9.name} are ${ordinal(kahalaDist)} apart; Lagna lord ${lord1.name} is ${lord1.dignity}.`,
    description: kahalaOk
      ? 'Confers tenacity, courageous initiative, and capacity to command teams or institutions.'
      : 'Not active in this chart.',
  });

  // 17. Viparita Raja Yogas (Harsha, Sarala, Vimala)
  const dusthanaLords = [
    { h: 6, p: byId[houses[5].lord], name: 'Harsha', sanskrit: 'हर्ष विपरीत राजयोग' },
    { h: 8, p: byId[houses[7].lord], name: 'Sarala', sanskrit: 'सरल विपरीत राजयोग' },
    { h: 12, p: byId[houses[11].lord], name: 'Vimala', sanskrit: 'विमल विपरीत राजयोग' },
  ];
  for (const dl of dusthanaLords) {
    const ok = isDusthana(dl.p.house);
    if (ok) {
      push({
        id: `viparita-${dl.name.toLowerCase()}`,
        name: `Viparita Raja (${dl.name})`,
        sanskrit: dl.sanskrit,
        category: 'Raja Yoga',
        present: true,
        strength: dl.p.house === dl.h ? 'Moderate' : 'Mild',
        planets: [dl.p.id],
        rule: `${ordinal(dl.h)} house lord resides inside a Dusthana house (H6, H8, or H12).`,
        trigger: `${ordinal(dl.h)} lord ${dl.p.name} sits in House ${dl.p.house} (${signName(dl.p.rashi)}).`,
        description: 'Turns difficult conditions into resilience, independence, and breakthroughs after sustained challenge.',
      });
    }
  }

  // 18. Vargottama Planets (D1 sign === D9 sign)
  const vargottama = planets.filter((p) => p.isVargottama && p.id !== 'Rahu' && p.id !== 'Ketu');
  push({
    id: 'vargottama',
    name: vargottama.length ? `Vargottama (${vargottama.map((p) => p.code).join(', ')})` : 'Vargottama Yoga',
    sanskrit: 'वर्गोत्तम योग',
    category: 'Special',
    present: vargottama.length > 0,
    strength: vargottama.length >= 2 ? 'Strong' : 'Moderate',
    planets: vargottama.length ? vargottama.map((p) => p.id) : ['Sun'],
    rule: 'Planet occupies the identical zodiac sign in both D1 (Rashi) and D9 (Navamsa).',
    trigger: vargottama.length
      ? `${vargottama.map((p) => `${p.name} in ${signName(p.rashi)}`).join(', ')}.`
      : 'No classical planet occupies the same sign in both D1 and D9.',
    description: vargottama.length
      ? 'Aligns outer expression (D1) with inner potential (D9), lending durability and consistency to these planets.'
      : 'Not active in this chart.',
  });

  // 19. Neecha Bhanga Raja Yoga
  let foundNB = false;
  for (const p of planets) {
    if (p.dignity !== 'Debilitated' || p.id === 'Rahu' || p.id === 'Ketu') continue;
    const debilLord = byId[RASHIS[p.rashi].lord];
    const exaltSign = PLANET_META[p.id].exaltSign;
    const exaltLord = exaltSign !== undefined ? byId[RASHIS[exaltSign].lord] : undefined;
    const ok =
      isKendra(debilLord.house) ||
      isKendra(houseDist(moon.rashi, debilLord.rashi)) ||
      Boolean(exaltLord && isKendra(exaltLord.house));
    if (ok) {
      foundNB = true;
      push({
        id: `neecha-bhanga-${p.id}`,
        name: `Neecha Bhanga (${p.name})`,
        sanskrit: 'नीच भंग राजयोग',
        category: 'Special',
        present: true,
        strength: 'Moderate',
        planets: [p.id, debilLord.id],
        rule: 'Debilitated planet’s sign lord or exaltation lord occupies a Kendra from Lagna or Moon.',
        trigger: `${p.name} debilitated in ${signName(p.rashi)}; cancellation supported by ${debilLord.name} (H${debilLord.house}).`,
        description: 'Transforms early friction or hesitation associated with this planet into mastery and eventual uplift.',
      });
    }
  }
  if (!foundNB) {
    push({
      id: 'neecha-bhanga-none',
      name: 'Neecha Bhanga Raja Yoga',
      sanskrit: 'नीच भंग राजयोग',
      category: 'Special',
      present: false,
      strength: 'Mild',
      planets: ['Saturn'],
      rule: 'A debilitated classical planet receives cancellation support from Kendra lords.',
      trigger: 'No cancelled debilitation detected in the Rashi chart.',
      description: 'Not applicable in this chart.',
    });
  }

  // 20. Subha Kartari / Papa Kartari on Lagna
  const h2Occupants = planets.filter((p) => p.house === 2);
  const h12Occupants = planets.filter((p) => p.house === 12);
  const subhaKartari =
    h2Occupants.length > 0 &&
    h12Occupants.length > 0 &&
    h2Occupants.every((p) => ALL_BENEFICS.includes(p.id)) &&
    h12Occupants.every((p) => ALL_BENEFICS.includes(p.id));
  const papaKartari =
    h2Occupants.length > 0 &&
    h12Occupants.length > 0 &&
    h2Occupants.every((p) => ALL_MALEFICS.includes(p.id)) &&
    h12Occupants.every((p) => ALL_MALEFICS.includes(p.id));
  if (subhaKartari) {
    push({
      id: 'subha-kartari-lagna',
      name: 'Subha Kartari (Lagna)',
      sanskrit: 'शुभ कर्तरी योग',
      category: 'Auspicious',
      present: true,
      strength: 'Moderate',
      planets: Array.from(new Set([...h2Occupants, ...h12Occupants].map((p) => p.id))),
      rule: 'Houses 2 and 12 flanking the Lagna are both occupied solely by natural benefics.',
      trigger: `H2: ${namesOf(h2Occupants)} · H12: ${namesOf(h12Occupants)}.`,
      description: 'Protective hemming around the Ascendant supporting ease of growth, grace, and constructive alliances.',
    });
  } else if (papaKartari) {
    push({
      id: 'papa-kartari-lagna',
      name: 'Papa Kartari (Lagna)',
      sanskrit: 'पाप कर्तरी योग',
      category: 'Special',
      present: true,
      strength: 'Mild',
      planets: Array.from(new Set([...h2Occupants, ...h12Occupants].map((p) => p.id))),
      rule: 'Houses 2 and 12 flanking the Lagna are both occupied solely by natural malefics.',
      trigger: `H2: ${namesOf(h2Occupants)} · H12: ${namesOf(h12Occupants)}.`,
      description: 'Creates focused pressure around self-expression, encouraging grit, boundaries, and deliberate pacing.',
    });
  }

  // 21. Shakata Yoga (Jupiter in 6/8/12 from Moon, checked for Kendra-from-Lagna cancellation)
  const shakataRaw = isDusthana(jupFromMoon);
  const shakataCancelled = shakataRaw && isKendra(jupiter.house);
  if (shakataRaw) {
    push({
      id: 'shakata-yoga',
      name: shakataCancelled ? 'Shakata Yoga (Bhanga)' : 'Shakata Yoga',
      sanskrit: 'शकट योग',
      category: 'Special',
      present: true,
      cancelled: shakataCancelled,
      strength: shakataCancelled ? 'Mild' : 'Moderate',
      planets: ['Jupiter', 'Moon'],
      rule: 'Jupiter occupies the 6th, 8th, or 12th house from the Moon.',
      trigger: `Jupiter is ${ordinal(jupFromMoon)} from Moon${shakataCancelled ? `, but sits in Kendra H${jupiter.house} from Lagna (cancelled)` : ''}.`,
      description: shakataCancelled
        ? 'Cancelled by Jupiter’s Kendra placement from Lagna, turning cyclical swings into adaptable growth.'
        : 'Indicates cyclical tides in luck and finances — progress tends to arrive in waves rewarded by patience.',
    });
  }

  // 22. Guru-Chandala Yoga (Jupiter conjunct Rahu or Ketu)
  const gcNode = jupiter.rashi === rahu.rashi ? rahu : jupiter.rashi === ketu.rashi ? ketu : null;
  if (gcNode) {
    push({
      id: 'guru-chandala',
      name: `Guru-Chandala (${gcNode.code})`,
      sanskrit: 'गुरु-चाण्डाल योग',
      category: 'Special',
      present: true,
      strength: 'Mild',
      planets: ['Jupiter', gcNode.id],
      rule: 'Jupiter shares the exact same sidereal sign with Rahu or Ketu.',
      trigger: `Jupiter and ${gcNode.name} conjoin in ${signName(jupiter.rashi)} (House ${jupiter.house}).`,
      description: 'Questions conventional beliefs and sparks independent, cross-cultural, or unconventional wisdom.',
    });
  }

  // 23. Kuja / Manglik Check
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const fromLagna = manglikHouses.includes(mars.house);
  const fromMoon = manglikHouses.includes(mars.moonHouse);
  const fromVenus = manglikHouses.includes(houseDist(venus.rashi, mars.rashi));
  const mCount = [fromLagna, fromMoon, fromVenus].filter(Boolean).length;
  const severity: KundliReport['manglik']['severity'] =
    mCount === 0 ? 'None' : mCount === 1 ? 'Mild' : mCount === 2 ? 'Moderate' : 'High';
  const isManglik = fromLagna || (fromMoon && fromVenus);

  let manglikNote = `Mars occupies the ${ordinal(mars.house)} house from Lagna (${ordinal(mars.moonHouse)} from Moon, ${ordinal(houseDist(venus.rashi, mars.rashi))} from Venus). `;
  if (!isManglik) {
    manglikNote += 'No major Kuja Dosha indicated from the Ascendant.';
  } else if (isStrongDignity(mars)) {
    manglikNote += 'Traditionally softened because Mars sits in its own or exalted sign.';
  } else {
    manglikNote +=
      'Indicates strong assertive energy in partnerships; classical matching evaluates cancellation factors such as Jupiter aspects and D9 harmony.';
  }

  push({
    id: 'manglik-dosha',
    name: isManglik ? `Kuja / Manglik (${severity})` : 'Kuja / Manglik Check',
    sanskrit: 'कुज / मांगलिक',
    category: 'Dosha',
    present: isManglik,
    strength: severity === 'High' ? 'Strong' : severity === 'Moderate' ? 'Moderate' : 'Mild',
    planets: ['Mars'],
    rule: 'Mars in H1, H2, H4, H7, H8, or H12 from Lagna (or both Moon and Venus).',
    trigger: `Mars in H${mars.house} from Lagna, H${mars.moonHouse} from Moon, H${houseDist(venus.rashi, mars.rashi)} from Venus.`,
    description: manglikNote,
  });

  // 24. Kaal Sarp Check
  const rLon = rahu.siderealLongitude;
  const kLon = ketu.siderealLongitude;
  const inRahuToKetu = seven.every((p) => norm360(p.siderealLongitude - rLon) <= norm360(kLon - rLon));
  const inKetuToRahu = seven.every((p) => norm360(p.siderealLongitude - kLon) <= norm360(rLon - kLon));
  const ksPresent = inRahuToKetu || inKetuToRahu;
  const ksNames = [
    'Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma',
    'Takshak', 'Karkotak', 'Shankhchud', 'Ghatak', 'Vishdhar', 'Sheshnag',
  ];
  const ksType = ksPresent ? ksNames[rahu.house - 1] : null;
  const ksNote = ksPresent
    ? `All seven classical planets fall on one side of the Rahu–Ketu nodal axis (${ksType} Kaal Sarp, Rahu in House ${rahu.house}).`
    : 'Planets are distributed across both sides of the Rahu–Ketu nodal axis — no Kaal Sarp Yoga.';

  push({
    id: 'kaal-sarp',
    name: ksPresent ? `${ksType} Kaal Sarp Yoga` : 'Kaal Sarp Axis Check',
    sanskrit: 'कालसर्प योग',
    category: 'Dosha',
    present: ksPresent,
    strength: 'Moderate',
    planets: ['Rahu', 'Ketu'],
    rule: 'All seven classical planets fall strictly on one semicircle between Rahu and Ketu.',
    trigger: ksPresent ? `Rahu H${rahu.house} ↔ Ketu H${ketu.house} hem all seven planets.` : 'Classical planets span both sides of the nodal axis.',
    description: ksNote,
  });

  void lagna;

  // Present yogas (headline yogas first, Doshas at end)
  const present = allChecked.filter((y) => y.present);

  return {
    present,
    allChecked,
    manglik: {
      isManglik,
      severity,
      fromLagna,
      fromMoon,
      fromVenus,
      marsHouseLagna: mars.house,
      note: manglikNote,
    },
    kaalSarp: {
      present: ksPresent,
      type: ksType,
      note: ksNote,
    },
  };
}

/**
 * Convenience helper for the Yogas tab to display the full checked catalog
 * from an already-computed KundliReport without re-running astronomical ephemeris math.
 */
export function getYogaCatalog(report: KundliReport): EvaluatedYogasBundle {
  const byId = {} as Record<PlanetId, PlanetPosition>;
  for (const b of report.allBodies) {
    byId[b.id] = b;
  }
  return evaluateClassicalYogas(report.lagna, report.planets, byId, report.houses);
}
