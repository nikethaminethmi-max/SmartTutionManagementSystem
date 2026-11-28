import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  RefreshCw,
  Clock,
  Phone,
  Mail,
  User,
  AlertTriangle,
  Send,
} from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import RiskBadge from '../../components/ui/RiskBadge';
import { useToast } from '../../context/ToastContext';
import { alertService } from '../../services/api';

const AlertLog = () => {
  const { addToast } = useToast();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deliveryFilter, setDeliveryFilter] = useState('all'); // 'all' | 'Sent' | 'Failed'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'safe' | 'warning' | 'at-risk'
  const [resendingId, setResendingId] = useState(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const data = await alertService.getAll();
      setAlerts(data);
    } catch {
      addToast('error', 'Failed to load alert log history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleResend = async (alertItem) => {
    try {
      setResendingId(alertItem.id);
      await alertService.resend(alertItem.id);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertItem.id ? { ...a, deliveryResult: 'Sent' } : a))
      );
      addToast(
        'success',
        `Alert for ${alertItem.studentName} re-dispatched successfully!`
      );
    } catch {
      addToast('error', 'Failed to resend alert.');
    } finally {
      setResendingId(null);
    }
  };

  // Filter alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        a.studentName.toLowerCase().includes(q) ||
        a.studentId.toLowerCase().includes(q) ||
        a.parentName.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q);

      const matchDelivery =
        deliveryFilter === 'all' || a.deliveryResult === deliveryFilter;
      const matchStatus =
        statusFilter === 'all' || a.status === statusFilter;

      return matchSearch && matchDelivery && matchStatus;
    });
  }, [alerts, searchQuery, deliveryFilter, statusFilter]);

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
          <div className="font-semibold text-xs text-[#0F172A]">{row.studentName}</div>
          <div className="text-[13px] text-[#475569] font-sans tabular-nums">{row.studentId}</div>
        </div>
      ),
    },
    {
      key: 'parentName',
      label: 'Parent / Recipient',
      sortable: true,
      render: (row) => (
        <div className="text-xs">
          <div className="font-medium text-[#0F172A]">{row.parentName}</div>
          <div className="text-[13px] text-[#475569] flex items-center gap-1">
            <Phone size={10} /> {row.parentPhone}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Triggered Status',
      sortable: true,
      render: (row) => <RiskBadge status={row.status} size="sm" />,
    },
    {
      key: 'reason',
      label: 'Trigger Reason & Channel',
      render: (row) => (
        <div className="text-xs max-w-xs">
          <div className="text-[#0F172A] line-clamp-2">{row.reason}</div>
          <div className="text-[13px] text-[#2E5A88] font-semibold mt-0.5">
            via {row.channel}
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
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              isSent
                ? 'bg-[#E3EDD8] text-[#4A7123]'
                : 'bg-[#FEE2E2] text-[#B91C1C]'
            }`}
          >
            {isSent ? <CheckCircle size={12} /> : <XCircle size={12} />}
            {row.deliveryResult}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        row.deliveryResult === 'Failed' ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleResend(row)}
            disabled={resendingId === row.id}
            className="flex items-center gap-1 text-xs text-[#2E5A88] border-[#BAC9C1] hover:bg-[#CADCF7]/20"
          >
            <RefreshCw
              size={12}
              className={resendingId === row.id ? 'animate-spin' : ''}
            />
            {resendingId === row.id ? 'Retrying...' : 'Resend'}
          </Button>
        ) : (
          <span className="text-xs text-[#64748B] italic">Delivered</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Parent Alert Notification Log</h1>
          <p className="text-sm text-[#475569]">
            Audit history of automated and manual risk notifications dispatched to guardians
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-card bg-white p-4 shadow-sm border border-[#BAC9C1]/40 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student, ID, parent, or reason..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#BAC9C1] focus:outline-none focus:ring-2 focus:ring-[#4F7CBC] text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <div className="w-40">
          <Select
            value={deliveryFilter}
            onChange={(e) => setDeliveryFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Results' },
              { value: 'Sent', label: 'Sent (Delivered)' },
              { value: 'Failed', label: 'Failed Delivery' },
            ]}
          />
        </div>

        <div className="w-40">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Risk Statuses' },
              { value: 'safe', label: 'Safe' },
              { value: 'warning', label: 'Warning' },
              { value: 'at-risk', label: 'At Risk' },
            ]}
          />
        </div>

        {(searchQuery || deliveryFilter !== 'all' || statusFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setDeliveryFilter('all');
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
          pageSize={10}
          emptyMessage="No alert notification logs found matching selected criteria."
        />
      </div>
    </div>
  );
};

export default AlertLog;
