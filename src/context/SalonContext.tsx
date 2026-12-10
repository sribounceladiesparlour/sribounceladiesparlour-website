import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_OWNER_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  onAuthStateChanged,
  OperationType,
  signInWithPopup,
  signOut,
} from '../firebase';
import {
  INITIAL_ADS,
  INITIAL_BOOKINGS,
  INITIAL_CART,
  INITIAL_CONTENT,
  INITIAL_CUSTOMERS,
  INITIAL_GALLERY,
  INITIAL_HERO_SLIDES,
  INITIAL_MONTHLY_OFFER,
  INITIAL_PACKAGES,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_SLOT_RULES,
} from '../data/initialSalonData';
import {
  AdminAuthStatus,
  Advertisement,
  AppRoute,
  AppointmentBooking,
  BeautyPackage,
  BeautyService,
  BookedSlot,
  BookingStatus,
  BusinessSettings,
  CartItem,
  CustomerRecord,
  GalleryItem,
  HeroSlide,
  MonthlyOfferConfig,
  PaymentStatus,
  SlotRules,
  WebsiteContent,
} from '../types/salon';

interface SalonDataState {
  services: BeautyService[];
  packages: BeautyPackage[];
  monthlyOffer: MonthlyOfferConfig;
  bookings: AppointmentBooking[];
  customers: CustomerRecord[];
  bookedSlots: BookedSlot[];
  slotRules: SlotRules;
  ads: Advertisement[];
  heroSlides: HeroSlide[];
  gallery: GalleryItem[];
  content: WebsiteContent;
  settings: BusinessSettings;
}

const CART_STORAGE_KEY = 'sri_bounce_cart_v1';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

const INITIAL_DATA_STATE: SalonDataState = {
  services: INITIAL_SERVICES,
  packages: INITIAL_PACKAGES,
  monthlyOffer: INITIAL_MONTHLY_OFFER,
  bookings: [],
  customers: [],
  bookedSlots: [],
  slotRules: INITIAL_SLOT_RULES,
  ads: INITIAL_ADS,
  heroSlides: INITIAL_HERO_SLIDES,
  gallery: INITIAL_GALLERY,
  content: INITIAL_CONTENT,
  settings: INITIAL_SETTINGS,
};

interface PublicBookingInput {
  customerName: string;
  mobile: string;
  email?: string;
  notes?: string;
  date: string;
  timeSlot: string;
  items?: CartItem[];
}

interface AdminBookingInput extends PublicBookingInput {
  status?: BookingStatus;
  paymentStatus?: PaymentStatus;
}

interface FirestoreBookingReceipt {
  bookingId: string;
  servicesSummary: string;
  date: string;
  timeSlot: string;
  totalDuration: number;
  confirmedAmount: number;
  hasEnquiryItems: boolean;
  status: BookingStatus;
  updatedAt?: Timestamp;
}

export type AdminDashTabKey = 'appointments' | 'calendar' | 'slots' | 'reports';
export type AdminManageTabKey =
  | 'services'
  | 'offers'
  | 'packages'
  | 'customers'
  | 'content'
  | 'settings';

interface SalonContextValue extends SalonDataState {
  cart: CartItem[];
  route: AppRoute;
  navigate: (to: AppRoute, hashSection?: string) => void;
  adminDashTab: AdminDashTabKey;
  setAdminDashTab: (tab: AdminDashTabKey) => void;
  adminManageTab: AdminManageTabKey;
  setAdminManageTab: (tab: AdminManageTabKey) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  addServiceToCart: (service: BeautyService) => void;
  addPackageToCart: (pkg: BeautyPackage) => void;
  addMonthlyOfferToCart: () => void;
  adminAuthenticated: boolean;
  adminEmail: string | null;
  authStatus: AdminAuthStatus;
  authLoading: boolean;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  createPublicBooking: (
    input: PublicBookingInput,
  ) => Promise<{ ok: true; booking: AppointmentBooking } | { ok: false; error: string }>;
  lookupPublicBooking: (
    bookingId: string,
    mobile: string,
  ) => Promise<{ ok: true; booking: AppointmentBooking } | { ok: false; error: string }>;
  managePublicBooking: (input: {
    bookingId: string;
    mobile: string;
    action: 'reschedule' | 'cancel';
    date?: string;
    timeSlot?: string;
  }) => Promise<{ ok: true; booking: AppointmentBooking } | { ok: false; error: string }>;
  createAdminBooking: (
    input: AdminBookingInput,
  ) => Promise<{ ok: true; booking: AppointmentBooking } | { ok: false; error: string }>;
  updateBookingStatus: (id: string, status: BookingStatus) => Promise<void>;
  updateBookingPayment: (id: string, paymentStatus: PaymentStatus) => Promise<void>;
  rescheduleBooking: (id: string, date: string, timeSlot: string) => Promise<void>;
  deleteBooking: (id: string) => Promise<void>;
  upsertService: (service: BeautyService) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  toggleServiceEnabled: (id: string) => Promise<void>;
  updateMonthlyOffer: (patch: Partial<MonthlyOfferConfig>) => Promise<void>;
  upsertPackage: (pkg: BeautyPackage) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;
  updateCustomerNotes: (id: string, notes: string) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  updateSlotRules: (rules: SlotRules) => Promise<void>;
  addGalleryItem: (item: GalleryItem) => Promise<void>;
  removeGalleryItem: (id: string) => Promise<void>;
  updateContent: (patch: Partial<WebsiteContent>) => Promise<void>;
  updateSettings: (patch: Partial<BusinessSettings>) => Promise<void>;
  upsertAd: (ad: Advertisement) => Promise<void>;
  deleteAd: (id: string) => Promise<void>;
  clearPortalData: (scope: 'bookings' | 'customers' | 'all') => Promise<void>;
  restoreStarterCatalog: () => Promise<void>;
  trackAdClick: (adId: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

function parseHashRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '');
  const pathOnly = hash.split('?')[0].split('#')[0] || '/';
  const valid: AppRoute[] = [
    '/',
    '/services',
    '/offers',
    '/book',
    '/admin',
    '/admin/manage',
    '/admin/ads',
  ];
  return valid.includes(pathOnly as AppRoute) ? (pathOnly as AppRoute) : '/';
}

function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function sanitizeBookingPrefix(raw?: string): string {
  const cleaned = (raw || 'SB-2026-')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 20);
  if (!cleaned) return 'SB-2026-';
  return cleaned.endsWith('-') ? cleaned : `${cleaned}-`;
}

async function deleteAllInCollection(collectionName: string) {
  const snap = await getDocs(collection(db, collectionName));
  if (snap.empty) return;
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = writeBatch(db);
    snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

function cleanServiceForFirestore(s: BeautyService, sortOrder = 0) {
  const docObj: Record<string, unknown> = {
    id: s.id,
    name: s.name.trim().slice(0, 120),
    cat: s.cat.trim().slice(0, 80),
    desc: (s.desc.trim() || 'Personalized luxury salon care.').slice(0, 500),
    dur: Math.max(5, Math.min(600, Math.round(Number(s.dur) || 30))),
    priceNumeric: s.priceNumeric === null ? null : Math.max(0, Math.round(Number(s.priceNumeric))),
    consult: Boolean(s.consult),
    img: s.img.trim(),
    enabled: Boolean(s.enabled),
    featured: Boolean(s.featured),
    sortOrder,
  };
  return docObj;
}

function cleanPackageForFirestore(p: BeautyPackage) {
  const docObj: Record<string, unknown> = {
    id: p.id,
    price: Math.max(0, Math.round(Number(p.price) || 0)),
    title: p.title.trim().slice(0, 120),
    duration: Math.max(15, Math.min(600, Math.round(Number(p.duration) || 90))),
    validity: (p.validity.trim() || 'Confirmable Festival Dates').slice(0, 120),
    status: p.status,
    img: p.img.trim(),
    items: (p.items.length > 0 ? p.items : ['Salon Care']).slice(0, 20),
    popular: Boolean(p.popular),
  };
  if (p.badgeText && p.badgeText.trim()) {
    docObj.badgeText = p.badgeText.trim().slice(0, 60);
  }
  return docObj;
}

function cleanBookingForFirestore(
  b: AppointmentBooking,
  createdAtValue: unknown,
): Record<string, unknown> {
  const lookupKey = `${b.id}_${b.mobile}`;
  const payload: Record<string, unknown> = {
    id: b.id,
    lookupKey,
    customerName: b.customerName.trim().slice(0, 100),
    mobile: b.mobile.trim(),
    items: b.items.slice(0, 20),
    servicesSummary: (b.servicesSummary || 'Salon Care').slice(0, 400),
    date: b.date,
    timeSlot: b.timeSlot.trim().slice(0, 20),
    totalDuration: Math.max(5, Math.min(1200, Math.round(b.totalDuration || 30))),
    confirmedAmount: Math.max(0, Math.min(500000, Math.round(b.confirmedAmount || 0))),
    hasEnquiryItems: Boolean(b.hasEnquiryItems),
    paymentStatus: b.paymentStatus,
    status: b.status,
    createdAt: createdAtValue,
  };
  if (b.email && b.email.trim()) {
    payload.email = b.email.trim().slice(0, 150);
  }
  if (b.notes && b.notes.trim()) {
    payload.notes = b.notes.trim().slice(0, 400);
  }
  return payload;
}

function mapFirestoreBooking(raw: Record<string, unknown>): {
  booking: AppointmentBooking;
  rawCreatedAt: Timestamp;
} {
  const rawTs =
    raw.createdAt instanceof Timestamp
      ? raw.createdAt
      : Timestamp.fromDate(new Date(String(raw.createdAt || Date.now())));

  return {
    booking: {
      id: String(raw.id),
      customerName: String(raw.customerName),
      mobile: String(raw.mobile),
      email: typeof raw.email === 'string' ? raw.email : undefined,
      notes: typeof raw.notes === 'string' ? raw.notes : undefined,
      items: Array.isArray(raw.items) ? (raw.items as CartItem[]) : [],
      servicesSummary: String(raw.servicesSummary || ''),
      date: String(raw.date || ''),
      timeSlot: String(raw.timeSlot || ''),
      totalDuration: Number(raw.totalDuration || 0),
      confirmedAmount: Number(raw.confirmedAmount || 0),
      hasEnquiryItems: Boolean(raw.hasEnquiryItems),
      paymentStatus: (raw.paymentStatus as PaymentStatus) || 'Pay at Parlour',
      status: (raw.status as BookingStatus) || 'Pending',
      createdAt: rawTs.toDate().toISOString(),
    },
    rawCreatedAt: rawTs,
  };
}

export function SalonProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SalonDataState>(INITIAL_DATA_STATE);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [route, setRoute] = useState<AppRoute>(parseHashRoute);
  const [adminDashTab, setAdminDashTab] = useState<AdminDashTabKey>('appointments');
  const [adminManageTab, setAdminManageTab] = useState<AdminManageTabKey>('services');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus>({
    authenticated: false,
    isAuthorizedAdmin: false,
    email: null,
  });

  // Preserve exact Firestore Timestamp objects per booking ID so updates keep createdAt immutable
  const bookingTimestampsRef = useRef<Map<string, Timestamp>>(new Map());
  const seededOnceRef = useRef<boolean>(false);
  const firestoreInitializedRef = useRef<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    if (!firestoreInitializedRef.current) return;
    setCart((prev) => {
      const next = prev.filter((item) => {
        if (item.kind === 'monthly-offer' || item.id === data.monthlyOffer.id) {
          return data.monthlyOffer.active;
        }
        if (item.kind === 'package') {
          return data.packages.some((p) => p.id === item.id);
        }
        return data.services.some((s) => s.id === item.id && s.enabled);
      });
      return next.length === prev.length ? prev : next;
    });
  }, [data.services, data.packages, data.monthlyOffer.id, data.monthlyOffer.active]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const seedFirestoreIfEmpty = useCallback(async () => {
    if (seededOnceRef.current || firestoreInitializedRef.current) return;
    seededOnceRef.current = true;
    try {
      const settingsSnap = await getDoc(doc(db, 'config', 'settings'));
      if (settingsSnap.exists()) return;

      const batch = writeBatch(db);
      INITIAL_SERVICES.forEach((s, idx) => {
        batch.set(doc(db, 'services', s.id), cleanServiceForFirestore(s, idx));
      });
      INITIAL_PACKAGES.forEach((p) => {
        batch.set(doc(db, 'packages', p.id), cleanPackageForFirestore(p));
      });
      batch.set(doc(db, 'config', 'monthlyOffer'), INITIAL_MONTHLY_OFFER);
      batch.set(doc(db, 'config', 'slotRules'), INITIAL_SLOT_RULES);
      batch.set(doc(db, 'config', 'heroSlides'), { items: INITIAL_HERO_SLIDES });
      batch.set(doc(db, 'config', 'content'), INITIAL_CONTENT);
      batch.set(doc(db, 'config', 'settings'), INITIAL_SETTINGS);

      INITIAL_GALLERY.forEach((g, idx) => {
        batch.set(doc(db, 'gallery', g.id), {
          ...g,
          publicVisible: true,
          createdAt: idx,
        });
      });

      INITIAL_ADS.forEach((ad) => {
        batch.set(doc(db, 'ads', ad.id), ad);
      });

      INITIAL_CUSTOMERS.forEach((c) => {
        batch.set(doc(db, 'customers', c.id), c);
      });

      INITIAL_BOOKINGS.forEach((b) => {
        const ts = Timestamp.fromDate(new Date(b.createdAt));
        batch.set(doc(db, 'bookings', b.id), cleanBookingForFirestore(b, ts));
        batch.set(doc(db, 'bookedSlots', b.id), {
          bookingId: b.id,
          date: b.date,
          timeSlot: b.timeSlot,
          active: b.status !== 'Rejected' && b.status !== 'Cancelled',
          createdAt: ts,
        });
        batch.set(doc(db, 'bookingReceipts', `${b.id}_${b.mobile}`), {
          bookingId: b.id,
          servicesSummary: b.servicesSummary,
          date: b.date,
          timeSlot: b.timeSlot,
          totalDuration: b.totalDuration,
          confirmedAmount: b.confirmedAmount,
          hasEnquiryItems: b.hasEnquiryItems,
          status: b.status,
          updatedAt: ts,
        });
      });

      await batch.commit();
    } catch (error) {
      seededOnceRef.current = false;
      const errMsg =
        error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
      if (errMsg.includes('client is offline') || errMsg.includes('unavailable')) {
        return;
      }
      handleFirestoreError(error, OperationType.WRITE, 'seed');
    }
  }, []);

  // Auth state listener (Firebase Authentication)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAuthStatus({
          authenticated: false,
          isAuthorizedAdmin: false,
          email: null,
        });
        setData((prev) => ({ ...prev, bookings: [], customers: [] }));
        setAuthLoading(false);
        return;
      }

      const emailLower = (user.email || '').toLowerCase();
      let isAuthorizedAdmin = emailLower === ADMIN_OWNER_EMAIL && user.emailVerified;

      if (!isAuthorizedAdmin) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          if (adminDoc.exists() && user.emailVerified) {
            isAuthorizedAdmin = true;
          }
        } catch {
          isAuthorizedAdmin = false;
        }
      }

      setAuthStatus({
        authenticated: true,
        isAuthorizedAdmin,
        email: user.email || null,
      });
      setAuthLoading(false);

      if (isAuthorizedAdmin) {
        if (emailLower === ADMIN_OWNER_EMAIL) {
          void setDoc(
            doc(db, 'admins', user.uid),
            {
              uid: user.uid,
              email: emailLower,
              role: 'admin',
            },
            { merge: true },
          ).catch(() => {});
        }
        void seedFirestoreIfEmpty().catch(() => {
          // Structured Firestore errors are already logged by handleFirestoreError
        });
      }
    });

    return () => unsub();
  }, [seedFirestoreIfEmpty]);

  // Public storefront real-time listeners (strictly rule-matched queries, zero PII)
  useEffect(() => {
    const unsubs: (() => void)[] = [];

    const servicesQuery = authStatus.isAuthorizedAdmin
      ? collection(db, 'services')
      : query(collection(db, 'services'), where('enabled', '==', true));

    unsubs.push(
      onSnapshot(
        servicesQuery,
        (snap) => {
          if (snap.empty && !firestoreInitializedRef.current) return;
          const items = snap.docs
            .map((d) => d.data() as BeautyService & { sortOrder?: number })
            .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
          setData((prev) => ({ ...prev, services: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'services'),
      ),
    );

    const packagesQuery = authStatus.isAuthorizedAdmin
      ? collection(db, 'packages')
      : query(
          collection(db, 'packages'),
          where('status', 'in', ['Active', 'Upcoming', 'Sold Out', 'Expired']),
        );

    unsubs.push(
      onSnapshot(
        packagesQuery,
        (snap) => {
          if (snap.empty && !firestoreInitializedRef.current) return;
          const items = snap.docs
            .map((d) => d.data() as BeautyPackage)
            .sort((a, b) => a.price - b.price);
          setData((prev) => ({ ...prev, packages: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'packages'),
      ),
    );

    const adsQuery = authStatus.isAuthorizedAdmin
      ? collection(db, 'ads')
      : query(collection(db, 'ads'), where('status', '==', 'Active'));

    unsubs.push(
      onSnapshot(
        adsQuery,
        (snap) => {
          if (snap.empty && !firestoreInitializedRef.current) return;
          setData((prev) => ({
            ...prev,
            ads: snap.docs.map((d) => d.data() as Advertisement),
          }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'ads'),
      ),
    );

    const galleryQuery = authStatus.isAuthorizedAdmin
      ? collection(db, 'gallery')
      : query(collection(db, 'gallery'), where('publicVisible', '==', true));

    unsubs.push(
      onSnapshot(
        galleryQuery,
        (snap) => {
          if (snap.empty && !firestoreInitializedRef.current) return;
          const items = snap.docs
            .map((d) => d.data() as GalleryItem)
            .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
          setData((prev) => ({ ...prev, gallery: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'gallery'),
      ),
    );

    const bookedSlotsQuery = query(collection(db, 'bookedSlots'), where('active', '==', true));
    unsubs.push(
      onSnapshot(
        bookedSlotsQuery,
        (snap) => {
          setData((prev) => ({
            ...prev,
            bookedSlots: snap.docs.map((d) => {
              const raw = d.data() as { bookingId?: string; date: string; timeSlot: string };
              return { bookingId: raw.bookingId || d.id, date: raw.date, timeSlot: raw.timeSlot };
            }),
          }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'bookedSlots'),
      ),
    );

    const configIds = ['monthlyOffer', 'slotRules', 'heroSlides', 'content', 'settings'] as const;
    for (const cfgId of configIds) {
      unsubs.push(
        onSnapshot(
          doc(db, 'config', cfgId),
          (snap) => {
            if (!snap.exists()) {
              if (cfgId === 'settings') {
                firestoreInitializedRef.current = false;
              }
              return;
            }
            const raw = snap.data();
            if (cfgId === 'monthlyOffer') {
              setData((prev) => ({ ...prev, monthlyOffer: raw as MonthlyOfferConfig }));
            } else if (cfgId === 'slotRules') {
              setData((prev) => ({ ...prev, slotRules: raw as SlotRules }));
            } else if (cfgId === 'heroSlides') {
              const slides = Array.isArray(raw.items) ? (raw.items as HeroSlide[]) : INITIAL_HERO_SLIDES;
              setData((prev) => ({ ...prev, heroSlides: slides }));
            } else if (cfgId === 'content') {
              setData((prev) => ({ ...prev, content: raw as WebsiteContent }));
            } else if (cfgId === 'settings') {
              firestoreInitializedRef.current = true;
              setData((prev) => ({
                ...prev,
                settings: { ...INITIAL_SETTINGS, ...(raw as BusinessSettings) },
              }));
            }
          },
          (err) => handleFirestoreError(err, OperationType.GET, `config/${cfgId}`),
        ),
      );
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authStatus.isAuthorizedAdmin]);

  // Protected Admin-Only real-time listeners (bookings, customers, bookingReceipts reconciliation)
  useEffect(() => {
    if (authLoading || !authStatus.isAuthorizedAdmin) {
      return;
    }

    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        collection(db, 'bookings'),
        (snap) => {
          const tsMap = new Map<string, Timestamp>();
          const parsed = snap.docs.map((d) => {
            const mapped = mapFirestoreBooking(d.data() as Record<string, unknown>);
            tsMap.set(mapped.booking.id, mapped.rawCreatedAt);
            return mapped.booking;
          });
          parsed.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          bookingTimestampsRef.current = tsMap;
          setData((prev) => ({ ...prev, bookings: parsed }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'bookings'),
      ),
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'customers'),
        (snap) => {
          const customers = snap.docs.map((d) => d.data() as CustomerRecord);
          setData((prev) => ({ ...prev, customers }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'customers'),
      ),
    );

    // Sync guest receipt reschedule/cancel actions back into bookings & bookedSlots when admin is online
    unsubs.push(
      onSnapshot(
        collection(db, 'bookingReceipts'),
        async (snap) => {
          for (const d of snap.docs) {
            const receipt = d.data() as FirestoreBookingReceipt;
            const bSnap = await getDoc(doc(db, 'bookings', receipt.bookingId)).catch(() => null);
            if (!bSnap || !bSnap.exists()) continue;
            const rawBooking = bSnap.data() as Record<string, unknown>;
            if (
              rawBooking.status !== receipt.status ||
              rawBooking.date !== receipt.date ||
              rawBooking.timeSlot !== receipt.timeSlot
            ) {
              try {
                const batch = writeBatch(db);
                batch.set(
                  doc(db, 'bookings', receipt.bookingId),
                  {
                    ...rawBooking,
                    status: receipt.status,
                    date: receipt.date,
                    timeSlot: receipt.timeSlot,
                  },
                  { merge: true },
                );
                batch.set(
                  doc(db, 'bookedSlots', receipt.bookingId),
                  {
                    bookingId: receipt.bookingId,
                    date: receipt.date,
                    timeSlot: receipt.timeSlot,
                    active: receipt.status !== 'Rejected' && receipt.status !== 'Cancelled',
                    createdAt: rawBooking.createdAt,
                  },
                  { merge: true },
                );
                await batch.commit();
              } catch {
                // skip transient reconcile conflict
              }
            }
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'bookingReceipts'),
      ),
    );

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authLoading, authStatus.isAuthorizedAdmin]);

  const loginWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const email = (cred.user.email || '').toLowerCase();
      if (email !== ADMIN_OWNER_EMAIL || !cred.user.emailVerified) {
        const adminDoc = await getDoc(doc(db, 'admins', cred.user.uid)).catch(() => null);
        if (!adminDoc || !adminDoc.exists() || !cred.user.emailVerified) {
          return {
            ok: false,
            error: `Signed in as ${cred.user.email || 'unknown email'}, which is not authorized as salon admin (${ADMIN_OWNER_EMAIL}). Please switch to the authorized Google account.`,
          };
        }
      }
      setAuthStatus({
        authenticated: true,
        isAuthorizedAdmin: true,
        email: cred.user.email || null,
      });
      setAuthLoading(false);
      showToast(`Signed in as ${data.settings.ownerName}`);
      return { ok: true };
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        return {
          ok: false,
          error:
            'Google Sign-In popup was blocked by your browser. Allow popups for this site or click "Open in New Tab" below to sign in.',
        };
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return {
          ok: false,
          error:
            'Google Sign-In window was closed before completing login. If it closed automatically inside this preview frame, click "Open in New Tab" below.',
        };
      }
      if (code === 'auth/unauthorized-domain') {
        return {
          ok: false,
          error: `This domain (${window.location.hostname}) is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`,
        };
      }
      if (code === 'auth/network-request-failed') {
        return {
          ok: false,
          error: 'Network error while contacting Google Sign-In. Please check your connection and try again.',
        };
      }
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.';
      return { ok: false, error: msg };
    }
  };

  const logoutAdmin = async () => {
    await signOut(auth);
    setData((prev) => ({ ...prev, bookings: [], customers: [] }));
    showToast('Signed out of Admin Portal');
  };

  const navigate = (to: AppRoute, hashSection?: string) => {
    window.location.hash = `#${to}`;
    setRoute(to);
    if (hashSection) {
      window.setTimeout(() => {
        const el = document.getElementById(hashSection);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const exists = prev.some((c) => c.id === item.id);
      if (exists) return prev;
      return [...prev, item];
    });
    showToast(`Added "${item.name}" to your Booking Bag`);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const addServiceToCart = (service: BeautyService) => {
    addToCart({
      id: service.id,
      kind: 'service',
      name: service.name,
      subtitle: service.cat,
      duration: service.dur,
      priceNumeric: service.priceNumeric,
    });
  };

  const addPackageToCart = (pkg: BeautyPackage) => {
    addToCart({
      id: pkg.id,
      kind: 'package',
      name: pkg.title.includes('Christmas') ? pkg.title : `Christmas ${pkg.title}`,
      subtitle: pkg.items.join(', '),
      duration: pkg.duration,
      priceNumeric: pkg.price,
    });
  };

  const addMonthlyOfferToCart = () => {
    addToCart({
      id: data.monthlyOffer.id,
      kind: 'monthly-offer',
      name: data.monthlyOffer.title,
      subtitle: `1st Date Special (Regular ₹${data.monthlyOffer.regularPrice.toLocaleString('en-IN')})`,
      duration: 90,
      priceNumeric: data.monthlyOffer.specialPrice,
    });
  };

  const resolveAuthoritativeItems = (requestedItems: CartItem[]): CartItem[] => {
    const resolved: CartItem[] = [];
    for (const reqItem of requestedItems) {
      if (reqItem.kind === 'monthly-offer' || reqItem.id === data.monthlyOffer.id) {
        resolved.push({
          id: data.monthlyOffer.id,
          kind: 'monthly-offer',
          name: data.monthlyOffer.title,
          subtitle: `1st Date Special (Regular ₹${data.monthlyOffer.regularPrice.toLocaleString('en-IN')})`,
          duration: 90,
          priceNumeric: data.monthlyOffer.specialPrice,
        });
        continue;
      }
      const pkg = data.packages.find((p) => p.id === reqItem.id);
      if (pkg) {
        resolved.push({
          id: pkg.id,
          kind: 'package',
          name: pkg.title.includes('Christmas') ? pkg.title : `Christmas ${pkg.title}`,
          subtitle: pkg.items.join(', '),
          duration: pkg.duration,
          priceNumeric: pkg.price,
        });
        continue;
      }
      const srv = data.services.find((s) => s.id === reqItem.id && s.enabled);
      if (srv) {
        resolved.push({
          id: srv.id,
          kind: 'service',
          name: srv.name,
          subtitle: srv.cat,
          duration: srv.dur,
          priceNumeric: srv.priceNumeric,
        });
      }
    }
    return resolved;
  };

  const createPublicBooking: SalonContextValue['createPublicBooking'] = async ({
    customerName,
    mobile,
    email,
    notes,
    date,
    timeSlot,
    items,
  }) => {
    const cleanName = customerName.trim().slice(0, 100);
    const cleanMobile = mobile.trim();
    if (!cleanName) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      return {
        ok: false,
        error: 'Please enter a valid 10-digit Indian mobile number starting with 6–9.',
      };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !timeSlot.trim()) {
      return { ok: false, error: 'Please select a valid date and time slot.' };
    }

    if (data.slotRules.blockedDates.includes(date) || data.slotRules.blockedSlots.includes(timeSlot)) {
      return {
        ok: false,
        error: 'The selected date or time slot is currently blocked. Please pick another slot.',
      };
    }

    const slotCount = data.bookedSlots.filter(
      (b) => b.date === date && b.timeSlot === timeSlot,
    ).length;
    if (slotCount >= data.slotRules.capacityPerSlot) {
      return { ok: false, error: 'This time slot has reached capacity. Please choose another.' };
    }

    const usedItems = resolveAuthoritativeItems(items && items.length > 0 ? items : cart);
    if (usedItems.length === 0) {
      return { ok: false, error: 'Please select at least one valid service or package.' };
    }

    const totalDuration = usedItems.reduce((sum, i) => sum + i.duration, 0);
    const confirmedAmount = usedItems.reduce((sum, i) => sum + (i.priceNumeric ?? 0), 0);
    const hasEnquiryItems = usedItems.some((i) => i.priceNumeric === null);
    const servicesSummary = usedItems.map((i) => i.name).join(', ').slice(0, 400);

    const prefix = sanitizeBookingPrefix(data.settings.bookingIdPrefix);
    const uniqueSuffix = `${String(Date.now()).slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
    const bookingId = `${prefix}${uniqueSuffix}`;
    const lookupKey = `${bookingId}_${cleanMobile}`;

    const booking: AppointmentBooking = {
      id: bookingId,
      customerName: cleanName,
      mobile: cleanMobile,
      email: email?.trim() ? email.trim().slice(0, 150) : undefined,
      notes: notes?.trim() ? notes.trim().slice(0, 400) : undefined,
      items: usedItems,
      servicesSummary,
      date,
      timeSlot,
      totalDuration,
      confirmedAmount,
      hasEnquiryItems,
      paymentStatus: 'Pay at Parlour',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    try {
      const batch = writeBatch(db);
      const nowServerTs = serverTimestamp();

      batch.set(doc(db, 'bookings', bookingId), cleanBookingForFirestore(booking, nowServerTs));
      batch.set(doc(db, 'bookedSlots', bookingId), {
        bookingId,
        date,
        timeSlot,
        active: true,
        createdAt: nowServerTs,
      });
      batch.set(doc(db, 'bookingReceipts', lookupKey), {
        bookingId,
        servicesSummary,
        date,
        timeSlot,
        totalDuration,
        confirmedAmount,
        hasEnquiryItems,
        status: 'Pending',
        updatedAt: nowServerTs,
      });

      await batch.commit();
      return { ok: true, booking };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
    }
  };

  const lookupPublicBooking: SalonContextValue['lookupPublicBooking'] = async (
    bookingId,
    mobile,
  ) => {
    const cleanId = bookingId.trim().toUpperCase();
    const cleanMobile = mobile.trim();
    if (!cleanId || !/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      return {
        ok: false,
        error: 'Please enter a valid Booking ID and 10-digit Indian mobile number.',
      };
    }

    const lookupKey = `${cleanId}_${cleanMobile}`;
    try {
      const snap = await getDoc(doc(db, 'bookingReceipts', lookupKey));
      if (!snap.exists()) {
        return {
          ok: false,
          error: 'No booking found matching that Booking ID and mobile number.',
        };
      }
      const r = snap.data() as FirestoreBookingReceipt;
      return {
        ok: true,
        booking: {
          id: r.bookingId,
          customerName: 'Verified Guest',
          mobile: cleanMobile,
          items: [],
          servicesSummary: r.servicesSummary,
          date: r.date,
          timeSlot: r.timeSlot,
          totalDuration: r.totalDuration,
          confirmedAmount: r.confirmedAmount,
          hasEnquiryItems: r.hasEnquiryItems,
          paymentStatus: 'Pay at Parlour',
          status: r.status,
          createdAt: r.updatedAt?.toDate().toISOString() || new Date().toISOString(),
        },
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `bookingReceipts/${lookupKey}`);
    }
  };

  const managePublicBooking: SalonContextValue['managePublicBooking'] = async ({
    bookingId,
    mobile,
    action,
    date,
    timeSlot,
  }) => {
    const cleanId = bookingId.trim().toUpperCase();
    const cleanMobile = mobile.trim();
    const lookupKey = `${cleanId}_${cleanMobile}`;
    const receiptRef = doc(db, 'bookingReceipts', lookupKey);

    try {
      const snap = await getDoc(receiptRef);
      if (!snap.exists()) {
        return {
          ok: false,
          error: 'No booking found matching that Booking ID and mobile number.',
        };
      }
      const existing = snap.data() as FirestoreBookingReceipt;
      if (existing.status !== 'Pending' && existing.status !== 'Confirmed') {
        return {
          ok: false,
          error: `This booking is already ${existing.status} and cannot be modified online.`,
        };
      }

      if (action === 'cancel') {
        await updateDoc(receiptRef, {
          status: 'Cancelled',
          updatedAt: serverTimestamp(),
        });
        showToast(`Booking ${cleanId} cancelled`);
        return {
          ok: true,
          booking: {
            id: existing.bookingId,
            customerName: 'Verified Guest',
            mobile: cleanMobile,
            items: [],
            servicesSummary: existing.servicesSummary,
            date: existing.date,
            timeSlot: existing.timeSlot,
            totalDuration: existing.totalDuration,
            confirmedAmount: existing.confirmedAmount,
            hasEnquiryItems: existing.hasEnquiryItems,
            paymentStatus: 'Pay at Parlour',
            status: 'Cancelled',
            createdAt: new Date().toISOString(),
          },
        };
      }

      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !timeSlot) {
        return { ok: false, error: 'Please choose a valid new date and time slot.' };
      }
      if (data.slotRules.blockedDates.includes(date) || data.slotRules.blockedSlots.includes(timeSlot)) {
        return { ok: false, error: 'The selected reschedule date or time slot is blocked.' };
      }

      await updateDoc(receiptRef, {
        date,
        timeSlot,
        status: 'Pending',
        updatedAt: serverTimestamp(),
      });
      showToast(`Reschedule request saved for ${cleanId}`);
      return {
        ok: true,
        booking: {
          id: existing.bookingId,
          customerName: 'Verified Guest',
          mobile: cleanMobile,
          items: [],
          servicesSummary: existing.servicesSummary,
          date,
          timeSlot,
          totalDuration: existing.totalDuration,
          confirmedAmount: existing.confirmedAmount,
          hasEnquiryItems: existing.hasEnquiryItems,
          paymentStatus: 'Pay at Parlour',
          status: 'Pending',
          createdAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookingReceipts/${lookupKey}`);
    }
  };

  const upsertCustomerRecordForBooking = (
    batch: ReturnType<typeof writeBatch>,
    booking: AppointmentBooking,
  ) => {
    const existingCust = data.customers.find((c) => c.mobile === booking.mobile);
    const formattedDate = formatDisplayDate(booking.date);
    if (existingCust) {
      const updatedCust: CustomerRecord = {
        ...existingCust,
        name: booking.customerName,
        lastVisit: formattedDate,
        visits: existingCust.visits + 1,
        recordedSpend:
          booking.paymentStatus === 'Paid'
            ? existingCust.recordedSpend + booking.confirmedAmount
            : existingCust.recordedSpend,
        internalNotes: booking.notes?.trim() ? booking.notes.trim() : existingCust.internalNotes,
      };
      batch.set(doc(db, 'customers', existingCust.id), updatedCust);
    } else {
      const custId = `cust-${Date.now()}`;
      const newCust: CustomerRecord = {
        id: custId,
        name: booking.customerName,
        mobile: booking.mobile,
        lastVisit: formattedDate,
        visits: 1,
        recordedSpend: booking.paymentStatus === 'Paid' ? booking.confirmedAmount : 0,
        internalNotes: booking.notes?.trim() || 'Guest booking',
      };
      batch.set(doc(db, 'customers', custId), newCust);
    }
  };

  const createAdminBooking: SalonContextValue['createAdminBooking'] = async (input) => {
    const cleanName = input.customerName.trim().slice(0, 100);
    const cleanMobile = input.mobile.trim();
    if (!cleanName || !/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      return { ok: false, error: 'Valid customer name and 10-digit Indian mobile number required.' };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || input.timeSlot.trim().length < 4) {
      return { ok: false, error: 'Please select a valid date and time slot (e.g. 04:00 PM).' };
    }
    const resolvedItems = resolveAuthoritativeItems(input.items || []);
    const customFallbackItems: CartItem[] =
      resolvedItems.length > 0
        ? resolvedItems
        : (input.items || [])
            .filter((it) => it.name && it.name.trim().length > 0)
            .map((it) => ({
              id: it.id || `custom-${Date.now()}`,
              kind: it.kind || 'service',
              name: it.name.trim().slice(0, 120),
              subtitle: (it.subtitle || 'Walk-in').trim().slice(0, 120),
              duration: Math.max(5, Math.min(600, Math.round(Number(it.duration) || 45))),
              priceNumeric:
                it.priceNumeric === null ? null : Math.max(0, Math.round(Number(it.priceNumeric) || 0)),
            }));
    const usedItems = customFallbackItems;
    if (usedItems.length === 0) {
      return { ok: false, error: 'Please select or enter a valid service or package.' };
    }

    const totalDuration = usedItems.reduce((sum, i) => sum + i.duration, 0);
    const confirmedAmount = usedItems.reduce((sum, i) => sum + (i.priceNumeric ?? 0), 0);
    const hasEnquiryItems = usedItems.some((i) => i.priceNumeric === null);
    const servicesSummary = usedItems.map((i) => i.name).join(', ').slice(0, 400);
    const prefix = sanitizeBookingPrefix(data.settings.bookingIdPrefix);
    const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const prefixRegex = new RegExp(`^${escapedPrefix}(\\d+)$`);
    const baseNum = Math.max(0, Math.round(Number(data.settings.bookingIdStartNumber ?? 105)) - 1);
    const maxNum = data.bookings.reduce((max, b) => {
      const m = b.id.match(prefixRegex);
      return m ? Math.max(max, Number(m[1])) : max;
    }, baseNum);
    const bookingId = `${prefix}${maxNum + 1}`;
    const status = input.status || 'Confirmed';
    const paymentStatus = input.paymentStatus || 'Pay at Parlour';
    const nowTs = Timestamp.now();

    const booking: AppointmentBooking = {
      id: bookingId,
      customerName: cleanName,
      mobile: cleanMobile,
      email: input.email?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      items: usedItems,
      servicesSummary,
      date: input.date,
      timeSlot: input.timeSlot,
      totalDuration,
      confirmedAmount,
      hasEnquiryItems,
      paymentStatus,
      status,
      createdAt: nowTs.toDate().toISOString(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'bookings', bookingId), cleanBookingForFirestore(booking, nowTs));
      batch.set(doc(db, 'bookedSlots', bookingId), {
        bookingId,
        date: booking.date,
        timeSlot: booking.timeSlot,
        active: status !== 'Rejected' && status !== 'Cancelled',
        createdAt: nowTs,
      });
      batch.set(doc(db, 'bookingReceipts', `${bookingId}_${cleanMobile}`), {
        bookingId,
        servicesSummary,
        date: booking.date,
        timeSlot: booking.timeSlot,
        totalDuration,
        confirmedAmount,
        hasEnquiryItems,
        status,
        updatedAt: nowTs,
      });
      upsertCustomerRecordForBooking(batch, booking);
      await batch.commit();
      showToast('Walk-in / phone appointment added');
      return { ok: true, booking };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
    }
  };

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    const target = data.bookings.find((b) => b.id === id);
    if (!target) return;
    const rawTs =
      bookingTimestampsRef.current.get(id) || Timestamp.fromDate(new Date(target.createdAt));

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'bookings', id), cleanBookingForFirestore({ ...target, status }, rawTs));
      batch.set(doc(db, 'bookedSlots', id), {
        bookingId: id,
        date: target.date,
        timeSlot: target.timeSlot,
        active: status !== 'Rejected' && status !== 'Cancelled',
        createdAt: rawTs,
      });
      batch.set(doc(db, 'bookingReceipts', `${id}_${target.mobile}`), {
        bookingId: id,
        servicesSummary: target.servicesSummary,
        date: target.date,
        timeSlot: target.timeSlot,
        totalDuration: target.totalDuration,
        confirmedAmount: target.confirmedAmount,
        hasEnquiryItems: target.hasEnquiryItems,
        status,
        updatedAt: Timestamp.now(),
      });
      await batch.commit();
      showToast(`Booking ${id} marked as ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const updateBookingPayment = async (id: string, paymentStatus: PaymentStatus) => {
    const target = data.bookings.find((b) => b.id === id);
    if (!target) return;
    const rawTs =
      bookingTimestampsRef.current.get(id) || Timestamp.fromDate(new Date(target.createdAt));

    try {
      const batch = writeBatch(db);
      batch.set(
        doc(db, 'bookings', id),
        cleanBookingForFirestore({ ...target, paymentStatus }, rawTs),
      );
      if (target.paymentStatus !== 'Paid' && paymentStatus === 'Paid') {
        const cust = data.customers.find((c) => c.mobile === target.mobile);
        if (cust) {
          batch.set(doc(db, 'customers', cust.id), {
            ...cust,
            recordedSpend: cust.recordedSpend + target.confirmedAmount,
          });
        }
      }
      await batch.commit();
      showToast(`Payment status updated for ${id}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const rescheduleBooking = async (id: string, date: string, timeSlot: string) => {
    const target = data.bookings.find((b) => b.id === id);
    if (!target) return;
    const rawTs =
      bookingTimestampsRef.current.get(id) || Timestamp.fromDate(new Date(target.createdAt));

    try {
      const batch = writeBatch(db);
      batch.set(
        doc(db, 'bookings', id),
        cleanBookingForFirestore({ ...target, date, timeSlot, status: 'Pending' }, rawTs),
      );
      batch.set(doc(db, 'bookedSlots', id), {
        bookingId: id,
        date,
        timeSlot,
        active: true,
        createdAt: rawTs,
      });
      batch.set(doc(db, 'bookingReceipts', `${id}_${target.mobile}`), {
        bookingId: id,
        servicesSummary: target.servicesSummary,
        date,
        timeSlot,
        totalDuration: target.totalDuration,
        confirmedAmount: target.confirmedAmount,
        hasEnquiryItems: target.hasEnquiryItems,
        status: 'Pending',
        updatedAt: Timestamp.now(),
      });
      await batch.commit();
      showToast(`Reschedule request saved for ${id}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const deleteBooking = async (id: string) => {
    const target = data.bookings.find((b) => b.id === id);
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'bookings', id));
      batch.delete(doc(db, 'bookedSlots', id));
      if (target?.mobile) {
        batch.delete(doc(db, 'bookingReceipts', `${id}_${target.mobile}`));
      }
      await batch.commit();
      showToast(`Deleted appointment ${id}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bookings/${id}`);
    }
  };

  const upsertService = async (service: BeautyService) => {
    try {
      await setDoc(doc(db, 'services', service.id), cleanServiceForFirestore(service, 0));
      showToast(`Saved service "${service.name}"`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `services/${service.id}`);
    }
  };

  const deleteService = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'services', id));
      showToast('Service deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
    }
  };

  const toggleServiceEnabled = async (id: string) => {
    const target = data.services.find((s) => s.id === id);
    if (!target) return;
    await upsertService({ ...target, enabled: !target.enabled });
  };

  const updateMonthlyOffer = async (patch: Partial<MonthlyOfferConfig>) => {
    const next = { ...data.monthlyOffer, ...patch };
    try {
      await setDoc(doc(db, 'config', 'monthlyOffer'), next);
      showToast('Monthly Special Offer rules updated');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/monthlyOffer');
    }
  };

  const upsertPackage = async (pkg: BeautyPackage) => {
    try {
      await setDoc(doc(db, 'packages', pkg.id), cleanPackageForFirestore(pkg));
      showToast(`Saved package "${pkg.title}"`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `packages/${pkg.id}`);
    }
  };

  const deletePackage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'packages', id));
      showToast('Package deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `packages/${id}`);
    }
  };

  const updateCustomerNotes = async (id: string, internalNotes: string) => {
    const target = data.customers.find((c) => c.id === id);
    if (!target) return;
    try {
      await setDoc(doc(db, 'customers', id), {
        ...target,
        internalNotes: internalNotes.trim().slice(0, 500),
      });
      showToast('Customer notes updated');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `customers/${id}`);
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'customers', id));
      showToast('Customer record deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `customers/${id}`);
    }
  };

  const updateSlotRules = async (slotRules: SlotRules) => {
    try {
      await setDoc(doc(db, 'config', 'slotRules'), slotRules);
      showToast('Slot & capacity rules saved');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/slotRules');
    }
  };

  const addGalleryItem = async (item: GalleryItem) => {
    try {
      await setDoc(doc(db, 'gallery', item.id), {
        id: item.id,
        img: item.img,
        title: item.title.trim().slice(0, 120) || 'Parlour Showcase',
        category: item.category.trim().slice(0, 80) || 'Parlour Showcase',
        publicVisible: true,
        createdAt: Date.now(),
      });
      showToast('Media added to website gallery');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `gallery/${item.id}`);
    }
  };

  const removeGalleryItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gallery', id));
      showToast('Media removed from gallery');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
    }
  };

  const updateContent = async (patch: Partial<WebsiteContent>) => {
    const next = { ...data.content, ...patch };
    try {
      await setDoc(doc(db, 'config', 'content'), next);
      showToast('Website content published');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/content');
    }
  };

  const updateSettings = async (patch: Partial<BusinessSettings>) => {
    const sanitizedPatch = { ...patch };
    if (typeof sanitizedPatch.bookingIdPrefix === 'string') {
      sanitizedPatch.bookingIdPrefix = sanitizeBookingPrefix(sanitizedPatch.bookingIdPrefix);
    }
    if (sanitizedPatch.bookingIdStartNumber !== undefined) {
      sanitizedPatch.bookingIdStartNumber = Math.max(
        1,
        Math.round(Number(sanitizedPatch.bookingIdStartNumber) || 1),
      );
    }
    const next = { ...data.settings, ...sanitizedPatch };
    try {
      await setDoc(doc(db, 'config', 'settings'), next);
      showToast('Business settings saved & published');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/settings');
    }
  };

  const upsertAd = async (ad: Advertisement) => {
    try {
      await setDoc(doc(db, 'ads', ad.id), ad);
      showToast(`Advertisement "${ad.name}" saved`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `ads/${ad.id}`);
    }
  };

  const deleteAd = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'ads', id));
      showToast('Advertisement deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `ads/${id}`);
    }
  };

  const clearPortalData = async (scope: 'bookings' | 'customers' | 'all') => {
    try {
      if (scope === 'bookings' || scope === 'all') {
        await deleteAllInCollection('bookings');
        await deleteAllInCollection('bookedSlots');
        await deleteAllInCollection('bookingReceipts');
      }
      if (scope === 'customers' || scope === 'all') {
        await deleteAllInCollection('customers');
      }
      if (scope === 'all') {
        await deleteAllInCollection('services');
        await deleteAllInCollection('packages');
        await deleteAllInCollection('ads');
        await deleteAllInCollection('gallery');
        await setDoc(doc(db, 'config', 'monthlyOffer'), {
          ...data.monthlyOffer,
          usedSlots: 0,
        });
        await setDoc(doc(db, 'config', 'slotRules'), {
          ...data.slotRules,
          blockedDates: [],
          blockedSlots: [],
        });
        clearCart();
      }
      showToast(
        scope === 'all'
          ? 'All appointments, customers, services, packages, gallery & ads removed'
          : scope === 'bookings'
            ? 'All appointments & booked slots cleared'
            : 'All customer records cleared',
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, scope);
    }
  };

  const restoreStarterCatalog = async () => {
    try {
      const batch = writeBatch(db);
      INITIAL_SERVICES.forEach((s, idx) => {
        batch.set(doc(db, 'services', s.id), cleanServiceForFirestore(s, idx));
      });
      INITIAL_PACKAGES.forEach((p) => {
        batch.set(doc(db, 'packages', p.id), cleanPackageForFirestore(p));
      });
      INITIAL_GALLERY.forEach((g, idx) => {
        batch.set(doc(db, 'gallery', g.id), {
          ...g,
          publicVisible: true,
          createdAt: idx,
        });
      });
      INITIAL_ADS.forEach((ad) => {
        batch.set(doc(db, 'ads', ad.id), ad);
      });
      await batch.commit();
      showToast('Starter services, packages, gallery & ads restored');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'restoreStarterCatalog');
    }
  };

  const trackAdClick = (adId: string) => {
    setData((prev) => ({
      ...prev,
      ads: prev.ads.map((a) => (a.id === adId ? { ...a, clicks: a.clicks + 1 } : a)),
    }));
    void updateDoc(doc(db, 'ads', adId), { clicks: increment(1) }).catch(() => {});
  };

  return (
    <SalonContext.Provider
      value={{
        ...data,
        cart,
        route,
        navigate,
        adminDashTab,
        setAdminDashTab,
        adminManageTab,
        setAdminManageTab,
        addToCart,
        removeFromCart,
        clearCart,
        addServiceToCart,
        addPackageToCart,
        addMonthlyOfferToCart,
        adminAuthenticated: authStatus.isAuthorizedAdmin,
        adminEmail: authStatus.email,
        authStatus,
        authLoading,
        loginWithGoogle,
        logoutAdmin,
        createPublicBooking,
        lookupPublicBooking,
        managePublicBooking,
        createAdminBooking,
        updateBookingStatus,
        updateBookingPayment,
        rescheduleBooking,
        deleteBooking,
        upsertService,
        deleteService,
        toggleServiceEnabled,
        updateMonthlyOffer,
        upsertPackage,
        deletePackage,
        updateCustomerNotes,
        deleteCustomer,
        updateSlotRules,
        addGalleryItem,
        removeGalleryItem,
        updateContent,
        updateSettings,
        upsertAd,
        deleteAd,
        clearPortalData,
        restoreStarterCatalog,
        trackAdClick,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
