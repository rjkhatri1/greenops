import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import { 
  DollarSign, Leaf, TrendingDown, Calculator, Scale,
  PieChart as PieChartIcon, Target, ArrowRight
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  ComposedChart, Area
} from 'recharts';

const CostCarbon = () => {
  const { colors } = useTheme();
  const [view, setView] = useState('overview');

  const costCarbonTrend = [
    { month: 'Jan', cost: 1250, carbon: 560, costPerKg: 2.23 },
    { month: 'Feb', cost: 1180, carbon: 485, costPerKg: 2.43 },
    { month: 'Mar', cost: 1320, carbon: 520, costPerKg: 2.54 },
    { month: 'Apr', cost: 1150, carbon: 410, costPerKg: 2.80 },
    { month: 'May', cost: 980, carbon: 350, costPerKg: 2.80 },
    { month: 'Jun', cost: 890, carbon: 295, costPerKg: 3.02 },
  ];

  const breakdownData = [
    { name: 'Compute', cost: 450, carbon: 180, percent: 45 },
    { name: 'Storage', cost: 180, carbon: 45, percent: 18 },
    { name: 'Network', cost: 120, carbon: 35, percent: 12 },
    { name: 'CI/CD', cost: 250, carbon: 85, percent: 25 },
  ];

  const pieData = [
    { name: 'Compute', value: 45, color: colors.primary },
    { name: 'Storage', value: 18, color: colors.info },
    { name: 'Network', value: 12, color: colors.warning },
    { name: 'CI/CD', value: 25, color: colors.success },
  ];

  const optimizationScenarios = [
    { 
      name: 'Current State', 
      cost: 890, 
      carbon: 295, 
      isCurrent: true 
    },
    { 
      name: 'Off-Peak Scheduling', 
      cost: 780, 
      carbon: 215, 
      costSaving: 12.4,
      carbonSaving: 27.1
    },
    { 
      name: 'Green Regions + Caching', 
      cost: 720, 
      carbon: 165, 
      costSaving: 19.1,
      carbonSaving: 44.1
    },
    { 
      name: 'Full Optimization', 
      cost: 650, 
      carbon: 130, 
      costSaving: 27.0,
      carbonSaving: 55.9
    },
  ];

  const roi = {
    investmentCost: 2500,
    annualSavings: 4200,
    carbonReduction: 1980,
    paybackMonths: 7,
    fiveYearROI: 740,
  };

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
    scenarioCard: (isCurrent) => ({
      background: isCurrent ? `${colors.primary}10` : colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1.25rem',
      marginBottom: '1rem',
      border: isCurrent ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
      position: 'relative',
    }),
    currentBadge: {
      position: 'absolute',
      top: -10,
      right: 20,
      background: colors.primary,
      color: '#000',
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.7rem',
      fontWeight: 700,
    },
    scenarioHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem',
    },
    scenarioName: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '1rem',
    },
    scenarioValues: {
      display: 'flex',
      gap: '2rem',
    },
    scenarioValue: {
      textAlign: 'center',
    },
    valueNumber: (type) => ({
      fontSize: '1.5rem',
      fontWeight: 700,
      color: type === 'cost' ? colors.warning : colors.primary,
    }),
    valueLabel: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    savingsBadge: {
      display: 'flex',
      gap: '1rem',
      marginTop: '0.5rem',
    },
    savingItem: (positive) => ({
      background: `${colors.success}15`,
      color: colors.success,
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.8rem',
      fontWeight: 600,
    }),
    roiCard: {
      background: `linear-gradient(135deg, ${colors.primary}20, ${colors.success}20)`,
      borderRadius: '1rem',
      padding: '1.5rem',
    },
    roiGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1.5rem',
    },
    roiItem: {
      textAlign: 'center',
      padding: '1rem',
      background: colors.backgroundSecondary,
      borderRadius: '0.75rem',
    },
    roiValue: {
      fontSize: '2rem',
      fontWeight: 700,
      color: colors.primary,
    },
    roiLabel: {
      fontSize: '0.85rem',
      color: colors.textMuted,
      marginTop: '0.25rem',
    },
    comparisonArrow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0.5rem',
    },
    breakdownRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      marginBottom: '0.75rem',
    },
    breakdownInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    breakdownColor: (color) => ({
      width: 12,
      height: 12,
      borderRadius: '50%',
      background: color,
    }),
    breakdownName: {
      fontWeight: 600,
      color: colors.text,
    },
    breakdownValues: {
      display: 'flex',
      gap: '2rem',
      fontSize: '0.9rem',
    },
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
              {p.name}: {p.name === 'Cost' ? `$${p.value}` : `${p.value} kg`}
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
            <Scale size={28} color={colors.warning} />
            Cost vs Carbon Optimization
          </div>
          <div style={styles.subtitle}>
            Analyze the relationship between infrastructure costs and carbon emissions
          </div>
        </div>
        <div style={styles.tabs}>
          <button style={styles.tab(view === 'overview')} onClick={() => setView('overview')}>Overview</button>
          <button style={styles.tab(view === 'scenarios')} onClick={() => setView('scenarios')}>Scenarios</button>
          <button style={styles.tab(view === 'roi')} onClick={() => setView('roi')}>ROI Analysis</button>
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Monthly Cost"
          value="$890"
          icon={DollarSign}
          color={colors.warning}
          change={-12.4}
          changeType="positive"
          delay={0}
        />
        <MetricCard
          title="Monthly Carbon"
          value="295"
          unit="kg"
          icon={Leaf}
          color={colors.primary}
          change={-27.1}
          changeType="positive"
          delay={0.1}
        />
        <MetricCard
          title="Cost per kg CO₂"
          value="$3.02"
          icon={Calculator}
          color={colors.info}
          change={35.4}
          changeType="positive"
          delay={0.2}
        />
        <MetricCard
          title="Efficiency Score"
          value="82"
          unit="/100"
          icon={Target}
          color={colors.success}
          change={18.2}
          changeType="positive"
          delay={0.3}
        />
      </div>

      {/* Trend Chart */}
      <div style={styles.grid3}>
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.cardTitle}>
            <TrendingDown size={18} color={colors.success} />
            Cost & Carbon Trend (6 months)
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={costCarbonTrend} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
              <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <YAxis yAxisId="left" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left" dataKey="cost" name="Cost ($)" fill={colors.warning} radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="carbon" name="Carbon (kg)" stroke={colors.primary} strokeWidth={3} dot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={styles.cardTitle}>
            <PieChartIcon size={18} color={colors.info} />
            Cost Distribution
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            {pieData.map((p, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.color }} />
                <span style={{ color: colors.textSecondary }}>{p.name}: {p.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Breakdown */}
      <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div style={styles.cardTitle}>
          <Calculator size={18} color={colors.warning} />
          Cost & Carbon Breakdown
        </div>
        {breakdownData.map((item, idx) => (
          <motion.div 
            key={idx}
            style={styles.breakdownRow}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * idx }}
          >
            <div style={styles.breakdownInfo}>
              <div style={styles.breakdownColor(pieData[idx]?.color || colors.primary)} />
              <span style={styles.breakdownName}>{item.name}</span>
            </div>
            <div style={styles.breakdownValues}>
              <span style={{ color: colors.warning, fontWeight: 600 }}>${item.cost}</span>
              <span style={{ color: colors.primary, fontWeight: 600 }}>{item.carbon} kg CO₂</span>
              <span style={{ color: colors.textMuted }}>{item.percent}%</span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Optimization Scenarios */}
      <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div style={styles.cardTitle}>
          <Target size={18} color={colors.success} />
          Optimization Scenarios
        </div>
        <div style={styles.grid2}>
          {optimizationScenarios.map((scenario, idx) => (
            <motion.div 
              key={idx}
              style={styles.scenarioCard(scenario.isCurrent)}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * idx }}
            >
              {scenario.isCurrent && <div style={styles.currentBadge}>CURRENT</div>}
              <div style={styles.scenarioHeader}>
                <span style={styles.scenarioName}>{scenario.name}</span>
              </div>
              <div style={styles.scenarioValues}>
                <div style={styles.scenarioValue}>
                  <div style={styles.valueNumber('cost')}>${scenario.cost}</div>
                  <div style={styles.valueLabel}>Monthly Cost</div>
                </div>
                <div style={styles.scenarioValue}>
                  <div style={styles.valueNumber('carbon')}>{scenario.carbon}</div>
                  <div style={styles.valueLabel}>kg CO₂</div>
                </div>
              </div>
              {!scenario.isCurrent && (
                <div style={styles.savingsBadge}>
                  <span style={styles.savingItem()}>↓ {scenario.costSaving}% cost</span>
                  <span style={styles.savingItem()}>↓ {scenario.carbonSaving}% carbon</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ROI Card */}
      <motion.div style={{ ...styles.card, ...styles.roiCard }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <div style={styles.cardTitle}>
          <DollarSign size={18} color={colors.success} />
          Optimization ROI Analysis
        </div>
        <div style={styles.roiGrid}>
          <div style={styles.roiItem}>
            <div style={styles.roiValue}>${roi.investmentCost}</div>
            <div style={styles.roiLabel}>Implementation Cost</div>
          </div>
          <div style={styles.roiItem}>
            <div style={styles.roiValue}>${roi.annualSavings}</div>
            <div style={styles.roiLabel}>Annual Savings</div>
          </div>
          <div style={styles.roiItem}>
            <div style={styles.roiValue}>{roi.paybackMonths} mo</div>
            <div style={styles.roiLabel}>Payback Period</div>
          </div>
          <div style={styles.roiItem}>
            <div style={{ ...styles.roiValue, color: colors.success }}>{roi.fiveYearROI}%</div>
            <div style={styles.roiLabel}>5-Year ROI</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CostCarbon;
