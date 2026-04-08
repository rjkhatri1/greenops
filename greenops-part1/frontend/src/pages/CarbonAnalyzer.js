import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import EnergyTrendChart from '../components/common/EnergyTrendChart';
import CarbonBarChart from '../components/common/CarbonBarChart';
import { 
  Leaf, Zap, Clock, AlertTriangle, TrendingDown, 
  BarChart3, Activity, Filter, Calendar
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';

const CarbonAnalyzer = () => {
  const { colors } = useTheme();
  const [timeRange, setTimeRange] = useState('7d');

  const deploymentData = [
    { name: 'Deploy #142', duration: 120, energy: 0.045, carbon: 17.1, status: 'success' },
    { name: 'Deploy #141', duration: 95, energy: 0.032, carbon: 12.2, status: 'success' },
    { name: 'Deploy #140', duration: 180, energy: 0.068, carbon: 25.8, status: 'failed' },
    { name: 'Deploy #139', duration: 110, energy: 0.041, carbon: 15.6, status: 'success' },
    { name: 'Deploy #138', duration: 145, energy: 0.055, carbon: 20.9, status: 'success' },
    { name: 'Deploy #137', duration: 88, energy: 0.030, carbon: 11.4, status: 'success' },
  ];

  const durationEnergyData = [
    { duration: 60, energy: 0.02, size: 100 },
    { duration: 90, energy: 0.035, size: 150 },
    { duration: 120, energy: 0.048, size: 200 },
    { duration: 150, energy: 0.062, size: 180 },
    { duration: 180, energy: 0.075, size: 220 },
    { duration: 200, energy: 0.085, size: 160 },
  ];

  const wasteData = [
    { type: 'Failed Builds', energy: 0.82, percent: 35 },
    { type: 'Idle Runners', energy: 0.45, percent: 19 },
    { type: 'Over-provisioned', energy: 0.68, percent: 29 },
    { type: 'Cache Misses', energy: 0.38, percent: 16 },
  ];

  const styles = {
    page: {
      padding: '2rem',
      maxWidth: 1600,
      margin: '0 auto',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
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
    filters: {
      display: 'flex',
      gap: '0.75rem',
    },
    filterBtn: (active) => ({
      padding: '0.5rem 1rem',
      borderRadius: '0.5rem',
      border: `1px solid ${active ? colors.primary : colors.border}`,
      background: active ? `${colors.primary}15` : 'transparent',
      color: active ? colors.primary : colors.textSecondary,
      fontSize: '0.875rem',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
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
    deploymentTable: {
      width: '100%',
    },
    tableHeader: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
      padding: '0.75rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.5rem',
      marginBottom: '0.5rem',
      fontSize: '0.75rem',
      fontWeight: 600,
      color: colors.textMuted,
      textTransform: 'uppercase',
    },
    tableRow: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
      padding: '0.75rem',
      borderBottom: `1px solid ${colors.border}`,
      fontSize: '0.875rem',
      alignItems: 'center',
    },
    statusBadge: (status) => ({
      padding: '0.25rem 0.5rem',
      borderRadius: '9999px',
      fontSize: '0.7rem',
      fontWeight: 600,
      background: status === 'success' ? `${colors.success}15` : `${colors.error}15`,
      color: status === 'success' ? colors.success : colors.error,
      display: 'inline-block',
    }),
    wasteItem: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      marginBottom: '0.75rem',
    },
    wasteInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    wasteIcon: {
      width: 40,
      height: 40,
      borderRadius: '0.5rem',
      background: `${colors.error}15`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: colors.error,
    },
    wasteTitle: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '0.9rem',
    },
    wasteSubtitle: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    wasteValue: {
      textAlign: 'right',
    },
    wasteEnergy: {
      fontWeight: 700,
      color: colors.error,
      fontSize: '1rem',
    },
    wastePercent: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    impactScore: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
    },
    scoreCircle: {
      width: 120,
      height: 120,
      borderRadius: '50%',
      background: `conic-gradient(${colors.primary} 0% 78%, ${colors.backgroundTertiary} 78% 100%)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    scoreInner: {
      width: 100,
      height: 100,
      borderRadius: '50%',
      background: colors.backgroundSecondary,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
    },
    scoreValue: {
      fontSize: '1.75rem',
      fontWeight: 700,
      color: colors.primary,
    },
    scoreLabel: {
      fontSize: '0.7rem',
      color: colors.textMuted,
    },
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: colors.backgroundSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: '0.5rem',
          padding: '0.75rem',
        }}>
          <div style={{ fontWeight: 600, color: colors.text }}>Duration: {payload[0].payload.duration}s</div>
          <div style={{ color: colors.primary }}>Energy: {payload[0].payload.energy} kWh</div>
        </div>
      );
    }
    return null;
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
            <Leaf size={28} color={colors.primary} />
            Deployment Carbon Analyzer
          </div>
          <div style={styles.subtitle}>
            Track CO₂ emissions and energy impact of your deployments
          </div>
        </div>
        <div style={styles.filters}>
          {['24h', '7d', '30d', '90d'].map(range => (
            <button
              key={range}
              style={styles.filterBtn(timeRange === range)}
              onClick={() => setTimeRange(range)}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Total CO₂ Emissions"
          value="103.0"
          unit="kg"
          icon={Leaf}
          color={colors.primary}
          change={-12.5}
          changeType="positive"
          delay={0}
        />
        <MetricCard
          title="Avg Duration"
          value="123"
          unit="sec"
          icon={Clock}
          color={colors.info}
          change={-8.2}
          changeType="positive"
          delay={0.1}
        />
        <MetricCard
          title="Energy per Deploy"
          value="0.045"
          unit="kWh"
          icon={Zap}
          color={colors.warning}
          change={-15.3}
          changeType="positive"
          delay={0.2}
        />
        <MetricCard
          title="Wasted Energy"
          value="2.33"
          unit="kWh"
          icon={AlertTriangle}
          color={colors.error}
          change={-22.1}
          changeType="positive"
          delay={0.3}
        />
      </div>

      {/* Charts Row */}
      <div style={styles.grid2}>
        {/* Duration vs Energy Scatter */}
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.cardTitle}>
            <Activity size={18} color={colors.primary} />
            Build Duration vs Energy Usage
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
              <XAxis type="number" dataKey="duration" name="Duration" unit="s" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <YAxis type="number" dataKey="energy" name="Energy" unit=" kWh" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <ZAxis type="number" range={[100, 500]} />
              <Tooltip content={<CustomTooltip />} />
              <Scatter name="Deployments" data={durationEnergyData} fill={colors.primary} />
            </ScatterChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Impact Score */}
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={styles.cardTitle}>
            <TrendingDown size={18} color={colors.success} />
            Optimization Impact Score
          </div>
          <div style={styles.impactScore}>
            <motion.div 
              style={styles.scoreCircle}
              initial={{ rotate: -90 }}
              animate={{ rotate: 0 }}
              transition={{ duration: 1 }}
            >
              <div style={styles.scoreInner}>
                <div style={styles.scoreValue}>78%</div>
                <div style={styles.scoreLabel}>Optimized</div>
              </div>
            </motion.div>
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <div style={{ color: colors.success, fontWeight: 600, marginBottom: '0.25rem' }}>
                ↓ 22% Carbon Reduction
              </div>
              <div style={{ color: colors.textMuted, fontSize: '0.8rem' }}>
                vs. baseline deployments
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Deployments & Waste */}
      <div style={styles.grid2}>
        {/* Recent Deployments */}
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div style={styles.cardTitle}>
            <Calendar size={18} color={colors.info} />
            Recent Deployments
          </div>
          <div style={styles.deploymentTable}>
            <div style={styles.tableHeader}>
              <span>Deployment</span>
              <span>Duration</span>
              <span>Energy</span>
              <span>CO₂</span>
              <span>Status</span>
            </div>
            {deploymentData.map((deploy, idx) => (
              <motion.div 
                key={idx}
                style={styles.tableRow}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <span style={{ color: colors.text, fontWeight: 500 }}>{deploy.name}</span>
                <span style={{ color: colors.textSecondary }}>{deploy.duration}s</span>
                <span style={{ color: colors.primary }}>{deploy.energy} kWh</span>
                <span style={{ color: colors.textSecondary }}>{deploy.carbon}g</span>
                <span style={styles.statusBadge(deploy.status)}>{deploy.status}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Pipeline Waste Detection */}
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div style={styles.cardTitle}>
            <AlertTriangle size={18} color={colors.error} />
            Pipeline Waste Detection
          </div>
          {wasteData.map((waste, idx) => (
            <motion.div 
              key={idx}
              style={styles.wasteItem}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <div style={styles.wasteInfo}>
                <div style={styles.wasteIcon}>
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <div style={styles.wasteTitle}>{waste.type}</div>
                  <div style={styles.wasteSubtitle}>{waste.percent}% of total waste</div>
                </div>
              </div>
              <div style={styles.wasteValue}>
                <div style={styles.wasteEnergy}>{waste.energy} kWh</div>
                <div style={styles.wastePercent}>wasted</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default CarbonAnalyzer;
