import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Plus,
  Edit2,
  Power,
  Phone,
  Mail,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserCheck,
  Shield,
  School,
  Calendar,
  Eye,
} from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import RiskBadge from '../../components/ui/RiskBadge';
import { useToast } from '../../context/ToastContext';
import { studentService } from '../../services/api';
import { validateEmail, validatePhone, generateStudentId } from '../../utils/helpers';

const AVAILABLE_SUBJECTS = [
  'Mathematics',
  'Science',
  'English Language',
  'ICT',
  'History',
  'Commerce',
  'Accounting',
];

const AVAILABLE_CLASSES = [
  'Grade 10-A',
  'Grade 10-B',
  'Grade 11-A',
  'Grade 11-B',
];

const Students = () => {
  const { addToast } = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [classFilter, setClassFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [currentStudentId, setCurrentStudentId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State (Student Section + Guardian Section)
  const [formData, setFormData] = useState({
    // Student Section
    id: '',
    fullName: '',
    dateOfBirth: '',
    gender: 'Male',
    school: '',
    grade: 'Grade 10',
    classGrade: 'Grade 10-A',
    subjects: ['Mathematics', 'Science'],
    address: '',
    phone: '',
    email: '',

    // Guardian Section
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    guardianRelationship: 'Father',
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await studentService.getAll();
      setStudents(data);
    } catch {
      addToast('error', 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setModalMode('create');
    setCurrentStudentId(null);
    setFormData({
      id: generateStudentId(students.length + 1),
      fullName: '',
      dateOfBirth: '2010-01-01',
      gender: 'Male',
      school: '',
      grade: 'Grade 10',
      classGrade: 'Grade 10-A',
      subjects: ['Mathematics', 'Science'],
      address: '',
      phone: '',
      email: '',

      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      guardianRelationship: 'Father',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setModalMode('edit');
    setCurrentStudentId(student.id);
    setFormData({
      id: student.id,
      fullName: student.fullName,
      dateOfBirth: student.dateOfBirth || '',
      gender: student.gender || 'Male',
      school: student.school || '',
      grade: student.grade || 'Grade 10',
      classGrade: student.classGrade || 'Grade 10-A',
      subjects: [...(student.subjects || [])],
      address: student.address || '',
      phone: student.phone || '',
      email: student.email || '',

      guardianName: student.guardian?.fullName || '',
      guardianPhone: student.guardian?.phone || '',
      guardianEmail: student.guardian?.email || '',
      guardianRelationship: student.guardian?.relationship || 'Father',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (student) => {
    try {
      await studentService.toggleStatus(student.id);
      const newStatus = student.status === 'active' ? 'inactive' : 'active';
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, status: newStatus } : s))
      );
      addToast(
        'success',
        `Student ${student.fullName} has been ${newStatus === 'active' ? 'reactivated' : 'deactivated'
        }.`
      );
    } catch {
      addToast('error', 'Failed to update student status.');
    }
  };

  const handleSubjectToggle = (subj) => {
    setFormData((prev) => {
      const exists = prev.subjects.includes(subj);
      const next = exists
        ? prev.subjects.filter((s) => s !== subj)
        : [...prev.subjects, subj];
      return { ...prev, subjects: next };
    });
    if (formErrors.subjects) {
      setFormErrors((prev) => ({ ...prev, subjects: undefined }));
    }
  };

  // Validation logic
  const validateForm = () => {
    const errors = {};
    // Student section
    if (!formData.id.trim()) errors.id = 'Student ID is required';
    if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
    if (!formData.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
    if (!formData.school.trim()) errors.school = 'School name is required';
    if (formData.subjects.length === 0) errors.subjects = 'Select at least one subject';
    if (!formData.address.trim()) errors.address = 'Home address is required';
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      errors.phone = 'Valid Sri Lankan phone required (07X XXX XXXX)';
    }
    if (formData.email.trim() && !validateEmail(formData.email)) {
      errors.email = 'Enter a valid email address';
    }

    // Guardian section (all required)
    if (!formData.guardianName.trim()) errors.guardianName = 'Guardian full name is required';
    if (!formData.guardianPhone.trim()) {
      errors.guardianPhone = 'Guardian phone is required';
    } else if (!validatePhone(formData.guardianPhone)) {
      errors.guardianPhone = 'Valid Sri Lankan phone required (07X XXX XXXX)';
    }
    if (!formData.guardianEmail.trim()) {
      errors.guardianEmail = 'Guardian email is required';
    } else if (!validateEmail(formData.guardianEmail)) {
      errors.guardianEmail = 'Enter a valid email address';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    const payload = {
      id: formData.id,
      fullName: formData.fullName,
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      school: formData.school,
      grade: formData.grade,
      classGrade: formData.classGrade,
      subjects: formData.subjects,
      address: formData.address,
      phone: formData.phone,
      email: formData.email,
      guardian: {
        fullName: formData.guardianName,
        phone: formData.guardianPhone,
        email: formData.guardianEmail,
        relationship: formData.guardianRelationship,
      },
    };

    try {
      if (modalMode === 'create') {
        const created = await studentService.create(payload);
        setStudents((prev) => [created, ...prev]);
        addToast('success', `Student ${created.fullName} enrolled successfully!`);
      } else {
        const updated = await studentService.update(currentStudentId, payload);
        setStudents((prev) =>
          prev.map((s) => (s.id === currentStudentId ? updated : s))
        );
        addToast('success', `Student ${updated.fullName} updated successfully!`);
      }
      setIsModalOpen(false);
    } catch {
      addToast('error', 'Failed to save student.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered dataset
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchClass = classFilter === 'all' || s.classGrade === classFilter;
      const matchRisk = riskFilter === 'all' || s.riskStatus === riskFilter;
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      return matchClass && matchRisk && matchStatus;
    });
  }, [students, classFilter, riskFilter, statusFilter]);

  const isFormValid =
    formData.fullName.trim() !== '' &&
    formData.id.trim() !== '' &&
    formData.school.trim() !== '' &&
    formData.address.trim() !== '' &&
    validatePhone(formData.phone) &&
    formData.guardianName.trim() !== '' &&
    validatePhone(formData.guardianPhone) &&
    validateEmail(formData.guardianEmail) &&
    formData.subjects.length > 0;

  // Table Columns
  const columns = [
    {
      key: 'fullName',
      label: 'Student',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2E5A88] text-white font-bold text-xs shadow-xs">
            {row.fullName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <Link
              to={`/admin/students/${row.id}`}
              className="font-semibold text-[#0F172A] hover:text-[#2E5A88] hover:underline"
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
      label: 'Batch & School',
      sortable: true,
      render: (row) => (
        <div className="text-xs">
          <span className="font-semibold text-[#2E5A88]">{row.classGrade}</span>
          <div className="text-[13px] text-[#475569] truncate max-w-[160px]">{row.school}</div>
        </div>
      ),
    },
    {
      key: 'guardian',
      label: 'Guardian Contact',
      render: (row) => (
        <div className="text-xs">
          {row.guardian ? (
            <div>
              <span className="font-medium text-[#0F172A]">{row.guardian.fullName}</span>
              <div className="text-[13px] text-[#475569] flex items-center gap-1">
                <Phone size={10} /> {row.guardian.phone}
              </div>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#B45309] bg-[#FEF3C7] px-2 py-0.5 rounded-full">
              <AlertCircle size={10} /> Unlinked
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'riskStatus',
      label: 'Risk Status',
      sortable: true,
      render: (row) => <RiskBadge status={row.riskStatus} size="sm" />,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'active'
              ? 'bg-[#E3EDD8] text-[#4A7123]'
              : 'bg-gray-100 text-[#475569]'
            }`}
        >
          {row.status === 'active' ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/students/${row.id}`}
            className="p-1.5 rounded-lg border border-gray-200 text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
            aria-label={`View details for ${row.fullName}`}
            title="View Student Details"
          >
            <Eye size={14} />
          </Link>
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 rounded-lg border border-gray-200 text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
            aria-label={`Edit ${row.fullName}`}
            title="Edit Student"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => handleToggleStatus(row)}
            className={`p-1.5 rounded-lg border transition ${row.status === 'active'
                ? 'border-gray-200 text-[#B91C1C] hover:bg-red-50'
                : 'border-gray-200 text-[#4A7123] hover:bg-green-50'
              }`}
            aria-label={
              row.status === 'active'
                ? `Deactivate ${row.fullName}`
                : `Activate ${row.fullName}`
            }
            title={row.status === 'active' ? 'Deactivate' : 'Reactivate'}
          >
            <Power size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Students Directory</h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Manage student enrollments, guardian linkages, and performance risk evaluations.
          </p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={handleOpenAdd}
          className="shadow-sm self-start sm:self-auto"
        >
          Add Student
        </Button>
      </div>

      {/* Filter and Table Container */}
      <div className="rounded-card-lg bg-white p-5 shadow-sm border border-[#BAC9C1]/30 space-y-4">
        {/* Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-3">
            {/* Class Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#475569] font-medium">Batch:</span>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 font-medium text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#2E5A88]"
              >
                <option value="all">All Batches</option>
                {AVAILABLE_CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Risk Status Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#475569] font-medium">Risk Standing:</span>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 font-medium text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#2E5A88]"
              >
                <option value="all">All Risk Levels</option>
                <option value="safe">Safe</option>
                <option value="warning">Warning</option>
                <option value="at-risk">At Risk</option>
                <option value="not-enough-data">Not Enough Data</option>
              </select>
            </div>

            {/* Account Status Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#475569] font-medium">Account:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 font-medium text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#2E5A88]"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          <span className="text-xs text-[#475569] font-medium">
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>

        {/* DataTable */}
        <DataTable
          columns={columns}
          data={filteredStudents}
          searchable={true}
          searchPlaceholder="Search by student name, ID, school, guardian..."
          pagination={true}
          pageSize={8}
          loading={loading}
          emptyMessage="No students found matching the selected filters."
          emptyIcon={GraduationCap}
        />
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Enroll New Student' : 'Edit Student & Guardian Details'}
        size="xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={!isFormValid || isSubmitting}
              loading={isSubmitting}
            >
              {modalMode === 'create' ? 'Enroll Student' : 'Save Changes'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* SECTION 1: STUDENT DETAILS */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-4 border-b border-[#BAC9C1]/30">
              <GraduationCap className="h-5 w-5 text-[#2E5A88]" />
              <h2 className="text-sm font-bold text-[#0F172A] uppercase tracking-wide">
                Section 1: Student Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Student ID (Unique)" required error={formErrors.id}>
                <Input
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  placeholder="ST-2026-0001"
                />
              </FormField>

              <FormField label="Full Name" required error={formErrors.fullName}>
                <Input
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Kasun Silva"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <FormField label="Date of Birth" required error={formErrors.dateOfBirth}>
                <Input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
              </FormField>

              <FormField label="Gender" required>
                <Select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  options={[
                    { value: 'Male', label: 'Male' },
                    { value: 'Female', label: 'Female' },
                    { value: 'Other', label: 'Other' },
                  ]}
                />
              </FormField>

              <FormField label="Class Batch" required>
                <Select
                  value={formData.classGrade}
                  onChange={(e) => setFormData({ ...formData, classGrade: e.target.value })}
                  options={AVAILABLE_CLASSES.map((c) => ({ value: c, label: c }))}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <FormField label="Current School" required error={formErrors.school}>
                <Input
                  value={formData.school}
                  onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                  placeholder="e.g. Ananda College, Colombo"
                />
              </FormField>

              <FormField label="Student Phone" required error={formErrors.phone} helpText="Format: 07X XXX XXXX">
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="077 123 4567"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <FormField label="Student Email (Optional)" error={formErrors.email}>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="student@example.com"
                />
              </FormField>

              <FormField label="Residential Address" required error={formErrors.address}>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. 45/2 Temple Road, Maharagama"
                />
              </FormField>
            </div>

            {/* Subjects Multi-select */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Enrolled Subjects <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-[#BAC9C1]/50 rounded-lg">
                {AVAILABLE_SUBJECTS.map((subj) => {
                  const isSelected = formData.subjects.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => handleSubjectToggle(subj)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition ${isSelected
                          ? 'bg-[#2E5A88] text-white shadow-xs'
                          : 'bg-white text-[#475569] border border-gray-200 hover:border-[#4F7CBC]'
                        }`}
                    >
                      {subj} {isSelected && '✓'}
                    </button>
                  );
                })}
              </div>
              {formErrors.subjects && (
                <p className="mt-1 text-xs text-[#B91C1C]">{formErrors.subjects}</p>
              )}
            </div>
          </div>

          {/* SECTION 2: GUARDIAN DETAILS */}
          <div className="pt-2">
            <div className="flex items-center gap-2 pb-2 mb-4 border-b border-[#BAC9C1]/30">
              <UserCheck className="h-5 w-5 text-[#2E5A88]" />
              <h2 className="text-sm font-bold text-[#0F172A] uppercase tracking-wide">
                Section 2: Guardian / Parent Details (All Required)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Guardian Full Name" required error={formErrors.guardianName}>
                <Input
                  value={formData.guardianName}
                  onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                  placeholder="e.g. Chaminda Silva"
                />
              </FormField>

              <FormField label="Relationship" required>
                <Select
                  value={formData.guardianRelationship}
                  onChange={(e) => setFormData({ ...formData, guardianRelationship: e.target.value })}
                  options={[
                    { value: 'Father', label: 'Father' },
                    { value: 'Mother', label: 'Mother' },
                    { value: 'Guardian', label: 'Legal Guardian' },
                  ]}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <FormField label="Guardian Phone" required error={formErrors.guardianPhone} helpText="Format: 07X XXX XXXX">
                <Input
                  value={formData.guardianPhone}
                  onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                  placeholder="077 456 7890"
                />
              </FormField>

              <FormField label="Guardian Email" required error={formErrors.guardianEmail}>
                <Input
                  type="email"
                  value={formData.guardianEmail}
                  onChange={(e) => setFormData({ ...formData, guardianEmail: e.target.value })}
                  placeholder="parent@example.com"
                />
              </FormField>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Students;
