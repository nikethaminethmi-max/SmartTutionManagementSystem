import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Award,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Layers,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import ChartCard from '../../components/ui/ChartCard';
import StatCard from '../../components/ui/StatCard';
import RiskBadge from '../../components/ui/RiskBadge';
import { studentDetailService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const StudentAttendanceMarks = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const studentId = user?.studentId || 'ST-2026-0001';

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await studentDetailService.getStudentDetails(studentId);
        setData(res);
      } catch {
        addToast('error', 'Failed to load progress records.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

  const student = data?.student || {
    fullName: user?.name || 'Kasun Silva',
    attendance: 88,
    marks: 74,
    riskStatus: 'safe',
  };

  const attendanceList = data?.attendance || [];
  const marksList = data?.marks || [];

  // Filter marks if subject selected
  const filteredMarks =
    selectedSubject === 'all'
      ? marksList
      : marksList.filter((m) => m.subject === selectedSubject);

  // Prepare chronological line chart data
  const chartData = [
    { date: 'Sep 15', score: 62, test: 'Maths Diagnostic', benchmark: 50 },
    { date: 'Sep 30', score: 68, test: 'Science Quiz', benchmark: 50 },
    { date: 'Oct 15', score: 88, test: 'English Grammar', benchmark: 50 },
    { date: 'Oct 25', score: 75, test: 'Term 2 Evaluation', benchmark: 50 },
    { date: 'Nov 10', score: 82, test: 'Algebra Test', benchmark: 50 },
    { date: 'Nov 14', score: 91, test: 'Python Practical', benchmark: 50 },
  ];

  const presentCount = attendanceList.filter((a) => a.status === 'present').length;
  const lateCount = attendanceList.filter((a) => a.status === 'late').length;
  const absentCount = attendanceList.filter((a) => a.status === 'absent').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Attendance & Marks Progress</h1>
        <p className="text-sm text-[#475569]">
          Track your longitudinal attendance record, monthly test trends, and academic benchmarks
        </p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Calculated Attendance Rate"
          value={`${student.attendance}%`}
          icon={Calendar}
          iconBg="bg-[#CADCF7]"
          change={{
            value: `${presentCount} present, ${lateCount} late, ${absentCount} absent`,
            positive: student.attendance >= 80,
          }}
        />
        <StatCard
          title="Weighted Marks Average"
          value={`${student.marks}%`}
          icon={Award}
          iconBg="bg-[#E3EDD8]"
          change={{
            value: student.marks >= 50 ? 'Above passing benchmark' : 'Below benchmark',
            positive: student.marks >= 50,
          }}
        />
        <StatCard
          title="Current Standing"
          value={student.riskStatus.toUpperCase()}
          icon={TrendingUp}
          iconBg={student.riskStatus === 'safe' ? 'bg-[#E3EDD8]' : 'bg-[#FEF3C7]'}
        />
      </div>

      {/* Marks Trend Line Chart */}
      <ChartCard
        title="Academic Performance Trend"
        subtitle="Chronological score progression over latest evaluation cycle"
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#BAC9C1" opacity={0.4} />
              <XAxis dataKey="date" stroke="#475569" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#475569" fontSize={11} unit="%" />
              <Tooltip
                formatter={(val, name) => [`${val}%`, name === 'score' ? 'My Score' : 'Safe Benchmark']}
                labelFormatter={(label) => `Date: ${label}`}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #BAC9C1',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine
                y={50}
                stroke="#B45309"
                strokeDasharray="4 4"
                label={{ value: 'Safe Pass Benchmark (50%)', fill: '#B45309', fontSize: 10, position: 'insideTopRight' }}
              />
              <Line
                type="monotone"
                dataKey="score"
                name="score"
                stroke="#2E5A88"
                strokeWidth={3}
                dot={{ r: 4, fill: '#2E5A88' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Two Data Tables: Marks History & Attendance History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Marks History Table */}
        <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 border-b border-[#BAC9C1]/30 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">Marks & Exam Results</h2>
                <span className="text-xs text-[#475569]">
                  {filteredMarks.length} verified assessment records
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#CADCF7]/20 text-[#0F172A] border-b border-[#BAC9C1]/40">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Assessment</th>
                    <th className="py-2.5 px-3 font-semibold">Subject</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Score</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMarks.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/60 transition">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#0F172A]">{item.examName}</div>
                        <div className="text-[13px] text-[#475569]">{item.date}</div>
                      </td>
                      <td className="py-2.5 px-3 text-[#2E5A88] font-medium">
                        {item.subject}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-[#0F172A]">
                        {item.marks} / {item.total} ({item.marks}%)
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[13px] font-bold ${
                            item.grade === 'A'
                              ? 'bg-[#E3EDD8] text-[#4A7123]'
                              : 'bg-[#CADCF7]/50 text-[#2E5A88]'
                          }`}
                        >
                          {item.grade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Attendance Sessions Table */}
        <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 border-b border-[#BAC9C1]/30 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">Attendance Log</h2>
                <span className="text-xs text-[#475569]">
                  Individual classroom roll-call entries
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#CADCF7]/20 text-[#0F172A] border-b border-[#BAC9C1]/40">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Date</th>
                    <th className="py-2.5 px-3 font-semibold">Subject</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {attendanceList.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50/60 transition">
                      <td className="py-2.5 px-3 font-sans tabular-nums font-medium text-[#475569]">
                        {rec.date}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#0F172A]">
                        {rec.subject}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[13px] font-bold uppercase tracking-wider ${
                            rec.status === 'present'
                              ? 'bg-[#E3EDD8] text-[#4A7123]'
                              : rec.status === 'late'
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#475569] text-[13px]">
                        {rec.remarks || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAttendanceMarks;
