import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEMO_APPOINTMENTS,
  DEMO_CARE_NOTES,
  DEMO_CARE_PLANS,
  DEMO_KICKS,
  DEMO_VITALS,
} from '../data/pregnancyEducation';
import type {
  Appointment,
  AppointmentStatus,
  CareNote,
  CareNoteCategory,
  CarePlan,
  ClinicalTriageStatus,
  KickSession,
  UserProfile,
  VitalReading,
  WorkspaceRole,
} from '../types/maternal';
import {
  classifyBloodPressure,
  evaluateKickSession,
  formatIsoDateUtc,
  sanitizeText,
} from '../utils/maternalClinical';

const LOCAL_STORAGE_KEY = 'dameye_maternal_workspace_v1';

interface LocalSnapshot {
  workspaceRole: WorkspaceRole;
  activeCarePlanId: string;
  carePlans: CarePlan[];
  vitalsByPlan: Record<string, VitalReading[]>;
  kicksByPlan: Record<string, KickSession[]>;
  appointmentsByPlan: Record<string, Appointment[]>;
  notesByPlan: Record<string, CareNote[]>;
}

function createInitialLocalState(): LocalSnapshot {
  return {
    workspaceRole: 'mother',
    activeCarePlanId: DEMO_CARE_PLANS[0].id,
    carePlans: DEMO_CARE_PLANS,
    vitalsByPlan: DEMO_VITALS,
    kicksByPlan: DEMO_KICKS,
    appointmentsByPlan: DEMO_APPOINTMENTS,
    notesByPlan: DEMO_CARE_NOTES,
  };
}

function loadLocalState(): LocalSnapshot {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialLocalState();
    const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
    if (!parsed.carePlans || !Array.isArray(parsed.carePlans) || parsed.carePlans.length === 0) {
      return createInitialLocalState();
    }
    return {
      workspaceRole: parsed.workspaceRole === 'midwife' ? 'midwife' : 'mother',
      activeCarePlanId: parsed.activeCarePlanId || parsed.carePlans[0].id,
      carePlans: parsed.carePlans,
      vitalsByPlan: parsed.vitalsByPlan || {},
      kicksByPlan: parsed.kicksByPlan || {},
      appointmentsByPlan: parsed.appointmentsByPlan || {},
      notesByPlan: parsed.notesByPlan || {},
    };
  } catch {
    return createInitialLocalState();
  }
}

export interface CareStoreContextValue {
  authReady: boolean;
  user: User | null;
  userProfile: UserProfile | null;
  syncMode: 'local' | 'cloud';
  authError: string | null;
  cloudLoading: boolean;
  workspaceRole: WorkspaceRole;
  setWorkspaceRole: (role: WorkspaceRole) => Promise<void>;
  carePlans: CarePlan[];
  activeCarePlan: CarePlan | null;
  setActiveCarePlanId: (id: string) => void;
  vitals: VitalReading[];
  kickSessions: KickSession[];
  appointments: Appointment[];
  careNotes: CareNote[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  createCarePlan: (input: {
    patientName: string;
    midwifeName: string;
    dueDate: string;
    bloodType: string;
    parity: string;
    birthPreference: string;
    asMidwife?: boolean;
  }) => Promise<void>;
  updateDueDate: (dueDate: string) => Promise<void>;
  toggleGuideChecklistItem: (itemId: string) => Promise<void>;
  togglePostpartumChecklistItem: (itemId: string) => Promise<void>;
  saveEpdsScore: (score: number) => Promise<void>;
  updateCarePlanRisk: (riskLevel: ClinicalTriageStatus) => Promise<void>;
  addVitalReading: (input: {
    systolic: number;
    diastolic: number;
    weightKg: number;
    fetalHeartBpm: number;
    symptoms: string;
    recordedDate: string;
  }) => Promise<void>;
  deleteVitalReading: (vitalId: string) => Promise<void>;
  addKickSession: (input: {
    kickCount: number;
    durationMinutes: number;
    notes: string;
    recordedDate: string;
  }) => Promise<void>;
  addAppointment: (input: {
    title: string;
    scheduledDate: string;
    scheduledTime: string;
    gestationalWeek: number;
    visitType: Appointment['visitType'];
    location: string;
  }) => Promise<void>;
  updateAppointmentStatus: (
    appointmentId: string,
    status: AppointmentStatus
  ) => Promise<void>;
  addCareNote: (input: {
    category: CareNoteCategory;
    body: string;
  }) => Promise<void>;
  resetDemoWorkspace: () => void;
}

const CareStoreContext = createContext<CareStoreContextValue | null>(null);

export function CareStoreProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudLoading, setCloudLoading] = useState(false);

  // Local preview state
  const [localState, setLocalState] = useState<LocalSnapshot>(() => loadLocalState());

  // Cloud state
  const [cloudOwnedPlans, setCloudOwnedPlans] = useState<CarePlan[]>([]);
  const [cloudMidwifePlans, setCloudMidwifePlans] = useState<CarePlan[]>([]);
  const [cloudActiveId, setCloudActiveId] = useState<string>('');
  const [cloudVitals, setCloudVitals] = useState<VitalReading[]>([]);
  const [cloudKicks, setCloudKicks] = useState<KickSession[]>([]);
  const [cloudAppointments, setCloudAppointments] = useState<Appointment[]>([]);
  const [cloudNotes, setCloudNotes] = useState<CareNote[]>([]);

  const syncMode: 'local' | 'cloud' = user ? 'cloud' : 'local';

  // Persist local preview state
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localState));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [localState]);

  // Auth readiness gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setUserProfile(null);
        setCloudOwnedPlans([]);
        setCloudMidwifePlans([]);
        setCloudVitals([]);
        setCloudKicks([]);
        setCloudAppointments([]);
        setCloudNotes([]);
        setAuthReady(true);
        return;
      }

      const profilePath = `users/${nextUser.uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', nextUser.uid));
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          const fresh: UserProfile = {
            uid: nextUser.uid,
            displayName: sanitizeText(nextUser.displayName || 'Expectant Mother', 80),
            email: sanitizeText(nextUser.email || 'user@dameyematernal.org', 120),
            workspaceMode: 'mother',
          };
          await setDoc(doc(db, 'users', nextUser.uid), {
            ...fresh,
            updatedAt: serverTimestamp(),
          });
          setUserProfile(fresh);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, profilePath);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Cloud carePlans subscription (bounded, split owner & midwife queries)
  useEffect(() => {
    if (!authReady || !user) return;
    setCloudLoading(true);
    const uid = user.uid;

    const ownerQuery = query(
      collection(db, 'carePlans'),
      where('ownerUid', '==', uid),
      limit(25)
    );
    const midwifeQuery = query(
      collection(db, 'carePlans'),
      where('midwifeUid', '==', uid),
      limit(25)
    );

    const unsubOwner = onSnapshot(
      ownerQuery,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CarePlan, 'id'>),
        }));
        setCloudOwnedPlans(docs);
        setCloudLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'carePlans');
      }
    );

    const unsubMidwife = onSnapshot(
      midwifeQuery,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CarePlan, 'id'>),
        }));
        setCloudMidwifePlans(docs);
        setCloudLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'carePlans');
      }
    );

    return () => {
      unsubOwner();
      unsubMidwife();
    };
  }, [authReady, user]);

  const cloudCarePlans = useMemo(() => {
    const map = new Map<string, CarePlan>();
    for (const p of [...cloudOwnedPlans, ...cloudMidwifePlans]) {
      map.set(p.id, p);
    }
    return Array.from(map.values());
  }, [cloudOwnedPlans, cloudMidwifePlans]);

  // Keep active cloud carePlanId valid
  useEffect(() => {
    if (!user) return;
    if (cloudCarePlans.length === 0) {
      setCloudActiveId('');
      return;
    }
    const exists = cloudCarePlans.some((p) => p.id === cloudActiveId);
    if (!exists) {
      setCloudActiveId(cloudCarePlans[0].id);
    }
  }, [user, cloudCarePlans, cloudActiveId]);

  const activeCarePlanId = user ? cloudActiveId : localState.activeCarePlanId;

  // Subcollections live sync when in Cloud Mode
  useEffect(() => {
    if (!authReady || !user || !activeCarePlanId) {
      setCloudVitals([]);
      setCloudKicks([]);
      setCloudAppointments([]);
      setCloudNotes([]);
      return;
    }

    const vitalsPath = `carePlans/${activeCarePlanId}/vitals`;
    const kicksPath = `carePlans/${activeCarePlanId}/kickSessions`;
    const apptsPath = `carePlans/${activeCarePlanId}/appointments`;
    const notesPath = `carePlans/${activeCarePlanId}/careNotes`;

    const unsubVitals = onSnapshot(
      query(collection(db, vitalsPath), limit(50)),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VitalReading, 'id'>),
        }));
        rows.sort((a, b) => b.recordedDate.localeCompare(a.recordedDate));
        setCloudVitals(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, vitalsPath)
    );

    const unsubKicks = onSnapshot(
      query(collection(db, kicksPath), limit(50)),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<KickSession, 'id'>),
        }));
        rows.sort((a, b) => b.recordedDate.localeCompare(a.recordedDate));
        setCloudKicks(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, kicksPath)
    );

    const unsubAppts = onSnapshot(
      query(collection(db, apptsPath), limit(50)),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Appointment, 'id'>),
        }));
        rows.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
        setCloudAppointments(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, apptsPath)
    );

    const unsubNotes = onSnapshot(
      query(collection(db, notesPath), limit(50)),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CareNote, 'id'>),
        }));
        setCloudNotes(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, notesPath)
    );

    return () => {
      unsubVitals();
      unsubKicks();
      unsubAppts();
      unsubNotes();
    };
  }, [authReady, user, activeCarePlanId]);

  const carePlans = user ? cloudCarePlans : localState.carePlans;
  const activeCarePlan = useMemo(
    () => carePlans.find((p) => p.id === activeCarePlanId) || carePlans[0] || null,
    [carePlans, activeCarePlanId]
  );

  const vitals = user
    ? cloudVitals
    : activeCarePlan
    ? localState.vitalsByPlan[activeCarePlan.id] || []
    : [];
  const kickSessions = user
    ? cloudKicks
    : activeCarePlan
    ? localState.kicksByPlan[activeCarePlan.id] || []
    : [];
  const appointments = user
    ? cloudAppointments
    : activeCarePlan
    ? localState.appointmentsByPlan[activeCarePlan.id] || []
    : [];
  const careNotes = user
    ? cloudNotes
    : activeCarePlan
    ? localState.notesByPlan[activeCarePlan.id] || []
    : [];

  const workspaceRole: WorkspaceRole = user
    ? userProfile?.workspaceMode || 'mother'
    : localState.workspaceRole;

  const setWorkspaceRole = useCallback(
    async (role: WorkspaceRole) => {
      if (!user) {
        setLocalState((prev) => ({ ...prev, workspaceRole: role }));
        return;
      }
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          workspaceMode: role,
          updatedAt: serverTimestamp(),
        });
        setUserProfile((prev) => (prev ? { ...prev, workspaceMode: role } : prev));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const setActiveCarePlanId = useCallback(
    (id: string) => {
      if (user) {
        setCloudActiveId(id);
      } else {
        setLocalState((prev) => ({ ...prev, activeCarePlanId: id }));
      }
    },
    [user]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google sign-in popup was cancelled or blocked.';
      setAuthError(msg);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const createCarePlan = useCallback(
    async (input: {
      patientName: string;
      midwifeName: string;
      dueDate: string;
      bloodType: string;
      parity: string;
      birthPreference: string;
      asMidwife?: boolean;
    }) => {
      const cleanPatient = sanitizeText(input.patientName, 80);
      const cleanMidwife = sanitizeText(input.midwifeName, 80);
      const cleanBlood = sanitizeText(input.bloodType, 12);
      const cleanParity = sanitizeText(input.parity, 40);
      const cleanPref = sanitizeText(input.birthPreference, 240);

      if (!user) {
        const newId = `plan-${Date.now()}`;
        const created: CarePlan = {
          id: newId,
          ownerUid: 'demo-mother-new',
          midwifeUid: 'demo-midwife-clara',
          patientName: cleanPatient,
          midwifeName: cleanMidwife,
          dueDate: input.dueDate,
          bloodType: cleanBlood,
          parity: cleanParity,
          riskLevel: 'nominal',
          birthPreference: cleanPref,
          completedGuideItems: [],
          completedPostpartumItems: [],
          epdsScore: 0,
        };
        setLocalState((prev) => ({
          ...prev,
          carePlans: [created, ...prev.carePlans],
          activeCarePlanId: newId,
        }));
        return;
      }

      const path = 'carePlans';
      try {
        const docRef = await addDoc(collection(db, path), {
          ownerUid: user.uid,
          midwifeUid: input.asMidwife ? user.uid : '',
          patientName: cleanPatient,
          midwifeName: cleanMidwife,
          dueDate: input.dueDate,
          bloodType: cleanBlood,
          parity: cleanParity,
          riskLevel: 'nominal',
          birthPreference: cleanPref,
          completedGuideItems: [],
          completedPostpartumItems: [],
          epdsScore: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setCloudActiveId(docRef.id);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const updateCarePlanFields = useCallback(
    async (patch: Partial<CarePlan>) => {
      if (!activeCarePlan) return;
      if (!user) {
        setLocalState((prev) => ({
          ...prev,
          carePlans: prev.carePlans.map((p) =>
            p.id === activeCarePlan.id ? { ...p, ...patch } : p
          ),
        }));
        return;
      }

      const path = `carePlans/${activeCarePlan.id}`;
      try {
        await updateDoc(doc(db, 'carePlans', activeCarePlan.id), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [activeCarePlan, user]
  );

  const updateDueDate = useCallback(
    async (dueDate: string) => {
      await updateCarePlanFields({ dueDate });
    },
    [updateCarePlanFields]
  );

  const toggleGuideChecklistItem = useCallback(
    async (itemId: string) => {
      if (!activeCarePlan) return;
      const exists = activeCarePlan.completedGuideItems.includes(itemId);
      const next = exists
        ? activeCarePlan.completedGuideItems.filter((id) => id !== itemId)
        : [...activeCarePlan.completedGuideItems, itemId].slice(0, 40);
      await updateCarePlanFields({ completedGuideItems: next });
    },
    [activeCarePlan, updateCarePlanFields]
  );

  const togglePostpartumChecklistItem = useCallback(
    async (itemId: string) => {
      if (!activeCarePlan) return;
      const exists = activeCarePlan.completedPostpartumItems.includes(itemId);
      const next = exists
        ? activeCarePlan.completedPostpartumItems.filter((id) => id !== itemId)
        : [...activeCarePlan.completedPostpartumItems, itemId].slice(0, 40);
      await updateCarePlanFields({ completedPostpartumItems: next });
    },
    [activeCarePlan, updateCarePlanFields]
  );

  const saveEpdsScore = useCallback(
    async (score: number) => {
      const clamped = Math.max(0, Math.min(30, Math.round(score)));
      await updateCarePlanFields({ epdsScore: clamped });
    },
    [updateCarePlanFields]
  );

  const updateCarePlanRisk = useCallback(
    async (riskLevel: ClinicalTriageStatus) => {
      await updateCarePlanFields({ riskLevel });
    },
    [updateCarePlanFields]
  );

  const addVitalReading = useCallback(
    async (input: {
      systolic: number;
      diastolic: number;
      weightKg: number;
      fetalHeartBpm: number;
      symptoms: string;
      recordedDate: string;
    }) => {
      if (!activeCarePlan) return;
      const triage = classifyBloodPressure(input.systolic, input.diastolic);
      const cleanSymptoms = sanitizeText(input.symptoms, 300);

      if (!user) {
        const newVital: VitalReading = {
          id: `v-${Date.now()}`,
          authorUid: 'demo-local-user',
          loggedByRole: workspaceRole,
          systolic: input.systolic,
          diastolic: input.diastolic,
          weightKg: input.weightKg,
          fetalHeartBpm: input.fetalHeartBpm,
          symptoms: cleanSymptoms,
          triageStatus: triage.status,
          recordedDate: input.recordedDate,
        };
        setLocalState((prev) => {
          const existingList = prev.vitalsByPlan[activeCarePlan.id] || [];
          return {
            ...prev,
            carePlans: prev.carePlans.map((p) =>
              p.id === activeCarePlan.id ? { ...p, riskLevel: triage.status } : p
            ),
            vitalsByPlan: {
              ...prev.vitalsByPlan,
              [activeCarePlan.id]: [newVital, ...existingList],
            },
          };
        });
        return;
      }

      const path = `carePlans/${activeCarePlan.id}/vitals`;
      try {
        await addDoc(collection(db, path), {
          authorUid: user.uid,
          loggedByRole: workspaceRole,
          systolic: Number(input.systolic),
          diastolic: Number(input.diastolic),
          weightKg: Number(input.weightKg),
          fetalHeartBpm: Number(input.fetalHeartBpm),
          symptoms: cleanSymptoms,
          triageStatus: triage.status,
          recordedDate: input.recordedDate,
          createdAt: serverTimestamp(),
        });
        await updateCarePlanFields({ riskLevel: triage.status });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [activeCarePlan, user, workspaceRole, updateCarePlanFields]
  );

  const deleteVitalReading = useCallback(
    async (vitalId: string) => {
      if (!activeCarePlan) return;
      if (!user) {
        setLocalState((prev) => ({
          ...prev,
          vitalsByPlan: {
            ...prev.vitalsByPlan,
            [activeCarePlan.id]: (prev.vitalsByPlan[activeCarePlan.id] || []).filter(
              (v) => v.id !== vitalId
            ),
          },
        }));
        return;
      }
      const path = `carePlans/${activeCarePlan.id}/vitals/${vitalId}`;
      try {
        await deleteDoc(doc(db, 'carePlans', activeCarePlan.id, 'vitals', vitalId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [activeCarePlan, user]
  );

  const addKickSession = useCallback(
    async (input: {
      kickCount: number;
      durationMinutes: number;
      notes: string;
      recordedDate: string;
    }) => {
      if (!activeCarePlan) return;
      const evaluation = evaluateKickSession(input.kickCount, input.durationMinutes);
      const cleanNotes = sanitizeText(input.notes, 240);

      if (!user) {
        const session: KickSession = {
          id: `k-${Date.now()}`,
          authorUid: 'demo-local-user',
          kickCount: input.kickCount,
          durationMinutes: input.durationMinutes,
          status: evaluation.status,
          notes: cleanNotes,
          recordedDate: input.recordedDate,
        };
        setLocalState((prev) => ({
          ...prev,
          kicksByPlan: {
            ...prev.kicksByPlan,
            [activeCarePlan.id]: [session, ...(prev.kicksByPlan[activeCarePlan.id] || [])],
          },
        }));
        return;
      }

      const path = `carePlans/${activeCarePlan.id}/kickSessions`;
      try {
        await addDoc(collection(db, path), {
          authorUid: user.uid,
          kickCount: Number(input.kickCount),
          durationMinutes: Number(input.durationMinutes),
          status: evaluation.status,
          notes: cleanNotes,
          recordedDate: input.recordedDate || formatIsoDateUtc(new Date()),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [activeCarePlan, user]
  );

  const addAppointment = useCallback(
    async (input: {
      title: string;
      scheduledDate: string;
      scheduledTime: string;
      gestationalWeek: number;
      visitType: Appointment['visitType'];
      location: string;
    }) => {
      if (!activeCarePlan) return;
      const cleanTitle = sanitizeText(input.title, 100);
      const cleanTime = sanitizeText(input.scheduledTime, 24);
      const cleanLoc = sanitizeText(input.location, 100);
      const clampedWeek = Math.max(1, Math.min(46, Math.round(input.gestationalWeek)));

      if (!user) {
        const appt: Appointment = {
          id: `a-${Date.now()}`,
          authorUid: 'demo-local-user',
          title: cleanTitle,
          scheduledDate: input.scheduledDate,
          scheduledTime: cleanTime,
          gestationalWeek: clampedWeek,
          visitType: input.visitType,
          status: 'scheduled',
          location: cleanLoc,
        };
        setLocalState((prev) => ({
          ...prev,
          appointmentsByPlan: {
            ...prev.appointmentsByPlan,
            [activeCarePlan.id]: [
              ...(prev.appointmentsByPlan[activeCarePlan.id] || []),
              appt,
            ].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate)),
          },
        }));
        return;
      }

      const path = `carePlans/${activeCarePlan.id}/appointments`;
      try {
        await addDoc(collection(db, path), {
          authorUid: user.uid,
          title: cleanTitle,
          scheduledDate: input.scheduledDate,
          scheduledTime: cleanTime,
          gestationalWeek: clampedWeek,
          visitType: input.visitType,
          status: 'scheduled',
          location: cleanLoc,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [activeCarePlan, user]
  );

  const updateAppointmentStatus = useCallback(
    async (appointmentId: string, status: AppointmentStatus) => {
      if (!activeCarePlan) return;
      if (!user) {
        setLocalState((prev) => ({
          ...prev,
          appointmentsByPlan: {
            ...prev.appointmentsByPlan,
            [activeCarePlan.id]: (
              prev.appointmentsByPlan[activeCarePlan.id] || []
            ).map((a) => (a.id === appointmentId ? { ...a, status } : a)),
          },
        }));
        return;
      }

      const path = `carePlans/${activeCarePlan.id}/appointments/${appointmentId}`;
      try {
        await updateDoc(
          doc(db, 'carePlans', activeCarePlan.id, 'appointments', appointmentId),
          {
            status,
            updatedAt: serverTimestamp(),
          }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [activeCarePlan, user]
  );

  const addCareNote = useCallback(
    async (input: { category: CareNoteCategory; body: string }) => {
      if (!activeCarePlan) return;
      const cleanBody = sanitizeText(input.body, 1000);
      if (!cleanBody) return;

      const authorName = user
        ? sanitizeText(
            user.displayName ||
              (workspaceRole === 'midwife'
                ? activeCarePlan.midwifeName
                : activeCarePlan.patientName),
            80
          )
        : workspaceRole === 'midwife'
        ? activeCarePlan.midwifeName
        : activeCarePlan.patientName;

      if (!user) {
        const note: CareNote = {
          id: `n-${Date.now()}`,
          authorUid: 'demo-local-user',
          authorName,
          authorRole: workspaceRole,
          category: input.category,
          body: cleanBody,
        };
        setLocalState((prev) => ({
          ...prev,
          notesByPlan: {
            ...prev.notesByPlan,
            [activeCarePlan.id]: [note, ...(prev.notesByPlan[activeCarePlan.id] || [])],
          },
        }));
        return;
      }

      const path = `carePlans/${activeCarePlan.id}/careNotes`;
      try {
        await addDoc(collection(db, path), {
          authorUid: user.uid,
          authorName,
          authorRole: workspaceRole,
          category: input.category,
          body: cleanBody,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [activeCarePlan, user, workspaceRole]
  );

  const resetDemoWorkspace = useCallback(() => {
    const fresh = createInitialLocalState();
    setLocalState(fresh);
  }, []);

  const value: CareStoreContextValue = {
    authReady,
    user,
    userProfile,
    syncMode,
    authError,
    cloudLoading,
    workspaceRole,
    setWorkspaceRole,
    carePlans,
    activeCarePlan,
    setActiveCarePlanId,
    vitals,
    kickSessions,
    appointments,
    careNotes,
    signInWithGoogle,
    signOutUser,
    createCarePlan,
    updateDueDate,
    toggleGuideChecklistItem,
    togglePostpartumChecklistItem,
    saveEpdsScore,
    updateCarePlanRisk,
    addVitalReading,
    deleteVitalReading,
    addKickSession,
    addAppointment,
    updateAppointmentStatus,
    addCareNote,
    resetDemoWorkspace,
  };

  return (
    <CareStoreContext.Provider value={value}>{children}</CareStoreContext.Provider>
  );
}

export function useCareStore(): CareStoreContextValue {
  const ctx = useContext(CareStoreContext);
  if (!ctx) {
    throw new Error('useCareStore must be used inside CareStoreProvider');
  }
  return ctx;
}
