import React, { useState, useEffect } from 'react';

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5001";

function OptimizerPanel({ selectedRepository }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [greenestConfig, setGreenestConfig] = useState(null);
  const [greenestRegions, setGreenestRegions] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState('aws');

  // Fetch greenest config on load
  useEffect(() => {
    fetchGreenestConfig();
    fetchGreenestRegions();
  }, [selectedProvider]);

  const fetchGreenestConfig = async () => {
    try {
      const res = await fetch(`${API_URL}/api/optimizer/greenest-config?provider=${selectedProvider}`);
      const data = await res.json();
      setGreenestConfig(data);
    } catch (err) {
      console.error('Error fetching greenest config:', err);
    }
  };

  const fetchGreenestRegions = async () => {
    try {
      const res = await fetch(`${API_URL}/api/optimizer/region/greenest?provider=all&top_n=10`);
      const data = await res.json();
      setGreenestRegions(data.greenest_regions || []);
    } catch (err) {
      console.error('Error fetching greenest regions:', err);
    }
  };

  const getRecommendation = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/optimizer/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repository: selectedRepository,
          provider: selectedProvider,
          current_region: 'us-east-1',
          build_priority: 'normal',
          estimated_duration_minutes: 15,
          runner_type: 'ubuntu-latest',
          build_type: 'build'
        })
      });
      const data = await res.json();
      setRecommendation(data);
    } catch (err) {
      console.error('Error getting recommendation:', err);
    } finally {
      setLoading(false);
    }
  };

  const runComparison = async () => {
    setLoading(true);
    try {
      // Simulate baseline vs optimized runs for demo
      const res = await fetch(`${API_URL}/api/optimizer/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repository: selectedRepository,
          baseline_runs: [
            { energy_kwh: 0.12, co2_kg: 0.045, duration_minutes: 12, success: true },
            { energy_kwh: 0.10, co2_kg: 0.038, duration_minutes: 10, success: true },
            { energy_kwh: 0.11, co2_kg: 0.042, duration_minutes: 11, success: true },
            { energy_kwh: 0.13, co2_kg: 0.049, duration_minutes: 13, success: true },
            { energy_kwh: 0.09, co2_kg: 0.034, duration_minutes: 9, success: true },
          ],
          optimized_runs: [
            { energy_kwh: 0.08, co2_kg: 0.006, duration_minutes: 13, success: true },
            { energy_kwh: 0.07, co2_kg: 0.005, duration_minutes: 11, success: true },
            { energy_kwh: 0.085, co2_kg: 0.007, duration_minutes: 12, success: true },
            { energy_kwh: 0.09, co2_kg: 0.007, duration_minutes: 14, success: true },
            { energy_kwh: 0.075, co2_kg: 0.006, duration_minutes: 12, success: true },
          ]
        })
      });
      const data = await res.json();
      setComparisonResult(data);
    } catch (err) {
      console.error('Error running comparison:', err);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
      borderRadius: '1rem',
      padding: '1.5rem',
      marginBottom: '2rem',
      border: '2px solid #22c55e',
      boxShadow: '0 4px 6px -1px rgba(34, 197, 94, 0.2)'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '1rem'
    },
    title: {
      fontSize: '1.5rem',
      fontWeight: 700,
      color: '#166534',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    tabs: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '1rem',
      flexWrap: 'wrap'
    },
    tab: (active) => ({
      padding: '0.5rem 1rem',
      borderRadius: '0.5rem',
      border: 'none',
      cursor: 'pointer',
      fontWeight: 500,
      background: active ? '#22c55e' : 'white',
      color: active ? 'white' : '#166534',
      transition: 'all 0.2s'
    }),
    card: {
      background: 'white',
      borderRadius: '0.75rem',
      padding: '1rem',
      marginBottom: '1rem',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    },
    statGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '1rem'
    },
    stat: {
      textAlign: 'center',
      padding: '1rem',
      background: '#f0fdf4',
      borderRadius: '0.5rem'
    },
    statValue: {
      fontSize: '1.5rem',
      fontWeight: 700,
      color: '#166534'
    },
    statLabel: {
      fontSize: '0.75rem',
      color: '#6b7280',
      marginTop: '0.25rem'
    },
    button: {
      padding: '0.75rem 1.5rem',
      borderRadius: '0.5rem',
      border: 'none',
      cursor: 'pointer',
      fontWeight: 600,
      background: '#22c55e',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    select: {
      padding: '0.5rem 1rem',
      borderRadius: '0.5rem',
      border: '1px solid #d1d5db',
      fontSize: '0.875rem',
      background: 'white'
    },
    regionCard: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.75rem',
      background: '#f9fafb',
      borderRadius: '0.5rem',
      marginBottom: '0.5rem'
    },
    badge: (type) => ({
      padding: '0.25rem 0.5rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: 600,
      background: type === 'green' ? '#dcfce7' : type === 'warning' ? '#fef3c7' : '#fee2e2',
      color: type === 'green' ? '#166534' : type === 'warning' ? '#92400e' : '#991b1b'
    }),
    progressBar: {
      height: '8px',
      background: '#e5e7eb',
      borderRadius: '4px',
      overflow: 'hidden',
      marginTop: '0.5rem'
    },
    progressFill: (percent, color) => ({
      height: '100%',
      width: `${Math.min(percent, 100)}%`,
      background: color || '#22c55e',
      transition: 'width 0.3s ease'
    })
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.title}>
          <span>🌱</span>
          <span>CI/CD Optimizer</span>
          <span style={{
            fontSize: '0.75rem',
            background: '#22c55e',
            color: 'white',
            padding: '0.25rem 0.5rem',
            borderRadius: '9999px',
            marginLeft: '0.5rem'
          }}>NEW</span>
        </div>
        <select 
          value={selectedProvider} 
          onChange={(e) => setSelectedProvider(e.target.value)}
          style={styles.select}
        >
          <option value="aws">☁️ AWS</option>
          <option value="azure">🔷 Azure</option>
          <option value="gcp">🌐 GCP</option>
        </select>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button style={styles.tab(activeTab === 'overview')} onClick={() => setActiveTab('overview')}>
          📊 Overview
        </button>
        <button style={styles.tab(activeTab === 'regions')} onClick={() => setActiveTab('regions')}>
          🌍 Green Regions
        </button>
        <button style={styles.tab(activeTab === 'recommend')} onClick={() => setActiveTab('recommend')}>
          💡 Get Recommendation
        </button>
        <button style={styles.tab(activeTab === 'compare')} onClick={() => setActiveTab('compare')}>
          ⚖️ Eco vs Normal
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div>
          <div style={styles.card}>
            <h4 style={{margin: '0 0 1rem 0', color: '#166534'}}>🎯 Greenest Configuration for {selectedProvider.toUpperCase()}</h4>
            {greenestConfig ? (
              <>
                <div style={styles.statGrid}>
                  <div style={styles.stat}>
                    <div style={styles.statValue}>{greenestConfig.greenest_region?.region || 'N/A'}</div>
                    <div style={styles.statLabel}>Best Region</div>
                  </div>
                  <div style={styles.stat}>
                    <div style={styles.statValue}>{greenestConfig.greenest_region?.carbon_intensity_gco2_kwh || 0}</div>
                    <div style={styles.statLabel}>gCO₂/kWh</div>
                  </div>
                  <div style={styles.stat}>
                    <div style={{...styles.statValue, color: '#059669'}}>{greenestConfig.estimated_carbon_reduction_vs_default || '0%'}</div>
                    <div style={styles.statLabel}>Carbon Reduction</div>
                  </div>
                  <div style={styles.stat}>
                    <div style={styles.statValue}>{greenestConfig.configuration?.runner || 'ubuntu-latest'}</div>
                    <div style={styles.statLabel}>Recommended Runner</div>
                  </div>
                </div>
                <div style={{marginTop: '1rem', padding: '0.75rem', background: '#dcfce7', borderRadius: '0.5rem'}}>
                  <strong>💡 Tip:</strong> Run your builds in <strong>{greenestConfig.greenest_region?.region}</strong> during off-peak hours for maximum energy savings!
                </div>
              </>
            ) : (
              <p>Loading configuration...</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'regions' && (
        <div style={styles.card}>
          <h4 style={{margin: '0 0 1rem 0', color: '#166534'}}>🌍 Top 10 Greenest Cloud Regions</h4>
          {greenestRegions?.length > 0 ? (
            greenestRegions.map((region, idx) => (
              <div key={idx} style={styles.regionCard}>
                <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: idx < 3 ? '#22c55e' : '#e5e7eb',
                    color: idx < 3 ? 'white' : '#6b7280',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}>
                    {idx + 1}
                  </span>
                  <div>
                    <div style={{fontWeight: 600, color: '#1f2937'}}>{region.region}</div>
                    <div style={{fontSize: '0.75rem', color: '#6b7280'}}>{region.provider.toUpperCase()}</div>
                  </div>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                  <span style={{fontWeight: 600, color: '#166534'}}>{region.carbon_intensity_gco2_kwh} gCO₂/kWh</span>
                  {region.is_green_region && (
                    <span style={styles.badge('green')}>🌱 Green</span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p>Loading regions...</p>
          )}
        </div>
      )}

      {activeTab === 'recommend' && (
        <div style={styles.card}>
          <h4 style={{margin: '0 0 1rem 0', color: '#166534'}}>💡 Get Optimization Recommendation</h4>
          <p style={{color: '#6b7280', marginBottom: '1rem'}}>
            Analyze your build configuration and get personalized recommendations to reduce energy consumption.
          </p>
          <button 
            style={{...styles.button, opacity: loading ? 0.6 : 1}} 
            onClick={getRecommendation}
            disabled={loading}
          >
            {loading ? '🔄 Analyzing...' : '🔍 Analyze & Recommend'}
          </button>
          
          {recommendation && (
            <div style={{marginTop: '1.5rem'}}>
              {/* Score */}
              <div style={{marginBottom: '1rem'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span style={{fontWeight: 600}}>Optimization Score</span>
                  <span style={{
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    color: recommendation.optimization_score?.overall > 80 ? '#22c55e' : 
                           recommendation.optimization_score?.overall > 50 ? '#eab308' : '#ef4444'
                  }}>
                    {recommendation.optimization_score?.grade || 'N/A'} ({recommendation.optimization_score?.overall?.toFixed(1) || 0}%)
                  </span>
                </div>
                <div style={styles.progressBar}>
                  <div style={styles.progressFill(recommendation.optimization_score?.overall, 
                    recommendation.optimization_score?.overall > 80 ? '#22c55e' : 
                    recommendation.optimization_score?.overall > 50 ? '#eab308' : '#ef4444'
                  )} />
                </div>
              </div>

              {/* Potential Savings */}
              {recommendation.total_potential_savings && (
                <div style={{
                  padding: '1rem',
                  background: recommendation.total_potential_savings.total?.meets_10_percent_target ? '#dcfce7' : '#fef3c7',
                  borderRadius: '0.5rem',
                  marginBottom: '1rem'
                }}>
                  <div style={{fontWeight: 600, marginBottom: '0.5rem'}}>
                    {recommendation.total_potential_savings.total?.meets_10_percent_target ? '✅' : '⚠️'} Potential Savings
                  </div>
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem'}}>
                    <div>
                      <div style={{fontSize: '1.25rem', fontWeight: 700, color: '#166534'}}>
                        {recommendation.total_potential_savings.total?.savings_percent?.toFixed(1) || 0}%
                      </div>
                      <div style={{fontSize: '0.75rem', color: '#6b7280'}}>CO₂ Reduction</div>
                    </div>
                    <div>
                      <div style={{fontSize: '1.25rem', fontWeight: 700, color: '#166534'}}>
                        {(recommendation.total_potential_savings.total?.co2_savings_kg * 1000)?.toFixed(1) || 0}g
                      </div>
                      <div style={{fontSize: '0.75rem', color: '#6b7280'}}>CO₂ Saved per Build</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {recommendation.action_items?.length > 0 && (
                <div>
                  <div style={{fontWeight: 600, marginBottom: '0.5rem'}}>📋 Action Items:</div>
                  {recommendation.action_items.map((item, idx) => (
                    <div key={idx} style={{
                      padding: '0.75rem',
                      background: '#f9fafb',
                      borderRadius: '0.5rem',
                      marginBottom: '0.5rem',
                      borderLeft: `4px solid ${item.priority === 'high' ? '#ef4444' : item.priority === 'medium' ? '#eab308' : '#22c55e'}`
                    }}>
                      <div style={{fontWeight: 600}}>{item.action}</div>
                      <div style={{fontSize: '0.875rem', color: '#6b7280'}}>{item.details}</div>
                      <div style={{fontSize: '0.75rem', marginTop: '0.25rem'}}>
                        <span style={styles.badge(item.priority === 'high' ? 'warning' : 'green')}>
                          {item.impact}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'compare' && (
        <div style={styles.card}>
          <h4 style={{margin: '0 0 1rem 0', color: '#166534'}}>⚖️ Eco Mode vs Normal Mode Comparison</h4>
          <p style={{color: '#6b7280', marginBottom: '1rem'}}>
            Compare baseline (normal) runs with optimized (eco) runs to see the impact of green optimization.
          </p>
          <button 
            style={{...styles.button, opacity: loading ? 0.6 : 1}} 
            onClick={runComparison}
            disabled={loading}
          >
            {loading ? '🔄 Running Comparison...' : '▶️ Run Comparison'}
          </button>

          {comparisonResult && (
            <div style={{marginTop: '1.5rem'}}>
              {/* Summary Banner */}
              <div style={{
                padding: '1rem',
                background: comparisonResult.targets?.overall_success ? '#dcfce7' : '#fee2e2',
                borderRadius: '0.5rem',
                marginBottom: '1rem',
                textAlign: 'center'
              }}>
                <div style={{fontSize: '1.25rem', fontWeight: 700, color: comparisonResult.targets?.overall_success ? '#166534' : '#991b1b'}}>
                  {comparisonResult.targets?.overall_success ? '✅ Success! Target Met!' : '❌ Target Not Met'}
                </div>
                <div style={{fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem'}}>
                  {comparisonResult.summary}
                </div>
              </div>

              {/* Comparison Table */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                {/* Normal Mode */}
                <div style={{padding: '1rem', background: '#fef3c7', borderRadius: '0.5rem'}}>
                  <div style={{fontWeight: 600, marginBottom: '0.75rem', color: '#92400e'}}>
                    ⚡ Normal Mode (Baseline)
                  </div>
                  <div style={{fontSize: '0.875rem'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                      <span>Runs:</span>
                      <strong>{comparisonResult.baseline?.run_count || 0}</strong>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                      <span>Energy:</span>
                      <strong>{(comparisonResult.baseline?.total_energy_kwh * 1000)?.toFixed(1) || 0} Wh</strong>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                      <span>CO₂:</span>
                      <strong>{(comparisonResult.baseline?.total_co2_kg * 1000)?.toFixed(1) || 0}g</strong>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between'}}>
                      <span>Duration:</span>
                      <strong>{comparisonResult.baseline?.total_duration_minutes || 0} min</strong>
                    </div>
                  </div>
                </div>

                {/* Eco Mode */}
                <div style={{padding: '1rem', background: '#dcfce7', borderRadius: '0.5rem'}}>
                  <div style={{fontWeight: 600, marginBottom: '0.75rem', color: '#166534'}}>
                    🌱 Eco Mode (Optimized)
                  </div>
                  <div style={{fontSize: '0.875rem'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                      <span>Runs:</span>
                      <strong>{comparisonResult.optimized?.run_count || 0}</strong>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                      <span>Energy:</span>
                      <strong>{(comparisonResult.optimized?.total_energy_kwh * 1000)?.toFixed(1) || 0} Wh</strong>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                      <span>CO₂:</span>
                      <strong>{(comparisonResult.optimized?.total_co2_kg * 1000)?.toFixed(1) || 0}g</strong>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between'}}>
                      <span>Duration:</span>
                      <strong>{comparisonResult.optimized?.total_duration_minutes || 0} min</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Improvements */}
              {comparisonResult.improvements && (
                <div style={{marginTop: '1rem'}}>
                  <div style={{fontWeight: 600, marginBottom: '0.5rem'}}>📈 Improvements:</div>
                  <div style={styles.statGrid}>
                    <div style={{...styles.stat, background: '#dcfce7'}}>
                      <div style={{...styles.statValue, color: '#166534'}}>
                        ↓ {comparisonResult.improvements.energy_savings_percent?.toFixed(1) || 0}%
                      </div>
                      <div style={styles.statLabel}>Energy Reduction</div>
                    </div>
                    <div style={{...styles.stat, background: '#dcfce7'}}>
                      <div style={{...styles.statValue, color: '#166534'}}>
                        ↓ {comparisonResult.improvements.co2_savings_percent?.toFixed(1) || 0}%
                      </div>
                      <div style={styles.statLabel}>CO₂ Reduction</div>
                    </div>
                    <div style={{...styles.stat, background: comparisonResult.improvements.duration_change_percent > 10 ? '#fef3c7' : '#dcfce7'}}>
                      <div style={{...styles.statValue, color: comparisonResult.improvements.duration_change_percent > 10 ? '#92400e' : '#166534'}}>
                        {comparisonResult.improvements.duration_change_percent > 0 ? '↑' : '↓'} {Math.abs(comparisonResult.improvements.duration_change_percent)?.toFixed(1) || 0}%
                      </div>
                      <div style={styles.statLabel}>Duration Change</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default OptimizerPanel;
