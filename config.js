// Everything that changes with the season or the pilot lives here, not in the code.
// Occasion dates follow the moon sighting; they are estimates and are confirmed a month ahead.
module.exports = {
  occasions: [
    { id: 'ramadan-2027', en: 'Ramadan', ar: 'رمضان', closes: '2027-01-20', ships: '2027-02-01', note: { en: 'before the first iftar', ar: 'قبل أول إفطار' } },
    { id: 'eid-fitr-2027', en: 'Eid al-Fitr', ar: 'عيد الفطر', closes: '2027-02-22', ships: '2027-03-03', note: { en: 'in the last days of Ramadan', ar: 'في آخر أيام رمضان' } },
    { id: 'eid-adha-2027', en: 'Eid al-Adha', ar: 'عيد الأضحى', closes: '2027-04-28', ships: '2027-05-10', note: { en: 'the week before Eid', ar: 'قبل العيد بأسبوع' } },
    { id: 'national-day-2027', en: 'National Day', ar: 'اليوم الوطني', closes: '2027-11-10', ships: '2027-11-24', note: { en: 'before 2 December', ar: 'قبل ٢ ديسمبر' } },
  ],
  // Delivery options. Pilot estimates until a courier quote exists; shown to everyone as estimates.
  // "collect" is free collection from the maker in Al Dhafra, for local buyers.
  delivery: {
    collect: { fee: 0, handling: 0, en: 'Collect from the maker', ar: 'استلام من المتجر', note: { en: 'In Al Dhafra. Free.', ar: 'في الظفرة. مجاناً.' } },
    pickup: { fee: 12, handling: 8, en: 'Pickup point in your city', ar: 'نقطة استلام في مدينتك', note: { en: 'Shared weekly shipment from Liwa.', ar: 'شحنة أسبوعية مشتركة من ليوا.' } },
    door: { fee: 30, handling: 8, en: 'To your door', ar: 'إلى باب بيتك', note: { en: 'Same shipment, delivered home.', ar: 'الشحنة نفسها، تصلك إلى البيت.' } },
  },
  // The shared shipment leaves Liwa on this weekday (0 Sunday .. 6 Saturday).
  shipDay: 3,
  cities: [
    { id: 'abu-dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    { id: 'dubai', en: 'Dubai', ar: 'دبي' },
    { id: 'al-ain', en: 'Al Ain', ar: 'العين' },
    { id: 'al-dhafra', en: 'Al Dhafra', ar: 'الظفرة' },
    { id: 'sharjah', en: 'Sharjah', ar: 'الشارقة' },
  ],
  kinds: [
    { id: 'dates', en: 'Dates', ar: 'تمور' },
    { id: 'sweets', en: 'Sweets', ar: 'حلويات' },
    { id: 'bukhoor', en: 'Bukhoor & oud', ar: 'بخور وعود' },
    { id: 'spices', en: 'Spices & food', ar: 'بهارات وأطعمة' },
    { id: 'craft', en: 'Crafts', ar: 'حِرف' },
    { id: 'honey', en: 'Honey & dairy', ar: 'عسل وألبان' },
    { id: 'other', en: 'Other', ar: 'أخرى' },
  ],
  maxProducts: 24,
  maxPhotos: 4,
  accents: ['palm', 'date', 'henna', 'saffron', 'sea', 'oud'],
};
