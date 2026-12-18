export interface SiteColors {
  primaryBlack: string;
  darkSurface: string;
  goldAccent: string;
  goldHover: string;
  pageBg: string;
  cardBg: string;
  headingColor: string;
  bodyTextColor: string;
  darkTextColor: string;
}

export interface TourChapter {
  id: string;
  title: string;
  duration: string;
  image: string;
  videoUrl: string;
  desc: string;
}

export interface TrainerConfig {
  id: string;
  name: string;
  position: string;
  bio: string;
  specialty: string;
  image: string;
}

export interface CourseConfig {
  id: string;
  number: string;
  category:
    | 'Weight Training'
    | 'Personal Training'
    | 'Strength Training'
    | 'Weight Loss & Fitness'
    | 'Cardio Training'
    | 'General Fitness';
  title: string;
  description: string;
  image: string;
  duration: string;
  fees: string;
  schedule: string;
}

export interface GalleryPhotoConfig {
  id: string;
  title: string;
  category: 'Gym Interior' | 'Workouts' | 'Events' | 'Our Members';
  caption: string;
  mediaType: 'image' | 'video';
  image: string;
  videoUrl: string;
  aspectClass: 'aspect-[4/3]' | 'aspect-[4/5]' | 'aspect-[16/10]';
}

export interface SiteConfig {
  brand: {
    name: string;
    tagline: string;
    location: string;
    fullAddress: string;
    phone: string;
    whatsappNumber: string;
    email: string;
    logoUrl: string;
    ctaButtonLabel: string;
    footerBio: string;
    copyrightText: string;
    instagramUrl: string;
    facebookUrl: string;
    youtubeUrl: string;
  };
  colors: SiteColors;
  home: {
    heroSmallHeading: string;
    heroMainHeading: string;
    heroSubheading: string;
    heroPrimaryBtn: string;
    heroSecondaryBtn: string;
    heroImage: string;
    heroImageCaptionTitle: string;
    heroImageCaptionSub: string;
    heroVideoUrl: string;
    highlights: { id: string; icon: 'dumbbell' | 'users' | 'award' | 'heart'; title: string; desc: string }[];
    trainersKicker: string;
    trainersHeading: string;
    trainersSubheading: string;
    coursesKicker: string;
    coursesHeading: string;
    whyKicker: string;
    whyHeading: string;
    whyDesc: string;
    whyPoints: { id: string; title: string; desc: string }[];
    galleryKicker: string;
    galleryHeading: string;
    galleryBtnLabel: string;
    ctaHeading: string;
    ctaSubheading: string;
    ctaBtnLabel: string;
    tourChapters: TourChapter[];
  };
  about: {
    heroImage: string;
    heroHeading: string;
    heroSubheading: string;
    welcomeKicker: string;
    welcomeHeading: string;
    welcomeDescription: string;
    welcomeHighlights: string[];
    welcomeImage: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    trainersHeading: string;
    trainersSubheading: string;
    whyHeading: string;
    whyCards: { id: string; icon: 'dumbbell' | 'users' | 'usercheck' | 'heart'; title: string; desc: string }[];
    ctaHeading: string;
    ctaSubheading: string;
    ctaBtnLabel: string;
  };
  coursesPage: {
    heroImage: string;
    heroHeading: string;
    heroSubheading: string;
    sectionHeading: string;
    sectionSubheading: string;
    whyHeading: string;
    whyCards: { id: string; icon: 'users' | 'dumbbell' | 'usercheck' | 'flame'; title: string; desc: string }[];
    trainersHeading: string;
    ctaHeading: string;
    ctaSubheading: string;
  };
  galleryPage: {
    heroImage: string;
    heroHeading: string;
    heroSubheading: string;
    sectionHeading: string;
    sectionSubheading: string;
    ctaHeading: string;
    ctaSubheading: string;
    ctaBtnLabel: string;
  };
  contactPage: {
    heroImage: string;
    heroHeading: string;
    heroSubheading: string;
    infoHeading: string;
    infoSubheading: string;
    formHeading: string;
    formSubheading: string;
    whatsappHeading: string;
    whatsappSubheading: string;
    whatsappBtnLabel: string;
    mapHeading: string;
    mapQuery: string;
    timingsHeading: string;
    ctaHeading: string;
    ctaSubheading: string;
    ctaBtnLabel: string;
  };
  trainers: TrainerConfig[];
  courses: CourseConfig[];
  gallery: GalleryPhotoConfig[];
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brand: {
    name: 'FITNESS CLUB',
    tagline: 'TRAIN HARD • STAY STRONG',
    location: 'City Centre, Dhanbad',
    fullAddress: 'City Centre, Dhanbad, Jharkhand, India',
    phone: '9857458596',
    whatsappNumber: '919857458596',
    email: 'contact@fitnessclubdhanbad.in',
    logoUrl: '/assets/aistudio/fitness_club_logo_bab5b377.jpg',
    ctaButtonLabel: 'JOIN NOW',
    footerBio:
      'Modern gym equipment, supportive coaching by Shantosh Sir and Harsh Sir, and a focused fitness community in City Centre, Dhanbad.',
    copyrightText: '© 2026 FITNESS CLUB, City Centre, Dhanbad, Jharkhand. All rights reserved.',
    instagramUrl: 'https://instagram.com',
    facebookUrl: 'https://facebook.com',
    youtubeUrl: 'https://youtube.com',
  },
  colors: {
    primaryBlack: '#111111',
    darkSurface: '#171717',
    goldAccent: '#D4AF37',
    goldHover: '#EAD17A',
    pageBg: '#F5F5F5',
    cardBg: '#FFFFFF',
    headingColor: '#111111',
    bodyTextColor: '#4B5563',
    darkTextColor: '#FFFFFF',
  },
  home: {
    heroSmallHeading: 'FITNESS CLUB',
    heroMainHeading: 'STRONGER THAN YESTERDAY',
    heroSubheading:
      'Transform Your Body, Boost Your Confidence and Live a Healthier Life with Fitness Club.',
    heroPrimaryBtn: 'JOIN NOW',
    heroSecondaryBtn: 'WATCH VIDEO',
    heroImage: '/src/assets/images/gym_hero_athletes_1796973046471.jpg',
    heroImageCaptionTitle: 'City Centre, Dhanbad · TRAIN HARD • STAY STRONG',
    heroImageCaptionSub: 'Guided Strength, Weight Training & Personal Fitness Studio',
    heroVideoUrl: '',
    highlights: [
      {
        id: 'hl-1',
        icon: 'dumbbell',
        title: 'Modern Equipment & Facilities',
        desc: 'Heavy-duty squat racks, calibrated weights, cardio machines, and clean training zones.',
      },
      {
        id: 'hl-2',
        icon: 'users',
        title: 'Expert Trainers',
        desc: 'Dedicated floor guidance from Shantosh Sir and Harsh Sir for safe, effective workouts.',
      },
      {
        id: 'hl-3',
        icon: 'award',
        title: 'Proven Results',
        desc: 'Structured programs built to help Dhanbad members gain strength and transform consistently.',
      },
      {
        id: 'hl-4',
        icon: 'heart',
        title: 'Healthy Lifestyle',
        desc: 'Balanced fitness habits combining resistance training, cardio stamina, and daily nutrition.',
      },
    ],
    trainersKicker: 'Our Trainers',
    trainersHeading: 'Train with Shantosh Sir & Harsh Sir',
    trainersSubheading:
      'Dedicated coaching support on the Fitness Club floor to guide your workouts safely and consistently.',
    coursesKicker: 'Featured Courses',
    coursesHeading: 'Programs Designed for Every Fitness Goal',
    whyKicker: 'Why Choose Us',
    whyHeading: 'Why Choose Fitness Club?',
    whyDesc:
      'We combine disciplined floor coaching, well-maintained training equipment, and an encouraging atmosphere right in City Centre, Dhanbad.',
    whyPoints: [
      {
        id: 'wp-1',
        title: 'Professional Guidance',
        desc: 'Clear workout structure and posture checks so every rep delivers results safely.',
      },
      {
        id: 'wp-2',
        title: 'Modern Gym Equipment',
        desc: 'Well-maintained strength machines, free weights, and cardio turf built for all fitness levels.',
      },
      {
        id: 'wp-3',
        title: 'Friendly Training Environment',
        desc: 'Respectful, motivating gym culture welcoming beginners, students, and experienced lifters.',
      },
      {
        id: 'wp-4',
        title: 'Personal Fitness Support',
        desc: 'Individual attention from Shantosh Sir and Harsh Sir aligned to your body goals.',
      },
      {
        id: 'wp-5',
        title: 'Focus on Healthy Lifestyle',
        desc: 'Long-term energy, mobility, and fitness routines you can sustain every day.',
      },
    ],
    galleryKicker: 'Gallery Preview',
    galleryHeading: 'Equipment, Workouts & Training Floor',
    galleryBtnLabel: 'VIEW ALL GALLERY',
    ctaHeading: 'YOUR FITNESS JOURNEY STARTS TODAY!',
    ctaSubheading: 'Take the first step towards a stronger and healthier you.',
    ctaBtnLabel: 'JOIN FITNESS CLUB',
    tourChapters: [
      {
        id: 'strength-bay',
        title: '01. Barbell & Power Rack Floor',
        duration: '0:45',
        image: '/src/assets/images/gym_hero_floor_1796972349913.jpg',
        videoUrl: '',
        desc: 'Four heavy-duty squat stations, calibrated iron plates, and competition benches maintained daily for safe progression.',
      },
      {
        id: 'personal-coaching',
        title: '02. Guided Coaching with Shantosh Sir & Harsh Sir',
        duration: '1:10',
        image: '/src/assets/images/personal_coach_session_1796972352831.jpg',
        videoUrl: '',
        desc: 'Hands-on form correction, breathing and bracing cues, and custom rep schemes tailored to each member.',
      },
      {
        id: 'turf-conditioning',
        title: '03. Conditioning Turf & Cardio Track',
        duration: '0:55',
        image: '/src/assets/images/conditioning_cardio_zone_1796972351962.jpg',
        videoUrl: '',
        desc: 'Dedicated sled lane, battle ropes, kettlebells, and rowers built for fat loss and athletic stamina.',
      },
    ],
  },
  about: {
    heroImage: '/src/assets/images/gym_hero_athletes_1796973046471.jpg',
    heroHeading: 'ABOUT US',
    heroSubheading: 'FITNESS CLUB – Your Partner in Fitness & Wellness.',
    welcomeKicker: 'WELCOME TO FITNESS CLUB',
    welcomeHeading: 'Transform Your Life with Fitness Club',
    welcomeDescription:
      'At Fitness Club, we believe fitness is not just about building muscles, but about building a healthier, happier and more confident you. Our goal is to help you achieve your fitness goals through professional guidance, modern equipment and a motivating environment.',
    welcomeHighlights: [
      'Expert Trainers',
      'Modern Equipment',
      'Personalized Training',
      'Healthy Lifestyle',
    ],
    welcomeImage: '/src/assets/images/gym_hero_floor_1796972349913.jpg',
    missionTitle: 'Our Mission',
    missionText:
      'To inspire and empower individuals to achieve their fitness goals through professional training and healthy lifestyle choices.',
    visionTitle: 'Our Vision',
    visionText:
      'To become a trusted fitness destination in Dhanbad, helping more people lead a fit, healthy and confident life.',
    trainersHeading: 'MEET OUR EXPERT TRAINERS',
    trainersSubheading: 'Guided by the best, to bring out the best in you.',
    whyHeading: 'Why Choose Fitness Club?',
    whyCards: [
      {
        id: 'ab-1',
        icon: 'dumbbell',
        title: 'Modern Equipment',
        desc: 'Well-maintained strength racks, free weights, and cardio machines suited for every fitness level.',
      },
      {
        id: 'ab-2',
        icon: 'users',
        title: 'Expert Trainers',
        desc: 'Dedicated floor support from Shantosh Sir and Harsh Sir to help you train with confidence.',
      },
      {
        id: 'ab-3',
        icon: 'usercheck',
        title: 'Personal Training',
        desc: 'Focused individual coaching plans aligned with your body goals and daily schedule.',
      },
      {
        id: 'ab-4',
        icon: 'heart',
        title: 'Healthy Lifestyle',
        desc: 'Balanced workouts and positive habits built for lasting strength, energy, and wellness.',
      },
    ],
    ctaHeading: 'START YOUR FITNESS JOURNEY TODAY!',
    ctaSubheading: "Your goals, your dedication, our guidance. Let's get stronger together.",
    ctaBtnLabel: 'JOIN NOW',
  },
  coursesPage: {
    heroImage: '/src/assets/images/gym_hero_athletes_1796973046471.jpg',
    heroHeading: 'OUR FITNESS PROGRAMS',
    heroSubheading: 'Choose Your Program. Transform Your Lifestyle.',
    sectionHeading: 'EXPLORE OUR PROGRAMS',
    sectionSubheading: 'Find the right fitness program to achieve your fitness goals.',
    whyHeading: 'WHY TRAIN WITH FITNESS CLUB?',
    whyCards: [
      {
        id: 'cp-1',
        icon: 'users',
        title: 'Expert Trainers',
        desc: 'Learn safe lifting techniques and structured workouts with guidance from Shantosh Sir and Harsh Sir.',
      },
      {
        id: 'cp-2',
        icon: 'dumbbell',
        title: 'Modern Gym Equipment',
        desc: 'Train with well-maintained free weights, power racks, strength machines, and cardio equipment.',
      },
      {
        id: 'cp-3',
        icon: 'usercheck',
        title: 'Personal Guidance',
        desc: 'Receive focused floor attention aligned with your fitness pace and personal body goals.',
      },
      {
        id: 'cp-4',
        icon: 'flame',
        title: 'Motivating Environment',
        desc: 'Stay consistent in an energetic, supportive City Centre gym atmosphere built for progress.',
      },
    ],
    trainersHeading: 'TRAIN WITH OUR EXPERTS',
    ctaHeading: 'READY TO TRANSFORM YOURSELF?',
    ctaSubheading:
      'Take the first step towards a stronger, fitter and healthier lifestyle with Fitness Club.',
  },
  galleryPage: {
    heroImage: '/src/assets/images/gallery_modern_machines_1796974302827.jpg',
    heroHeading: 'GALLERY',
    heroSubheading: 'Moments from Our Fitness Journey.',
    sectionHeading: 'OUR GALLERY',
    sectionSubheading: 'Explore our gym, facilities and fitness community.',
    ctaHeading: 'BE A PART OF OUR FITNESS FAMILY',
    ctaSubheading: 'Join Fitness Club and take the first step towards a healthier you.',
    ctaBtnLabel: 'JOIN NOW',
  },
  contactPage: {
    heroImage: '/src/assets/images/gym_hero_floor_1796972349913.jpg',
    heroHeading: 'CONTACT US',
    heroSubheading: "Let's Get Stronger Together!",
    infoHeading: 'GET IN TOUCH WITH US',
    infoSubheading: 'We are here to help you start your fitness journey.',
    formHeading: 'START YOUR FITNESS JOURNEY',
    formSubheading: 'Fill out the form and our team will get in touch with you.',
    whatsappHeading: 'NEED QUICK ASSISTANCE?',
    whatsappSubheading: 'Chat with Fitness Club directly on WhatsApp.',
    whatsappBtnLabel: 'CHAT ON WHATSAPP',
    mapHeading: 'FIND US ON MAP',
    mapQuery: 'City Centre, Dhanbad, Jharkhand, India',
    timingsHeading: 'VISIT FITNESS CLUB',
    ctaHeading: 'YOUR FITNESS JOURNEY STARTS HERE!',
    ctaSubheading:
      "Don't wait for tomorrow. Take the first step towards a stronger and healthier lifestyle today.",
    ctaBtnLabel: 'JOIN NOW',
  },
  trainers: [
    {
      id: 'shantosh-sir',
      name: 'Shantosh Sir',
      position: 'Fitness Trainer',
      bio: 'Supporting members on the Fitness Club floor with structured workout guidance and disciplined exercise form.',
      specialty: 'Weight Training, Strength Mechanics & Muscle Building',
      image: '/src/assets/images/trainer_head_coach_1796972352609.jpg',
    },
    {
      id: 'harsh-sir',
      name: 'Harsh Sir',
      position: 'Fitness Trainer',
      bio: 'Guiding members toward consistent daily training routines, stamina building, and healthy lifestyle habits.',
      specialty: 'Weight Loss, Cardio Conditioning & Healthy Lifestyle',
      image: '/src/assets/images/personal_coach_session_1796972352831.jpg',
    },
  ],
  courses: [
    {
      id: 'weight-training',
      number: '01',
      category: 'Weight Training',
      title: 'WEIGHT TRAINING',
      description:
        'Improve your strength and build a stronger body with structured weight training sessions.',
      image: '/src/assets/images/gallery_dumbbells_rack_1796974303491.jpg',
      duration: '',
      fees: '',
      schedule: '',
    },
    {
      id: 'personal-training',
      number: '02',
      category: 'Personal Training',
      title: 'PERSONAL TRAINING',
      description:
        'Get personalized fitness guidance and training support according to your individual goals.',
      image: '/src/assets/images/personal_coach_session_1796972352831.jpg',
      duration: '',
      fees: '',
      schedule: '',
    },
    {
      id: 'strength-training',
      number: '03',
      category: 'Strength Training',
      title: 'STRENGTH TRAINING',
      description:
        'Focus on strength development, exercise techniques and overall physical performance.',
      image: '/src/assets/images/strength_barbell_training_1796972352116.jpg',
      duration: '',
      fees: '',
      schedule: '',
    },
    {
      id: 'weight-loss-fitness',
      number: '04',
      category: 'Weight Loss & Fitness',
      title: 'WEIGHT LOSS & FITNESS',
      description:
        'Work towards your fitness and weight management goals through regular exercise and guided workouts.',
      image: '/src/assets/images/conditioning_cardio_zone_1796972351962.jpg',
      duration: '',
      fees: '',
      schedule: '',
    },
    {
      id: 'cardio-training',
      number: '05',
      category: 'Cardio Training',
      title: 'CARDIO TRAINING',
      description:
        'Improve your cardiovascular fitness and stamina with dedicated cardio workouts.',
      image: '/src/assets/images/gallery_cardio_treadmills_1796974304164.jpg',
      duration: '',
      fees: '',
      schedule: '',
    },
    {
      id: 'general-fitness',
      number: '06',
      category: 'General Fitness',
      title: 'GENERAL FITNESS',
      description:
        'Build a healthy and active lifestyle through regular exercise and fitness training.',
      image: '/src/assets/images/gym_hero_floor_1796972349913.jpg',
      duration: '',
      fees: '',
      schedule: '',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Complete Gym Interior & Squat Racks',
      category: 'Gym Interior',
      caption: 'Olympic power racks, rubber flooring, and warm golden wall illumination.',
      mediaType: 'image',
      image: '/src/assets/images/gym_hero_floor_1796972349913.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-2',
      title: 'Dumbbells & Adjustable Bench Row',
      category: 'Gym Interior',
      caption: 'Full progressive dumbbell lineup paired with heavy-duty adjustable benches.',
      mediaType: 'image',
      image: '/src/assets/images/gallery_dumbbells_rack_1796974303491.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/5]',
    },
    {
      id: 'gal-3',
      title: 'Strength Training Session',
      category: 'Workouts',
      caption: 'Compound barbell squat training under focused gym lighting.',
      mediaType: 'image',
      image: '/src/assets/images/gym_hero_athletes_1796973046471.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-4',
      title: 'Modern Cable & Leg Press Machines',
      category: 'Gym Interior',
      caption: 'Cable crossover towers, lat pulldowns, and plate-loaded leg press stations.',
      mediaType: 'image',
      image: '/src/assets/images/gallery_modern_machines_1796974302827.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-5',
      title: 'Cardio & Window Conditioning Zone',
      category: 'Workouts',
      caption: 'Treadmills, air bikes, and rowing ergometers for endurance and fat loss.',
      mediaType: 'image',
      image: '/src/assets/images/gallery_cardio_treadmills_1796974304164.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/5]',
    },
    {
      id: 'gal-6',
      title: 'Weekend Strength Challenge Setup',
      category: 'Events',
      caption: 'Kettlebells, plyometric boxes, and lifting platform ready for gym challenges.',
      mediaType: 'image',
      image: '/src/assets/images/gallery_gym_event_challenge_1796974303265.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-7',
      title: 'Personal Training Floor Support',
      category: 'Our Members',
      caption: 'Guided dumbbell bench form checks and hands-on spotting during batch hours.',
      mediaType: 'image',
      image: '/src/assets/images/personal_coach_session_1796972352831.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-8',
      title: 'Barbell Loading & Chalk Zone',
      category: 'Workouts',
      caption: 'Dedicated iron plates and deadlift mats built for heavy compound lifting.',
      mediaType: 'image',
      image: '/src/assets/images/strength_barbell_training_1796972352116.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/5]',
    },
    {
      id: 'gal-9',
      title: 'Turf Conditioning & Sled Track',
      category: 'Our Members',
      caption: 'Group stamina drills with battle ropes, sled pushes, and rowing stations.',
      mediaType: 'image',
      image: '/src/assets/images/conditioning_cardio_zone_1796972351962.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-10',
      title: 'Morning Functional Circuit Event',
      category: 'Events',
      caption: 'Community circuit training day across the turf and kettlebell bay.',
      mediaType: 'image',
      image: '/src/assets/images/gallery_gym_event_challenge_1796974303265.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[16/10]',
    },
    {
      id: 'gal-11',
      title: 'Evening Resistance Machine Floor',
      category: 'Our Members',
      caption: 'Focused evening sessions on selectorized and plate-loaded machines.',
      mediaType: 'image',
      image: '/src/assets/images/gallery_modern_machines_1796974302827.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-12',
      title: 'Free Weights & Mirror Bay',
      category: 'Events',
      caption: 'Clean training space prepared for strength workshops and form clinics.',
      mediaType: 'image',
      image: '/src/assets/images/gallery_dumbbells_rack_1796974303491.jpg',
      videoUrl: '',
      aspectClass: 'aspect-[4/3]',
    },
  ],
};
