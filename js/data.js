// Site data. Every rate, aircraft and fact here is from the existing site / Zone's 11/23 rate sheet,
// or (training path) from FAA 14 CFR Part 61. Nothing in this file is fetched or user-supplied.
'use strict';
window.ZA = Object.freeze({
  // lat/lon: aviationweather.gov station records (KLPR "Elyria/Lorain Cnty", KBKL "Cleveland/Burke Lakefront").
  AIRPORTS: [
    {code:'KLPR', city:'Elyria', name:'Lorain County Regional Airport', addr:'44050 Russia Road, Elyria, OH 44035',
     phone:'(440) 322-3692', tel:'+14403223692', mark:'img/lpr-white.png', hq:true, lat:41.3463, lon:-82.1788,
     rw:'RWY 7/25 · ILS · FBO + FUEL · 24/7',
     text:'Our headquarters, with direct ramp access, hangars, a simulator training center and a large briefing room.'},
    {code:'KBKL', city:'Cleveland', name:'Burke Lakefront Airport', addr:'1501 N Marginal Road #115, Cleveland, OH 44114',
     phone:'(216) 333-1537', tel:'+12163331537', mark:'img/bkl-white.png', lat:41.5173, lon:-81.6832,
     rw:'RWY 6L/24R · 6R/24L · TOWER · ILS · FBO + FUEL · 24/7',
     text:'In the airport terminal building, with direct ramp access, a simulator training center and a large scenic briefing room on the lakefront.'}
  ],
  EMAIL: 'info@zoneaviation.com',
  SINCE: 1997,
  SIMULATORS: 2,
  // [tail, type, year, base(s), avionics, gph, non-member $/hr, member $/hr, photo, annual membership $]
  // Membership: "$600 a year for the Warriors and the CTLS, $800 for the Arrow, Cherokee 235, Cirrus and Travel Air."
  FLEET: [
    ['N821BE','Piper Warrior II',1978,'KLPR','Garmin 430, G5 HSI, ADS-B',10,217.70,197.70,'n821be',600],
    ['N20958','Piper Warrior II',1978,'KLPR','Garmin 430 WAAS, G5 HSI, ADS-B',10,217.70,197.70,'n20958',600],
    ['N302AV','Piper Warrior II',1978,'KBKL','Garmin 430 WAAS, G5 HSI, ADS-B',10,217.70,197.70,'n302av',600],
    ['N2875B','Piper Warrior II',1979,'KLPR KBKL','Garmin 430, 696, G5, ADS-B, weather, traffic',10,217.70,197.70,'n2875b',600],
    ['N997SG','Piper Warrior II',1979,'KLPR KBKL','Garmin 430 WAAS, G5 HSI, ADS-B',10,217.70,197.70,'n997sg',600],
    ['N8333T','Piper Warrior II',1981,'KBKL','Garmin 430, G5 HSI, ADS-B',10,217.70,197.70,'n8333t',600],
    ['N8223B','Piper Arrow IV',1980,'KLPR KBKL','Garmin 530 WAAS, autopilot, ADS-B, traffic, Stormscope',11,288.00,258.00,'n8223b',800],
    ['N8596W','Piper Cherokee 235',1964,'KLPR KBKL','Garmin G650 WAAS, dual Garmin G5s, Garmin GFC 500 autopilot',12,298.00,268.00,null,800],
    ['N208GT','Cirrus SR20',2006,'KLPR','Avidyne PFD/MFD, dual Garmin 650 WAAS, autopilot, weather, traffic, IFR',11,308.44,283.44,'n208gt',800],
    ['N299JW','Cirrus SR22',2004,'KLPR','Avidyne PFD/MFD, dual Garmin 650 WAAS, autopilot, weather, traffic, IFR',18,405.99,370.99,'n299jw',800],
    ['N1531C','Cirrus SR22',2003,'KBKL','Avidyne PFD/MFD, dual Garmin 650 WAAS, autopilot, weather, traffic, IFR',18,405.99,370.99,'n1531c',800],
    ['N21ZA','Flight Design CTLS',2011,'KLPR','Glass panel, vertical speed, autopilot · Light sport, 2 seats',5,171.70,161.70,'n21za',600],
    ['N969MG','Beech Travel Air D95A',1964,'KLPR','Garmin 750 WAAS, S-Tec autopilot, ADS-B · Twin, 5 seats',20,421.40,386.40,'n969mg',800]
  ],
  // Instruction rates table (flight, ground and simulator), 11/23 rate sheet.
  INSTRUCTION: [
    ['Primary instruction, flight review, aircraft checkout', 65],
    ['Instrument, commercial, CFI and CFII instruction', 75],
    ['Advanced and multi-engine instruction', 80]
  ],
  FAQ: [
    ['What type of aircraft will I fly?','An entry-level training aircraft such as a Piper Warrior. Other aircraft are available at additional cost. All of our training aircraft have dual controls, so both you and your instructor can fly.'],
    ['May I bring a friend or family member?','Yes, a passenger can ride along for an additional cost. Each airplane has weight limits, so we\'ll need everyone\'s weight when you book.'],
    ['Are there height or weight restrictions?','Yes, but we can accommodate most people with the right aircraft and instructor. Height is rarely an issue unless you\'re very tall; weight matters more depending on whether the airplane has two seats or four. Ask us if you have concerns.'],
    ['Are reservations required?','Yes. Scheduling a few days to a week ahead is best, though we can sometimes fit in same-day requests.'],
    ['What if the weather is bad?','We\'ll call you to reschedule. We fly year-round.'],
    ['What if I don\'t want to fly the airplane myself?','You don\'t have to take the controls. Your instructor can fly the lesson as a demonstration, and we also offer sightseeing flights.']
  ],
  EST: [
    {t:'Private Pilot',cols:['40-hour FAA minimum','50-hour Zone student average'],rows:[
      ['Dual flight hours (Warrior rate, fuel and instruction)','25 hrs · $5,925','35 hrs · $8,295'],
      ['Solo flight hours (Warrior rate and fuel)','15 hrs · $2,580','15 hrs · $2,580'],
      ['Ground course with books and materials','$650','$650'],
      ['Pilot supplies (headset, charts, fuel tester, logbook, books)','$500','$500'],
      ['FAA knowledge test','$175','$175'],
      ['FAA practical test examiner fee','$800','$800'],
      ['Club annual membership','$600','$600'],
      ['One-year unlimited simulator package','$800','$700']],tot:['$11,380','$14,400'],
     note:'Estimate only. Actual time and cost vary with proficiency and how often and consistently you fly. All training is completed to the standard of proficiency and safety, not only to FAA minimum hours.'},
    {t:'Instrument Rating',cols:['40-hour FAA minimum','50-hour Zone student average'],rows:[
      ['Dual flight hours (Warrior rate, fuel and instruction)','20 hrs · $4,740','30 hrs · $7,110'],
      ['Dual instruction in the simulator (20 hrs loggable)','20 hrs · $1,300','20 hrs · $1,300'],
      ['One-year unlimited simulator package','$800','$800'],
      ['Ground school with books and materials','$650','$650'],
      ['FAA knowledge test','$175','$175'],
      ['FAA practical test examiner fee','$800','$800']],tot:['$8,465','$10,835'],
     note:'Estimate only. Actual time and cost vary with proficiency and how often and consistently you fly.'},
    {t:'Commercial Pilot',cols:['Zone student average'],rows:[
      ['Dual flight hours in the Piper Arrow (complex single, fuel and instruction)','10 hrs · $2,930'],
      ['Ground instruction','15 hrs · $975'],
      ['Books','$100'],
      ['Club annual membership','$600'],
      ['One-year unlimited simulator package (50 hrs loggable)','$800'],
      ['FAA knowledge test','$175'],
      ['FAA practical test examiner fee','$800']],tot:['$6,380'],
     note:'Estimate only. The FAA minimum of 250 total logged hours is not included; this covers dual time only.'}
  ],
  // Path to Private Pilot. Zone facts are from this site; FAA facts cite the rule they come from.
  PATH: [
    {tab:'Discovery', title:'Discovery flight', body:'Your first real lesson: 15 minutes of pre- and post-flight instruction and 30 minutes flying with an FAA Certificated Flight Instructor. You fly climbs, turns and descents yourself.',
     facts:['Log it in a pilot logbook: it is your first lesson.','Ask your instructor anything about training.'], src:'Zone Aviation discovery flight'},
    {tab:'Medical', title:'Medical and student certificate', body:'See an FAA Aviation Medical Examiner for a medical certificate, and apply for your student pilot certificate with your instructor.',
     facts:['A third-class medical certificate is the minimum for student and private pilots.','You must be at least 16 to fly an airplane solo.'], src:'14 CFR 61.23, 61.83'},
    {tab:'Ground', title:'Ground school', body:'King Schools "Get It All": complete ground school and test prep for the Private Pilot, with online exam prep, practical test (oral and flight) prep and skills courses.',
     facts:['Lifetime access to the King Schools online aviation library.','Study at your own pace between flights.'], src:'Zone Aviation ground school'},
    {tab:'Dual', title:'Lessons with your instructor', body:'Takeoffs, landings, maneuvers and emergency procedures with your instructor beside you. Time in the simulator counts too.',
     facts:['At least 20 hours of flight training with an instructor.','Up to 2.5 hours of simulator time count toward your Private.'], src:'14 CFR 61.109(a); Zone Aviation simulators'},
    {tab:'Solo', title:'First solo', body:'When you are ready, you pass a pre-solo knowledge test and your instructor endorses your logbook. Then you take the airplane up alone for the first time.',
     facts:['The pre-solo test covers the rules and procedures for the airport and airspace you will fly in.','Your instructor endorses each solo privilege.'], src:'14 CFR 61.87'},
    {tab:'Cross-country', title:'Cross-country and night', body:'Plan and fly trips to other airports, fly at night and fly by reference to instruments, with your instructor and then solo.',
     facts:['3 hours of cross-country, 3 hours of night (including a cross-country of over 100 nm and 10 full-stop takeoffs and landings) and 3 hours of instrument training.','10 hours solo, including 5 hours solo cross-country and one solo trip of 150 nm total with full-stop landings at three points.','Three solo takeoffs and landings at an airport with an operating control tower. Burke Lakefront (KBKL) has one.'], src:'14 CFR 61.109(a)'},
    {tab:'Written', title:'FAA knowledge test', body:'The FAA written exam, taken at a testing center. Ground school prepares you for it and gives you the endorsement to sit it.',
     facts:['You need an endorsement from your instructor or a home-study course to take it.','The passing score is 70%.'], src:'14 CFR 61.35'},
    {tab:'Checkride', title:'Checkride', body:'The practical test with an FAA examiner: an oral exam on the ground, then a flight. Pass it and you are a private pilot.',
     facts:['At least 40 hours total flight time. Zone students average about 50 (see the estimate below).','3 hours of checkride prep with your instructor in the 2 calendar months before the test.','You must be at least 17.'], src:'14 CFR 61.103, 61.109(a)'}
  ]
});
