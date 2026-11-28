import React, { useState, useEffect } from 'react';
import {
  Upload,
  FileText,
  Trash2,
  Edit2,
  Download,
  AlertTriangle,
  CheckCircle,
  File,
  Layers,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { studyMaterialService } from '../../services/api';

const TeacherMaterials = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const assignedClasses = user?.classes || ['Grade 10-A', 'Grade 11-B'];
  const assignedSubjects = user?.subjects || ['Mathematics', 'Science'];

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [currentId, setCurrentId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    subject: assignedSubjects[0],
    classGrade: assignedClasses[0],
    description: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const data = await studyMaterialService.getAll();
      // Filter for teacher's assigned classes
      const filtered = data.filter((m) => assignedClasses.includes(m.classGrade));
      setMaterials(filtered);
    } catch {
      addToast('error', 'Failed to load study materials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  // File validation (PDF only, max 10MB)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setFileError('Invalid file type: Only PDF documents (.pdf) are permitted.');
      setSelectedFile(null);
      return;
    }

    const maxBytes = 10 * 1024 * 1024; // 10MB
    if (file.size > maxBytes) {
      setFileError('File size exceeds the 10 MB maximum limit.');
      setSelectedFile(null);
      return;
    }

    setFileError('');
    setSelectedFile(file);
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setCurrentId(null);
    setFormData({
      title: '',
      subject: assignedSubjects[0],
      classGrade: assignedClasses[0],
      description: '',
    });
    setSelectedFile(null);
    setFileError('');
    setUploadProgress(0);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setModalMode('edit');
    setCurrentId(item.id);
    setFormData({
      title: item.title,
      subject: item.subject,
      classGrade: item.classGrade,
      description: item.description,
    });
    setSelectedFile(null);
    setFileError('');
    setUploadProgress(0);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      addToast('error', 'Document title is required.');
      return;
    }

    if (modalMode === 'create' && !selectedFile) {
      setFileError('Please attach a PDF document.');
      return;
    }

    try {
      setIsUploading(true);

      // Simulate upload progress
      for (let p = 10; p <= 100; p += 30) {
        setUploadProgress(p);
        await new Promise((r) => setTimeout(r, 120));
      }

      if (modalMode === 'create') {
        const payload = {
          ...formData,
          fileName: selectedFile.name,
          fileSize: `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
          uploadedBy: user?.name || 'Nimal Perera',
        };
        const created = await studyMaterialService.create(payload);
        setMaterials((prev) => [created, ...prev]);
        addToast('success', `Study material "${created.title}" uploaded!`);
      } else {
        const updated = await studyMaterialService.update(currentId, formData);
        setMaterials((prev) =>
          prev.map((m) => (m.id === currentId ? updated : m))
        );
        addToast('success', 'Study material updated!');
      }

      setIsModalOpen(false);
    } catch {
      addToast('error', 'Failed to save study material.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await studyMaterialService.delete(deleteTarget.id);
      setMaterials((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      addToast('info', 'Study material document deleted.');
      setIsDeleteConfirmOpen(false);
      setDeleteTarget(null);
    } catch {
      addToast('error', 'Failed to delete material.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Study Materials & Notes</h1>
          <p className="text-sm text-[#475569]">
            Publish lecture notes, syllabus revision guides, and past paper question packs for your classes
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
        >
          <Upload size={16} /> Upload New PDF
        </Button>
      </div>

      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {materials.map((item) => (
          <div
            key={item.id}
            className="rounded-card bg-white p-5 shadow-sm border border-[#BAC9C1]/40 flex flex-col justify-between hover:shadow-md transition"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-red-50 text-[#B91C1C] border border-red-200">
                    <FileText size={22} />
                  </div>
                  <div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#CADCF7]/60 text-[#2E5A88]">
                      {item.classGrade}
                    </span>
                    <span className="ml-2 text-xs text-[#475569] font-medium">
                      {item.subject}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-1.5 rounded-lg border border-gray-200 text-[#2E5A88] hover:bg-[#CADCF7]/20 transition"
                    title="Edit Details"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    onClick={() => {
                      setDeleteTarget(item);
                      setIsDeleteConfirmOpen(true);
                    }}
                    className="p-1.5 rounded-lg border border-gray-200 text-[#B91C1C] hover:bg-red-50 transition"
                    title="Delete PDF"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-bold text-[#0F172A] mt-3">{item.title}</h3>
              <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                {item.description || 'No additional summary provided.'}
              </p>

              <div className="mt-3 text-[13px] text-[#64748B] flex items-center gap-3">
                <span className="font-sans tabular-nums">{item.fileName}</span>
                <span>•</span>
                <span>{item.fileSize}</span>
                <span>•</span>
                <span>Uploaded {item.uploadDate}</span>
              </div>
            </div>

            <div className="pt-3 mt-4 border-t border-[#BAC9C1]/30 flex items-center justify-between text-xs">
              <span className="text-[#475569] font-medium">
                Downloads: <strong className="text-[#0F172A]">{item.downloads}</strong>
              </span>
              <a
                href="#download"
                onClick={(e) => {
                  e.preventDefault();
                  addToast('info', `Simulating download of ${item.fileName}...`);
                }}
                className="flex items-center gap-1 font-semibold text-[#2E5A88] hover:underline"
              >
                <Download size={13} /> Download File
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Upload / Edit Material */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !isUploading && setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Upload Study Material (PDF)' : 'Edit Material Details'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Document Title" required>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Grade 10 Trigonometry Revision Notes"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Subject" required>
              <Select
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                options={assignedSubjects.map((s) => ({ value: s, label: s }))}
              />
            </FormField>

            <FormField label="Target Class Batch" required>
              <Select
                value={formData.classGrade}
                onChange={(e) => setFormData({ ...formData, classGrade: e.target.value })}
                options={assignedClasses.map((c) => ({ value: c, label: c }))}
              />
            </FormField>
          </div>

          <FormField label="Description or Chapter Details">
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief summary of syllabus points covered..."
              className="w-full p-2.5 text-xs rounded-lg border border-[#BAC9C1] focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A]"
            />
          </FormField>

          {/* File Picker & Validation */}
          {modalMode === 'create' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#0F172A]">
                PDF Document Attachment (Max 10 MB) <span className="text-red-500">*</span>
              </label>

              <div className="border border-dashed border-[#BAC9C1] rounded-lg p-4 text-center bg-gray-50/60">
                <input
                  type="file"
                  id="pdfUploadInput"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('pdfUploadInput').click()}
                  className="text-xs text-[#2E5A88] border-[#BAC9C1]"
                >
                  <FileText size={14} className="mr-1.5" /> Choose PDF File
                </Button>

                {selectedFile && (
                  <div className="mt-2 text-xs font-semibold text-[#4A7123] flex items-center justify-center gap-1.5">
                    <CheckCircle size={14} /> {selectedFile.name} (
                    {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)
                  </div>
                )}

                {fileError && (
                  <div className="mt-2 text-xs font-semibold text-[#B91C1C] flex items-center justify-center gap-1.5">
                    <AlertTriangle size={14} /> {fileError}
                  </div>
                )}
              </div>

              {/* Progress Bar when uploading */}
              {isUploading && (
                <div className="space-y-1 pt-2">
                  <div className="flex justify-between text-xs text-[#2E5A88] font-semibold">
                    <span>Uploading PDF document...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full bg-[#2E5A88] transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              disabled={isUploading}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUploading}
              className="bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              {isUploading ? 'Uploading...' : 'Save & Publish'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Material Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Study Material"
        message={`Are you sure you want to remove "${deleteTarget?.title}"? Students in ${deleteTarget?.classGrade} will no longer be able to download this document.`}
        confirmText="Delete Material"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default TeacherMaterials;
