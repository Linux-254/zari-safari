import {
  ArrowUpRight,
  Camera,
  Compass,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  Lock,
  MessageSquare,
  RefreshCw,
  Settings,
  ShieldCheck,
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
} from '../lib/cmsService';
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
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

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

  useEffect(() => {
    if (claimedInvite) {
      setStatusMessage(
        `Access unlocked for ${STAFF_ROLE_META[claimedInvite.role].label}.`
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
          : 'Could not load Safari Desk records.'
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
      <div className="relative min-h-screen bg-[#0B140E] text-[#FFFCF5] pt-16 sm:pt-24 pb-10 sm:pb-16 px-3 sm:px-8 flex items-center justify-center overflow-hidden">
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

        <div className="relative z-10 w-full max-w-md rounded-2xl sm:rounded-3xl glass-surface p-4 sm:p-10 space-y-4 sm:space-y-6">
          <div className="flex items-center gap-3">
            <BrandMark className="h-11 sm:h-14 w-auto shrink-0" />
            <div>
              <p className="script-kicker mb-0.5">Private Operations</p>
              <h1 className="font-display text-xl sm:text-3xl text-[#FFFCF5] leading-tight">
                Safari Team Desk
              </h1>
            </div>
          </div>

          {checkingAuth ? (
            <div className="py-6 flex items-center justify-center gap-3 text-xs sm:text-sm text-[#F4EFE5]/75">
              <RefreshCw className="w-4 h-4 animate-spin text-[#C9A35A]" />
              Checking desk security...
            </div>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-3 sm:space-y-4">
              <p className="text-xs sm:text-sm text-[#F4EFE5]/78 leading-snug sm:leading-relaxed">
                {isClaimFlow
                  ? 'Temporary session setup only — this resets when the server restarts. For a permanent password, set ADMIN_PASSWORD in Vercel and redeploy.'
                  : 'Enter your team password to unlock the Safari Desk.'}
              </p>

              {authError ? (
                <p
                  role="alert"
                  className="text-xs sm:text-sm rounded-xl text-[#ffb8a0] bg-[#B8613B]/20 px-3 py-2 sm:px-4 sm:py-3"
                >
                  {authError}
                </p>
              ) : null}

              <div className="space-y-1">
                <label
                  htmlFor="admin-password"
                  className="block font-mono text-[11px] text-[#C9A35A]"
                >
                  {isClaimFlow ? 'Temporary password (min 8 characters)' : 'Admin password'}
                </label>
                <div className="relative">
                  <KeyRound
                    aria-hidden="true"
                    className="w-4 h-4 text-[#F4EFE5]/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isClaimFlow ? 'new-password' : 'current-password'}
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter password"
                    className="w-full min-h-[40px] sm:min-h-[46px] pl-9 pr-10 rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.13]"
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
                <div className="space-y-1">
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
                    className="w-full min-h-[40px] sm:min-h-[46px] px-3.5 sm:px-4 rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.13]"
                  />
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submittingAuth}
                className="w-full min-h-[40px] sm:min-h-[46px] rounded-lg bg-[#C9A35A] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#DFB567] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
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

  const tabsByRole: Record<StaffRole, { id: DeskTab; label: string; count?: number }[]> = {
    photographer: [
      { id: 'overview', label: 'Photo Studio' },
      { id: 'scrapbook', label: 'Client Scrapbook', count: adminScrapbook.length },
      { id: 'covers', label: 'Cover Photos' },
    ],
    guide: [
      { id: 'overview', label: 'Field Desk' },
      { id: 'stories', label: 'Field Stories', count: adminStories.length },
      { id: 'destinations', label: 'Places Atlas', count: adminDestinations.length },
    ],
    concierge: [
      { id: 'overview', label: 'Concierge Desk' },
      { id: 'inquiries', label: 'Inquiries', count: openInquiriesCount },
      { id: 'tours', label: 'Journeys & Charters', count: adminTours.length },
    ],
    manager: [
      { id: 'overview', label: 'Overview' },
      { id: 'tours', label: 'Journeys', count: adminTours.length },
      { id: 'scrapbook', label: 'Scrapbook', count: adminScrapbook.length },
      { id: 'covers', label: 'Cover Photos' },
      { id: 'destinations', label: 'Places', count: adminDestinations.length },
      { id: 'stories', label: 'Stories', count: adminStories.length },
      { id: 'inquiries', label: 'Inquiries', count: openInquiriesCount },
      {
        id: 'team',
        label: 'Team & Roles',
        count:
          pendingRequestsCount > 0
            ? pendingRequestsCount
            : teamStaff.length + (isTrueManager ? 1 : 0),
      },
      { id: 'settings', label: 'Settings' },
    ],
  };

  const tabs = tabsByRole[currentRole];
  const roleMeta = STAFF_ROLE_META[currentRole];
  const backdropKey = ROLE_BACKDROP_MAP[currentRole] ?? 'amboseli';

  const roleActionCards: Record<
    StaffRole,
    {
      title: string;
      description: string;
      cta: string;
      imageKey: ImageKey;
      icon: typeof Camera;
      tab?: DeskTab;
      to?: string;
    }[]
  > = {
    photographer: [
      {
        title: 'Post a Guest Photo',
        description: `Pin tilted prints, 5-photo stacks, and video clips (${adminScrapbook.length} live).`,
        cta: 'Open Scrapbook',
        imageKey: 'mara-lion',
        icon: Camera,
        tab: 'scrapbook',
      },
      {
        title: 'Swap Cover Photos',
        description: 'Refresh hero photography across journeys, places, and stories.',
        cta: 'Manage Covers',
        imageKey: 'mombasa-dhow',
        icon: ImageIcon,
        tab: 'covers',
      },
      {
        title: 'View Live Scrapbook',
        description: 'Preview how travelers experience your pinned 35mm film rolls.',
        cta: 'Open Gallery',
        imageKey: 'diani-aerial',
        icon: Compass,
        to: '/scrapbook',
      },
    ],
    guide: [
      {
        title: 'Field Journal Stories',
        description: `Publish sightings, trail notes, and short dispatches (${adminStories.length} total).`,
        cta: 'Write Story',
        imageKey: 'samburu-elephants',
        icon: Compass,
        tab: 'stories',
      },
      {
        title: 'Places & Timing Atlas',
        description: `Maintain best seasons, regions, and park details (${adminDestinations.length} places).`,
        cta: 'Edit Places',
        imageKey: 'kilimanjaro',
        icon: ImageIcon,
        tab: 'destinations',
      },
    ],
    concierge: [
      {
        title: 'Traveler Inquiries',
        description: `${openInquiriesCount} open requests ready for WhatsApp replies and notes.`,
        cta: 'Review Inbox',
        imageKey: 'zanzibar',
        icon: MessageSquare,
        tab: 'inquiries',
      },
      {
        title: 'Journeys & Charters',
        description: `Manage safaris, yacht parties, rates, and availability (${adminTours.length} listings).`,
        cta: 'Manage Trips',
        imageKey: 'mombasa-dhow',
        icon: Compass,
        tab: 'tours',
      },
    ],
    manager: [
      {
        title: 'Journeys & Yachts',
        description: `Safaris, charters & ${customServiceCount} custom service lines.`,
        cta: 'Manage Journeys',
        imageKey: 'serengeti',
        icon: Compass,
        tab: 'tours',
      },
      {
        title: 'Photo Studio',
        description: `Pin 5-photo stacks, film prints & cover updates.`,
        cta: 'Open Studio',
        imageKey: 'mara-lion',
        icon: Camera,
        tab: 'scrapbook',
      },
      {
        title: 'Guest Inquiries',
        description: `${openInquiriesCount} open WhatsApp requests in queue.`,
        cta: 'Open Inbox',
        imageKey: 'zanzibar',
        icon: MessageSquare,
        tab: 'inquiries',
      },
      {
        title: 'Team & Roles',
        description:
          pendingRequestsCount > 0
            ? `${pendingRequestsCount} role requests awaiting approval.`
            : 'Manage Photographer, Guide, Concierge & Manager access.',
        cta: 'Manage Team',
        imageKey: 'amboseli',
        icon: Users,
        tab: 'team',
      },
    ],
  };

  const activeCards = roleActionCards[currentRole];

  return (
    <div className="relative pt-16 sm:pt-24 lg:pt-28 pb-14 sm:pb-20 min-h-screen bg-[#0B140E] text-[#FFFCF5] overflow-hidden">
      {/* Blurred expedition photography backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <VisualPlate
          imageKey={backdropKey}
          className="w-full h-full"
          imgClassName="scale-125 blur-3xl opacity-34 saturate-125 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/82 via-[#0E1C14]/74 to-[#0B140E]/96" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-8 space-y-4 sm:space-y-6">
        {/* Top Role Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-5 border-b border-white/12">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark className="h-11 sm:h-16 w-auto shrink-0" />
            <div className="min-w-0 space-y-0.5">
              <p className="script-kicker mb-0.5">{roleMeta.label}</p>
              <h1 className="font-display text-2xl sm:text-3xl text-[#FFFCF5] leading-tight">
                {currentRole === 'photographer'
                  ? 'Safari Photo Studio'
                  : currentRole === 'guide'
                    ? 'Field Guide Desk'
                    : currentRole === 'concierge'
                      ? 'Trip Concierge Desk'
                      : 'Zane Malik Safari Desk'}
              </h1>
              <p className="font-sans text-xs text-[#F4EFE5]/68 truncate max-w-[280px] sm:max-w-none">
                {staffRole && user?.email
                  ? `${user.email} · ${roleMeta.permissionsSummary}`
                  : roleMeta.permissionsSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadRoleRecords()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-lg glass-surface glass-surface-interactive text-xs sm:text-sm font-medium text-[#FFFCF5] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#C9A35A] ${loading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void handleLockDesk()}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-lg bg-[#C9A35A] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#DFB567] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock Desk
            </button>
          </div>
        </header>

        {/* Unified Workspace Toolbar: Role Switcher + Section Tabs */}
        <div className="rounded-xl sm:rounded-2xl glass-surface overflow-hidden">
          {canSwitchRoles ? (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 px-2.5 sm:px-4 py-2 sm:py-2.5 border-b border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C9A35A] shrink-0" aria-hidden="true" />
                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#C9A35A] whitespace-nowrap shrink-0">
                  Role View
                </span>
                <div
                  role="tablist"
                  aria-label="Preview Safari Desk role"
                  className="flex items-center gap-1 overflow-x-auto route-rail-scroll"
                >
                  {ROLE_ORDER.map((r) => {
                    const active = currentRole === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSwitchRole(r)}
                        className={`min-h-[30px] sm:min-h-[34px] px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#FFFCF5] text-[#0B140E] font-semibold'
                            : 'text-[#F4EFE5]/78 hover:text-[#FFFCF5] hover:bg-white/[0.08]'
                        }`}
                      >
                        {STAFF_ROLE_META[r].shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <span className="hidden lg:inline-block text-xs text-[#F4EFE5]/62 whitespace-nowrap truncate max-w-sm">
                {roleMeta.permissionsSummary}
              </span>
            </div>
          ) : null}

          <nav
            aria-label="Safari Desk sections"
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 overflow-x-auto route-rail-scroll"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setStatusMessage('');
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C9A35A]/22 text-[#FFFCF5] shadow-[inset_0_-2px_0_#C9A35A]'
                      : 'text-[#F4EFE5]/72 hover:text-[#FFFCF5] hover:bg-white/[0.06]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' ? (
                    <span
                      className={`font-mono text-[10.5px] sm:text-[11px] tabular-nums ${
                        active ? 'text-[#DFB567]' : 'text-[#F4EFE5]/48'
                      }`}
                    >
                      {tab.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Workspace Container */}
        {activeTab === 'overview' ? (
          <div className="space-y-6">
            {/* Photographic Role Action Tiles */}
            <div
              className={`grid grid-cols-1 gap-4 ${
                activeCards.length === 2
                  ? 'sm:grid-cols-2'
                  : activeCards.length === 3
                    ? 'md:grid-cols-3'
                    : 'sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {activeCards.map((card) => {
                const Icon = card.icon;
                const inner = (
                  <>
                    <VisualPlate
                      imageKey={card.imageKey}
                      className="absolute inset-0 w-full h-full"
                      imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/94 via-[#0B140E]/68 to-[#0B140E]/28 group-hover:from-[#0B140E]/90 transition-colors"
                    />
                    <div className="relative z-10 flex flex-col justify-between h-full min-h-[196px] p-5 text-left">
                      <div className="flex items-start justify-between gap-3">
                        <span className="w-9 h-9 rounded-lg bg-[#0B140E]/55 backdrop-blur-md text-[#DFB567] inline-flex items-center justify-center border border-white/12">
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>

                      <div className="space-y-1.5 mt-8">
                        <h2 className="font-display text-xl sm:text-2xl text-[#FFFCF5] leading-snug">
                          {card.title}
                        </h2>
                        <p className="text-xs text-[#F4EFE5]/80 leading-relaxed line-clamp-2">
                          {card.description}
                        </p>
                        <div className="pt-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFCF5]/14 backdrop-blur-sm border border-white/18 text-xs font-semibold text-[#FFFCF5] group-hover:bg-[#C9A35A] group-hover:text-[#0B140E] group-hover:border-[#C9A35A] transition-colors">
                            {card.cta}
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                );

                if (card.to) {
                  return (
                    <Link
                      key={card.title}
                      to={card.to}
                      className="group relative rounded-2xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.42)] border border-white/10 block focus-visible:outline-[#C9A35A]"
                    >
                      {inner}
                    </Link>
                  );
                }

                return (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => card.tab && setActiveTab(card.tab)}
                    className="group relative rounded-2xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.42)] border border-white/10 w-full cursor-pointer focus-visible:outline-[#C9A35A]"
                  >
                    {inner}
                  </button>
                );
              })}
            </div>

            {currentRole === 'manager' ? (
              <>
                {/* Unified hairline metrics strip (clickable to jump to each section) */}
                <div className="rounded-2xl glass-surface grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden">
                  {(
                    [
                      { label: 'Journeys', value: adminTours.length, tab: 'tours' },
                      { label: 'Scrapbook', value: adminScrapbook.length, tab: 'scrapbook' },
                      { label: 'Places', value: adminDestinations.length, tab: 'destinations' },
                      { label: 'Stories', value: adminStories.length, tab: 'stories' },
                      { label: 'New Inquiries', value: openInquiriesCount, tab: 'inquiries' },
                      {
                        label: 'Team',
                        value: teamStaff.length + (isTrueManager ? 1 : 0),
                        tab: 'team',
                      },
                    ] as { label: string; value: number; tab: DeskTab }[]
                  ).map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className="p-4 sm:p-5 text-left hover:bg-white/[0.06] transition-colors cursor-pointer group"
                    >
                      <p className="font-mono text-[11px] text-[#C9A35A]/85 group-hover:text-[#DFB567] mb-1 truncate">
                        {stat.label}
                      </p>
                      <p className="font-price text-2xl sm:text-3xl font-semibold text-[#FFFCF5] tabular-nums">
                        {stat.value}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Role quick-directory strip */}
                <div className="rounded-2xl glass-surface p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#C9A35A]">
                        Workspace Roles
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl text-[#FFFCF5]">
                        Quick access by team role
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('settings')}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg border border-white/18 text-xs font-medium text-[#FFFCF5] hover:bg-white/[0.1] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#C9A35A]" />
                        Site Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('team')}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg bg-[#FFFCF5] text-[#0B140E] text-xs font-semibold hover:bg-[#C9A35A] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Manage Roles
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                    {ROLE_ORDER.map((r) => {
                      const meta = STAFF_ROLE_META[r];
                      const active = currentRole === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handleSwitchRole(r)}
                          className={`rounded-xl p-4 text-left border transition-colors cursor-pointer space-y-1.5 ${
                            active
                              ? 'bg-[#C9A35A]/14 border-[#C9A35A]/55'
                              : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/22'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-base text-[#FFFCF5]">
                              {meta.shortLabel}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#C9A35A] shrink-0" />
                          </div>
                          <p className="text-[11px] text-[#F4EFE5]/70 leading-relaxed line-clamp-2">
                            {meta.permissionsSummary}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : null}

            {statusMessage ? (
              <p
                role="status"
                className="text-sm rounded-xl glass-surface text-[#FFFCF5] px-4 py-3"
              >
                {statusMessage}
              </p>
            ) : null}

            {errorMessage ? (
              <p
                role="alert"
                className="text-sm rounded-xl text-[#ffb8a0] bg-[#B8613B]/20 px-4 py-3 break-words"
              >
                {errorMessage}
              </p>
            ) : null}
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

            <div className="rounded-2xl sm:rounded-3xl bg-[#F4EFE5]/[0.96] backdrop-blur-2xl text-[#122117] p-3 sm:p-7 shadow-[0_28px_70px_rgba(0,0,0,0.52)]">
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
