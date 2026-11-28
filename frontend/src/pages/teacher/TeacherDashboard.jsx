import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Users,
  AlertTriangle,
  ClipboardCheck,
  FileText,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import RiskBadge from '../../components/ui/RiskBadge';
import ScheduleRow from '../../components/ui/ScheduleRow';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonStatCard, SkeletonListRow } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/helpers';
import { studentService, scheduleService } from '../../services/api';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const todayDateObj = new Date();
  const todayFormatted = formatDate(todayDateObj.toISOString());
  const todayWeekday = todayDateObj.toLocaleDateString('en-US', { weekday: 'long' });

  // Teacher classes from user session (fallback to Grade 10-A, Grade 11-B)
  const teacherClasses = user?.classes || ['Grade 10-A', 'Grade 11-B'];
  const teacherSubjects = user?.subjects || ['Mathematics', 'Science'];

  const [loading, setLoading] = useState(true);
  const [assignedStudents, setAssignedStudents] = useState([]);
  const [attentionStudents, setAttentionStudents] = useState([]);
  const [todayClasses, setTodayClasses] = useState([]);
  const [weeklySchedule, setWeeklySchedule] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [allStudents, allSchedules] = await Promise.all([
          studentService.getAll(),
          scheduleService.getAll(),
        ]);

        // Filter students belonging to teacher's classes
        const teacherStudents = allStudents.filter((s) =>
          teacherClasses.includes(s.classGrade)
        );
        setAssignedStudents(teacherStudents);

        // Filter students needing attention (warning or at-risk)
        const needsAttention = teacherStudents.filter(
          (s) => s.riskStatus === 'at-risk' || s.riskStatus === 'warning'
        );
        needsAttention.sort((a, b) => {
          if (a.riskStatus === 'at-risk' && b.riskStatus !== 'at-risk') return -1;
          if (a.riskStatus !== 'at-risk' && b.riskStatus === 'at-risk') return 1;
          return a.attendance - b.attendance;
        });
        setAttentionStudents(needsAttention);

        // Filter teacher schedules: matched by teacher name or teacher's classes
        const teacherScheds = allSchedules.filter((s) => {
          const matchesTeacher = user?.name ? s.teacherName === user.name : false;
          const matchesClass = teacherClasses.includes(s.className);
          return matchesTeacher || matchesClass;
        });

        setWeeklySchedule(teacherScheds);

        // Today's classes strictly on today's weekday
        const todayOnly = teacherScheds.filter(
          (s) => s.day?.toLowerCase() === todayWeekday.toLowerCase()
        );
        setTodayClasses(todayOnly);
      } catch (err) {
        console.error('Error fetching teacher dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user, todayWeekday]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Welcome back, {user?.name || 'Teacher'}
          </h1>
          <p className="text-[13px] text-[#475569]">
            {todayWeekday}, {todayFormatted} • Managing {teacherClasses.join(' and ')} ({teacherSubjects.join(', ')})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/teacher/attendance"
            className="h-10 px-4 rounded-lg bg-[#2E5A88] text-white font-medium text-[13px] flex items-center gap-2 hover:bg-[#23476d] transition shadow-xs"
          >
            <ClipboardCheck size={16} /> Mark Attendance
          </Link>
          <Link
            to="/teacher/marks"
            className="h-10 px-4 rounded-lg bg-white border border-[#CBD5E1] text-[#2E5A88] font-medium text-[13px] flex items-center gap-2 hover:bg-[#CADCF7]/20 transition shadow-xs"
          >
            <FileText size={16} /> Enter Marks
          </Link>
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
            title="Assigned Classes"
            value={teacherClasses.length.toString()}
            icon={BookOpen}
            iconBg="bg-[#CADCF7]"
            iconColor="text-[#2E5A88]"
            subtext="Tuition groups under instruction"
          />
          <StatCard
            title="Enrolled Students"
            value={assignedStudents.length.toString()}
            icon={Users}
            iconBg="bg-[#BAC9C1]"
            iconColor="text-[#2E5A88]"
            subtext="Across your assigned classes"
          />
          <StatCard
            title="Students Needing Attention"
            value={attentionStudents.length.toString()}
            icon={AlertTriangle}
            iconBg="bg-[#FEF3C7]"
            iconColor="text-[#B45309]"
            subtext="Warning or at-risk status"
            change={{
              value: `${attentionStudents.length} flagged this review period`,
              neutral: true,
            }}
          />
        </div>
      )}

      {/* Today's Classes Section (Using ScheduleRow) */}
      <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card">
        <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-[#2E5A88]" />
            <h2 className="text-base font-semibold text-[#0F172A]">Today's Classes</h2>
          </div>
          <span className="text-[13px] font-semibold text-[#2E5A88] bg-[#CADCF7] px-2.5 py-0.5 rounded-[6px]">
            {todayWeekday}, {todayFormatted}
          </span>
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="space-y-3">
              <SkeletonListRow />
              <SkeletonListRow />
            </div>
          ) : todayClasses.length === 0 ? (
            <EmptyState
              preset="calendar"
              title="No classes scheduled today"
              message="No teaching sessions allocated for today. Enjoy your preparation time!"
            />
          ) : (
            <div className="space-y-2.5">
              {todayClasses.map((session, idx) => (
                <ScheduleRow
                  key={session.id || idx}
                  session={session}
                  role="teacher"
                  actionLabel="Roll Call"
                  onAction={() => navigate('/teacher/attendance')}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Two Columns: This Week's Timetable & Attention Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* This Week's Timetable Card */}
        <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                <Calendar size={16} className="text-[#2E5A88]" /> This Week's Timetable
              </h2>
              <span className="text-[13px] font-semibold px-2 py-0.5 rounded-[6px] bg-[#CADCF7] text-[#2E5A88]">
                {weeklySchedule.length} Sessions
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {loading ? (
                <>
                  <SkeletonListRow />
                  <SkeletonListRow />
                  <SkeletonListRow />
                </>
              ) : weeklySchedule.length === 0 ? (
                <EmptyState
                  preset="calendar"
                  title="No sessions found"
                  message="No weekly teaching schedule currently assigned to your account."
                />
              ) : (
                weeklySchedule.map((session, idx) => (
                  <ScheduleRow
                    key={session.id || idx}
                    session={session}
                    role="teacher"
                    actionLabel="Roll Call"
                    onAction={() => navigate('/teacher/attendance')}
                  />
                ))
              )}
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-[#E2E8F0] text-right">
            <Link
              to="/teacher/schedule"
              className="text-[13px] text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#0C263B]"
            >
              View Full Timetable Page →
            </Link>
          </div>
        </div>

        {/* Students Needing Attention Widget */}
        <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-[#B45309]" />
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Students Needing Attention
                </h2>
              </div>
              <span className="text-[13px] font-semibold px-2 py-0.5 rounded-[6px] bg-[#FEF3C7] text-[#B45309]">
                {attentionStudents.length} Flagged
              </span>
            </div>

            <div className="mt-3 divide-y divide-gray-100">
              {loading ? (
                <div className="space-y-3 py-2">
                  <SkeletonListRow />
                  <SkeletonListRow />
                </div>
              ) : attentionStudents.length === 0 ? (
                <EmptyState
                  preset="check"
                  title="All students in safe standing"
                  message="None of your students currently require academic intervention."
                />
              ) : (
                attentionStudents.slice(0, 4).map((student) => (
                  <div
                    key={student.id}
                    onClick={() => navigate(`/teacher/students/${student.id}`)}
                    className="group py-3 px-1.5 flex items-center justify-between gap-3 text-[13px] rounded-lg hover:bg-[#F1F5F9] cursor-pointer transition-colors duration-150"
                  >
                    <div>
                      <div className="font-semibold text-[#0F172A] group-hover:text-[#2E5A88] flex items-center gap-1.5">
                        {student.fullName}
                        <span className="text-[13px] text-[#64748B] font-normal">
                          ({student.classGrade})
                        </span>
                      </div>
                      <div className="text-[13px] text-[#475569] mt-0.5 flex items-center gap-3">
                        <span>
                          Attendance:{' '}
                          <strong
                            className={
                              student.attendance < 60
                                ? 'text-[#B91C1C]'
                                : 'text-[#B45309]'
                            }
                          >
                            {student.attendance}%
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          Avg Marks:{' '}
                          <strong
                            className={
                              student.marks < 40
                                ? 'text-[#B91C1C]'
                                : 'text-[#B45309]'
                            }
                          >
                            {student.marks}%
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <RiskBadge status={student.riskStatus} size="sm" />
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

          <div className="pt-3 mt-4 border-t border-[#E2E8F0] text-right">
            <Link
              to="/teacher/attention"
              className="text-[13px] text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#0C263B]"
            >
              View All Needing Attention ({attentionStudents.length}) →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
