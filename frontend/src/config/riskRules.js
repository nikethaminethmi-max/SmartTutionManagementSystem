const riskRules = {
  thresholds: {
    attendance: {
      safe: 80,
      warning: 60,
    },
    marks: {
      safe: 50,
      warning: 40,
    },
  },
  weighting: {
    quiz: 0.2,
    monthly: 0.3,
    term: 0.5,
  },
  reviewPeriodDays: 30,
};

export default riskRules;

/**
 * Calculate the risk status for a student based on attendance and marks.
 * Returns the most severe applicable status.
 *
 * @param {number|null|undefined} attendancePercent - Attendance percentage (0-100)
 * @param {number|null|undefined} averageMarks - Average marks percentage (0-100)
 * @returns {'safe'|'warning'|'at-risk'|'not-enough-data'} The risk status
 */
export function calculateRiskStatus(attendancePercent, averageMarks) {
  if (attendancePercent == null || averageMarks == null) {
    return 'not-enough-data';
  }

  const { thresholds } = riskRules;

  if (
    attendancePercent < thresholds.attendance.warning ||
    averageMarks < thresholds.marks.warning
  ) {
    return 'at-risk';
  }

  if (
    attendancePercent < thresholds.attendance.safe ||
    averageMarks < thresholds.marks.safe
  ) {
    return 'warning';
  }

  return 'safe';
}
