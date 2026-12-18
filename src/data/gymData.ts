export type PageRoute = 'home' | 'about' | 'courses' | 'gallery' | 'contact';

export const GYM_INFO = {
  name: 'FITNESS CLUB',
  tagline: 'TRAIN HARD • STAY STRONG',
  location: 'City Centre, Dhanbad',
  fullAddress: 'City Centre, Dhanbad, Jharkhand',
  phone: '9857458596',
  phoneFormatted: '+91 98574 58596',
  whatsappUrl: 'https://wa.me/919857458596',
  email: 'contact@fitnessclubdhanbad.in',
  logoUrl: '/assets/aistudio/fitness_club_logo_bab5b377.jpg',
  hours: {
    weekdays: '5:30 AM – 10:00 PM (Mon – Sat)',
    sunday: '6:30 AM – 12:30 PM (Sunday)',
  },
};

export const GYM_IMAGES = {
  heroAthletes: '/src/assets/images/gym_hero_athletes_1796973046471.jpg',
  heroFloor: '/src/assets/images/gym_hero_floor_1796972349913.jpg',
  strengthBarbell: '/src/assets/images/strength_barbell_training_1796972352116.jpg',
  personalCoach: '/src/assets/images/personal_coach_session_1796972352831.jpg',
  conditioningTurf: '/src/assets/images/conditioning_cardio_zone_1796972351962.jpg',
  headCoachPortrait: '/src/assets/images/trainer_head_coach_1796972352609.jpg',
};

export interface CourseItem {
  id: string;
  number: string;
  title: string;
  category: 'strength' | 'fat-loss' | 'coaching';
  duration: string;
  priceMonthly: string;
  schedule: string;
  coach: string;
  image: string;
  shortDesc: string;
  benefits: string[];
}

export const COURSES: CourseItem[] = [
  {
    id: 'weight-training',
    number: '01',
    title: 'Weight Training',
    category: 'strength',
    duration: 'Monthly / Quarterly',
    priceMonthly: '₹1,500 / mo',
    schedule: 'Morning & Evening Batches',
    coach: 'Shantosh Sir',
    image: GYM_IMAGES.heroFloor,
    shortDesc:
      'Build lean muscle mass and full-body balance with guided free weights, dumbbells, and modern resistance machines.',
    benefits: [
      'Progressive weight & rep tracking',
      'Clean posture and joint-safe form',
      'Split routines tailored to your schedule',
    ],
  },
  {
    id: 'personal-training',
    number: '02',
    title: 'Personal Training',
    category: 'coaching',
    duration: '1-on-1 Coaching',
    priceMonthly: '₹4,500 / mo',
    schedule: 'Flexible Slot Booking',
    coach: 'Shantosh Sir / Harsh Sir',
    image: GYM_IMAGES.personalCoach,
    shortDesc:
      'Dedicated one-on-one coaching with Shantosh Sir or Harsh Sir focused on your personal goals, technique, and consistency.',
    benefits: [
      'Direct supervision in every session',
      'Customized workout & nutrition guidance',
      'Regular body progress check-ins',
    ],
  },
  {
    id: 'strength-training',
    number: '03',
    title: 'Strength Training',
    category: 'strength',
    duration: '12 Weeks',
    priceMonthly: '₹1,800 / mo',
    schedule: '6:00 AM · 6:30 PM',
    coach: 'Shantosh Sir',
    image: GYM_IMAGES.strengthBarbell,
    shortDesc:
      'Structured compound barbell programming around squats, bench presses, and deadlifts to build real, measurable strength.',
    benefits: [
      'Barbell mechanics & bracing coaching',
      'Weekly strength progression plans',
      'Safe spotting on heavy working sets',
    ],
  },
  {
    id: 'weight-loss-fitness',
    number: '04',
    title: 'Weight Loss & Fitness',
    category: 'fat-loss',
    duration: '8 Weeks',
    priceMonthly: '₹1,800 / mo',
    schedule: '6:00 AM · 7:30 AM · 6:00 PM',
    coach: 'Harsh Sir',
    image: GYM_IMAGES.conditioningTurf,
    shortDesc:
      'High-energy fat-loss workouts paired with practical everyday nutrition habits for steady, healthy body transformation.',
    benefits: [
      'Metabolic circuit & resistance training',
      'Practical Indian meal plan support',
      'Weekly weight & waist tracking',
    ],
  },
  {
    id: 'cardio-training',
    number: '05',
    title: 'Cardio Training',
    category: 'fat-loss',
    duration: 'Monthly Plan',
    priceMonthly: '₹1,400 / mo',
    schedule: 'Morning & Evening Batches',
    coach: 'Harsh Sir',
    image: GYM_IMAGES.conditioningTurf,
    shortDesc:
      'Improve heart health, lung capacity, and daily stamina through structured turf work, rowing, and interval conditioning.',
    benefits: [
      'Heart-rate and stamina conditioning',
      'Sled, battle rope & rowing intervals',
      'Fat burn without muscle loss',
    ],
  },
  {
    id: 'general-fitness',
    number: '06',
    title: 'General Fitness',
    category: 'coaching',
    duration: 'Monthly / Quarterly',
    priceMonthly: '₹1,200 / mo',
    schedule: '5:30 AM – 10:00 PM',
    coach: 'Shantosh Sir & Harsh Sir',
    image: GYM_IMAGES.heroAthletes,
    shortDesc:
      'Balanced everyday training for beginners, students, and working professionals looking to stay active, energetic, and fit.',
    benefits: [
      'Full-body mobility & core stability',
      'Beginner-friendly machine orientation',
      'Supportive daily training environment',
    ],
  },
];

export interface TrainerProfile {
  id: string;
  name: string;
  role: string;
  experience: string;
  specialty: string;
  image: string;
  bio: string;
  credentials: string[];
}

export const TRAINERS: TrainerProfile[] = [
  {
    id: 'shantosh-sir',
    name: 'Shantosh Sir',
    role: 'Trainer · Strength & Weight Training',
    experience: 'Fitness Club · City Centre, Dhanbad',
    specialty: 'Weight Training, Strength Mechanics & Muscle Building',
    image: GYM_IMAGES.headCoachPortrait,
    bio: 'Shantosh Sir guides members on proper lifting technique, disciplined strength routines, and steady muscle development on the Fitness Club floor.',
    credentials: [
      'Hands-on form supervision for beginners and regular lifters',
      'Structured weight & strength training programs',
      'Focused personal guidance during morning and evening batches',
    ],
  },
  {
    id: 'harsh-sir',
    name: 'Harsh Sir',
    role: 'Trainer · Personal Training & Fitness',
    experience: 'Fitness Club · City Centre, Dhanbad',
    specialty: 'Weight Loss, Cardio Conditioning & Healthy Lifestyle',
    image: GYM_IMAGES.personalCoach,
    bio: 'Harsh Sir supports members with fat-loss workouts, energetic cardio conditioning, and consistent lifestyle guidance tailored to everyday routines.',
    credentials: [
      'Dedicated support for weight loss & body toning',
      'Cardio conditioning and general fitness sessions',
      'Practical workout consistency & lifestyle coaching',
    ],
  },
];

export interface TestimonialItem {
  id: string;
  name: string;
  program: string;
  outcome: string;
  quote: string;
  rating: number;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Rohit Kumar Verma',
    program: 'Weight Loss & Fitness',
    outcome: 'Consistent Fat Loss',
    quote:
      'Harsh Sir kept me consistent with morning cardio and resistance workouts. The environment at Fitness Club feels motivating every single day.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Anjali Singh',
    program: 'Personal Training',
    outcome: 'Confident Strength',
    quote:
      'Joining as a beginner felt easy because Shantosh Sir teaches every exercise clearly and checks posture closely on the floor.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Vivek Mahato',
    program: 'Strength Training',
    outcome: 'Stronger Daily Routine',
    quote:
      'Clean machines, heavy weights, and a prime City Centre location make Fitness Club my go-to place before work.',
    rating: 5,
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  category: 'floor' | 'coaching' | 'conditioning';
  caption: string;
  image: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Strength & Squat Rack Floor',
    category: 'floor',
    caption: 'Modern power racks and Olympic plates inside Fitness Club, City Centre.',
    image: GYM_IMAGES.heroFloor,
  },
  {
    id: 'g2',
    title: 'Partner Barbell & Strength Training',
    category: 'coaching',
    caption: 'Focused barbell sessions with clean lighting and spotting support.',
    image: GYM_IMAGES.heroAthletes,
  },
  {
    id: 'g3',
    title: 'Personal Training Guidance',
    category: 'coaching',
    caption: 'Hands-on dumbbell technique coaching and form supervision.',
    image: GYM_IMAGES.personalCoach,
  },
  {
    id: 'g4',
    title: 'Weight Training & Free Weights',
    category: 'floor',
    caption: 'Dedicated lifting platforms and iron plates for strength progression.',
    image: GYM_IMAGES.strengthBarbell,
  },
  {
    id: 'g5',
    title: 'Cardio & Turf Conditioning Zone',
    category: 'conditioning',
    caption: 'Battle ropes, sled turf track, kettlebells, and rowing machines.',
    image: GYM_IMAGES.conditioningTurf,
  },
  {
    id: 'g6',
    title: 'Trainer Floor Support',
    category: 'coaching',
    caption: 'Supportive coaching environment led by Shantosh Sir and Harsh Sir.',
    image: GYM_IMAGES.headCoachPortrait,
  },
];

export const BATCH_SCHEDULE = [
  { slot: 'Early Morning', time: '5:30 AM – 8:30 AM', focus: 'Weight Training, Strength & Cardio', coach: 'Shantosh Sir & Harsh Sir' },
  { slot: 'Mid Morning', time: '8:30 AM – 11:30 AM', focus: 'Personal Training & General Fitness', coach: 'Harsh Sir' },
  { slot: 'Afternoon', time: '4:00 PM – 6:00 PM', focus: 'Beginner & Student Batches', coach: 'Shantosh Sir' },
  { slot: 'Evening Prime', time: '6:00 PM – 10:00 PM', focus: 'Strength, Weight Loss & PT', coach: 'Shantosh Sir & Harsh Sir' },
];
