export type AppRoute =
  | '/'
  | '/services'
  | '/offers'
  | '/book'
  | '/admin'
  | '/admin/manage'
  | '/admin/ads';

export interface BeautyService {
  id: string;
  name: string;
  cat: string;
  desc: string;
  dur: number; // minutes
  priceNumeric: number | null; // null = Price on Enquiry
  consult: boolean;
  img: string;
  enabled: boolean;
  featured?: boolean;
}

export type PackageState = 'Active' | 'Upcoming' | 'Sold Out' | 'Expired';

export interface BeautyPackage {
  id: string;
  price: number;
  title: string;
  duration: number; // minutes
  validity: string;
  status: PackageState;
  img: string;
  items: string[];
  popular?: boolean;
  badgeText?: string;
}

export interface MonthlyOfferConfig {
  id: string;
  title: string;
  regularPrice: number;
  specialPrice: number;
  discountLabel: string;
  maxSlots: number;
  usedSlots: number;
  active: boolean;
  terms: string;
  posterImg: string;
  scheduleNote: string;
}

export interface CartItem {
  id: string;
  kind: 'service' | 'package' | 'monthly-offer';
  name: string;
  subtitle: string;
  duration: number;
  priceNumeric: number | null;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Rejected' | 'No Show' | 'Cancelled';
export type PaymentStatus = 'Pay at Parlour' | 'Paid';

export interface AppointmentBooking {
  id: string;
  customerName: string;
  mobile: string;
  email?: string;
  notes?: string;
  items: CartItem[];
  servicesSummary: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g., "11:00 AM"
  totalDuration: number;
  confirmedAmount: number;
  hasEnquiryItems: boolean;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  createdAt: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  mobile: string;
  lastVisit: string;
  visits: number;
  recordedSpend: number;
  internalNotes: string;
}

export interface SlotRules {
  openingClosingHours: string;
  slotIntervalMinutes: 15 | 30 | 60;
  weeklyHoliday: string;
  capacityPerSlot: number;
  breakTimings: string;
  blockedDates: string[];
  blockedSlots: string[];
}

export type AdStatus = 'Active' | 'Scheduled' | 'Expired';

export interface Advertisement {
  id: string;
  name: string;
  campaign: string;
  type: string;
  format: string;
  placement: string;
  ctaText: string;
  ctaRoute: AppRoute;
  schedule: string;
  status: AdStatus;
  impressions: number;
  clicks: number;
  attributedBookings: number;
  desktopPoster: string;
  mobilePoster: string;
  headline: string;
  subcopy: string;
}

export interface HeroSlide {
  id: string;
  img: string;
  tag: string;
  title: string;
  sub: string;
}

export interface GalleryItem {
  id: string;
  img: string;
  title: string;
  category: string;
  publicVisible?: boolean;
  createdAt?: number;
}

export interface WebsiteContent {
  welcomeHeadline: string;
  primaryTagline: string;
  heroDescription: string;
  promoBannerTitle: string;
  promoBannerBody: string;
  promoBannerTag: string;
  announcementText: string;
}

export interface BusinessSettings {
  businessName: string;
  shortName: string;
  subtitle: string;
  ownerName: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  workingHours: string;
  currencyTimezone: string;
  instagramHandle: string;
  instagramUrl: string;
  bookingIdPrefix?: string;
  bookingIdStartNumber?: number;
}

export interface BookedSlot {
  bookingId?: string;
  date: string;
  timeSlot: string;
}

export interface AdminAuthStatus {
  authenticated: boolean;
  isAuthorizedAdmin: boolean;
  email: string | null;
}


