import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import { 
  Cloud, Server, Globe, Zap, TrendingDown, MapPin,
  CheckCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const CloudMonitor = () => {
  const { colors } = useTheme();
  const [selectedProvider, setSelectedProvider] = useState('all');

  const providers = [
    { id: 'all', name: 'All Providers', icon: Cloud },
    { id: 'aws', name: 'AWS', icon: Cloud },
    { id: 'azure', name: 'Azure', icon: Cloud },
    { id: 'gcp', name: 'GCP', icon: Cloud },
  ];

  const regionData = [
    { region: 'us-west-2', provider: 'AWS', carbon: 85, energy: 2.4, status: 'optimal', gridMix: '45% renewable' },
    { region: 'eu-north-1', provider: 'AWS', carbon: 42, energy: 1.8, status: 'optimal', gridMix: '82% renewable' },
    { region: 'europe-west4', provider: 'GCP', carbon: 38, energy: 1.5, status: 'optimal', gridMix: '78% renewable' },
    { region: 'eastus', provider: 'Azure', carbon: 120, energy: 3.2, status: 'warning', gridMix: '32% renewable' },
    { region: 'ap-south-1', provider: 'AWS', carbon: 145, energy: 3.8, status: 'critical', gridMix: '18% renewable' },
    { region: 'australiaeast', provider: 'Azure', carbon: 98, energy: 2.8, status: 'warning', gridMix: '38% renewable' },
  ];

  const providerBreakdown = [
    { name: 'AWS', value: 45, color: '#FF9900' },
    { name: 'Azure', value: 30, color: '#0078D4' },
    { name: 'GCP', value: 25, color: '#4285F4' },
  ];

  const carbonByRegion = [
    { name: 'US West', current: 85, optimized: 45 },
    { name: 'EU North', current: 42, optimized: 38 },
    { name: 'EU West', current: 38, optimized: 32 },
    { name: 'US East', current: 120, optimized: 75 },
    { name: 'AP South', current: 145, optimized: 85 },
  ];

  const recommendations = [
    { 
      title: 'Migrate US East workloads', 
      desc: 'Move 30% of compute to EU North',
      savings: '35%',
      effort: 'Medium'
    },
    { 
      title: 'Enable auto-scaling in AP South', 
      desc: 'Reduce over-provisioning by 40%',
      savings: '28%',
      effort: 'Low'
    },
    { 
      title: 'Switch to renewable instances', 
      desc: 'Use GCP carbon-free regions',
      savings: '42%',
      effort: 'High'
    },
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
    providerTabs: {
      display: 'flex',
      gap: '0.5rem',
      background: colors.backgroundTertiary,
      padding: '0.25rem',
      borderRadius: '0.75rem',
    },
    providerTab: (active) => ({
      padding: '0.5rem 1rem',
      borderRadius: '0.5rem',
      background: active ? colors.primary : 'transparent',
      color: active ? '#000' : colors.textSecondary,
      fontWeight: 500,
      fontSize: '0.875rem',
      border: 'none',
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
    grid3: {
      display: 'grid',
      gridTemplateColumns: '1fr 2fr',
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
    regionTable: {
      width: '100%',
    },
    tableHeader: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1.5fr 1fr',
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
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1.5fr 1fr',
      padding: '1rem 0.75rem',
      borderBottom: `1px solid ${colors.border}`,
      fontSize: '0.875rem',
      alignItems: 'center',
    },
    statusIndicator: (status) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      color: status === 'optimal' ? colors.success : status === 'warning' ? colors.warning : colors.error,
    }),
    recommendation: {
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1rem',
      marginBottom: '0.75rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    recInfo: {
      flex: 1,
    },
    recTitle: {
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.25rem',
    },
    recDesc: {
      fontSize: '0.8rem',
      color: colors.textMuted,
    },
    recBadge: {
      background: `${colors.primary}15`,
      color: colors.primary,
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontWeight: 600,
      fontSize: '0.8rem',
      marginLeft: '1rem',
    },
    effortBadge: (effort) => ({
      padding: '0.25rem 0.5rem',
      borderRadius: '0.25rem',
      fontSize: '0.7rem',
      fontWeight: 600,
      background: effort === 'Low' ? `${colors.success}15` : effort === 'Medium' ? `${colors.warning}15` : `${colors.error}15`,
      color: effort === 'Low' ? colors.success : effort === 'Medium' ? colors.warning : colors.error,
      marginLeft: '0.5rem',
    }),
    liveStatus: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      color: colors.success,
      fontSize: '0.875rem',
    },
    liveDot: {
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: colors.success,
      animation: 'pulse 2s infinite',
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
          <div style={{ fontWeight: 600, color: colors.text, marginBottom: '0.5rem' }}>{payload[0].payload.name}</div>
          <div style={{ color: colors.error, fontSize: '0.85rem' }}>Current: {payload[0].value}g CO₂</div>
          <div style={{ color: colors.success, fontSize: '0.85rem' }}>Optimized: {payload[1].value}g CO₂</div>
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
            <Cloud size={28} color={colors.info} />
            Cloud Sustainability Monitor
          </div>
          <div style={styles.subtitle}>
            Monitor carbon footprint across your multi-cloud infrastructure
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={styles.liveStatus}>
            <div style={styles.liveDot} />
            Live Monitoring
          </div>
          <div style={styles.providerTabs}>
            {providers.map(p => (
              <button
                key={p.id}
                style={styles.providerTab(selectedProvider === p.id)}
                onClick={() => setSelectedProvider(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Active Cloud Regions"
          value="12"
          unit="regions"
          icon={Globe}
          color={colors.info}
          delay={0}
        />
        <MetricCard
          title="Total Cloud Emissions"
          value="528"
          unit="kg CO₂/mo"
          icon={Cloud}
          color={colors.primary}
          change={-18.2}
          changeType="positive"
          delay={0.1}
        />
        <MetricCard
          title="Avg Carbon Intensity"
          value="312"
          unit="gCO₂/kWh"
          icon={Zap}
          color={colors.warning}
          change={-8.5}
          changeType="positive"
          delay={0.2}
        />
        <MetricCard
          title="Green Region Usage"
          value="67"
          unit="%"
          icon={CheckCircle}
          color={colors.success}
          change={12.3}
          changeType="positive"
          delay={0.3}
        />
      </div>

      {/* Provider Breakdown & Carbon by Region */}
      <div style={styles.grid3}>
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.cardTitle}>
            <Server size={18} color={colors.info} />
            Provider Breakdown
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={providerBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {providerBreakdown.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '0.5rem' }}>
            {providerBreakdown.map((p, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: p.color }} />
                <span style={{ color: colors.textSecondary }}>{p.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={styles.cardTitle}>
            <TrendingDown size={18} color={colors.success} />
            Current vs Optimized Carbon by Region
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={carbonByRegion} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
              <XAxis dataKey="name" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <YAxis tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="current" name="Current" fill={colors.error} radius={[4, 4, 0, 0]} />
              <Bar dataKey="optimized" name="Optimized" fill={colors.success} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Region Table */}
      <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div style={styles.cardTitle}>
          <MapPin size={18} color={colors.primary} />
          Cloud Region Carbon Analysis
        </div>
        <div style={styles.regionTable}>
          <div style={styles.tableHeader}>
            <span>Region</span>
            <span>Provider</span>
            <span>Carbon</span>
            <span>Energy</span>
            <span>Grid Mix</span>
            <span>Status</span>
          </div>
          {regionData.map((region, idx) => (
            <motion.div 
              key={idx}
              style={styles.tableRow}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * idx }}
            >
              <span style={{ color: colors.text, fontWeight: 500 }}>{region.region}</span>
              <span style={{ color: colors.textSecondary }}>{region.provider}</span>
              <span style={{ color: colors.primary, fontWeight: 600 }}>{region.carbon}g/kWh</span>
              <span style={{ color: colors.textSecondary }}>{region.energy} kWh</span>
              <span style={{ color: colors.success, fontSize: '0.8rem' }}>{region.gridMix}</span>
              <div style={styles.statusIndicator(region.status)}>
                {region.status === 'optimal' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {region.status}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recommendations */}
      <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div style={styles.cardTitle}>
          <RefreshCw size={18} color={colors.warning} />
          Region Optimization Recommendations
        </div>
        {recommendations.map((rec, idx) => (
          <motion.div 
            key={idx}
            style={styles.recommendation}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * idx }}
          >
            <div style={styles.recInfo}>
              <div style={styles.recTitle}>{rec.title}</div>
              <div style={styles.recDesc}>{rec.desc}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={styles.effortBadge(rec.effort)}>{rec.effort} Effort</span>
              <span style={styles.recBadge}>↓ {rec.savings} CO₂</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default CloudMonitor;
