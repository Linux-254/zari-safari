import {
  Camera,
  Check,
  ChevronDown,
  Compass,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  MessageSquare,
  Plus,
  RefreshCw,
  Users,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CoverPhotosManager } from '../components/admin/CoverPhotosManager';
import { DestinationsManager } from '../components/admin/DestinationsManager';
import { InquiriesManager } from '../components/admin/InquiriesManager';
import { ScrapbookManager } from '../components/admin/ScrapbookManager';
import { SettingsManager } from '../components/admin/SettingsManager';
import { StoriesManager } from '../components/admin/StoriesManager';
import { TeamManager } from '../components/admin/TeamManager';
import { ToursManager } from '../components/admin/ToursManager';
import { BrandMark } from '../components/BrandMark';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import {
  fetchAllDestinationsAdmin,
  fetchAllInquiriesAdmin,
  fetchAllScrapbookAdmin,
  fetchAllStoriesAdmin,
  fetchAllToursAdmin,
  fetchTeamManagementAdmin,
  seedInitialDatabaseContent,
} from '../lib/cmsService';
import {
  INITIAL_DESTINATIONS,
  INITIAL_SCRAPBOOK,
  INITIAL_STORIES,
  INITIAL_TOURS,
} from '../lib/siteData';
import {
  Destination,
  ImageKey,
  Inquiry,
  RoleRequest,
  ScrapbookItem,
  SiteSettings,
  STAFF_ROLE_META,
  StaffInvite,
  StaffMember,
  StaffRole,
  Story,
  Tour,
} from '../lib/types';
import { useDocumentMeta } from '../lib/useDocumentMeta';

type DeskTab =
  | 'overview'
  | 'scrapbook'
  | 'covers'
  | 'tours'
  | 'destinations'
  | 'stories'
  | 'inquiries'
  | 'team'
  | 'settings';

interface AuthStatus {
  configured: boolean;
  claimed: boolean;
  vercelEnv?: 'production' | 'preview' | 'development' | null;
}

const ROLE_ORDER: StaffRole[] = ['photographer', 'guide', 'concierge', 'manager'];

const ROLE_BACKDROP_MAP: Record<StaffRole, ImageKey> = {
  photographer: 'mara-lion',
  guide: 'kilimanjaro',
  concierge: 'mombasa-dhow',
  manager: 'amboseli',
};

export function AdminPage() {
  const {
    tours,
    destinations,
    stories,
    scrapbook,
    user,
    authReady,
    staffRole,
    activeViewRole,
    setActiveViewRole,
    claimedInvite,
    signInAdmin,
    signOutAdmin,
    adminToken,
    setAdminToken,
    clearAdminSession,
    settings,
    refreshPublicData,
    setShowcaseTours,
    setShowcaseDestinations,
    setShowcaseStories,
    setShowcaseScrapbook,
    setShowcaseSettings,
  } = useSite();

  // Password authentication state (Bearer token kept strictly in React memory)
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showSetupMode, setShowSetupMode] = useState(false);

  const isShowcaseMode = !staffRole;
  const [showcaseRole, setShowcaseRole] = useState<StaffRole>('manager');
  const currentRole: StaffRole = staffRole
    ? activeViewRole ?? staffRole
    : showcaseRole;
  const isTrueManager = staffRole === 'manager';
  const canSwitchRoles = isTrueManager || isShowcaseMode;
  const canAccessManagerTabs = isTrueManager || isShowcaseMode;
  const activeUid = user?.uid ?? 'desk-session';

  const [activeTab, setActiveTab] = useState<DeskTab>('overview');
  const [adminTours, setAdminTours] = useState<Tour[]>(tours);
  const [adminDestinations, setAdminDestinations] =
    useState<Destination[]>(destinations);
  const [adminStories, setAdminStories] = useState<Story[]>(stories);
  const [adminScrapbook, setAdminScrapbook] =
    useState<ScrapbookItem[]>(scrapbook);
  const [adminInquiries, setAdminInquiries] = useState<Inquiry[]>([]);
  const [teamStaff, setTeamStaff] = useState<StaffMember[]>([]);
  const [teamInvites, setTeamInvites] = useState<StaffInvite[]>([]);
  const [roleRequests, setRoleRequests] = useState<RoleRequest[]>([]);

  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const roleMenuRef = useRef<HTMLDivElement>(null);
  const navMenuRef = useRef<HTMLDivElement>(null);
  const hasShowcaseEditsRef = useRef(false);

  useDocumentMeta(
    'Safari Team Desk — Zane Malik Safaris',
    'Protected workspace for Photographers, Field Guides, Trip Concierges, and Operations Managers.'
  );

  // Verify server admin password configuration & active in-memory session token
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      setCheckingAuth(true);
      try {
        const statusRes = await fetch('/api/admin/status', {
          cache: 'no-store',
        });
        const statusJson = (await statusRes.json()) as AuthStatus;
        if (!cancelled) {
          setAuthStatus(statusJson);
        }

        if (adminToken) {
          const verifyRes = await fetch('/api/admin/verify', {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
            cache: 'no-store',
          });
          if (!verifyRes.ok && !cancelled) {
            setAdminToken(null);
          }
        }
      } catch {
        if (!cancelled) {
          setAuthStatus({ configured: true, claimed: false });
        }
      } finally {
        if (!cancelled) {
          setCheckingAuth(false);
        }
      }
    };
    void check();
    return () => {
      cancelled = true;
    };
  }, [adminToken, setAdminToken]);

  // Close glass dropdown menus on outside click or Escape
  useEffect(() => {
    if (!roleMenuOpen && !navMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (roleMenuRef.current && !roleMenuRef.current.contains(target)) {
        setRoleMenuOpen(false);
      }
      if (navMenuRef.current && !navMenuRef.current.contains(target)) {
        setNavMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRoleMenuOpen(false);
        setNavMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [roleMenuOpen, navMenuOpen]);

  useEffect(() => {
    if (claimedInvite) {
      setStatusMessage(
        `Cloud access unlocked for ${STAFF_ROLE_META[claimedInvite.role].label}.`
      );
    }
  }, [claimedInvite]);

  // Keep active tab valid when switching role view
  useEffect(() => {
    const allowedTabsByRole: Record<StaffRole, DeskTab[]> = {
      photographer: ['overview', 'scrapbook', 'covers'],
      guide: ['overview', 'stories', 'destinations'],
      concierge: ['overview', 'inquiries', 'tours'],
      manager: [
        'overview',
        'tours',
        'scrapbook',
        'covers',
        'destinations',
        'stories',
        'inquiries',
        'team',
        'settings',
      ],
    };
    if (!allowedTabsByRole[currentRole].includes(activeTab)) {
      setActiveTab('overview');
    }
  }, [currentRole, activeTab]);

  const loadRoleRecords = useCallback(async () => {
    if (!staffRole) {
      hasShowcaseEditsRef.current = false;
      setLoading(true);
      try {
        await refreshPublicData();
        setStatusMessage('Synced latest catalog into Safari Desk.');
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      const canSeeScrapbook =
        staffRole === 'manager' || staffRole === 'photographer';
      const canSeeInquiries =
        staffRole === 'manager' || staffRole === 'concierge';
      const canSeeTeam = staffRole === 'manager';

      const [
        toursData,
        destData,
        storiesData,
        scrapbookData,
        inquiriesData,
        teamData,
      ] = await Promise.all([
        fetchAllToursAdmin(),
        fetchAllDestinationsAdmin(),
        fetchAllStoriesAdmin(),
        canSeeScrapbook ? fetchAllScrapbookAdmin() : Promise.resolve([]),
        canSeeInquiries ? fetchAllInquiriesAdmin() : Promise.resolve([]),
        canSeeTeam
          ? fetchTeamManagementAdmin()
          : Promise.resolve({ staff: [], invites: [], requests: [] }),
      ]);

      setAdminTours(toursData);
      setAdminDestinations(destData);
      setAdminStories(storiesData);
      setAdminScrapbook(scrapbookData);
      setAdminInquiries(inquiriesData);
      setTeamStaff(teamData.staff);
      setTeamInvites(teamData.invites);
      setRoleRequests(teamData.requests);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not load Safari Desk records from Firestore.'
      );
    } finally {
      setLoading(false);
    }
  }, [staffRole, refreshPublicData]);

  useEffect(() => {
    if (!adminToken) return;
    if (staffRole && authReady) {
      hasShowcaseEditsRef.current = false;
      void loadRoleRecords();
    } else if (!staffRole && !hasShowcaseEditsRef.current) {
      setAdminTours(tours);
      setAdminDestinations(destinations);
      setAdminStories(stories);
      setAdminScrapbook(scrapbook);
      setAdminInquiries([]);
      setTeamStaff([]);
      setTeamInvites([]);
      setRoleRequests([]);
    }
  }, [
    adminToken,
    authReady,
    staffRole,
    loadRoleRecords,
    tours,
    destinations,
    stories,
    scrapbook,
  ]);

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const isClaimFlow = Boolean(
      authStatus && !authStatus.configured && !authStatus.claimed && showSetupMode
    );

    if (isClaimFlow) {
      if (passwordInput.trim().length < 8) {
        setAuthError('Choose a password of at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!passwordInput.trim()) {
      setAuthError('Enter the admin password to unlock the desk.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const endpoint = isClaimFlow ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const payload = (await res.json()) as {
        token?: string;
        error?: string;
        code?: string;
      };
      if (!res.ok || !payload.token) {
        if (
          isClaimFlow &&
          (res.status === 409 ||
            payload.code === 'ALREADY_CLAIMED' ||
            payload.code === 'ENV_MANAGED')
        ) {
          setAuthStatus((prev) => ({
            configured: payload.code === 'ENV_MANAGED',
            claimed: true,
            vercelEnv: prev?.vercelEnv ?? null,
          }));
          setShowSetupMode(false);
          setConfirmPasswordInput('');
          setAuthError(
            payload.error ||
              'A desk password is already set. Sign in below with that password.'
          );
          return;
        }
        if (
          !isClaimFlow &&
          (res.status === 409 || payload.code === 'NOT_CLAIMED')
        ) {
          setAuthStatus((prev) => ({
            configured: false,
            claimed: false,
            vercelEnv: prev?.vercelEnv ?? null,
          }));
          setAuthError(
            payload.error ||
              'This server does not detect ADMIN_PASSWORD yet. Check Vercel Environment Variables and redeploy, or use temporary session setup below.'
          );
          return;
        }
        setAuthError(payload.error || 'Could not verify admin password.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setShowSetupMode(false);
      setAdminToken(payload.token);
      setAuthStatus((prev) => ({
        configured: Boolean(prev?.configured),
        claimed: true,
        vercelEnv: prev?.vercelEnv ?? null,
      }));
    } catch {
      setAuthError('Unable to reach authentication service. Please retry.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLockDesk = async () => {
    clearAdminSession();
    if (user) {
      await signOutAdmin().catch(() => undefined);
    }
    setPasswordInput('');
    setConfirmPasswordInput('');
    setStatusMessage('');
    setErrorMessage('');
  };

  const handleCloudSyncConnect = async () => {
    setErrorMessage('');
    try {
      await signInAdmin();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Google cloud sync was cancelled.'
      );
    }
  };

  const handleDataChanged = async () => {
    if (!staffRole) return;
    await Promise.all([loadRoleRecords(), refreshPublicData()]);
  };

  const handleShowcaseToursChange = (next: Tour[]) => {
    hasShowcaseEditsRef.current = true;
    setAdminTours(next);
    setShowcaseTours(next.filter((t) => t.published));
  };

  const handleShowcaseDestinationsChange = (next: Destination[]) => {
    hasShowcaseEditsRef.current = true;
    setAdminDestinations(next);
    setShowcaseDestinations(next.filter((d) => d.published));
  };

  const handleShowcaseStoriesChange = (next: Story[]) => {
    hasShowcaseEditsRef.current = true;
    setAdminStories(next);
    setShowcaseStories(next.filter((s) => s.published));
  };

  const handleShowcaseScrapbookChange = (next: ScrapbookItem[]) => {
    hasShowcaseEditsRef.current = true;
    setAdminScrapbook(next);
    setShowcaseScrapbook(next.filter((item) => item.published));
  };

  const handleShowcaseSettingsChange = (next: SiteSettings) => {
    hasShowcaseEditsRef.current = true;
    setShowcaseSettings(next);
  };

  const handleShowcaseCoverUpdate = (
    collection: 'tours' | 'destinations' | 'stories',
    id: string,
    imageKey: ImageKey,
    coverImageUrl?: string
  ) => {
    if (collection === 'tours') {
      handleShowcaseToursChange(
        adminTours.map((t) =>
          t.id === id ? { ...t, imageKey, coverImageUrl } : t
        )
      );
    } else if (collection === 'destinations') {
      handleShowcaseDestinationsChange(
        adminDestinations.map((d) =>
          d.id === id ? { ...d, imageKey, coverImageUrl } : d
        )
      );
    } else {
      handleShowcaseStoriesChange(
        adminStories.map((s) =>
          s.id === id ? { ...s, imageKey, coverImageUrl } : s
        )
      );
    }
  };

  const handleSeedData = async () => {
    if (!user || !isTrueManager) return;
    setSeeding(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const counts = await seedInitialDatabaseContent(user.uid);
      await handleDataChanged();
      setStatusMessage(
        `Seeded ${counts.tours} journeys, ${counts.destinations} destinations, ${counts.stories} stories, ${counts.scrapbook} film-roll prints, and site settings.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Seeding failed.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSwitchRole = (nextRole: StaffRole) => {
    if (isTrueManager) {
      setActiveViewRole(nextRole);
    } else {
      setShowcaseRole(nextRole);
    }
  };

  // Password Lock Gate
  if (!adminToken) {
    const isClaimFlow = Boolean(
      authStatus && !authStatus.configured && !authStatus.claimed && showSetupMode
    );
    const canToggleSetup = Boolean(
      authStatus && !authStatus.configured && !authStatus.claimed
    );
    const envScopeLabel = authStatus?.vercelEnv
      ? authStatus.vercelEnv.charAt(0).toUpperCase() +
        authStatus.vercelEnv.slice(1)
      : 'Production';
    return (
      <div className="relative min-h-screen bg-[#0B140E] text-[#FFFCF5] pt-24 pb-16 px-4 sm:px-8 flex items-center justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <VisualPlate
            imageKey="amboseli"
            eager
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-38 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/82 via-[#122218]/65 to-[#0B140E]/94" />
        </div>

        <div className="relative z-10 w-full max-w-md rounded-3xl glass-surface p-7 sm:p-10 space-y-6">
          <div className="flex items-center gap-3.5">
            <BrandMark className="h-14 w-auto shrink-0" />
            <div>
              <p className="script-kicker mb-0.5">Private Operations</p>
              <h1 className="font-display text-2xl sm:text-3xl text-[#FFFCF5] leading-tight">
                Safari Team Desk
              </h1>
            </div>
          </div>

          {checkingAuth ? (
            <div className="py-8 flex items-center justify-center gap-3 text-sm text-[#F4EFE5]/75">
              <RefreshCw className="w-4 h-4 animate-spin text-[#C9A35A]" />
              Checking desk security...
            </div>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <p className="text-xs sm:text-sm text-[#F4EFE5]/78 leading-relaxed">
                {isClaimFlow
                  ? 'Temporary session setup only — this resets when the server restarts. For a permanent password, set ADMIN_PASSWORD in Vercel and redeploy.'
                  : 'Enter your team password to unlock the Safari Desk.'}
              </p>

              {authError ? (
                <p
                  role="alert"
                  className="text-xs sm:text-sm rounded-xl text-[#ffb8a0] bg-[#B8613B]/20 px-4 py-3"
                >
                  {authError}
                </p>
              ) : null}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block font-mono text-[11px] text-[#C9A35A]"
                >
                  {isClaimFlow ? 'Temporary password (min 8 characters)' : 'Admin password'}
                </label>
                <div className="relative">
                  <KeyRound
                    aria-hidden="true"
                    className="w-4 h-4 text-[#F4EFE5]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isClaimFlow ? 'new-password' : 'current-password'}
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter password"
                    className="w-full min-h-[46px] pl-10 pr-11 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.13]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F4EFE5]/60 hover:text-[#FFFCF5] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {isClaimFlow ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-password-confirm"
                    className="block font-mono text-[11px] text-[#C9A35A]"
                  >
                    Confirm temporary password
                  </label>
                  <input
                    id="admin-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full min-h-[46px] px-4 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.13]"
                  />
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submittingAuth}
                className="w-full min-h-[46px] rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                {submittingAuth
                  ? 'Verifying...'
                  : isClaimFlow
                    ? 'Set Temporary Password'
                    : 'Unlock Safari Desk'}
              </button>

              {canToggleSetup ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setConfirmPasswordInput('');
                    setShowSetupMode((prev) => !prev);
                  }}
                  className="w-full text-center font-coast text-xs text-[#E5BE73]/85 hover:text-[#FFFCF5] transition-colors pt-1 cursor-pointer"
                >
                  {isClaimFlow
                    ? 'Back to sign in'
                    : 'No server password yet? Set a temporary session password'}
                </button>
              ) : null}

              {authStatus && !authStatus.configured ? (
                <p className="font-coast text-[11px] text-[#F4EFE5]/65 leading-relaxed text-center pt-1">
                  This deployment is not receiving{' '}
                  <span className="font-mono text-[#E5BE73]">ADMIN_PASSWORD</span>.
                  In Vercel, confirm the exact key name (no{' '}
                  <span className="font-mono">VITE_</span> prefix), check{' '}
                  <span className="text-[#FFFCF5]">{envScopeLabel}</span>, and{' '}
                  <span className="text-[#FFFCF5]">Redeploy</span>.
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    );
  }

  const openInquiriesCount = adminInquiries.filter(
    (i) => i.status === 'new'
  ).length;
  const pendingRequestsCount = roleRequests.filter(
    (r) => r.status === 'pending'
  ).length;
  const customServiceCount = settings.customCategories?.length ?? 0;

  const tabsByRole: Record<StaffRole, { id: DeskTab; label: string }[]> = {
    photographer: [
      { id: 'overview', label: 'Photo Studio' },
      { id: 'scrapbook', label: `Client Scrapbook (${adminScrapbook.length})` },
      { id: 'covers', label: 'Cover Photos' },
    ],
    guide: [
      { id: 'overview', label: 'Field Desk' },
      { id: 'stories', label: `Field Stories (${adminStories.length})` },
      { id: 'destinations', label: `Places Atlas (${adminDestinations.length})` },
    ],
    concierge: [
      { id: 'overview', label: 'Concierge Desk' },
      { id: 'inquiries', label: `Inquiries (${openInquiriesCount} new)` },
      { id: 'tours', label: `Journeys & Charters (${adminTours.length})` },
    ],
    manager: [
      { id: 'overview', label: 'Overview' },
      { id: 'tours', label: `Journeys (${adminTours.length})` },
      { id: 'scrapbook', label: `Photo Studio (${adminScrapbook.length})` },
      { id: 'covers', label: 'Cover Photos' },
      { id: 'destinations', label: `Places (${adminDestinations.length})` },
      { id: 'stories', label: `Stories (${adminStories.length})` },
      { id: 'inquiries', label: `Inquiries (${openInquiriesCount} new)` },
      {
        id: 'team',
        label:
          pendingRequestsCount > 0
            ? `Team (${pendingRequestsCount} req)`
            : `Team (${teamStaff.length + (isTrueManager ? 1 : 0)})`,
      },
      { id: 'settings', label: 'Settings' },
    ],
  };

  const tabs = tabsByRole[currentRole];
  const activeTabItem = tabs.find((t) => t.id === activeTab) ?? tabs[0];
  const roleMeta = STAFF_ROLE_META[currentRole];
  const backdropKey = ROLE_BACKDROP_MAP[currentRole] ?? 'amboseli';

  return (
    <div className="relative pt-20 sm:pt-24 lg:pt-28 pb-20 min-h-screen bg-[#0B140E] text-[#FFFCF5] overflow-hidden">
      {/* Blurred expedition photography backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <VisualPlate
          imageKey={backdropKey}
          className="w-full h-full"
          imgClassName="scale-125 blur-3xl opacity-38 saturate-125 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/80 via-[#0E1C14]/68 to-[#0B140E]/94" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
        {/* Top Role Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3.5">
            <BrandMark className="h-16 sm:h-20 w-auto shrink-0" />
            <div className="min-w-0">
              <p className="script-kicker mb-0.5">
                {roleMeta.label}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl text-[#FFFCF5] leading-tight">
                {currentRole === 'photographer'
                  ? 'Safari Photo Studio'
                  : currentRole === 'guide'
                    ? 'Field Guide Desk'
                    : currentRole === 'concierge'
                      ? 'Trip Concierge Desk'
                      : 'Zane Malik Safari Desk'}
              </h1>
              <p className="font-mono text-[11px] text-[#F4EFE5]/68 truncate max-w-[280px] sm:max-w-none">
                {staffRole && user?.email
                  ? `${user.email} · Live cloud sync active`
                  : 'Password-verified workspace · Local edit mode'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadRoleRecords()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full glass-surface glass-surface-interactive text-xs sm:text-sm text-[#FFFCF5] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#C9A35A] ${loading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void handleLockDesk()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-white/[0.12] backdrop-blur-xl text-xs sm:text-sm text-[#FFFCF5] hover:bg-[#C9A35A] hover:text-[#0B140E] font-medium transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock Desk
            </button>
          </div>
        </div>

        {/* Selector 2: Glassmorphism Role Switcher Dropdown */}
        {canSwitchRoles ? (
          <div className="w-full max-w-full">
            <div
              ref={roleMenuRef}
              className="relative inline-block w-full sm:w-auto sm:min-w-[268px]"
            >
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={roleMenuOpen}
                aria-label="View Safari Desk as role"
                onClick={() => {
                  setRoleMenuOpen((prev) => !prev);
                  setNavMenuOpen(false);
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#C9A35A] shrink-0">
                    View Desk As
                  </span>
                  <span className="text-sm font-medium truncate">
                    {roleMeta.shortLabel}
                  </span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#C9A35A] shrink-0 transition-transform duration-200 ${
                    roleMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {roleMenuOpen ? (
                <div
                  role="listbox"
                  aria-label="Team workspace roles"
                  className="absolute left-0 top-full mt-2 z-40 w-full sm:w-72 rounded-2xl bg-[#0B140E]/90 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-1.5 space-y-0.5"
                >
                  {ROLE_ORDER.map((r) => {
                    const active = currentRole === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          handleSwitchRole(r);
                          setRoleMenuOpen(false);
                        }}
                        className={`w-full min-h-[40px] px-3.5 py-2 rounded-xl text-left text-xs sm:text-[13px] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/[0.14] text-[#FFFCF5]'
                            : 'text-[#F4EFE5]/78 hover:text-[#FFFCF5] hover:bg-white/[0.07]'
                        }`}
                      >
                        <span className="truncate">{STAFF_ROLE_META[r].label}</span>
                        {active ? (
                          <Check className="w-3.5 h-3.5 text-[#C9A35A] shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="hidden" aria-hidden="true" />
        )}

        {/* Glassmorphism Section Dropdown Menu */}
        <div className="w-full max-w-full">
          <div
            ref={navMenuRef}
            className="relative inline-block w-full sm:w-auto sm:min-w-[268px]"
          >
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={navMenuOpen}
              aria-label="Select Safari Desk section"
              onClick={() => {
                setNavMenuOpen((prev) => !prev);
                setRoleMenuOpen(false);
              }}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#C9A35A] shrink-0">
                  Section
                </span>
                <span className="text-sm font-medium truncate">
                  {activeTabItem.label}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#C9A35A] shrink-0 transition-transform duration-200 ${
                  navMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {navMenuOpen ? (
              <div
                role="listbox"
                aria-label="Safari Desk sections"
                className="absolute left-0 top-full mt-2 z-30 w-full sm:w-72 rounded-2xl bg-[#0B140E]/90 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-1.5 space-y-0.5"
              >
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setStatusMessage('');
                        setNavMenuOpen(false);
                      }}
                      className={`w-full min-h-[40px] px-3.5 py-2 rounded-xl text-left text-xs sm:text-[13px] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/[0.14] text-[#FFFCF5]'
                          : 'text-[#F4EFE5]/78 hover:text-[#FFFCF5] hover:bg-white/[0.07]'
                      }`}
                    >
                      <span className="truncate">{tab.label}</span>
                      {active ? (
                        <Check className="w-3.5 h-3.5 text-[#C9A35A] shrink-0" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>

        {/* Workspace Container (Selector 1: div:nth-of-type(4) > div:nth-of-type(1) > button:nth-of-type(1)) */}
        {activeTab === 'overview' ? (
          <div className="space-y-6">
            {currentRole === 'photographer' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('scrapbook')}
                  className="rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-6 text-left space-y-2.5 cursor-pointer"
                >
                  <Camera className="w-6 h-6 text-[#C9A35A]" />
                  <h2 className="font-display text-2xl">Post a Guest Photo</h2>
                  <p className="text-xs text-[#F4EFE5]/76 leading-relaxed">
                    Pin new tilted prints &amp; memories directly onto the Client
                    Scrapbook ({adminScrapbook.length} prints).
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('covers')}
                  className="rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-6 text-left space-y-2.5 cursor-pointer"
                >
                  <Plus className="w-6 h-6 text-[#C9A35A]" />
                  <h2 className="font-display text-2xl">Swap Cover Photos</h2>
                  <p className="text-xs text-[#F4EFE5]/76 leading-relaxed">
                    Update hero photos across journeys, parks, islands, and
                    stories without touching rates.
                  </p>
                </button>
                <Link
                  to="/scrapbook"
                  className="rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-6 text-left space-y-2.5 block"
                >
                  <Compass className="w-6 h-6 text-[#C9A35A]" />
                  <h2 className="font-display text-2xl">View Live Scrapbook</h2>
                  <p className="text-xs text-[#F4EFE5]/76 leading-relaxed">
                    See how guests experience your pinned 35mm rolls and ocean
                    postcards live.
                  </p>
                </Link>
              </div>
            ) : currentRole === 'guide' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('stories')}
                  className="rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-6 text-left space-y-2.5 cursor-pointer"
                >
                  <Compass className="w-6 h-6 text-[#C9A35A]" />
                  <h2 className="font-display text-2xl">
                    Field Journal Dispatches ({adminStories.length})
                  </h2>
                  <p className="text-xs text-[#F4EFE5]/76 leading-relaxed">
                    Share trail conditions, wildlife sightings, and seasonal field
                    stories.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('destinations')}
                  className="rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-6 text-left space-y-2.5 cursor-pointer"
                >
                  <Plus className="w-6 h-6 text-[#C9A35A]" />
                  <h2 className="font-display text-2xl">
                    Places &amp; Timing Atlas ({adminDestinations.length})
                  </h2>
                  <p className="text-xs text-[#F4EFE5]/76 leading-relaxed">
                    Update best season notes, terrain descriptions, and featured
                    parks.
                  </p>
                </button>
              </div>
            ) : currentRole === 'concierge' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className="rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-6 text-left space-y-2.5 cursor-pointer"
                >
                  <MessageSquare className="w-6 h-6 text-[#C9A35A]" />
                  <h2 className="font-display text-2xl">
                    Traveler Inquiries ({openInquiriesCount} new)
                  </h2>
                  <p className="text-xs text-[#F4EFE5]/76 leading-relaxed">
                    Reply directly on WhatsApp and track quote notes for incoming
                    guests.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('tours')}
                  className="rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-6 text-left space-y-2.5 cursor-pointer"
                >
                  <Plus className="w-6 h-6 text-[#C9A35A]" />
                  <h2 className="font-display text-2xl">
                    Journeys &amp; Charters ({adminTours.length})
                  </h2>
                  <p className="text-xs text-[#F4EFE5]/76 leading-relaxed">
                    Publish safaris, yacht parties, custom group rates, and new
                    experiences.
                  </p>
                </button>
              </div>
            ) : (
              <>
                {/* Borderless smoked-glass primary action tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('tours')}
                    className="flex items-center justify-between gap-3 rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-5 text-left cursor-pointer"
                  >
                    <div>
                      <p className="font-display text-xl text-[#FFFCF5]">
                        Journeys &amp; Yachts
                      </p>
                      <p className="text-xs text-[#F4EFE5]/72 mt-1">
                        Safaris, charters &amp; {customServiceCount} custom lines
                      </p>
                    </div>
                    <Plus className="w-5 h-5 text-[#C9A35A] shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scrapbook')}
                    className="flex items-center justify-between gap-3 rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-5 text-left cursor-pointer"
                  >
                    <div>
                      <p className="font-display text-xl text-[#FFFCF5]">
                        Photo Studio
                      </p>
                      <p className="text-xs text-[#F4EFE5]/72 mt-1">
                        Pin tilted client &amp; film memories
                      </p>
                    </div>
                    <Camera className="w-5 h-5 text-[#C9A35A] shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('team')}
                    className="flex items-center justify-between gap-3 rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-5 text-left cursor-pointer"
                  >
                    <div>
                      <p className="font-display text-xl text-[#FFFCF5]">
                        Team &amp; Roles
                      </p>
                      <p className="text-xs text-[#F4EFE5]/72 mt-1">
                        {pendingRequestsCount > 0
                          ? `${pendingRequestsCount} awaiting approval`
                          : 'Invite photographers & guides'}
                      </p>
                    </div>
                    <Users className="w-5 h-5 text-[#C9A35A] shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="flex items-center justify-between gap-3 rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] p-5 text-left cursor-pointer"
                  >
                    <div>
                      <p className="font-display text-xl text-[#FFFCF5]">
                        Guest Inquiries
                      </p>
                      <p className="text-xs text-[#F4EFE5]/72 mt-1">
                        {openInquiriesCount} open WhatsApp requests
                      </p>
                    </div>
                    <MessageSquare className="w-5 h-5 text-[#C9A35A] shrink-0" />
                  </button>
                </div>

                {/* Borderless smoked-glass metrics row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    { label: 'Journeys', value: adminTours.length },
                    { label: 'Scrapbook Prints', value: adminScrapbook.length },
                    { label: 'Places', value: adminDestinations.length },
                    { label: 'Stories', value: adminStories.length },
                    { label: 'New Inquiries', value: openInquiriesCount },
                    {
                      label: 'Team Members',
                      value: teamStaff.length + (isTrueManager ? 1 : 0),
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl glass-surface p-4 sm:p-5"
                    >
                      <p className="font-mono text-[11px] text-[#C9A35A]/85 mb-1">
                        {stat.label}
                      </p>
                      <p className="font-price text-2xl sm:text-3xl font-semibold text-[#FFFCF5]">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                {statusMessage ? (
                  <p
                    role="status"
                    className="text-sm rounded-2xl glass-surface text-[#FFFCF5] px-4 py-3"
                  >
                    {statusMessage}
                  </p>
                ) : null}

                {errorMessage ? (
                  <p
                    role="alert"
                    className="text-sm rounded-2xl text-[#ffb8a0] bg-[#B8613B]/20 px-4 py-3 break-words"
                  >
                    {errorMessage}
                  </p>
                ) : null}

                {/* Cloud sync / catalog seeding strip */}
                {isTrueManager ? (
                  <div className="rounded-3xl glass-surface p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-1.5 max-w-xl">
                      <p className="script-kicker mb-0.5">Live Cloud Database</p>
                      <h2 className="font-display text-2xl text-[#FFFCF5]">
                        Sync default catalog to Firestore
                      </h2>
                      <p className="text-xs sm:text-sm text-[#F4EFE5]/76 leading-relaxed">
                        Writes any missing bundled journeys ({INITIAL_TOURS.length}
                        ), scrapbook prints ({INITIAL_SCRAPBOOK.length}), places (
                        {INITIAL_DESTINATIONS.length}), stories (
                        {INITIAL_STORIES.length}), and settings into Firestore.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedData}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors shrink-0 disabled:opacity-60 cursor-pointer"
                    >
                      <Database className="w-4 h-4" />
                      {seeding ? 'Syncing...' : 'Seed live catalog'}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-3xl glass-surface p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-1.5 max-w-xl">
                      <p className="script-kicker mb-0.5">Cloud Publishing</p>
                      <h2 className="font-display text-2xl text-[#FFFCF5]">
                        Editing locally in password-protected workspace
                      </h2>
                      <p className="text-xs sm:text-sm text-[#F4EFE5]/76 leading-relaxed">
                        Switch between Photographer, Field Guide, Concierge, and
                        Manager roles above. To push edits directly into the live
                        Firestore database across devices, connect your owner cloud
                        account below.
                      </p>
                    </div>
                    {!user ? (
                      <button
                        type="button"
                        onClick={() => void handleCloudSyncConnect()}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full bg-white/[0.12] text-[#FFFCF5] text-sm font-medium hover:bg-[#FFFCF5] hover:text-[#0B140E] transition-colors shrink-0 cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        Connect Cloud Sync
                      </button>
                    ) : null}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {statusMessage ? (
              <p
                role="status"
                className="text-sm rounded-2xl glass-surface text-[#FFFCF5] px-4 py-3"
              >
                {statusMessage}
              </p>
            ) : null}

            {errorMessage ? (
              <p
                role="alert"
                className="text-sm rounded-2xl text-[#ffb8a0] bg-[#B8613B]/20 px-4 py-3 break-words"
              >
                {errorMessage}
              </p>
            ) : null}

            <div className="rounded-3xl bg-[#F4EFE5]/[0.96] backdrop-blur-2xl text-[#122117] p-5 sm:p-7 shadow-[0_28px_70px_rgba(0,0,0,0.52)]">
              {activeTab === 'tours' ? (
                <ToursManager
                  tours={adminTours}
                  customCategories={settings.customCategories}
                  adminUid={activeUid}
                  showcaseMode={isShowcaseMode}
                  onShowcaseChange={handleShowcaseToursChange}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}

              {activeTab === 'scrapbook' ? (
                <ScrapbookManager
                  items={adminScrapbook}
                  customCategories={settings.customCategories}
                  adminUid={activeUid}
                  showcaseMode={isShowcaseMode}
                  onShowcaseChange={handleShowcaseScrapbookChange}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}

              {activeTab === 'covers' ? (
                <CoverPhotosManager
                  tours={adminTours}
                  destinations={adminDestinations}
                  stories={adminStories}
                  staffUid={activeUid}
                  showcaseMode={isShowcaseMode}
                  onShowcaseCoverUpdate={handleShowcaseCoverUpdate}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}

              {activeTab === 'destinations' ? (
                <DestinationsManager
                  destinations={adminDestinations}
                  adminUid={activeUid}
                  showcaseMode={isShowcaseMode}
                  onShowcaseChange={handleShowcaseDestinationsChange}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}

              {activeTab === 'stories' ? (
                <StoriesManager
                  stories={adminStories}
                  adminUid={activeUid}
                  showcaseMode={isShowcaseMode}
                  onShowcaseChange={handleShowcaseStoriesChange}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}

              {activeTab === 'inquiries' ? (
                <InquiriesManager
                  inquiries={adminInquiries}
                  showcaseMode={isShowcaseMode}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}

              {activeTab === 'team' && canAccessManagerTabs ? (
                <TeamManager
                  staff={teamStaff}
                  invites={teamInvites}
                  requests={roleRequests}
                  managerUid={activeUid}
                  showcaseMode={isShowcaseMode}
                  onShowcaseTeamChange={(next) => {
                    if (next.staff) setTeamStaff(next.staff);
                    if (next.invites) setTeamInvites(next.invites);
                    if (next.requests) setRoleRequests(next.requests);
                  }}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}

              {activeTab === 'settings' && canAccessManagerTabs ? (
                <SettingsManager
                  settings={settings}
                  adminUid={activeUid}
                  showcaseMode={isShowcaseMode}
                  onShowcaseChange={handleShowcaseSettingsChange}
                  onChanged={handleDataChanged}
                  onStatus={setStatusMessage}
                />
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
