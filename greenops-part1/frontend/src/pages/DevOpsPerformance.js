import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import { 
  Gauge, Zap, Clock, Target, TrendingUp, Activity,
  ArrowUpRight, ArrowDownRight, BarChart3
} from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

const DevOpsPerformance = () => {
  const { colors } = useTheme();
  const [metric, setMetric] = useState('dora');

  const doraMetrics = [
    { metric: 'Deployment Frequency', value: '4.2/day', target: '5/day', status: 84, trend: 'up' },
    { metric: 'Lead Time', value: '2.3 hours', target: '< 1 hour', status: 65, trend: 'down' },
    { metric: 'Change Failure Rate', value: '8%', target: '< 5%', status: 62, trend: 'up' },
    { metric: 'MTTR', value: '45 min', target: '< 30 min', status: 67, trend: 'up' },
  ];

  const performanceVsEnergy = [
    { name: 'Week 1', deployments: 28, energy: 4.2, carbon: 1890 },
    { name: 'Week 2', deployments: 32, energy: 4.8, carbon: 2160 },
    { name: 'Week 3', deployments: 35, energy: 4.5, carbon: 2025 },
    { name: 'Week 4', deployments: 30, energy: 3.8, carbon: 1710 },
    { name: 'Week 5', deployments: 38, energy: 4.1, carbon: 1845 },
    { name: 'Week 6', deployments: 42, energy: 3.9, carbon: 1755 },
  ];

  const radarData = [
    { subject: 'Deploy Speed', A: 85, B: 65, fullMark: 100 },
    { subject: 'Energy Efficiency', A: 78, B: 82, fullMark: 100 },
    { subject: 'Carbon Footprint', A: 72, B: 88, fullMark: 100 },
    { subject: 'Build Success', A: 92, B: 85, fullMark: 100 },
    { subject: 'Cache Hits', A: 68, B: 75, fullMark: 100 },
    { subject: 'Resource Usage', A: 75, B: 70, fullMark: 100 },
  ];

  const tradeoffScenarios = [
    { scenario: 'Faster builds', performance: '+25%', energy: '+18%', carbon: '+15%', net: 'warning' },
    { scenario: 'Green regions', performance: '-8%', energy: '-32%', carbon: '-45%', net: 'success' },
    { scenario: 'Off-peak scheduling', performance: '-5%', energy: '-28%', carbon: '-38%', net: 'success' },
    { scenario: 'Parallel builds', performance: '+40%', energy: '+12%', carbon: '+10%', net: 'neutral' },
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
    tabs: {
      display: 'flex',
      gap: '0.5rem',
    },
    tab: (active) => ({
      padding: '0.5rem 1.25rem',
      borderRadius: '0.5rem',
      border: `1px solid ${active ? colors.primary : colors.border}`,
      background: active ? `${colors.primary}15` : 'transparent',
      color: active ? colors.primary : colors.textSecondary,
      fontWeight: 500,
      fontSize: '0.875rem',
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
    doraCard: {
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1.25rem',
      marginBottom: '1rem',
    },
    doraHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0.75rem',
    },
    doraMetric: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '0.95rem',
    },
    doraTrend: (trend) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      fontSize: '0.8rem',
      color: trend === 'up' ? colors.success : colors.error,
    }),
    doraValue: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0.75rem',
    },
    doraCurrentValue: {
      fontSize: '1.5rem',
      fontWeight: 700,
      color: colors.primary,
    },
    doraTarget: {
      fontSize: '0.8rem',
      color: colors.textMuted,
    },
    progressBar: {
      height: 8,
      background: colors.border,
      borderRadius: '4px',
      overflow: 'hidden',
    },
    progressFill: (value) => ({
      height: '100%',
      width: `${value}%`,
      background: value >= 80 ? colors.success : value >= 60 ? colors.warning : colors.error,
      borderRadius: '4px',
      transition: 'width 0.5s ease',
    }),
    tradeoffTable: {
      width: '100%',
    },
    tradeoffHeader: {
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
    tradeoffRow: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
      padding: '1rem 0.75rem',
      borderBottom: `1px solid ${colors.border}`,
      alignItems: 'center',
      fontSize: '0.9rem',
    },
    changeValue: (value, inverse = false) => {
      const isPositive = value.startsWith('+');
      const isGood = inverse ? !isPositive : isPositive;
      return {
        fontWeight: 600,
        color: isGood ? colors.success : colors.warning,
      };
    },
    netBadge: (status) => ({
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: 600,
      background: status === 'success' ? `${colors.success}15` : status === 'warning' ? `${colors.warning}15` : `${colors.info}15`,
      color: status === 'success' ? colors.success : status === 'warning' ? colors.warning : colors.info,
    }),
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: colors.backgroundSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: '0.5rem',
          padding: '0.75rem',
        }}>
          <div style={{ fontWeight: 600, color: colors.text, marginBottom: '0.5rem' }}>{label}</div>
          {payload.map((p, idx) => (
            <div key={idx} style={{ color: p.color, fontSize: '0.85rem' }}>
              {p.name}: {p.value}
            </div>
          ))}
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
            <Gauge size={28} color={colors.warning} />
            DevOps Performance vs Sustainability
          </div>
          <div style={styles.subtitle}>
            Analyze the tradeoffs between speed and environmental impact
          </div>
        </div>
        <div style={styles.tabs}>
          <button style={styles.tab(metric === 'dora')} onClick={() => setMetric('dora')}>DORA Metrics</button>
          <button style={styles.tab(metric === 'energy')} onClick={() => setMetric('energy')}>Energy Analysis</button>
          <button style={styles.tab(metric === 'tradeoffs')} onClick={() => setMetric('tradeoffs')}>Tradeoffs</button>
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Avg Deploy Time"
          value="4.2"
          unit="min"
          icon={Clock}
          color={colors.info}
          change={-12.5}
          changeType="positive"
          delay={0}
        />
        <MetricCard
          title="Success Rate"
          value="94.2"
          unit="%"
          icon={Target}
          color={colors.success}
          change={2.8}
          changeType="positive"
          delay={0.1}
        />
        <MetricCard
          title="Energy Efficiency"
          value="78"
          unit="%"
          icon={Zap}
          color={colors.primary}
          change={15.3}
          changeType="positive"
          delay={0.2}
        />
        <MetricCard
          title="Sustainability Score"
          value="B+"
          icon={Activity}
          color={colors.warning}
          change={8.5}
          changeType="positive"
          delay={0.3}
        />
      </div>

      {/* DORA Metrics */}
      <div style={styles.grid2}>
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.cardTitle}>
            <BarChart3 size={18} color={colors.info} />
            DORA Metrics Progress
          </div>
          {doraMetrics.map((dora, idx) => (
            <motion.div 
              key={idx}
              style={styles.doraCard}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <div style={styles.doraHeader}>
                <span style={styles.doraMetric}>{dora.metric}</span>
                <span style={styles.doraTrend(dora.trend)}>
                  {dora.trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  Improving
                </span>
              </div>
              <div style={styles.doraValue}>
                <span style={styles.doraCurrentValue}>{dora.value}</span>
                <span style={styles.doraTarget}>Target: {dora.target}</span>
              </div>
              <div style={styles.progressBar}>
                <div style={styles.progressFill(dora.status)} />
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={styles.cardTitle}>
            <Activity size={18} color={colors.primary} />
            Performance vs Sustainability Radar
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={colors.border} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: colors.textMuted, fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: colors.textMuted, fontSize: 10 }} />
              <Radar name="Current" dataKey="A" stroke={colors.primary} fill={colors.primary} fillOpacity={0.3} />
              <Radar name="Target" dataKey="B" stroke={colors.success} fill={colors.success} fillOpacity={0.2} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Performance vs Energy Chart */}
      <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div style={styles.cardTitle}>
          <TrendingUp size={18} color={colors.success} />
          Deployments vs Energy Consumption Over Time
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={performanceVsEnergy} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
            <XAxis dataKey="name" tick={{ fill: colors.textMuted, fontSize: 12 }} />
            <YAxis yAxisId="left" tick={{ fill: colors.textMuted, fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: colors.textMuted, fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="deployments" name="Deployments" stroke={colors.info} strokeWidth={2} dot={{ r: 4 }} />
            <Line yAxisId="right" type="monotone" dataKey="energy" name="Energy (kWh)" stroke={colors.warning} strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Tradeoff Analysis */}
      <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div style={styles.cardTitle}>
          <Target size={18} color={colors.warning} />
          Performance vs Sustainability Tradeoffs
        </div>
        <div style={styles.tradeoffTable}>
          <div style={styles.tradeoffHeader}>
            <span>Scenario</span>
            <span>Performance</span>
            <span>Energy</span>
            <span>Carbon</span>
            <span>Net Impact</span>
          </div>
          {tradeoffScenarios.map((t, idx) => (
            <motion.div 
              key={idx}
              style={styles.tradeoffRow}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <span style={{ color: colors.text, fontWeight: 500 }}>{t.scenario}</span>
              <span style={styles.changeValue(t.performance)}>{t.performance}</span>
              <span style={styles.changeValue(t.energy, true)}>{t.energy}</span>
              <span style={styles.changeValue(t.carbon, true)}>{t.carbon}</span>
              <span style={styles.netBadge(t.net)}>
                {t.net === 'success' ? 'Recommended' : t.net === 'warning' ? 'Caution' : 'Balanced'}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DevOpsPerformance;
