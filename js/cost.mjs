import {activeLevel,priorities,levels} from './priorities.mjs';
/** Budget is per person in JPY. All amounts in items are for the whole party. */
export const defaults = Object.freeze({
  airport: 'KIX', budget: 100000, days: 4, month: 0, people: 1,
  profile: 'classic', style: 'standard', region: 'all'
});

const regions = ['all', '東アジア', '東南アジア', '南アジア', 'ヨーロッパ', '西アジア', 'オセアニア'];
const categories = {
  flight: '往復航空券代', room: '宿泊費', food: '食費', transport: '現地交通費',
  sights: '観光費', connectivity: '通信費', other: 'その他の費用'
};

export function normalize(input = {}) {
  const values = typeof input?.get === 'function' ? Object.fromEntries(input) : input || {};
  const pick = (key, options) => options.includes(values[key]) ? values[key] : defaults[key];
  const integer = (key, min, max) => {
    const raw = values[key];
    if ((typeof raw !== 'number' && typeof raw !== 'string') ||
        String(raw).trim() === '' || !Number.isFinite(Number(raw))) return defaults[key];
    return Math.min(max, Math.max(min, Math.trunc(Number(raw))));
  };
  return {
     ...Object.fromEntries(Object.keys(priorities).filter(key=>Object.hasOwn(levels,values[key])).map(key=>[key,values[key]])),
    airport: pick('airport', ['KIX', 'NRT', 'HND', 'NGO', 'FUK']),
    budget: integer('budget', 30000, 300000), days: integer('days', 2, 14),
    month: integer('month', 0, 12), people: integer('people', 1, 99),
    profile: pick('profile',['classic','scenic','culture']), style: pick('style', ['budget', 'standard', 'comfort']), region: pick('region', regions)
  };
}

export function estimate(data, city, input = {}) {
  const p = normalize(input);
  const nights = p.days - 1;
  const rooms = Math.ceil(p.people / data.roomsCapacity);
  const items = {};
  for (const [key, label] of Object.entries(categories)) {
    let quantity = p.people * p.days;
    let factor = data.styleFactors[activeLevel(p,key)][key] * (data.profileFactors[p.profile][key] ?? 1);
    if (key === 'flight') {
      quantity = p.people;
      factor *= (city.airportFactors?.[p.airport] ?? data.airportFactors[p.airport])
        * (city.months?.flight?.[p.month] ?? data.months.flight[p.month]);
    } else if (key === 'room') {
      quantity = rooms * nights;
      factor *= city.months?.room?.[p.month] ?? data.months.room[p.month];
    }
    items[label] = Math.round(city.rates[key] * factor * quantity);
  }
  const total = Object.values(items).reduce((sum, amount) => sum + amount, 0);
  const perPerson = Math.ceil(total / p.people);
  return { total, perPerson, items, difference: p.budget - perPerson, rooms, nights };
}
