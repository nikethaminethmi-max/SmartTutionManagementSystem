import React from 'react';
import StatusBadge from './StatusBadge';

/**
 * RiskBadge wraps StatusBadge with unified style:
 * radius 6px, weight 600, 13px text, 1px darker matching border, icon + text label.
 */
function RiskBadge({ status = 'not-enough-data', showLabel = true, size = 'sm' }) {
  const norm = (status || '').toLowerCase().trim();
  const validStatus = ['safe', 'warning', 'at-risk', 'not-enough-data'].includes(norm)
    ? norm
    : 'not-enough-data';

  return (
    <StatusBadge
      status={validStatus}
      label={showLabel ? undefined : ''}
      size={size}
    />
  );
}

export default RiskBadge;
