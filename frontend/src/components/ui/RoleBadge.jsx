import React from 'react';

/**
 * RoleBadge:
 * Admin: text #334155 on #E2E8F0
 * Teacher: #3730A3 on #E0E7FF
 * Student: #075985 on #E0F2FE
 * Parent: #5B21B6 on #EDE9FE
 * 12px, weight 600, radius 6px, contrast >= 4.5:1
 */
const ROLE_BADGE_STYLES = {
  admin: {
    label: 'Admin',
    className: 'text-[#334155] bg-[#E2E8F0] border-[#CBD5E1]',
  },
  teacher: {
    label: 'Teacher',
    className: 'text-[#3730A3] bg-[#E0E7FF] border-[#C7D2FE]',
  },
  student: {
    label: 'Student',
    className: 'text-[#075985] bg-[#E0F2FE] border-[#BAE6FD]',
  },
  parent: {
    label: 'Parent',
    className: 'text-[#5B21B6] bg-[#EDE9FE] border-[#DDD6FE]',
  },
};

function RoleBadge({ role = 'admin', className = '' }) {
  const norm = (role || 'admin').toLowerCase().trim();
  const config = ROLE_BADGE_STYLES[norm] || ROLE_BADGE_STYLES.admin;

  return (
    <span
      className={[
        'inline-flex items-center justify-center px-2 py-0.5 rounded-[6px] text-[12px] font-semibold border leading-tight select-none uppercase tracking-wider',
        config.className,
        className,
      ].join(' ')}
      aria-label={`Role: ${config.label}`}
    >
      {config.label}
    </span>
  );
}

export default RoleBadge;
