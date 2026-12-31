// ===== GAME DATA =====
// Promotions, arenas and cities are real. Every fighter in the game is made up.

const ATTR = {
  power: 'Power', speed: 'Speed', hands: 'Boxing', kicks: 'Kicking',
  wres: 'Wrestling', bjj: 'Submissions', cardio: 'Cardio', chin: 'Chin'
};
const AK = Object.keys(ATTR);

// fl: flag of the country the style is best known from. boost: added on top of the base stats. ai: how opponents with this style like to fight.
const STYLES = {
  wrestling: { n: 'Wrestling', fl: '🇺🇸', d: 'Shoot, control, grind. The best takedowns in the game.', perk: 'Takedowns land more often',
    boost: { wres: 24, cardio: 8, bjj: 6, power: 4, hands: 2 }, ai: { jab: 3, cross: 3, hook: 1, upper: 0, low: 1, body: 0, head: 0, shot: 5, clinch: 1 } },
  bjj: { n: 'Brazilian Jiu-Jitsu', fl: '🇧🇷', d: 'Dangerous off your back and lethal on top.', perk: 'Submissions start deeper',
    boost: { bjj: 26, wres: 8, chin: 6, cardio: 4 }, ai: { jab: 3, cross: 2, hook: 1, upper: 0, low: 2, body: 1, head: 0, shot: 4, clinch: 2 } },
  muaythai: { n: 'Muay Thai', fl: '🇹🇭', d: 'Elbows, knees and kicks. A nightmare in the clinch.', perk: 'Extra damage with kicks, knees and elbows',
    boost: { kicks: 20, hands: 8, chin: 8, power: 6, cardio: 2 }, ai: { jab: 3, cross: 3, hook: 2, upper: 1, low: 5, body: 3, head: 1, shot: 0, clinch: 3 } },
  boxing: { n: 'Boxing', fl: '🇬🇧', d: 'Sharp hands, head movement and knockout power.', perk: 'Extra damage with punches',
    boost: { hands: 24, speed: 8, power: 8, chin: 4 }, ai: { jab: 6, cross: 5, hook: 4, upper: 3, low: 1, body: 0, head: 0, shot: 0, clinch: 0 } },
  kickboxing: { n: 'Kickboxing', fl: '🇳🇱', d: 'Smooth combinations that finish with the legs.', perk: 'Balanced striking bonus',
    boost: { kicks: 16, hands: 12, speed: 8, power: 8 }, ai: { jab: 4, cross: 4, hook: 3, upper: 1, low: 4, body: 2, head: 1.5, shot: 0, clinch: 0 } },
  judo: { n: 'Judo', fl: '🇯🇵', d: 'Get a grip, then put them through the mat.', perk: 'Clinch throws land in better positions',
    boost: { wres: 18, bjj: 14, power: 6, chin: 6 }, ai: { jab: 3, cross: 2, hook: 2, upper: 0, low: 1, body: 0, head: 0, shot: 1, clinch: 5 } },
  sambo: { n: 'Combat Sambo', fl: '🇷🇺', d: 'Throws, top pressure and heavy ground strikes.', perk: 'Extra ground-and-pound damage',
    boost: { wres: 16, bjj: 10, hands: 8, power: 8, chin: 2 }, ai: { jab: 2, cross: 4, hook: 3, upper: 1, low: 1, body: 0, head: 0, shot: 4, clinch: 2 } },
  karate: { n: 'Karate', fl: '🇯🇵', d: 'In-and-out footwork and perfect timing.', perk: 'Counter strikes hit harder',
    boost: { speed: 16, kicks: 16, hands: 8, cardio: 4 }, ai: { jab: 3, cross: 5, hook: 1, upper: 0, low: 2, body: 3, head: 2, shot: 0, clinch: 0 } },
  taekwondo: { n: 'Taekwondo', fl: '🇰🇷', d: 'The fastest head kicks in the sport.', perk: 'Head kicks land more often',
    boost: { kicks: 24, speed: 14, cardio: 6 }, ai: { jab: 3, cross: 2, hook: 1, upper: 0, low: 3, body: 4, head: 3, shot: 0, clinch: 0 } },
  freestyle: { n: 'MMA Freestyle', fl: '🌍', d: 'Good at everything from day one, elite at nothing yet.', perk: 'Learns faster in training camp',
    boost: { power: 6, speed: 6, hands: 6, kicks: 6, wres: 6, bjj: 6, cardio: 5, chin: 3 }, ai: { jab: 4, cross: 4, hook: 2, upper: 1, low: 3, body: 1, head: 1, shot: 2, clinch: 1 } }
};

// Weight classes: [name, limit in lb, punching-power factor]
const WEIGHTS = {
  m: [['Flyweight', 125, .86], ['Bantamweight', 135, .9], ['Featherweight', 145, .95], ['Lightweight', 155, 1], ['Welterweight', 170, 1.05], ['Middleweight', 185, 1.1], ['Light Heavyweight', 205, 1.17], ['Heavyweight', 265, 1.26]],
  f: [['Strawweight', 115, .82], ['Flyweight', 125, .86], ['Bantamweight', 135, .9]]
};

// Name pools: [male first, female first, last, skin tone range 0-5]
const NAMES = {
  en: ['Tyler Marcus Cole Derek Wyatt Trent Jamal Bryce Dominic Reggie Shane Curtis', 'Kayla Brooke Tasha Morgan Paige Jada', 'Hargrove Whitlock Mercer Tatum Boone Rowley Pruitt Langford Sykes Dawson Ellery Vance', [0, 5]],
  uk: ['Callum Lewis Jamie Kieran Ryan Rhys Declan Ewan Aaron Liam', 'Chloe Megan Niamh Holly Erin', 'Ashworth Pemberton Gallacher Brannigan Doyle Reid Kerrigan Stanton Lockley Maguire', [0, 3]],
  br: ['Rafael Thiago Bruno Caio Diego Leandro Mateus Vitor Renan Igor', 'Camila Larissa Bianca Jussara Taina', 'Azevedo Barcellos Cardoso Figueira Guimaraes Lacerda Monteiro Nogales Peixoto Bittencourt', [1, 5]],
  es: ['Javier Luis Mateo Emilio Hector Ramiro Joaquin Andres Ivan Sergio', 'Lucia Paola Ximena Rocio Marisol', 'Arrieta Camacho Escobedo Fuentes Ibarra Luna Montoya Quiroga Salcedo Zamorano', [1, 3]],
  fr: ['Hugo Mathis Karim Yanis Lucas Moussa Bastien Theo', 'Manon Ines Chloe Aicha', 'Lambert Moreau Diakite Fournier Belkacem Girard Traore Renaud', [0, 5]],
  de: ['Jonas Lukas Felix Max Timo Daan Niels Sven', 'Lena Anke Femke Marit', 'Brandt Vogel Kruger Hoffmeister De_Wit Van_Rijn Lindholm Falk', [0, 2]],
  it: ['Matteo Luca Davide Alessio Marco Nico', 'Giulia Chiara Elisa', 'Bianchi Ferrante Moretti Rinaldi Santoro Greco', [1, 2]],
  sl: ['Pawel Tomas Marek Jakub Milos Luka Filip Kamil Ivan Stefan', 'Magda Petra Jelena Kasia', 'Zielonka Dvorsky Novotny Petrovski Wrona Horvat Kolar Jankovic Sikora Markov', [0, 1]],
  ru: ['Magomed Ruslan Timur Aslan Artem Denis Rustam Kirill Sultan Yerlan', 'Alina Daria Madina Oksana', 'Gadzhikov Akhmetov Baranov Ismakov Kurbaniev Volkonsky Sadykov Tkachuk Omarov Zhaksylyk', [0, 2]],
  ka: ['Giorgi Levan Irakli Nika Zurab Beka', 'Nino Tamar Salome', 'Beridze Kapanadze Lomidze Maisuradze Gelashvili Abashidze', [0, 1]],
  ar: ['Omar Youssef Khalid Hamza Tariq Bilal Samir Rashid', 'Layla Amira Salma', 'Al-Mansoori Haddad El-Amrani Farouk Nasser Benali Al-Harbi Saleh', [1, 3]],
  af: ['Emeka Chidi Tunde Themba Sipho Patrick Didier Kofi Blessing Jean', 'Amara Zanele Ngozi', 'Okafor Adeyemi Dlamini Mbeki Mokoena Nkemelu Etonde Kabongo Botha Eze', [4, 5]],
  jp: ['Haruto Kenta Daiki Ryo Shota Takumi Yuto Kaito', 'Yuki Sakura Rin Misaki', 'Tanabe Morishita Okazaki Fujimori Hayasaka Ishikura Kuroda Matsuda', [0, 1]],
  kr: ['Min-jun Ji-ho Dong-wook Seung-hyun Tae-yang Woo-jin', 'Seo-yeon Ji-woo Ha-eun', 'Baek Shin Noh Kwon Ahn Seo', [0, 1]],
  cn: ['Wei Hao Jun Lei Peng Tao', 'Mei Xin Yan', 'Zhao Sun Guo Tang Deng Xie', [0, 1]],
  sea: ['Arnel Jomar Rizal Somchai Anan Krit Bagus Danilo', 'Jasmin Ploy Dewi', 'Bautista Villaruel Santoso Chaiyasit Srisuk Wijaya Magsino Dela_Pena', [2, 3]],
  in: ['Arjun Rohit Vikram Karan Sandeep Aman', 'Priya Anjali Ritu', 'Rathore Chauhan Sangwan Yadav Malik Deshmukh', [2, 4]],
  pi: ['Tane Sione Kauri Mason Jai Lachlan', 'Aroha Tahlia Mere', 'Taufa Parata Henare Whitcombe Faleolo Kingi', [1, 4]]
};

// Countries: [name, flag, name pool, amateur show, amateur city, regional promotions, major promotions]
const COUNTRIES = [
  ['United States', '🇺🇸', 'en', 'Tuff-N-Uff', 'Las Vegas', ['LFA', 'CFFC', 'FURY', 'ROC', 'INVICTA'], ['PFL', 'ONE']],
  ['Canada', '🇨🇦', 'en', '', 'Toronto', ['UNIFIED', 'LFA', 'INVICTA'], ['PFL', 'ONE']],
  ['Mexico', '🇲🇽', 'es', '', 'Mexico City', ['LUX', 'LFA', 'INVICTA'], ['PFL', 'ONE']],
  ['Brazil', '🇧🇷', 'br', '', 'Rio de Janeiro', ['JUNGLE', 'LFA', 'SFH', 'INVICTA'], ['PFL', 'KSW', 'ONE']],
  ['Argentina', '🇦🇷', 'es', '', 'Buenos Aires', ['SFH', 'JUNGLE', 'LFA'], ['PFL', 'KSW']],
  ['England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'uk', 'Cage Warriors Academy', 'Manchester', ['CW'], ['PFL', 'OKTAGON', 'KSW']],
  ['Scotland', '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'uk', 'Cage Warriors Academy', 'Glasgow', ['CW'], ['PFL', 'OKTAGON', 'KSW']],
  ['Wales', '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'uk', 'Cage Warriors Academy', 'Cardiff', ['CW'], ['PFL', 'OKTAGON', 'KSW']],
  ['Ireland', '🇮🇪', 'uk', 'Cage Warriors Academy', 'Dublin', ['CW'], ['PFL', 'OKTAGON', 'KSW']],
  ['France', '🇫🇷', 'fr', '', 'Paris', ['HEXAGONE', 'ARES', 'CW'], ['PFL', 'OKTAGON', 'KSW']],
  ['Spain', '🇪🇸', 'es', '', 'Madrid', ['CW', 'ARES', 'HEXAGONE'], ['PFL', 'OKTAGON']],
  ['Italy', '🇮🇹', 'it', 'Cage Warriors Academy', 'Rome', ['CW', 'BRAVE'], ['PFL', 'OKTAGON', 'FNC', 'KSW']],
  ['Germany', '🇩🇪', 'de', '', 'Cologne', ['CW', 'HEXAGONE', 'BRAVE'], ['OKTAGON', 'FNC', 'KSW']],
  ['Netherlands', '🇳🇱', 'de', '', 'Amsterdam', ['CW', 'ARES'], ['OKTAGON', 'PFL']],
  ['Sweden', '🇸🇪', 'de', '', 'Stockholm', ['CW', 'BRAVE'], ['OKTAGON', 'PFL']],
  ['Poland', '🇵🇱', 'sl', '', 'Warsaw', ['CW', 'BRAVE'], ['KSW', 'OKTAGON']],
  ['Czechia', '🇨🇿', 'sl', '', 'Prague', ['RFA', 'BRAVE', 'CW'], ['OKTAGON', 'KSW', 'FNC']],
  ['Slovakia', '🇸🇰', 'sl', '', 'Bratislava', ['RFA', 'BRAVE', 'CW'], ['OKTAGON', 'KSW', 'FNC']],
  ['Croatia', '🇭🇷', 'sl', '', 'Zagreb', ['BRAVE', 'CW'], ['FNC', 'KSW', 'OKTAGON']],
  ['Serbia', '🇷🇸', 'sl', '', 'Belgrade', ['BRAVE', 'CW'], ['FNC', 'KSW', 'OKTAGON']],
  ['Ukraine', '🇺🇦', 'ru', '', 'Kyiv', ['BRAVE', 'UAEW'], ['KSW', 'OKTAGON', 'PFL']],
  ['Russia', '🇷🇺', 'ru', '', 'Makhachkala', ['UAEW', 'BRAVE'], ['PFL', 'ONE', 'RIZIN']],
  ['Georgia', '🇬🇪', 'ka', '', 'Tbilisi', ['BRAVE', 'UAEW'], ['PFL', 'OKTAGON']],
  ['Kazakhstan', '🇰🇿', 'ru', '', 'Almaty', ['BRAVE', 'UAEW'], ['RIZIN', 'ONE', 'PFL']],
  ['United Arab Emirates', '🇦🇪', 'ar', '', 'Abu Dhabi', ['UAEW', 'BRAVE'], ['PFL', 'ONE']],
  ['Bahrain', '🇧🇭', 'ar', '', 'Manama', ['BRAVE', 'UAEW'], ['PFL', 'ONE']],
  ['Morocco', '🇲🇦', 'ar', '', 'Casablanca', ['HEXAGONE', 'ARES', 'UAEW'], ['PFL', 'OKTAGON']],
  ['Egypt', '🇪🇬', 'ar', '', 'Cairo', ['UAEW', 'BRAVE'], ['PFL', 'ONE']],
  ['Nigeria', '🇳🇬', 'af', '', 'Lagos', ['EFC', 'UAEW'], ['PFL', 'ONE']],
  ['Cameroon', '🇨🇲', 'af', '', 'Douala', ['ARES', 'EFC'], ['PFL', 'ONE']],
  ['South Africa', '🇿🇦', 'af', '', 'Johannesburg', ['EFC', 'BRAVE'], ['PFL', 'ONE']],
  ['Australia', '🇦🇺', 'pi', '', 'Sydney', ['ETERNAL', 'HEX'], ['ONE', 'PFL', 'RIZIN']],
  ['New Zealand', '🇳🇿', 'pi', '', 'Auckland', ['ETERNAL', 'HEX'], ['ONE', 'PFL', 'RIZIN']],
  ['Japan', '🇯🇵', 'jp', '', 'Tokyo', ['PANCRASE', 'SHOOTO', 'DEEP', 'INVICTA'], ['RIZIN', 'ONE']],
  ['South Korea', '🇰🇷', 'kr', '', 'Seoul', ['BLACK', 'ROAD', 'DEEP'], ['RIZIN', 'ONE']],
  ['China', '🇨🇳', 'cn', '', 'Shanghai', ['ROAD', 'BRAVE'], ['ONE', 'RIZIN']],
  ['Philippines', '🇵🇭', 'sea', '', 'Manila', ['BRAVE', 'PANCRASE'], ['ONE', 'RIZIN']],
  ['Thailand', '🇹🇭', 'sea', '', 'Bangkok', ['BRAVE', 'ROAD'], ['ONE', 'RIZIN']],
  ['Indonesia', '🇮🇩', 'sea', '', 'Jakarta', ['BRAVE', 'ROAD'], ['ONE', 'RIZIN']],
  ['India', '🇮🇳', 'in', '', 'New Delhi', ['MFN', 'BRAVE', 'UAEW'], ['ONE', 'PFL']]
];

// Promotions. tier 1 = regional, 2 = major, 3 = the top.
// ev: event name (# = event number), num: number in January 2027, per: events a year
// arenas: [venue, city, approximate fight-night capacity]
const PROMOS = {
  LFA: { n: 'LFA', full: 'Legacy Fighting Alliance', tier: 1, c: '#c8102e', ev: 'LFA #', num: 250, per: 24, arenas: [['Pearl Theater at Palms', 'Las Vegas, Nevada', 2400], ['Seneca Niagara Resort & Casino', 'Niagara Falls, New York', 2400], ['Ventura County Fairgrounds', 'Ventura, California', 2500], ['Mystic Lake Casino', 'Prior Lake, Minnesota', 2100]] },
  FURY: { n: 'Fury FC', full: 'Fury Fighting Championship', tier: 1, c: '#e25822', ev: 'Fury FC #', num: 124, per: 12, arenas: [['Boeing Center at Tech Port', 'San Antonio, Texas', 3000], ['Humble Civic Center', 'Humble, Texas', 2500]] },
  CW: { n: 'Cage Warriors', full: 'Cage Warriors', tier: 1, c: '#e8b400', ev: 'Cage Warriors #', num: 214, per: 12, arenas: [['BEC Arena', 'Manchester, England', 3000], ['Indigo at The O2', 'London, England', 2700], ['Braehead Arena', 'Glasgow, Scotland', 4000], ['RDS Arena', 'Dublin, Ireland', 5000], ['Vertu Motors Arena', 'Newcastle, England', 3000], ['PalaPellicone', 'Rome, Italy', 2500]] },
  ARES: { n: 'ARES FC', full: 'ARES Fighting Championship', tier: 1, c: '#b99a5b', ev: 'ARES #', num: 45, per: 8, arenas: [['Dôme de Paris', 'Paris, France', 4600]] },
  JUNGLE: { n: 'Jungle Fight', full: 'Jungle Fight Championship', tier: 1, c: '#1f9d55', ev: 'Jungle Fight #', num: 159, per: 13, arenas: [['Ibirapuera Gymnasium', 'São Paulo, Brazil', 10000], ['Pelezão Gymnasium', 'São Paulo, Brazil', 2500], ['Arena Niterói', 'Niterói, Brazil', 3000], ['Farma Conde Arena', 'São José dos Campos, Brazil', 5000]] },
  LUX: { n: 'LUX Fight League', full: 'LUX Fight League', tier: 1, c: '#d4af37', ev: 'LUX #', num: 65, per: 8, arenas: [['Showcenter Complex', 'Monterrey, Mexico', 5000]] },
  BRAVE: { n: 'BRAVE CF', full: 'BRAVE Combat Federation', tier: 1, c: '#d81f2a', ev: 'BRAVE CF #', num: 111, per: 9, arenas: [['Aleksandar Nikolić Hall', 'Belgrade, Serbia', 5800], ['Baluan Sholak Sports Palace', 'Almaty, Kazakhstan', 5000], ['Hala Tivoli', 'Ljubljana, Slovenia', 4500], ['Arena Burgas', 'Burgas, Bulgaria', 6500], ['Khalifa Sports City', 'Isa Town, Bahrain', 4000]] },
  UAEW: { n: 'UAE Warriors', full: 'UAE Warriors', tier: 1, c: '#0b8f5a', ev: 'UAE Warriors #', num: 76, per: 10, arenas: [['Space42 Arena', 'Abu Dhabi, UAE', 5000], ['ADNEC Centre', 'Abu Dhabi, UAE', 4000]] },
  EFC: { n: 'EFC Africa', full: 'Extreme Fighting Championship', tier: 1, c: '#f28c28', ev: 'EFC #', num: 140, per: 9, arenas: [['EFC Performance Institute', 'Johannesburg, South Africa', 1500], ['GrandWest Arena', 'Cape Town, South Africa', 5000]] },
  ETERNAL: { n: 'Eternal MMA', full: 'Eternal MMA', tier: 1, c: '#2d9cdb', ev: 'Eternal MMA #', num: 114, per: 12, arenas: [['Southport Sharks', 'Gold Coast, Australia', 2200], ['HBF Stadium', 'Perth, Australia', 4500]] },
  PANCRASE: { n: 'Pancrase', full: 'Pancrase', tier: 1, c: '#3056c4', ev: 'Pancrase #', num: 370, per: 9, arenas: [['Tachikawa Stage Garden', 'Tokyo, Japan', 2500], ['New Pier Hall', 'Tokyo, Japan', 1000]] },
  SHOOTO: { n: 'Shooto', full: 'Professional Shooto', tier: 1, c: '#cf2e2e', ev: 'Shooto @', num: 0, per: 7, arenas: [['Korakuen Hall', 'Tokyo, Japan', 2000]] },
  ROAD: { n: 'ROAD FC', full: 'Road Fighting Championship', tier: 1, c: '#e03c31', ev: 'ROAD FC #', num: 80, per: 5, arenas: [['Jangchung Arena', 'Seoul, South Korea', 4600]] },
  CFFC: { n: 'CFFC', full: 'Cage Fury Fighting Championships', tier: 1, c: '#c4122f', ev: 'CFFC #', num: 163, per: 11, arenas: [['2300 Arena', 'Philadelphia, Pennsylvania', 1300], ['Etess Arena', 'Atlantic City, New Jersey', 5000], ['Seminole Hard Rock', 'Tampa, Florida', 1500]] },
  ROC: { n: 'Ring of Combat', full: 'Ring of Combat', tier: 1, c: '#7a4bc2', ev: 'Ring of Combat #', num: 92, per: 5, arenas: [['Tropicana Showroom', 'Atlantic City, New Jersey', 2000]] },
  INVICTA: { n: 'Invicta FC', full: 'Invicta Fighting Championships', tier: 1, f: 1, c: '#c2387f', ev: 'Invicta FC #', num: 66, per: 7, arenas: [['Memorial Hall', 'Kansas City, Kansas', 1700], ['Center Stage', 'Atlanta, Georgia', 1000], ['Stockyards Event Center', 'Denver, Colorado', 2000]] },
  UNIFIED: { n: 'Unified MMA', full: 'Unified MMA', tier: 1, c: '#d3482e', ev: 'Unified MMA #', num: 71, per: 7, arenas: [['River Cree Resort & Casino', 'Edmonton, Canada', 2200]] },
  SFH: { n: 'Samurai Fight House', full: 'Samurai Fight House', tier: 1, c: '#2d87c9', ev: 'Samurai Fight House #', num: 33, per: 8, arenas: [['Tigre Juniors Club', 'Buenos Aires, Argentina', 2000], ['Club Yupanqui', 'Buenos Aires, Argentina', 1200]] },
  HEXAGONE: { n: 'Hexagone MMA', full: 'Hexagone MMA', tier: 1, c: '#e0a021', ev: 'Hexagone MMA #', num: 50, per: 12, arenas: [['Zénith de Toulouse', 'Toulouse, France', 9000], ['Zénith de Lille', 'Lille, France', 7000], ['Zénith de Rouen', 'Rouen, France', 7000]] },
  RFA: { n: 'RFA', full: 'Real Fight Arena', tier: 1, c: '#1f77b8', ev: 'RFA #', num: 35, per: 8, arenas: [['Gopass Arena', 'Bratislava, Slovakia', 4000]] },
  HEX: { n: 'HEX Fight Series', full: 'HEX Fight Series', tier: 1, c: '#3aa36b', ev: 'HEX Fight Series #', num: 41, per: 6, arenas: [['Melbourne Pavilion', 'Melbourne, Australia', 2500]] },
  DEEP: { n: 'DEEP', full: 'DEEP', tier: 1, c: '#2f55b5', ev: 'DEEP # Impact', num: 135, per: 9, arenas: [['Korakuen Hall', 'Tokyo, Japan', 1800], ['Yokohama Buntai', 'Yokohama, Japan', 5000], ['New Pier Hall', 'Tokyo, Japan', 1000]] },
  BLACK: { n: 'Black Combat', full: 'Black Combat', tier: 1, c: '#5b6470', ev: 'Black Combat #', num: 19, per: 4, fn: ['Black Combat Rise #', 15, 9, ['Black Agora', 'Osan, South Korea', 800]], arenas: [['Inspire Arena', 'Incheon, South Korea', 11000], ['Gocheok Sky Dome', 'Seoul, South Korea', 14000]] },
  MFN: { n: 'Matrix Fight Night', full: 'Matrix Fight Night', tier: 1, c: '#e2632c', ev: 'MFN #', num: 20, per: 5, arenas: [['Shaheed Vijay Singh Pathik Sports Complex', 'Greater Noida, India', 5000], ['Siri Fort Auditorium', 'New Delhi, India', 1900], ['Noida Indoor Stadium', 'Noida, India', 4000]] },

  FNC: { n: 'FNC', full: 'Fight Nation Championship', tier: 2, c: '#1c9fb0', ev: 'FNC #', num: 38, per: 11, arenas: [['Arena Zagreb', 'Zagreb, Croatia', 16000], ['Belgrade Arena', 'Belgrade, Serbia', 18000], ['Arena Stožice', 'Ljubljana, Slovenia', 12000], ['Boris Trajkovski Arena', 'Skopje, North Macedonia', 8000], ['Zetra Olympic Hall', 'Sarajevo, Bosnia and Herzegovina', 12000]] },
  PFL: { n: 'PFL', full: 'Professional Fighters League', tier: 2, c: '#3c7bff', ev: 'PFL ~', num: 0, per: 15, arenas: [['Coca-Cola Arena', 'Dubai, UAE', 14000], ['Pechanga Arena', 'San Diego, California', 12000], ['UPMC Events Center', 'Pittsburgh, Pennsylvania', 4000], ['Municipal Auditorium', 'Nashville, Tennessee', 8000], ['SunBet Arena', 'Pretoria, South Africa', 8500], ['Accor Arena', 'Paris, France', 15000]] },
  KSW: { n: 'KSW', full: 'Konfrontacja Sztuk Walki', tier: 2, c: '#d11242', ev: 'KSW #', num: 125, per: 10, arenas: [['PreZero Arena', 'Gliwice, Poland', 15000], ['COS Torwar', 'Warsaw, Poland', 5000], ['Atlas Arena', 'Łódź, Poland', 13000], ['Enea Arena', 'Szczecin, Poland', 7000], ['Home Credit Arena', 'Liberec, Czechia', 7500]] },
  OKTAGON: { n: 'OKTAGON', full: 'OKTAGON MMA', tier: 2, c: '#f5c400', ev: 'OKTAGON #', num: 101, per: 17, arenas: [['O2 arena', 'Prague, Czechia', 18000], ['Festhalle', 'Frankfurt, Germany', 12000], ['Lanxess Arena', 'Cologne, Germany', 18000], ['Winning Group Arena', 'Brno, Czechia', 7500], ['Tipos Aréna', 'Bratislava, Slovakia', 10000], ['Hanns-Martin-Schleyer-Halle', 'Stuttgart, Germany', 13000], ['Deutsche Bank Park', 'Frankfurt, Germany', 58000]] },
  ONE: { n: 'ONE Championship', full: 'ONE Championship', tier: 2, c: '#ffb81c', ring: 2, ev: 'ONE Fight Night #', num: 50, per: 13, arenas: [['Lumpinee Boxing Stadium', 'Bangkok, Thailand', 5000], ['Ariake Arena', 'Tokyo, Japan', 14000], ['Ball Arena', 'Denver, Colorado', 14000], ['Singapore Indoor Stadium', 'Singapore', 12000], ['Mall of Asia Arena', 'Manila, Philippines', 15000]] },
  RIZIN: { n: 'RIZIN', full: 'RIZIN Fighting Federation', tier: 2, ring: 1, c: '#e6002d', ev: 'RIZIN #', num: 56, per: 5, arenas: [['Ariake Arena', 'Tokyo, Japan', 14000], ['Toyota Arena Tokyo', 'Tokyo, Japan', 9500], ['Kyocera Dome', 'Osaka, Japan', 36000], ['Saitama Super Arena', 'Saitama, Japan', 22000]] },

  UFC: { n: 'UFC', full: 'Ultimate Fighting Championship', tier: 3, c: '#d20a0a', ev: 'UFC #', num: 336, per: 13, fn: ['UFC Fight Night', 0, 30], arenas: [['T-Mobile Arena', 'Las Vegas, Nevada', 19500], ['Madison Square Garden', 'New York City, New York', 20000], ['The O2 Arena', 'London, England', 18500], ['Accor Arena', 'Paris, France', 15500], ['Etihad Arena', 'Abu Dhabi, UAE', 14000], ['Qudos Bank Arena', 'Sydney, Australia', 18000], ['RAC Arena', 'Perth, Australia', 14000], ['Climate Pledge Arena', 'Seattle, Washington', 18000], ['United Center', 'Chicago, Illinois', 20500], ['Rogers Place', 'Edmonton, Canada', 18500], ['Canada Life Centre', 'Winnipeg, Canada', 15000], ['Arena CDMX', 'Mexico City, Mexico', 21000], ['Farmasi Arena', 'Rio de Janeiro, Brazil', 16000], ['State Farm Arena', 'Atlanta, Georgia', 16500], ['Galaxy Arena', 'Macau, China', 13000]] }
};
const APEX = ['Meta APEX', 'Las Vegas, Nevada', 1000];

// Shorts, tops and gloves
const SHORTS = ['#b3202a', '#17161c', '#1e3f86', '#1c6a4d', '#c79a2b', '#e9e4d8', '#63379a', '#cf5a1e', '#c2417c', '#1d7f8c'];
const GLOVES = ['#1b1a21', '#a81d28', '#1f3f8a', '#e9e4d8', '#b98a24', '#1d5b42'];

// Flags for every city the game visits
const FLAG = { Japan: '🇯🇵', Brazil: '🇧🇷', UAE: '🇦🇪', Poland: '🇵🇱', Germany: '🇩🇪', England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', Australia: '🇦🇺', 'South Africa': '🇿🇦', France: '🇫🇷', Czechia: '🇨🇿', Mexico: '🇲🇽', Canada: '🇨🇦', Thailand: '🇹🇭', 'South Korea': '🇰🇷', Slovenia: '🇸🇮', Slovakia: '🇸🇰', Serbia: '🇷🇸', Scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', Philippines: '🇵🇭', Kazakhstan: '🇰🇿', Italy: '🇮🇹', Ireland: '🇮🇪', China: '🇨🇳', Bulgaria: '🇧🇬', Bahrain: '🇧🇭', Argentina: '🇦🇷', India: '🇮🇳', Croatia: '🇭🇷', 'North Macedonia': '🇲🇰', 'Bosnia and Herzegovina': '🇧🇦', Singapore: '🇸🇬' };
const flagOf = city => city === 'Tbilisi, Georgia' ? '🇬🇪' : FLAG[city.split(', ').pop()] || (city.includes(', ') ? '🇺🇸' : (COUNTRIES.find(c => c[4] === city) || ['', ''])[1]);

// ===== LIFE OUTSIDE THE CAGE (weekly money, already after tax) =====
// [name, weekly pay, how much training you still get done]
const JOBS = [['Full-time fighter', 0, 1, 'All day to train. No wage between fights.'], ['Part-time job', 280, .92, 'Coaching the kids classes.'], ['Full-time job', 620, .82, 'Warehouse shifts, then the gym at night.']];
// [name, weekly cost, up-front cost]
const HOMES = [['Family spare room', 120, 0], ['Shared apartment', 260, 0], ['Your own place', 480, 3000], ['House in a quiet street', 950, 45000], ['Mansion with a gym', 3800, 450000]];
// [name, weekly cost, what you need first]
const GYM = [['Local gym', 0, ''], ['Regional fight gym', 45, ''], ['Pro fight team', 140, '3 pro wins'], ['Elite camp', 550, 'a deal with a major promotion'], ['World-class performance center', 1800, 'a UFC contract']];
// [id, name, price, what it does]
const BUYS = [['car', 'Used car', 4500, 'No more broken-down rides to training.'], ['watch', 'Gold watch', 22000, 'You earned it.'], ['sports', 'Sports car', 130000, 'Loud. Very loud.'], ['parents', 'Pay off your family home', 190000, 'The reason you started.'], ['gym', 'Open your own gym', 350000, 'Brings in $1,500 a week.'],
  ['bike', 'Motorcycle', 14000, 'Your coach hates it.'], ['boat', 'Fishing boat', 85000, 'Nobody can call you out there.'], ['studio', 'Podcast studio', 60000, 'Brings in $400 a week.'], ['cafe', 'Coffee shop', 160000, 'Brings in $700 a week.'], ['brand', 'Clothing brand', 500000, 'Brings in $2,600 a week.'], ['jet', 'Share in a private jet', 1800000, 'No more middle seats.'], ['island', 'Tiny island', 6000000, 'It has one tree. It is yours.']];
const SPONSORS = ['Ironjaw Mouthguards', 'Northside Auto Repair', 'Granite Protein', 'Kettle & Grit Coffee', 'Lucky Strike Lanes', 'Bulldog Boxing Supply', 'Harbor Fish Market'];

// what each business you own brings in every week
const BIZ = { gym: 1500, studio: 400, cafe: 700, brand: 2600 };
