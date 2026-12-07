export const media = {
  team: { file: 'cleaning-team-serekunda.webp', alt: 'Illustration of a cleaning team with professional equipment' },
  kitchen: { file: 'kitchen-cleaning-house-cleaning.webp', alt: 'Cleaner wiping down a kitchen range' },
  deep: { file: 'window-track-vacuum-deep-cleaning.webp', alt: 'Cleaner vacuuming a window track' },
  construction: { file: 'floor-scrubbing-machine-lobby.webp', alt: 'Technician using a floor scrubber in a lobby' },
  upholstery: { file: 'sofa-cleaning-upholstery-extraction.webp', alt: 'Cleaner using an upholstery extractor on a sofa' },
  office: { file: 'office-cleaning-team-briefing.webp', alt: 'Cleaning crew briefing in an office' },
  floor: { file: 'floor-scrubbing-commercial-cleaning.webp', alt: 'Technician operating a commercial floor scrubber' },
  windows: { file: 'window-facade-cleaning-high-rise.webp', alt: 'Technicians cleaning a building facade' },
};

export const uploadedImagePattern = /^(?:cld-)?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;
export const imageUploadLimit = 3 * 1024 * 1024;

export function imageSource(key) {
  if (Object.hasOwn(media, key)) return `/img/${media[key].file}`;
  return uploadedImagePattern.test(key) ? `/media/${key}` : undefined;
}

export const fieldLimits = { long: 1200, article: 12000, 'optional-url': 1000 };
export const imageFieldTypes = ['image', 'optional-image', 'logo'];
export const ratings = ['1', '2', '3', '4', '5'];

export const fieldGroups = [
  { key: 'business', label: 'Business & contact', fields: [
    ['name', 'Business name'], ['phone', 'Phone / WhatsApp number'], ['email', 'Email'],
    ['location', 'Location'], ['hours', 'Opening hours'], ['areas', 'Service areas', 'long'],
  ] },
  { key: 'hero', label: 'Homepage hero', fields: [
    ['label', 'Label'], ['title', 'Headline'], ['accent', 'Highlighted headline line'], ['description', 'Introduction', 'long'],
    ['image', 'Photo', 'image'],
  ] },
  { key: 'about', label: 'About First Arch', fields: [
    ['title', 'Heading'], ['description', 'Description', 'long'], ['image', 'Photo', 'image'],
    ['pointOne', 'First benefit'], ['pointTwo', 'Second benefit'], ['pointThree', 'Third benefit'],
  ] },
  { key: 'contact', label: 'Quote section', fields: [['title', 'Heading'], ['description', 'Description', 'long']] },
  { key: 'services', label: 'Cleaning services', list: true, item: 'service', fields: [
    ['title', 'Service name'], ['description', 'Description', 'long'], ['image', 'Photo', 'optional-image'],
  ] },
  { key: 'faq', label: 'Frequently asked questions', list: true, item: 'question', fields: [
    ['question', 'Question'], ['answer', 'Answer', 'long'],
  ] },
  { key: 'gallery', label: 'Project gallery', list: true, minimum: 0, item: 'project', fields: [
    ['title', 'Project title'], ['service', 'Cleaning service'], ['location', 'Location (optional)', 'optional-text'],
    ['caption', 'Caption (optional)', 'optional-text'], ['image', 'Project or after photo', 'image'],
    ['beforeImage', 'Before photo (optional)', 'optional-image'],
  ] },
  { key: 'testimonials', label: 'Testimonials', list: true, minimum: 0, item: 'testimonial', fields: [
    ['name', 'Customer name'], ['attribution', 'Role or company (optional)', 'optional-text'],
    ['quote', 'Testimonial', 'long'], ['rating', 'Star rating (optional)', 'rating'],
    ['image', 'Customer photo (optional)', 'optional-image'],
  ] },
  { key: 'clients', label: 'Past clients & logos', list: true, minimum: 0, item: 'client', fields: [
    ['name', 'Company name'], ['image', 'Company logo', 'logo'],
    ['website', 'Company website (optional)', 'optional-url'],
  ] },
  { key: 'posts', label: 'Blog posts', list: true, minimum: 0, item: 'blog post', fields: [
    ['title', 'Post title'], ['date', 'Publication date (optional)', 'date'],
    ['description', 'Summary', 'long'], ['body', 'Full post (optional)', 'article'],
    ['image', 'Cover photo (optional)', 'optional-image'],
  ] },
];

export const defaultContent = {
  business: {
    name: 'First Arch Cleaning Services',
    phone: '+220 769 3712',
    email: 'firstarchgroup@gmail.com',
    location: 'Manjai Kunda, Serekunda',
    hours: 'Open daily · 8am–9pm',
    areas: 'Serekunda, Kanifing, Banjul, Bakau, Fajara, Kololi, Bijilo, Brufut, Sukuta, Brusubi and Brikama.',
  },
  hero: {
    label: 'LOCAL CLEANING SERVICES IN THE GAMBIA',
    title: 'Professional Home',
    accent: '& Office Cleaning',
    description: 'Professional cleaning for homes, offices and properties across Serekunda and Greater Banjul. We bring the equipment and take care of the details.',
    image: 'kitchen',
  },
  about: {
    title: 'Why Choose First Arch?',
    description: 'Based in Manjai Kunda, First Arch serves homes and businesses across Greater Banjul. From a recurring house clean to a new build ready for handover, our trained team brings professional equipment and leaves your space ready to use.',
    image: 'team',
    pointOne: 'Trained local cleaning team',
    pointTwo: 'Equipment and agreed products included',
    pointThree: 'Free re-clean within 24–48 hours if needed',
  },
  contact: {
    title: 'Tell us what needs cleaning.',
    description: 'Share your location, what you need cleaned and when you need it. We’ll get back to you on WhatsApp with a quote.',
  },
  services: [
    { title: 'House Cleaning', description: 'One-time and regular cleaning to keep kitchens, bathrooms and living spaces fresh.', image: 'kitchen' },
    { title: 'Deep Cleaning', description: 'Detailed cleaning for built-up dust, grease and those hard-to-reach spots.', image: 'deep' },
    { title: 'Post-Construction Cleaning', description: 'We clear dust and residue so your renovated or newly built property is ready to use.', image: 'construction' },
    { title: 'Sofa & Mattress Cleaning', description: 'Fabric extraction for sofas, upholstered furniture and mattresses.', image: 'upholstery' },
    { title: 'Office & Commercial Cleaning', description: 'One-off and scheduled cleaning for workplaces, shops and facilities.', image: 'office' },
    { title: 'Move-In & Move-Out Cleaning', description: 'A thorough clean before you settle in or hand back the keys.', image: 'floor' },
    { title: 'Carpet & Rug Cleaning', description: 'A deeper clean for carpets and rugs in homes and workplaces.', image: '' },
    { title: 'Fumigation & Pest Control', description: 'Pest control for homes and commercial properties.', image: '' },
    { title: 'Window & Facade Cleaning', description: 'Exterior glass and facade cleaning for residential and commercial properties.', image: '' },
    { title: 'Airbnb & Short-Let Cleaning', description: 'Turnover cleaning between guests for holiday rentals and short lets.', image: '' },
    { title: 'Maid & Housekeeping', description: 'Routine housekeeping for homes in Serekunda and Greater Banjul.', image: '' },
    { title: 'Janitorial & Contract Cleaners', description: 'Scheduled janitorial cleaning for businesses and institutions.', image: '' },
    { title: 'Compound & Exterior Cleaning', description: 'Cleaning for compounds, walkways and outdoor tiles.', image: '' },
    { title: 'Property Care & Painting', description: 'Property upkeep and painting for homes and commercial spaces.', image: '' },
  ],
  faq: [
    { question: 'What areas do you cover?', answer: 'We cover Serekunda, Kanifing, Banjul, Bakau, Fajara, Kololi, Bijilo, Brufut, Sukuta, Brusubi, Brikama and nearby areas.' },
    { question: 'How much does a cleaning cost?', answer: 'The price depends on the size and condition of the space and the type of clean. Send details or photos on WhatsApp for a free quote before work begins.' },
    { question: 'Do you bring your own cleaning equipment?', answer: 'Yes. Our team brings professional cleaning equipment and the agreed products for your job.' },
    { question: 'What if an area needs another pass?', answer: 'Let us know and we’ll come back within 24–48 hours to re-clean the area at no extra cost.' },
    { question: 'Can I book a weekend or recurring clean?', answer: 'Yes. We take bookings seven days a week and offer regular cleaning for both homes and businesses.' },
  ],
  gallery: [
    { title: 'House cleaning', service: 'House cleaning', location: '', caption: 'Illustration of a kitchen clean.', image: 'kitchen', beforeImage: '' },
    { title: 'Sofa cleaning', service: 'Sofa cleaning', location: '', caption: 'Illustration of an upholstery clean.', image: 'upholstery', beforeImage: '' },
    { title: 'Post-construction cleaning', service: 'Post-construction cleaning', location: '', caption: 'Illustration of a post-construction floor clean.', image: 'construction', beforeImage: '' },
    { title: 'Commercial cleaning', service: 'Commercial cleaning', location: '', caption: 'Illustration of machine floor scrubbing.', image: 'floor', beforeImage: '' },
  ],
  testimonials: [],
  clients: [],
  posts: [
    { image: 'construction', title: 'Post-construction cleaning checklist', date: '', description: 'Start with dust and debris, then work down from fixtures and surfaces to floors. Pay special attention to window tracks and leftover residue before handover.', body: '' },
    { image: 'office', title: 'Office cleaning checklist', date: '', description: 'Prioritize shared touchpoints, kitchens and washrooms. Schedule periodic deep cleans for floors and upholstered furniture alongside daily upkeep.', body: '' },
    { image: 'kitchen', title: 'Deep cleaning vs regular cleaning', date: '', description: 'Regular cleaning keeps everyday surfaces tidy. Deep cleaning tackles buildup in overlooked spots such as grout, behind appliances and around fixtures.', body: '' },
  ],
};

export function whatsApp(phone, message) {
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}
