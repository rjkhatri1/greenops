import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import EcoScoreMeter from '../components/common/EcoScoreMeter';
import EnergyTrendChart from '../components/common/EnergyTrendChart';
import CarbonBarChart from '../components/common/CarbonBarChart';
import RepoScoreTable from '../components/common/RepoScoreTable';
import OptimizationSuggestionCard from '../components/common/OptimizationSuggestionCard';
import { 
  Leaf, Zap, Cloud, TrendingDown, Building2, 
  GitBranch, Target, Award
} from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5001";

const ExecutiveDashboard = () => {
  const { colors } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, greenestRes] = await Promise.all([
        fetch(`${API_URL}/api/summary`),
        fetch(`${API_URL}/api/optimizer/greenest-config?provider=aws`)
      ]);
      
      const summary = await summaryRes.json();
      const greenest = await greenestRes.json();
      
      setData({ summary, greenest });
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      padding: '2rem',
      maxWidth: 1600,
      margin: '0 auto',
    },
    header: {
      marginBottom: '2rem',
    },
    title: {
      fontSize: '1.75rem',
      fontWeight: 700,
      color: colors.text,
      marginBottom: '0.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    subtitle: {
      fontSize: '0.9rem',
      color: colors.textMuted,
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    mainContent: {
      display: 'grid',
      gridTemplateColumns: '1fr 320px',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    chartGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    ecoScoreCard: {
      background: colors.cardGlass,
      backdropFilter: 'blur(12px)',
      borderRadius: '1rem',
      padding: '2rem',
      border: `1px solid ${colors.border}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    },
    ecoScoreTitle: {
      fontSize: '1rem',
      fontWeight: 600,
      color: colors.text,
      marginBottom: '1.5rem',
    },
    quickStats: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '1rem',
      marginTop: '1.5rem',
      width: '100%',
    },
    quickStat: {
      textAlign: 'center',
      padding: '0.75rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.5rem',
    },
    quickStatValue: {
      fontSize: '1.25rem',
      fontWeight: 700,
      color: colors.primary,
    },
    quickStatLabel: {
      fontSize: '0.7rem',
      color: colors.textMuted,
      marginTop: '0.25rem',
    },
    sectionTitle: {
      fontSize: '1.125rem',
      fontWeight: 600,
      color: colors.text,
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
  };

  if (loading) {
    return (
      <div style={{ ...styles.page, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Leaf size={48} color={colors.primary} />
        </motion.div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const energySummary = summary?.energy_summary || {};
  const workflowSummary = summary?.workflow_summary || {};

  return (
    <motion.div 
      style={styles.page}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.title}>
          <Building2 size={28} color={colors.primary} />
          Executive Sustainability Dashboard
        </div>
        <div style={styles.subtitle}>
          Organization-wide carbon footprint and sustainability metrics
        </div>
      </div>

      {/* Key Metrics */}
      <div style={styles.grid}>
        <MetricCard
          title="Total Carbon Footprint"
          value={(energySummary.total_co2_kg || 0).toFixed(2)}
          unit="kg CO₂"
          icon={Cloud}
          color={colors.info}
          change={-15.2}
          changeType="positive"
          delay={0}
        />
        <MetricCard
          title="Energy Consumed"
          value={(energySummary.total_energy_kwh || 0).toFixed(3)}
          unit="kWh"
          icon={Zap}
          color={colors.warning}
          change={-8.5}
          changeType="positive"
          delay={0.1}
        />
        <MetricCard
          title="Total Workflows"
          value={workflowSummary.total_runs || 0}
          icon={GitBranch}
          color={colors.primary}
          change={12.3}
          changeType="positive"
          delay={0.2}
        />
        <MetricCard
          title="Monthly CO₂ Saved"
          value="24.5"
          unit="kg"
          icon={TrendingDown}
          color={colors.success}
          change={22.1}
          changeType="positive"
          delay={0.3}
        />
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div>
          <EnergyTrendChart 
            title="Energy & Carbon Trends (Last 7 Days)"
            height={280}
          />
        </div>
        
        {/* Eco Score Card */}
        <motion.div 
          style={styles.ecoScoreCard}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div style={styles.ecoScoreTitle}>
            <Award size={18} style={{ marginRight: 8, color: colors.primary }} />
            Organization Eco Score
          </div>
          <EcoScoreMeter score={87} size={180} />
          <div style={styles.quickStats}>
            <div style={styles.quickStat}>
              <div style={styles.quickStatValue}>98%</div>
              <div style={styles.quickStatLabel}>Carbon Reduction Potential</div>
            </div>
            <div style={styles.quickStat}>
              <div style={styles.quickStatValue}>eu-north-1</div>
              <div style={styles.quickStatLabel}>Greenest Region</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div style={styles.chartGrid}>
        <CarbonBarChart 
          title="Carbon by Region"
          height={250}
          showComparison={true}
        />
        <OptimizationSuggestionCard />
      </div>

      {/* Repository Scorecard */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={styles.sectionTitle}>
          <Target size={20} color={colors.primary} />
          Repository Sustainability Overview
        </div>
        <RepoScoreTable />
      </div>
    </motion.div>
  );
};

export default ExecutiveDashboard;
