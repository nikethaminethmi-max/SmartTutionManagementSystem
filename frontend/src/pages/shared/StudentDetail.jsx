import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  ArrowLeft,
  Calendar,
  Clock,
  Phone,
  Mail,
  MapPin,
  School,
  User,
  Shield,
  BookOpen,
  Award,
  CheckCircle,
  AlertTriangle,
  History,
  FileText,
  Activity,
  Layers,
} from 'lucide-react';
import RiskBadge from '../../components/ui/RiskBadge';
import StatCard from '../../components/ui/StatCard';
import ChartCard from '../../components/ui/ChartCard';
import Button from '../../components/ui/Button';
import Loading from '../../components/ui/Loading';
import EmptyState from '../../components/ui/EmptyState';
import { useToast } from '../../context/ToastContext';
import { studentDetailService } from '../../services/api';

const StudentDetail = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' | 'marks' | 'quizzes' | 'history'

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await studentDetailService.getStudentDetails(studentId);
      setData(res);
    } catch {
      addToast('error', `Failed to load details for student ${studentId}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchDetails();
    }
  }, [studentId]);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loading text="Loading student comprehensive record..." />
      </div>
    );
  }

  if (!data || !data.student) {
    return (
      <div className="py-12">
        <EmptyState
          title="Student Not Found"
          description={`No student profile exists matching ID "${studentId}".`}
          actionLabel="Return to Students"
          onAction={() => navigate(-1)}
        />
      </div>
    );
  }

  const { student, parent, attendance, marks, quizzes, riskHistory } = data;

  return (
    <div className="space-y-6">
      {/* Back button and quick actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs font-semibold text-[#2E5A88] hover:text-[#0C263B] transition"
        >
          <ArrowLeft size={16} /> Back to Directory
        </button>
        <span className="text-xs text-[#475569] font-sans tabular-nums">
          Last updated: {new Date().toLocaleDateString()}
        </span>
      </div>

      {/* Student Profile Header Card */}
      <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#2E5A88] text-white font-bold text-2xl shadow-sm">
            {student.fullName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[#0F172A]">{student.fullName}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-sans tabular-nums font-bold bg-[#CADCF7]/60 text-[#0C263B]">
                {student.id}
              </span>
              <RiskBadge status={student.riskStatus} size="sm" />
            </div>

            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-[#475569] mt-1.5">
              <span className="flex items-center gap-1 font-semibold text-[#2E5A88]">
                <Layers size={13} /> {student.classGrade} ({student.grade})
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <School size={13} /> {student.school}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin size={13} /> {student.address}
              </span>
            </div>
          </div>
        </div>

        {/* Guardian Quick Badge */}
        <div className="rounded-xl bg-[#EEF4FC] p-3.5 border border-[#CADCF7] shrink-0 min-w-[220px]">
          <div className="text-[13px] font-bold text-[#2E5A88] uppercase tracking-wider mb-1">
            Linked Guardian
          </div>
          {parent ? (
            <div className="text-xs">
              <div className="font-semibold text-[#0F172A]">{parent.fullName}</div>
              <div className="text-[13px] text-[#475569] flex items-center gap-1 mt-0.5 font-sans tabular-nums">
                <Phone size={11} className="text-[#4F7CBC]" /> {parent.phone}
              </div>
              <div className="text-[13px] text-[#475569] flex items-center gap-1">
                <Mail size={11} className="text-[#4F7CBC]" /> {parent.email}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#B45309] flex items-center gap-1">
              <AlertTriangle size={13} /> No Guardian Linked
            </div>
          )}
        </div>
      </div>

      {/* High-Level Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Attendance"
          value={`${student.attendance}%`}
          icon={Calendar}
          iconBg="bg-[#CADCF7]"
          change={{
            value: student.attendance >= 80 ? 'Above target' : 'Below target',
            positive: student.attendance >= 80,
          }}
        />
        <StatCard
          title="Average Marks"
          value={`${student.marks}%`}
          icon={Award}
          iconBg="bg-[#E3EDD8]"
          change={{
            value: student.marks >= 50 ? 'Passing benchmark' : 'Needs attention',
            positive: student.marks >= 50,
          }}
        />
        <StatCard
          title="Total Quizzes Taken"
          value={quizzes.length.toString()}
          icon={BookOpen}
          iconBg="bg-[#FEF3C7]"
        />
        <StatCard
          title="Current Risk State"
          value={student.riskStatus.toUpperCase()}
          icon={Shield}
          iconBg={
            student.riskStatus === 'safe'
              ? 'bg-[#E3EDD8]'
              : student.riskStatus === 'warning'
              ? 'bg-[#FEF3C7]'
              : 'bg-[#FEE2E2]'
          }
        />
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#BAC9C1]/50 space-x-1 sm:space-x-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'attendance'
              ? 'border-[#2E5A88] text-[#2E5A88]'
              : 'border-transparent text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <Calendar size={15} /> Attendance History ({attendance.length})
        </button>

        <button
          onClick={() => setActiveTab('marks')}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'marks'
              ? 'border-[#2E5A88] text-[#2E5A88]'
              : 'border-transparent text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <Award size={15} /> Marks & Exams ({marks.length})
        </button>

        <button
          onClick={() => setActiveTab('quizzes')}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'quizzes'
              ? 'border-[#2E5A88] text-[#2E5A88]'
              : 'border-transparent text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <BookOpen size={15} /> Quiz Results ({quizzes.length})
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'history'
              ? 'border-[#2E5A88] text-[#2E5A88]'
              : 'border-transparent text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <History size={15} /> Risk Status History Timeline ({riskHistory.length})
        </button>
      </div>

      {/* Tab Panels */}
      <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40">
        {/* Attendance Tab */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#BAC9C1]/20">
              <h3 className="text-base font-bold text-[#0F172A]">Class Attendance Sessions</h3>
              <span className="text-xs text-[#475569]">
                Calculated Rate: <strong className="text-[#2E5A88]">{student.attendance}%</strong>
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {attendance.map((rec) => (
                <div key={rec.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        rec.status === 'present'
                          ? 'bg-[#4A7123]'
                          : rec.status === 'late'
                          ? 'bg-[#B45309]'
                          : 'bg-[#B91C1C]'
                      }`}
                    />
                    <div>
                      <div className="font-semibold text-[#0F172A]">{rec.subject}</div>
                      <div className="text-[13px] text-[#475569] flex items-center gap-1.5">
                        <Clock size={11} /> {rec.date}
                        {rec.remarks && <span>• {rec.remarks}</span>}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[13px] font-semibold uppercase tracking-wider ${
                      rec.status === 'present'
                        ? 'bg-[#E3EDD8] text-[#4A7123]'
                        : rec.status === 'late'
                        ? 'bg-[#FEF3C7] text-[#B45309]'
                        : 'bg-[#FEE2E2] text-[#B91C1C]'
                    }`}
                  >
                    {rec.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Marks Tab */}
        {activeTab === 'marks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#BAC9C1]/20">
              <h3 className="text-base font-bold text-[#0F172A]">Evaluation & Exam Results</h3>
              <span className="text-xs text-[#475569]">
                Weighted Average: <strong className="text-[#2E5A88]">{student.marks}%</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {marks.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#CADCF7] bg-[#EEF4FC]/40 p-4 shadow-2xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2E5A88]">{item.subject}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#2E5A88] text-white">
                      Grade {item.grade}
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-[#0F172A]">{item.examName}</div>

                  <div className="flex items-center justify-between pt-1 border-t border-[#BAC9C1]/30 text-xs">
                    <span className="text-[#475569]">
                      Type: <strong className="text-[#0F172A]">{item.assessmentType}</strong>
                    </span>
                    <span className="text-sm font-bold text-[#0F172A]">
                      {item.marks} / {item.total} ({item.marks}%)
                    </span>
                  </div>
                  <div className="text-[13px] text-[#64748B] text-right">Date: {item.date}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quizzes Tab */}
        {activeTab === 'quizzes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#BAC9C1]/20">
              <h3 className="text-base font-bold text-[#0F172A]">Online Quizzes & Practical Assessments</h3>
              <span className="text-xs text-[#475569]">
                Weight: <strong className="text-[#2E5A88]">20% of risk grade</strong>
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-[#0F172A]">{quiz.quizTitle}</div>
                    <div className="text-[13px] text-[#475569]">
                      Subject: {quiz.subject} • Completed on {quiz.date}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-bold text-[#0F172A]">
                        {quiz.score} / {quiz.maxScore}
                      </div>
                      <div className="text-[13px] text-[#4A7123] font-semibold">
                        {quiz.percentage}%
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[13px] font-semibold bg-[#E3EDD8] text-[#4A7123]">
                      {quiz.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Risk Status History Timeline Tab */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-[#BAC9C1]/20">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Risk Status Audit History Timeline
                </h3>
                <p className="text-xs text-[#475569]">
                  Traceability log of automated state transitions triggered by the risk rule engine
                </p>
              </div>
              <RiskBadge status={student.riskStatus} size="md" />
            </div>

            {/* Timeline View */}
            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#BAC9C1]/60">
              {riskHistory.map((entry) => (
                <div key={entry.id} className="relative group">
                  {/* Timeline bullet dot */}
                  <div className="absolute -left-[27px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#2E5A88] shadow-xs" />

                  <div className="rounded-xl border border-[#BAC9C1]/40 bg-[#EEF4FC]/40 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <RiskBadge status={entry.prevStatus} size="sm" />
                        <span className="text-xs font-bold text-[#475569]">→</span>
                        <RiskBadge status={entry.newStatus} size="sm" />
                      </div>
                      <span className="text-xs font-sans tabular-nums font-medium text-[#475569] flex items-center gap-1">
                        <Calendar size={12} /> {entry.date}
                      </span>
                    </div>

                    <p className="text-xs text-[#0F172A] font-medium">{entry.reason}</p>

                    {/* Inputs Used */}
                    <div className="flex items-center gap-4 pt-2 border-t border-[#BAC9C1]/30 text-[13px] text-[#475569]">
                      <span>
                        Attendance at trigger:{' '}
                        <strong className="text-[#0F172A]">{entry.attendance}%</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Marks at trigger:{' '}
                        <strong className="text-[#0F172A]">{entry.marks}%</strong>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDetail;
