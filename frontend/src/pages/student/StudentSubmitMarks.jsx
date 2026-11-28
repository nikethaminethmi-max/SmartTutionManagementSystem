import React, { useState, useEffect } from 'react';
import {
  FileUp,
  Image,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Send,
  AlertCircle,
  Layers,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { marksService } from '../../services/api';

const StudentSubmitMarks = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const studentId = user?.studentId || 'ST-2026-0001';
  const studentName = user?.name || 'Kasun Silva';
  const classGrade = user?.class || 'Grade 10-A';
  const enrolledSubjects = user?.subjects || ['Mathematics', 'Science', 'English', 'ICT'];

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    subject: enrolledSubjects[0],
    assessmentType: 'Monthly Test',
    testName: '',
    submittedMarks: '',
    notes: '',
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preview Modal
  const [previewModalItem, setPreviewModalItem] = useState(null);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const items = await marksService.getStudentSubmissions(studentId);
      setSubmissions(items);
    } catch {
      addToast('error', 'Failed to load past mark submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [studentId]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addToast('error', 'Please upload a valid image file (JPG, PNG).');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errors = {};
    if (!formData.testName.trim()) errors.testName = 'Test / Exam title is required';
    if (!formData.submittedMarks) {
      errors.submittedMarks = 'Score is required';
    } else {
      const num = Number(formData.submittedMarks);
      if (isNaN(num) || num < 0 || num > 100) {
        errors.submittedMarks = 'Marks must be between 0 and 100';
      }
    }
    if (!imagePreview) {
      errors.image = 'Report card or test paper image is required as verification proof';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const payload = {
        studentId,
        studentName,
        classGrade,
        subject: formData.subject,
        assessmentType: formData.assessmentType,
        testName: formData.testName,
        submittedMarks: Number(formData.submittedMarks),
        notes: formData.notes,
        reportCardUrl: imagePreview,
      };

      const created = await marksService.submitStudentMarks(payload);
      setSubmissions((prev) => [created, ...prev]);
      addToast(
        'success',
        `Marks for ${created.testName} submitted! A teacher will verify your report card slip.`
      );

      // Reset form
      setFormData({
        subject: enrolledSubjects[0],
        assessmentType: 'Monthly Test',
        testName: '',
        submittedMarks: '',
        notes: '',
      });
      setImagePreview(null);
      setImageFile(null);
      setFormErrors({});
    } catch {
      addToast('error', 'Failed to submit marks.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Submit Monthly & Term Marks</h1>
        <p className="text-sm text-[#475569]">
          Upload test results along with report card image proof for teacher verification
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Submission Form */}
        <div className="lg:col-span-1">
          <div className="rounded-card bg-white p-5 shadow-sm border border-[#BAC9C1]/40 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] pb-2 border-b border-[#BAC9C1]/30">
              New Mark Submission
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Subject" required>
                <Select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  options={enrolledSubjects.map((s) => ({ value: s, label: s }))}
                />
              </FormField>

              <FormField label="Assessment Type" required>
                <Select
                  value={formData.assessmentType}
                  onChange={(e) => setFormData({ ...formData, assessmentType: e.target.value })}
                  options={[
                    { value: 'Monthly Test', label: 'Monthly Test' },
                    { value: 'Term Exam', label: 'Term Exam' },
                    { value: 'Assignment', label: 'Practical Assignment' },
                  ]}
                />
              </FormField>

              <FormField label="Test / Exam Name" required error={formErrors.testName}>
                <Input
                  value={formData.testName}
                  onChange={(e) => setFormData({ ...formData, testName: e.target.value })}
                  placeholder="e.g. October Algebra Test"
                />
              </FormField>

              <FormField label="Marks Scored (out of 100)" required error={formErrors.submittedMarks}>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.submittedMarks}
                  onChange={(e) => setFormData({ ...formData, submittedMarks: e.target.value })}
                  placeholder="e.g. 85"
                />
              </FormField>

              {/* Image Upload & Preview */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#0F172A]">
                  Report Card / Slip Photo <span className="text-red-500">*</span>
                </label>

                <div className="border border-dashed border-[#BAC9C1] rounded-lg p-3 text-center bg-gray-50/50">
                  <input
                    type="file"
                    id="reportCardInput"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('reportCardInput').click()}
                    className="text-xs text-[#2E5A88] border-[#BAC9C1]"
                  >
                    <Image size={14} className="mr-1.5" /> Attach Photo Proof
                  </Button>

                  {imagePreview && (
                    <div className="mt-3 relative rounded-lg overflow-hidden border border-[#BAC9C1] max-h-36">
                      <img
                        src={imagePreview}
                        alt="Report card slip preview"
                        className="w-full h-36 object-cover"
                      />
                    </div>
                  )}

                  {formErrors.image && (
                    <p className="text-[13px] text-red-600 mt-1 font-semibold">
                      {formErrors.image}
                    </p>
                  )}
                </div>
              </div>

              <FormField label="Notes or Remarks for Teacher">
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Signed by school principal"
                  className="w-full p-2 text-xs rounded-lg border border-[#BAC9C1] focus:ring-1 focus:ring-[#4F7CBC]"
                />
              </FormField>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#2E5A88] text-white hover:bg-[#23476d] flex items-center justify-center gap-2"
              >
                <Send size={14} /> {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Submission History & Status */}
        <div className="lg:col-span-2">
          <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-4 border-b border-[#BAC9C1]/30 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">My Submitted Marks Log</h2>
                  <p className="text-xs text-[#475569]">
                    Only <strong>Verified</strong> submissions count toward your official weighted average
                  </p>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#CADCF7] text-[#2E5A88]">
                  {submissions.length} Submissions
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#CADCF7]/20 text-[#0F172A] border-b border-[#BAC9C1]/40">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Assessment</th>
                      <th className="py-2.5 px-3">Subject</th>
                      <th className="py-2.5 px-3 text-center">Score</th>
                      <th className="py-2.5 px-3">Proof</th>
                      <th className="py-2.5 px-3">Verification Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {submissions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#64748B] italic">
                          No submissions recorded yet.
                        </td>
                      </tr>
                    ) : (
                      submissions.map((sub) => (
                        <tr key={sub.id} className="hover:bg-gray-50/60 transition">
                          <td className="py-2.5 px-3 font-sans tabular-nums text-[#475569]">
                            {sub.submissionDate}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-[#0F172A]">{sub.testName}</div>
                            <div className="text-[13px] text-[#475569]">{sub.assessmentType}</div>
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#2E5A88]">
                            {sub.subject}
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold text-[#0F172A]">
                            {sub.submittedMarks}%
                          </td>
                          <td className="py-2.5 px-3">
                            <button
                              onClick={() => setPreviewModalItem(sub)}
                              className="inline-flex items-center gap-1 text-[13px] text-[#2E5A88] font-semibold hover:underline"
                            >
                              <Eye size={12} /> View Proof
                            </button>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[13px] font-semibold ${
                                sub.status === 'verified'
                                  ? 'bg-[#E3EDD8] text-[#4A7123]'
                                  : sub.status === 'rejected'
                                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                                  : 'bg-[#FEF3C7] text-[#B45309]'
                              }`}
                            >
                              {sub.status === 'verified' && <CheckCircle size={11} />}
                              {sub.status === 'rejected' && <XCircle size={11} />}
                              {sub.status === 'pending' && <Clock size={11} />}
                              {sub.status.toUpperCase()}
                            </span>
                            {sub.rejectionReason && (
                              <div className="text-[13px] text-[#B91C1C] mt-0.5 max-w-xs">
                                Note: {sub.rejectionReason}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: View Proof Image */}
      <Modal
        isOpen={!!previewModalItem}
        onClose={() => setPreviewModalItem(null)}
        title={`Uploaded Proof: ${previewModalItem?.testName}`}
        size="md"
      >
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden border border-[#BAC9C1] bg-gray-900 flex items-center justify-center max-h-[380px]">
            <img
              src={previewModalItem?.reportCardUrl}
              alt="Report card proof"
              className="object-contain max-h-[380px] w-auto"
            />
          </div>
          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => setPreviewModalItem(null)}
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StudentSubmitMarks;
