/**
 * BrandingService.js
 * Manages dynamic branding for each organization.
 */
export const BrandingService = {
  async loadBranding(organizationId) {
    try {
      const { data: branding, error } = await supabase
        .from('branding')
        .select('*')
        .eq('organization_id', organizationId)
        .single();

      if (error) throw error;

      if (branding) {
        this.applyBranding(branding);
        return branding;
      }
    } catch (err) {
      console.error('Error loading branding:', err);
      return null;
    }
  },

  applyBranding(config) {
    const root = document.documentElement;
    
    // Apply CSS Variables for Tailwind (configured in tailwind.config.js)
    if (config.primary_color) {
      root.style.setProperty('--color-primary', config.primary_color);
    }
    if (config.secondary_color) {
      root.style.setProperty('--color-secondary', config.secondary_color);
    }
    
    // Update Document metadata
    if (config.app_name) {
      document.title = config.app_name;
    }
    
    // Update Favicon
    if (config.favicon_url) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = config.favicon_url;
    }

    // Apply custom fonts if needed
    if (config.font_family) {
      root.style.setProperty('--font-family', config.font_family);
    }

    console.log(`Branding applied for: ${config.app_name}`);
  }
};
