// Panduan folder aset project (di dalam folder gambar/projects/):
// 1. Foto 3 card kategori (Particle Cards):
//    - gambar/projects/card/web&app.jpeg
//    - gambar/projects/card/design.jpeg
//    - gambar/projects/card/others.jpeg
//
// 2. Aset tiap project per kategori (webapp | design | others):
//    - gambar/projects/<kategori>/previews/  -> previewImage: '/projects/<kategori>/previews/nama-file.png'
//    - gambar/projects/<kategori>/logos/     -> logoImage: '/projects/<kategori>/logos/nama-file.png'
//    - gambar/projects/<kategori>/mockups/   -> mockupImage: '/projects/<kategori>/mockups/nama-file.png'

export const CERTIFICATES_DATA = [
  {
    id: 'cert-kaila-1',
    title: 'Certificate — Kaila Puteri Iskandar',
    caption: 'Official certificate & achievement credential.',
    src: '/projects/certificates/Kaila%20Puteri%20Iskandar.jpg',
    shape: 'Landscape',
    isPdf: false,
  },
  {
    id: 'cert-kaila-2',
    title: 'Certificate — Achievement II',
    caption: 'Official certificate & achievement credential.',
    src: '/projects/certificates/Kaila%20Puteri%20Iskandar%20(1).jpg',
    shape: 'Landscape',
    isPdf: false,
  },
  {
    id: 'cert-pkm-1',
    title: 'Sertifikat PKM',
    caption: 'Program Kreativitas Mahasiswa (PKM) Certificate.',
    src: '/projects/certificates/Sertif%20PKM%201.jpeg',
    shape: 'Landscape',
    isPdf: false,
  },
  {
    id: 'cert-volunteer',
    title: 'Volunteer Certificate',
    caption: 'Active volunteer participation & contribution certificate.',
    src: '/projects/certificates/Sertif%20volunteer.png',
    shape: 'Landscape',
    isPdf: false,
  },
  {
    id: 'cert-gemini-1',
    title: 'Gemini Certificate',
    caption: 'Google Gemini certification document (PDF).',
    src: '/projects/certificates/Gemini%201.pdf',
    shape: 'Landscape',
    isPdf: true,
  },
];

export const PROJECT_DECK_CARDS = [
  {
    id: 'webapp',
    number: '01',
    pillLabel: 'Web & App',
    caption: 'Website and application that I design and build.',
    image: '/projects/card/web&app.jpeg',
  },
  {
    id: 'design',
    number: '02',
    pillLabel: 'Design',
    caption: 'UI/UX exploration, branding, and creative visuals.',
    image: '/projects/card/design.jpeg',
  },
  {
    id: 'others',
    number: '03',
    pillLabel: 'Others',
    caption: 'Data analytics, experiments, and other creative works.',
    image: '/projects/card/others.jpeg',
  },
];

export const PROJECT_CATEGORIES = {
  webapp: {
    id: 'webapp',
    heading: 'Web & App Dev',
    description:
      'Website and application that I design and build. Click Open to inspect the project details.',
    iconImage: '/Stiker%20Laptop%20dengan%20Simbol%20Kode.png',
    filters: ['All', 'Websites', 'Apps'],
    items: [
      {
        id: 'signtalk',
        title: 'SignTalk',
        shortExplain:
          'SignTalk is a web-based platform for recognizing and learning Bahasa Isyarat Indonesia (BISINDO) using computer vision and machine learning.',
        categoryType: 'Websites',
        badges: ['Live', 'Web'],
        previewImage: '/projects/webapp/Signtalk/previews/1.png',
        logoImage: '/projects/webapp/Signtalk/logos/Logo.svg',
        mockupImage: '',
        features: [
          'Real-time BISINDO recognition',
          'BISINDO dictionary',
          'Interactive quizzes',
          'Word formation practice',
          'Text-to-Speech',
        ],
        techStack: [
          'Python',
          'Flask',
          'JavaScript',
          'MediaPipe',
          'OpenCV',
          'Scikit-learn',
          'Vercel',
        ],
        link: 'https://signtalk-five.vercel.app/',
        linkLabel: 'Visit Website',
      },
      {
        id: 'puskesmap',
        title: 'PuskesMap',
        shortExplain:
          'PuskesMap is a web-based Geographic Information System (WebGIS) designed to map and visualize the distribution of Puskesmas in Bogor City. It helps users explore healthcare locations through an interactive map.',
        categoryType: 'Websites',
        badges: ['Live', 'Web'],
        previewImage: '/projects/webapp/Puskesmap/previews/puskesmap.my.id_.png',
        logoImage: '/projects/webapp/Puskesmap/logos/logo-sm.png',
        mockupImage: '',
        features: [
          'Interactive map of Puskesmas locations',
          'Puskesmas location search',
          'Geographic area visualization',
          'Map layers and basemap options',
          'Detailed information about Puskesmas',
        ],
        techStack: [
          'PHP',
          'Laravel',
          'JavaScript',
          'Leaflet.js',
          'OpenStreetMap',
          'QGIS',
          'PostgreSQL',
          'PostGIS',
        ],
        link: '',
        linkLabel: 'Visit Website',
      },
      {
        id: 'webapp-coming-soon',
        title: 'Coming Soon',
        shortExplain: 'More web & app projects are currently in progress and will be updated soon.',
        categoryType: 'Websites',
        badges: ['Soon'],
        isComingSoon: true,
      },
    ],
  },
  design: {
    id: 'design',
    heading: 'Design & Creative',
    description:
      'Visual identity, UI/UX design systems, and creative graphic works crafted with attention to detail.',
    iconImage: '/stiker%20design.png',
    filters: [],
    items: [
      {
        id: 'design-coming-soon',
        title: 'Coming Soon',
        shortExplain: 'Design & creative works are currently being curated and will be added soon.',
        categoryType: 'Design',
        badges: ['Soon'],
        isComingSoon: true,
      },
    ],
  },
  others: {
    id: 'others',
    heading: 'Others',
    description:
      'Data analytics explorations, experiments, and various creative & technical projects.',
    iconImage: '/stiker%20others.png',
    filters: [],
    items: [
      {
        id: 'others-coming-soon',
        title: 'Coming Soon',
        shortExplain: 'Other projects and experiments are currently being prepared and will be added soon.',
        categoryType: 'Others',
        badges: ['Soon'],
        isComingSoon: true,
      },
    ],
  },
};
