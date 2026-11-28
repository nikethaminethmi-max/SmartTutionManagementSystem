import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  BookOpen,
  Award,
  Shield,
  HelpCircle,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import RiskBadge from '../../components/ui/RiskBadge';
import ScheduleRow from '../../components/ui/ScheduleRow';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonStatCard, SkeletonListRow } from '../../components/ui/Skeleton';
import { studentDetailService, scheduleService, quizService } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { formatDateDDMMYYYY, getRiskExplanation } from '../../utils/calc';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const studentId = user?.studentId || 'ST-2026-0001';
  const todayFormatted = formatDate(new Date().toISOString());

  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [availableQuizzes, setAvailableQuizzes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [details, allSchedules, allQuizzes] = await Promise.all([
          studentDetailService.getStudentDetails(studentId),
          scheduleService.getAll(),
          quizService.getQuizzes(),
        ]);

        setStudentData(details);

        // Filter schedules for student's class
        const studentClass = details?.student?.classGrade || 'Grade 10-A';
        const classSchedules = allSchedules.filter((s) => s.className === studentClass);
        setSchedules(classSchedules);

        // Filter active upcoming quizzes
        const active = allQuizzes.filter((q) => q.status === 'active');
        setAvailableQuizzes(active);
      } catch (err) {
        console.error('Error loading student dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

  const student = studentData?.student || {
    fullName: user?.name || 'Kasun Silva',
    id: studentId,
    classGrade: 'Grade 10-A',
    attendance: 88,
    marks: 74,
    riskStatus: 'safe',
  };

  const attPercent = student.attendance ?? 88;
  const marksPercent = student.marks ?? 74;

  const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayClasses = schedules.filter((s) => s.day?.toLowerCase() === todayDay.toLowerCase());
  const displayedSchedule = todayClasses.length > 0 ? todayClasses : schedules.slice(0, 3);

  const riskExplanationText = getRiskExplanation(attPercent, marksPercent);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Welcome, {student.fullName}
          </h1>
          <p className="text-[13px] text-[#475569]">
            {todayFormatted} • Enrolled in {student.classGrade} ({student.id})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/student/submit-marks"
            className="h-10 px-4 rounded-lg bg-[#2E5A88] text-white font-medium text-[13px] flex items-center gap-2 hover:bg-[#23476d] transition shadow-xs"
          >
            <FileText size={16} /> Submit New Marks
          </Link>
          <Link
            to="/student/quizzes"
            className="h-10 px-4 rounded-lg bg-white border border-[#CBD5E1] text-[#2E5A88] font-medium text-[13px] flex items-center gap-2 hover:bg-[#CADCF7]/20 transition shadow-xs"
          >
            <HelpCircle size={16} /> Take Quiz
          </Link>
        </div>
      </div>

      {/* Metrics Row with 6px Progress Bar on Percentage Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonStatCard />
          <SkeletonStatCard />
          <SkeletonStatCard />
          <SkeletonStatCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="My Attendance"
            value={`${attPercent}%`}
            progress={attPercent}
            icon={Calendar}
            iconBg="bg-[#CADCF7]"
            iconColor="text-[#2E5A88]"
            subtext="Target safe threshold: ≥80%"
            change={{
              value: attPercent >= 80 ? 'Target achieved (≥80%)' : 'Below target',
              positive: attPercent >= 80,
            }}
          />
          <StatCard
            title="Average Marks"
            value={`${marksPercent}%`}
            progress={marksPercent}
            icon={Award}
            iconBg="bg-[#CADCF7]"
            iconColor="text-[#2E5A88]"
            subtext="Verified tests & quizzes"
            change={{
              value: marksPercent >= 50 ? 'Passing benchmark' : 'Needs attention',
              positive: marksPercent >= 50,
            }}
          />
          <StatCard
            title="Enrolled Subjects"
            value="4"
            icon={BookOpen}
            iconBg="bg-[#BAC9C1]"
            iconColor="text-[#2E5A88]"
            subtext="Curriculum subjects active"
          />
          <StatCard
            title="Available Online Quizzes"
            value={availableQuizzes.length.toString()}
            icon={HelpCircle}
            iconBg="bg-[#CADCF7]"
            iconColor="text-[#2E5A88]"
            subtext="Open for your class batch"
          />
        </div>
      )}

      {/* Own Risk Status Card */}
      <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
              student.riskStatus === 'safe'
                ? 'bg-[#E3EDD8] text-[#4A7123]'
                : student.riskStatus === 'warning'
                ? 'bg-[#FEF3C7] text-[#B45309]'
                : 'bg-[#FEE2E2] text-[#B91C1C]'
            }`}
          >
            <Shield size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#0F172A]">My Current Academic Status</h2>
              <RiskBadge status={student.riskStatus || 'safe'} size="md" />
            </div>
            <p className="text-[13px] text-[#475569] mt-1 max-w-2xl leading-relaxed">
              {riskExplanationText}
            </p>
          </div>
        </div>

        <Link
          to="/student/attendance-marks"
          className="shrink-0 h-10 px-4 rounded-lg bg-white border border-[#CBD5E1] text-[13px] font-semibold text-[#2E5A88] hover:bg-[#CADCF7]/20 transition flex items-center gap-1.5 shadow-2xs"
        >
          View Progress Trend <ArrowRight size={14} />
        </Link>
      </div>

      {/* Two Columns: Class Schedule (using ScheduleRow) & Available Quizzes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class Timetable Card */}
        <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                <Calendar size={16} className="text-[#2E5A88]" /> Class Schedule
              </h2>
              <span className="text-[13px] font-semibold px-2.5 py-0.5 rounded-[6px] bg-[#CADCF7] text-[#2E5A88]">
                {displayedSchedule.length} Sessions
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {loading ? (
                <>
                  <SkeletonListRow />
                  <SkeletonListRow />
                </>
              ) : displayedSchedule.length === 0 ? (
                <EmptyState
                  preset="calendar"
                  title="No scheduled classes today"
                  message="No sessions are timetabled for today. Review your study materials or upcoming quizzes."
                />
              ) : (
                displayedSchedule.map((session, idx) => (
                  <ScheduleRow
                    key={session.id || idx}
                    session={session}
                    role="student"
                    actionLabel="Timetable"
                    onAction={() => navigate('/student/schedule')}
                  />
                ))
              )}
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-[#E2E8F0] text-right">
            <Link
              to="/student/schedule"
              className="text-[13px] text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#0C263B]"
            >
              View Full Weekly Timetable →
            </Link>
          </div>
        </div>

        {/* Upcoming Quizzes Card */}
        <div className="rounded-card bg-white p-5 border border-[#E2E8F0] shadow-card flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                <HelpCircle size={16} className="text-[#2E5A88]" /> Upcoming & Active Quizzes
              </h2>
              <StatusBadge status="open for attempt" size="sm" />
            </div>

            <div className="mt-4 space-y-3">
              {loading ? (
                <div className="space-y-3">
                  <SkeletonListRow />
                  <SkeletonListRow />
                </div>
              ) : availableQuizzes.length === 0 ? (
                <EmptyState
                  preset="check"
                  title="No quizzes due right now!"
                  message="You're all caught up with your scheduled academic quizzes."
                />
              ) : (
                availableQuizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="p-3.5 rounded-lg border border-[#E2E8F0] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:shadow-xs transition"
                  >
                    <div>
                      <h3 className="font-semibold text-sm text-[#0F172A]">{quiz.title}</h3>
                      <div className="text-[13px] text-[#2E5A88] font-medium mt-0.5">
                        {quiz.subject} • Topic: {quiz.topic}
                      </div>
                      <div className="text-[13px] text-[#475569] font-sans tabular-nums mt-1">
                        Closes: {formatDateDDMMYYYY(quiz.endDate)} • {quiz.durationMins} mins ({quiz.totalMarks} Marks)
                      </div>
                    </div>

                    <Link
                      to={`/student/quizzes?attempt=${quiz.id}`}
                      className="h-9 px-3 rounded-lg bg-[#2E5A88] text-white hover:bg-[#23476d] text-[13px] font-medium whitespace-nowrap flex items-center justify-center gap-1 self-start sm:self-center shadow-2xs"
                    >
                      Start Quiz <ArrowRight size={13} />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-[#E2E8F0] text-right">
            <Link
              to="/student/quizzes"
              className="text-[13px] text-[#2E5A88] font-semibold underline underline-offset-2 hover:text-[#0C263B]"
            >
              View All Quizzes & Scores →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
