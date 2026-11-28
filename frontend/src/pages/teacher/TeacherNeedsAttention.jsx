import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Search,
  Filter,
  Eye,
  ArrowRight,
  Phone,
  Mail,
  GraduationCap,
  Layers,
  Award,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import RiskBadge from '../../components/ui/RiskBadge';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import { studentService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const TeacherNeedsAttention = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const assignedClasses = user?.classes || ['Grade 10-A', 'Grade 11-B'];
  const assignedSubjects = user?.subjects || ['Mathematics', 'Science'];

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all'); // 'all' | 'at-risk' | 'warning'

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const allStudents = await studentService.getAll();
      // Filter for teacher's assigned classes
      const teacherStudents = allStudents.filter((s) =>
        assignedClasses.includes(s.classGrade)
      );

      // Only Warning and At-Risk students
      const attentionOnly = teacherStudents.filter(
        (s) => s.riskStatus === 'at-risk' || s.riskStatus === 'warning'
      );

      // Sort by severity (At-Risk first, then lowest attendance)
      attentionOnly.sort((a, b) => {
        if (a.riskStatus === 'at-risk' && b.riskStatus !== 'at-risk') return -1;
        if (a.riskStatus !== 'at-risk' && b.riskStatus === 'at-risk') return 1;
        return a.attendance - b.attendance;
      });

      setStudents(attentionOnly);
    } catch {
      addToast('error', 'Failed to load students needing attention.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Filtered dataset
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (s.guardian && s.guardian.fullName.toLowerCase().includes(q));

      const matchClass = classFilter === 'all' || s.classGrade === classFilter;
      const matchSubject =
        subjectFilter === 'all' || (s.subjects || []).includes(subjectFilter);
      const matchRisk = riskFilter === 'all' || s.riskStatus === riskFilter;

      return matchSearch && matchClass && matchSubject && matchRisk;
    });
  }, [students, searchQuery, classFilter, subjectFilter, riskFilter]);

  const atRiskCount = students.filter((s) => s.riskStatus === 'at-risk').length;
  const warningCount = students.filter((s) => s.riskStatus === 'warning').length;

  const columns = [
    {
      key: 'fullName',
      label: 'Student',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white font-bold text-xs shadow-xs ${
              row.riskStatus === 'at-risk' ? 'bg-[#B91C1C]' : 'bg-[#B45309]'
            }`}
          >
            {row.fullName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <Link
              to={`/teacher/students/${row.id}`}
              className="font-semibold text-xs text-[#0F172A] hover:text-[#2E5A88] hover:underline"
            >
              {row.fullName}
            </Link>
            <div className="text-[13px] text-[#475569] font-sans tabular-nums">{row.id}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'classGrade',
      label: 'Class & School',
      sortable: true,
      render: (row) => (
        <div className="text-xs">
          <span className="font-semibold text-[#2E5A88]">{row.classGrade}</span>
          <div className="text-[13px] text-[#475569] truncate max-w-[150px]">
            {row.school}
          </div>
        </div>
      ),
    },
    {
      key: 'attendance',
      label: 'Attendance',
      sortable: true,
      render: (row) => (
        <div className="text-xs">
          <span
            className={`font-bold ${
              row.attendance < 60 ? 'text-[#B91C1C]' : 'text-[#B45309]'
            }`}
          >
            {row.attendance}%
          </span>
          <div className="text-[13px] text-[#475569]">Last 30 days</div>
        </div>
      ),
    },
    {
      key: 'marks',
      label: 'Average Marks',
      sortable: true,
      render: (row) => (
        <div className="text-xs">
          <span
            className={`font-bold ${
              row.marks < 40 ? 'text-[#B91C1C]' : 'text-[#B45309]'
            }`}
          >
            {row.marks}%
          </span>
          <div className="text-[13px] text-[#475569]">Weighted evaluations</div>
        </div>
      ),
    },
    {
      key: 'riskStatus',
      label: 'Risk Classification',
      sortable: true,
      render: (row) => <RiskBadge status={row.riskStatus} size="sm" />,
    },
    {
      key: 'guardian',
      label: 'Guardian Contact',
      render: (row) => (
        <div className="text-xs">
          {row.guardian ? (
            <div>
              <span className="font-medium text-[#0F172A]">{row.guardian.fullName}</span>
              <div className="text-[13px] text-[#475569] flex items-center gap-1 font-sans tabular-nums">
                <Phone size={10} /> {row.guardian.phone}
              </div>
            </div>
          ) : (
            <span className="text-[13px] text-[#B45309] italic">No guardian linked</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Link
          to={`/teacher/students/${row.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#BAC9C1] text-xs font-semibold text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
        >
          <Eye size={13} /> Full Record
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Students Needing Academic Attention
          </h1>
          <p className="text-sm text-[#475569]">
            Targeted list of students flagged by the rule engine due to low attendance or falling marks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C] border border-[#B91C1C]/20">
            {atRiskCount} At Risk
          </span>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#B45309]/20">
            {warningCount} Warning
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student name, ID, or guardian..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#BAC9C1] focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <div className="w-40">
          <Select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Classes' },
              ...assignedClasses.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>

        <div className="w-40">
          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Subjects' },
              ...assignedSubjects.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>

        <div className="w-40">
          <Select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Severity' },
              { value: 'at-risk', label: 'At Risk Only' },
              { value: 'warning', label: 'Warning Only' },
            ]}
          />
        </div>

        {(searchQuery || classFilter !== 'all' || subjectFilter !== 'all' || riskFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setClassFilter('all');
              setSubjectFilter('all');
              setRiskFilter('all');
            }}
            className="text-xs text-[#475569]"
          >
            Reset
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredStudents}
          loading={loading}
          pagination={true}
          pageSize={8}
          emptyMessage="No students currently flagged for academic attention in your classes."
        />
      </div>
    </div>
  );
};

export default TeacherNeedsAttention;
