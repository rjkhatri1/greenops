import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import { 
  FileText, Download, Calendar, Check, BarChart3,
  TrendingDown, Award, Share2, Mail, Clock, X, Copy, Link2
} from 'lucide-react';
import { 
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const Reports = () => {
  const { colors } = useTheme();
  const [reportType, setReportType] = useState('monthly');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareReport, setShareReport] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [shareEmail, setShareEmail] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const reports = [
    { 
      id: 1, 
      name: 'Monthly Sustainability Report', 
      type: 'monthly',
      date: 'June 2024', 
      status: 'ready',
      pages: 12,
      carbonSaved: 245,
    },
    { 
      id: 2, 
      name: 'Q2 Executive Summary', 
      type: 'quarterly',
      date: 'Q2 2024', 
      status: 'ready',
      pages: 8,
      carbonSaved: 680,
    },
    { 
      id: 3, 
      name: 'CI/CD Optimization Report', 
      type: 'weekly',
      date: 'Week 24, 2024', 
      status: 'ready',
      pages: 5,
      carbonSaved: 58,
    },
    { 
      id: 4, 
      name: 'Annual Sustainability Audit', 
      type: 'annual',
      date: '2023', 
      status: 'generating',
      pages: 35,
      carbonSaved: 2450,
    },
  ];

  const monthlyData = [
    { month: 'Jan', emissions: 560, target: 600, savings: 40 },
    { month: 'Feb', emissions: 485, target: 550, savings: 65 },
    { month: 'Mar', emissions: 520, target: 500, savings: -20 },
    { month: 'Apr', emissions: 410, target: 480, savings: 70 },
    { month: 'May', emissions: 350, target: 450, savings: 100 },
    { month: 'Jun', emissions: 295, target: 420, savings: 125 },
  ];

  const achievements = [
    { title: 'Carbon Neutral Week', desc: 'Achieved net-zero emissions for 3 consecutive weeks', icon: Award, date: 'Jun 15' },
    { title: '50% Reduction Milestone', desc: 'Reduced CO₂ emissions by 50% from baseline', icon: TrendingDown, date: 'May 28' },
    { title: 'Green Region Champion', desc: '80% of workloads running in low-carbon regions', icon: BarChart3, date: 'May 10' },
  ];

  const scheduledReports = [
    { name: 'Weekly Digest', schedule: 'Every Monday 9:00 AM', recipients: 5, enabled: true },
    { name: 'Monthly Summary', schedule: '1st of every month', recipients: 12, enabled: true },
    { name: 'Alert Report', schedule: 'On threshold breach', recipients: 3, enabled: false },
  ];

  const styles = {
    page: {
      padding: '2rem',
      maxWidth: 1600,
      margin: '0 auto',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '2rem',
    },
    title: {
      fontSize: '1.75rem',
      fontWeight: 700,
      color: colors.text,
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    subtitle: {
      fontSize: '0.9rem',
      color: colors.textMuted,
      marginTop: '0.25rem',
    },
    actions: {
      display: 'flex',
      gap: '0.75rem',
    },
    btn: (primary) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.625rem 1.25rem',
      borderRadius: '0.5rem',
      border: primary ? 'none' : `1px solid ${colors.border}`,
      background: primary ? colors.primary : 'transparent',
      color: primary ? '#000' : colors.textSecondary,
      fontWeight: 600,
      fontSize: '0.875rem',
      cursor: 'pointer',
    }),
    grid4: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    grid3: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    card: {
      background: colors.cardGlass,
      backdropFilter: 'blur(12px)',
      borderRadius: '1rem',
      padding: '1.5rem',
      border: `1px solid ${colors.border}`,
    },
    cardTitle: {
      fontSize: '1rem',
      fontWeight: 600,
      color: colors.text,
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    reportsList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    reportItem: (selected) => ({
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem',
      background: selected ? `${colors.primary}15` : colors.backgroundTertiary,
      borderRadius: '0.75rem',
      cursor: 'pointer',
      border: selected ? `1px solid ${colors.primary}` : `1px solid transparent`,
      transition: 'all 0.2s ease',
    }),
    reportInfo: {
      flex: 1,
    },
    reportName: {
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.25rem',
    },
    reportMeta: {
      display: 'flex',
      gap: '1rem',
      fontSize: '0.8rem',
      color: colors.textMuted,
    },
    reportStatus: (status) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: 600,
      background: status === 'ready' ? `${colors.success}15` : `${colors.warning}15`,
      color: status === 'ready' ? colors.success : colors.warning,
    }),
    reportActions: {
      display: 'flex',
      gap: '0.5rem',
    },
    iconBtn: (downloading) => ({
      width: 36,
      height: 36,
      borderRadius: '0.5rem',
      border: `1px solid ${colors.border}`,
      background: downloading ? `${colors.primary}15` : 'transparent',
      color: downloading ? colors.primary : colors.textSecondary,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    }),
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    modal: {
      background: colors.backgroundSecondary,
      borderRadius: '1rem',
      padding: '1.5rem',
      width: '100%',
      maxWidth: 450,
      border: `1px solid ${colors.border}`,
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
    },
    modalTitle: {
      fontSize: '1.1rem',
      fontWeight: 600,
      color: colors.text,
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: '0.5rem',
      border: 'none',
      background: colors.backgroundTertiary,
      color: colors.textSecondary,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    inputGroup: {
      marginBottom: '1rem',
    },
    inputLabel: {
      fontSize: '0.85rem',
      fontWeight: 500,
      color: colors.textSecondary,
      marginBottom: '0.5rem',
      display: 'block',
    },
    input: {
      width: '100%',
      padding: '0.75rem 1rem',
      borderRadius: '0.5rem',
      border: `1px solid ${colors.border}`,
      background: colors.backgroundTertiary,
      color: colors.text,
      fontSize: '0.9rem',
      outline: 'none',
    },
    textarea: {
      width: '100%',
      padding: '0.75rem 1rem',
      borderRadius: '0.5rem',
      border: `1px solid ${colors.border}`,
      background: colors.backgroundTertiary,
      color: colors.text,
      fontSize: '0.9rem',
      outline: 'none',
      minHeight: 80,
      resize: 'vertical',
      fontFamily: 'inherit',
    },
    linkBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.5rem',
      marginBottom: '1rem',
    },
    linkText: {
      flex: 1,
      fontSize: '0.85rem',
      color: colors.textSecondary,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    copyBtn: (copied) => ({
      padding: '0.5rem 0.75rem',
      borderRadius: '0.375rem',
      border: 'none',
      background: copied ? colors.success : colors.primary,
      color: copied ? '#fff' : '#000',
      fontSize: '0.8rem',
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
    }),
    sendBtn: (success) => ({
      width: '100%',
      padding: '0.75rem',
      borderRadius: '0.5rem',
      border: 'none',
      background: success ? colors.success : colors.primary,
      color: success ? '#fff' : '#000',
      fontSize: '0.9rem',
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      marginTop: '1rem',
    }),
    divider: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      margin: '1.25rem 0',
      color: colors.textMuted,
      fontSize: '0.8rem',
    },
    dividerLine: {
      flex: 1,
      height: 1,
      background: colors.border,
    },
    achievementItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '1rem',
      padding: '1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      marginBottom: '0.75rem',
    },
    achievementIcon: {
      width: 44,
      height: 44,
      borderRadius: '0.75rem',
      background: `${colors.primary}15`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: colors.primary,
      flexShrink: 0,
    },
    achievementInfo: {
      flex: 1,
    },
    achievementTitle: {
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.25rem',
    },
    achievementDesc: {
      fontSize: '0.85rem',
      color: colors.textMuted,
    },
    achievementDate: {
      fontSize: '0.75rem',
      color: colors.textMuted,
      marginTop: '0.25rem',
    },
    scheduledItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      marginBottom: '0.75rem',
    },
    scheduledInfo: {
      flex: 1,
    },
    scheduledName: {
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.25rem',
    },
    scheduledMeta: {
      fontSize: '0.8rem',
      color: colors.textMuted,
    },
    toggle: (enabled) => ({
      width: 44,
      height: 24,
      borderRadius: '12px',
      background: enabled ? colors.primary : colors.backgroundSecondary,
      border: `1px solid ${enabled ? colors.primary : colors.border}`,
      position: 'relative',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    }),
    toggleKnob: (enabled) => ({
      width: 18,
      height: 18,
      borderRadius: '50%',
      background: enabled ? '#000' : colors.textMuted,
      position: 'absolute',
      top: 2,
      left: enabled ? 22 : 2,
      transition: 'all 0.2s ease',
    }),
    filterTabs: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '1rem',
    },
    filterTab: (active) => ({
      padding: '0.375rem 0.875rem',
      borderRadius: '0.375rem',
      fontSize: '0.8rem',
      fontWeight: 500,
      border: 'none',
      background: active ? `${colors.primary}15` : colors.backgroundTertiary,
      color: active ? colors.primary : colors.textSecondary,
      cursor: 'pointer',
    }),
  };

  const filteredReports = reportType === 'all' 
    ? reports 
    : reports.filter(r => r.type === reportType);

  // Generate PDF content for download
  const generatePDFContent = (report) => {
    const content = `
GREENOPS SUSTAINABILITY REPORT
==============================
Report: ${report.name}
Period: ${report.date}
Generated: ${new Date().toLocaleDateString()}
Status: ${report.status}

EXECUTIVE SUMMARY
-----------------
Total Pages: ${report.pages}
Carbon Saved: ${report.carbonSaved} kg CO₂

KEY METRICS
-----------
• Total workflow runs analyzed: 156
• Average energy per run: 0.045 kWh
• Carbon intensity reduction: 23%
• Green region utilization: 78%

RECOMMENDATIONS
---------------
1. Increase off-peak scheduling by 15%
2. Migrate 3 repositories to green regions
3. Enable build caching for ML pipelines

---
Generated by GreenOps Enterprise
https://greenops.io
    `;
    return content;
  };

  // Handle download
  const handleDownload = (report, e) => {
    e.stopPropagation();
    if (report.status !== 'ready') return;
    
    setDownloadingId(report.id);
    
    // Simulate download delay
    setTimeout(() => {
      const content = generatePDFContent(report);
      const blob = new Blob([content], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.name.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setDownloadingId(null);
    }, 1000);
  };

  // Handle share
  const handleShare = (report, e) => {
    e.stopPropagation();
    setShareReport(report);
    setShowShareModal(true);
    setShareEmail('');
    setShareMessage('');
    setCopied(false);
    setShareSuccess(false);
  };

  // Copy link to clipboard
  const handleCopyLink = () => {
    const link = `https://greenops.io/reports/${shareReport?.id}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Send email share
  const handleSendEmail = () => {
    if (!shareEmail) return;
    
    // Simulate sending email
    setShareSuccess(true);
    setTimeout(() => {
      setShowShareModal(false);
      setShareSuccess(false);
    }, 1500);
  };

  return (
    <motion.div 
      style={styles.page}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.title}>
            <FileText size={28} color={colors.info} />
            Sustainability Reporting Center
          </div>
          <div style={styles.subtitle}>
            Generate, schedule, and share sustainability reports
          </div>
        </div>
        <div style={styles.actions}>
          <button style={styles.btn(false)}>
            <Calendar size={18} />
            Schedule
          </button>
          <button style={styles.btn(true)}>
            <FileText size={18} />
            Generate Report
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Reports Generated"
          value="24"
          unit="this quarter"
          icon={FileText}
          color={colors.info}
          delay={0}
        />
        <MetricCard
          title="Total CO₂ Saved"
          value="3.4"
          unit="tons"
          icon={TrendingDown}
          color={colors.primary}
          delay={0.1}
        />
        <MetricCard
          title="Compliance Score"
          value="94"
          unit="%"
          icon={Award}
          color={colors.success}
          delay={0.2}
        />
        <MetricCard
          title="Active Schedules"
          value="3"
          icon={Clock}
          color={colors.warning}
          delay={0.3}
        />
      </div>

      {/* Reports List & Chart */}
      <div style={styles.grid3}>
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.cardTitle}>
            <FileText size={18} color={colors.info} />
            Available Reports
          </div>
          <div style={styles.filterTabs}>
            {['all', 'weekly', 'monthly', 'quarterly', 'annual'].map(type => (
              <button 
                key={type}
                style={styles.filterTab(reportType === type)}
                onClick={() => setReportType(type)}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
          <div style={styles.reportsList}>
            {filteredReports.map((report, idx) => (
              <motion.div
                key={report.id}
                style={styles.reportItem(selectedReport === report.id)}
                onClick={() => setSelectedReport(report.id)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * idx }}
                whileHover={{ scale: 1.01 }}
              >
                <div style={styles.reportInfo}>
                  <div style={styles.reportName}>{report.name}</div>
                  <div style={styles.reportMeta}>
                    <span>{report.date}</span>
                    <span>{report.pages} pages</span>
                    <span>↓{report.carbonSaved}kg CO₂</span>
                  </div>
                </div>
                <span style={styles.reportStatus(report.status)}>
                  {report.status === 'ready' ? '✓ Ready' : '⟳ Generating'}
                </span>
                <div style={styles.reportActions}>
                  <motion.button 
                    style={styles.iconBtn(downloadingId === report.id)}
                    onClick={(e) => handleDownload(report, e)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={report.status !== 'ready'}
                    title="Download Report"
                  >
                    {downloadingId === report.id ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Download size={16} />
                      </motion.div>
                    ) : (
                      <Download size={16} />
                    )}
                  </motion.button>
                  <motion.button 
                    style={styles.iconBtn(false)}
                    onClick={(e) => handleShare(report, e)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title="Share Report"
                  >
                    <Share2 size={16} />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={styles.cardTitle}>
            <Award size={18} color={colors.primary} />
            Achievements
          </div>
          {achievements.map((achievement, idx) => (
            <motion.div
              key={idx}
              style={styles.achievementItem}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <div style={styles.achievementIcon}>
                <achievement.icon size={22} />
              </div>
              <div style={styles.achievementInfo}>
                <div style={styles.achievementTitle}>{achievement.title}</div>
                <div style={styles.achievementDesc}>{achievement.desc}</div>
                <div style={styles.achievementDate}>{achievement.date}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Emissions Chart & Scheduled Reports */}
      <div style={styles.grid2}>
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div style={styles.cardTitle}>
            <BarChart3 size={18} color={colors.success} />
            Emissions vs Target (6 months)
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
              <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <YAxis tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ 
                  background: colors.backgroundSecondary, 
                  border: `1px solid ${colors.border}`,
                  borderRadius: '0.5rem'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="emissions" name="Emissions (kg)" stroke={colors.primary} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="target" name="Target" stroke={colors.warning} strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div style={styles.cardTitle}>
            <Calendar size={18} color={colors.warning} />
            Scheduled Reports
          </div>
          {scheduledReports.map((schedule, idx) => (
            <motion.div
              key={idx}
              style={styles.scheduledItem}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <div style={styles.scheduledInfo}>
                <div style={styles.scheduledName}>{schedule.name}</div>
                <div style={styles.scheduledMeta}>
                  {schedule.schedule} • {schedule.recipients} recipients
                </div>
              </div>
              <div style={styles.toggle(schedule.enabled)}>
                <div style={styles.toggleKnob(schedule.enabled)} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Share Modal */}
      {showShareModal && shareReport && (
        <motion.div 
          style={styles.modalOverlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowShareModal(false)}
        >
          <motion.div 
            style={styles.modal}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div style={styles.modalTitle}>
                <Share2 size={20} color={colors.primary} />
                Share Report
              </div>
              <button style={styles.closeBtn} onClick={() => setShowShareModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ 
              padding: '0.75rem', 
              background: colors.backgroundTertiary, 
              borderRadius: '0.5rem',
              marginBottom: '1rem'
            }}>
              <div style={{ fontWeight: 600, color: colors.text, marginBottom: '0.25rem' }}>
                {shareReport.name}
              </div>
              <div style={{ fontSize: '0.8rem', color: colors.textMuted }}>
                {shareReport.date} • {shareReport.pages} pages
              </div>
            </div>

            {/* Copy Link */}
            <div style={styles.inputLabel}>Share via Link</div>
            <div style={styles.linkBox}>
              <Link2 size={16} color={colors.textMuted} />
              <span style={styles.linkText}>
                https://greenops.io/reports/{shareReport.id}
              </span>
              <button style={styles.copyBtn(copied)} onClick={handleCopyLink}>
                {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy</>}
              </button>
            </div>

            <div style={styles.divider}>
              <div style={styles.dividerLine} />
              <span>or send via email</span>
              <div style={styles.dividerLine} />
            </div>

            {/* Email Share */}
            <div style={styles.inputGroup}>
              <label style={styles.inputLabel}>Email Address</label>
              <input 
                type="email"
                style={styles.input}
                placeholder="colleague@company.com"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.inputLabel}>Message (optional)</label>
              <textarea 
                style={styles.textarea}
                placeholder="Check out this sustainability report..."
                value={shareMessage}
                onChange={(e) => setShareMessage(e.target.value)}
              />
            </div>

            <motion.button 
              style={styles.sendBtn(shareSuccess)}
              onClick={handleSendEmail}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={!shareEmail}
            >
              {shareSuccess ? (
                <><Check size={18} /> Sent Successfully!</>
              ) : (
                <><Mail size={18} /> Send Report</>
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Reports;
