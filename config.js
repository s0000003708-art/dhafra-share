// Everything that changes with the season or the pilot lives here, not in the code.
// Occasion dates follow the moon sighting; they are estimates and are confirmed a month ahead.
module.exports = {
  occasions: [
    { id: 'ramadan-2027', en: 'Ramadan', ar: 'رمضان', closes: '2027-01-20', ships: '2027-02-01', note: { en: 'before the first iftar', ar: 'قبل أول إفطار' } },
    { id: 'eid-fitr-2027', en: 'Eid al-Fitr', ar: 'عيد الفطر', closes: '2027-02-22', ships: '2027-03-03', note: { en: 'in the last days of Ramadan', ar: 'في آخر أيام رمضان' } },
    { id: 'eid-adha-2027', en: 'Eid al-Adha', ar: 'عيد الأضحى', closes: '2027-04-28', ships: '2027-05-10', note: { en: 'the week before Eid', ar: 'قبل العيد بأسبوع' } },
    { id: 'national-day-2027', en: 'National Day', ar: 'اليوم الوطني', closes: '2027-11-10', ships: '2027-11-24', note: { en: 'before 2 December', ar: 'قبل ٢ ديسمبر' } },
  ],
  // Pilot estimates until a courier quote exists. Shown to everyone as estimates.
  fees: { pickup: 12, door: 30, handling: 8 },
  cities: [
    { id: 'abu-dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    { id: 'dubai', en: 'Dubai', ar: 'دبي' },
    { id: 'al-ain', en: 'Al Ain', ar: 'العين' },
  ],
  kinds: ['dates', 'sweets', 'bukhoor', 'spices', 'craft', 'other'],
  maxItems: 4,
};
