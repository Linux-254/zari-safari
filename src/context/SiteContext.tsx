import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  fetchPublicDestinations,
  fetchPublicScrapbook,
  fetchPublicStories,
  fetchPublicTours,
  fetchSiteSettings,
  resolveStaffAccess,
} from '../lib/cmsService';
import { auth, googleProvider, testFirestoreConnection } from '../lib/firebase';
import { CurrencyCode } from '../lib/currency';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_DESTINATIONS,
  INITIAL_SCRAPBOOK,
  INITIAL_STORIES,
  INITIAL_TOURS,
} from '../lib/siteData';
import {
  Destination,
  RoleRequest,
  ScrapbookItem,
  SiteSettings,
  StaffInvite,
  StaffMember,
  StaffRole,
  Story,
  Tour,
} from '../lib/types';

interface SiteContextValue {
  tours: Tour[];
  destinations: Destination[];
  stories: Story[];
  scrapbook: ScrapbookItem[];
  settings: SiteSettings;
  dataLoading: boolean;
  refreshPublicData: () => Promise<void>;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  staffRole: StaffRole | null;
  activeViewRole: StaffRole | null;
  setActiveViewRole: (role: StaffRole) => void;
  staffMember: StaffMember | null;
  claimedInvite: StaffInvite | null;
  myRoleRequest: RoleRequest | null;
  refreshStaffAccess: () => Promise<void>;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  setShowcaseTours: (next: Tour[]) => void;
  setShowcaseDestinations: (next: Destination[]) => void;
  setShowcaseStories: (next: Story[]) => void;
  setShowcaseScrapbook: (next: ScrapbookItem[]) => void;
  setShowcaseSettings: (next: SiteSettings) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  clearAdminSession: () => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  planningDialogOpen: boolean;
  planningInterest: string;
  openPlanningDialog: (interest?: string) => void;
  closePlanningDialog: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [tours, setTours] = useState<Tour[]>(INITIAL_TOURS);
  const [destinations, setDestinations] =
    useState<Destination[]>(INITIAL_DESTINATIONS);
  const [stories, setStories] = useState<Story[]>(INITIAL_STORIES);
  const [scrapbook, setScrapbook] = useState<ScrapbookItem[]>(INITIAL_SCRAPBOOK);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [dataLoading, setDataLoading] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [activeViewRole, setActiveViewRoleState] = useState<StaffRole | null>(null);
  const [staffMember, setStaffMember] = useState<StaffMember | null>(null);
  const [claimedInvite, setClaimedInvite] = useState<StaffInvite | null>(null);
  const [myRoleRequest, setMyRoleRequest] = useState<RoleRequest | null>(null);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>('KES');

  const [planningDialogOpen, setPlanningDialogOpen] = useState(false);
  const [planningInterest, setPlanningInterest] = useState('');

  const refreshPublicData = useCallback(async () => {
    setDataLoading(true);
    const [
      nextTours,
      nextDestinations,
      nextStories,
      nextScrapbook,
      nextSettings,
    ] = await Promise.all([
      fetchPublicTours(),
      fetchPublicDestinations(),
      fetchPublicStories(),
      fetchPublicScrapbook(),
      fetchSiteSettings(),
    ]);
    setTours(nextTours);
    setDestinations(nextDestinations);
    setStories(nextStories);
    setScrapbook(nextScrapbook);
    setSettings(nextSettings);
    setDataLoading(false);
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refreshPublicData();
  }, [refreshPublicData]);

  const checkUserStaffAccess = useCallback(async (nextUser: User | null) => {
    if (!nextUser || !nextUser.emailVerified || !nextUser.email) {
      setStaffRole(null);
      setActiveViewRoleState(null);
      setStaffMember(null);
      setClaimedInvite(null);
      setMyRoleRequest(null);
      setAuthReady(true);
      return;
    }

    const res = await resolveStaffAccess({
      uid: nextUser.uid,
      email: nextUser.email,
      displayName: nextUser.displayName,
    });
    setStaffRole(res.role);
    setActiveViewRoleState(res.role);
    setStaffMember(res.staffMember);
    setClaimedInvite(res.claimedInvite);
    setMyRoleRequest(res.roleRequest);
    setAuthReady(true);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      void checkUserStaffAccess(nextUser);
    });
    return unsubscribe;
  }, [checkUserStaffAccess]);

  const refreshStaffAccess = useCallback(async () => {
    await checkUserStaffAccess(auth.currentUser);
  }, [checkUserStaffAccess]);

  const setActiveViewRole = useCallback(
    (role: StaffRole) => {
      if (staffRole === 'manager') {
        setActiveViewRoleState(role);
      }
    },
    [staffRole]
  );

  const signInAdmin = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAdminToken(null);
    await signOut(auth);
  }, []);

  const clearAdminSession = useCallback(() => {
    setAdminToken(null);
  }, []);

  const setShowcaseTours = useCallback(
    (next: Tour[]) => {
      if (!staffRole) setTours(next);
    },
    [staffRole]
  );

  const setShowcaseDestinations = useCallback(
    (next: Destination[]) => {
      if (!staffRole) setDestinations(next);
    },
    [staffRole]
  );

  const setShowcaseStories = useCallback(
    (next: Story[]) => {
      if (!staffRole) setStories(next);
    },
    [staffRole]
  );

  const setShowcaseScrapbook = useCallback(
    (next: ScrapbookItem[]) => {
      if (!staffRole) setScrapbook(next);
    },
    [staffRole]
  );

  const setShowcaseSettings = useCallback(
    (next: SiteSettings) => {
      if (!staffRole) setSettings(next);
    },
    [staffRole]
  );

  const openPlanningDialog = useCallback((interest = '') => {
    setPlanningInterest(interest);
    setPlanningDialogOpen(true);
  }, []);

  const closePlanningDialog = useCallback(() => {
    setPlanningDialogOpen(false);
  }, []);

  const isStaff = staffRole !== null;
  const isAdmin = staffRole === 'manager';

  return (
    <SiteContext.Provider
      value={{
        tours,
        destinations,
        stories,
        scrapbook,
        settings,
        dataLoading,
        refreshPublicData,
        user,
        authReady,
        isAdmin,
        isStaff,
        staffRole,
        activeViewRole,
        setActiveViewRole,
        staffMember,
        claimedInvite,
        myRoleRequest,
        refreshStaffAccess,
        signInAdmin,
        signOutAdmin,
        setShowcaseTours,
        setShowcaseDestinations,
        setShowcaseStories,
        setShowcaseScrapbook,
        setShowcaseSettings,
        adminToken,
        setAdminToken,
        clearAdminSession,
        currency,
        setCurrency,
        planningDialogOpen,
        planningInterest,
        openPlanningDialog,
        closePlanningDialog,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
