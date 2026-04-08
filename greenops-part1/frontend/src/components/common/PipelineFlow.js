import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { 
  GitBranch, CheckCircle, XCircle, Clock, Zap, 
  ChevronRight, AlertTriangle, Leaf
} from 'lucide-react';

const stages = [
  { id: 'checkout', name: 'Checkout', icon: GitBranch, duration: '12s', energy: '0.002 kWh' },
  { id: 'build', name: 'Build', icon: Zap, duration: '45s', energy: '0.015 kWh' },
  { id: 'test', name: 'Test', icon: CheckCircle, duration: '120s', energy: '0.042 kWh' },
  { id: 'security', name: 'Security Scan', icon: AlertTriangle, duration: '30s', energy: '0.008 kWh' },
  { id: 'deploy', name: 'Deploy', icon: Leaf, duration: '25s', energy: '0.006 kWh' },
];

const PipelineFlow = ({ activeStage = 2, status = 'running' }) => {
  const { colors } = useTheme();
  const [hoveredStage, setHoveredStage] = useState(null);

  const getStageStatus = (index) => {
    if (index < activeStage) return 'completed';
    if (index === activeStage) return status === 'running' ? 'running' : status;
    return 'pending';
  };

  const getStatusColor = (stageStatus) => {
    switch (stageStatus) {
      case 'completed': return colors.success;
      case 'running': return colors.info;
      case 'failed': return colors.error;
      default: return colors.textMuted;
    }
  };

  const styles = {
    container: {
      padding: '2rem',
      background: colors.cardGlass,
      backdropFilter: 'blur(12px)',
      borderRadius: '1rem',
      border: `1px solid ${colors.border}`,
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '2rem',
    },
    title: {
      fontSize: '1.125rem',
      fontWeight: 600,
      color: colors.text,
    },
    statusBadge: (stageStatus) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      borderRadius: '9999px',
      background: `${getStatusColor(stageStatus)}15`,
      color: getStatusColor(stageStatus),
      fontSize: '0.875rem',
      fontWeight: 600,
    }),
    pipeline: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
    },
    connector: {
      position: 'absolute',
      top: '50%',
      left: 0,
      right: 0,
      height: 4,
      background: colors.backgroundTertiary,
      zIndex: 0,
    },
    connectorFill: {
      height: '100%',
      background: `linear-gradient(90deg, ${colors.success}, ${colors.primary})`,
      borderRadius: 2,
    },
    stage: (stageStatus) => ({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.75rem',
      position: 'relative',
      zIndex: 1,
      cursor: 'pointer',
    }),
    stageIcon: (stageStatus) => ({
      width: 64,
      height: 64,
      borderRadius: '1rem',
      background: stageStatus === 'completed' 
        ? colors.success 
        : stageStatus === 'running' 
        ? colors.info 
        : colors.backgroundTertiary,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: stageStatus === 'pending' ? colors.textMuted : 'white',
      boxShadow: stageStatus === 'running' 
        ? `0 0 20px ${colors.info}50` 
        : stageStatus === 'completed'
        ? `0 0 15px ${colors.success}30`
        : 'none',
      border: `2px solid ${stageStatus === 'running' ? colors.info : 'transparent'}`,
    }),
    stageName: {
      fontSize: '0.875rem',
      fontWeight: 600,
      color: colors.text,
    },
    stageMeta: {
      fontSize: '0.75rem',
      color: colors.textMuted,
      textAlign: 'center',
    },
    tooltip: {
      position: 'absolute',
      bottom: '100%',
      left: '50%',
      transform: 'translateX(-50%)',
      marginBottom: '0.75rem',
      padding: '1rem',
      background: colors.backgroundSecondary,
      borderRadius: '0.75rem',
      border: `1px solid ${colors.border}`,
      boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
      minWidth: 180,
      zIndex: 10,
    },
    tooltipTitle: {
      fontSize: '0.875rem',
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.75rem',
    },
    tooltipRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: '0.8rem',
      marginBottom: '0.5rem',
    },
    tooltipLabel: {
      color: colors.textMuted,
    },
    tooltipValue: {
      color: colors.text,
      fontWeight: 500,
    },
    pulseRing: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      borderRadius: '1rem',
      border: `2px solid ${colors.info}`,
      animation: 'pulse-ring 1.5s infinite',
    },
  };

  const fillPercent = (activeStage / (stages.length - 1)) * 100;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>CI/CD Pipeline Flow</div>
        <div style={styles.statusBadge(status)}>
          {status === 'running' ? <Clock size={16} /> : status === 'completed' ? <CheckCircle size={16} /> : <XCircle size={16} />}
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
      </div>

      <div style={styles.pipeline}>
        {/* Connector Line */}
        <div style={styles.connector}>
          <motion.div 
            style={styles.connectorFill}
            initial={{ width: 0 }}
            animate={{ width: `${fillPercent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>

        {/* Stages */}
        {stages.map((stage, index) => {
          const stageStatus = getStageStatus(index);
          const Icon = stage.icon;
          const isHovered = hoveredStage === index;

          return (
            <motion.div
              key={stage.id}
              style={styles.stage(stageStatus)}
              onMouseEnter={() => setHoveredStage(index)}
              onMouseLeave={() => setHoveredStage(null)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    style={styles.tooltip}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                  >
                    <div style={styles.tooltipTitle}>{stage.name}</div>
                    <div style={styles.tooltipRow}>
                      <span style={styles.tooltipLabel}>Duration:</span>
                      <span style={styles.tooltipValue}>{stage.duration}</span>
                    </div>
                    <div style={styles.tooltipRow}>
                      <span style={styles.tooltipLabel}>Energy:</span>
                      <span style={styles.tooltipValue}>{stage.energy}</span>
                    </div>
                    <div style={styles.tooltipRow}>
                      <span style={styles.tooltipLabel}>Status:</span>
                      <span style={{ ...styles.tooltipValue, color: getStatusColor(stageStatus) }}>
                        {stageStatus.charAt(0).toUpperCase() + stageStatus.slice(1)}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div 
                style={styles.stageIcon(stageStatus)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {stageStatus === 'running' && (
                  <motion.div 
                    style={styles.pulseRing}
                    animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
                <Icon size={28} />
              </motion.div>
              <div style={styles.stageName}>{stage.name}</div>
              <div style={styles.stageMeta}>
                <div>{stage.duration}</div>
                <div style={{ color: colors.primary }}>{stage.energy}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default PipelineFlow;
