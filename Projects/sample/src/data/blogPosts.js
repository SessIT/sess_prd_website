// Blog article bodies (task T12/T13). Titles, dates and SEO text are in
// ./blogIndex.js — keep the slugs in sync.
//
// Body blocks:
//   { p: 'Paragraph' }
//   { h2: 'Section heading' }
//   { list: [{ label: 'Bold lead-in', text: '…' }, …], ordered?: true }
// First published on sesschennai.blogspot.com (Aug 2024); moved here and
// tidied for the web (social-media formatting and contact footers removed —
// the article page adds its own contact box).
import imgSafety from '../assets/clients/SESS_testchambersafeoperationblog_Common.webp';
import imgMaintenance from '../assets/clients/SESS_testchambermaintenanceblog_Common.webp';
import imgSolar from '../assets/clients/SESS_solartestchamberblog_Common.webp';
import imgRewinding from '../assets/clients/SESS_oemvslocalrewindingblog_Common.webp';
import imgRefrigerant from '../assets/clients/SESS_refrigerantleakageblog_Common.webp';

export const BLOG_POSTS = {
  'refrigerant-leakage-climatic-test-chambers': {
    image: imgRefrigerant,
    imageAlt: 'Refrigerant leakage in climatic test chambers – SESS service process',
    related: [{ label: 'Climatic Test Chamber', path: '/climatic-test-chamber' }, { label: 'Service & AMC', path: '/services' }],
    body: [
      { p: 'Refrigerant leakage in a climatic test chamber is a critical problem: it hurts cooling performance and the accuracy of your tests. At Sri Easwari Scientific Solution Pvt Ltd (SESS), our service team follows a fixed process to find and fix leaks so your chamber runs smoothly again.' },
      { h2: 'Step-by-step: finding and fixing a refrigerant leak' },
      {
        ordered: true,
        list: [
          { label: 'Visual inspection', text: 'We start by checking all refrigeration lines and components for visible signs of leakage, such as oil stains or loose connections.' },
          { label: 'N2 pressure-hold test', text: 'The copper refrigeration lines are pressurised with nitrogen (N2) and we listen for leaks. Any leak found is pinpointed with a soap solution.' },
          { label: 'Pressure monitoring', text: 'For minor leaks, we switch the system on for a few minutes and then off while holding the N2 pressure. A pressure drop points to a valve problem, and we recommend replacing the faulty valve.' },
          { label: 'Holding time', text: 'We normally hold the N2 pressure for up to 48 hours. 24 hours is sometimes enough, depending on the situation and the customer’s schedule.' },
          { label: 'Leak repair and vacuuming', text: 'Once the leak is fixed, the system is vacuumed for up to 6 hours so it is completely free of moisture and contaminants.' },
          { label: 'Recharging', text: 'The system is recharged with refrigerant to the manufacturer’s recommended pressure, so it works across the chamber’s full test range.' },
          { label: 'Final testing', text: 'After recharging we run a full system test to confirm that everything works correctly and the refrigerant level is stable.' },
        ],
      },
      { h2: 'What this means for you' },
      { p: 'Following this process carefully keeps downtime to a minimum, keeps test conditions accurate and protects the long-term reliability of your climatic test chamber.' },
    ],
  },

  'oem-vs-local-rewinding-fan-motors': {
    image: imgRewinding,
    imageAlt: 'OEM service vs local rewinding for test chamber fan motors',
    related: [{ label: 'Service & AMC', path: '/services' }],
    body: [
      { p: 'When a test chamber’s fan motor needs service, choosing between OEM service and local rewinding makes a real difference to your downtime and to how long the motor lasts.' },
      {
        list: [
          { label: 'OEM service time', text: 'OEM service can take around two weeks. Repairs are high quality and reliable, but the long wait can hold up your testing.' },
          { label: 'Local rewinding', text: 'A local winder can usually finish the job in about two days. The quality may not match OEM standards, especially the copper insulation and the motor’s service life.' },
          { label: 'Plan ahead', text: 'Keep a spare motor on hand. Your chamber keeps running, and you can choose OEM service without worrying about a long breakdown.' },
          { label: 'Invest in accessories', text: 'Planning and buying the right test chamber accessories in advance reduces disruptions and improves overall reliability.' },
        ],
      },
      { p: 'At SESS we help you make the right service decisions for your equipment, balancing quality and turnaround. Plan ahead and save time without compromising reliability.' },
    ],
  },

  'solar-test-chamber-for-isolator-testing': {
    image: imgSolar,
    imageAlt: 'SESS solar test chamber for isolator testing',
    related: [{ label: 'Salt Spray Test Chamber', path: '/salt-spray-test-chamber' }, { label: 'Rain Test Chamber', path: '/rain-test-chamber' }, { label: 'New Release chambers', path: '/new-release' }],
    body: [
      { p: 'We’re proud to announce the recent supply of our Solar Test Chamber, designed for complete isolator testing. The chamber is built to meet the complex demands of this test environment.' },
      { h2: 'Key features' },
      {
        ordered: true,
        list: [
          { label: 'Multi-test capability', text: 'Rain, salt spray, temperature and humidity tests can be programmed together, so a full test sequence runs in a single setup.' },
          { label: 'Isolator testing', text: 'The chamber holds 6 isolators at once. A circular solar lamp sits at the centre, and high-voltage tests run on the isolators with continuous leakage-current monitoring.' },
          { label: 'Integrated control system', text: 'A Siemens PLC 1500 monitors every test parameter, including temperature, humidity, salt spray and rain flow. The system is fully programmable for precise cycling and automated testing.' },
        ],
      },
      { p: 'The chamber delivers the accuracy and reliability needed to make sure products meet the highest standards.' },
    ],
  },

  'test-chamber-maintenance-guidelines': {
    image: imgMaintenance,
    imageAlt: 'SESS test chamber maintenance guidelines',
    related: [{ label: 'Service & AMC', path: '/services' }, { label: 'Climatic Test Chamber', path: '/climatic-test-chamber' }],
    body: [
      { p: 'Regular maintenance is what keeps a test chamber accurate and running for years. These are the key service intervals our team recommends.' },
      {
        list: [
          { label: 'Electrical terminals', text: 'Check and re-tighten electrical connections regularly, to a torque of 0.5 to 1.2 Nm depending on the wire gauge, to prevent loose connections and failures.' },
          { label: 'Compressor oil (Bitzer)', text: 'Replace the compressor oil every 10,000 to 12,000 operating hours. Regular oil checks avoid contamination and keep the compressor running smoothly.' },
          { label: 'Solenoid and expansion valves', text: 'These valves are rated for about 500,000 on/off cycles. Monitor them and replace them in time to avoid malfunctions and keep control precise.' },
          { label: 'Condenser cleaning', text: 'Clean the condenser coils every 3 to 6 months, depending on the operating environment, to keep heat exchange efficient and prevent overheating.' },
        ],
      },
      { h2: 'Our commitment to you' },
      { p: 'Following these guidelines extends the life of your test chambers and keeps them performing at their best. Our service team is ready to support you with detailed inspections and timely service visits.' },
    ],
  },

  'safe-operation-of-test-chambers': {
    image: imgSafety,
    imageAlt: 'Safe operation of test chambers – essential guidelines',
    related: [{ label: 'Products', path: '/products' }, { label: 'Service & AMC', path: '/services' }],
    body: [
      { p: 'Safety comes first when operating a test chamber. Keep these essential guidelines in mind.' },
      {
        list: [
          { label: 'Proper training', text: 'Make sure everyone who uses the chamber is trained on its controls and safety features.' },
          { label: 'Regular maintenance', text: 'Carry out routine inspections and maintenance so a malfunction never compromises safety.' },
          { label: 'Emergency procedures', text: 'Know the chamber’s shutdown procedure and keep the emergency stop buttons easy to reach.' },
          { label: 'Temperature and pressure limits', text: 'Operate within the recommended ranges to prevent accidents and equipment damage.' },
          { label: 'Safety gear', text: 'Wear suitable personal protective equipment, such as gloves, goggles and a lab coat, while operating the chamber.' },
          { label: 'Avoid overloading', text: 'Never load the chamber beyond its designed capacity.' },
        ],
      },
      { p: 'Following these guidelines gets the most out of your testing while keeping the workplace safe. For detailed operating guidelines for your chamber, contact SESS.' },
    ],
  },
};
