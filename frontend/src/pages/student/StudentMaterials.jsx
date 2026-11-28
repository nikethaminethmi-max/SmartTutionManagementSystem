import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Download,
  FileText,
  Filter,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import { useToast } from '../../context/ToastContext';
import { studyMaterialService } from '../../services/api';

const StudentMaterials = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const enrolledSubjects = user?.subjects || ['Mathematics', 'Science', 'English', 'ICT'];
  const studentClass = user?.class || 'Grade 10-A';

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        setLoading(true);
        const allMaterials = await studyMaterialService.getAll();
        // Filter for materials matching student's enrolled subjects or class
        const relevant = allMaterials.filter(
          (m) =>
            m.classGrade === studentClass ||
            enrolledSubjects.some((s) => m.subject.toLowerCase().includes(s.toLowerCase()))
        );
        setMaterials(relevant);
      } catch {
        addToast('error', 'Failed to load study materials.');
      } finally {
        setLoading(false);
      }
    };

    fetchMaterials();
  }, [studentClass]);

  const filteredMaterials = useMemo(() => {
    return materials.filter((m) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.fileName.toLowerCase().includes(q);

      const matchSubject =
        selectedSubject === 'all' || m.subject === selectedSubject;

      return matchSearch && matchSubject;
    });
  }, [materials, searchQuery, selectedSubject]);

  const handleDownload = (item) => {
    addToast('info', `Downloading ${item.fileName} (${item.fileSize})...`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Study Materials & Lecture Notes</h1>
        <p className="text-sm text-[#475569]">
          Access syllabus revision documents, formula reference guides, and past paper model answers
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes, chapters, formulas, or filename..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#BAC9C1] focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <div className="w-48">
          <Select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            options={[
              { value: 'all', label: 'All Subjects' },
              ...enrolledSubjects.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>

        {(searchQuery || selectedSubject !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedSubject('all');
            }}
            className="text-xs text-[#475569]"
          >
            Reset
          </Button>
        )}
      </div>

      {/* Materials Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredMaterials.length === 0 ? (
          <div className="col-span-2 rounded-card bg-white p-12 text-center text-[#64748B] italic border border-[#BAC9C1]/40">
            No study materials found matching your criteria.
          </div>
        ) : (
          filteredMaterials.map((item) => (
            <div
              key={item.id}
              className="rounded-card bg-white p-5 shadow-sm border border-[#BAC9C1]/40 flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center gap-2.5 pb-2 border-b border-[#BAC9C1]/30">
                  <div className="p-2 rounded-lg bg-red-50 text-[#B91C1C] border border-red-200">
                    <FileText size={20} />
                  </div>
                  <div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#CADCF7]/60 text-[#2E5A88]">
                      {item.subject}
                    </span>
                    <span className="ml-2 text-xs text-[#475569] font-medium">
                      {item.classGrade}
                    </span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-[#0F172A] mt-3">{item.title}</h3>
                <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                  {item.description}
                </p>

                <div className="mt-3 text-[13px] text-[#64748B] flex items-center gap-2 font-sans tabular-nums">
                  <span>{item.fileName}</span>
                  <span>•</span>
                  <span>{item.fileSize}</span>
                  <span>•</span>
                  <span>Uploaded by {item.uploadedBy}</span>
                </div>
              </div>

              <div className="pt-3 mt-4 border-t border-[#BAC9C1]/30 flex items-center justify-between text-xs">
                <span className="text-[#475569]">{item.downloads} student downloads</span>
                <Button
                  size="sm"
                  onClick={() => handleDownload(item)}
                  className="bg-[#2E5A88] text-white hover:bg-[#23476d] text-xs flex items-center gap-1.5"
                >
                  <Download size={13} /> Download PDF
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentMaterials;
