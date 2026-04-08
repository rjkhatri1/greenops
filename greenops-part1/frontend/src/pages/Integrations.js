import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import MetricCard from '../components/common/MetricCard';
import { 
  Plug, CheckCircle, XCircle, Settings, RefreshCw,
  Github, Cloud, Server, Database, Bell, Shield
} from 'lucide-react';

const Integrations = () => {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('connected');

  const connectedIntegrations = [
    { 
      name: 'GitHub', 
      description: 'Repository and CI/CD pipeline monitoring',
      icon: Github,
      status: 'active',
      lastSync: '2 min ago',
      metrics: { repos: 12, pipelines: 28 }
    },
    { 
      name: 'AWS CloudWatch', 
      description: 'Cloud resource monitoring and metrics',
      icon: Cloud,
      status: 'active',
      lastSync: '5 min ago',
      metrics: { instances: 8, regions: 4 }
    },
    { 
      name: 'Prometheus', 
      description: 'Infrastructure metrics collection',
      icon: Server,
      status: 'active',
      lastSync: '1 min ago',
      metrics: { targets: 24, alerts: 3 }
    },
  ];

  const availableIntegrations = [
    { name: 'Azure DevOps', description: 'Azure pipelines and repos integration', icon: Cloud, category: 'CI/CD' },
    { name: 'GitLab', description: 'GitLab CI/CD and repository monitoring', icon: Github, category: 'CI/CD' },
    { name: 'Google Cloud', description: 'GCP resource monitoring', icon: Cloud, category: 'Cloud' },
    { name: 'Datadog', description: 'APM and infrastructure monitoring', icon: Database, category: 'Monitoring' },
    { name: 'PagerDuty', description: 'Incident management alerts', icon: Bell, category: 'Alerts' },
    { name: 'Slack', description: 'Team notifications and alerts', icon: Bell, category: 'Notifications' },
  ];

  const webhooks = [
    { name: 'Deploy Notifications', url: 'https://api.greenops.io/webhooks/deploy', status: 'active', events: 142 },
    { name: 'Alert Handler', url: 'https://api.greenops.io/webhooks/alerts', status: 'active', events: 38 },
    { name: 'Carbon Report Trigger', url: 'https://api.greenops.io/webhooks/report', status: 'paused', events: 12 },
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
    addBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1.25rem',
      borderRadius: '0.5rem',
      background: colors.primary,
      color: '#000',
      fontWeight: 600,
      fontSize: '0.875rem',
      border: 'none',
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
      justifyContent: 'space-between',
    },
    tabs: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '1.5rem',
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
    integrationList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    },
    integrationItem: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1.25rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      border: `1px solid ${colors.border}`,
    },
    integrationInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    integrationIcon: (active) => ({
      width: 48,
      height: 48,
      borderRadius: '0.75rem',
      background: active ? `${colors.primary}15` : colors.backgroundSecondary,
      color: active ? colors.primary : colors.textSecondary,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }),
    integrationDetails: {
      flex: 1,
    },
    integrationName: {
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.25rem',
    },
    integrationDesc: {
      fontSize: '0.85rem',
      color: colors.textMuted,
    },
    integrationStatus: (status) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.85rem',
      color: status === 'active' ? colors.success : colors.warning,
    }),
    integrationMeta: {
      display: 'flex',
      gap: '1.5rem',
      marginTop: '0.5rem',
    },
    metaItem: {
      fontSize: '0.8rem',
      color: colors.textMuted,
    },
    integrationActions: {
      display: 'flex',
      gap: '0.5rem',
    },
    actionBtn: (variant) => ({
      padding: '0.5rem',
      borderRadius: '0.5rem',
      border: 'none',
      background: variant === 'primary' ? `${colors.primary}15` : colors.backgroundSecondary,
      color: variant === 'primary' ? colors.primary : colors.textSecondary,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }),
    availableGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem',
    },
    availableCard: {
      padding: '1.25rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
      border: `1px solid ${colors.border}`,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    availableHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      marginBottom: '0.75rem',
    },
    categoryBadge: {
      fontSize: '0.7rem',
      padding: '0.25rem 0.5rem',
      borderRadius: '9999px',
      background: `${colors.info}15`,
      color: colors.info,
      fontWeight: 500,
    },
    connectBtn: {
      width: '100%',
      marginTop: '1rem',
      padding: '0.5rem',
      borderRadius: '0.5rem',
      border: `1px solid ${colors.primary}`,
      background: 'transparent',
      color: colors.primary,
      fontWeight: 500,
      fontSize: '0.85rem',
      cursor: 'pointer',
    },
    webhookList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    },
    webhookItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem',
      background: colors.backgroundTertiary,
      borderRadius: '0.75rem',
    },
    webhookInfo: {
      flex: 1,
    },
    webhookName: {
      fontWeight: 600,
      color: colors.text,
      marginBottom: '0.25rem',
    },
    webhookUrl: {
      fontSize: '0.8rem',
      color: colors.textMuted,
      fontFamily: 'monospace',
    },
    webhookStats: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    eventCount: {
      fontSize: '0.85rem',
      color: colors.textSecondary,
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
            <Plug size={28} color={colors.info} />
            Integration Center
          </div>
          <div style={styles.subtitle}>
            Connect and manage your DevOps tools and cloud providers
          </div>
        </div>
        <button style={styles.addBtn}>
          <Plug size={16} />
          Add Integration
        </button>
      </div>

      {/* Metrics */}
      <div style={styles.grid4}>
        <MetricCard
          title="Connected"
          value="3"
          unit="integrations"
          icon={CheckCircle}
          color={colors.success}
          delay={0}
        />
        <MetricCard
          title="Active Webhooks"
          value="3"
          icon={RefreshCw}
          color={colors.info}
          delay={0.1}
        />
        <MetricCard
          title="Events Today"
          value="192"
          icon={Bell}
          color={colors.warning}
          delay={0.2}
        />
        <MetricCard
          title="API Calls"
          value="4.2K"
          unit="today"
          icon={Server}
          color={colors.primary}
          delay={0.3}
        />
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button style={styles.tab(activeTab === 'connected')} onClick={() => setActiveTab('connected')}>
          Connected ({connectedIntegrations.length})
        </button>
        <button style={styles.tab(activeTab === 'available')} onClick={() => setActiveTab('available')}>
          Available ({availableIntegrations.length})
        </button>
        <button style={styles.tab(activeTab === 'webhooks')} onClick={() => setActiveTab('webhooks')}>
          Webhooks ({webhooks.length})
        </button>
      </div>

      {/* Connected Integrations */}
      {activeTab === 'connected' && (
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={styles.cardTitle}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={18} color={colors.success} />
              Connected Integrations
            </span>
          </div>
          <div style={styles.integrationList}>
            {connectedIntegrations.map((integration, idx) => (
              <motion.div
                key={idx}
                style={styles.integrationItem}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <div style={styles.integrationInfo}>
                  <div style={styles.integrationIcon(true)}>
                    <integration.icon size={24} />
                  </div>
                  <div style={styles.integrationDetails}>
                    <div style={styles.integrationName}>{integration.name}</div>
                    <div style={styles.integrationDesc}>{integration.description}</div>
                    <div style={styles.integrationMeta}>
                      <span style={styles.metaItem}>Last sync: {integration.lastSync}</span>
                      {Object.entries(integration.metrics).map(([key, val]) => (
                        <span key={key} style={styles.metaItem}>{val} {key}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={styles.integrationStatus(integration.status)}>
                    <CheckCircle size={16} />
                    Active
                  </div>
                  <div style={styles.integrationActions}>
                    <button style={styles.actionBtn('primary')}>
                      <RefreshCw size={16} />
                    </button>
                    <button style={styles.actionBtn()}>
                      <Settings size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Available Integrations */}
      {activeTab === 'available' && (
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={styles.cardTitle}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plug size={18} color={colors.info} />
              Available Integrations
            </span>
          </div>
          <div style={styles.availableGrid}>
            {availableIntegrations.map((integration, idx) => (
              <motion.div
                key={idx}
                style={styles.availableCard}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * idx }}
                whileHover={{ scale: 1.02, borderColor: colors.primary }}
              >
                <div style={styles.availableHeader}>
                  <div style={styles.integrationIcon(false)}>
                    <integration.icon size={20} />
                  </div>
                  <div>
                    <div style={styles.integrationName}>{integration.name}</div>
                    <span style={styles.categoryBadge}>{integration.category}</span>
                  </div>
                </div>
                <div style={styles.integrationDesc}>{integration.description}</div>
                <button style={styles.connectBtn}>Connect</button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Webhooks */}
      {activeTab === 'webhooks' && (
        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={styles.cardTitle}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={18} color={colors.warning} />
              Webhooks
            </span>
            <button style={{ ...styles.actionBtn('primary'), padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
              Add Webhook
            </button>
          </div>
          <div style={styles.webhookList}>
            {webhooks.map((webhook, idx) => (
              <motion.div
                key={idx}
                style={styles.webhookItem}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <div style={styles.webhookInfo}>
                  <div style={styles.webhookName}>{webhook.name}</div>
                  <div style={styles.webhookUrl}>{webhook.url}</div>
                </div>
                <div style={styles.webhookStats}>
                  <span style={styles.eventCount}>{webhook.events} events</span>
                  <div style={styles.integrationStatus(webhook.status)}>
                    {webhook.status === 'active' ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    {webhook.status}
                  </div>
                  <button style={styles.actionBtn()}>
                    <Settings size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Integrations;
