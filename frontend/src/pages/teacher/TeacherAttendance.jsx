import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  UploadCloud,
  QrCode,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Save,
  Calendar,
  Layers,
  FileSpreadsheet,
  RefreshCw,
  Camera,
  ScanLine,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Select from '../../components/ui/Select';
import { useToast } from '../../context/ToastContext';
import { attendanceService } from '../../services/api';

const TeacherAttendance = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const assignedClasses = user?.classes || ['Grade 10-A', 'Grade 11-B'];
  const [selectedClass, setSelectedClass] = useState(assignedClasses[0]);
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  // Tabs: 'grid' (manual) | 'upload' (bulk CSV) | 'qr' (QR code scan screen)
  const [activeTab, setActiveTab] = useState('grid');

  // Manual Grid State
  const [studentsAttendance, setStudentsAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Bulk Upload State
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [validationErrorsCount, setValidationErrorsCount] = useState(0);

  // QR Scan Mode State (Simulation)
  const [qrScanning, setQrScanning] = useState(false);
  const [lastScannedStudent, setLastScannedStudent] = useState(null);

  const fetchClassStudents = async () => {
    try {
      setLoading(true);
      const data = await attendanceService.getAttendanceForClass(
        selectedClass,
        attendanceDate
      );
      setStudentsAttendance(data);
    } catch {
      addToast('error', 'Failed to load class roster.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassStudents();
  }, [selectedClass, attendanceDate]);

  // Handle Manual Status Change
  const handleStatusChange = (studentId, status) => {
    setStudentsAttendance((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, status } : s))
    );
  };

  // Mark all
  const handleMarkAll = (status) => {
    setStudentsAttendance((prev) => prev.map((s) => ({ ...s, status })));
    addToast('info', `Marked all students as ${status}.`);
  };

  // Save manual attendance
  const handleSaveAttendance = async () => {
    try {
      setIsSaving(true);
      const res = await attendanceService.saveBatchAttendance(
        studentsAttendance,
        selectedClass,
        attendanceDate
      );
      if (res.riskReevaluated) {
        addToast(
          'success',
          `Attendance recorded for ${selectedClass}! Student risk statuses were automatically re-evaluated.`
        );
      } else {
        addToast('success', `Attendance saved for ${selectedClass}.`);
      }
    } catch {
      addToast('error', 'Failed to save attendance.');
    } finally {
      setIsSaving(false);
    }
  };

  // Mock File Drag & Drop Parsing
  const handleFileProcess = (file) => {
    if (!file) return;
    setUploadedFile(file);

    // Mock parsing a sample CSV/Excel content with deliberate demo error row
    const mockParsedRows = [
      { rowNum: 1, studentId: 'ST-2026-0001', studentName: 'Kasun Silva', status: 'present', isValid: true, error: null },
      { rowNum: 2, studentId: 'ST-2026-0002', studentName: 'Amaya Bandara', status: 'late', isValid: true, error: null },
      { rowNum: 3, studentId: 'INVALID_ID_99', studentName: 'Unknown Student', status: 'present', isValid: false, error: 'Student ID not found in ClassCore database' },
      { rowNum: 4, studentId: 'ST-2026-0003', studentName: 'Dinesh Rajapaksa', status: 'absent', isValid: true, error: null },
      { rowNum: 5, studentId: 'ST-2026-0004', studentName: 'Tharindu Senanayake', status: 'excused', isValid: false, error: 'Invalid status code: expected "present", "late", or "absent"' },
    ];

    setPreviewRows(mockParsedRows);
    const errCount = mockParsedRows.filter((r) => !r.isValid).length;
    setValidationErrorsCount(errCount);

    if (errCount > 0) {
      addToast('warning', `File parsed with ${errCount} error row(s) highlighted in red.`);
    } else {
      addToast('success', 'File parsed cleanly! Review preview before committing.');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleSaveBulkUpload = async () => {
    const validRows = previewRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      addToast('error', 'Cannot save: no valid rows found.');
      return;
    }

    try {
      setIsSaving(true);
      await attendanceService.saveBatchAttendance(validRows, selectedClass, attendanceDate);
      addToast(
        'success',
        `Successfully imported ${validRows.length} attendance records! Student risk profiles re-evaluated.`
      );
      setUploadedFile(null);
      setPreviewRows([]);
      setValidationErrorsCount(0);
      setActiveTab('grid');
      fetchClassStudents();
    } catch {
      addToast('error', 'Failed to commit bulk upload.');
    } finally {
      setIsSaving(false);
    }
  };

  // QR Code Simulator
  const handleSimulateQRScan = () => {
    setQrScanning(true);
    setTimeout(() => {
      const randomStudent = studentsAttendance[
        Math.floor(Math.random() * studentsAttendance.length)
      ] || { studentId: 'ST-2026-0001', fullName: 'Kasun Silva' };

      setStudentsAttendance((prev) =>
        prev.map((s) =>
          s.studentId === randomStudent.studentId ? { ...s, status: 'present' } : s
        )
      );

      setLastScannedStudent({
        ...randomStudent,
        scannedAt: new Date().toLocaleTimeString(),
      });
      setQrScanning(false);
      addToast('success', `Scanned ${randomStudent.fullName} → Marked Present!`);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Attendance Tracking</h1>
          <p className="text-sm text-[#475569]">
            Record class attendance via manual roll call, bulk CSV upload, or QR pass scan
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center rounded-lg border border-[#BAC9C1] bg-white p-1 shadow-xs">
          <button
            onClick={() => setActiveTab('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'grid'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <ClipboardCheck size={14} /> Manual Roll Call
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'upload'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <UploadCloud size={14} /> Bulk CSV / Excel
          </button>
          <button
            onClick={() => setActiveTab('qr')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'qr'
                ? 'bg-[#2E5A88] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <QrCode size={14} /> QR Scanner UI
          </button>
        </div>
      </div>

      {/* Class & Date Selector Bar */}
      <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-[#2E5A88]" />
          <span className="text-xs font-semibold text-[#0F172A]">Assigned Class:</span>
        </div>

        <div className="w-48">
          <Select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            options={assignedClasses.map((c) => ({ value: c, label: c }))}
          />
        </div>

        <div className="flex items-center gap-2 ml-2">
          <Calendar size={16} className="text-[#2E5A88]" />
          <span className="text-xs font-semibold text-[#0F172A]">Session Date:</span>
        </div>

        <div className="w-44">
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#BAC9C1] focus:outline-none focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A]"
          />
        </div>

        {activeTab === 'grid' && (
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-[#475569] mr-1 hidden sm:inline">Quick mark:</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleMarkAll('present')}
              className="text-[13px] text-[#4A7123] border-[#4A7123]/30 hover:bg-[#E3EDD8]"
            >
              All Present
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleMarkAll('absent')}
              className="text-[13px] text-[#B91C1C] border-[#B91C1C]/30 hover:bg-red-50"
            >
              All Absent
            </Button>
            <Button
              size="sm"
              onClick={handleSaveAttendance}
              disabled={isSaving}
              className="flex items-center gap-1.5 bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              <Save size={14} /> {isSaving ? 'Saving...' : 'Save & Recalculate Risk'}
            </Button>
          </div>
        )}
      </div>

      {/* TAB 1: Manual Roll Call Grid */}
      {activeTab === 'grid' && (
        <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden">
          <div className="p-4 border-b border-[#BAC9C1]/30 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Roster for {selectedClass} ({studentsAttendance.length} Enrolled)
            </h2>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="text-[#4A7123]">
                Present: {studentsAttendance.filter((s) => s.status === 'present').length}
              </span>
              <span className="text-[#B45309]">
                Late: {studentsAttendance.filter((s) => s.status === 'late').length}
              </span>
              <span className="text-[#B91C1C]">
                Absent: {studentsAttendance.filter((s) => s.status === 'absent').length}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#CADCF7]/20 text-[#0F172A] border-b border-[#BAC9C1]/40">
                <tr>
                  <th className="py-3 px-4 font-semibold">Student ID</th>
                  <th className="py-3 px-4 font-semibold">Student Name</th>
                  <th className="py-3 px-4 font-semibold text-center">Status</th>
                  <th className="py-3 px-4 font-semibold">Remarks (Optional)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {studentsAttendance.map((row) => (
                  <tr key={row.studentId} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4 font-sans tabular-nums font-medium text-[#2E5A88]">
                      {row.studentId}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0F172A]">
                      {row.fullName}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(row.studentId, 'present')}
                          className={`px-3 py-1 rounded-md font-semibold text-xs transition ${
                            row.status === 'present'
                              ? 'bg-[#4A7123] text-white shadow-xs'
                              : 'bg-gray-100 text-[#475569] hover:bg-gray-200'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(row.studentId, 'late')}
                          className={`px-3 py-1 rounded-md font-semibold text-xs transition ${
                            row.status === 'late'
                              ? 'bg-[#B45309] text-white shadow-xs'
                              : 'bg-gray-100 text-[#475569] hover:bg-gray-200'
                          }`}
                        >
                          Late
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(row.studentId, 'absent')}
                          className={`px-3 py-1 rounded-md font-semibold text-xs transition ${
                            row.status === 'absent'
                              ? 'bg-[#B91C1C] text-white shadow-xs'
                              : 'bg-gray-100 text-[#475569] hover:bg-gray-200'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        placeholder="e.g. Excused, sick leave"
                        value={row.remarks || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setStudentsAttendance((prev) =>
                            prev.map((s) =>
                              s.studentId === row.studentId ? { ...s, remarks: val } : s
                            )
                          );
                        }}
                        className="w-full px-2.5 py-1 text-xs rounded border border-[#BAC9C1] focus:ring-1 focus:ring-[#4F7CBC]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Bulk CSV/Excel Upload with Error Highlighting */}
      {activeTab === 'upload' && (
        <div className="space-y-6">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`rounded-card border-2 border-dashed p-8 text-center transition ${
              dragActive
                ? 'border-[#2E5A88] bg-[#CADCF7]/30'
                : 'border-[#BAC9C1] bg-white hover:border-[#4F7CBC]'
            }`}
          >
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#CADCF7]/40 text-[#2E5A88]">
                <FileSpreadsheet size={28} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Upload Class Attendance Spreadsheet
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Drag and drop a <strong>.CSV</strong> or <strong>.XLSX</strong> file here, or click to browse
                </p>
              </div>

              <input
                type="file"
                id="bulkUploadInput"
                accept=".csv, .xlsx, .xls"
                onChange={(e) => handleFileProcess(e.target.files[0])}
                className="hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('bulkUploadInput').click()}
                className="text-xs text-[#2E5A88] border-[#BAC9C1]"
              >
                Select Spreadsheet File
              </Button>

              <div className="text-[13px] text-[#64748B]">
                Expected columns: <code>StudentID, StudentName, Status (present/late/absent), Remarks</code>
              </div>
            </div>
          </div>

          {/* Preview Table with Error Highlight */}
          {previewRows.length > 0 && (
            <div className="rounded-card bg-white p-5 shadow-sm border border-[#BAC9C1]/40 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#BAC9C1]/30">
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    Import Preview: {uploadedFile?.name || 'attendance.csv'}
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Review parsed rows before committing. Rows with validation issues are highlighted in red.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {validationErrorsCount > 0 ? (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C] flex items-center gap-1">
                      <AlertTriangle size={13} /> {validationErrorsCount} Invalid Rows
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E3EDD8] text-[#4A7123] flex items-center gap-1">
                      <CheckCircle size={13} /> All Rows Valid
                    </span>
                  )}

                  <Button
                    onClick={handleSaveBulkUpload}
                    disabled={isSaving || previewRows.filter((r) => r.isValid).length === 0}
                    className="bg-[#2E5A88] text-white hover:bg-[#23476d] text-xs"
                  >
                    {isSaving
                      ? 'Importing...'
                      : `Import ${previewRows.filter((r) => r.isValid).length} Valid Records`}
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-[#0F172A] border-b border-gray-200">
                    <tr>
                      <th className="py-2.5 px-3">Row</th>
                      <th className="py-2.5 px-3">Student ID</th>
                      <th className="py-2.5 px-3">Student Name</th>
                      <th className="py-2.5 px-3">Parsed Status</th>
                      <th className="py-2.5 px-3">Validation Status / Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {previewRows.map((r) => (
                      <tr
                        key={r.rowNum}
                        className={
                          !r.isValid
                            ? 'bg-red-50/80 text-[#B91C1C]'
                            : 'hover:bg-gray-50/60'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans tabular-nums">{r.rowNum}</td>
                        <td className="py-2.5 px-3 font-sans tabular-nums font-medium">{r.studentId}</td>
                        <td className="py-2.5 px-3 font-semibold">{r.studentName}</td>
                        <td className="py-2.5 px-3 uppercase font-bold text-[13px]">
                          {r.status}
                        </td>
                        <td className="py-2.5 px-3">
                          {r.isValid ? (
                            <span className="inline-flex items-center gap-1 text-[#4A7123] font-medium">
                              <CheckCircle size={12} /> Ready
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
                              <XCircle size={12} /> {r.error}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: QR Scan Screen UI */}
      {activeTab === 'qr' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Virtual Scanner Viewfinder */}
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative h-64 w-64 rounded-2xl border-4 border-[#2E5A88] bg-black/90 flex flex-col items-center justify-center overflow-hidden shadow-inner">
              <Camera size={36} className="text-white/40 mb-2" />
              <ScanLine size={80} className="text-[#CADCF7] animate-pulse" />
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-0.5 bg-[#4F7CBC] shadow-lg animate-bounce" />
              <div className="absolute bottom-3 text-[13px] text-white/80 font-sans tabular-nums">
                Align student QR code within frame
              </div>
            </div>

            <Button
              onClick={handleSimulateQRScan}
              disabled={qrScanning}
              className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
            >
              <QrCode size={16} />
              {qrScanning ? 'Scanning Code...' : 'Simulate QR Code Scan'}
            </Button>
          </div>

          {/* Last Scanned Status */}
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 space-y-4 flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-[#BAC9C1]/30">
                <h3 className="text-base font-bold text-[#0F172A]">Real-Time Pass Verification</h3>
                <p className="text-xs text-[#475569]">
                  Instant confirmation feed for student gate and hall entries
                </p>
              </div>

              {lastScannedStudent ? (
                <div className="mt-4 p-4 rounded-xl bg-[#E3EDD8] border border-[#4A7123]/30 text-center space-y-2">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#4A7123] text-white">
                    <CheckCircle size={24} />
                  </div>
                  <h4 className="text-base font-bold text-[#0F172A]">
                    {lastScannedStudent.fullName}
                  </h4>
                  <div className="text-xs text-[#475569] font-sans tabular-nums">
                    ID: {lastScannedStudent.studentId} • Time: {lastScannedStudent.scannedAt}
                  </div>
                  <div className="inline-block px-3 py-1 rounded-full bg-[#4A7123] text-white font-bold text-xs uppercase tracking-wider">
                    Verified Present
                  </div>
                </div>
              ) : (
                <div className="mt-8 text-center text-xs text-[#64748B] italic py-10">
                  Ready to scan. Point camera or press simulate to test.
                </div>
              )}
            </div>

            <div className="text-[13px] text-[#475569] bg-gray-50 p-3 rounded-lg border border-gray-200">
              Scanned records automatically append to the current roll call session.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAttendance;
