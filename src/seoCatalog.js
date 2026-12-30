// Shared SEO metadata, clean category URL slugs, buyer guides & FAQs
// Imported by BOTH WebReact/server.mjs (Node SSR + Sitemap) and React frontend (seo.js, PublicPages.jsx, App.jsx)

export const SITE_ORIGIN = 'https://ezytekglobal.com'
export const SITE_NAME = 'Ezytek Clean Pvt. Ltd.'
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/hero/wash-systems.webp`

export function slugifyProduct(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const HOME_SEO = {
  title: 'Automatic Car Washing Plant, Car Washing Machine & Setup Manufacturer India | Ezytek Clean',
  description:
    'Leading Indian manufacturer of Automatic Car Washing Plants, Commercial Car Washing Machines, Turnkey Car Washing Setups, Steam Car Washers, High Pressure Washers, Vacuum Cleaners, Hydraulic Lifts, Floor Scrubbers & Cleaning Products. Factory-direct quotes across India & worldwide.',
  keywords:
    'automatic car washing plant, automatic car washing machine, car washing machine, car washing setup, automatic car washing setup, car wash machine price in India, steam car washer, steam washer, high pressure car washing machine, industrial pressure washer, cleaning products, car wash consumables, industrial vacuum cleaner, hydraulic car washing lift, bus washing plant, truck washing plant, floor scrubber machine, Ezytek Clean, Ezytek',
}

export const CATALOG_SEO = {
  title: 'Car Washing Machines, Automatic Wash Plants & Industrial Cleaning Products | Ezytek Clean',
  description:
    'Explore factory-direct Automatic Car Wash Plants, High Pressure Car Washing Machines (3HP–20HP), Steam Car Washers, Wet & Dry Vacuum Cleaners, Triplex Plunger Pumps, Hydraulic Lifts, Floor Scrubbers & Car Wash Cleaning Chemicals.',
  keywords:
    'car washing machine catalog, automatic car wash plant India, high pressure washer, steam cleaner, industrial vacuum cleaner, plunger pump, car washing setup equipment, cleaning products supplier India, Ezytek products',
}

export const SETUP_SEO = {
  title: 'Car Washing Setup & Automatic Car Wash Plant Cost in India — Turnkey Guide | Ezytek Clean',
  description:
    'Plan a profitable commercial Car Washing Setup or Automatic Car Wash Plant in India. Bay dimensions, 3-phase power & ETP water recycling requirements, machine checklist (automatic washer, pressure washer, steam washer, lift) & turnkey installation by Ezytek Clean.',
  keywords:
    'car washing setup, automatic car washing setup, car wash business setup India, automatic car wash plant setup cost, car washing centre setup, turnkey car wash plant, hydraulic car washing lift setup, ABC car wash setup, ETP water recycling car wash',
}

export const WORKPROOF_SEO = {
  title: 'Automatic Car Washing Plant & Car Wash Machine Demo Videos | Ezytek Clean',
  description:
    'Watch real site installations and live working videos of Automatic Car Wash Plants, Touchless & Brush Car Washing Machines, Underbody Washers, Steam Cleaners, and Bus & Train Washing Systems across India.',
  keywords:
    'automatic car washing plant video, touchless car wash machine demo, brush car wash installation India, bus washing plant video, high pressure washer demo, Ezytek work proof',
}

export const CATEGORY_SEO_LIST = [
  {
    category: 'Automatic Car Washer',
    slug: 'automatic-car-washing-plant',
    shortTerm: 'Automatic Car Wash Plant',
    h1: 'Automatic Car Washing Plants & Machines in India',
    title: 'Automatic Car Washing Plant & Machine Manufacturer India — Touchless & Brush | Ezytek Clean',
    description:
      'Factory-direct Automatic Car Washing Plants & Machines in India: Touchless Single/Double Arm Jet Wash, 360 Automatic Car Wash with Dryer, Automatic Brush Car Wash Plant & Automatic Bike Wash Plant. Turnkey setup & pan-India installation.',
    keywords:
      'automatic car washing plant, automatic car washing machine, automatic car wash plant price in India, touchless car wash machine, robotic car wash machine, automatic brush car wash plant, automatic bike wash plant, automatic car wash with dryer, car washing plant manufacturer India',
    buyerGuide: {
      heading: 'Buying Guide: Choosing the Right Automatic Car Washing Plant in India',
      intro:
        'Whether you are launching a high-volume commercial car wash centre, an authorised OEM dealership bay, or a fuel station wash lane, selecting between a Touchless (Jet Arm) system and an Automatic Brush Gantry depends on daily vehicle throughput, bay space, and water availability.',
      highlights: [
        'Touchless Single & Double Arm Jet Wash Plants clean vehicles using 150–200 Bar high-pressure water jets, snow foam, and wax without physical brush contact — ideal for premium cars and detailing centres.',
        'Automatic Brush Car Wash Plants deliver a 6-stage cycle (Underbody, Pre-Jet, Foam, Soft-Foam Brush Wash, Wax, and Contour Profile Dryer) handling 8–15 cars per hour with minimal manpower.',
        'Automatic Bike Wash Plants process up to 70 two-wheelers per day using ~70 litres per bike, ideal for two-wheeler dealerships and high-density urban wash bays.',
        'Complete turnkey support includes civil foundation drawings, 3-phase 415 V electrical load specs, optional ETP water recycling (80–90% reuse), on-site commissioning, and operator training.',
      ],
    },
    faqs: [
      {
        question: 'What is the cost of setting up an Automatic Car Washing Plant in India?',
        answer:
          'Setup cost depends on whether you choose an Automatic Bike Wash Plant, Single/Double Arm Touchless Jet Wash, or an Automatic Brush Rollover Plant with contour dryers and ETP water recycling. Request a tailored quotation from Ezytek Clean for exact factory pricing based on your site dimensions and daily car volume.',
      },
      {
        question: 'How much bay space is required for an Automatic Car Wash Machine?',
        answer:
          'A standard automatic car wash bay typically requires 7 m × 4 m × 3.5 m to 10 m × 4.5 m × 4 m clear space, a 3-phase 415 V power connection (11 kW–18 kW depending on dryer capacity), and proper floor drainage.',
      },
      {
        question: 'Touchless Jet Car Wash vs Automatic Brush Car Wash — which is better?',
        answer:
          'Touchless jet arm machines are preferred by luxury car owners and detailing studios because nothing touches the paintwork, while soft-touch PE/EVA foam brush plants provide faster mechanical scrubbing for heavily mudded SUVs and high-throughput dealership service bays.',
      },
    ],
  },
  {
    category: 'High Pressure Washer',
    slug: 'high-pressure-washer',
    shortTerm: 'High Pressure Car Washing Machine',
    h1: 'High Pressure Car Washing Machines & Industrial Pressure Washers',
    title: 'High Pressure Car Washing Machine & Commercial Pressure Washer (3HP–20HP) | Ezytek Clean',
    description:
      'Heavy-duty Commercial High Pressure Car Washing Machines from 3HP to 20HP (140–350 Bar) with triplex ceramic plunger pumps and copper-wound induction motors. Built for car wash centres, service stations & factories.',
    keywords:
      'high pressure washer, car washing machine, commercial car washing machine, high pressure car washer price India, industrial pressure washer, 3HP car washing machine, 5HP high pressure washer, 7.5HP pressure washer, 10HP industrial jet washer, heavy duty car washer',
    buyerGuide: {
      heading: 'How to Select a Commercial High Pressure Car Washing Machine',
      intro:
        'Unlike domestic plastic-pump washers that overheat after 20 minutes, commercial car wash stations and industrial floors require heavy-duty induction motors paired with brass-head triplex ceramic plunger pumps.',
      highlights: [
        '3HP & 5HP High Pressure Washers (140–200 Bar) are the industry standard for daily car washing centres, detailing bays, and two-wheeler workshops.',
        '7.5HP & 10HP Commercial Pressure Washers deliver high water flow and sustained pressure for multi-bay service stations, heavy mud removal, and truck chassis cleaning.',
        '15HP & 20HP Industrial High Pressure Jet Washers handle heavy factory descaling, construction machinery washdown, and industrial degreasing.',
        'Equipped with pressure-regulating unloader valves, heavy-duty braided hoses, quick-connect nozzles, and readily available Indian spare parts.',
      ],
    },
    faqs: [
      {
        question: 'Which HP High Pressure Washer is best for a commercial car washing centre?',
        answer:
          'For a standard 1–2 bay commercial car washing centre, a 3HP or 5HP commercial high pressure washer (150–200 Bar, triplex ceramic plunger pump) provides the ideal balance of cleaning speed, electricity consumption, and continuous duty reliability.',
      },
      {
        question: 'Do Ezytek High Pressure Washers support snow foam cannon attachment?',
        answer:
          'Yes. All Ezytek high pressure car washing machines support quick-connect foam lances, underbody lances, and fan-jet nozzles for rapid pre-wash foaming and rinsing.',
      },
      {
        question: 'Are spare seals, valves, and guns available after purchase?',
        answer:
          'Yes. Ezytek Clean maintains full stock of ceramic plungers, oil/water seals, unloader valves, high-pressure hoses, and trigger guns across our India service network.',
      },
    ],
  },
  {
    category: 'Steam Cleaner',
    slug: 'steam-car-washer',
    shortTerm: 'Steam Car Washer',
    h1: 'Steam Car Washers & Industrial Steam Cleaning Machines',
    title: 'Steam Car Washer & Industrial Steam Cleaner Machine Manufacturer India | Ezytek Clean',
    description:
      'Water-saving Electric (3kW, 6kW, 9kW, 12kW) & Diesel Steam Car Wash Machines for eco-friendly car washing, interior sanitization, AC vent cleaning, engine bay degreasing & industrial cleaning.',
    keywords:
      'steam washer, steam car washer, steam washing machine for car, car steam cleaner price in India, industrial steam cleaner, diesel steam car wash machine, electric steam cleaner 6kw 9kw 12kw, waterless steam car wash machine, dry steam car detailing machine',
    buyerGuide: {
      heading: 'Why Commercial Detailers & Eco Car Washes Use Steam Washers',
      intro:
        'A commercial steam car washer uses superheated pressurized dry/wet steam (8–10 Bar) to lift grease, sanitize interiors, and wash an entire car using as little as 3–5 litres of water — eliminating water-runoff problems.',
      highlights: [
        'Electric Steam Cleaners (3kW, 6kW, 9kW, 12kW) offer zero exhaust fumes — ideal for indoor detailing studios, mall basements, and dealership service bays.',
        'Diesel Steam Cleaners & Steam Boosters provide rapid heat-up and mobile outdoor cleaning power without heavy 3-phase electrical load.',
        'Safe for engine bay degreasing, fabric & leather seat sanitization, AC duct deodorizing, and tough tar or oil removal.',
        'Built with stainless-steel boilers, multi-layer safety valves, adjustable moisture control, and heavy-duty insulated steam guns.',
      ],
    },
    faqs: [
      {
        question: 'How much water does a Steam Car Washer consume per car?',
        answer:
          'A commercial steam car wash machine typically consumes only 3 to 6 litres of water per vehicle compared to 80–150 litres for conventional hose washing, making it ideal for water-scarce zones and basement car washes.',
      },
      {
        question: 'Should I choose an Electric Steam Cleaner or a Diesel Steam Car Washer?',
        answer:
          'Choose Electric Steam Cleaners (3kW–12kW) for indoor detailing studios and dealerships with stable power. Choose a Diesel Steam Cleaner if you need mobile doorstep car washing or high continuous steam output without heavy electrical infrastructure.',
      },
      {
        question: 'Is steam washing safe for car paint and engine sensors?',
        answer:
          'Yes. Controlled dry steam cleans paintwork gently without abrasive rubbing and degreases engine bays with minimal moisture compared to high-volume water jets.',
      },
    ],
  },
  {
    category: 'Dry Cleaner & Vacuum Cleaner',
    slug: 'industrial-vacuum-cleaner',
    shortTerm: 'Industrial Wet & Dry Vacuum Cleaner',
    h1: 'Industrial Vacuum Cleaners & Car Interior Dry Cleaning Machines',
    title: 'Industrial Vacuum Cleaner & Car Dry Cleaning Machine Supplier India | Ezytek Clean',
    description:
      'High-suction Wet & Dry Car Vacuum Cleaners (15L, 30L, 70L, 80L stainless steel tanks) and Upholstery / Car Seat Dry Cleaning Machines for car wash centres, detailing studios, hotels & factories.',
    keywords:
      'industrial vacuum cleaner, car vacuum cleaner commercial, wet and dry vacuum cleaner, car dry cleaning machine, upholstery cleaner machine, sofa and car seat dry cleaner, 30L 70L 80L vacuum cleaner India, heavy duty vacuum cleaner',
    buyerGuide: {
      heading: 'Choosing Commercial Vacuum Cleaners & Upholstery Dry Cleaners',
      intro:
        'Interior cleaning is where car wash centres and detailing studios earn the highest margins. Industrial stainless-steel wet & dry vacuums and spray-extraction upholstery machines cut interior turnaround time dramatically.',
      highlights: [
        '15L & 30L Wet & Dry Vacuum Cleaners (EV-15WD, EV-30WD) offer compact mobility for individual car wash bays and detailing carts.',
        '70L & 80L Multi-Motor Industrial Vacuum Cleaners (EV-70WD, EV-80WD) deliver continuous 2000W–3000W suction for busy workshops, factories, and fleet depots.',
        'Upholstery & Carpet Dry Cleaning Machines (30-UC, ET-40-UC) inject cleaning solution and extract dirty water simultaneously for spotless car seats, roofs, mats, and sofas.',
      ],
    },
    faqs: [
      {
        question: 'What capacity vacuum cleaner is best for a commercial car wash?',
        answer:
          'A 30L wet & dry vacuum cleaner suits single-bay studios, while 70L or 80L dual/triple-motor industrial vacuum cleaners are recommended for high-volume car wash centres running continuously all day.',
      },
      {
        question: 'What is the difference between a wet & dry vacuum and an upholstery dry cleaner?',
        answer:
          'A wet & dry vacuum picks up dust, debris, and spills, whereas an upholstery dry cleaner (spray-extraction machine) sprays fabric cleaner deep into seats/carpets and immediately vacuums out dirt and moisture.',
      },
    ],
  },
  {
    category: 'Underbody & Top Wash Cleaner',
    slug: 'underbody-car-washer',
    shortTerm: 'Underbody Car Washer & Car Lift',
    h1: 'Underbody Car Washers, Hydraulic Car Washing Lifts & Boom 360',
    title: 'Underbody Car Washer, Robotic Chassis Wash & Hydraulic Car Washing Lift | Ezytek Clean',
    description:
      'Automated 3 to 18 Nozzle Robotic Underbody Car Washers, Rotating Underbody Lances, 360° Wash Booms, Single Post & Scissor Hydraulic Car Washing Lifts manufactured in India by Ezytek Clean.',
    keywords:
      'underbody car washer, robotic underbody car wash, underbody wash lance, hydraulic car washing lift, single post car washing lift, scissor car washing lift, boom 360 car wash, top wash cleaner, chassis wash machine India',
    buyerGuide: {
      heading: 'Underbody Cleaning & Hydraulic Car Washing Lifts for Modern Bays',
      intro:
        'Removing corrosive road salt, mud, and oil buildup from vehicle undercarriages is essential in Indian road and monsoon conditions. Choose between automated robotic underbody wash rails or hydraulic car washing lifts.',
      highlights: [
        'Robotic & Multi-Nozzle Underbody Washers (3, 4, 7, 9 & 18 Nozzles) clean full car and SUV undercarriages in ~1.5 minutes without lifting the vehicle.',
        'Rotating Underbody Lances & L-Shape Lances pair directly with your existing high-pressure washer for compact workshops.',
        'Single Post & Scissor Hydraulic Car Washing Lifts (Chassis & Tyre-Rest models) provide full underbody access for manual pressure washing and rust inspection.',
        'BOOM 360 overhead swivel arms keep high-pressure hoses off the bay floor, preventing hose wear and speeding up 360° vehicle washing.',
      ],
    },
    faqs: [
      {
        question: 'Can I wash car underbodies without installing a hydraulic lift?',
        answer:
          'Yes. Ezytek Robotic Underbody Washers (9/18 nozzle) and Rotating Underbody Lances thoroughly wash the entire chassis at up to 200 Bar pressure without needing a hydraulic lift or deep civil pit.',
      },
      {
        question: 'Which hydraulic car washing lift is better — Single Post or Scissor Lift?',
        answer:
          'Single Post Hydraulic Lifts save floor space and allow unrestricted 360° walk-around access in wash bays, while Scissor Lifts are ideal where deep excavation for an underground hydraulic cylinder is not feasible.',
      },
    ],
  },
  {
    category: 'Plunger Pump',
    slug: 'triplex-plunger-pump',
    shortTerm: 'Triplex Plunger Pump',
    h1: 'High Pressure Triplex Plunger Pumps (140 Bar to 350 Bar)',
    title: 'High Pressure Triplex Plunger Pump (140–350 Bar) Manufacturer India | Ezytek Clean',
    description:
      'Industrial High Pressure Triplex Ceramic Plunger Pumps in 140 Bar, 170 Bar, 200 Bar, 250 Bar, 300 Bar & 350 Bar ratings for commercial car washers, automatic wash plants & industrial jetting.',
    keywords:
      'plunger pump, triplex plunger pump, high pressure plunger pump, car wash pump, 200 bar plunger pump, 300 bar plunger pump, 350 bar industrial plunger pump, ceramic plunger pump manufacturer India',
    buyerGuide: {
      heading: 'Industrial Triplex Plunger Pumps Engineered for Continuous Duty',
      intro:
        'The plunger pump is the heart of every commercial pressure washer and automatic car wash plant. Ezytek triplex ceramic plunger pumps are engineered for continuous high-pressure output and long seal life.',
      highlights: [
        'Available across 140 Bar, 170 Bar, 200 Bar, 250 Bar, 300 Bar, and 350 Bar pressure ratings to match 3HP through 20HP motors.',
        'Forged brass manifolds, solid ceramic plungers, and heavy-duty crankshaft bearings resist corrosion and thermal shock.',
        'Ideal as OEM replacement pumps for car wash plants, underbody washers, hydro-testing rigs, and industrial cleaning systems.',
      ],
    },
    faqs: [
      {
        question: 'What pressure rating plunger pump is needed for a car wash?',
        answer:
          'Most commercial car washing machines operate best with 140 Bar to 200 Bar triplex plunger pumps, while 250–350 Bar pumps are used for heavy truck chassis, construction equipment, and industrial descaling.',
      },
    ],
  },
  {
    category: 'Heavy Vehicle Washing Plant',
    slug: 'heavy-vehicle-washing-plant',
    shortTerm: 'Heavy Vehicle Washing Plant',
    h1: 'Bus Washing Plants, Truck Washing Plants & Train Wash Systems',
    title: 'Bus Washing Plant, Truck & Train Washing Plant Manufacturer India | Ezytek Clean',
    description:
      'Turnkey Heavy Vehicle Washing Plants: Automatic Bus Washing Plants, Truck Washing Systems, Commercial Fleet Wash Gantries, Automatic Train & Metro Rail Wash Plants manufactured in India.',
    keywords:
      'heavy vehicle washing plant, bus washing plant, truck washing plant, automatic bus wash plant India, train washing plant, metro train wash plant, railway coach washing equipment, commercial fleet washing system',
    buyerGuide: {
      heading: 'Turnkey Washing Plants for Bus Depots, Truck Fleets & Rail Yards',
      intro:
        'Large transport corporations, logistics hubs, and metro rail depots rely on automated multi-brush and high-pressure gantry plants to wash dozens of heavy vehicles daily with 80–90% water recycling.',
      highlights: [
        'Automatic Bus Wash Plants clean city buses, intercity coaches, and school fleets in 2–4 minutes per bus using PLC-controlled vertical & roof brushes.',
        'Automatic Train & Metro Coach Wash Plants are engineered for Indian Railways and Metro depots with corrosion-resistant hot-dip galvanized / SS structures.',
        'Integrated underchassis wash, chemical dosing, and ETP water recycling plants cut daily water and labour expenses by over 75%.',
      ],
    },
    faqs: [
      {
        question: 'How many buses can an Automatic Bus Wash Plant clean per hour?',
        answer:
          'Depending on drive-through vs rollover gantry configuration, an Ezytek Automatic Bus Washing Plant cleans 10 to 30 buses per hour with just 1–2 operators.',
      },
      {
        question: 'Do you supply Railway and Metro Train Washing Plants in India?',
        answer:
          'Yes. Ezytek Clean manufactures custom-engineered Automatic Train Wash Plants and Metro Rail Wash Systems compliant with depot safety and water-recycling norms.',
      },
    ],
  },
  {
    category: 'ABC Setup',
    slug: 'car-washing-setup-equipment',
    shortTerm: 'Car Wash & Garage Setup Equipment',
    h1: 'Complete Car Washing Setup & ABC Garage Equipment Packages',
    title: 'Car Washing Setup & ABC Garage Equipment — Alignment, Balancer, Tyre Changer | Ezytek Clean',
    description:
      'Equip your car service centre or washing hub with complete ABC Setup machinery: 3D Wheel Alignment, Wheel Balancer, Tyre Changer, 3HP Air Compressor, 3 Ton Hydraulic Jack & Nitrogen Tyre Inflator.',
    keywords:
      'car washing setup, ABC setup, garage equipment India, 3D wheel alignment machine, wheel balancer machine, tyre changer machine, nitrogen tyre inflator, workshop air compressor 3HP, hydraulic jack 3 ton, car service centre setup',
    buyerGuide: {
      heading: 'Expand Car Wash Revenue with a Complete ABC Workshop Setup',
      intro:
        'Adding Alignment, Balancing, and Tyre Changing (ABC Setup) alongside your car washing bay transforms a standalone wash station into a high-margin multi-service automotive centre.',
      highlights: [
        'Includes 3D Wheel Alignment, Digital Wheel Balancer, Pneumatic Tyre Changer, 3HP Air Compressor, 3-Ton Hydraulic Jack, and Nitrogen (N2) Tyre Inflator.',
        'Single-vendor supply, coordinated bay layout planning, calibration, and operator training across India.',
      ],
    },
    faqs: [
      {
        question: 'What machines are included in an ABC Car Workshop Setup?',
        answer:
          'A complete ABC Setup typically includes a 3D Wheel Alignment system, Wheel Balancer, Tyre Changer, Air Compressor (3HP+), Nitrogen Tyre Inflator, and heavy-duty Hydraulic Jacks/Lifts.',
      },
    ],
  },
  {
    category: 'Sweeper & Scrubber',
    slug: 'floor-sweeper-scrubber',
    shortTerm: 'Industrial Floor Scrubber & Sweeper',
    h1: 'Industrial Floor Scrubbers, Scrubber Driers & Sweeper Machines',
    title: 'Industrial Floor Scrubber, Scrubber Drier & Floor Sweeper Machine India | Ezytek Clean',
    description:
      'Commercial & Industrial Floor Cleaning Machines: Walk-Behind & Ride-On Scrubber Driers, Single Disc Scrubbers, Manual & Ride-On Floor Sweepers for factories, warehouses, hospitals & malls.',
    keywords:
      'floor scrubber machine, industrial floor scrubber, scrubber drier machine, floor sweeper machine, walk behind floor scrubber, ride on floor scrubber, single disc floor scrubber, warehouse floor cleaning machine India, industrial cleaning machines',
    buyerGuide: {
      heading: 'Industrial Floor Cleaning Solutions for Factories, Warehouses & Malls',
      intro:
        'Mechanized floor sweepers and scrubber driers clean 10× faster than manual mopping while leaving factory and mall floors instantly dry and slip-free.',
      highlights: [
        'Single Disc Scrubbers handle deep scrubbing, buffing, and floor polishing in hotels, showrooms, and commercial lobbies.',
        'Walk-Behind & Ride-On Scrubber Driers (EC-15B, 80 BT, EC-110 BT) scrub with detergent and vacuum dry in a single pass.',
        'Manual, Walk-Behind (EC-512 P), and Ride-On (BT-1250) Floor Sweepers collect industrial dust, metal shavings, and warehouse debris effortlessly.',
      ],
    },
    faqs: [
      {
        question: 'Walk-Behind vs Ride-On Floor Scrubber — how do I choose?',
        answer:
          'Walk-behind scrubber driers are ideal for areas up to 3,000–5,000 sq. m. and narrow aisles, while ride-on scrubber driers and ride-on sweepers are recommended for large factories, logistics warehouses, airports, and malls above 5,000 sq. m.',
      },
    ],
  },
  {
    category: 'Consumable Items',
    slug: 'car-wash-consumables',
    shortTerm: 'Car Wash Cleaning Products & Chemicals',
    h1: 'Car Wash Cleaning Products, Snow Foam Chemicals & Detailing Consumables',
    title: 'Car Wash Cleaning Products, Snow Foam Shampoo & Detailing Consumables | Ezytek Clean',
    description:
      'Wholesale Car Wash Cleaning Products & Detailing Consumables in India: Color Snow Foam, Jet Wax, Engine Degreaser, Upholstery & Windshield Cleaner, Multi-Purpose Polish, Car Polisher, Foam Gun, Microfiber Cloths & Wash Mitts.',
    keywords:
      'cleaning products, car cleaning products, car wash consumables, car wash shampoo chemical, color snow foam, car engine degreaser, car interior upholstery cleaner, microfiber cloth wholesale, foam gun, car polisher, car wash chemicals supplier India',
    buyerGuide: {
      heading: 'Professional Car Cleaning Chemicals & Detailing Consumables',
      intro:
        'Using pH-balanced commercial snow foam, hydrophobic jet wax, and genuine microfiber tools protects customer paintwork while reducing chemical cost per wash.',
      highlights: [
        'High-concentrate Color Snow Foam, Jet Wax, Multi-Purpose Polish, Engine Degreaser, Upholstery Cleaner, and Windshield Cleaner formulated for automatic & manual bays.',
        'Heavy-duty detailing tools including Foam Guns, Rotary Car Polishers, high-GSM Microfiber Cloths, Wash Mitts, Steam Gloves, and long-lasting Car Perfumes.',
      ],
    },
    faqs: [
      {
        question: 'Are Ezytek car wash chemicals compatible with automatic car wash plants?',
        answer:
          'Yes. Our snow foam shampoos and jet waxes are specially formulated for automatic dosing pumps, touchless jet arches, brush gantries, and high-pressure foam lances without clogging nozzles.',
      },
    ],
  },
  {
    category: 'Accessories',
    slug: 'car-wash-accessories',
    shortTerm: 'Car Wash & Pressure Washer Accessories',
    h1: 'Car Wash Accessories, Pressure Washer Guns, Hoses & Spare Parts',
    title: 'Car Wash Accessories, High Pressure Washer Guns, Hoses & Spare Parts | Ezytek Clean',
    description:
      'Genuine Car Wash & High Pressure Washer Accessories: braided high-pressure hoses, heavy-duty spray guns, rotary nozzles, foam cannons, quick couplings & OEM spare parts across India.',
    keywords:
      'car wash accessories, pressure washer accessories, high pressure washer gun, pressure washer hose, foam cannon lance, car wash spare parts India, pressure washer nozzles',
    buyerGuide: {
      heading: 'Genuine High Pressure Washer & Car Wash Bay Accessories',
      intro:
        'Keep your commercial wash bays running at peak pressure with OEM-grade spray guns, double-wire braided hoses, brass quick-connect couplings, and precision nozzles.',
      highlights: [
        'Compatible with Ezytek and standard commercial high-pressure washers and automatic wash bays.',
        'Fast pan-India dispatch so your car wash centre avoids costly bay downtime.',
      ],
    },
    faqs: [
      {
        question: 'Do Ezytek accessories fit standard commercial pressure washers?',
        answer:
          'Yes. Our high-pressure hoses, spray guns, foam cannons, and quick-connect nozzles follow standard industrial thread/coupling sizes compatible with most commercial pressure washers.',
      },
    ],
  },
  {
    category: 'Other',
    slug: 'industrial-cleaning-machines',
    shortTerm: 'Industrial Cleaning Machine',
    h1: 'Specialised Industrial Cleaning Machines & Workshop Equipment',
    title: 'Industrial Cleaning Machines & Commercial Cleaning Equipment India | Ezytek Clean',
    description:
      'Explore specialised Industrial Cleaning Machines, commercial wash utilities, and custom-engineered workshop equipment supplied across India and worldwide by Ezytek Clean Pvt. Ltd.',
    keywords:
      'industrial cleaning machines, commercial cleaning equipment, industrial cleaning products manufacturer India, workshop cleaning machinery, Ezytek cleaning equipment',
    buyerGuide: {
      heading: 'Custom & Specialised Industrial Cleaning Machinery',
      intro:
        'Beyond vehicle wash bays, Ezytek Clean engineers specialised cleaning machinery and workshop utilities tailored for manufacturing plants, railways, defence establishments, and commercial facilities.',
      highlights: [
        'Factory-engineered solutions backed by in-house R&D, installation support, and pan-India service technicians.',
      ],
    },
    faqs: [],
  },
]

export const CATEGORY_BY_NAME = Object.fromEntries(
  CATEGORY_SEO_LIST.map((entry) => [entry.category, entry]),
)

export const CATEGORY_BY_SLUG = Object.fromEntries(
  CATEGORY_SEO_LIST.map((entry) => [entry.slug, entry]),
)

export function categoryPath(category) {
  if (!category || category === 'All') return '/catalog'
  const entry = CATEGORY_BY_NAME[category]
  return entry ? `/${entry.slug}` : '/catalog?category=' + encodeURIComponent(category)
}

export function getCategorySeo(category) {
  if (category && Object.hasOwn(CATEGORY_BY_NAME, category)) {
    return CATEGORY_BY_NAME[category]
  }
  return {
    category: 'All',
    slug: 'catalog',
    shortTerm: 'Industrial Cleaning Equipment',
    h1: 'Car Washing Machines, Automatic Wash Plants & Industrial Cleaning Equipment',
    ...CATALOG_SEO,
    buyerGuide: null,
    faqs: [],
  }
}

export function buildProductSeo(product, canonicalPath) {
  if (!product) {
    return {
      title: 'Industrial Cleaning & Car Wash Equipment Details | Ezytek Clean',
      description: 'View technical specifications and request a factory-direct quotation from Ezytek Clean Pvt. Ltd.',
      keywords: CATALOG_SEO.keywords,
      canonical: canonicalPath || '/catalog',
    }
  }
  const catMeta = CATEGORY_BY_NAME[product.category]
  const shortTerm = catMeta?.shortTerm || product.category || 'Cleaning Equipment'
  const name = String(product.productName || '').trim()
  const nameLower = name.toLowerCase()
  const termIncluded = nameLower.includes(shortTerm.toLowerCase().split(' ')[0])
  const title = termIncluded
    ? `${name} — Manufacturer & Price in India | Ezytek Clean`
    : `${name} — ${shortTerm} Manufacturer India | Ezytek Clean`

  const topSpecs = Array.isArray(product.technical_specification)
    ? product.technical_specification
        .filter((s) => s?.key && s?.value)
        .slice(0, 3)
        .map((s) => `${s.key}: ${s.value}`)
        .join(', ')
    : ''

  const cleanDesc = String(product.description || product.specifications || '')
    .replace(/\s+/g, ' ')
    .trim()

  const specSuffix = topSpecs ? ` Key specs: ${topSpecs}.` : ''
  const rawDescription = `${name} (${product.category}) manufacturer in India.${specSuffix} ${cleanDesc}`.trim()
  const description = rawDescription.length > 160
    ? rawDescription.slice(0, 157).trimEnd() + '…'
    : rawDescription

  const keywords = [
    name,
    `${name} price in India`,
    `${name} manufacturer`,
    product.category,
    shortTerm,
    catMeta?.keywords || '',
  ]
    .filter(Boolean)
    .join(', ')

  return {
    title,
    description,
    keywords,
    canonical: canonicalPath,
  }
}
