import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Percent,
  Sliders,
  Calendar,
  Save,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import Input from '../../components/ui/Input';
import RiskBadge from '../../components/ui/RiskBadge';
import { useToast } from '../../context/ToastContext';
import { riskRulesService } from '../../services/api';

const RiskRules = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [rules, setRules] = useState({
    thresholds: {
      attendance: {
        safe: 80,
        warning: 60,
      },
      marks: {
        safe: 50,
        warning: 40,
      },
    },
    weighting: {
      quiz: 0.2,
      monthly: 0.3,
      term: 0.5,
    },
    reviewPeriodDays: 30,
  });

  // Live Scenario Testing State
  const [testAttendance, setTestAttendance] = useState(75);
  const [testMarks, setTestMarks] = useState(48);

  const fetchRules = async () => {
    try {
      setLoading(true);
      const data = await riskRulesService.getRules();
      setRules(data);
    } catch {
      addToast('error', 'Failed to load risk rules configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const totalWeight = Math.round(
    ((Number(rules.weighting?.quiz) || 0) +
      (Number(rules.weighting?.monthly) || 0) +
      (Number(rules.weighting?.term) || 0)) *
      100
  );

  // Live Scenario Calculation result based on current form inputs
  const simulatedRiskStatus = riskRulesService.testScenario(
    testAttendance,
    testMarks,
    rules
  );

  const handleAttendanceThresholdChange = (key, val) => {
    const num = Math.max(0, Math.min(100, Number(val) || 0));
    setRules((prev) => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        attendance: { ...prev.thresholds.attendance, [key]: num },
      },
    }));
  };

  const handleMarksThresholdChange = (key, val) => {
    const num = Math.max(0, Math.min(100, Number(val) || 0));
    setRules((prev) => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        marks: { ...prev.thresholds.marks, [key]: num },
      },
    }));
  };

  const handleWeightChange = (key, val) => {
    const num = Math.max(0, Math.min(1, Number(val) || 0));
    setRules((prev) => ({
      ...prev,
      weighting: { ...prev.weighting, [key]: num },
    }));
  };

  const handleResetDefaults = () => {
    setRules({
      thresholds: {
        attendance: { safe: 80, warning: 60 },
        marks: { safe: 50, warning: 40 },
      },
      weighting: { quiz: 0.2, monthly: 0.3, term: 0.5 },
      reviewPeriodDays: 30,
    });
    addToast('info', 'Reset to system default thresholds.');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (rules.thresholds.attendance.safe <= rules.thresholds.attendance.warning) {
      addToast('error', 'Attendance Safe threshold must be higher than Warning threshold.');
      return;
    }
    if (rules.thresholds.marks.safe <= rules.thresholds.marks.warning) {
      addToast('error', 'Marks Safe threshold must be higher than Warning threshold.');
      return;
    }
    if (totalWeight !== 100) {
      addToast('warning', `Weight sum is ${totalWeight}%. It should equal 100%.`);
    }

    try {
      setIsSubmitting(true);
      await riskRulesService.updateRules(rules);
      addToast('success', 'Risk calculation rules updated successfully!');
    } catch {
      addToast('error', 'Failed to save risk rules.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Risk Rules & Threshold Settings</h1>
          <p className="text-sm text-[#475569]">
            Configure early warning boundaries, marks weighting, and test live risk prediction scenarios
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleResetDefaults}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 text-xs text-[#475569] border-[#BAC9C1]"
          >
            <RotateCcw size={13} /> Reset Defaults
          </Button>

          <Button
            onClick={handleSave}
            disabled={isSubmitting}
            className="flex items-center gap-2 bg-[#2E5A88] text-white hover:bg-[#23476d]"
          >
            <Save size={15} /> Save Rule Configuration
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Form Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Attendance Thresholds */}
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#BAC9C1]/30">
              <div className="p-2 rounded-lg bg-[#CADCF7]/40 text-[#2E5A88]">
                <Percent size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">Attendance Thresholds</h2>
                <p className="text-xs text-[#475569]">
                  Students falling below these attendance percentages trigger warning or at-risk status
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-lg bg-[#E3EDD8]/40 border border-[#4A7123]/20 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#4A7123] uppercase tracking-wider">
                    Safe Boundary
                  </span>
                  <RiskBadge status="safe" size="sm" />
                </div>
                <FormField label="Minimum Attendance for Safe (%)">
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={rules.thresholds.attendance.safe}
                    onChange={(e) =>
                      handleAttendanceThresholdChange('safe', e.target.value)
                    }
                  />
                </FormField>
                <p className="text-[13px] text-[#475569] mt-1.5">
                  Above or equal to this value is flagged as <strong>Safe</strong>.
                </p>
              </div>

              <div className="rounded-lg bg-[#FEF3C7]/40 border border-[#B45309]/20 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#B45309] uppercase tracking-wider">
                    Warning Boundary
                  </span>
                  <RiskBadge status="warning" size="sm" />
                </div>
                <FormField label="Warning Cutoff Attendance (%)">
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={rules.thresholds.attendance.warning}
                    onChange={(e) =>
                      handleAttendanceThresholdChange('warning', e.target.value)
                    }
                  />
                </FormField>
                <p className="text-[13px] text-[#475569] mt-1.5">
                  Between warning and safe triggers <strong>Warning</strong>. Below triggers{' '}
                  <strong className="text-[#B91C1C]">At Risk</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Marks Thresholds */}
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#BAC9C1]/30">
              <div className="p-2 rounded-lg bg-[#CADCF7]/40 text-[#2E5A88]">
                <ShieldAlert size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">Marks Thresholds</h2>
                <p className="text-xs text-[#475569]">
                  Cutoff benchmarks calculated from combined weighted assessments
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-lg bg-[#E3EDD8]/40 border border-[#4A7123]/20 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#4A7123] uppercase tracking-wider">
                    Safe Pass Mark
                  </span>
                  <RiskBadge status="safe" size="sm" />
                </div>
                <FormField label="Safe Passing Marks (%)">
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={rules.thresholds.marks.safe}
                    onChange={(e) =>
                      handleMarksThresholdChange('safe', e.target.value)
                    }
                  />
                </FormField>
                <p className="text-[13px] text-[#475569] mt-1.5">
                  Marks at or above this percent are classified as <strong>Safe</strong>.
                </p>
              </div>

              <div className="rounded-lg bg-[#FEE2E2]/40 border border-[#B91C1C]/20 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#B91C1C] uppercase tracking-wider">
                    At-Risk Mark
                  </span>
                  <RiskBadge status="at-risk" size="sm" />
                </div>
                <FormField label="Warning / Fail Boundary (%)">
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={rules.thresholds.marks.warning}
                    onChange={(e) =>
                      handleMarksThresholdChange('warning', e.target.value)
                    }
                  />
                </FormField>
                <p className="text-[13px] text-[#475569] mt-1.5">
                  Marks strictly below this number trigger an immediate <strong>At Risk</strong> badge.
                </p>
              </div>
            </div>
          </div>

          {/* Assessment Weighting & Review Period */}
          <div className="rounded-card bg-white p-6 shadow-sm border border-[#BAC9C1]/40 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#BAC9C1]/30">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#CADCF7]/40 text-[#2E5A88]">
                  <Sliders size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">Assessment Weighting & Cycle</h2>
                  <p className="text-xs text-[#475569]">
                    Weights must sum to 1.0 (100%) for normalized score aggregation
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  totalWeight === 100
                    ? 'bg-[#E3EDD8] text-[#4A7123]'
                    : 'bg-[#FEF3C7] text-[#B45309]'
                }`}
              >
                Sum: {totalWeight}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="Quick Quizzes (Weight)">
                <Input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={rules.weighting.quiz}
                  onChange={(e) => handleWeightChange('quiz', e.target.value)}
                />
                <span className="text-[13px] text-[#475569] font-medium">
                  {Math.round(rules.weighting.quiz * 100)}% of total marks
                </span>
              </FormField>

              <FormField label="Monthly Tests (Weight)">
                <Input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={rules.weighting.monthly}
                  onChange={(e) => handleWeightChange('monthly', e.target.value)}
                />
                <span className="text-[13px] text-[#475569] font-medium">
                  {Math.round(rules.weighting.monthly * 100)}% of total marks
                </span>
              </FormField>

              <FormField label="Term Exams (Weight)">
                <Input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={rules.weighting.term}
                  onChange={(e) => handleWeightChange('term', e.target.value)}
                />
                <span className="text-[13px] text-[#475569] font-medium">
                  {Math.round(rules.weighting.term * 100)}% of total marks
                </span>
              </FormField>
            </div>

            <div className="pt-2">
              <FormField label="Review Evaluation Window (Days)">
                <div className="w-full sm:w-48">
                  <Input
                    type="number"
                    min="7"
                    max="180"
                    value={rules.reviewPeriodDays}
                    onChange={(e) =>
                      setRules({
                        ...rules,
                        reviewPeriodDays: Number(e.target.value) || 30,
                      })
                    }
                  />
                </div>
              </FormField>
              <p className="text-[13px] text-[#475569] mt-1">
                Risk rules only consider attendance sessions and exams recorded within the past {rules.reviewPeriodDays} days.
              </p>
            </div>
          </div>
        </div>

        {/* Right Col: Live "Test a Scenario" Card */}
        <div className="space-y-6">
          <div className="rounded-card bg-white p-6 shadow-sm border-2 border-[#4F7CBC]/40 space-y-5 sticky top-20">
            <div className="flex items-center gap-2 pb-3 border-b border-[#BAC9C1]/30">
              <div className="p-2 rounded-lg bg-[#CADCF7] text-[#0C263B]">
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Live Scenario Tester</h3>
                <p className="text-xs text-[#475569]">
                  Instant preview of resulting RiskBadge based on your current inputs
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <FormField label="Simulated Attendance (%)">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                    <span>{testAttendance}%</span>
                    <span className="text-[13px] text-[#475569]">Range: 0-100</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={testAttendance}
                    onChange={(e) => setTestAttendance(Number(e.target.value))}
                    className="w-full accent-[#2E5A88] cursor-pointer"
                  />
                </div>
              </FormField>

              <FormField label="Simulated Weighted Marks (%)">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                    <span>{testMarks}%</span>
                    <span className="text-[13px] text-[#475569]">Range: 0-100</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={testMarks}
                    onChange={(e) => setTestMarks(Number(e.target.value))}
                    className="w-full accent-[#2E5A88] cursor-pointer"
                  />
                </div>
              </FormField>
            </div>

            {/* Result Box */}
            <div className="rounded-xl bg-[#EEF4FC] p-4 border border-[#CADCF7] text-center space-y-3">
              <div className="text-xs font-semibold text-[#475569] uppercase tracking-wider">
                Predicted Student Status
              </div>

              <div className="flex justify-center py-2">
                <RiskBadge status={simulatedRiskStatus} size="lg" />
              </div>

              <div className="text-xs text-[#0F172A] bg-white rounded-lg p-3 border border-[#BAC9C1]/30 text-left space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#475569]">Attendance Check:</span>
                  <span className="font-semibold">
                    {testAttendance >= rules.thresholds.attendance.safe
                      ? 'Safe (≥' + rules.thresholds.attendance.safe + '%)'
                      : testAttendance >= rules.thresholds.attendance.warning
                      ? 'Warning (≥' + rules.thresholds.attendance.warning + '%)'
                      : 'At Risk (<' + rules.thresholds.attendance.warning + '%)'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#475569]">Marks Check:</span>
                  <span className="font-semibold">
                    {testMarks >= rules.thresholds.marks.safe
                      ? 'Safe (≥' + rules.thresholds.marks.safe + '%)'
                      : testMarks >= rules.thresholds.marks.warning
                      ? 'Warning (≥' + rules.thresholds.marks.warning + '%)'
                      : 'At Risk (<' + rules.thresholds.marks.warning + '%)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 text-[13px] text-[#475569]">
              <Info size={14} className="shrink-0 text-[#2E5A88] mt-0.5" />
              <span>
                Rule engine selects the <strong>most severe</strong> status between Attendance and Marks.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskRules;
