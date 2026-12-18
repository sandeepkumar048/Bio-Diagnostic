import { resolvePublicAsset } from '../utils/assetPath';

export type ServiceIconKey =
  | 'droplet'
  | 'heart'
  | 'syringe'
  | 'dna'
  | 'shield'
  | 'microscope';

export interface DiagnosticService {
  id: string;
  name: string;
  iconKey: ServiceIconKey;
  shortDescription: string;
  clinicalOverview: string;
  turnaround: string;
  sampleType: string;
  fastingRequired: string;
  startingPrice: number;
  parameters: string[];
}

export type PackageCategory =
  | 'All'
  | 'General'
  | 'Cardiac & Diabetic'
  | 'Specialized';

export interface HealthPackage {
  id: string;
  name: string;
  category: Exclude<PackageCategory, 'All'>;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  originalPrice: number;
  price: number;
  totalParameters: number;
  turnaround: string;
  featured?: boolean;
  testsIncluded: string[];
}

export type WhyIconKey =
  | 'fileCheck'
  | 'award'
  | 'cpu'
  | 'cloudDownload'
  | 'home'
  | 'clock'
  | 'shieldCheck'
  | 'headphones';

export interface WhyChooseItem {
  id: string;
  iconKey: WhyIconKey;
  title: string;
  description: string;
}

export interface BiomarkerResult {
  parameter: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: 'Normal' | 'Borderline' | 'Attention';
}

export interface PatientReport {
  patientId: string;
  mobile: string;
  patientName: string;
  ageGender: string;
  panelName: string;
  referredBy: string;
  collectedAt: string;
  reportedAt: string;
  status: 'Report Ready' | 'Sample Processing';
  pathologist: string;
  summaryNote: string;
  biomarkers: BiomarkerResult[];
}

export interface LabBranch {
  id: 'sukedhara' | 'gwarko';
  name: string;
  shortName: string;
  placeName: string;
  searchQuery: string;
  address: string;
  phone: string;
  hours: string;
  coords: {
    lat: number;
    lng: number;
  };
  defaultZoom: number;
  googleMapsUrl: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  initials: string;
  role: string;
  serviceUsed: string;
  rating: number;
  quote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BRAND_ASSETS = {
  logo: resolvePublicAsset('assets/aistudio/bio_logo_f495b8db.png'),
  accreditations: resolvePublicAsset('assets/aistudio/bio_accreditations_71292200.png'),
  letterhead: resolvePublicAsset('assets/aistudio/bio_blank_84f03e60_84f03e60.png'),
} as const;

export const LAB_IMAGES = {
  hero: resolvePublicAsset('assets/aistudio/ChatGPT_Image_Jul_2__2026__05_07_55_PM_acee9ce2.png'),
  about: resolvePublicAsset('assets/aistudio/Branded_Clinical_Laboratory_Technician_at_Work_2d34da06.png'),
  appointment: resolvePublicAsset('assets/aistudio/Booking_Made_Easy_at_Bio_Diagnostics_6740289e.png'),
  homeCollection: resolvePublicAsset('assets/aistudio/2a_d09baa7c.png'),
  pkgHealthScreening: resolvePublicAsset('assets/aistudio/pkg_health_screening_1795152014055_6500f05a.jpg'),
  pkgCardiacDiabetes: resolvePublicAsset('assets/aistudio/pkg_cardiac_diabetes_1795152013047_b7bbe673.jpg'),
  pkgWellnessCare: resolvePublicAsset('assets/aistudio/pkg_wellness_care_1795152012885_5b6dade1.jpg'),
} as const;

export const LAB_BRANCHES: readonly LabBranch[] = [
  {
    id: 'sukedhara',
    name: 'Sukedhara Branch (Kathmandu)',
    shortName: 'Sukedhara, Kathmandu',
    placeName: 'Bio-Diagnostics Path Labs Nepal Pvt. Ltd.',
    searchQuery: 'Bio-Diagnostics Path Labs Sukedhara Kathmandu Nepal',
    address: '3rd Floor, Oil Mill Building, Sukedhara, Kathmandu',
    phone: '01-4536400',
    hours: 'Sun - Sat : 6:00 AM - 8:00 PM',
    coords: {
      lat: 27.7258,
      lng: 85.3443,
    },
    defaultZoom: 16,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bio-Diagnostics+Path+Labs+Sukedhara+Kathmandu',
  },
  {
    id: 'gwarko',
    name: 'Gwarko Branch (Lalitpur)',
    shortName: 'Gwarko Chowk, Lalitpur',
    placeName: 'Biodiagnostics Path Labs — Gwarko',
    searchQuery: 'Gwarko Complex Gwarko Chowk Lalitpur Nepal',
    address: '3rd Floor, Gwarko Complex, Gwarko Chowk, Lalitpur',
    phone: '01-5200364',
    hours: 'Sun - Sat : 6:00 AM - 8:00 PM',
    coords: {
      lat: 27.6664,
      lng: 85.3321,
    },
    defaultZoom: 16,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Gwarko+Complex+Gwarko+Chowk+Lalitpur+Nepal',
  },
] as const;

export const LAB_MAP_LOCATION = LAB_BRANCHES[0];

export const LAB_CONTACT = {
  brandName: 'Biodiagnostics Path Labs',
  tagline: 'Nepal Government Approved · Center for Advanced Laboratory Services',
  email: 'nepal.biodiagnostic.co.in@gmail.com',
  website: 'www.biodiagnostic.com.np',
  whatsappNumber: '9779747227865',
  branches: LAB_BRANCHES,
} as const;

export const LAB_STATS = [
  { value: '10+', label: 'Years of Excellence' },
  { value: '250+', label: 'Diagnostic Assays' },
  { value: 'ISO 15189', label: '2022 Certified Lab' },
  { value: '2 Centers', label: 'Kathmandu & Lalitpur' },
] as const;

export const SERVICES: DiagnosticService[] = [
  {
    id: 'cbc',
    name: 'Complete Blood Count',
    iconKey: 'droplet',
    shortDescription:
      'Automated 5-part differential hematology testing to screen for anemia, infection, and platelet disorders.',
    clinicalOverview:
      'Performed on fully automated hematology analyzers with peripheral smear verification by senior hematopathologists when flagged. Provides accurate RBC, WBC, hemoglobin, hematocrit, and platelet indices.',
    turnaround: '4 Hours',
    sampleType: 'EDTA Whole Blood',
    fastingRequired: 'Not Required',
    startingPrice: 450,
    parameters: [
      'Hemoglobin (Hb) & Hematocrit (PCV)',
      'Total & Differential Leukocyte Count (5-Part)',
      'Red Blood Cell Indices (MCV, MCH, MCHC, RDW)',
      'Platelet Count & Mean Platelet Volume (MPV)',
    ],
  },
  {
    id: 'cardio-care',
    name: 'Cardio Care Testing',
    iconKey: 'heart',
    shortDescription:
      'Comprehensive lipid profiling and high-sensitivity cardiac biomarkers for cardiovascular risk assessment.',
    clinicalOverview:
      'Evaluates total cholesterol, LDL/HDL subfractions, triglycerides, hs-CRP, and troponin markers using traceable clinical chemistry and immunoassay systems.',
    turnaround: 'Same Day',
    sampleType: 'Serum (Fasting)',
    fastingRequired: '10–12 Hrs Fasting',
    startingPrice: 1200,
    parameters: [
      'Complete Lipid Profile (Total, HDL, LDL, VLDL, TG)',
      'High-Sensitivity C-Reactive Protein (hs-CRP)',
      'Apo A1 / Apo B Cardiovascular Risk Ratio',
      'Cardiac Troponin-I & Homocysteine (Optional Add-on)',
    ],
  },
  {
    id: 'diabetic-care',
    name: 'Diabetic Care',
    iconKey: 'syringe',
    shortDescription:
      'NGSP-certified HbA1c, fasting/post-prandial glucose, and kidney microalbuminuria screening.',
    clinicalOverview:
      'Designed for accurate diabetes diagnosis and quarterly glycemic control monitoring using HPLC HbA1c methodology aligned with international reference standards.',
    turnaround: '4–6 Hours',
    sampleType: 'Fluoride Plasma & EDTA',
    fastingRequired: '8–10 Hrs Fasting',
    startingPrice: 950,
    parameters: [
      'HbA1c (Glycated Hemoglobin via HPLC)',
      'Fasting & Post-Prandial Blood Glucose (FBS / PPBS)',
      'Estimated Average Glucose (eAG)',
      'Urine Microalbumin & Creatinine Ratio',
    ],
  },
  {
    id: 'molecular-biology',
    name: 'Molecular Biology',
    iconKey: 'dna',
    shortDescription:
      'Real-time RT-PCR infectious disease panels, viral load quantification, and genetic diagnostics.',
    clinicalOverview:
      'Operated inside negative-pressure unidirectional molecular suites with automated nucleic acid extraction to eliminate cross-contamination and ensure high analytical sensitivity.',
    turnaround: '24 Hours',
    sampleType: 'Swab / Plasma / Blood',
    fastingRequired: 'Not Required',
    startingPrice: 2800,
    parameters: [
      'HBV & HCV Quantitative Viral Load PCR',
      'MTB / Rifampicin Resistance Real-Time PCR',
      'HPV High-Risk Genotyping Panel',
      'Respiratory & Dengue Multiplex RT-PCR',
    ],
  },
  {
    id: 'allergy-immunology',
    name: 'Immunology & Thyroid',
    iconKey: 'shield',
    shortDescription:
      'Chemiluminescent hormone assays covering thyroid, reproductive endocrine, vitamin, and autoimmune markers.',
    clinicalOverview:
      'High-precision electrochemiluminescence (ECLIA) testing for ultrasensitive TSH, Free T3/T4, Vitamin D, Vitamin B12, ferritin, and autoimmune antibody panels.',
    turnaround: 'Same Day',
    sampleType: 'Serum',
    fastingRequired: 'Morning Preferred',
    startingPrice: 1100,
    parameters: [
      'Thyroid Function Test (Free T3, Free T4, TSH)',
      '25-OH Vitamin D & Vitamin B12',
      'Serum Ferritin & Iron Studies',
      'ANA, Anti-TPO & Total IgE Immunology Markers',
    ],
  },
  {
    id: 'histopathology',
    name: 'Histopathology',
    iconKey: 'microscope',
    shortDescription:
      'Expert biopsy tissue processing, FNAC cytology, Pap smear screening, and immunohistochemistry.',
    clinicalOverview:
      'Every surgical biopsy and cytology specimen undergoes standardized fixation, automated tissue processing, and dual-review reporting by board-certified MD pathologists.',
    turnaround: '3–5 Days',
    sampleType: 'Biopsy / Cytology Slide',
    fastingRequired: 'Not Required',
    startingPrice: 1800,
    parameters: [
      'Small, Medium & Complex Surgical Biopsy Evaluation',
      'Liquid-Based Cytology (LBC) & Pap Smear',
      'Fine Needle Aspiration Cytology (FNAC)',
      'Targeted Immunohistochemistry (IHC) Panels',
    ],
  },
];

export const HEALTH_PACKAGES: HealthPackage[] = [
  {
    id: 'basic-health-screening',
    name: 'Basic Health Screening',
    category: 'General',
    tagline: 'Essential Baseline',
    description:
      'Core preventive profile covering blood counts, sugar, kidney, liver, and urine analysis for annual checkups.',
    image: LAB_IMAGES.pkgHealthScreening,
    imageAlt: 'Laboratory microscope and color-coded blood collection vacutainer tubes',
    originalPrice: 3200,
    price: 2100,
    totalParameters: 48,
    turnaround: 'Same Day Report',
    testsIncluded: [
      'Complete Blood Count (CBC) & ESR',
      'Fasting Blood Sugar (FBS)',
      'Liver Function Test (LFT — 10 Parameters)',
      'Renal Function Test (RFT — Urea, Creatinine, Electrolytes)',
      'Routine Urine Examination (RME)',
    ],
  },
  {
    id: 'comprehensive-wellness-care',
    name: 'Executive Full Body Wellness',
    category: 'General',
    tagline: 'Most Popular',
    description:
      'Complete head-to-toe diagnostic evaluation including thyroid, vitamins, lipid profile, HbA1c, and organ panels.',
    image: LAB_IMAGES.pkgWellnessCare,
    imageAlt: 'Doctor reviewing preventive diagnostic test report with a smiling patient',
    originalPrice: 7500,
    price: 4950,
    totalParameters: 76,
    turnaround: 'Same Day Report',
    featured: true,
    testsIncluded: [
      'CBC, ESR, Fasting Glucose & HbA1c',
      'Complete Lipid, Liver & Kidney Function Profiles',
      'Thyroid Profile (Free T3, Free T4, TSH)',
      'Vitamin D (25-OH), Vitamin B12 & Calcium',
      'Uric Acid, Iron Studies & Routine Urine',
    ],
  },
  {
    id: 'cardiac-diabetes-care',
    name: 'Cardiac & Diabetic Care',
    category: 'Cardiac & Diabetic',
    tagline: 'Heart & Glycemic Focus',
    description:
      'Targeted monitoring for hypertension, cholesterol management, and long-term blood sugar control.',
    image: LAB_IMAGES.pkgCardiacDiabetes,
    imageAlt: 'Clinical stethoscope and digital blood glucose meter on an examination desk',
    originalPrice: 4800,
    price: 3300,
    totalParameters: 54,
    turnaround: 'Same Day Report',
    testsIncluded: [
      'HbA1c (HPLC) + Fasting & PP Blood Sugar',
      'Extended Lipid Profile & hs-CRP',
      'Kidney Function & Urine Microalbumin',
      'Serum Electrolytes (Na+, K+, Cl-)',
      'Liver Enzymes (SGOT / SGPT) & CBC',
    ],
  },
  {
    id: 'thyroid-vitamin-balance',
    name: 'Thyroid, Vitamin & Fatigue Panel',
    category: 'Specialized',
    tagline: 'Energy & Endocrine',
    description:
      'Evaluates common nutritional deficiencies and endocrine imbalances behind chronic tiredness and hair fall.',
    image: LAB_IMAGES.pkgWellnessCare,
    imageAlt: 'Clinical consultation for endocrine and vitamin deficiency screening',
    originalPrice: 5400,
    price: 3850,
    totalParameters: 38,
    turnaround: 'Same Day Report',
    testsIncluded: [
      'Ultrasensitive TSH, Free T3 & Free T4',
      '25-OH Vitamin D & Vitamin B12',
      'Serum Ferritin, Iron & TIBC',
      'Complete Blood Count (CBC) & Calcium',
    ],
  },
  {
    id: 'senior-citizen-care',
    name: 'Senior Citizen Comprehensive',
    category: 'Cardiac & Diabetic',
    tagline: 'Age 60+ Preventive Care',
    description:
      'Thorough geriatric screening covering bone health, cardiac risk, glycemic control, kidney, and thyroid status.',
    image: LAB_IMAGES.pkgCardiacDiabetes,
    imageAlt: 'Preventive cardiac and metabolic monitoring tools for senior healthcare',
    originalPrice: 8200,
    price: 5600,
    totalParameters: 82,
    turnaround: 'Same Day Report',
    testsIncluded: [
      'CBC, ESR, HbA1c & Fasting Glucose',
      'Complete Lipid, Liver, Kidney & Electrolyte Panels',
      'Thyroid Profile (fT3, fT4, TSH) & Vitamin D/B12',
      'Calcium, Phosphorus, Uric Acid & Bone Markers',
      'Complimentary Home Sample Collection Included',
    ],
  },
  {
    id: 'womens-wellness-panel',
    name: "Women's Hormonal & Wellness Panel",
    category: 'Specialized',
    tagline: 'Preventive Care for Women',
    description:
      'Balanced endocrine, anemia, bone mineral, and metabolic evaluation tailored for adult women.',
    image: LAB_IMAGES.pkgHealthScreening,
    imageAlt: 'Automated diagnostic tubes and microscope for women preventive screening',
    originalPrice: 6400,
    price: 4400,
    totalParameters: 62,
    turnaround: 'Same Day Report',
    testsIncluded: [
      'CBC, Ferritin, Iron Studies & Vitamin B12',
      'Thyroid Function (fT3, fT4, TSH) & Prolactin',
      'Vitamin D (25-OH), Calcium & Fasting Glucose',
      'Liver, Kidney & Lipid Screening Panels',
    ],
  },
];

export const BOOKABLE_TEST_OPTIONS: string[] = [
  ...HEALTH_PACKAGES.map((pkg) => pkg.name),
  ...SERVICES.map((svc) => svc.name),
  'Custom Doctor Prescription Tests',
];

export const WHY_CHOOSE_US: WhyChooseItem[] = [
  {
    id: 'iso-quality',
    iconKey: 'award',
    title: 'ISO 15189:2022 Certified',
    description:
      'Nepal Government Approved reference laboratory accredited under ISO 15189:2022, ilac-MRA, and QAI standards.',
  },
  {
    id: 'accurate-reports',
    iconKey: 'fileCheck',
    title: 'Multi-Level QC Verification',
    description:
      'Daily internal quality controls and external EQAS proficiency checks ensure dependable clinical accuracy.',
  },
  {
    id: 'automated-tech',
    iconKey: 'cpu',
    title: 'Fully Automated Analyzers',
    description:
      'Barcoded closed-tube biochemistry, hematology, and ECLIA platforms minimize manual handling errors.',
  },
  {
    id: 'digital-reports',
    iconKey: 'cloudDownload',
    title: 'Online Digital Reports',
    description:
      'Access structured clinical reports with reference ranges from your phone or desktop as soon as verified.',
  },
  {
    id: 'home-collection',
    iconKey: 'home',
    title: 'Hygienic Home Collection',
    description:
      'Certified phlebotomists arrive on time across Kathmandu and Lalitpur with single-use sterile kits.',
  },
  {
    id: 'fast-turnaround',
    iconKey: 'clock',
    title: 'Same-Day Turnaround',
    description:
      'Routine hematology, biochemistry, and hormone profiles reported within hours of sample arrival.',
  },
  {
    id: 'md-pathologists',
    iconKey: 'shieldCheck',
    title: 'MD Pathologist Sign-Off',
    description:
      'Every clinical report is reviewed and authorized by experienced specialist pathologists and microbiologists.',
  },
  {
    id: 'patient-support',
    iconKey: 'headphones',
    title: 'Dedicated Patient Desk',
    description:
      'Direct phone and WhatsApp guidance for fasting instructions, package selection, and report queries.',
  },
];

export const DEMO_REPORTS: PatientReport[] = [
  {
    patientId: 'BDL-2026-1042',
    mobile: '9841227865',
    patientName: 'Suman Shrestha',
    ageGender: '38 Y / Male',
    panelName: 'Executive Full Body Wellness',
    referredBy: 'Dr. R. K. Adhikari (Internal Medicine)',
    collectedAt: '2026-11-24 · 07:45 AM (Sukedhara)',
    reportedAt: '2026-11-24 · 02:15 PM',
    status: 'Report Ready',
    pathologist: 'Verified by Dr. A. Pant, MD Pathology (NMC #11482)',
    summaryNote:
      'Hematology, thyroid, and fasting glycemic parameters are within normal physiological reference limits. LDL Cholesterol is mildly borderline; periodic dietary review and follow-up lipid check in 3 months is advised.',
    biomarkers: [
      {
        parameter: 'Hemoglobin (Hb)',
        value: '14.8',
        unit: 'g/dL',
        referenceRange: '13.5 – 17.5',
        status: 'Normal',
      },
      {
        parameter: 'Fasting Blood Glucose',
        value: '92',
        unit: 'mg/dL',
        referenceRange: '70 – 99',
        status: 'Normal',
      },
      {
        parameter: 'HbA1c (HPLC)',
        value: '5.4',
        unit: '%',
        referenceRange: '4.0 – 5.6',
        status: 'Normal',
      },
      {
        parameter: 'LDL Cholesterol',
        value: '134',
        unit: 'mg/dL',
        referenceRange: '< 100 Optimal',
        status: 'Borderline',
      },
      {
        parameter: 'TSH (Ultrasensitive)',
        value: '2.15',
        unit: 'µIU/mL',
        referenceRange: '0.40 – 4.20',
        status: 'Normal',
      },
      {
        parameter: '25-OH Vitamin D',
        value: '24.6',
        unit: 'ng/mL',
        referenceRange: '30.0 – 100.0',
        status: 'Attention',
      },
    ],
  },
  {
    patientId: 'BDL-2026-1089',
    mobile: '9851109432',
    patientName: 'Prativa Maharjan',
    ageGender: '45 Y / Female',
    panelName: 'Cardiac & Diabetic Care',
    referredBy: 'Self / Preventive Screening',
    collectedAt: '2026-11-26 · 08:10 AM (Gwarko Home Collection)',
    reportedAt: 'Estimated Ready: Today 04:30 PM',
    status: 'Sample Processing',
    pathologist: 'Pending final MD Pathologist validation',
    summaryNote:
      'Glucose and hematology runs are complete and verified on analyzer. High-sensitivity CRP and Lipid subfraction validation is currently in final QC review.',
    biomarkers: [
      {
        parameter: 'Fasting Blood Glucose',
        value: '108',
        unit: 'mg/dL',
        referenceRange: '70 – 99',
        status: 'Borderline',
      },
      {
        parameter: 'HbA1c (HPLC)',
        value: '6.0',
        unit: '%',
        referenceRange: '4.0 – 5.6',
        status: 'Borderline',
      },
      {
        parameter: 'Serum Creatinine',
        value: '0.82',
        unit: 'mg/dL',
        referenceRange: '0.60 – 1.10',
        status: 'Normal',
      },
      {
        parameter: 'hs-CRP & Lipid Panel',
        value: 'In QC',
        unit: '—',
        referenceRange: 'Processing',
        status: 'Normal',
      },
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Bikash Gurung',
    initials: 'BG',
    role: 'Patient · Maharajgunj',
    serviceUsed: 'Home Sample Collection',
    rating: 5,
    quote:
      'Booked a morning home collection for my parents from the Sukedhara branch. The phlebotomist arrived right at 6:45 AM with sealed kits, and all full-body reports were online by 2 PM.',
  },
  {
    id: 't2',
    name: 'Dr. Sunita Karki',
    initials: 'SK',
    role: 'Consultant Physician · Lalitpur',
    serviceUsed: 'Clinical Referral Partner',
    rating: 5,
    quote:
      'Consistent reproducibility on thyroid, HbA1c, and cardiac panels. Their ISO 15189:2022 protocols and prompt critical-value calls make Biodiagnostics Path Labs a reference lab I trust.',
  },
  {
    id: 't3',
    name: 'Anisha Thapa',
    initials: 'AT',
    role: 'Patient · Gwarko',
    serviceUsed: 'Executive Full Body Wellness',
    rating: 5,
    quote:
      'Very hygienic reception at Gwarko Complex, zero waiting time, and clear reference ranges on the online report portal. The staff patiently explained fasting guidelines on WhatsApp.',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-fasting',
    question: 'Which diagnostic tests require overnight fasting?',
    answer:
      'Fasting Blood Sugar (FBS), Lipid Profile, Iron Studies, and Full Body Wellness packages typically require 8 to 12 hours of overnight fasting. Plain drinking water is permitted and encouraged; please avoid tea, coffee, milk, or juice before sample collection.',
  },
  {
    id: 'faq-home-collection',
    question: 'How does Home Sample Collection work in Kathmandu & Lalitpur?',
    answer:
      'Select your test or package in the Book Appointment form and check "Request Home Sample Collection" with your address. A certified phlebotomist from our Sukedhara or Gwarko branch visits during your chosen time slot using single-use sterile vacutainers and cold-chain carriers.',
  },
  {
    id: 'faq-report-time',
    question: 'How quickly will I receive my online lab reports?',
    answer:
      'Most routine tests such as CBC, Blood Sugar, Liver/Kidney profiles, Lipid Profile, and Thyroid tests are released the same day within 4 to 8 hours. Molecular PCR panels take 24 hours and histopathology biopsies take 3 to 5 working days.',
  },
  {
    id: 'faq-accreditation',
    question: 'Is Biodiagnostics Path Labs government approved and ISO certified?',
    answer:
      'Yes. Biodiagnostics Path Labs is a Nepal Government Approved Center for Advanced Laboratory Services with over 10 years of service excellence, accredited under ISO 15189:2022, ilac-MRA, and QAI international laboratory quality standards.',
  },
  {
    id: 'faq-prescription',
    question: 'Can I book tests if I already have a doctor prescription?',
    answer:
      'Yes. You can choose "Custom Doctor Prescription Tests" in the appointment form or message our WhatsApp Patient Desk directly with your preferred branch (Sukedhara or Gwarko) for an immediate price quote and slot confirmation.',
  },
];
