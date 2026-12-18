import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DEMO_REPORTS } from '../data/labData';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { lookupPatientReport, type BookedAppointment } from '../utils/labLogic';
import {
  ALLOWED_BRANCHES,
  NOTIFICATION_CHANNELS,
  sanitizeAppointmentForFirestore,
  sanitizeLabReportForFirestore,
  sanitizeNotificationPreferenceForFirestore,
  sanitizePatientProfileCreate,
  validateNotificationPreferenceInput,
  validateProfileUpdateInput,
  type NotificationChannel,
  type NotificationPreferenceInput,
  type PatientNotificationPreference,
  type PatientProfileData,
  type PatientProfileUpdateInput,
  type PreferredBranchOption,
  type StoredPatientAppointment,
  type StoredPatientReport,
} from '../utils/patientPortalLogic';

interface PatientAuthContextValue {
  user: User | null;
  authReady: boolean;
  profile: PatientProfileData | null;
  reports: StoredPatientReport[];
  appointments: StoredPatientAppointment[];
  notificationPrefs: PatientNotificationPreference | null;
  loadingData: boolean;
  signingIn: boolean;
  authError: string | null;
  syncError: string | null;
  clearErrors: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutPatient: () => Promise<void>;
  updatePatientProfile: (
    input: PatientProfileUpdateInput
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  saveNotificationPreferences: (
    input: NotificationPreferenceInput
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  linkReceiptReport: (
    patientId: string,
    mobile: string
  ) => Promise<{ ok: true; reportId: string } | { ok: false; error: string }>;
  saveAppointmentToPortal: (booking: BookedAppointment) => Promise<void>;
  cancelPortalAppointment: (bookingRef: string) => Promise<void>;
}

const PatientAuthContext = createContext<PatientAuthContextValue | null>(null);

function extractTimestampMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function formatReadableError(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('Quota exceeded')) {
    return 'Daily database read/write quota reached. Please try again tomorrow.';
  }
  if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
    return 'Sign-in window was closed before completing login. Please try again.';
  }
  if (msg.includes('popup-blocked')) {
    return 'Browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
  }
  if (msg.includes('unauthorized-domain')) {
    return 'This hosting domain is not yet authorized for Google Sign-In. Add your GitHub Pages domain under Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (msg.includes('Missing or insufficient permissions')) {
    return 'Access verification failed. Please sign in with a verified Google account.';
  }
  return fallback;
}

export function PatientAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<PatientProfileData | null>(null);
  const [reports, setReports] = useState<StoredPatientReport[]>([]);
  const [appointments, setAppointments] = useState<StoredPatientAppointment[]>([]);
  const [notificationPrefs, setNotificationPrefs] =
    useState<PatientNotificationPreference | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const seededUidRef = useRef<string | null>(null);

  const clearErrors = useCallback(() => {
    setAuthError(null);
    setSyncError(null);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setReports([]);
        setAppointments([]);
        setNotificationPrefs(null);
        setLoadingData(false);
        seededUidRef.current = null;
      }
    });
    return () => unsubscribe();
  }, []);

  // Bootstrap patient profile + starter lab reports and subscribe to live collections
  useEffect(() => {
    if (!authReady || !user) return;

    if (!user.emailVerified) {
      setAuthError('Please use a verified Google account email to access private clinical records.');
      return;
    }

    let cancelled = false;
    let unsubProfile: (() => void) | null = null;
    let unsubReports: (() => void) | null = null;
    let unsubAppointments: (() => void) | null = null;
    let unsubNotifications: (() => void) | null = null;

    const uid = user.uid;
    const profilePath = `patients/${uid}`;
    const reportsPath = `patients/${uid}/reports`;
    const appointmentsPath = `patients/${uid}/appointments`;
    const notificationPrefPath = `patients/${uid}/preferences/notifications`;

    const initPatientSpace = async () => {
      setLoadingData(true);
      setSyncError(null);

      try {
        const profileRef = doc(db, 'patients', uid);
        let profileSnap;
        try {
          profileSnap = await getDoc(profileRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, profilePath);
        }

        if (!profileSnap.exists()) {
          const initialProfile = sanitizePatientProfileCreate(
            uid,
            user.displayName,
            user.email
          );
          try {
            await setDoc(profileRef, {
              ...initialProfile,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, profilePath);
          }
        }

        // Seed starter lab reports once if the patient has no reports yet
        if (seededUidRef.current !== uid) {
          seededUidRef.current = uid;
          const reportsQuery = query(
            collection(db, 'patients', uid, 'reports'),
            where('ownerUid', '==', uid)
          );
          let existingReportsSnap;
          try {
            existingReportsSnap = await getDocs(reportsQuery);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, reportsPath);
          }

          if (existingReportsSnap.empty) {
            const patientDisplayName = user.displayName?.trim() || 'Registered Patient';
            for (const demo of DEMO_REPORTS) {
              const sanitized = sanitizeLabReportForFirestore(uid, demo, patientDisplayName);
              const reportDocPath = `${reportsPath}/${sanitized.patientId}`;
              try {
                await setDoc(doc(db, 'patients', uid, 'reports', sanitized.patientId), {
                  ...sanitized,
                  createdAt: serverTimestamp(),
                });
              } catch (err) {
                handleFirestoreError(err, OperationType.CREATE, reportDocPath);
              }
            }
          }
        }

        if (cancelled) return;

        // Subscribe to Profile
        unsubProfile = onSnapshot(
          profileRef,
          (snap) => {
            if (!snap.exists()) return;
            const data = snap.data();
            const branch: PreferredBranchOption = ALLOWED_BRANCHES.includes(
              data.preferredBranch as PreferredBranchOption
            )
              ? (data.preferredBranch as PreferredBranchOption)
              : ALLOWED_BRANCHES[0];

            setProfile({
              uid: String(data.uid || uid),
              fullName: String(data.fullName || user.displayName || 'Registered Patient'),
              email: String(data.email || user.email || ''),
              phone: String(data.phone || ''),
              ageGender: String(data.ageGender || ''),
              preferredBranch: branch,
              patientCode: String(data.patientCode || ''),
            });
          },
          (err) => {
            setSyncError(formatReadableError(err, 'Unable to load patient profile.'));
            handleFirestoreError(err, OperationType.GET, profilePath);
          }
        );

        // Subscribe to Reports (ownerUid query satisfies hardened list rule)
        const reportsQuery = query(
          collection(db, 'patients', uid, 'reports'),
          where('ownerUid', '==', uid)
        );
        unsubReports = onSnapshot(
          reportsQuery,
          (snap) => {
            const items: StoredPatientReport[] = snap.docs
              .map((d): StoredPatientReport => {
                const data = d.data();
                return {
                  ownerUid: String(data.ownerUid || uid),
                  patientId: String(data.patientId || d.id),
                  mobile: '',
                  patientName: String(data.patientName || ''),
                  ageGender: String(data.ageGender || ''),
                  panelName: String(data.panelName || ''),
                  referredBy: String(data.referredBy || ''),
                  collectedAt: String(data.collectedAt || ''),
                  reportedAt: String(data.reportedAt || ''),
                  status:
                    data.status === 'Sample Processing' ? 'Sample Processing' : 'Report Ready',
                  pathologist: String(data.pathologist || ''),
                  summaryNote: String(data.summaryNote || ''),
                  biomarkers: Array.isArray(data.biomarkers) ? data.biomarkers : [],
                  createdAtMs: extractTimestampMs(data.createdAt),
                };
              })
              .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
            setReports(items);
          },
          (err) => {
            setSyncError(formatReadableError(err, 'Unable to sync patient reports.'));
            handleFirestoreError(err, OperationType.LIST, reportsPath);
          }
        );

        // Subscribe to Appointments (ownerUid query satisfies hardened list rule)
        const appointmentsQuery = query(
          collection(db, 'patients', uid, 'appointments'),
          where('ownerUid', '==', uid)
        );
        unsubAppointments = onSnapshot(
          appointmentsQuery,
          (snap) => {
            const items: StoredPatientAppointment[] = snap.docs
              .map((d): StoredPatientAppointment => {
                const data = d.data();
                const createdAtMs = extractTimestampMs(data.createdAt);
                return {
                  ownerUid: String(data.ownerUid || uid),
                  bookingRef: String(data.bookingRef || d.id),
                  fullName: String(data.fullName || ''),
                  phone: String(data.phone || ''),
                  email: String(data.email || ''),
                  preferredBranch: String(data.preferredBranch || ''),
                  preferredDate: String(data.preferredDate || ''),
                  preferredTime: String(data.preferredTime || ''),
                  selectedTest: String(data.selectedTest || ''),
                  homeCollection: Boolean(data.homeCollection),
                  address: String(data.address || ''),
                  notes: String(data.notes || ''),
                  status: data.status === 'Cancelled' ? 'Cancelled' : 'Scheduled',
                  createdAt: createdAtMs ? new Date(createdAtMs).toISOString() : '',
                  createdAtMs,
                };
              })
              .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
            setAppointments(items);
            setLoadingData(false);
          },
          (err) => {
            setSyncError(formatReadableError(err, 'Unable to sync scheduled appointments.'));
            setLoadingData(false);
            handleFirestoreError(err, OperationType.LIST, appointmentsPath);
          }
        );

        // Subscribe to Report Notification Preferences
        const notificationPrefRef = doc(db, 'patients', uid, 'preferences', 'notifications');
        unsubNotifications = onSnapshot(
          notificationPrefRef,
          (snap) => {
            if (!snap.exists()) {
              setNotificationPrefs({
                ownerUid: uid,
                enabled: false,
                channel: 'email',
                email: user.email || '',
                phone: '',
              });
              return;
            }
            const data = snap.data();
            const channel: NotificationChannel = NOTIFICATION_CHANNELS.includes(
              data.channel as NotificationChannel
            )
              ? (data.channel as NotificationChannel)
              : 'email';
            setNotificationPrefs({
              ownerUid: String(data.ownerUid || uid),
              enabled: Boolean(data.enabled),
              channel,
              email: String(data.email || user.email || ''),
              phone: String(data.phone || ''),
            });
          },
          (err) => {
            setSyncError(formatReadableError(err, 'Unable to load notification preferences.'));
            handleFirestoreError(err, OperationType.GET, notificationPrefPath);
          }
        );
      } catch (err) {
        if (!cancelled) {
          setSyncError(formatReadableError(err, 'Unable to initialize your patient portal.'));
          setLoadingData(false);
        }
      }
    };

    void initPatientSpace();

    return () => {
      cancelled = true;
      unsubProfile?.();
      unsubReports?.();
      unsubAppointments?.();
      unsubNotifications?.();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    setSyncError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatReadableError(err, 'Google sign-in failed. Please try again.'));
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutPatient = useCallback(async () => {
    setAuthError(null);
    setSyncError(null);
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(formatReadableError(err, 'Unable to sign out right now.'));
    }
  }, []);

  const updatePatientProfile = useCallback(
    async (
      input: PatientProfileUpdateInput
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!user) {
        return { ok: false, error: 'Please sign in to update your profile.' };
      }
      const validation = validateProfileUpdateInput(input);
      if (!validation.ok) {
        return validation;
      }

      const path = `patients/${user.uid}`;
      try {
        await updateDoc(doc(db, 'patients', user.uid), {
          fullName: validation.sanitized.fullName,
          phone: validation.sanitized.phone,
          ageGender: validation.sanitized.ageGender,
          preferredBranch: validation.sanitized.preferredBranch,
          updatedAt: serverTimestamp(),
        });
        return { ok: true };
      } catch (err) {
        setSyncError(formatReadableError(err, 'Could not update profile.'));
        try {
          handleFirestoreError(err, OperationType.UPDATE, path);
        } catch {
          return { ok: false, error: formatReadableError(err, 'Could not update profile.') };
        }
      }
    },
    [user]
  );

  const saveNotificationPreferences = useCallback(
    async (
      input: NotificationPreferenceInput
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!user || !user.emailVerified) {
        return { ok: false, error: 'Please sign in with a verified Google account to manage alerts.' };
      }
      const validation = validateNotificationPreferenceInput(input);
      if (!validation.ok) {
        return validation;
      }

      const sanitized = sanitizeNotificationPreferenceForFirestore(user.uid, validation.sanitized);
      const prefPath = `patients/${user.uid}/preferences/notifications`;
      const prefRef = doc(db, 'patients', user.uid, 'preferences', 'notifications');

      try {
        const existingSnap = await getDoc(prefRef);
        if (!existingSnap.exists()) {
          await setDoc(prefRef, {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(prefRef, {
            enabled: sanitized.enabled,
            channel: sanitized.channel,
            email: sanitized.email,
            phone: sanitized.phone,
            updatedAt: serverTimestamp(),
          });
        }
        return { ok: true };
      } catch (err) {
        const readable = formatReadableError(err, 'Could not save notification preferences.');
        setSyncError(readable);
        try {
          handleFirestoreError(err, OperationType.WRITE, prefPath);
        } catch {
          return { ok: false, error: readable };
        }
      }
    },
    [user]
  );

  const linkReceiptReport = useCallback(
    async (
      patientId: string,
      mobile: string
    ): Promise<{ ok: true; reportId: string } | { ok: false; error: string }> => {
      if (!user) {
        return { ok: false, error: 'Please sign in first to link a lab receipt.' };
      }
      const res = lookupPatientReport(DEMO_REPORTS, patientId, mobile);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }

      const sanitized = sanitizeLabReportForFirestore(
        user.uid,
        res.report,
        profile?.fullName || user.displayName || res.report.patientName
      );
      const reportPath = `patients/${user.uid}/reports/${sanitized.patientId}`;

      try {
        const ref = doc(db, 'patients', user.uid, 'reports', sanitized.patientId);
        const existingSnap = await getDoc(ref);
        if (!existingSnap.exists()) {
          await setDoc(ref, {
            ...sanitized,
            createdAt: serverTimestamp(),
          });
        }
        return { ok: true, reportId: sanitized.patientId };
      } catch (err) {
        const readable = formatReadableError(err, 'Could not link lab report.');
        setSyncError(readable);
        try {
          handleFirestoreError(err, OperationType.WRITE, reportPath);
        } catch {
          return { ok: false, error: readable };
        }
      }
    },
    [profile?.fullName, user]
  );

  const saveAppointmentToPortal = useCallback(
    async (booking: BookedAppointment): Promise<void> => {
      if (!user || !user.emailVerified) return;
      const sanitized = sanitizeAppointmentForFirestore(user.uid, booking);
      const path = `patients/${user.uid}/appointments/${sanitized.bookingRef}`;
      try {
        await setDoc(doc(db, 'patients', user.uid, 'appointments', sanitized.bookingRef), {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        setSyncError(formatReadableError(err, 'Appointment booked locally, but cloud sync failed.'));
        try {
          handleFirestoreError(err, OperationType.CREATE, path);
        } catch {
          // surfaced cleanly via syncError banner
        }
      }
    },
    [user]
  );

  const cancelPortalAppointment = useCallback(
    async (bookingRef: string): Promise<void> => {
      if (!user || !user.emailVerified) return;
      const path = `patients/${user.uid}/appointments/${bookingRef}`;
      try {
        await updateDoc(doc(db, 'patients', user.uid, 'appointments', bookingRef), {
          status: 'Cancelled',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        setSyncError(formatReadableError(err, 'Unable to cancel appointment in cloud portal.'));
        try {
          handleFirestoreError(err, OperationType.UPDATE, path);
        } catch {
          // surfaced via syncError banner
        }
      }
    },
    [user]
  );

  return (
    <PatientAuthContext.Provider
      value={{
        user,
        authReady,
        profile,
        reports,
        appointments,
        notificationPrefs,
        loadingData,
        signingIn,
        authError,
        syncError,
        clearErrors,
        signInWithGoogle,
        signOutPatient,
        updatePatientProfile,
        saveNotificationPreferences,
        linkReceiptReport,
        saveAppointmentToPortal,
        cancelPortalAppointment,
      }}
    >
      {children}
    </PatientAuthContext.Provider>
  );
}

export function usePatientAuth(): PatientAuthContextValue {
  const ctx = useContext(PatientAuthContext);
  if (!ctx) {
    throw new Error('usePatientAuth must be used within a PatientAuthProvider');
  }
  return ctx;
}
