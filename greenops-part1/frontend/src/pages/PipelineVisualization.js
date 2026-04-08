import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import { 
  GitBranch, Play, CheckCircle, XCircle, Clock, Zap,
  AlertTriangle, RefreshCw, Eye, ChevronDown, ChevronRight
} from 'lucide-react';

const PipelineVisualization = () => {
  const { colors } = useTheme();
  const [selectedPipeline, setSelectedPipeline] = useState(0);
  const [expandedStages, setExpandedStages] = useState({});

  const pipelines = [
    {
      id: 1,
      name: 'frontend-app / main',
      status: 'success',
      duration: '4m 32s',
      energy: 0.042,
      carbon: 18.9,
      stages: [
        { name: 'Checkout', status: 'success', duration: '12s', energy: 0.002 },
        { name: 'Install', status: 'success', duration: '45s', energy: 0.008 },
        { name: 'Lint', status: 'success', duration: '28s', energy: 0.005 },
        { name: 'Test', status: 'success', duration: '1m 42s', energy: 0.015 },
        { name: 'Build', status: 'success', duration: '1m 15s', energy: 0.010 },
        { name: 'Deploy', status: 'success', duration: '50s', energy: 0.002 },
      ],
    },
    {
      id: 2,
      name: 'api-service / develop',
      status: 'running',
      duration: '2m 15s',
      energy: 0.028,
      carbon: 12.6,
      stages: [
        { name: 'Checkout', status: 'success', duration: '10s', energy: 0.002 },
        { name: 'Install', status: 'success', duration: '38s', energy: 0.006 },
        { name: 'Lint', status: 'success', duration: '22s', energy: 0.004 },
        { name: 'Test', status: 'running', duration: '1m 05s', energy: 0.012 },
        { name: 'Build', status: 'pending', duration: '-', energy: 0 },
        { name: 'Deploy', status: 'pending', duration: '-', energy: 0 },
      ],
    },
    {
      id: 3,
      name: 'data-pipeline / feature/etl',
      status: 'failed',
      duration: '3m 28s',
      energy: 0.065,
      carbon: 29.3,
      stages: [
        { name: 'Checkout', status: 'success', duration: '15s', energy: 0.003 },
        { name: 'Install', status: 'success', duration: '1m 12s', energy: 0.018 },
        { name: 'Lint', status: 'success', duration: '35s', energy: 0.008 },
        { name: 'Test', status: 'failed', duration: '1m 26s', energy: 0.025 },
        { name: 'Build', status: 'skipped', duration: '-', energy: 0 },
        { name: 'Deploy', status: 'skipped', duration: '-', energy: 0 },
      ],
    },
  ];

  const statusColors = {
    success: colors.success,
    running: colors.info,
    failed: colors.error,
    pending: colors.textMuted,
    skipped: colors.textMuted,
  };

  const StatusIcon = ({ status }) => {
    switch (status) {
      case 'success': return <CheckCircle size={18} color={colors.success} />;
      case 'running': return <RefreshCw size={18} color={colors.info} className="spin" />;
      case 'failed': return <XCircle size={18} color={colors.error} />;
      case 'pending': return <Clock size={18} color={colors.textMuted} />;
      case 'skipped': return <AlertTriangle size={18} color={colors.textMuted} />;
      default: return null;
    }
  };

  const styles = {
    page: {
      padding: '2rem',
      maxWidth: 1600,
      margin: '0 auto',
    },
    header: {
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
    grid4: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    mainGrid: {
      display: 'grid',
      gridTemplateColumns: '300px 1fr',
      gap: '1.5rem',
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
    pipelineList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    pipelineItem: (selected) => ({
      background: selected ? `${colors.primary}15` : colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1rem',
      cursor: 'pointer',
      border: `1px solid ${selected ? colors.primary : 'transparent'}`,
      transition: 'all 0.2s ease',
    }),
    pipelineName: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '0.9rem',
      marginBottom: '0.5rem',
    },
    pipelineMeta: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: '0.8rem',
    },
    pipelineStatus: (status) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      color: statusColors[status],
      fontWeight: 500,
    }),
    visualizationArea: {
      minHeight: 400,
    },
    pipelineHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
      paddingBottom: '1rem',
      borderBottom: `1px solid ${colors.border}`,
    },
    pipelineTitle: {
      fontSize: '1.25rem',
      fontWeight: 700,
      color: colors.text,
    },
    pipelineStats: {
      display: 'flex',
      gap: '1.5rem',
    },
    pipelineStat: {
      textAlign: 'center',
    },
    statValue: {
      fontWeight: 700,
      color: colors.primary,
      fontSize: '1.1rem',
    },
    statLabel: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    stagesContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '0.5rem',
      marginBottom: '2rem',
      flexWrap: 'wrap',
    },
    stageBox: (status) => ({
      flex: '1 1 120px',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1rem',
      textAlign: 'center',
      borderTop: `3px solid ${statusColors[status]}`,
      minWidth: 100,
    }),
    stageIcon: {
      marginBottom: '0.5rem',
    },
    stageName: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '0.85rem',
      marginBottom: '0.25rem',
    },
    stageDuration: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    stageEnergy: {
      fontSize: '0.7rem',
      color: colors.primary,
      marginTop: '0.25rem',
    },
    connector: {
      width: 30,
      height: 2,
      background: colors.border,
      flexShrink: 0,
    },
    detailsSection: {
      marginTop: '2rem',
    },
    stageDetail: {
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      marginBottom: '0.75rem',
      overflow: 'hidden',
    },
    stageDetailHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem',
      cursor: 'pointer',
    },
    stageDetailLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    stageDetailName: {
      fontWeight: 600,
      color: colors.text,
    },
    stageDetailStats: {
      display: 'flex',
      gap: '1.5rem',
    },
    stageDetailStat: {
      fontSize: '0.85rem',
      color: colors.textSecondary,
    },
    stageDetailContent: {
      padding: '0 1rem 1rem',
      borderTop: `1px solid ${colors.border}`,
      background: colors.background,
    },
    logOutput: {
      fontFamily: 'Monaco, Consolas, monospace',
      fontSize: '0.75rem',
      color: colors.textSecondary,
      lineHeight: 1.6,
      padding: '1rem',
      background: colors.backgroundSecondary,
      borderRadius: '0.5rem',
      marginTop: '0.75rem',
      maxHeight: 150,
      overflow: 'auto',
    },
  };

  const toggleStage = (idx) => {
    setExpandedStages(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const currentPipeline = pipelines[selectedPipeline];

  return (
    <motion.div 
      style={styles.page}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.title}>
          <GitBranch size={28} color={colors.info} />
          CI/CD Pipeline Visualization
        </div>
        <div style={styles.subtitle}>
          Real-time pipeline monitoring with energy consumption tracking
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Active Pipelines"
          value="3"
          icon={Play}
          color={colors.info}
          delay={0}
        />
        <MetricCard
          title="Success Rate"
          value="67"
          unit="%"
          icon={CheckCircle}
          color={colors.success}
          delay={0.1}
        />
        <MetricCard
          title="Avg Duration"
          value="3.4"
          unit="min"
          icon={Clock}
          color={colors.warning}
          delay={0.2}
        />
        <MetricCard
          title="Total Energy"
          value="0.135"
          unit="kWh"
          icon={Zap}
          color={colors.primary}
          delay={0.3}
        />
      </div>

      {/* Main Content */}
      <div style={styles.mainGrid}>
        {/* Pipeline List */}
        <motion.div style={styles.card} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div style={styles.cardTitle}>
            <GitBranch size={18} color={colors.primary} />
            Pipelines
          </div>
          <div style={styles.pipelineList}>
            {pipelines.map((pipeline, idx) => (
              <motion.div
                key={pipeline.id}
                style={styles.pipelineItem(selectedPipeline === idx)}
                onClick={() => setSelectedPipeline(idx)}
                whileHover={{ scale: 1.02 }}
              >
                <div style={styles.pipelineName}>{pipeline.name}</div>
                <div style={styles.pipelineMeta}>
                  <span style={styles.pipelineStatus(pipeline.status)}>
                    <StatusIcon status={pipeline.status} />
                    {pipeline.status}
                  </span>
                  <span style={{ color: colors.textMuted }}>{pipeline.duration}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Pipeline Visualization */}
        <motion.div style={styles.card} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div style={styles.visualizationArea}>
            <div style={styles.pipelineHeader}>
              <div style={styles.pipelineTitle}>{currentPipeline.name}</div>
              <div style={styles.pipelineStats}>
                <div style={styles.pipelineStat}>
                  <div style={styles.statValue}>{currentPipeline.duration}</div>
                  <div style={styles.statLabel}>Duration</div>
                </div>
                <div style={styles.pipelineStat}>
                  <div style={styles.statValue}>{currentPipeline.energy} kWh</div>
                  <div style={styles.statLabel}>Energy</div>
                </div>
                <div style={styles.pipelineStat}>
                  <div style={styles.statValue}>{currentPipeline.carbon}g</div>
                  <div style={styles.statLabel}>CO₂</div>
                </div>
              </div>
            </div>

            {/* Stages Flow */}
            <div style={styles.stagesContainer}>
              {currentPipeline.stages.map((stage, idx) => (
                <React.Fragment key={idx}>
                  <motion.div 
                    style={styles.stageBox(stage.status)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * idx }}
                  >
                    <div style={styles.stageIcon}>
                      <StatusIcon status={stage.status} />
                    </div>
                    <div style={styles.stageName}>{stage.name}</div>
                    <div style={styles.stageDuration}>{stage.duration}</div>
                    <div style={styles.stageEnergy}>{stage.energy} kWh</div>
                  </motion.div>
                  {idx < currentPipeline.stages.length - 1 && (
                    <div style={styles.connector} />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Stage Details */}
            <div style={styles.detailsSection}>
              <div style={{ ...styles.cardTitle, marginBottom: '1rem' }}>
                <Eye size={18} color={colors.info} />
                Stage Details
              </div>
              {currentPipeline.stages.map((stage, idx) => (
                <motion.div 
                  key={idx}
                  style={styles.stageDetail}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.05 * idx }}
                >
                  <div 
                    style={styles.stageDetailHeader}
                    onClick={() => toggleStage(idx)}
                  >
                    <div style={styles.stageDetailLeft}>
                      {expandedStages[idx] ? <ChevronDown size={18} color={colors.textMuted} /> : <ChevronRight size={18} color={colors.textMuted} />}
                      <StatusIcon status={stage.status} />
                      <span style={styles.stageDetailName}>{stage.name}</span>
                    </div>
                    <div style={styles.stageDetailStats}>
                      <span style={styles.stageDetailStat}>⏱ {stage.duration}</span>
                      <span style={styles.stageDetailStat}>⚡ {stage.energy} kWh</span>
                    </div>
                  </div>
                  <AnimatePresence>
                    {expandedStages[idx] && (
                      <motion.div
                        style={styles.stageDetailContent}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <div style={styles.logOutput}>
                          {stage.status === 'success' && `✓ ${stage.name} completed successfully in ${stage.duration}\n> Running ${stage.name.toLowerCase()} tasks...\n> All checks passed\n> Energy consumption: ${stage.energy} kWh`}
                          {stage.status === 'running' && `⟳ ${stage.name} in progress...\n> Started at ${new Date().toLocaleTimeString()}\n> Current energy: ${stage.energy} kWh`}
                          {stage.status === 'failed' && `✗ ${stage.name} failed\n> Error: Test suite failed with 3 errors\n> Check logs for details\n> Energy wasted: ${stage.energy} kWh`}
                          {stage.status === 'pending' && `○ ${stage.name} waiting for previous stage`}
                          {stage.status === 'skipped' && `⊘ ${stage.name} skipped due to previous failure`}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </motion.div>
  );
};

export default PipelineVisualization;
