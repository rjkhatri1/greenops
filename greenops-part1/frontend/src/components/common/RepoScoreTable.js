import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { ExternalLink, TrendingUp, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react';

const RepoScoreTable = ({ data }) => {
  const { colors } = useTheme();

  const defaultData = [
    { repo: 'frontend-app', score: 92, energy: '1.2 kWh', carbon: '0.54 kg', builds: 156, trend: 'up', status: 'excellent' },
    { repo: 'backend-api', score: 78, energy: '2.8 kWh', carbon: '1.26 kg', builds: 234, trend: 'up', status: 'good' },
    { repo: 'data-pipeline', score: 65, energy: '4.5 kWh', carbon: '2.03 kg', builds: 89, trend: 'down', status: 'average' },
    { repo: 'ml-service', score: 45, energy: '8.2 kWh', carbon: '3.69 kg', builds: 67, trend: 'down', status: 'poor' },
    { repo: 'infra-tools', score: 88, energy: '0.8 kWh', carbon: '0.36 kg', builds: 312, trend: 'up', status: 'excellent' },
  ];

  const tableData = data || defaultData;

  const getScoreColor = (score) => {
    if (score >= 80) return colors.success;
    if (score >= 60) return colors.warning;
    return colors.error;
  };

  const getStatusBadge = (status) => {
    const configs = {
      excellent: { bg: `${colors.success}15`, color: colors.success, icon: CheckCircle },
      good: { bg: `${colors.primary}15`, color: colors.primary, icon: CheckCircle },
      average: { bg: `${colors.warning}15`, color: colors.warning, icon: AlertCircle },
      poor: { bg: `${colors.error}15`, color: colors.error, icon: AlertCircle },
    };
    return configs[status] || configs.average;
  };

  const styles = {
    container: {
      background: colors.cardGlass,
      backdropFilter: 'blur(12px)',
      borderRadius: '1rem',
      border: `1px solid ${colors.border}`,
      overflow: 'hidden',
    },
    header: {
      padding: '1.5rem',
      borderBottom: `1px solid ${colors.border}`,
    },
    title: {
      fontSize: '1.125rem',
      fontWeight: 600,
      color: colors.text,
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    th: {
      padding: '1rem 1.5rem',
      textAlign: 'left',
      fontSize: '0.75rem',
      fontWeight: 600,
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      borderBottom: `1px solid ${colors.border}`,
      background: colors.backgroundTertiary,
    },
    td: {
      padding: '1rem 1.5rem',
      borderBottom: `1px solid ${colors.border}`,
    },
    repoCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    repoName: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '0.9rem',
    },
    repoLink: {
      color: colors.textMuted,
      cursor: 'pointer',
      transition: 'color 0.2s ease',
    },
    scoreCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    scoreBar: {
      width: 60,
      height: 6,
      background: colors.backgroundTertiary,
      borderRadius: 3,
      overflow: 'hidden',
    },
    scoreFill: (score) => ({
      width: `${score}%`,
      height: '100%',
      background: getScoreColor(score),
      borderRadius: 3,
    }),
    scoreValue: (score) => ({
      fontWeight: 700,
      color: getScoreColor(score),
      fontSize: '0.9rem',
      minWidth: 32,
    }),
    trendCell: (trend) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      color: trend === 'up' ? colors.success : colors.error,
      fontSize: '0.875rem',
      fontWeight: 500,
    }),
    statusBadge: (status) => {
      const config = getStatusBadge(status);
      return {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.375rem 0.75rem',
        borderRadius: '9999px',
        background: config.bg,
        color: config.color,
        fontSize: '0.75rem',
        fontWeight: 600,
        textTransform: 'capitalize',
      };
    },
    valueCell: {
      color: colors.textSecondary,
      fontSize: '0.875rem',
    },
  };

  return (
    <motion.div 
      style={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={styles.header}>
        <div style={styles.title}>Repository Eco Scorecard</div>
      </div>
      
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Repository</th>
            <th style={styles.th}>Eco Score</th>
            <th style={styles.th}>Energy</th>
            <th style={styles.th}>Carbon</th>
            <th style={styles.th}>Builds</th>
            <th style={styles.th}>Trend</th>
            <th style={styles.th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((row, index) => {
            const StatusIcon = getStatusBadge(row.status).icon;
            return (
              <motion.tr 
                key={row.repo}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{ cursor: 'pointer' }}
                whileHover={{ background: `${colors.primary}08` }}
              >
                <td style={styles.td}>
                  <div style={styles.repoCell}>
                    <span style={styles.repoName}>{row.repo}</span>
                    <ExternalLink size={14} style={styles.repoLink} />
                  </div>
                </td>
                <td style={styles.td}>
                  <div style={styles.scoreCell}>
                    <span style={styles.scoreValue(row.score)}>{row.score}</span>
                    <div style={styles.scoreBar}>
                      <motion.div 
                        style={styles.scoreFill(row.score)}
                        initial={{ width: 0 }}
                        animate={{ width: `${row.score}%` }}
                        transition={{ duration: 0.8, delay: index * 0.1 }}
                      />
                    </div>
                  </div>
                </td>
                <td style={{ ...styles.td, ...styles.valueCell }}>{row.energy}</td>
                <td style={{ ...styles.td, ...styles.valueCell }}>{row.carbon}</td>
                <td style={{ ...styles.td, ...styles.valueCell }}>{row.builds}</td>
                <td style={styles.td}>
                  <div style={styles.trendCell(row.trend)}>
                    {row.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {row.trend === 'up' ? 'Improving' : 'Declining'}
                  </div>
                </td>
                <td style={styles.td}>
                  <span style={styles.statusBadge(row.status)}>
                    <StatusIcon size={12} />
                    {row.status}
                  </span>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </motion.div>
  );
};

export default RepoScoreTable;
