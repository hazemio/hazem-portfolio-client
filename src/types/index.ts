export interface Profile {
  id: string;
  name: string;
  role: string;
  roleTr?: string;
  bio?: string;
  bioTr?: string;
  imageUrl?: string;
  imageId?: string;
  heroImageUrl?: string;
  heroImageId?: string;
  yearsExperience?: string;
  completedProjectsLabel?: string;
  clientSatisfaction?: string;
  happyClients?: string;
  projectsCount?: number;
  footballVideoType?: 'CLOUDINARY_UPLOAD' | 'CLOUDINARY_URL' | 'YOUTUBE';
  footballVideoUrl?: string;
  footballVideoPublicId?: string;
  footballYoutubeUrl?: string;
  email?: string;
  phone?: string;
  location?: string;
  cvUrl?: string;

  // 🌙 Ramadan Theme & Countdown Settings
  ramadanThemeEnabled?: boolean;
  ramadanThemeForceEnabled?: boolean;
  ramadanThemeStartDate?: string;
  ramadanThemeEndDate?: string;
  ramadanTimerEnabled?: boolean;
  ramadanBannerText?: string;
}

export interface ProjectImage {
  id: string;
  projectId: string;
  imageUrl: string;
  imageId?: string;
  alt?: string;
  order: number;
  createdAt?: string;
}

export interface Project {
  id: string;
  title: string;
  titleTr?: string;
  description: string;
  descriptionTr?: string;
  detailedContent?: string;
  detailedContentTr?: string;
  imageUrl?: string;
  imageId?: string;
  images?: ProjectImage[];
  youtubeUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
  liveUrl?: string;
  technologies?: string[];
  tags?: string[];
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Certificate {
  id: string;
  title: string;
  titleTr?: string;
  issuer: string;
  issuerTr?: string;
  date: string;
  imageUrl?: string;
  credentialUrl?: string;
  order: number;
}

export interface SocialLink {
  icon: string;
  id: string;
  platform: string;
  url: string;
  iconName: string;
  order: number;
}

export interface Skill {
  icon?: any;
  id: string;
  name: string;
  level?: number;
  category: string;
  iconName?: string;
  order: number;
  isActive?: boolean;
}

export interface ServiceImage {
  id: string;
  serviceId: string;
  imageUrl: string;
  imageId?: string;
  order: number;
}

export interface Service {
  id: string;
  title: string;
  titleTr?: string;
  description: string;
  descriptionTr?: string;
  icon?: string;
  badge?: string;
  badgeTr?: string;
  features?: string[];
  featuresTr?: string[];
  price?: number;
  currency?: string;
  duration?: string;
  category?: string;
  technologies?: string[];
  imageUrl?: string;
  imageId?: string;
  images?: ServiceImage[];
  order: number;
  status: 'ACTIVE' | 'INACTIVE';
  isVisible?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  avatarUrl?: string;
  isActive?: boolean;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  customerId: string;
  customer?: Customer;
  serviceId?: string;
  service?: Service;
  title: string;
  description: string;
  budget?: string;
  preferredDeadline?: string;
  attachments?: string[];
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CONVERTED';
  createdAt: string;
  updatedAt?: string;
  project?: {
    id: string;
    status: string;
    agreedPrice: number;
  };
}

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  dueDate?: string;
  completedAt?: string;
  order: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderType: 'ADMIN' | 'CUSTOMER' | 'SYSTEM';
  senderName: string;
  customerId?: string;
  message: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  read: boolean;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  type: 'VODAFONE_CASH' | 'INSTAPAY' | 'BANK_TRANSFER' | 'OTHER';
  displayName: string;
  accountIdentifier: string;
  accountName?: string;
  instructions?: string;
  instructionsTr?: string;
  qrCodeUrl?: string;
  isActive: boolean;
  order: number;
}

export interface Payment {
  id: string;
  projectId: string;
  project?: {
    id: string;
    title: string;
    agreedPrice: number;
    paidAmount: number;
    currency: string;
  };
  customerId: string;
  customer?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  paymentMethodId?: string;
  paymentMethod?: PaymentMethod;
  amount: number;
  currency: string;
  status: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  receiptUrl?: string;
  receiptId?: string;
  transactionReference?: string;
  senderAccount?: string;
  notes?: string;
  rejectionReason?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  createdAt: string;
}

export interface RevisionRequest {
  id: string;
  deliveryId: string;
  notes: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
}

export interface ProjectDelivery {
  id: string;
  projectId: string;
  title: string;
  message: string;
  liveUrl?: string;
  repoUrl?: string;
  files: string[];
  finalPrice: number;
  paidAmount: number;
  remainingBalance: number;
  status: 'DELIVERY_SENT' | 'ACCEPTED' | 'REVISION_REQUESTED';
  acceptedAt?: string;
  createdAt: string;
  revisions?: RevisionRequest[];
}

export interface ProjectActivity {
  id: string;
  projectId: string;
  actorType: 'ADMIN' | 'CUSTOMER' | 'SYSTEM';
  actorName: string;
  action: string;
  details?: string;
  createdAt: string;
}

export interface ClientProject {
  id: string;
  customerId: string;
  customer?: Customer;
  serviceId?: string;
  service?: Service;
  serviceRequestId?: string;
  serviceRequest?: ServiceRequest;
  title: string;
  description?: string;
  status: 'NEW_REQUEST' | 'IN_PROGRESS' | 'REVIEW' | 'AWAITING_PAYMENT' | 'COMPLETED' | 'CANCELLED';
  agreedPrice: number;
  paidAmount: number;
  currency: string;
  paymentStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PENDING_VERIFICATION' | 'PAID';
  startDate?: string;
  deadline?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt?: string;
  milestones?: ProjectMilestone[];
  conversation?: {
    id: string;
    messages?: ChatMessage[];
  };
  payments?: Payment[];
  deliveries?: ProjectDelivery[];
  activities?: ProjectActivity[];
}

export interface Experience {
  id: string;
  title: string;
  titleTr?: string;
  company: string;
  location?: string;
  locationTr?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
  descriptionTr?: string;
  imageUrl?: string;
  imageId?: string;
  technologies?: string[];
  order: number;
}

export interface Education {
  id: string;
  title: string;
  titleTr?: string;
  institution: string;
  degree?: string;
  degreeTr?: string;
  location?: string;
  locationTr?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
  descriptionTr?: string;
  imageUrl?: string;
  imageId?: string;
  order: number;
  createdAt?: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface LinkedInPost {
  id: string;
  source?: string;
  linkedinId?: string;
  authorId?: string;
  title?: string;
  titleTr?: string;
  content?: string;
  contentTr?: string;
  text: string;
  postUrl?: string;
  linkedinUrl?: string;
  imageUrl?: string;
  imageId?: string;
  videoUrl?: string;
  publishedAt?: string;
  reactions: number;
  comments: number;
  reposts: number;
  isVisible: boolean;
  isFeatured: boolean;
  order?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface LinkedInStatus {
  isConnected: boolean;
  isExpired: boolean;
  memberId?: string;
  memberName?: string;
  memberEmail?: string;
  lastSyncAt?: string;
  syncStatus?: string;
  totalPosts: number;
  visiblePosts: number;
  hasClientCredentials: boolean;
  permissionNote?: string;
}

export interface Admin {
  id: string;
  email: string;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🌙 RAMADAN SEASONAL EXPERIENCE TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface RamadanSettings {
  id: string;
  enabled: boolean;
  forceEnabled: boolean;
  startDate?: string | null;
  endDate?: string | null;
  timezone: string;
  logoVariant: 'crescent' | 'lantern' | 'ornate' | string;
  colorPreset: 'emerald-gold' | 'navy-amber' | 'royal-midnight' | string;
  primaryColor: string;
  secondaryColor: string;
  goldColor: string;
  warmBeigeColor: string;
  lanternOrangeColor: string;
  moonSilverColor: string;

  bannerEnabled: boolean;
  bannerText: string;
  bannerTextAr?: string | null;
  bannerTextTr?: string | null;
  bannerMode: 'ticker' | 'fade' | 'slide' | 'glass' | string;
  bannerLink?: string | null;

  countdownEnabled: boolean;
  countdownTitle: string;
  countdownTitleAr?: string | null;
  countdownTargetDate?: string | null;
  countdownTimezone: string;
  countdownStyle: 'cards' | 'circular' | 'minimal' | 'glow' | string;

  backgroundEnabled: boolean;
  geometricPatternEnabled: boolean;
  geometricPatternOpacity: number;
  mosqueSilhouetteEnabled: boolean;
  cloudsEnabled: boolean;
  starsEnabled: boolean;
  firefliesEnabled: boolean;
  particlesEnabled: boolean;
  particleDensity: 'low' | 'medium' | 'high' | string;

  lanternsEnabled: boolean;
  lanternCount: number;
  lanternSpeed: 'slow' | 'gentle' | 'normal' | string;
  lanternGlowIntensity: number;

  moonEnabled: boolean;
  moonSize: 'sm' | 'md' | 'lg' | string;
  moonGlowIntensity: number;
  moonAmbientLight: boolean;

  animationsEnabled: boolean;
  reducedMotionRespect: boolean;

  verseSectionEnabled: boolean;
  verseMode: 'daily' | 'random' | 'manual' | 'auto-rotate' | string;
  verseAutoRotateSec: number;

  hadithSectionEnabled: boolean;
  hadithMode: 'daily' | 'random' | 'manual' | 'auto-rotate' | string;
  hadithAutoRotateSec: number;

  duaSectionEnabled: boolean;
  quotesSectionEnabled: boolean;

  prayerTimesEnabled: boolean;
  prayerAutoDetect: boolean;
  prayerCity: string;
  prayerCountry: string;
  prayerMethod: number;

  videosSectionEnabled: boolean;
  videosPerPage: number;
  gallerySectionEnabled: boolean;

  nasheedEnabled: boolean;
  nasheedTitle?: string | null;
  nasheedArtist?: string | null;
  nasheedSourceType: 'CLOUDINARY' | 'YOUTUBE' | 'URL' | string;
  nasheedUrl?: string | null;
  nasheedPublicId?: string | null;
  nasheedYoutubeUrl?: string | null;
  nasheedDefaultVolume: number;
}

export interface RamadanVerse {
  id: string;
  surahName: string;
  surahNameAr?: string | null;
  ayahNumber: number;
  arabicText: string;
  translation: string;
  translationTr?: string | null;
  tafsir?: string | null;
  tafsirTr?: string | null;
  audioUrl?: string | null;
  backgroundImageUrl?: string | null;
  category: string;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
}

export interface RamadanHadith {
  id: string;
  narrator: string;
  source: string;
  arabicText: string;
  translation: string;
  translationTr?: string | null;
  explanation?: string | null;
  explanationTr?: string | null;
  audioUrl?: string | null;
  backgroundImageUrl?: string | null;
  category: string;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
}

export interface RamadanDua {
  id: string;
  title: string;
  titleAr?: string | null;
  titleTr?: string | null;
  category: 'morning' | 'evening' | 'ramadan' | 'iftar' | 'night' | string;
  arabicText: string;
  transliteration?: string | null;
  translation: string;
  translationTr?: string | null;
  reference?: string | null;
  audioUrl?: string | null;
  isActive: boolean;
  order: number;
}

export interface RamadanQuote {
  id: string;
  quote: string;
  quoteAr?: string | null;
  quoteTr?: string | null;
  author?: string | null;
  category: string;
  isActive: boolean;
  order: number;
}

export interface RamadanVideo {
  id: string;
  title: string;
  titleAr?: string | null;
  titleTr?: string | null;
  description?: string | null;
  descriptionTr?: string | null;
  sourceType: 'YOUTUBE' | 'CLOUDINARY' | 'UPLOAD' | string;
  videoUrl?: string | null;
  youtubeUrl?: string | null;
  thumbnailUrl?: string | null;
  category: string;
  duration?: string | null;
  featured: boolean;
  isActive: boolean;
  order: number;
}

export interface RamadanGalleryItem {
  id: string;
  title: string;
  titleAr?: string | null;
  titleTr?: string | null;
  caption?: string | null;
  category: 'lanterns' | 'mosques' | 'ramadan-nights' | 'calligraphy' | 'other' | string;
  imageUrl: string;
  isActive: boolean;
  order: number;
}

export interface RamadanPublicPayload {
  settings: RamadanSettings;
  verses: RamadanVerse[];
  hadiths: RamadanHadith[];
  duas: RamadanDua[];
  quotes: RamadanQuote[];
  videos: RamadanVideo[];
  gallery: RamadanGalleryItem[];
}
