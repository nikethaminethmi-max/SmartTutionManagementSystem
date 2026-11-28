import React, { useState, useEffect, useMemo } from 'react';
import {
  Link2,
  Plus,
  Search,
  UserCheck,
  Unlink,
  Phone,
  Mail,
  GraduationCap,
  Users,
  AlertCircle,
  CheckCircle,
  Building,
  UserPlus,
} from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { parentService, studentService } from '../../services/api';
import { validateEmail, validatePhone } from '../../utils/helpers';

const ParentLinks = () => {
  const { addToast } = useToast();
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isAddParentOpen, setIsAddParentOpen] = useState(false);
  const [isLinkStudentOpen, setIsLinkStudentOpen] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);

  // Unlink confirmation
  const [unlinkTarget, setUnlinkTarget] = useState(null);
  const [isUnlinkConfirmOpen, setIsUnlinkConfirmOpen] = useState(false);

  // Form states
  const [parentForm, setParentForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    nic: '',
    occupation: '',
  });
  const [parentFormErrors, setParentFormErrors] = useState({});
  const [selectedStudentToLink, setSelectedStudentToLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [parentsData, studentsData] = await Promise.all([
        parentService.getAll(),
        studentService.getAll(),
      ]);
      setParents(parentsData);
      setStudents(studentsData);
    } catch {
      addToast('error', 'Failed to load parent link data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Map student IDs to student objects
  const studentMap = useMemo(() => {
    const map = new Map();
    students.forEach((s) => map.set(s.id, s));
    return map;
  }, [students]);

  // Filtered Parents
  const filteredParents = useMemo(() => {
    return parents.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      const matchParent =
        p.fullName.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.email.toLowerCase().includes(q);
      const matchLinked = (p.linkedStudentIds || []).some((id) => {
        const student = studentMap.get(id);
        return (
          student &&
          (student.fullName.toLowerCase().includes(q) ||
            student.id.toLowerCase().includes(q))
        );
      });
      return matchParent || matchLinked;
    });
  }, [parents, searchQuery, studentMap]);

  // Form validation for Add Parent
  const validateParentForm = () => {
    const errors = {};
    if (!parentForm.fullName.trim()) errors.fullName = 'Full name is required';
    if (!parentForm.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!validatePhone(parentForm.phone)) {
      errors.phone = 'Enter a valid Sri Lankan phone number (e.g. 077 123 4567)';
    }
    if (!parentForm.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!validateEmail(parentForm.email)) {
      errors.email = 'Enter a valid email address';
    }
    setParentFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateParent = async (e) => {
    e.preventDefault();
    if (!validateParentForm()) return;

    try {
      setIsSubmitting(true);
      const newParent = await parentService.create(parentForm);
      setParents((prev) => [newParent, ...prev]);
      addToast('success', `Parent profile for ${newParent.fullName} created!`);
      setIsAddParentOpen(false);
      setParentForm({ fullName: '', phone: '', email: '', nic: '', occupation: '' });
      setParentFormErrors({});
    } catch {
      addToast('error', 'Failed to register parent.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenLinkModal = (parent) => {
    setSelectedParent(parent);
    // Find first student not already linked to this parent
    const unlinked = students.filter(
      (s) => !(parent.linkedStudentIds || []).includes(s.id)
    );
    setSelectedStudentToLink(unlinked.length > 0 ? unlinked[0].id : '');
    setIsLinkStudentOpen(true);
  };

  const handleConfirmLink = async () => {
    if (!selectedParent || !selectedStudentToLink) return;

    try {
      setIsSubmitting(true);
      await parentService.linkStudent(selectedParent.id, selectedStudentToLink);
      setParents((prev) =>
        prev.map((p) => {
          if (p.id === selectedParent.id) {
            const current = p.linkedStudentIds || [];
            return { ...p, linkedStudentIds: [...current, selectedStudentToLink] };
          }
          return p;
        })
      );
      const studentName = studentMap.get(selectedStudentToLink)?.fullName || selectedStudentToLink;
      addToast('success', `Linked ${studentName} to ${selectedParent.fullName}.`);
      setIsLinkStudentOpen(false);
    } catch {
      addToast('error', 'Failed to link student.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePromptUnlink = (parent, studentId) => {
    const student = studentMap.get(studentId);
    setUnlinkTarget({
      parentId: parent.id,
      parentName: parent.fullName,
      studentId,
      studentName: student?.fullName || studentId,
    });
    setIsUnlinkConfirmOpen(true);
  };

  const handleConfirmUnlink = async () => {
    if (!unlinkTarget) return;

    try {
      setIsSubmitting(true);
      await parentService.unlinkStudent(unlinkTarget.parentId, unlinkTarget.studentId);
      setParents((prev) =>
        prev.map((p) => {
          if (p.id === unlinkTarget.parentId) {
            return {
              ...p,
              linkedStudentIds: (p.linkedStudentIds || []).filter(
                (id) => id !== unlinkTarget.studentId
              ),
            };
          }
          return p;
        })
      );
      addToast(
        'info',
        `Unlinked ${unlinkTarget.studentName} from ${unlinkTarget.parentName}.`
      );
      setIsUnlinkConfirmOpen(false);
      setUnlinkTarget(null);
    } catch {
      addToast('error', 'Failed to unlink student.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Unlinked students for quick notice
  const unlinkedStudents = useMemo(() => {
    const allLinkedIds = new Set();
    parents.forEach((p) => {
      (p.linkedStudentIds || []).forEach((id) => allLinkedIds.add(id));
    });
    return students.filter((s) => !allLinkedIds.has(s.id));
  }, [parents, students]);

  // Columns for DataTable
  const columns = [
    {
      key: 'parentInfo',
      label: 'Parent / Guardian',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#CADCF7] text-[#0C263B] font-bold text-sm shadow-xs">
            {row.fullName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-[#0F172A]">{row.fullName}</div>
            <div className="text-[13px] text-[#475569] flex items-center gap-2">
              <span className="flex items-center gap-1 font-sans tabular-nums">
                <Phone size={11} className="text-[#4F7CBC]" /> {row.phone}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Mail size={11} className="text-[#4F7CBC]" /> {row.email}
              </span>
            </div>
            {row.occupation && (
              <div className="text-[13px] text-[#2E5A88] font-medium mt-0.5">
                {row.occupation} {row.nic ? `(NIC: ${row.nic})` : ''}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'linkedStudents',
      label: 'Linked Students',
      render: (row) => {
        const studentIds = row.linkedStudentIds || [];
        if (studentIds.length === 0) {
          return (
            <span className="inline-flex items-center gap-1 text-xs text-[#B45309] bg-[#FEF3C7] px-2.5 py-1 rounded-full font-medium">
              <AlertCircle size={12} /> No students linked
            </span>
          );
        }
        return (
          <div className="flex flex-wrap gap-2">
            {studentIds.map((id) => {
              const student = studentMap.get(id);
              return (
                <div
                  key={id}
                  className="flex items-center gap-1.5 rounded-lg border border-[#CADCF7] bg-white px-2.5 py-1 text-xs shadow-xs"
                >
                  <GraduationCap size={13} className="text-[#2E5A88]" />
                  <div>
                    <span className="font-semibold text-[#0F172A]">
                      {student ? student.fullName : id}
                    </span>
                    <span className="ml-1 text-[13px] text-[#475569]">
                      ({student?.classGrade || id})
                    </span>
                  </div>
                  <button
                    onClick={() => handlePromptUnlink(row, id)}
                    className="ml-1 text-gray-400 hover:text-[#B91C1C] p-0.5 rounded transition"
                    title={`Unlink ${student?.fullName || id}`}
                    aria-label={`Unlink ${student?.fullName || id}`}
                  >
                    <Unlink size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleOpenLinkModal(row)}
            className="flex items-center gap-1.5 text-xs text-[#2E5A88] border-[#BAC9C1] hover:bg-[#CADCF7]/20"
          >
            <Link2 size={13} /> Link Student
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Parent & Guardian Links</h1>
          <p className="text-sm text-[#475569]">
            Connect parent accounts with one or more enrolled students for alerts and progress reports
          </p>
        </div>
        <Button
          onClick={() => {
            setParentForm({ fullName: '', phone: '', email: '', nic: '', occupation: '' });
            setParentFormErrors({});
            setIsAddParentOpen(true);
          }}
          className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
        >
          <UserPlus size={16} /> Add Parent Account
        </Button>
      </div>

      {/* Unlinked Students Warning Bar */}
      {unlinkedStudents.length > 0 && (
        <div className="flex flex-col md:flex-row md:items-center justify-between rounded-card bg-[#FEF3C7] border border-[#B45309]/30 p-4 shadow-sm gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B45309]/15">
              <AlertCircle className="h-5 w-5 text-[#B45309]" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">
                {unlinkedStudents.length} Students Without Linked Parents
              </h2>
              <p className="text-xs text-[#475569]">
                These students won't receive automated SMS/Email guardian alerts:
                {' '}
                <span className="font-semibold text-[#0F172A]">
                  {unlinkedStudents.slice(0, 3).map((s) => s.fullName).join(', ')}
                  {unlinkedStudents.length > 3 ? ` and ${unlinkedStudents.length - 3} others` : ''}
                </span>
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#B45309] shrink-0 bg-white/70 px-3 py-1.5 rounded-lg border border-[#B45309]/20">
            Action Required
          </span>
        </div>
      )}

      {/* Search Bar */}
      <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by parent name, phone, email, or linked student name/ID..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#BAC9C1] focus:outline-none focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>
        {searchQuery && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchQuery('')}
            className="text-xs text-[#475569]"
          >
            Clear
          </Button>
        )}
      </div>

      {/* Main Parents Table */}
      <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredParents}
          loading={loading}
          pagination={true}
          pageSize={8}
          emptyMessage="No parent accounts found matching your query."
        />
      </div>

      {/* Modal: Add Parent */}
      <Modal
        isOpen={isAddParentOpen}
        onClose={() => setIsAddParentOpen(false)}
        title="Add New Parent / Guardian Account"
        size="md"
      >
        <form onSubmit={handleCreateParent} className="space-y-4">
          <FormField label="Full Name" required error={parentFormErrors.fullName}>
            <Input
              value={parentForm.fullName}
              onChange={(e) => setParentForm({ ...parentForm, fullName: e.target.value })}
              placeholder="e.g. Chaminda Silva"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Phone Number" required error={parentFormErrors.phone}>
              <Input
                value={parentForm.phone}
                onChange={(e) => setParentForm({ ...parentForm, phone: e.target.value })}
                placeholder="077 123 4567"
              />
            </FormField>

            <FormField label="Email Address" required error={parentFormErrors.email}>
              <Input
                type="email"
                value={parentForm.email}
                onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
                placeholder="parent@example.com"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="National ID (NIC)">
              <Input
                value={parentForm.nic}
                onChange={(e) => setParentForm({ ...parentForm, nic: e.target.value })}
                placeholder="e.g. 198012345678"
              />
            </FormField>

            <FormField label="Occupation">
              <Input
                value={parentForm.occupation}
                onChange={(e) => setParentForm({ ...parentForm, occupation: e.target.value })}
                placeholder="e.g. Accountant, Doctor"
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddParentOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                !parentForm.fullName.trim() ||
                !validatePhone(parentForm.phone) ||
                !validateEmail(parentForm.email)
              }
              className="bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              {isSubmitting ? 'Creating...' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Link Student */}
      <Modal
        isOpen={isLinkStudentOpen}
        onClose={() => setIsLinkStudentOpen(false)}
        title={`Link Student to ${selectedParent?.fullName}`}
        size="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#475569]">
            Select an enrolled student to link with this parent profile. The parent will gain access to this student's attendance records, marks, and critical risk alerts.
          </p>

          <FormField label="Select Student" required>
            <Select
              value={selectedStudentToLink}
              onChange={(e) => setSelectedStudentToLink(e.target.value)}
              options={students
                .filter(
                  (s) => !(selectedParent?.linkedStudentIds || []).includes(s.id)
                )
                .map((s) => ({
                  value: s.id,
                  label: `${s.fullName} (${s.id} - ${s.classGrade})`,
                }))}
            />
          </FormField>

          {students.filter(
            (s) => !(selectedParent?.linkedStudentIds || []).includes(s.id)
          ).length === 0 && (
            <p className="text-xs text-[#B45309]">
              All registered students are already linked to this parent account.
            </p>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsLinkStudentOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmLink}
              disabled={isSubmitting || !selectedStudentToLink}
              className="bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              {isSubmitting ? 'Linking...' : 'Confirm Link'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Unlink Dialog */}
      <ConfirmDialog
        isOpen={isUnlinkConfirmOpen}
        onClose={() => setIsUnlinkConfirmOpen(false)}
        onConfirm={handleConfirmUnlink}
        title="Unlink Student from Parent"
        message={`Are you sure you want to unlink student "${unlinkTarget?.studentName}" from parent "${unlinkTarget?.parentName}"? The parent will no longer receive notifications for this student.`}
        confirmText="Unlink Student"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default ParentLinks;
