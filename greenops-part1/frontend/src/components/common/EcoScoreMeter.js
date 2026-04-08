import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { Leaf, AlertTriangle, XCircle } from 'lucide-react';

const EcoScoreMeter = ({ score, size = 200, showLabel = true }) => {
  const { colors } = useTheme();
  
  const getGrade = () => {
    if (score >= 90) return { grade: 'A+', color: '#22c55e', label: 'Excellent' };
    if (score >= 80) return { grade: 'A', color: '#22c55e', label: 'Great' };
    if (score >= 70) return { grade: 'B', color: '#84cc16', label: 'Good' };
    if (score >= 60) return { grade: 'C', color: '#eab308', label: 'Average' };
    if (score >= 50) return { grade: 'D', color: '#f97316', label: 'Poor' };
    return { grade: 'F', color: '#ef4444', label: 'Critical' };
  };

  const { grade, color, label } = getGrade();
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '1rem',
    },
    meterContainer: {
      position: 'relative',
      width: size,
      height: size,
    },
    svg: {
      transform: 'rotate(-90deg)',
    },
    backgroundCircle: {
      fill: 'none',
      stroke: colors.backgroundTertiary,
      strokeWidth: 12,
    },
    progressCircle: {
      fill: 'none',
      stroke: color,
      strokeWidth: 12,
      strokeLinecap: 'round',
      filter: `drop-shadow(0 0 10px ${color}80)`,
    },
    center: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.25rem',
    },
    grade: {
      fontSize: size * 0.25,
      fontWeight: 800,
      color: color,
      lineHeight: 1,
      textShadow: `0 0 20px ${color}50`,
    },
    score: {
      fontSize: size * 0.1,
      fontWeight: 600,
      color: colors.textSecondary,
    },
    label: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      borderRadius: '9999px',
      background: `${color}15`,
      color: color,
      fontSize: '0.875rem',
      fontWeight: 600,
    },
    ticks: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.meterContainer}>
        <svg width={size} height={size} style={styles.svg}>
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={80}
            style={styles.backgroundCircle}
          />
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={80}
            style={styles.progressCircle}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        
        <div style={styles.center}>
          <motion.div 
            style={styles.grade}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {grade}
          </motion.div>
          <motion.div 
            style={styles.score}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            {score}%
          </motion.div>
        </div>
      </div>
      
      {showLabel && (
        <motion.div 
          style={styles.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          {score >= 70 ? <Leaf size={16} /> : score >= 50 ? <AlertTriangle size={16} /> : <XCircle size={16} />}
          {label} Sustainability
        </motion.div>
      )}
    </div>
  );
};

export default EcoScoreMeter;
