import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import EcoScoreMeter from '../components/common/EcoScoreMeter';
import { 
  FolderGit2, Star, TrendingUp, Zap, Leaf, GitBranch,
  Search, Filter, ArrowUpDown, ExternalLink
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const RepoScorecard = () => {
  const { colors } = useTheme();
  const [sortBy, setSortBy] = useState('score');
  const [searchTerm, setSearchTerm] = useState('');

  const repositories = [
    { name: 'frontend-app', score: 92, energy: 0.042, deploys: 45, carbon: 18.9, trend: '+5%', grade: 'A' },
    { name: 'api-service', score: 78, energy: 0.068, deploys: 62, carbon: 30.6, trend: '+12%', grade: 'B+' },
    { name: 'data-pipeline', score: 65, energy: 0.125, deploys: 28, carbon: 56.3, trend: '-3%', grade: 'C+' },
    { name: 'ml-models', score: 54, energy: 0.185, deploys: 15, carbon: 83.3, trend: '+8%', grade: 'C' },
    { name: 'infra-config', score: 88, energy: 0.035, deploys: 92, carbon: 15.8, trend: '+2%', grade: 'A-' },
    { name: 'mobile-sdk', score: 71, energy: 0.082, deploys: 38, carbon: 36.9, trend: '-5%', grade: 'B' },
  ];

  const scoreDistribution = [
    { range: 'A (90-100)', count: 2, color: colors.success },
    { range: 'B (70-89)', count: 3, color: colors.primary },
    { range: 'C (50-69)', count: 4, color: colors.warning },
    { range: 'D (30-49)', count: 1, color: colors.error },
    { range: 'F (<30)', count: 0, color: colors.error },
  ];

  const improvements = [
    { repo: 'ml-models', action: 'Enable build caching', impact: '+15 points', effort: 'Low' },
    { repo: 'data-pipeline', action: 'Optimize Docker images', impact: '+12 points', effort: 'Medium' },
    { repo: 'api-service', action: 'Switch to green region', impact: '+8 points', effort: 'Low' },
  ];

  const filteredRepos = repositories.filter(repo => 
    repo.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    if (sortBy === 'score') return b.score - a.score;
    if (sortBy === 'energy') return a.energy - b.energy;
    if (sortBy === 'deploys') return b.deploys - a.deploys;
    return 0;
  });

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
    controls: {
      display: 'flex',
      gap: '1rem',
      alignItems: 'center',
    },
    searchBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.5rem',
      padding: '0.5rem 1rem',
      border: `1px solid ${colors.border}`,
    },
    searchInput: {
      background: 'transparent',
      border: 'none',
      outline: 'none',
      color: colors.text,
      fontSize: '0.875rem',
      width: 200,
    },
    sortBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.5rem',
      padding: '0.5rem 1rem',
      border: `1px solid ${colors.border}`,
      color: colors.textSecondary,
      fontSize: '0.875rem',
      cursor: 'pointer',
    },
    grid4: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1.5rem',
      marginBottom: '2rem',
    },
    grid2: {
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
    repoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem',
    },
    repoCard: {
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1.25rem',
      position: 'relative',
      overflow: 'hidden',
    },
    repoHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '1rem',
    },
    repoName: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    gradeBadge: (grade) => {
      const gradeColors = {
        'A': colors.success,
        'A-': colors.success,
        'B+': colors.primary,
        'B': colors.primary,
        'C+': colors.warning,
        'C': colors.warning,
        'D': colors.error,
      };
      return {
        background: `${gradeColors[grade] || colors.textMuted}15`,
        color: gradeColors[grade] || colors.textMuted,
        padding: '0.25rem 0.5rem',
        borderRadius: '0.25rem',
        fontWeight: 700,
        fontSize: '0.85rem',
      };
    },
    scoreDisplay: {
      textAlign: 'center',
      marginBottom: '1rem',
    },
    scoreValue: (score) => ({
      fontSize: '2.5rem',
      fontWeight: 700,
      color: score >= 80 ? colors.success : score >= 60 ? colors.warning : colors.error,
    }),
    scoreLabel: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    repoStats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '0.5rem',
      borderTop: `1px solid ${colors.border}`,
      paddingTop: '1rem',
    },
    stat: {
      textAlign: 'center',
    },
    statValue: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '0.9rem',
    },
    statLabel: {
      fontSize: '0.7rem',
      color: colors.textMuted,
    },
    trendIndicator: (trend) => ({
      fontSize: '0.75rem',
      fontWeight: 600,
      color: trend.startsWith('+') ? colors.success : colors.error,
    }),
    improvementItem: {
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      padding: '1rem',
      marginBottom: '0.75rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    improvementInfo: {
      flex: 1,
    },
    improvementRepo: {
      fontWeight: 600,
      color: colors.primary,
      fontSize: '0.9rem',
      marginBottom: '0.25rem',
    },
    improvementAction: {
      fontSize: '0.85rem',
      color: colors.text,
    },
    improvementImpact: {
      background: `${colors.success}15`,
      color: colors.success,
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontWeight: 600,
      fontSize: '0.8rem',
    },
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
            <FolderGit2 size={28} color={colors.primary} />
            Repository Eco Scorecard
          </div>
          <div style={styles.subtitle}>
            Sustainability scores and eco-efficiency for all repositories
          </div>
        </div>
        <div style={styles.controls}>
          <div style={styles.searchBox}>
            <Search size={16} color={colors.textMuted} />
            <input 
              style={styles.searchInput}
              placeholder="Search repositories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            style={styles.sortBtn}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="score">Sort by Score</option>
            <option value="energy">Sort by Energy</option>
            <option value="deploys">Sort by Deploys</option>
          </select>
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Avg Eco Score"
          value="74.7"
          unit="/100"
          icon={Star}
          color={colors.primary}
          change={8.2}
          changeType="positive"
          delay={0}
        />
        <MetricCard
          title="Top Performers"
          value="3"
          unit="repos"
          icon={TrendingUp}
          color={colors.success}
          delay={0.1}
        />
        <MetricCard
          title="Avg Energy/Deploy"
          value="0.089"
          unit="kWh"
          icon={Zap}
          color={colors.warning}
          change={-15.2}
          changeType="positive"
          delay={0.2}
        />
        <MetricCard
          title="Total Repos"
          value="6"
          unit="monitored"
          icon={FolderGit2}
          color={colors.info}
          delay={0.3}
        />
      </div>

      {/* Score Distribution & Improvements */}
      <div style={styles.grid2}>
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.cardTitle}>
            <Star size={18} color={colors.warning} />
            Score Distribution
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={scoreDistribution} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
              <XAxis type="number" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <YAxis type="category" dataKey="range" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ 
                  background: colors.backgroundSecondary, 
                  border: `1px solid ${colors.border}`,
                  borderRadius: '0.5rem'
                }}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {scoreDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={styles.cardTitle}>
            <TrendingUp size={18} color={colors.success} />
            Quick Wins
          </div>
          {improvements.map((item, idx) => (
            <motion.div 
              key={idx}
              style={styles.improvementItem}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <div style={styles.improvementInfo}>
                <div style={styles.improvementRepo}>{item.repo}</div>
                <div style={styles.improvementAction}>{item.action}</div>
              </div>
              <span style={styles.improvementImpact}>{item.impact}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Repository Cards */}
      <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div style={styles.cardTitle}>
          <GitBranch size={18} color={colors.info} />
          All Repositories
        </div>
        <div style={styles.repoGrid}>
          {filteredRepos.map((repo, idx) => (
            <motion.div 
              key={idx}
              style={styles.repoCard}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 * idx }}
              whileHover={{ scale: 1.02 }}
            >
              <div style={styles.repoHeader}>
                <div style={styles.repoName}>
                  <FolderGit2 size={16} color={colors.primary} />
                  {repo.name}
                </div>
                <span style={styles.gradeBadge(repo.grade)}>{repo.grade}</span>
              </div>
              <div style={styles.scoreDisplay}>
                <div style={styles.scoreValue(repo.score)}>{repo.score}</div>
                <div style={styles.scoreLabel}>Eco Score</div>
                <span style={styles.trendIndicator(repo.trend)}>{repo.trend} this week</span>
              </div>
              <div style={styles.repoStats}>
                <div style={styles.stat}>
                  <div style={styles.statValue}>{repo.energy}</div>
                  <div style={styles.statLabel}>kWh/deploy</div>
                </div>
                <div style={styles.stat}>
                  <div style={styles.statValue}>{repo.deploys}</div>
                  <div style={styles.statLabel}>deploys</div>
                </div>
                <div style={styles.stat}>
                  <div style={styles.statValue}>{repo.carbon}g</div>
                  <div style={styles.statLabel}>CO₂</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default RepoScorecard;
