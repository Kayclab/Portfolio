// Panduan folder aset project (di dalam folder gambar/projects/):
// 1. Foto 3 card kategori (Particle Cards):
//    - gambar/projects/card/web&app.webp
//    - gambar/projects/card/design.webp
//    - gambar/projects/card/others.webp
//
// 2. Aset tiap project per kategori (webapp | design | others):
//    - gambar/projects/<kategori>/<project>/previews/ -> previewImage
//    - gambar/projects/<kategori>/<project>/logos/    -> logoImage
//    - gambar/projects/<kategori>/<name>-mockup.webp  -> mockupImage

export const PROJECT_DECK_CARDS = [
  {
    id: 'webapp',
    number: '01',
    pillLabel: 'Web & App',
    caption: 'Website and application that I design and build.',
    image: '/projects/card/web&app.webp',
  },
  {
    id: 'design',
    number: '02',
    pillLabel: 'Design',
    caption: 'UI/UX exploration, branding, and creative visuals.',
    image: '/projects/card/design.webp',
  },
  {
    id: 'others',
    number: '03',
    pillLabel: 'Others',
    caption: 'Data analytics, experiments, and other creative works.',
    image: '/projects/card/others.webp',
  },
];

export const PROJECT_CATEGORIES = {
  webapp: {
    id: 'webapp',
    heading: 'Web & App Dev',
    description:
      'Web applications, analytics dashboards, and digital systems I have contributed to. Click Open to inspect project details.',
    iconImage: '/Stiker%20Laptop%20dengan%20Simbol%20Kode.webp',
    filters: ['All', 'Websites', 'Apps'],
    items: [
      {
        id: 'signtalk',
        title: 'SignTalk',
        shortExplain:
          'Web-based BISINDO (Indonesian Sign Language) recognition and interactive learning platform powered by computer vision.',
        description:
          'SignTalk is a web-based BISINDO (Indonesian Sign Language) recognition and learning platform that combines computer vision with interactive educational tools. It enables users to translate hand gestures into text and speech while practicing BISINDO vocabulary through a dictionary, word-assembly exercises, games, and quizzes.',
        categoryType: 'Websites',
        categoryTypes: ['Websites'],
        badges: ['Web', 'ML'],
        previewImage: '/projects/webapp/Signtalk/previews/1.webp',
        logoImage: '/projects/webapp/Signtalk/logos/Logo.webp',
        mockupImage: '/projects/webapp/Signtalk/mockups/signtalk-mockup.webp',
        features: [
          'Real-time BISINDO gesture recognition and translation with Text-to-Speech',
          'Interactive BISINDO sign language dictionary',
          'Sign-word creation and gesture assembly practice',
          'Interactive sign language puzzle games',
          'BISINDO quizzes covering letters, numbers, and common words',
        ],
        role: 'UI/UX Designer & Frontend Developer (Full-Stack Integration Contributor)',
        roleDetails:
          'Designed the user interface and user experience, built responsive frontend interfaces, integrated frontend components with the Flask backend, and collaborated on gesture recognition functionality.',
        modelMetrics:
          'Model evaluation (Random Forest): 99.39% accuracy · 99.46% precision · 99.30% recall · 99.38% F1-score.',
        techStack: [
          'HTML',
          'CSS',
          'JavaScript',
          'Python',
          'Flask',
          'MediaPipe',
          'OpenCV',
          'MobileNetV2',
          'Random Forest',
          'Scikit-learn',
        ],
        link: 'https://signtalk-five.vercel.app/kuis',
        linkLabel: 'Live Demo',
      },
      {
        id: 'puskesmap',
        title: 'PuskesMap',
        shortExplain:
          'Web-based Geographic Information System (WebGIS) visualizing community health centers (Puskesmas) across Bogor City.',
        description:
          'PuskesMap is a web-based Geographic Information System (WebGIS) designed to help residents of Bogor City find and explore the locations of community health centers (Puskesmas). By visualizing healthcare facility distribution across all districts of Bogor City on an interactive map, it makes essential health location information easier to access.',
        categoryType: 'Websites',
        categoryTypes: ['Websites'],
        badges: ['Web', 'WebGIS'],
        previewImage: '/projects/webapp/Puskesmap/previews/puskesmap.my.id_.webp',
        logoImage: '/projects/webapp/Puskesmap/logos/logo-sm.webp',
        mockupImage: '/projects/webapp/Puskesmap/mockups/puskesmap-mockup.webp',
        features: [
          'Interactive geographic mapping of Puskesmas across Bogor City',
          'Puskesmas location search and district-level filtering',
          'Healthcare location visualization with map layers and basemap options',
          'Detailed Puskesmas facility and operational information',
          'Accessible map-based interface focused on Bogor City coverage',
        ],
        role: 'Frontend Developer',
        roleDetails:
          'Developed the frontend interface of PuskesMap while collaborating within a five-member development team.',
        techStack: [
          'Laravel',
          'PHP',
          'Blade',
          'HTML',
          'CSS',
          'JavaScript',
          'Leaflet.js',
          'OpenStreetMap',
          'PostgreSQL',
          'PostGIS',
          'QGIS',
        ],
        link: 'https://puskesmap.my.id/',
        linkLabel: 'Live Demo',
      },
      {
        id: 'mycadaz',
        title: 'MyCadaz',
        shortExplain:
          'Web interface for Ayam Bakar MyCadaz featuring food catalog presentation, Google Maps location discovery, and WhatsApp contact.',
        description:
          'MyCadaz is a web-based platform for Ayam Bakar MyCadaz that presents restaurant information, menu offerings, and accessible location discovery through Google Maps integration. Combining interactive JavaScript components with direct WhatsApp contact links, it helps visitors explore the restaurant and its outlet locations in Jakarta and Depok.',
        categoryType: 'Websites',
        categoryTypes: ['Websites'],
        badges: ['Web', 'Restaurant'],
        previewImage: '/projects/webapp/Web%20my%20cadaz/previews/1.webp',
        logoImage: '/projects/webapp/Web%20my%20cadaz/logos/logo-cadaz.webp',
        mockupImage: '/projects/webapp/Web%20my%20cadaz/mockups/mycadaz-mockup.webp',
        features: [
          'Google Maps integration for restaurant location discovery',
          'Restaurant profile and outlet information (About Us)',
          'Food and beverage catalog with menu visuals and pricing',
          'Interactive JavaScript navigation and menu gallery',
          'Direct WhatsApp integration for customer inquiries',
        ],
        role: 'Web Developer',
        roleDetails:
          'Built the web interface for Ayam Bakar MyCadaz, implementing the menu catalog presentation, Google Maps location discovery integration, and WhatsApp contact links.',
        techStack: ['HTML', 'CSS', 'JavaScript', 'Google Maps'],
        link: 'https://mycadaz.netlify.app/',
        linkLabel: 'Live Demo',
      },
      {
        id: 'iosalt',
        title: 'IOSALT',
        shortExplain:
          'Smart salt production innovation integrating Green Salt Tunnel (GST), IoT monitoring, and AI technologies.',
        description:
          'IOSALT is an innovative smart salt production system designed to improve traditional salt farming through the integration of Green Salt Tunnel (GST), Internet of Things (IoT), and Artificial Intelligence (AI) technologies. Supported by an accessible web monitoring interface, it enables more efficient, technology-driven, and sustainable salt production management.',
        categoryType: 'Websites',
        categoryTypes: ['Websites'],
        badges: ['Web', 'IoT & AI'],
        previewImage: '/projects/webapp/Iosalt/previews/1.webp',
        logoImage: '/projects/webapp/Iosalt/logos/logo.webp',
        mockupImage: '/projects/webapp/Iosalt/mockups/iosalt-mockup.webp',
        features: [
          'Green Salt Tunnel (GST) technology integration',
          'IoT-based monitoring and sensor data integration',
          'AI-based harvest prediction and technology integration',
          'Smart salt production process with automated control support',
          'Web-based monitoring interface for salt production management',
        ],
        role: 'Project Development Contributor',
        roleDetails:
          'Contributed to project development for the IOSALT smart salt production innovation and its web-based monitoring presentation.',
        techStack: ['IoT', 'Artificial Intelligence', 'HTML', 'CSS', 'JavaScript'],
        link: 'https://iosalt.vercel.app/',
        linkLabel: 'Live Demo',
      },
      {
        id: 'kdmp',
        title: 'KDMP',
        shortExplain:
          'Web-based TikTok sentiment analysis dashboard exploring public opinions on the Koperasi Desa Merah Putih program.',
        description:
          'KDMP Sentiment Analysis Dashboard is a web-based social media analytics platform built to analyze public opinions on the Koperasi Desa Merah Putih (KDMP) program from over 121,000 TikTok comments across 27 videos. It enables researchers and stakeholders to explore sentiment distribution, monthly trends, aspect-level emotions, dominant topics, and model evaluation metrics.',
        categoryType: 'Websites',
        categoryTypes: ['Websites'],
        badges: ['Web', 'Analytics'],
        previewImage: '/projects/webapp/KDMP/previews/1.webp',
        logoImage: '/projects/webapp/KDMP/logos/download.webp',
        mockupImage: '/projects/webapp/KDMP/mockups/kdmp-mockup.webp',
        features: [
          'Sentiment distribution overview across Negative, Neutral, and Positive classes',
          'Monthly sentiment trend dynamics and comment volume visualization',
          'Aspect-based sentiment and public emotion analysis across 8 core issues',
          'NMF topic modeling (8 clusters) with dominant word and emoji analysis',
          'Naive Bayes vs. IndoRoBERTa model evaluation and filterable comment explorer',
        ],
        role: 'Data Analytics & Dashboard Developer',
        roleDetails:
          'Built the interactive React analytics dashboard and Python data processing pipeline published in the Dashboard-KDMP repository to visualize sentiment classifications, trends, topic clusters, and evaluation results.',
        techStack: [
          'React',
          'Vite',
          'Tailwind CSS',
          'Recharts',
          'Python',
          'Pandas',
          'NumPy',
          'Scikit-learn',
          'IndoRoBERTa',
          'Naive Bayes',
          'NMF',
        ],
        link: 'https://dashboard-kdmp.vercel.app/',
        linkLabel: 'Live Demo',
      },
      {
        id: 'playzone',
        title: 'Playzone',
        shortExplain:
          'Play-place management and facility booking platform uniting a web administration system and mobile application.',
        description:
          'Playzone is a digital platform designed to support play-place management and facility booking through a web-based administration system and a companion mobile application. It streamlines playground operations—including play package administration, hourly capacity monitoring, booking transactions, and QR ticket check-ins—while helping visitors interact with play-place facilities.',
        categoryType: 'Websites',
        categoryTypes: ['Websites', 'Apps'],
        badges: ['Web & App', 'Booking'],
        previewImage: '/projects/webapp/playzone/previews/1.webp',
        logoImage: '/projects/webapp/playzone/logos/Ikon%20Tenda%20Sirkus%20Merah%20Putih.webp',
        logoBg: '#f77629',
        mockupImage: '/projects/webapp/playzone/mockups/playzone-mockup.webp',
        features: [
          'Web admin dashboard for daily revenue, visitor traffic, occupancy alerts, and sales charts',
          'Play-place package and facility pricing management (CRUD)',
          'Hourly visitor capacity control and facility administration',
          'Booking transaction management, refunds, and PDF/Excel report exports',
          'Direct booking, QR ticket verification, and mobile application integration',
        ],
        role: 'Backend Developer',
        roleDetails:
          'Developed backend routes, authentication, MongoDB data integration, package and transaction controllers, capacity configuration endpoints, and PDF/Excel reporting features for the Playzone management system.',
        techStack: ['Laravel', 'PHP', 'Blade', 'CSS', 'JavaScript', 'Tailwind CSS', 'MongoDB'],
        link: 'https://github.com/Kayclab/AdminPlayzone',
        linkLabel: 'GitHub Repository',
      },
      {
        id: 'poly-board-game-cafe',
        title: 'Poly Board Game Cafe',
        shortExplain:
          'Internal web-based employee administration system centralizing attendance, payroll, overtime, and employee loans.',
        description:
          'Poly Board Game Cafe is an internal web-based employee administration and management system developed to support the operational activities of a board game cafe. Featuring dedicated Owner and Staff portals, the platform centralizes employee records and simplifies attendance, payroll, overtime, food allowances, and employee loan management.',
        categoryType: 'Websites',
        categoryTypes: ['Websites'],
        badges: ['Web', 'Internal System'],
        previewImage: '/projects/webapp/Poly%20Board%20Game/previews/1.webp',
        logoImage: '/projects/webapp/Poly%20Board%20Game/logos/images.webp',
        logoBg: '#c698c5',
        mockupImage: '/projects/webapp/Poly%20Board%20Game/mockups/polyboardgame-mockup.webp',
        features: [
          'Role-based Owner and Staff dashboards with internal staff announcements',
          'Centralized employee directory and internal staff administration',
          'Payroll processing and downloadable salary slip management',
          'Employee overtime submission and approval management',
          'Employee loan / cash advance, food allowance, and evaluation tracking',
        ],
        role: 'Frontend Developer & Backend Development Contributor',
        roleDetails:
          'Independently developed the frontend interface across Owner and Staff portals, contributed to backend development as part of the team, and helped implement core employee administration features.',
        techStack: ['Laravel', 'PHP', 'Blade', 'CSS', 'JavaScript', 'Tailwind CSS'],
        link: 'https://github.com/Kayclab/Polygame',
        linkLabel: 'GitHub Repository',
      },
      {
        id: 'nounoufood',
        title: 'Nounoufood',
        shortExplain:
          'Company profile website for a food and snack business showcasing brand story, products, and inquiry channels.',
        description:
          'Nounoufood is a company profile website created for a food and snack business to present its brand story and product offerings on a clean digital platform. Visitors can explore the company background, browse categorized snack and food catalogs, inspect individual product details, and submit business inquiries.',
        categoryType: 'Websites',
        categoryTypes: ['Websites'],
        badges: ['Web', 'Company Profile'],
        previewImage: '/projects/webapp/nounoufood/previews/1.webp',
        logoImage: '/projects/webapp/nounoufood/logos/Logo%20Pisang%20Danggedang%20Transparan.webp',
        mockupImage: '/projects/webapp/nounoufood/mockups/nounoufood-mockup.webp',
        features: [
          'Company profile, brand story (Our Story), and key value highlights',
          'Categorized food and snack product showcase with search filtering',
          'Product detail views presenting ingredients, pricing, and halal information',
          'FAQ section and Contact Us inquiry form',
          'Structured website navigation with language indicator',
        ],
        role: 'Web Developer',
        roleDetails:
          'Contributed to developing the Nounoufood company profile website, implementing brand storytelling sections, product catalog views, and contact pages.',
        techStack: ['PHP', 'Blade', 'HTML', 'CSS', 'SCSS', 'JavaScript'],
        link: '',
        linkLabel: '',
      },
    ],
  },
  design: {
    id: 'design',
    heading: 'Design & Creative',
    description:
      'Visual identity, UI/UX design systems, and creative graphic works crafted with attention to detail.',
    iconImage: '/stiker%20design.webp',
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
    iconImage: '/stiker%20others.webp',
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
