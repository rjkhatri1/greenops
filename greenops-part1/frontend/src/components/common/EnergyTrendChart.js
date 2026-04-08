import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const EnergyTrendChart = ({ data, title, height = 300 }) => {
  const { colors, isDarkMode } = useTheme();

  const defaultData = [
    { date: 'Mon', energy: 2.4, carbon: 1.2 },
    { date: 'Tue', energy: 1.8, carbon: 0.9 },
    { date: 'Wed', energy: 3.2, carbon: 1.6 },
    { date: 'Thu', energy: 2.1, carbon: 1.1 },
    { date: 'Fri', energy: 2.8, carbon: 1.4 },
    { date: 'Sat', energy: 1.5, carbon: 0.8 },
    { date: 'Sun', energy: 1.9, carbon: 1.0 },
  ];

  const chartData = data || defaultData;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: colors.backgroundSecondary,
          border: `1px solid ${colors.border}`,
          borderRadius: '0.5rem',
          padding: '0.75rem 1rem',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        }}>
          <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: colors.text }}>{label}</div>
          {payload.map((entry, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: entry.color }} />
              <span style={{ color: colors.textSecondary, fontSize: '0.8rem' }}>{entry.name}:</span>
              <span style={{ color: colors.text, fontWeight: 500, fontSize: '0.8rem' }}>{entry.value} {entry.name === 'energy' ? 'kWh' : 'kg'}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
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
      justifyContent: 'space-between',
      marginBottom: '1.5rem',
    },
    title: {
      fontSize: '1.125rem',
      fontWeight: 600,
      color: colors.text,
    },
    legend: {
      display: 'flex',
      gap: '1.5rem',
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.8rem',
      color: colors.textSecondary,
    },
    legendDot: (color) => ({
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: color,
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
        <div style={styles.title}>{title || 'Energy & Carbon Trends'}</div>
        <div style={styles.legend}>
          <div style={styles.legendItem}>
            <div style={styles.legendDot(colors.primary)} />
            Energy (kWh)
          </div>
          <div style={styles.legendItem}>
            <div style={styles.legendDot(colors.info)} />
            Carbon (kg CO₂)
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.primary} stopOpacity={0.4} />
              <stop offset="95%" stopColor={colors.primary} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="carbonGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.info} stopOpacity={0.4} />
              <stop offset="95%" stopColor={colors.info} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
          <XAxis 
            dataKey="date" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.textMuted, fontSize: 12 }}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.textMuted, fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="energy"
            name="energy"
            stroke={colors.primary}
            strokeWidth={2}
            fill="url(#energyGradient)"
          />
          <Area
            type="monotone"
            dataKey="carbon"
            name="carbon"
            stroke={colors.info}
            strokeWidth={2}
            fill="url(#carbonGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default EnergyTrendChart;
