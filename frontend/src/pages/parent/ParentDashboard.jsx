import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  TrendingUp,
  Shield,
  Bell,
  User,
  Calendar,
  CalendarDays,
  Check,
  UserX,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import RiskBadge from '../../components/ui/RiskBadge';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonStatCard, SkeletonListRow } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/helpers';
import { studentService, parentService, alertService } from '../../services/api';
import { getRiskExplanation, formatDateDDMMYYYY } from '../../utils/calc';

const mockRecentMarks = [
  { id: 1, subject: 'Mathematics', assessment: 'Monthly Test (October)', score: '78%', date: '05/10/2026', grade: 'A' },
  { id: 2, subject: 'Science', assessment: 'Term Test 1', score: '65%', date: '01/10/2026', grade: 'B' },
  { id: 3, subject: 'English Language', assessment: 'Monthly Test (September)', score: '82%', date: '28/09/2026', grade: 'A' },
  { id: 4, subject: 'ICT', assessment: 'Practical Quiz', score: '70%', date: '25/09/2026', grade: 'B' },
];

const ParentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const todayFormatted = formatDate(new Date().toISOString());

  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        setLoading(true);
        const [allStudents, allParents, allAlerts] = await Promise.all([
          studentService.getAll(),
          parentService.getAll(),
          alertService.getAll(),
        ]);

        if (!isMounted) return;

        // Find parent record by email or id
        const parentRecord = allParents.find(
          (p) => p.email === user?.email || p.id === user?.id
        );

        let linkedIds = parentRecord?.linkedStudentIds || [];
        if (linkedIds.length === 0) {
          // Fallback to ST-2026-0001 (Kasun Silva)
          linkedIds = ['ST-2026-0001', 'ST-2026-0005'];
        }

        const linkedStudents = allStudents.filter((s) => linkedIds.includes(s.id));
        setChildren(linkedStudents);

        if (linkedStudents.length > 0) {
          setSelectedChildId(linkedStudents[0].id);
        }

        // Filter alerts for linked students
        const studentAlerts = (allAlerts || []).filter((a) =>
          linkedIds.includes(a.studentId)
        );
        // Latest 3 alerts
        setRecentAlerts(studentAlerts.slice(0, 3));
      } catch (err) {
        console.error('Error loading parent dashboard data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const currentChild =
    children.find((c) => c.id === selectedChildId) ||
    children[0] || {
      id: 'ST-2026-0001',
      fullName: 'Kasun Silva',
      classGrade: 'Grade 10-A',
      attendance: 88,
      marks: 74,
      riskStatus: 'safe',
    };

  const attPercent = currentChild.attendance ?? 88;
  const marksPercent = currentChild.marks ?? 74;
  const statusReason = getRiskExplanation(attPercent, marksPercent);

  // Filter alerts for the currently selected child
  const childAlerts = recentAlerts.filter(
    (a) => a.studentId === currentChild.id
  );

  return (
    <div className="space-y-6">
      {/* Header and Child Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Guardian Portal</h1>
          <p className="text-[13px] text-[#475569]">
            Monitoring academic progress for your children as of {todayFormatted}
          </p>
        </div>

        {/* Child Switcher */}
        {children.length > 1 && (
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-[#E2E8F0] shadow-xs">
            <User size={16} className="text-[#2E5A88]" />
            <label htmlFor="child-select" className="text-[13px] font-semibold text-[#475569]">
              Student:
            </label>
            <select
              id="child-select"
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="text-[13px] font-bold text-[#0F172A] bg-transparent focus:outline-none cursor-pointer"
            >
              {children.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.fullName} ({child.id} - {child.classGrade})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Progress Overview Hero */}
      <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-[#0F172A]">{currentChild.fullName}&apos;s Progress Status</h2>
            <RiskBadge status={currentChild.riskStatus || 'safe'} size="md" />
          </div>
          <p className="text-[13px] text-[#475569]">
            Current class: <strong className="text-[#0F172A] font-semibold">{currentChild.classGrade}</strong> • Student ID:{' '}
            <strong className="text-[#0F172A] font-semibold">{currentChild.id}</strong>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/parent/schedule')}
            className="h-10 px-4 rounded-lg bg-[#2E5A88] text-[13px] font-medium text-white hover:bg-[#254b73] transition shadow-xs flex items-center gap-2"
          >
            <Calendar size={15} /> View Timetable
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <SkeletonStatCard />
          <SkeletonStatCard />
          <SkeletonStatCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCard
            title="Attendance Rate"
            value={`${attPercent}%`}
            progress={attPercent}
            icon={ClipboardCheck}
            iconBg="bg-[#CADCF7]"
            iconColor="text-[#2E5A88]"
            subtext="Target safe threshold: ≥80%"
          />
          <StatCard
            title="Average Assessment Marks"
            value={`${marksPercent}%`}
            progress={marksPercent}
            icon={TrendingUp}
            iconBg="bg-[#BAC9C1]"
            iconColor="text-[#2E5A88]"
            subtext="Verified term & quiz marks"
          />
          {/* Why this status Card */}
          <div className="bg-white rounded-card shadow-card p-5 border border-[#E2E8F0] flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-[44px] h-[44px] rounded-[12px] bg-[#CADCF7] flex items-center justify-center">
                  <Shield size={22} className="text-[#2E5A88]" aria-hidden="true" />
                </div>
                <RiskBadge status={currentChild.riskStatus || 'safe'} size="sm" />
              </div>
              <p className="text-[13px] font-medium text-[#64748B] mb-1">Why this status</p>
              <p className="text-[13px] text-[#0F172A] font-medium leading-relaxed">
                {statusReason}
              </p>
            </div>
            <div className="mt-3 pt-1 min-h-[22px] flex items-center">
              <span className="text-[12px] text-[#64748B]">Evaluated automatically against risk rules</span>
            </div>
          </div>
        </div>
      )}

      {/* Two Columns: Recent Marks and Attendance Target Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Marks */}
        <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">Recent Examination Marks</h2>
              <StatusBadge status="verified" size="sm" />
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2.5 px-2">Subject</th>
                    <th className="py-2.5 px-2">Assessment</th>
                    <th className="py-2.5 px-2">Score</th>
                    <th className="py-2.5 px-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {mockRecentMarks.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50 transition">
                      <td className="py-2.5 px-2 font-medium text-[#0F172A]">{m.subject}</td>
                      <td className="py-2.5 px-2 text-[#64748B]">{m.assessment}</td>
                      <td className="py-2.5 px-2 font-bold text-[#2E5A88] tabular-nums">{m.score}</td>
                      <td className="py-2.5 px-2 text-[#64748B] tabular-nums">{m.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Attendance Summary with Neutral Stat Tiles & 80% Safe Target Marker */}
        <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">Attendance Overview</h2>
              <span className="text-[13px] text-[#2E5A88] font-semibold bg-[#CADCF7] px-2.5 py-0.5 rounded-[6px]">
                {attPercent}% Overall
              </span>
            </div>

            {/* Neutral Stat Tiles (#F8FAFC bg, 1px #E2E8F0 border, no red or green filled boxes) */}
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col items-center">
                <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] font-medium">
                  <CalendarDays size={14} className="text-[#4F7CBC]" />
                  <span>Held</span>
                </div>
                <p className="text-xl font-bold text-[#0C263B] mt-1 tabular-nums">20</p>
              </div>

              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col items-center">
                <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] font-medium">
                  <Check size={14} className="text-[#4F7CBC]" />
                  <span>Attended</span>
                </div>
                <p className="text-xl font-bold text-[#0C263B] mt-1 tabular-nums">
                  {Math.round((attPercent * 20) / 100)}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col items-center">
                <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] font-medium">
                  <UserX size={14} className="text-[#4F7CBC]" />
                  <span>Absent</span>
                </div>
                <p className="text-xl font-bold text-[#0C263B] mt-1 tabular-nums">
                  {20 - Math.round((attPercent * 20) / 100)}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex justify-between text-[13px] text-[#64748B]">
                <span>Progress to Safe Target (80%)</span>
                <span className="font-semibold text-[#0F172A] tabular-nums">{attPercent}%</span>
              </div>

              {/* Progress bar with 80% marker */}
              <div className="relative pt-2 pb-5">
                <div className="w-full bg-[#E2E8F0] rounded-full h-[8px] relative overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all bg-[#2E5A88]"
                    style={{ width: `${Math.min(100, attPercent)}%` }}
                  />
                </div>
                {/* 80% Safe Target Marker */}
                <div
                  className="absolute top-0 bottom-3 flex flex-col items-center pointer-events-none"
                  style={{ left: '80%' }}
                >
                  <div className="w-0.5 h-full bg-[#0C263B]" />
                  <span className="text-[11px] font-bold text-[#0C263B] whitespace-nowrap mt-1">
                    80% Safe target
                  </span>
                </div>
              </div>

              <p className="text-[13px] text-[#64748B]">
                {attPercent >= 80
                  ? 'Attendance is safely above the required 80% minimum threshold.'
                  : 'Attendance is currently below the required 80% target.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Alerts Card */}
      <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card">
        <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-[#2E5A88]" />
            <h2 className="text-base font-semibold text-[#0F172A]">Recent Alerts</h2>
          </div>
          <Link
            to="/parent/alerts"
            className="text-[13px] text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#254b73]"
          >
            View all alerts →
          </Link>
        </div>

        <div className="mt-3 divide-y divide-gray-100">
          {loading ? (
            <div className="space-y-3 py-2">
              <SkeletonListRow />
              <SkeletonListRow />
            </div>
          ) : childAlerts.length === 0 ? (
            <EmptyState
              preset="check"
              title="No alerts. Everything looks good."
              message="Your student currently has no risk warnings or delivery notices."
            />
          ) : (
            childAlerts.map((alt) => (
              <div
                key={alt.id}
                onClick={() => navigate('/parent/alerts')}
                className="group py-3 px-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] rounded-lg hover:bg-[#F1F5F9] cursor-pointer transition-colors duration-150"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#0F172A] group-hover:text-[#2E5A88]">
                      {alt.studentName}
                    </span>
                    <RiskBadge status={alt.status} size="sm" />
                  </div>
                  <p className="text-[#64748B]">{alt.reason}</p>
                </div>
                <div className="flex items-center gap-3 self-start sm:self-center">
                  <span className="text-[12px] text-[#64748B] tabular-nums">
                    {formatDateDDMMYYYY(alt.timestamp)}
                  </span>
                  <StatusBadge status={alt.deliveryResult?.toLowerCase() === 'sent' ? 'sent' : 'failed'} size="sm" />
                  <ArrowRight
                    size={14}
                    className="text-[#2E5A88] transition-transform duration-150 group-hover:translate-x-1"
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
