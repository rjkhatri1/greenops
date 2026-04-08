import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { Lightbulb, ArrowRight, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const OptimizationSuggestionCard = ({ suggestions }) => {
  const { colors } = useTheme();

  const defaultSuggestions = [
    { 
      id: 1, 
      title: 'Switch to eu-north-1 region',
      description: 'Moving builds to Stockholm region could reduce carbon emissions by 68%',
      impact: 'high',
      category: 'region',
      savings: '68%',
      effort: 'low',
      status: 'pending'
    },
    { 
      id: 2, 
      title: 'Schedule non-urgent builds off-peak',
      description: 'Running tests between 2-6 AM can reduce energy costs by 30%',
      impact: 'medium',
      category: 'scheduling',
      savings: '30%',
      effort: 'medium',
      status: 'in-progress'
    },
    { 
      id: 3, 
      title: 'Right-size CI runner',
      description: 'Current runner is over-provisioned. Downgrade to 2-core instance.',
      impact: 'medium',
      category: 'resource',
      savings: '25%',
      effort: 'low',
      status: 'pending'
    },
    { 
      id: 4, 
      title: 'Enable build caching',
      description: 'Caching dependencies could cut build time by 40%',
      impact: 'high',
      category: 'optimization',
      savings: '40%',
      effort: 'medium',
      status: 'completed'
    },
  ];

  const items = suggestions || defaultSuggestions;

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return colors.success;
      case 'medium': return colors.warning;
      case 'low': return colors.info;
      default: return colors.textMuted;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'in-progress': return Clock;
      default: return AlertTriangle;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return colors.success;
      case 'in-progress': return colors.info;
      default: return colors.textMuted;
    }
  };

  const styles = {
    container: {
      background: colors.cardGlass,
      backdropFilter: 'blur(12px)',
      borderRadius: '1rem',
      padding: '1.5rem',
      border: `1px solid ${colors.border}`,
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      marginBottom: '1.5rem',
    },
    headerIcon: {
      width: 40,
      height: 40,
      borderRadius: '0.75rem',
      background: `${colors.warning}15`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: colors.warning,
    },
    title: {
      fontSize: '1.125rem',
      fontWeight: 600,
      color: colors.text,
    },
    subtitle: {
      fontSize: '0.8rem',
      color: colors.textMuted,
    },
    list: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    },
    item: {
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1rem',
      border: `1px solid ${colors.border}`,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    itemHeader: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: '0.75rem',
    },
    itemTitle: {
      fontSize: '0.9rem',
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.25rem',
    },
    itemDescription: {
      fontSize: '0.8rem',
      color: colors.textSecondary,
      lineHeight: 1.5,
    },
    impactBadge: (impact) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.375rem',
      padding: '0.25rem 0.625rem',
      borderRadius: '9999px',
      background: `${getImpactColor(impact)}15`,
      color: getImpactColor(impact),
      fontSize: '0.7rem',
      fontWeight: 600,
      textTransform: 'uppercase',
    }),
    itemFooter: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: '0.75rem',
      paddingTop: '0.75rem',
      borderTop: `1px solid ${colors.border}`,
    },
    meta: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    metaItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.375rem',
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    savingsBadge: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.375rem',
      padding: '0.375rem 0.75rem',
      borderRadius: '0.5rem',
      background: `${colors.success}15`,
      color: colors.success,
      fontSize: '0.8rem',
      fontWeight: 600,
    },
    actionBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.375rem',
      padding: '0.5rem 1rem',
      borderRadius: '0.5rem',
      background: colors.primary,
      color: 'white',
      fontSize: '0.8rem',
      fontWeight: 600,
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    statusIndicator: (status) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.375rem',
      fontSize: '0.75rem',
      color: getStatusColor(status),
    }),
  };

  return (
    <motion.div 
      style={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={styles.header}>
        <div style={styles.headerIcon}>
          <Lightbulb size={20} />
        </div>
        <div>
          <div style={styles.title}>Optimization Suggestions</div>
          <div style={styles.subtitle}>{items.filter(i => i.status === 'pending').length} pending actions</div>
        </div>
      </div>

      <div style={styles.list}>
        {items.map((item, index) => {
          const StatusIcon = getStatusIcon(item.status);
          return (
            <motion.div
              key={item.id}
              style={styles.item}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ 
                borderColor: colors.primary,
                boxShadow: `0 0 20px ${colors.primary}20`
              }}
            >
              <div style={styles.itemHeader}>
                <div style={{ flex: 1 }}>
                  <div style={styles.itemTitle}>{item.title}</div>
                  <div style={styles.itemDescription}>{item.description}</div>
                </div>
                <div style={styles.impactBadge(item.impact)}>
                  {item.impact} impact
                </div>
              </div>

              <div style={styles.itemFooter}>
                <div style={styles.meta}>
                  <div style={styles.statusIndicator(item.status)}>
                    <StatusIcon size={14} />
                    {item.status.replace('-', ' ')}
                  </div>
                  <div style={styles.metaItem}>
                    <span>Effort:</span>
                    <span style={{ color: colors.text, fontWeight: 500 }}>{item.effort}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={styles.savingsBadge}>
                    ↓ {item.savings} savings
                  </div>
                  {item.status !== 'completed' && (
                    <motion.button 
                      style={styles.actionBtn}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Apply <ArrowRight size={14} />
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default OptimizationSuggestionCard;
