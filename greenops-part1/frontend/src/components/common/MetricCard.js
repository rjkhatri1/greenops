import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const MetricCard = ({ 
  title, 
  value, 
  unit = '', 
  change, 
  changeType = 'neutral', 
  icon: Icon, 
  color,
  subtitle,
  delay = 0 
}) => {
  const { colors } = useTheme();

  const getChangeColor = () => {
    switch (changeType) {
      case 'positive': return colors.success;
      case 'negative': return colors.error;
      default: return colors.textMuted;
    }
  };

  const getChangeIcon = () => {
    switch (changeType) {
      case 'positive': return TrendingUp;
      case 'negative': return TrendingDown;
      default: return Minus;
    }
  };

  const ChangeIcon = getChangeIcon();

  const styles = {
    card: {
      background: colors.cardGlass,
      backdropFilter: 'blur(12px)',
      border: `1px solid ${colors.border}`,
      borderRadius: '1rem',
      padding: '1.5rem',
      position: 'relative',
      overflow: 'hidden',
      cursor: 'pointer',
    },
    glow: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: 150,
      height: 150,
      background: `radial-gradient(circle, ${color || colors.primary}20 0%, transparent 70%)`,
      transform: 'translate(30%, -30%)',
    },
    header: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: '1rem',
    },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: '0.75rem',
      background: `${color || colors.primary}15`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: color || colors.primary,
    },
    title: {
      fontSize: '0.875rem',
      color: colors.textSecondary,
      fontWeight: 500,
      marginBottom: '0.5rem',
    },
    valueContainer: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '0.25rem',
    },
    value: {
      fontSize: '2rem',
      fontWeight: 700,
      color: colors.text,
      lineHeight: 1,
    },
    unit: {
      fontSize: '1rem',
      color: colors.textMuted,
      fontWeight: 500,
    },
    footer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: '1rem',
      paddingTop: '1rem',
      borderTop: `1px solid ${colors.border}`,
    },
    change: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      fontSize: '0.875rem',
      fontWeight: 600,
      color: getChangeColor(),
    },
    subtitle: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
  };

  return (
    <motion.div
      style={styles.card}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ 
        scale: 1.02, 
        boxShadow: `0 0 30px ${color || colors.primary}30`,
        borderColor: `${color || colors.primary}50`,
      }}
    >
      <div style={styles.glow} />
      
      <div style={styles.header}>
        <div>
          <div style={styles.title}>{title}</div>
          <div style={styles.valueContainer}>
            <motion.span 
              style={styles.value}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: delay + 0.2 }}
            >
              {value}
            </motion.span>
            {unit && <span style={styles.unit}>{unit}</span>}
          </div>
        </div>
        {Icon && (
          <motion.div 
            style={styles.iconContainer}
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <Icon size={24} />
          </motion.div>
        )}
      </div>

      {(change !== undefined || subtitle) && (
        <div style={styles.footer}>
          {change !== undefined && (
            <div style={styles.change}>
              <ChangeIcon size={16} />
              <span>{change}%</span>
              <span style={{ color: colors.textMuted, fontWeight: 400 }}>vs last month</span>
            </div>
          )}
          {subtitle && <div style={styles.subtitle}>{subtitle}</div>}
        </div>
      )}
    </motion.div>
  );
};

export default MetricCard;
