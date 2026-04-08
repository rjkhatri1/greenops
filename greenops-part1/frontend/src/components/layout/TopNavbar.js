import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import {
  Bell, Search, Sun, Moon, User, ChevronDown, Settings,
  LogOut, HelpCircle, Zap
} from 'lucide-react';

const TopNavbar = () => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notifications = [
    { id: 1, type: 'success', message: 'Carbon reduced by 15% this week', time: '2 min ago' },
    { id: 2, type: 'warning', message: 'High energy usage detected in us-east-1', time: '1 hour ago' },
    { id: 3, type: 'info', message: 'New optimization available for repo-x', time: '3 hours ago' },
  ];

  const styles = {
    navbar: {
      height: 64,
      background: colors.backgroundSecondary,
      borderBottom: `1px solid ${colors.border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backdropFilter: 'blur(10px)',
    },
    left: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    searchContainer: {
      position: 'relative',
      width: 320,
    },
    searchInput: {
      width: '100%',
      padding: '0.625rem 1rem 0.625rem 2.5rem',
      borderRadius: '0.5rem',
      border: `1px solid ${colors.border}`,
      background: colors.backgroundTertiary,
      color: colors.text,
      fontSize: '0.875rem',
      outline: 'none',
      transition: 'all 0.2s ease',
    },
    searchIcon: {
      position: 'absolute',
      left: '0.75rem',
      top: '50%',
      transform: 'translateY(-50%)',
      color: colors.textMuted,
    },
    right: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    iconBtn: {
      width: 40,
      height: 40,
      borderRadius: '0.5rem',
      border: 'none',
      background: 'transparent',
      color: colors.textSecondary,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      transition: 'all 0.2s ease',
    },
    badge: {
      position: 'absolute',
      top: 6,
      right: 6,
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: colors.error,
    },
    divider: {
      width: 1,
      height: 24,
      background: colors.border,
      margin: '0 0.5rem',
    },
    profileBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.5rem 0.75rem',
      borderRadius: '0.5rem',
      border: 'none',
      background: 'transparent',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    avatar: {
      width: 36,
      height: 36,
      borderRadius: '0.5rem',
      background: colors.gradient,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontWeight: 600,
      fontSize: '0.875rem',
    },
    profileInfo: {
      textAlign: 'left',
    },
    profileName: {
      fontSize: '0.875rem',
      fontWeight: 600,
      color: colors.text,
      lineHeight: 1.2,
    },
    profileRole: {
      fontSize: '0.7rem',
      color: colors.textMuted,
    },
    dropdown: {
      position: 'absolute',
      top: '100%',
      right: 0,
      marginTop: '0.5rem',
      background: colors.backgroundSecondary,
      border: `1px solid ${colors.border}`,
      borderRadius: '0.75rem',
      padding: '0.5rem',
      minWidth: 220,
      boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
      zIndex: 100,
    },
    dropdownItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.75rem',
      borderRadius: '0.5rem',
      color: colors.textSecondary,
      fontSize: '0.875rem',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    notificationItem: {
      display: 'flex',
      gap: '0.75rem',
      padding: '0.75rem',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    notificationDot: (type) => ({
      width: 8,
      height: 8,
      borderRadius: '50%',
      marginTop: 6,
      background: type === 'success' ? colors.success : type === 'warning' ? colors.warning : colors.info,
      flexShrink: 0,
    }),
    notificationContent: {
      flex: 1,
    },
    notificationMessage: {
      fontSize: '0.875rem',
      color: colors.text,
      marginBottom: '0.25rem',
    },
    notificationTime: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    ecoStatus: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      borderRadius: '9999px',
      background: `${colors.primary}15`,
      marginRight: '1rem',
    },
    ecoStatusText: {
      fontSize: '0.8rem',
      fontWeight: 600,
      color: colors.primary,
    },
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.left}>
        <div style={styles.searchContainer}>
          <Search size={16} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search repositories, pipelines, metrics..."
            style={styles.searchInput}
          />
        </div>
      </div>

      <div style={styles.right}>
        {/* Eco Status */}
        <div style={styles.ecoStatus}>
          <Zap size={14} color={colors.primary} />
          <span style={styles.ecoStatusText}>Eco Score: 87%</span>
        </div>

        {/* Theme Toggle */}
        <motion.button
          style={styles.iconBtn}
          onClick={toggleTheme}
          whileHover={{ background: colors.backgroundTertiary }}
          whileTap={{ scale: 0.95 }}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </motion.button>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <motion.button
            style={styles.iconBtn}
            onClick={() => setShowNotifications(!showNotifications)}
            whileHover={{ background: colors.backgroundTertiary }}
            whileTap={{ scale: 0.95 }}
          >
            <Bell size={20} />
            <span style={styles.badge} />
          </motion.button>

          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ ...styles.dropdown, width: 320 }}
            >
              <div style={{ padding: '0.75rem', borderBottom: `1px solid ${colors.border}`, marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 600, color: colors.text }}>Notifications</span>
              </div>
              {notifications.map(notif => (
                <div key={notif.id} style={styles.notificationItem}>
                  <div style={styles.notificationDot(notif.type)} />
                  <div style={styles.notificationContent}>
                    <div style={styles.notificationMessage}>{notif.message}</div>
                    <div style={styles.notificationTime}>{notif.time}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        <div style={styles.divider} />

        {/* Profile */}
        <div style={{ position: 'relative' }}>
          <motion.button
            style={styles.profileBtn}
            onClick={() => setShowProfile(!showProfile)}
            whileHover={{ background: colors.backgroundTertiary }}
          >
            <div style={styles.avatar}>JK</div>
            <div style={styles.profileInfo}>
              <div style={styles.profileName}>Jayant Kumar</div>
              <div style={styles.profileRole}>DevOps Admin</div>
            </div>
            <ChevronDown size={16} color={colors.textMuted} />
          </motion.button>

          {showProfile && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              style={styles.dropdown}
            >
              <div style={styles.dropdownItem}>
                <User size={18} />
                <span>Profile Settings</span>
              </div>
              <div style={styles.dropdownItem}>
                <Settings size={18} />
                <span>Preferences</span>
              </div>
              <div style={styles.dropdownItem}>
                <HelpCircle size={18} />
                <span>Help & Support</span>
              </div>
              <div style={{ ...styles.dropdownItem, color: colors.error }}>
                <LogOut size={18} />
                <span>Sign Out</span>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default TopNavbar;
