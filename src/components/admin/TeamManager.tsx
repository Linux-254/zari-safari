import {
  Camera,
  Check,
  Compass,
  MailPlus,
  MessageSquare,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  approveRoleRequestAdmin,
  createStaffInviteAdmin,
  declineRoleRequestAdmin,
  removeStaffInviteAdmin,
  removeStaffMemberAdmin,
  toggleStaffInviteAdmin,
  updateStaffMemberAdmin,
} from '../../lib/cmsService';
import {
  RoleRequest,
  STAFF_ROLE_META,
  StaffInvite,
  StaffMember,
  StaffRole,
} from '../../lib/types';
import { AdminPagination, ClearFiltersButton, usePagination } from './AdminPagination';

interface TeamManagerProps {
  staff: StaffMember[];
  invites: StaffInvite[];
  requests: RoleRequest[];
  managerUid: string;
  showcaseMode?: boolean;
  onShowcaseTeamChange?: (next: {
    staff?: StaffMember[];
    invites?: StaffInvite[];
    requests?: RoleRequest[];
  }) => void;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

const ROLE_OPTIONS: StaffRole[] = [
  'photographer',
  'guide',
  'concierge',
  'manager',
];

export function TeamManager({
  staff,
  invites,
  requests,
  managerUid,
  showcaseMode = false,
  onShowcaseTeamChange,
  onChanged,
  onStatus,
}: TeamManagerProps) {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<StaffRole>('photographer');
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [roleOverride, setRoleOverride] = useState<Record<string, StaffRole>>({});
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | StaffRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');

  const pendingRequests = requests.filter((r) => r.status === 'pending');

  const roleIcons: Record<StaffRole, typeof ShieldCheck> = {
    manager: ShieldCheck,
    photographer: Camera,
    guide: Compass,
    concierge: MessageSquare,
  };

  const roleCounts = useMemo(() => {
    const counts: Record<StaffRole, { active: number; invited: number }> = {
      manager: { active: 0, invited: 0 },
      photographer: { active: 0, invited: 0 },
      guide: { active: 0, invited: 0 },
      concierge: { active: 0, invited: 0 },
    };
    staff.forEach((m) => {
      if (counts[m.role]) counts[m.role].active += 1;
    });
    invites.forEach((i) => {
      if (counts[i.role]) counts[i.role].invited += 1;
    });
    return counts;
  }, [staff, invites]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staff.filter((m) => {
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      if (statusFilter === 'active' && !m.active) return false;
      if (statusFilter === 'paused' && m.active) return false;
      if (!q) return true;
      return (
        m.email.toLowerCase().includes(q) ||
        (m.displayName ?? '').toLowerCase().includes(q) ||
        STAFF_ROLE_META[m.role].label.toLowerCase().includes(q)
      );
    });
  }, [staff, searchQuery, roleFilter, statusFilter]);

  const filteredInvites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invites.filter((inv) => {
      if (roleFilter !== 'all' && inv.role !== roleFilter) return false;
      if (statusFilter === 'active' && !inv.active) return false;
      if (statusFilter === 'paused' && inv.active) return false;
      if (!q) return true;
      return (
        inv.email.toLowerCase().includes(q) ||
        (inv.displayName ?? '').toLowerCase().includes(q) ||
        STAFF_ROLE_META[inv.role]?.label.toLowerCase().includes(q)
      );
    });
  }, [invites, searchQuery, roleFilter, statusFilter]);

  const staffPagination = usePagination(filteredStaff, 6);
  const invitePagination = usePagination(filteredInvites, 6);
  const hasActiveFilters =
    searchQuery.trim().length > 0 || roleFilter !== 'all' || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setRoleFilter('all');
    setStatusFilter('all');
    staffPagination.setPage(1);
    invitePagination.setPage(1);
  };

  const handleInviteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes('@') || trimmed.length < 5) {
      setError('Enter a valid Google email address for the team member.');
      return;
    }

    if (showcaseMode && onShowcaseTeamChange) {
      const previewInvite: StaffInvite = {
        id: `preview-${Date.now()}`,
        email: trimmed,
        displayName: displayName.trim() || undefined,
        role,
        active: true,
        invitedBy: 'showcase-preview',
      };
      onShowcaseTeamChange({ invites: [previewInvite, ...invites] });
      setEmail('');
      setDisplayName('');
      onStatus(
        `Preview: Added ${trimmed} as ${STAFF_ROLE_META[role].label}. Sign in as Operations Manager to send live invites.`
      );
      return;
    }

    setSubmitting(true);
    try {
      await createStaffInviteAdmin({
        email: trimmed,
        displayName,
        role,
        managerUid,
      });
      setEmail('');
      setDisplayName('');
      await onChanged();
      onStatus(
        `Invited ${trimmed} as ${STAFF_ROLE_META[role].label}. Role permissions unlock once they sign in with this email.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send invite.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (req: RoleRequest) => {
    setBusyId(req.id);
    setError('');
    const chosenRole = roleOverride[req.id] ?? req.requestedRole;
    try {
      await approveRoleRequestAdmin({
        request: req,
        assignedRole: chosenRole,
        managerUid,
      });
      await onChanged();
      onStatus(
        `Approved ${req.displayName || req.email} as ${STAFF_ROLE_META[chosenRole].label}.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not approve request.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (req: RoleRequest) => {
    setBusyId(req.id);
    setError('');
    try {
      await declineRoleRequestAdmin(req.id, managerUid);
      await onChanged();
      onStatus(`Declined request from ${req.email}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not decline request.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (member: StaffMember, nextRole: StaffRole) => {
    setBusyId(member.id);
    setError('');
    try {
      await updateStaffMemberAdmin(member, nextRole, member.active, managerUid);
      await onChanged();
      onStatus(
        `Updated ${member.displayName || member.email} to ${STAFF_ROLE_META[nextRole].label}.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update role.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleMemberActive = async (member: StaffMember) => {
    setBusyId(member.id);
    setError('');
    try {
      await updateStaffMemberAdmin(
        member,
        member.role,
        !member.active,
        managerUid
      );
      await onChanged();
      onStatus(
        `${member.displayName || member.email} is now ${!member.active ? 'Active' : 'Paused'}.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveMember = async (member: StaffMember) => {
    setBusyId(member.id);
    setError('');
    try {
      await removeStaffMemberAdmin(member.id);
      await onChanged();
      onStatus(`Removed ${member.email} from team access.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not remove team member.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleInvite = async (inv: StaffInvite) => {
    if (showcaseMode && onShowcaseTeamChange) {
      onShowcaseTeamChange({
        invites: invites.map((item) =>
          item.id === inv.id ? { ...item, active: !item.active } : item
        ),
      });
      onStatus(
        `Preview: Invite for ${inv.email} ${!inv.active ? 'activated' : 'paused'}.`
      );
      return;
    }

    setBusyId(inv.id);
    setError('');
    try {
      await toggleStaffInviteAdmin(inv.id, !inv.active, managerUid);
      await onChanged();
      onStatus(`Invite for ${inv.email} ${!inv.active ? 'activated' : 'paused'}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update invite.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteInvite = async (inv: StaffInvite) => {
    if (showcaseMode && onShowcaseTeamChange) {
      onShowcaseTeamChange({
        invites: invites.filter((item) => item.id !== inv.id),
      });
      onStatus(`Preview: Deleted invite for ${inv.email}.`);
      return;
    }

    setBusyId(inv.id);
    setError('');
    try {
      await removeStaffInviteAdmin(inv.id);
      await onChanged();
      onStatus(`Deleted invite for ${inv.email}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not remove invite.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl text-[#122117]">
          Safari Team &amp; Roles
        </h2>
        <p className="text-sm text-[#1B2E1F]/75">
          Manage role permissions across photographers, field guides, concierges,
          and operations managers—filter the directory or invite new members by email.
        </p>
      </div>

      {/* Clickable Roles Overview Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ROLE_OPTIONS.map((r) => {
          const meta = STAFF_ROLE_META[r];
          const Icon = roleIcons[r];
          const active = roleFilter === r;
          const counts = roleCounts[r];
          return (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRoleFilter((prev) => (prev === r ? 'all' : r));
                staffPagination.setPage(1);
                invitePagination.setPage(1);
              }}
              className={`rounded-xl p-4 text-left border transition-all cursor-pointer space-y-2 ${
                active
                  ? 'bg-[#1B2E1F] text-[#FFFCF5] border-[#1B2E1F] shadow-sm'
                  : 'bg-[#FFFCF5] text-[#122117] border-[#1B2E1F]/14 hover:border-[#B8613B]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${
                    active
                      ? 'bg-white/12 text-[#DFB567]'
                      : 'bg-[#F4EFE5] text-[#B8613B]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-[#DFB567]' : 'text-[#1B2E1F]/65'
                  }`}
                >
                  {counts.active} active · {counts.invited} invited
                </span>
              </div>
              <div>
                <p className="font-display text-base leading-snug">{meta.shortLabel}</p>
                <p
                  className={`text-[11px] leading-relaxed mt-0.5 line-clamp-2 ${
                    active ? 'text-[#F4EFE5]/78' : 'text-[#1B2E1F]/68'
                  }`}
                >
                  {meta.permissionsSummary}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {error ? (
        <p className="text-sm text-[#8a3a1d] bg-[#B8613B]/10 border border-[#B8613B]/30 rounded-xl px-4 py-3">
          {error}
        </p>
      ) : null}

      {/* Invite a Team Member */}
      <form
        onSubmit={handleInviteSubmit}
        className="bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <MailPlus className="w-5 h-5 text-[#B8613B]" />
          <div>
            <h3 className="font-display text-lg sm:text-xl text-[#122117]">
              Invite a team member by email
            </h3>
            <p className="text-xs text-[#1B2E1F]/70">
              Pre-assign a role before connecting team authentication (e.g. Supabase Auth).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="space-y-1 text-xs sm:text-sm">
            <span className="font-medium text-[#122117]">Team Email *</span>
            <input
              type="email"
              required
              maxLength={140}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="photographer@company.com"
              className="w-full min-h-[42px] px-3 rounded-lg bg-[#F4EFE5]/55 border border-[#1B2E1F]/20 text-sm"
            />
          </label>
          <label className="space-y-1 text-xs sm:text-sm">
            <span className="font-medium text-[#122117]">Name (optional)</span>
            <input
              type="text"
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Hassan Bakari"
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4EFE5]/55 border border-[#1B2E1F]/20 text-sm"
            />
          </label>
          <label className="space-y-1 text-xs sm:text-sm">
            <span className="font-medium text-[#122117]">Role</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4EFE5]/55 border border-[#1B2E1F]/20 text-sm"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {STAFF_ROLE_META[r].label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[42px] px-5 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Inviting...' : 'Send Invite'}
            </button>
          </div>
        </div>

        <p className="text-xs text-[#1B2E1F]/70 bg-[#F4EFE5]/70 rounded-xl px-3.5 py-2.5">
          <strong>{STAFF_ROLE_META[role].label}:</strong>{' '}
          {STAFF_ROLE_META[role].summary}
        </p>
      </form>

      {/* Pending Access Requests */}
      {pendingRequests.length > 0 ? (
        <div className="bg-[#FFFCF5] border border-[#C9A35A]/60 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#B8613B]" />
              <h3 className="font-display text-xl text-[#122117]">
                Pending Access Requests ({pendingRequests.length})
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {pendingRequests.map((req) => {
              const busy = busyId === req.id;
              const selectedRole = roleOverride[req.id] ?? req.requestedRole;
              return (
                <article
                  key={req.id}
                  className="rounded-xl bg-[#F4EFE5]/60 border border-[#1B2E1F]/12 p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <p className="font-display text-lg text-[#122117]">
                      {req.displayName || req.email}
                    </p>
                    <p className="font-mono text-xs text-[#1B2E1F]/70 break-all">
                      {req.email}
                    </p>
                    {req.note ? (
                      <p className="text-xs text-[#1B2E1F]/80 bg-[#FFFCF5] rounded-lg px-3 py-2 mt-1.5">
                        &ldquo;{req.note}&rdquo;
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                    <select
                      aria-label={`Assign role for ${req.email}`}
                      value={selectedRole}
                      onChange={(e) =>
                        setRoleOverride({
                          ...roleOverride,
                          [req.id]: e.target.value as StaffRole,
                        })
                      }
                      className="min-h-[40px] px-3 rounded-lg bg-[#FFFCF5] border border-[#1B2E1F]/20 text-xs flex-1"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {STAFF_ROLE_META[r].label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleApprove(req)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-xs font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDecline(req)}
                        aria-label={`Decline ${req.email}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#B8613B]/35 text-[#8a3a1d] hover:bg-[#B8613B]/10 disabled:opacity-60 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Directory Search & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-3">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-[#1B2E1F]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              staffPagination.setPage(1);
              invitePagination.setPage(1);
            }}
            placeholder="Search name, email, role..."
            aria-label="Search team directory"
            className="w-full min-h-[38px] pl-9 pr-3 rounded-lg bg-[#F4EFE5]/60 border border-[#1B2E1F]/18 text-sm focus:outline-none focus:border-[#1B2E1F]"
          />
        </div>
        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as 'all' | StaffRole);
            staffPagination.setPage(1);
            invitePagination.setPage(1);
          }}
          className="min-h-[38px] px-3 rounded-lg bg-[#F4EFE5]/60 border border-[#1B2E1F]/18 text-xs sm:text-sm"
        >
          <option value="all">All roles</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {STAFF_ROLE_META[r].label}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1 p-1 bg-[#F4EFE5]/75 rounded-lg">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'paused', label: 'Paused' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setStatusFilter(opt.id);
                staffPagination.setPage(1);
                invitePagination.setPage(1);
              }}
              className={`min-h-[30px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === opt.id
                  ? 'bg-[#1B2E1F] text-[#FFFCF5]'
                  : 'text-[#1B2E1F]/72 hover:text-[#122117]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
      </div>

      {/* Active Team Members + Open Invites */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#1B2E1F]" />
              <h3 className="font-display text-xl text-[#122117]">
                Active Team Members ({filteredStaff.length})
              </h3>
            </div>
          </div>

          {staffPagination.pageItems.length === 0 ? (
            <p className="text-sm text-[#1B2E1F]/65 py-4">
              {staff.length === 0
                ? 'No additional staff members added yet. Invite your photographer, field guide, or concierge above.'
                : 'No team members match your current filters.'}
            </p>
          ) : (
            <div className="space-y-3">
              {staffPagination.pageItems.map((member) => {
                const busy = busyId === member.id;
                return (
                  <article
                    key={member.id}
                    className="rounded-lg bg-[#F4EFE5]/55 border border-[#1B2E1F]/10 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-[#122117] truncate">
                          {member.displayName || member.email}
                        </p>
                        <p className="font-mono text-[11px] text-[#1B2E1F]/70 truncate">
                          {member.email}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-[10px] shrink-0 ${
                          member.active ? 'text-[#1B2E1F] font-semibold' : 'text-[#8a3a1d]'
                        }`}
                      >
                        {member.active ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Role for ${member.email}`}
                        disabled={busy}
                        value={member.role}
                        onChange={(e) =>
                          void handleRoleChange(
                            member,
                            e.target.value as StaffRole
                          )
                        }
                        className="min-h-[38px] px-3 rounded-lg bg-[#FFFCF5] border border-[#1B2E1F]/20 text-xs flex-1 min-w-[150px]"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {STAFF_ROLE_META[r].label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleMemberActive(member)}
                        aria-label={
                          member.active ? 'Pause access' : 'Restore access'
                        }
                        className="min-h-[38px] px-3 rounded-lg border border-[#1B2E1F]/20 bg-[#FFFCF5] text-xs font-medium inline-flex items-center gap-1 hover:bg-[#EAE3D5] cursor-pointer"
                      >
                        {member.active ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            Activate
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleRemoveMember(member)}
                        aria-label={`Remove ${member.email}`}
                        className="w-[38px] h-[38px] rounded-lg border border-[#B8613B]/35 text-[#8a3a1d] inline-flex items-center justify-center hover:bg-[#B8613B]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <AdminPagination
            totalItems={staffPagination.totalItems}
            currentPage={staffPagination.page}
            pageSize={staffPagination.pageSize}
            itemLabel="members"
            onPageChange={staffPagination.setPage}
            onPageSizeChange={staffPagination.setPageSize}
          />
        </div>

        <div className="bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-xl text-[#122117]">
            Pending Email Invites ({filteredInvites.length})
          </h3>
          {invitePagination.pageItems.length === 0 ? (
            <p className="text-sm text-[#1B2E1F]/65 py-4">
              {invites.length === 0
                ? 'No email invites waiting. Use the invite form above to pre-authorize any team member by email.'
                : 'No invites match your current filters.'}
            </p>
          ) : (
            <div className="space-y-3">
              {invitePagination.pageItems.map((inv) => {
                const busy = busyId === inv.id;
                return (
                  <article
                    key={inv.id}
                    className="rounded-lg bg-[#F4EFE5]/55 border border-[#1B2E1F]/10 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-medium text-sm text-[#122117] truncate">
                        {inv.displayName ? `${inv.displayName} · ` : ''}
                        <span className="font-mono text-xs">{inv.email}</span>
                      </p>
                      <p className="font-mono text-[11px] text-[#B8613B]">
                        {STAFF_ROLE_META[inv.role]?.label || inv.role} ·{' '}
                        {inv.active ? 'Ready to claim' : 'Paused'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleInvite(inv)}
                        className="min-h-[36px] px-3 rounded-lg border border-[#1B2E1F]/20 bg-[#FFFCF5] text-xs font-medium hover:bg-[#EAE3D5] cursor-pointer"
                      >
                        {inv.active ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteInvite(inv)}
                        aria-label={`Delete invite for ${inv.email}`}
                        className="w-9 h-9 rounded-lg border border-[#B8613B]/35 text-[#8a3a1d] inline-flex items-center justify-center hover:bg-[#B8613B]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <AdminPagination
            totalItems={invitePagination.totalItems}
            currentPage={invitePagination.page}
            pageSize={invitePagination.pageSize}
            itemLabel="invites"
            onPageChange={invitePagination.setPage}
            onPageSizeChange={invitePagination.setPageSize}
          />
        </div>
      </div>
    </div>
  );
}
