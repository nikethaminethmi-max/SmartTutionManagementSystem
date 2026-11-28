import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Plus,
  Edit2,
  Power,
  Mail,
  Phone,
  BookOpen,
  Filter,
  CheckCircle,
  XCircle,
  Search,
} from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import { useToast } from '../../context/ToastContext';
import { teacherService } from '../../services/api';
import { validateEmail, validatePhone } from '../../utils/helpers';

const AVAILABLE_SUBJECTS = [
  'Mathematics',
  'Science',
  'English Language',
  'ICT',
  'History',
  'Civics',
  'Commerce',
  'Accounting',
];

const AVAILABLE_CLASSES = [
  'Grade 10-A',
  'Grade 10-B',
  'Grade 11-A',
  'Grade 11-B',
];

const Teachers = () => {
  const { addToast } = useToast();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [currentTeacherId, setCurrentTeacherId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subjects: [],
    classes: [],
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      setLoading(true);
      const data = await teacherService.getAll();
      setTeachers(data);
    } catch {
      addToast('error', 'Failed to load teachers list.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setModalMode('create');
    setCurrentTeacherId(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      subjects: [],
      classes: [],
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (teacher) => {
    setModalMode('edit');
    setCurrentTeacherId(teacher.id);
    setFormData({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      subjects: [...(teacher.subjects || [])],
      classes: [...(teacher.classes || [])],
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (teacher) => {
    try {
      await teacherService.toggleStatus(teacher.id);
      const newStatus = teacher.status === 'active' ? 'inactive' : 'active';
      setTeachers((prev) =>
        prev.map((t) => (t.id === teacher.id ? { ...t, status: newStatus } : t))
      );
      addToast(
        'success',
        `Teacher ${teacher.name} has been ${
          newStatus === 'active' ? 'reactivated' : 'deactivated'
        }.`
      );
    } catch {
      addToast('error', 'Failed to update teacher status.');
    }
  };

  // Form validation
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!validateEmail(formData.email)) {
      errors.email = 'Enter a valid email address';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      errors.phone = 'Enter a valid Sri Lankan phone number (e.g. 077 123 4567)';
    }
    if (formData.subjects.length === 0) {
      errors.subjects = 'Assign at least one subject';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (modalMode === 'create') {
        const created = await teacherService.create(formData);
        setTeachers((prev) => [created, ...prev]);
        addToast('success', `Teacher ${created.name} added successfully!`);
      } else {
        const updated = await teacherService.update(currentTeacherId, formData);
        setTeachers((prev) =>
          prev.map((t) => (t.id === currentTeacherId ? updated : t))
        );
        addToast('success', `Teacher ${updated.name} updated successfully!`);
      }
      setIsModalOpen(false);
    } catch {
      addToast('error', 'Failed to save teacher information.');
    } finally {
      setIsSubmitting(false);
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

  const handleClassToggle = (cls) => {
    setFormData((prev) => {
      const exists = prev.classes.includes(cls);
      const next = exists
        ? prev.classes.filter((c) => c !== cls)
        : [...prev.classes, cls];
      return { ...prev, classes: next };
    });
  };

  // Filtered dataset
  const filteredTeachers = useMemo(() => {
    if (statusFilter === 'all') return teachers;
    return teachers.filter((t) => t.status === statusFilter);
  }, [teachers, statusFilter]);

  const isFormValid =
    formData.name.trim() !== '' &&
    validateEmail(formData.email) &&
    validatePhone(formData.phone) &&
    formData.subjects.length > 0;

  // Table Columns
  const columns = [
    {
      key: 'name',
      label: 'Teacher Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2E5A88] text-white font-bold text-sm shadow-xs">
            {row.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-[#0F172A]">{row.name}</div>
            <div className="text-xs text-[#475569]">{row.id}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Contact Details',
      sortable: true,
      render: (row) => (
        <div className="text-xs space-y-1">
          <div className="flex items-center gap-1.5 text-[#0F172A]">
            <Mail size={13} className="text-[#475569]" /> {row.email}
          </div>
          <div className="flex items-center gap-1.5 text-[#475569]">
            <Phone size={13} className="text-[#475569]" /> {row.phone}
          </div>
        </div>
      ),
    },
    {
      key: 'subjects',
      label: 'Assigned Subjects',
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {row.subjects?.map((subj) => (
            <span
              key={subj}
              className="inline-flex items-center px-2 py-0.5 rounded-full text-[13px] font-semibold bg-[#CADCF7]/60 text-[#2E5A88]"
            >
              {subj}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'classes',
      label: 'Active Classes',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.classes && row.classes.length > 0 ? (
            row.classes.map((cls) => (
              <span
                key={cls}
                className="inline-flex items-center px-2 py-0.5 rounded text-[13px] font-medium bg-gray-100 text-[#0F172A] border border-gray-200"
              >
                {cls}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#475569] italic">None</span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            row.status === 'active'
              ? 'bg-[#E3EDD8] text-[#4A7123]'
              : 'bg-gray-100 text-[#475569]'
          }`}
        >
          {row.status === 'active' ? (
            <>
              <CheckCircle size={12} /> Active
            </>
          ) : (
            <>
              <XCircle size={12} /> Inactive
            </>
          )}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 rounded-lg border border-gray-200 text-[#2E5A88] hover:bg-[#CADCF7]/30 transition"
            aria-label={`Edit ${row.name}`}
            title="Edit Teacher"
          >
            <Edit2 size={15} />
          </button>
          <button
            onClick={() => handleToggleStatus(row)}
            className={`p-1.5 rounded-lg border transition ${
              row.status === 'active'
                ? 'border-gray-200 text-[#B91C1C] hover:bg-red-50'
                : 'border-gray-200 text-[#4A7123] hover:bg-green-50'
            }`}
            aria-label={
              row.status === 'active'
                ? `Deactivate ${row.name}`
                : `Activate ${row.name}`
            }
            title={row.status === 'active' ? 'Deactivate' : 'Reactivate'}
          >
            <Power size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Teachers Directory</h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Manage tuition faculty profiles, subject specializations, and class assignments.
          </p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={handleOpenAdd}
          className="shadow-sm self-start sm:self-auto"
        >
          Add Teacher
        </Button>
      </div>

      {/* Filter and Table Container */}
      <div className="rounded-card-lg bg-white p-5 shadow-sm border border-[#BAC9C1]/30 space-y-4">
        {/* Status Tab Filters */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#475569] font-medium mr-1 flex items-center gap-1">
              <Filter size={13} /> Filter:
            </span>
            {[
              { key: 'all', label: 'All Teachers' },
              { key: 'active', label: 'Active Faculty' },
              { key: 'inactive', label: 'Inactive' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`px-3 py-1.5 rounded-md font-semibold transition ${
                  statusFilter === f.key
                    ? 'bg-[#2E5A88] text-white shadow-xs'
                    : 'bg-gray-100 text-[#475569] hover:bg-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#475569] font-medium">
            Showing {filteredTeachers.length} teacher{filteredTeachers.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Reusable DataTable with Search and Pagination */}
        <DataTable
          columns={columns}
          data={filteredTeachers}
          searchable={true}
          searchPlaceholder="Search by teacher name, email, subject..."
          pagination={true}
          pageSize={6}
          loading={loading}
          emptyMessage="No teachers found matching your criteria"
          emptyIcon={Users}
        />
      </div>

      {/* Add / Edit Teacher Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Add New Teacher' : 'Edit Teacher Profile'}
        size="lg"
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
              {modalMode === 'create' ? 'Save Teacher' : 'Update Changes'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Full Name"
            required
            error={formErrors.name}
            htmlFor="teacher-name"
          >
            <Input
              id="teacher-name"
              placeholder="e.g. Nimal Perera"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (formErrors.name) setFormErrors({ ...formErrors, name: undefined });
              }}
              error={!!formErrors.name}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Email Address"
              required
              error={formErrors.email}
              htmlFor="teacher-email"
            >
              <Input
                id="teacher-email"
                type="email"
                placeholder="teacher@classcore.lk"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (formErrors.email) setFormErrors({ ...formErrors, email: undefined });
                }}
                error={!!formErrors.email}
              />
            </FormField>

            <FormField
              label="Phone Number"
              required
              error={formErrors.phone}
              htmlFor="teacher-phone"
              helpText="Sri Lankan format: 07X XXX XXXX"
            >
              <Input
                id="teacher-phone"
                placeholder="077 123 4567"
                value={formData.phone}
                onChange={(e) => {
                  setFormData({ ...formData, phone: e.target.value });
                  if (formErrors.phone) setFormErrors({ ...formErrors, phone: undefined });
                }}
                error={!!formErrors.phone}
              />
            </FormField>
          </div>

          {/* Subjects Multi-select Pill Selector */}
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Subject Specializations <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-[#BAC9C1]/50 rounded-lg">
              {AVAILABLE_SUBJECTS.map((subj) => {
                const isSelected = formData.subjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => handleSubjectToggle(subj)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${
                      isSelected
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

          {/* Classes Multi-select Pill Selector */}
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Assign Classes (Optional)
            </label>
            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-[#BAC9C1]/50 rounded-lg">
              {AVAILABLE_CLASSES.map((cls) => {
                const isSelected = formData.classes.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => handleClassToggle(cls)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                      isSelected
                        ? 'bg-[#4F7CBC] text-white'
                        : 'bg-white text-[#475569] border border-gray-200 hover:border-[#4F7CBC]'
                    }`}
                  >
                    {cls} {isSelected && '✓'}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Teachers;
