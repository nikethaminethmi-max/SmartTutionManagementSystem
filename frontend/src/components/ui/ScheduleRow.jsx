import React from 'react';
import { Clock, MapPin, User, ChevronRight } from 'lucide-react';

const SUBJECT_COLORS = {
  mathematics: '#4F7CBC',
  maths: '#4F7CBC',
  science: '#0E7490',
  english: '#6366F1',
  'english language': '#6366F1',
  ict: '#7C3AED',
};

function getSubjectColor(subject = '') {
  const norm = subject.toLowerCase().trim();
  return SUBJECT_COLORS[norm] || '#64748B';
}

function ScheduleRow({
  session,
  role = 'student', // 'student' | 'teacher' | 'parent'
  onAction,
  actionLabel,
}) {
  const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const isToday = session.day?.toLowerCase() === todayDay.toLowerCase();
  const accentColor = getSubjectColor(session.subject);

  return (
    <div
      className={`group relative min-h-[64px] rounded-lg border border-[#E2E8F0] bg-white p-3.5 pl-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F1F5F9] transition-all duration-150 overflow-hidden ${
        isToday ? 'bg-[#EEF4FC]/40' : ''
      }`}
      style={{
        borderLeft: `4px solid ${accentColor}`,
      }}
    >
      {/* Left side: Subject title & Sub-tag */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-[15px] text-[#0C263B] truncate">
            {session.subject}
          </span>

          {isToday && (
            <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-[4px] bg-[#2E5A88] text-white shrink-0">
              Today
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2 text-[13px] text-[#475569]">
          {role === 'teacher' ? (
            <span className="font-semibold text-[#2E5A88] bg-[#CADCF7]/40 px-2 py-0.5 rounded-[4px] border border-[#BAC9C1]/50">
              {session.className}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 font-medium">
              <User size={13} className="text-[#4F7CBC] shrink-0" />
              <span>{session.teacherName || 'Assigned Tutor'}</span>
              {session.className && (
                <span className="text-[#64748B]">({session.className})</span>
              )}
            </span>
          )}
        </div>
      </div>

      {/* Right side: Day, Time & Hall in a clean right-aligned column */}
      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 sm:text-right">
        <div className="space-y-0.5 text-[13px]">
          <div className="flex items-center sm:justify-end gap-1.5 font-semibold text-[#0F172A] tabular-nums">
            <Clock size={13} className="text-[#4F7CBC] shrink-0" />
            <span>
              {session.startTime} – {session.endTime}
            </span>
            <span className="text-[#64748B] font-normal">({session.day})</span>
          </div>

          <div className="flex items-center sm:justify-end gap-1 text-[#64748B]">
            <MapPin size={13} className="text-[#94A3B8] shrink-0" />
            <span className="truncate">{session.location || 'Main Hall'}</span>
          </div>
        </div>

        {onAction && (
          <button
            type="button"
            onClick={() => onAction(session)}
            className="flex items-center gap-1 text-[13px] font-semibold text-[#2E5A88] group-hover:text-[#0C263B] pl-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A88] rounded"
          >
            <span>{actionLabel || 'View'}</span>
            <ChevronRight
              size={14}
              className="transition-transform duration-150 group-hover:translate-x-1"
            />
          </button>
        )}
      </div>
    </div>
  );
}

export default ScheduleRow;
