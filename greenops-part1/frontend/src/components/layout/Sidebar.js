import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard, Leaf, Cloud, GitBranch, BarChart3, FileText,
  Users, Settings, Zap, Target, Activity, Database, ChevronLeft,
  ChevronRight, Sparkles
} from 'lucide-react';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Executive Dashboard', badge: null },
  { path: '/carbon-analyzer', icon: Leaf, label: 'Carbon Analyzer', badge: 'NEW' },
  { path: '/cloud-monitor', icon: Cloud, label: 'Cloud Sustainability', badge: null },
  { path: '/devops-performance', icon: Activity, label: 'DevOps Performance', badge: null },
  { path: '/repo-scorecard', icon: Target, label: 'Repo Scorecard', badge: null },
  { path: '/pipelines', icon: GitBranch, label: 'Pipeline Visualization', badge: 'NEW' },
  { path: '/cost-carbon', icon: BarChart3, label: 'Cost vs Carbon', badge: null },
  { path: '/reports', icon: FileText, label: 'Sustainability Reports', badge: null },
  { path: '/team-activity', icon: Users, label: 'Team Activity', badge: null },
  { path: '/integrations', icon: Database, label: 'Integrations', badge: null },
];

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { colors } = useTheme();
  const location = useLocation();

  const sidebarVariants = {
    expanded: { width: 280 },
    collapsed: { width: 80 }
  };

  const styles = {
    sidebar: {
      position: 'fixed',
      left: 0,
      top: 0,
      height: '100vh',
      background: colors.backgroundSecondary,
      borderRight: `1px solid ${colors.border}`,
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    logo: {
      padding: '1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      borderBottom: `1px solid ${colors.border}`,
    },
    logoIcon: {
      width: 40,
      height: 40,
      borderRadius: '12px',
      background: colors.gradient,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: colors.neonGreenGlow,
    },
    logoText: {
      display: 'flex',
      flexDirection: 'column',
    },
    logoTitle: {
      fontSize: '1.25rem',
      fontWeight: 700,
      color: colors.text,
      lineHeight: 1.2,
    },
    logoSubtitle: {
      fontSize: '0.7rem',
      color: colors.textMuted,
      letterSpacing: '0.1em',
    },
    nav: {
      flex: 1,
      padding: '1rem 0.75rem',
      overflowY: 'auto',
      overflowX: 'hidden',
    },
    navItem: (isActive) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.875rem 1rem',
      borderRadius: '0.75rem',
      color: isActive ? colors.primary : colors.textSecondary,
      background: isActive ? `${colors.primary}15` : 'transparent',
      textDecoration: 'none',
      marginBottom: '0.25rem',
      transition: 'all 0.2s ease',
      position: 'relative',
      overflow: 'hidden',
    }),
    navLabel: {
      fontSize: '0.875rem',
      fontWeight: 500,
      whiteSpace: 'nowrap',
    },
    badge: {
      padding: '0.15rem 0.5rem',
      borderRadius: '9999px',
      fontSize: '0.65rem',
      fontWeight: 600,
      background: colors.primary,
      color: 'white',
      marginLeft: 'auto',
    },
    activeIndicator: {
      position: 'absolute',
      left: 0,
      top: '50%',
      transform: 'translateY(-50%)',
      width: 3,
      height: '60%',
      background: colors.primary,
      borderRadius: '0 4px 4px 0',
    },
    collapseBtn: {
      position: 'absolute',
      right: -12,
      top: '50%',
      transform: 'translateY(-50%)',
      width: 24,
      height: 24,
      borderRadius: '50%',
      background: colors.backgroundSecondary,
      border: `1px solid ${colors.border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      color: colors.textSecondary,
      zIndex: 10,
      transition: 'all 0.2s ease',
    },
    footer: {
      padding: '1rem',
      borderTop: `1px solid ${colors.border}`,
    },
    version: {
      fontSize: '0.7rem',
      color: colors.textMuted,
      textAlign: 'center',
    }
  };

  return (
    <motion.aside
      initial={false}
      animate={isCollapsed ? 'collapsed' : 'expanded'}
      variants={sidebarVariants}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      style={styles.sidebar}
    >
      {/* Logo */}
      <div style={styles.logo}>
        <div style={styles.logoIcon}>
          <Leaf size={22} color="white" />
        </div>
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              style={styles.logoText}
            >
              <span style={styles.logoTitle}>GreenOps</span>
              <span style={styles.logoSubtitle}>ENTERPRISE</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav style={styles.nav}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              style={styles.navItem(isActive)}
              title={isCollapsed ? item.label : ''}
            >
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  style={styles.activeIndicator}
                  transition={{ duration: 0.2 }}
                />
              )}
              <Icon size={20} />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={styles.navLabel}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!isCollapsed && item.badge && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={styles.badge}
                >
                  {item.badge}
                </motion.span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse Button */}
      <motion.button
        style={styles.collapseBtn}
        onClick={() => setIsCollapsed(!isCollapsed)}
        whileHover={{ scale: 1.1, background: colors.primary, color: 'white' }}
        whileTap={{ scale: 0.95 }}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </motion.button>

      {/* Footer */}
      {!isCollapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={styles.footer}
        >
          <div style={styles.version}>
            <Sparkles size={12} style={{ marginRight: 4 }} />
            GreenOps v2.0 Enterprise
          </div>
        </motion.div>
      )}
    </motion.aside>
  );
};

export default Sidebar;
