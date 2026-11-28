import React, { useState, useEffect } from 'react';
import {
  Bell,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  AlertTriangle,
  User,
  Shield,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/ui/DataTable';
import RiskBadge from '../../components/ui/RiskBadge';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import { alertService, studentService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ParentAlerts = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAlertDetails, setSelectedAlertDetails] = useState(null);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        const allAlerts = await alertService.getAll();
        // Linked students for parent USR-004: Kasun Silva & Dinesh Rajapaksa or matching parent email/phone
        const parentEmail = user?.email || 'parent@classcore.lk';
        const relevant = allAlerts.filter(
          (a) =>
            a.parentEmail === parentEmail ||
            a.studentId === 'ST-2026-0001' ||
            a.studentId === 'ST-2026-0002' ||
            a.studentId === 'ST-2026-0003'
        );
        setAlerts(relevant.length > 0 ? relevant : allAlerts.slice(0, 4));
      } catch {
        addToast('error', 'Failed to load alert notification history.');
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, [user]);

  const filteredAlerts = alerts.filter((a) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      a.studentName.toLowerCase().includes(q) ||
      a.studentId.toLowerCase().includes(q) ||
      a.reason.toLowerCase().includes(q);

    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const columns = [
    {
      key: 'timestamp',
      label: 'Date & Time',
      sortable: true,
      render: (row) => (
        <div className="text-xs text-[#0F172A] flex items-center gap-1.5 font-sans tabular-nums">
          <Clock size={12} className="text-[#4F7CBC]" />
          <span>{row.timestamp}</span>
        </div>
      ),
    },
    {
      key: 'studentName',
      label: 'Student',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-semibold text-xs text-[#0F172A]">{row.studentName}</span>
          <span className="block text-[13px] text-[#475569] font-sans tabular-nums">{row.studentId}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Updated Risk Status',
      sortable: true,
      render: (row) => <RiskBadge status={row.status} size="sm" />,
    },
    {
      key: 'reason',
      label: 'Notification Trigger & Channel',
      render: (row) => (
        <div className="text-xs max-w-xs">
          <div className="text-[#0F172A] line-clamp-1">{row.reason}</div>
          <div className="text-[13px] text-[#2E5A88] font-semibold mt-0.5">
            Sent via {row.channel}
          </div>
        </div>
      ),
    },
    {
      key: 'deliveryResult',
      label: 'Delivery Result',
      sortable: true,
      render: (row) => {
        const isSent = row.deliveryResult === 'Sent';
        return (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[13px] font-semibold ${
              isSent
                ? 'bg-[#E3EDD8] text-[#4A7123]'
                : 'bg-[#FEE2E2] text-[#B91C1C]'
            }`}
          >
            {isSent ? <CheckCircle size={11} /> : <XCircle size={11} />}
            {row.deliveryResult}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setSelectedAlertDetails(row)}
          className="flex items-center gap-1 text-xs text-[#2E5A88] border-[#BAC9C1] hover:bg-[#CADCF7]/20"
        >
          <Eye size={12} /> View Details
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Parent Alerts & Notifications</h1>
        <p className="text-sm text-[#475569]">
          Audit log of automated risk warnings, weekly digests, and academic status alerts for your children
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
            placeholder="Search by student name or reason..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#BAC9C1] focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <div className="w-44">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'safe', label: 'Safe' },
              { value: 'warning', label: 'Warning' },
              { value: 'at-risk', label: 'At Risk' },
            ]}
          />
        </div>

        {(searchQuery || statusFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="text-xs text-[#475569]"
          >
            Reset
          </Button>
        )}
      </div>

      {/* Alert Log Table */}
      <div className="rounded-card bg-white shadow-sm border border-[#BAC9C1]/40 overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredAlerts}
          loading={loading}
          pagination={true}
          pageSize={8}
          emptyMessage="No alerts found for your linked student accounts."
        />
      </div>

      {/* Modal: Alert Details */}
      <Modal
        isOpen={!!selectedAlertDetails}
        onClose={() => setSelectedAlertDetails(null)}
        title="Notification & Audit Details"
        size="md"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#EEF4FC] border border-[#CADCF7] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans tabular-nums font-medium text-[#475569]">
                {selectedAlertDetails?.timestamp}
              </span>
              <RiskBadge status={selectedAlertDetails?.status} size="sm" />
            </div>

            <div>
              <div className="text-sm font-bold text-[#0F172A]">
                {selectedAlertDetails?.studentName} ({selectedAlertDetails?.studentId})
              </div>
              <div className="text-xs text-[#475569] mt-0.5">
                Recipient: <strong>{selectedAlertDetails?.parentName}</strong> ({selectedAlertDetails?.parentPhone})
              </div>
            </div>

            <div className="pt-2 border-t border-[#CADCF7]/60 text-xs text-[#0F172A] space-y-1">
              <div>
                <strong>Trigger Cause:</strong> {selectedAlertDetails?.reason}
              </div>
              <div>
                <strong>Dispatch Channel:</strong> {selectedAlertDetails?.channel}
              </div>
              <div>
                <strong>Delivery Confirmation:</strong>{' '}
                <span className="text-[#4A7123] font-bold">
                  {selectedAlertDetails?.deliveryResult}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => setSelectedAlertDetails(null)}
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ParentAlerts;
