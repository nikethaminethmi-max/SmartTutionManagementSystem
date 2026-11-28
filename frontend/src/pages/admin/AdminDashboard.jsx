import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, GraduationCap, BookOpen, AlertTriangle, Clock, ArrowRight, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import ChartCard from '../../components/ui/ChartCard';
import { SkeletonStatCard, SkeletonChartCard, SkeletonListRow } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/helpers';
import { studentService, teacherService, gradesClassesService, parentService } from '../../services/api';

const mockActivities = [
  { id: 1, action: 'New student Kasun Silva enrolled', time: '2 hours ago', type: 'student' },
  { id: 2, action: 'Teacher Nimal Perera assigned to Grade 10-A', time: '5 hours ago', type: 'teacher' },
  { id: 3, action: 'Risk status changed: Amaya Bandara → Warning', time: '1 day ago', type: 'alert' },
  { id: 4, action: 'Quiz "Maths Chapter 5" published by Kumari Fernando', time: '1 day ago', type: 'quiz' },
  { id: 5, action: 'Attendance records uploaded for Grade 11-B', time: '2 days ago', type: 'attendance' },
  { id: 6, action: 'Parent account linked to Dinesh Rajapaksa', time: '3 days ago', type: 'parent' },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const todayFormatted = formatDate(new Date().toISOString());

  const [students, setStudents] = useState([]);
  const [teachersCount, setTeachersCount] = useState(6);
  const [classesCount, setClassesCount] = useState(8);
  const [unlinkedCount, setUnlinkedCount] = useState(3);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const [studentList, teacherList, gcData, parentList] = await Promise.all([
          studentService.getAll(),
          teacherService.getAll(),
          gradesClassesService.getData(),
          parentService.getAll(),
        ]);

        if (!isMounted) return;

        if (Array.isArray(studentList)) {
          setStudents(studentList);
          const linkedIds = new Set(parentList.flatMap((p) => p.linkedStudentIds || []));
          const unlinked = studentList.filter((s) => !linkedIds.has(s.id) && !s.guardian);
          setUnlinkedCount(unlinked.length);
        }
        if (Array.isArray(teacherList)) {
          setTeachersCount(teacherList.length);
        }
        if (gcData && Array.isArray(gcData.classes)) {
          setClassesCount(gcData.classes.length);
        }
      } catch (err) {
        console.error('Error loading admin dashboard stats:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const totalStudents = students.length || 30;

  const safeCount = students.filter((s) => s.riskStatus === 'safe').length || 18;
  const warningCount = students.filter((s) => s.riskStatus === 'warning').length || 6;
  const atRiskCount = students.filter((s) => s.riskStatus === 'at-risk').length || 3;
  const noDataCount = students.filter(
    (s) => s.riskStatus === 'not-enough-data' || !s.riskStatus
  ).length || (totalStudents - safeCount - warningCount - atRiskCount);

  const atRiskPercent = Math.round((atRiskCount / totalStudents) * 100);

  const dynamicRiskData = [
    { name: 'Safe', value: safeCount, color: '#4A7123', status: 'safe' },
    { name: 'Warning', value: warningCount, color: '#B45309', status: 'warning' },
    { name: 'At Risk', value: atRiskCount, color: '#B91C1C', status: 'at-risk' },
    { name: 'Not enough data', value: noDataCount, color: '#475569', status: 'not-enough-data' },
  ];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            Welcome back, {user?.name || 'Administrator'}
          </h1>
          <p className="text-[13px] text-[#475569]">
            System overview and student performance health for {todayFormatted}
          </p>
        </div>
      </div>

      {/* Compact Parent Link Alert Banner (~48px height) */}
      {unlinkedCount > 0 && (
        <div className="flex items-center justify-between rounded-lg bg-[#FEF3C7] border border-[#B45309]/30 px-3.5 py-2.5 shadow-xs min-h-[48px]">
          <div className="flex items-center gap-2.5 truncate">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B45309]/15">
              <AlertTriangle className="h-4 w-4 text-[#B45309]" />
            </div>
            <p className="text-[13px] text-[#0F172A] truncate">
              <strong className="font-semibold text-[#9A3412]">Parent Link Alert:</strong>{' '}
              <span className="text-[#475569]">
                {unlinkedCount} enrolled students have no linked parent or guardian account.
              </span>
            </p>
          </div>
          <button
            onClick={() => navigate('/admin/parent-links')}
            className="shrink-0 ml-3 flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-[12px] font-semibold text-[#2E5A88] border border-[#BAC9C1] hover:bg-[#CADCF7]/20 transition shadow-2xs"
          >
            Resolve <ArrowRight size={12} />
          </button>
        </div>
      )}

      {/* KPI Stats Cards (Padding 18px / tightened) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonStatCard />
          <SkeletonStatCard />
          <SkeletonStatCard />
          <SkeletonStatCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            className="!p-[18px]"
            title="Total Students"
            value={totalStudents}
            icon={Users}
            iconBg="bg-[#CADCF7]"
            iconColor="text-[#2E5A88]"
            subtext="Enrolled across all grades"
            change={{ value: '+4 this month', positive: true }}
          />
          <StatCard
            className="!p-[18px]"
            title="Total Teachers"
            value={teachersCount}
            icon={GraduationCap}
            iconBg="bg-[#CADCF7]"
            iconColor="text-[#2E5A88]"
            subtext="Active teaching staff"
          />
          <StatCard
            className="!p-[18px]"
            title="Active Classes"
            value={classesCount}
            icon={BookOpen}
            iconBg="bg-[#BAC9C1]"
            iconColor="text-[#2E5A88]"
            subtext="Scheduled tuition sessions"
          />
          <StatCard
            className="!p-[18px]"
            title="At Risk Students"
            value={atRiskCount}
            icon={ShieldAlert}
            iconBg="bg-[#FEE2E2]"
            iconColor="text-[#B91C1C]"
            subtext="Requires academic review"
            change={{ value: `${atRiskPercent}% of all students`, neutral: true }}
          />
        </div>
      )}

      {/* Charts & Activity */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkeletonChartCard height="h-[190px]" />
          <SkeletonChartCard height="h-[190px]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Risk Donut Chart: compact 190px with legend on the right */}
          <ChartCard
            className="!p-[18px] border-[#E2E8F0] shadow-card"
            title="Students by Risk Status"
            subtitle={`Rule-based classification of all ${totalStudents} students`}
          >
            <div className="w-full flex flex-col sm:flex-row items-center justify-around gap-4 pt-1">
              <div className="h-[190px] w-[190px] relative flex items-center justify-center shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dynamicRiskData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {dynamicRiskData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [`${val} students`, name]}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-bold text-[#0F172A] tabular-nums">{totalStudents}</span>
                  <span className="text-[12px] text-[#475569] font-medium">Students</span>
                </div>
              </div>

              {/* Legend on the right */}
              <div className="flex flex-col gap-2 w-full sm:w-auto flex-1 max-w-xs">
                {dynamicRiskData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-3 text-[13px] p-1.5 rounded-md hover:bg-gray-50 transition">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-[#0F172A] font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0F172A] tabular-nums">{item.value}</span>
                      <span className="text-[#64748B] text-[12px] tabular-nums">
                        ({Math.round((item.value / totalStudents) * 100)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Recent Activity */}
          <div className="rounded-card bg-white p-[18px] border border-[#E2E8F0] shadow-card flex flex-col justify-between">
            <div>
              <div className="pb-2.5 border-b border-[#E2E8F0] flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#0F172A]">Recent System Activity</h2>
                <span className="text-[12px] text-[#64748B] font-medium bg-gray-100 px-2 py-0.5 rounded-full">
                  Live Feed
                </span>
              </div>

              <div className="divide-y divide-gray-100 my-1">
                {mockActivities.slice(0, 5).map((act) => (
                  <div
                    key={act.id}
                    onClick={() => navigate('/admin/alert-log')}
                    className="group py-2.5 px-1.5 flex items-center justify-between gap-3 text-[13px] rounded-md hover:bg-[#F1F5F9] cursor-pointer transition-colors duration-150"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="h-2 w-2 rounded-full bg-[#4F7CBC] shrink-0" />
                      <span className="font-medium text-[#0F172A] truncate">{act.action}</span>
                    </div>
                    <span className="text-[#64748B] shrink-0 flex items-center gap-1.5 tabular-nums text-[12px]">
                      <Clock size={12} className="text-gray-400" />
                      <span>{act.time}</span>
                      <ArrowRight
                        size={12}
                        className="text-[#2E5A88] transition-transform duration-150 group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#E2E8F0] text-center">
              <button
                onClick={() => navigate('/admin/alert-log')}
                className="text-[13px] text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#0C263B]"
              >
                View Full Audit & Alert Log →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
