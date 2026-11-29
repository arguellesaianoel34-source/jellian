// Typed content model — single source of truth pulled from the resume.

export interface NavLink {
  label: string
  href: string
}

export interface Stat {
  value: string
  label: string
}

export interface Service {
  icon: string // lucide icon name
  title: string
  category: 'Operations & Admin' | 'Client & Sales' | 'Marketing & CRM'
  description: string
  deliverables: string[]
  tools: string[]
}

export interface Highlight {
  icon: string
  title: string
  description: string
}

export interface ExperienceItem {
  period: string
  role: string
  org: string
  bullets: string[]
}

export const profile = {
  name: 'Jelian Grace Dela Cruz',
  firstName: 'Jelian Grace',
  role: 'General Virtual Assistant',
  location: 'Iloilo City, Philippines 5000',
  email: 'jelaidelacruz1993@gmail.com',
  phone: '+63 99 42045 993',
  phoneHref: '+639942045993',
  initials: 'JG',
  // Served from /public — the browser downloads it with this filename.
  resumeUrl: `${import.meta.env.BASE_URL}Jelian-Grace-Dela-Cruz-Resume.pdf`,
  resumeFilename: 'Jelian-Grace-Dela-Cruz-Resume.pdf',
  summary:
    'Detail-oriented General Virtual Assistant with 5+ years of experience in administrative support, customer service, lead generation, appointment setting, CRM management, and social media. Reliable, organized, and adaptable, with a strong ability to manage multiple tasks and support business operations efficiently.',
  // Spoken by the browser's speech synthesis on the welcome button.
  welcomeMessage:
    "Hi, and welcome! I'm Jelian Grace Dela Cruz, a General Virtual Assistant with over five years of experience. Feel free to explore my portfolio, and reach out if you'd like to work together.",
} as const

export const navLinks: NavLink[] = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Experience', href: '#experience' },
  { label: 'Book Call', href: '#book' },
  { label: 'Rate', href: '#rating' },
]

export const stats: Stat[] = [
  { value: '5+', label: 'Years Experience' },
  { value: '10+', label: 'Tools Mastered' },
  { value: '100%', label: 'Reliable & Adaptable' },
]

export const highlights: Highlight[] = [
  { icon: 'Target', title: 'Organized', description: 'Keeps schedules, records, and priorities in perfect order.' },
  { icon: 'Zap', title: 'Adaptable', description: 'Quickly learns new tools and adjusts to changing needs.' },
  { icon: 'Handshake', title: 'Reliable', description: 'Consistent, dependable support you can count on daily.' },
  { icon: 'MessagesSquare', title: 'Communicative', description: 'Clear, timely communication with clients and teams.' },
]

export const services: Service[] = [
  {
    icon: 'FolderKanban',
    title: 'Administrative Support',
    category: 'Operations & Admin',
    description:
      'Data entry, document management, and day-to-day operational support to keep everything running smoothly.',
    deliverables: [
      'SOPs & digital file organization',
      'Accurate data entry & spreadsheets',
      'Daily operations & team coordination',
    ],
    tools: ['Google Workspace', 'Microsoft Office', 'Trello'],
  },
  {
    icon: 'CalendarDays',
    title: 'Calendar & Email',
    category: 'Operations & Admin',
    description:
      'Inbox management, scheduling, and appointment setting so you never miss what matters.',
    deliverables: [
      'Inbox zero & priority filtering',
      'Client appointments & estimates',
      'Meeting agendas & follow-ups',
    ],
    tools: ['Google Workspace', 'Microsoft Office', 'Zoom'],
  },
  {
    icon: 'Headphones',
    title: 'Customer Service',
    category: 'Client & Sales',
    description:
      'Responsive support via phone, email, and SMS that keeps your customers happy and loyal.',
    deliverables: [
      'Phone, email & SMS ticket replies',
      'Dispatch & technician scheduling',
      'Order updates & client retention',
    ],
    tools: ['Shopify', 'Slack', 'Zoom'],
  },
  {
    icon: 'Crosshair',
    title: 'Lead Generation',
    category: 'Client & Sales',
    description:
      'Prospecting and list building with tools like Apollo.io to fuel your sales pipeline.',
    deliverables: [
      'Targeted B2B/real estate prospecting',
      'Verified contact list building',
      'Outreach & pipeline prep',
    ],
    tools: ['Apollo.io', 'Google Workspace'],
  },
  {
    icon: 'Database',
    title: 'CRM & Data Management',
    category: 'Marketing & CRM',
    description:
      'Organized CRM workflows in HubSpot and GoHighLevel that keep your data clean and actionable.',
    deliverables: [
      'Pipeline stages & contact hygiene',
      'Lead tagging & activity tracking',
      'Automated follow-up support',
    ],
    tools: ['HubSpot CRM', 'GoHighLevel'],
  },
  {
    icon: 'Share2',
    title: 'Social Media Management',
    category: 'Marketing & CRM',
    description:
      'Content scheduling and community engagement to grow and maintain your online presence.',
    deliverables: [
      'Content calendar & post scheduling',
      'Branded Canva graphics & captions',
      'DM & comment engagement',
    ],
    tools: ['Meta Business Suite', 'Canva'],
  },
]

export const skills: string[] = [
  'Administrative Support',
  'Calendar & Email Management',
  'Customer Service',
  'Lead Generation',
  'Appointment Setting',
  'CRM & Data Management',
  'Social Media Management',
  'Executive Assistance',
  'Real Estate Support',
  'Sales & Marketing Support',
  'Team Coordination',
  'Basic Bookkeeping',
  'Communication & Time Management',
]

export const experience: ExperienceItem[] = [
  {
    period: 'May 2025 – July 2026',
    role: 'Sales Operations Manager',
    org: 'Elev8 Matrix – Frylow',
    bullets: [
      'Managed daily sales operations, recruitment, onboarding, and team training.',
      'Monitored sales performance and supported campaign execution.',
      'Coordinated with leadership to improve operational efficiency and team productivity.',
    ],
  },
  {
    period: 'July 2025 – July 2026',
    role: 'Social Media & Administrative Assistant',
    org: 'Reyes Royalty Construction · Part-Time',
    bullets: [
      'Managed social media content and customer communications.',
      'Scheduled client estimates and coordinated appointments.',
      'Provided executive administrative support and maintained project records.',
    ],
  },
  {
    period: 'May 2025 – July 2025',
    role: 'Administrative Virtual Assistant',
    org: 'Remote VA PH · Part-Time',
    bullets: [
      'Scheduled appointments and managed calendars.',
      'Responded to customer inquiries via phone, email, and SMS.',
      'Coordinated follow-ups and provided administrative support for a furniture company.',
    ],
  },
  {
    period: 'June 2022 – 2024',
    role: 'Dispatch Virtual Assistant',
    org: 'Razr Cleaning & Towing Services',
    bullets: [
      'Coordinated dispatch operations and assigned field technicians to service calls.',
      'Monitored schedules, communicated with drivers and customers, and ensured timely job completion.',
      'Provided administrative support and maintained accurate service records.',
    ],
  },
]

export const tools: string[] = [
  'HubSpot CRM',
  'GoHighLevel (GHL)',
  'Apollo.io',
  'Shopify',
  'Google Workspace',
  'Microsoft Office',
  'Meta Business Suite',
  'Canva',
  'Zoom',
  'Slack',
  'Trello',
]

export const education = {
  degree: 'Bachelor of Science in Customs Administration',
  school: 'Aklan Polytechnic College',
  period: '2011 – 2016',
} as const
