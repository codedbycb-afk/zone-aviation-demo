// Site data. Every rate, aircraft and fact here is from the existing site / Zone's 11/23 rate sheet / Triston's 12/14 cost breakdown,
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
  SINCE: 2007,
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
    ['N8596W','Piper Cherokee 235',1964,'KLPR KBKL','Garmin G650 WAAS, dual Garmin G5s, Garmin GFC 500 autopilot',12,298.00,268.00,'n8596w',800,'Photo: Chrisjake / JetPhotos'],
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
    ['How much is a discovery flight?','$229 plus tax. Call either airport to schedule: Elyria (440) 322-3692 or Cleveland (216) 333-1537.'],
    ['What type of aircraft will I fly?','An entry-level training aircraft such as a Piper Warrior. Other aircraft are available at additional cost. All of our training aircraft have dual controls, so both you and your instructor can fly.'],
    ['May I bring a friend or family member?','Yes, a passenger can ride along for an additional cost. Each airplane has weight limits, so we\'ll need everyone\'s weight when you book.'],
    ['Are there height or weight restrictions?','Yes, but we can accommodate most people with the right aircraft and instructor. Height is rarely an issue unless you\'re very tall; weight matters more depending on whether the airplane has two seats or four. Ask us if you have concerns.'],
    ['Are reservations required?','Yes. Scheduling a few days to a week ahead is best, though we can sometimes fit in same-day requests.'],
    ['What if the weather is bad?','We\'ll call you to reschedule. We fly year-round.'],
    ['What if I don\'t want to fly the airplane myself?','You don\'t have to take the controls. Your instructor can fly the lesson as a demonstration, and we also offer sightseeing flights.']
  ],
  // Training costs per license: Triston Snezek's "Pilot License Cost Estimate" (Google Doc, emailed 12/14/2026),
  // confirmed 12/18: Private = $13,715 (sum of items; $13,615 after the King kit went to $550 on 12/23), multi-engine instruction $80/hr, checkride about $1,000, no Sport Pilot.
  // Amounts are before tax. Item: [label, low, high, optional]. 'fee' = the chosen aircraft's annual membership.
  // Hours: rate 'aircraft' = the chosen aircraft's member rate (Warrior $197.70 x 50 hrs = the doc's $9,885).
  // FAA facts are as Triston listed them, with the rule he cited.
  LICENSES: [
    {id:'private', t:'Private Pilot', aircraft:'single', docTotal:'$13,715 + tax',
     hours:[
       {label:'Flight hours', def:50, min:40, max:120, rate:'aircraft', hint:'FAA minimum is 40. Zone\'s estimate uses 50.'},
       {label:'Instructor hours', def:15, min:0, max:60, rate:65, hint:'Instruction is billed on top of the aircraft rate.'}],
     items:[
       ['Annual membership','fee','fee',false],
       ['King Schools kit + E6B, plotter, logbook, Zone flight bag, XC charts',550,550,true],
       ['Headset',400,400,true],
       ['Warrior POH',20,20,true],
       ['Warrior checklist',20,20,true],
       ['Foggles',20,20,true],
       ['Fuel strainer',20,20,true],
       ['Medical exam',150,150,false],
       ['Written test',175,175,false],
       ['Checkride',800,800,false]],
     faa:{min:'40 hours', reg:'14 CFR §§ 61.103, 61.105, 61.107 and 61.109',
       rows:[['Total flight time','40 hours'],['Dual instruction','20 hours'],['Solo flight','10 hours'],['Cross-country dual','3 hours'],['Night training','3 hours'],['Instrument training','3 hours'],['Practical test preparation','3 hours']],
       lists:[['Additional solo requirements',['5 hours solo cross-country.','One 150 NM solo cross-country flight, with full-stop landings at three points and one leg over 50 NM straight-line distance.','Three full-stop takeoffs and landings at a towered airport.']]]}},
    {id:'instrument', t:'Instrument Rating', aircraft:'single', docTotal:'$15,560 + tax',
     hours:[
       {label:'PIC flight time', def:50, min:0, max:100, rate:'aircraft', hint:'The FAA requires 50 hours of cross-country PIC. Hours you already have bring this down.'},
       {label:'CFII instruction', def:30, min:15, max:60, rate:75, hint:'FAA minimum is 15 hours with a CFII.'}],
     items:[
       ['Annual membership','fee','fee',false],
       ['Simulator membership (member price)',800,800,true],
       ['King Schools kit + E6B, plotter, logbook, Zone flight bag, XC charts',550,550,true],
       ['Materials',100,300,true],
       ['Written test',175,175,false],
       ['Checkride',800,1200,false]],
     faa:{min:'40 instrument hours', reg:'14 CFR §61.65',
       rows:[['Cross-country PIC time','50 hours'],['Cross-country PIC in airplane','10 hours'],['Total instrument time','40 hours'],['Instrument training with CFII','15 hours'],['Recent instrument training','3 hours within 2 calendar months of checkride']],
       lists:[['Required instrument cross-country flight',['250 NM along airways or directed routing.','Conducted under IFR, with an IFR flight plan filed.','An instrument approach at each airport.','Three different types of approaches using navigation systems.']],
              ['Additional requirements',['Hold at least a Private Pilot certificate, or apply concurrently.','Pass the Instrument Rating knowledge test.','Complete instrument ground training.','Receive the required endorsements.','Pass the Instrument Rating practical test.']]],
       note:'Depending on the device and training program, approved simulator or aviation training device time can count toward the 40-hour requirement, within regulatory limits.'}},
    {id:'commercial', t:'Commercial Single-Engine', quote:true,
     why:'Cost depends on the hours you already have, so every commercial single-engine quote is built for the pilot. Call and we\'ll work it out with you.',
     faa:{min:'250 hours total time', reg:'14 CFR §61.129(a)', rows:[],
       lists:[['Required experience',['100 hours of pilot-in-command time.','50 hours of cross-country time.','20 hours of commercial flight training, covering the instrument, complex/TAA, cross-country and practical-test preparation requirements.','10 hours of instrument training.','10 hours in a complex, turbine-powered or qualifying technically advanced airplane.','Required solo/PIC cross-country and night experience.','Practical test preparation.']]]}},
    {id:'multi', t:'Multi-Engine Add-On', aircraft:'N969MG', docTotal:'$6,464', // 12/18: $80/hr (rate sheet) + checkride ~$1,000
     hours:[
       {label:'Dual instruction', def:10, min:0, max:30, rate:80, hint:'Instruction is billed on top of the aircraft rate.'},
       {label:'Aircraft rental', def:10, min:0, max:30, rate:'aircraft', hint:'The FAA sets no hour minimum. Our program uses the simulator heavily for multi-engine training.'}],
     items:[['Annual membership','fee','fee',false],['Checkride (about $1,000; varies by examiner)',1000,1000,false]],
     faa:{min:'No hour requirement', reg:'Commercial MEL add-on', rows:[],
       lists:[['To add the rating',['Hold the appropriate existing pilot certificate.','Complete the required multi-engine training.','Receive an instructor endorsement for the practical test.','Pass the Commercial MEL practical test.']]]}},
    {id:'cfi', t:'Flight Instructor (CFI)', quote:true,
     why:'CFI training is built around the pilot. Call and we\'ll put together your plan and quote.',
     faa:{min:'15 hours PIC in category/class', reg:'14 CFR §§ 61.183, 61.185 and 61.187',
       rows:[['Minimum age','18'],['Pilot certificate','Commercial or ATP'],['Aircraft rating','Appropriate airplane category/class'],['Instrument rating','Required for airplane instructor rating'],['PIC experience','15 hours in applicable category/class'],['Ground training','Fundamentals of Instruction'],['Knowledge tests','FOI and the appropriate Flight Instructor test'],['Practical test','CFI practical test']],
       lists:[['Knowledge areas',['Fundamentals of Instruction (FOI).','The learning process, effective teaching methods, and student evaluation and testing.','Lesson planning and course development.','Technical subject areas: private and commercial pilot knowledge.','Instructional proficiency in flight maneuvers.']]],
       note:'An initial airplane CFI applicant must also show instructional proficiency in stall awareness, spin entry, spins and spin recovery, with the training and endorsement. Part 61 sets no separate minimum flight hours for CFI training beyond the 15-hour PIC eligibility requirement.'}}
  ],
  // Path to Private Pilot. Zone facts are from this site; FAA facts cite the rule they come from.
  PATH: [
    {tab:'Discovery', title:'Discovery flight', body:'Your first real lesson: 15 minutes of pre- and post-flight instruction and an hour flying with an FAA Certificated Flight Instructor. You fly climbs, turns and descents yourself.',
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
     facts:['At least 40 hours total flight time. Zone students average about 50 (see the cost calculator below).','3 hours of checkride prep with your instructor in the 2 calendar months before the test.','You must be at least 17.'], src:'14 CFR 61.103, 61.109(a)'}
  ]
});
