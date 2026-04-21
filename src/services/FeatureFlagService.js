/**
 * FeatureFlagService.js
 * Manages feature activation per organization.
 */
export const FeatureFlagService = {
  features: {},

  async loadFeatures(organizationId) {
    try {
      const { data, error } = await supabase
        .from('organization_features')
        .select('feature_id, is_enabled, settings')
        .eq('organization_id', organizationId);

      if (error) throw error;

      // Convert array to object for O(1) lookup
      this.features = data.reduce((acc, curr) => {
        acc[curr.feature_id] = {
          enabled: curr.is_enabled,
          settings: curr.settings
        };
        return acc;
      }, {});

      return this.features;
    } catch (err) {
      console.error('Error loading feature flags:', err);
      return {};
    }
  },

  isEnabled(featureId) {
    return this.features[featureId]?.enabled || false;
  },

  getSettings(featureId) {
    return this.features[featureId]?.settings || {};
  }
};
