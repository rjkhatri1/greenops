import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CarbonBarChart = ({ data, title, height = 300, showComparison = false }) => {
  const { colors } = useTheme();

  const defaultData = [
    { name: 'us-east-1', carbon: 45, optimized: 28, savings: 38 },
    { name: 'us-west-2', carbon: 32, optimized: 18, savings: 44 },
    { name: 'eu-west-1', carbon: 38, optimized: 22, savings: 42 },
    { name: 'eu-north-1', carbon: 12, optimized: 8, savings: 33 },
    { name: 'ap-south-1', carbon: 62, optimized: 45, savings: 27 },
  ];

  const chartData = data || defaultData;

  const getBarColor = (value, index) => {
    if (value < 20) return colors.success;
    if (value < 40) return colors.primary;
    if (value < 50) return colors.warning;
    return colors.error;
  };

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
              <div style={{ width: 8, height: 8, borderRadius: '2px', background: entry.color }} />
              <span style={{ color: colors.textSecondary, fontSize: '0.8rem' }}>{entry.name}:</span>
              <span style={{ color: colors.text, fontWeight: 500, fontSize: '0.8rem' }}>{entry.value} kg CO₂</span>
            </div>
          ))}
          {payload[0]?.payload?.savings && (
            <div style={{ 
              marginTop: '0.5rem', 
              paddingTop: '0.5rem', 
              borderTop: `1px solid ${colors.border}`,
              color: colors.success,
              fontSize: '0.8rem',
              fontWeight: 600
            }}>
              💰 Savings: {payload[0].payload.savings}%
            </div>
          )}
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
      borderRadius: '2px',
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
        <div style={styles.title}>{title || 'Carbon Emissions by Region'}</div>
        {showComparison && (
          <div style={styles.legend}>
            <div style={styles.legendItem}>
              <div style={styles.legendDot(colors.error)} />
              Current
            </div>
            <div style={styles.legendItem}>
              <div style={styles.legendDot(colors.success)} />
              Optimized
            </div>
          </div>
        )}
      </div>
      
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.textMuted, fontSize: 11 }}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.textMuted, fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="carbon" 
            name="Current" 
            radius={[4, 4, 0, 0]}
            maxBarSize={50}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry.carbon, index)} />
            ))}
          </Bar>
          {showComparison && (
            <Bar 
              dataKey="optimized" 
              name="Optimized" 
              fill={colors.success}
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
              opacity={0.8}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default CarbonBarChart;
