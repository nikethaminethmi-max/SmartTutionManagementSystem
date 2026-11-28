import riskRules, { calculateRiskStatus } from '../config/riskRules';

/**
 * Calculate attendance percentage from raw records or attended/total numbers
 * @param {Array|{attended: number, total: number}} recordsOrStats
 * @returns {number}
 */
export function calculateAttendancePercent(recordsOrStats) {
  if (!recordsOrStats) return 0;
  if (Array.isArray(recordsOrStats)) {
    if (recordsOrStats.length === 0) return 0;
    const attended = recordsOrStats.filter(
      (r) => r.status === 'present' || r.status === 'late'
    ).length;
    return Math.round((attended / recordsOrStats.length) * 100);
  }
  const { attended, total } = recordsOrStats;
  if (!total || total === 0) return 0;
  return Math.round((attended / total) * 100);
}

/**
 * Calculate average marks from verified marks and quiz marks
 * @param {Array} marksList
 * @param {Array} quizList
 * @param {Object} customWeighting
 * @returns {number}
 */
export function calculateAverageMarks(marksList = [], quizList = [], customWeighting = null) {
  const verifiedMarks = (marksList || []).filter(
    (m) => m.status === 'verified' || !m.status
  );

  const termMarks = verifiedMarks.filter((m) => m.type === 'term');
  const monthlyMarks = verifiedMarks.filter((m) => m.type === 'monthly');
  const quizzes = quizList || [];

  const avg = (arr) =>
    arr.length > 0
      ? arr.reduce((sum, item) => sum + (Number(item.score ?? item.marks) || 0), 0) / arr.length
      : null;

  const termAvg = avg(termMarks);
  const monthlyAvg = avg(monthlyMarks);
  const quizAvg = avg(quizzes);

  const weights = customWeighting || riskRules.weighting || { quiz: 0.2, monthly: 0.3, term: 0.5 };

  let totalWeight = 0;
  let weightedSum = 0;

  if (termAvg !== null) {
    weightedSum += termAvg * weights.term;
    totalWeight += weights.term;
  }
  if (monthlyAvg !== null) {
    weightedSum += monthlyAvg * weights.monthly;
    totalWeight += weights.monthly;
  }
  if (quizAvg !== null) {
    weightedSum += quizAvg * weights.quiz;
    totalWeight += weights.quiz;
  }

  if (totalWeight === 0) {
    // If no categorised breakdown, average all verified marks if available
    if (verifiedMarks.length > 0) {
      return Math.round(
        verifiedMarks.reduce((sum, item) => sum + (Number(item.score ?? item.marks) || 0), 0) /
          verifiedMarks.length
      );
    }
    return 0;
  }

  return Math.round(weightedSum / totalWeight);
}

/**
 * Evaluate risk status using the rule configuration
 * @param {number} attendancePercent
 * @param {number} averageMarks
 * @returns {'safe'|'warning'|'at-risk'|'not-enough-data'}
 */
export function evaluateRiskStatus(attendancePercent, averageMarks) {
  return calculateRiskStatus(attendancePercent, averageMarks);
}

/**
 * Get human-readable explanation for a student's risk status
 * e.g., "Attendance 88% (needs 80% or more) and average marks 74% (needs 50% or more)"
 * @param {number} attendancePercent
 * @param {number} averageMarks
 * @param {Object} thresholds
 * @returns {string}
 */
export function getRiskExplanation(attendancePercent, averageMarks, thresholds = riskRules.thresholds) {
  const safeAtt = thresholds?.attendance?.safe ?? 80;
  const safeMarks = thresholds?.marks?.safe ?? 50;

  return `Attendance ${attendancePercent}% (needs ${safeAtt}% or more) and average marks ${averageMarks}% (needs ${safeMarks}% or more).`;
}

/**
 * Format date string to DD/MM/YYYY
 * @param {string|Date} dateVal
 * @returns {string}
 */
export function formatDateDDMMYYYY(dateVal) {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) {
    // Check if already in DD/MM/YYYY format
    if (typeof dateVal === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(dateVal)) {
      return dateVal;
    }
    return String(dateVal);
  }
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}
