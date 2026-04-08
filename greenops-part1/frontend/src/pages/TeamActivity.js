import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import { 
  Users, Trophy, Leaf, GitCommit, Star, TrendingUp,
  Award, Zap, Target, Calendar
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, Legend
} from 'recharts';

const TeamActivity = () => {
  const { colors } = useTheme();
  const [timeRange, setTimeRange] = useState('week');

  const teamMembers = [
    { name: 'Sarah Chen', role: 'Lead Developer', score: 94, commits: 42, carbonSaved: 125, avatar: 'SC', rank: 1 },
    { name: 'Mike Johnson', role: 'DevOps Engineer', score: 89, commits: 38, carbonSaved: 112, avatar: 'MJ', rank: 2 },
    { name: 'Emily Brown', role: 'Backend Developer', score: 82, commits: 31, carbonSaved: 98, avatar: 'EB', rank: 3 },
    { name: 'Alex Kim', role: 'Frontend Developer', score: 78, commits: 27, carbonSaved: 85, avatar: 'AK', rank: 4 },
    { name: 'Jordan Lee', role: 'QA Engineer', score: 75, commits: 22, carbonSaved: 72, avatar: 'JL', rank: 5 },
  ];

  const activityData = [
    { day: 'Mon', deploys: 12, optimizations: 5, carbonSaved: 45 },
    { day: 'Tue', deploys: 18, optimizations: 8, carbonSaved: 68 },
    { day: 'Wed', deploys: 15, optimizations: 6, carbonSaved: 52 },
    { day: 'Thu', deploys: 22, optimizations: 10, carbonSaved: 85 },
    { day: 'Fri', deploys: 28, optimizations: 12, carbonSaved: 105 },
    { day: 'Sat', deploys: 8, optimizations: 3, carbonSaved: 28 },
    { day: 'Sun', deploys: 5, optimizations: 2, carbonSaved: 18 },
  ];

  const recentActivity = [
    { user: 'Sarah Chen', action: 'Enabled green region deployment', time: '2 min ago', impact: '+15kg CO₂ saved' },
    { user: 'Mike Johnson', action: 'Optimized CI pipeline caching', time: '15 min ago', impact: '+8kg CO₂ saved' },
    { user: 'Emily Brown', action: 'Merged PR #142 with eco-friendly builds', time: '1 hour ago', impact: '+12kg CO₂ saved' },
    { user: 'Alex Kim', action: 'Scheduled off-peak deployments', time: '2 hours ago', impact: '+22kg CO₂ saved' },
  ];

  const badges = [
    { name: 'Carbon Champion', icon: Leaf, color: colors.primary, count: 3 },
    { name: 'Pipeline Master', icon: GitCommit, color: colors.info, count: 2 },
    { name: 'Efficiency Expert', icon: Zap, color: colors.warning, count: 4 },
    { name: 'Green Pioneer', icon: Award, color: colors.success, count: 1 },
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
    timeToggle: {
      display: 'flex',
      gap: '0.5rem',
      background: colors.backgroundTertiary,
      padding: '0.25rem',
      borderRadius: '0.5rem',
    },
    timeBtn: (active) => ({
      padding: '0.5rem 1rem',
      borderRadius: '0.375rem',
      border: 'none',
      background: active ? colors.primary : 'transparent',
      color: active ? '#000' : colors.textSecondary,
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
    leaderboard: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    leaderItem: (rank) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      padding: '1rem',
      background: rank === 1 ? `linear-gradient(135deg, ${colors.primary}15, ${colors.success}15)` : colors.backgroundTertiary,
      borderRadius: '0.75rem',
      border: rank === 1 ? `1px solid ${colors.primary}40` : 'none',
    }),
    rank: (rank) => ({
      width: 28,
      height: 28,
      borderRadius: '50%',
      background: rank === 1 ? colors.primary : rank === 2 ? colors.warning : rank === 3 ? '#CD7F32' : colors.backgroundSecondary,
      color: rank <= 3 ? '#000' : colors.textMuted,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: '0.8rem',
    }),
    avatar: {
      width: 44,
      height: 44,
      borderRadius: '50%',
      background: `${colors.primary}20`,
      color: colors.primary,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: '0.9rem',
    },
    memberInfo: {
      flex: 1,
    },
    memberName: {
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.125rem',
    },
    memberRole: {
      fontSize: '0.8rem',
      color: colors.textMuted,
    },
    memberStats: {
      display: 'flex',
      gap: '1.5rem',
      textAlign: 'center',
    },
    statItem: {
      minWidth: 60,
    },
    statValue: {
      fontWeight: 700,
      color: colors.text,
      fontSize: '1rem',
    },
    statLabel: {
      fontSize: '0.7rem',
      color: colors.textMuted,
    },
    activityList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    activityItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '1rem',
      padding: '1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
    },
    activityDot: {
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: colors.primary,
      marginTop: 4,
      flexShrink: 0,
    },
    activityContent: {
      flex: 1,
    },
    activityUser: {
      fontWeight: 600,
      color: colors.primary,
      marginRight: '0.5rem',
    },
    activityAction: {
      color: colors.text,
    },
    activityMeta: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '0.25rem',
      fontSize: '0.8rem',
    },
    activityTime: {
      color: colors.textMuted,
    },
    activityImpact: {
      color: colors.success,
      fontWeight: 500,
    },
    badgeGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem',
    },
    badgeItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
    },
    badgeIcon: (color) => ({
      width: 40,
      height: 40,
      borderRadius: '0.5rem',
      background: `${color}15`,
      color: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }),
    badgeName: {
      fontWeight: 600,
      color: colors.text,
      fontSize: '0.9rem',
    },
    badgeCount: {
      fontSize: '0.8rem',
      color: colors.textMuted,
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
            <Users size={28} color={colors.info} />
            Team GreenOps Activity
          </div>
          <div style={styles.subtitle}>
            Track team contributions to sustainability goals
          </div>
        </div>
        <div style={styles.timeToggle}>
          {['day', 'week', 'month'].map(range => (
            <button
              key={range}
              style={styles.timeBtn(timeRange === range)}
              onClick={() => setTimeRange(range)}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Active Contributors"
          value="12"
          icon={Users}
          color={colors.info}
          delay={0}
        />
        <MetricCard
          title="Total Commits"
          value="160"
          unit="this week"
          icon={GitCommit}
          color={colors.primary}
          delay={0.1}
        />
        <MetricCard
          title="Carbon Saved"
          value="492"
          unit="kg"
          icon={Leaf}
          color={colors.success}
          change={28.4}
          changeType="positive"
          delay={0.2}
        />
        <MetricCard
          title="Team Score"
          value="86"
          unit="/100"
          icon={Trophy}
          color={colors.warning}
          change={5.2}
          changeType="positive"
          delay={0.3}
        />
      </div>

      {/* Leaderboard & Badges */}
      <div style={styles.grid3}>
        <motion.div style={styles.card} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.cardTitle}>
            <Trophy size={18} color={colors.warning} />
            Team Badges
          </div>
          <div style={styles.badgeGrid}>
            {badges.map((badge, idx) => (
              <motion.div
                key={idx}
                style={styles.badgeItem}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * idx }}
              >
                <div style={styles.badgeIcon(badge.color)}>
                  <badge.icon size={20} />
                </div>
                <div>
                  <div style={styles.badgeName}>{badge.name}</div>
                  <div style={styles.badgeCount}>{badge.count} earned</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <div style={styles.cardTitle}>
            <Star size={18} color={colors.primary} />
            Sustainability Leaderboard
          </div>
          <div style={styles.leaderboard}>
            {teamMembers.map((member, idx) => (
              <motion.div
                key={idx}
                style={styles.leaderItem(member.rank)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <div style={styles.rank(member.rank)}>{member.rank}</div>
                <div style={styles.avatar}>{member.avatar}</div>
                <div style={styles.memberInfo}>
                  <div style={styles.memberName}>{member.name}</div>
                  <div style={styles.memberRole}>{member.role}</div>
                </div>
                <div style={styles.memberStats}>
                  <div style={styles.statItem}>
                    <div style={styles.statValue}>{member.score}</div>
                    <div style={styles.statLabel}>Score</div>
                  </div>
                  <div style={styles.statItem}>
                    <div style={styles.statValue}>{member.commits}</div>
                    <div style={styles.statLabel}>Commits</div>
                  </div>
                  <div style={styles.statItem}>
                    <div style={{ ...styles.statValue, color: colors.success }}>{member.carbonSaved}kg</div>
                    <div style={styles.statLabel}>CO₂ Saved</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Activity Chart & Recent Activity */}
      <div style={styles.grid2}>
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div style={styles.cardTitle}>
            <TrendingUp size={18} color={colors.success} />
            Weekly Activity Overview
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={activityData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
              <XAxis dataKey="day" tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <YAxis tick={{ fill: colors.textMuted, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="deploys" name="Deploys" stroke={colors.info} fill={colors.info} fillOpacity={0.3} />
              <Area type="monotone" dataKey="carbonSaved" name="CO₂ Saved (kg)" stroke={colors.success} fill={colors.success} fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div style={styles.cardTitle}>
            <Calendar size={18} color={colors.info} />
            Recent Activity
          </div>
          <div style={styles.activityList}>
            {recentActivity.map((activity, idx) => (
              <motion.div
                key={idx}
                style={styles.activityItem}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <div style={styles.activityDot} />
                <div style={styles.activityContent}>
                  <div>
                    <span style={styles.activityUser}>{activity.user}</span>
                    <span style={styles.activityAction}>{activity.action}</span>
                  </div>
                  <div style={styles.activityMeta}>
                    <span style={styles.activityTime}>{activity.time}</span>
                    <span style={styles.activityImpact}>{activity.impact}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default TeamActivity;
