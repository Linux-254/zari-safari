import { ArrowUpRight, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { removeInquiryAdmin, updateInquiryAdmin } from '../../lib/cmsService';
import { Inquiry, InquiryStatus } from '../../lib/types';
import { AdminPagination, ClearFiltersButton, usePagination } from './AdminPagination';

interface InquiriesManagerProps {
  inquiries: Inquiry[];
  showcaseMode?: boolean;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  archived: 'Archived',
};

export function InquiriesManager({
  inquiries,
  showcaseMode = false,
  onChanged,
  onStatus,
}: InquiriesManagerProps) {
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [statusDraft, setStatusDraft] = useState<Record<string, InquiryStatus>>(
    {}
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.interest.toLowerCase().includes(q) ||
        (inq.email ?? '').toLowerCase().includes(q) ||
        (inq.phone ?? '').toLowerCase().includes(q) ||
        (inq.tripType ?? '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, searchQuery, statusFilter]);

  const pagination = usePagination(filteredInquiries, 5);
  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    pagination.setPage(1);
  };

  const handleSave = async (inq: Inquiry) => {
    if (showcaseMode) {
      onStatus('Connect your database backend to update live inquiries.');
      return;
    }
    setError('');
    setBusyId(inq.id);
    try {
      await updateInquiryAdmin(
        inq.id,
        statusDraft[inq.id] ?? inq.status,
        notesDraft[inq.id] ?? inq.adminNote ?? ''
      );
      await onChanged();
      onStatus(`Updated inquiry from ${inq.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update inquiry.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (inq: Inquiry) => {
    if (showcaseMode) {
      onStatus('Connect your database backend to manage live inquiries.');
      return;
    }
    setError('');
    setBusyId(inq.id);
    try {
      await removeInquiryAdmin(inq.id);
      await onChanged();
      onStatus(`Removed inquiry from ${inq.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete inquiry.');
    } finally {
      setBusyId(null);
    }
  };

  const formatTimestamp = (value: unknown): string => {
    if (
      value &&
      typeof value === 'object' &&
      'toDate' in value &&
      typeof (value as { toDate: () => Date }).toDate === 'function'
    ) {
      return (value as { toDate: () => Date }).toDate().toLocaleString();
    }
    return 'Just now';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-[#122117]">
          Booking &amp; Quote Inquiries
        </h2>
        <p className="text-sm text-[#1B2E1F]/75">
          Private inbox readable only by verified admins. Track status and reply
          notes for every incoming planning request.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-[#8a3a1d] bg-[#B8613B]/10 border border-[#B8613B]/30 px-4 py-3">
          {error}
        </p>
      ) : null}

      {/* Search & status filter bar */}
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
              pagination.setPage(1);
            }}
            placeholder="Search traveler, phone, email, route..."
            aria-label="Search inquiries"
            className="w-full min-h-[38px] pl-9 pr-3 rounded-lg bg-[#F4EFE5]/60 border border-[#1B2E1F]/18 text-sm focus:outline-none focus:border-[#1B2E1F]"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F4EFE5]/75 rounded-lg overflow-x-auto route-rail-scroll">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'new', label: 'New' },
              { id: 'contacted', label: 'Contacted' },
              { id: 'quoted', label: 'Quoted' },
              { id: 'archived', label: 'Archived' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setStatusFilter(opt.id);
                pagination.setPage(1);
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
        <span className="font-mono text-[11px] text-[#1B2E1F]/65 tabular-nums lg:ml-auto whitespace-nowrap">
          {filteredInquiries.length} of {inquiries.length}
        </span>
      </div>

      {pagination.pageItems.length === 0 ? (
        <div className="bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-8 text-center space-y-3 text-sm text-[#1B2E1F]/70">
          <p>
            {inquiries.length === 0
              ? showcaseMode
                ? 'Traveler phone numbers and custom trip inquiries remain protected in preview mode. Connect your backend database (e.g. Supabase) to view live incoming requests and reply directly on WhatsApp.'
                : 'No traveler inquiries have been submitted yet. New requests from the Quote page, Journey pages, and planning dialog will appear here automatically.'
              : 'No inquiries match your search or status filter.'}
          </p>
          {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
        </div>
      ) : (
        <div className="space-y-4">
          {pagination.pageItems.map((inq) => {
            const currentStatus = statusDraft[inq.id] ?? inq.status;
            const currentNote = notesDraft[inq.id] ?? inq.adminNote ?? '';
            const phoneDigits = (inq.phone || inq.contact || '').replace(/[^\d]/g, '');
            const replyUrl =
              phoneDigits.length >= 9
                ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                    `Hello ${inq.name}, thank you for writing to Zane Malik Safaris regarding ${inq.interest}.`
                  )}`
                : null;

            return (
              <article
                key={inq.id}
                className="bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B2E1F]/10 pb-4">
                  <div className="space-y-1">
                    <p className="font-mono text-xs text-[#B8613B]">
                      {STATUS_LABELS[inq.status]} · {inq.source} ·{' '}
                      {formatTimestamp(inq.createdAt)}
                    </p>
                    <h3 className="font-display text-xl text-[#122117]">
                      {inq.name}
                    </h3>
                    <p className="text-sm text-[#1B2E1F]/80">
                      {inq.tripType ? (
                        <>
                          <strong>Type:</strong> {inq.tripType} ·{' '}
                        </>
                      ) : null}
                      <strong>Route:</strong> {inq.interest} ·{' '}
                      <strong>Timing:</strong> {inq.preferredDate || inq.timing}
                      {inq.travelersCount
                        ? ` · ${inq.travelersCount} ${inq.travelersCount === 1 ? 'traveler' : 'travelers'}`
                        : inq.groupSize
                          ? ` · ${inq.groupSize}`
                          : ''}
                    </p>
                    {inq.budgetRange || inq.stayStyle ? (
                      <p className="text-xs text-[#1B2E1F]/78 font-price">
                        {inq.budgetRange ? `Budget: ${inq.budgetRange}` : ''}
                        {inq.budgetRange && inq.stayStyle ? ' · ' : ''}
                        {inq.stayStyle ? `Stay: ${inq.stayStyle}` : ''}
                      </p>
                    ) : null}
                    {inq.email || inq.phone || inq.contact ? (
                      <p className="font-mono text-xs text-[#1B2E1F]/75">
                        {inq.phone ? `Phone: ${inq.phone}` : ''}
                        {inq.phone && inq.email ? ' · ' : ''}
                        {inq.email ? `Email: ${inq.email}` : ''}
                        {!inq.phone && !inq.email && inq.contact
                          ? `Contact: ${inq.contact}`
                          : ''}
                      </p>
                    ) : null}
                  </div>

                  {replyUrl ? (
                    <a
                      href={replyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-[#1B2E1F] text-[#FFFCF5] text-xs font-semibold hover:bg-[#122117] transition-colors"
                    >
                      Reply on WhatsApp
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                </div>

                {inq.notes ? (
                  <p className="text-sm leading-relaxed text-[#1B2E1F]/85 bg-[#F4EFE5]/70 p-4 border border-[#1B2E1F]/10">
                    {inq.notes}
                  </p>
                ) : null}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <label className="md:col-span-3 space-y-1 text-xs">
                    <span className="font-medium text-[#122117]">Status</span>
                    <select
                      value={currentStatus}
                      onChange={(e) =>
                        setStatusDraft({
                          ...statusDraft,
                          [inq.id]: e.target.value as InquiryStatus,
                        })
                      }
                      className="w-full min-h-[42px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-sm"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="quoted">Quoted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </label>
                  <label className="md:col-span-6 space-y-1 text-xs">
                    <span className="font-medium text-[#122117]">
                      Internal note
                    </span>
                    <input
                      type="text"
                      maxLength={1000}
                      value={currentNote}
                      onChange={(e) =>
                        setNotesDraft({
                          ...notesDraft,
                          [inq.id]: e.target.value,
                        })
                      }
                      placeholder="Quote sent, waiting on dates..."
                      className="w-full min-h-[42px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-sm"
                    />
                  </label>
                  <div className="md:col-span-3 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === inq.id}
                      onClick={() => handleSave(inq)}
                      className="flex-1 min-h-[42px] px-4 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-xs font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      disabled={busyId === inq.id}
                      onClick={() => handleDelete(inq)}
                      aria-label={`Delete inquiry from ${inq.name}`}
                      className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-lg border border-[#B8613B]/35 text-[#8a3a1d] hover:bg-[#B8613B]/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdminPagination
        totalItems={pagination.totalItems}
        currentPage={pagination.page}
        pageSize={pagination.pageSize}
        pageSizeOptions={[5, 10, 20]}
        itemLabel="inquiries"
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
