/**
 * OnboardingService.js
 * Handles the creation of new organizations and initial setup.
 */
export const OnboardingService = {
  async createOrganization(orgData, adminUser, logoFile = null) {
    try {
      // 1. Create Organization
      const { data: org, error: orgError } = await supabase
        .from('organizations')
        .insert([{
          name: orgData.name,
          slug: orgData.slug,
          plan_id: orgData.planId
        }])
        .select()
        .single();

      if (orgError) throw orgError;

      // 2. Upload Logo if provided
      let logoUrl = null;
      if (logoFile) {
        const fileExt = logoFile.name.split('.').pop();
        const fileName = `${org.id}/logo.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('branding')
          .upload(fileName, logoFile);
        
        if (uploadError) console.error('Logo upload error:', uploadError);
        else {
          const { data: publicUrlData } = supabase.storage
            .from('branding')
            .getPublicUrl(fileName);
          logoUrl = publicUrlData.publicUrl;
        }
      }

      // 3. Create Admin Role for this Org
      const { data: role, error: roleError } = await supabase
        .from('roles')
        .insert([{
          organization_id: org.id,
          name: 'admin',
          permissions: ['*'] 
        }])
        .select()
        .single();

      if (roleError) throw roleError;

      // 4. Create Admin User Profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([{
          id: adminUser.id,
          email: adminUser.email,
          organization_id: org.id,
          role_id: role.id,
          name: orgData.adminName
        }]);

      if (profileError) throw profileError;

      // 5. Initialize Branding
      const { error: brandingError } = await supabase
        .from('branding')
        .insert([{
          organization_id: org.id,
          app_name: orgData.name,
          primary_color: orgData.primaryColor || '#2563eb',
          logo_url: logoUrl
        }]);

      if (brandingError) throw brandingError;

      // 6. Initialize Default Features
      await this.initializeFeatures(org.id, orgData.planId);

      // 7. Log Action
      await supabase.from('audit_logs').insert({
        organization_id: org.id,
        action: 'organization_created',
        entity_type: 'organization',
        entity_id: org.id,
        new_data: { name: orgData.name, slug: orgData.slug }
      });

      return { success: true, organization: org };
    } catch (err) {
      console.error('Onboarding Error:', err);
      return { success: false, error: err.message };
    }
  },

  async initializeFeatures(orgId, planId) {
    // Logic to enable features based on plan
    const defaultFeatures = ['dashboard', 'profiles'];
    if (planId === 'pro') {
      defaultFeatures.push('chat', 'payments', 'reports');
    }

    const featureInserts = defaultFeatures.map(f => ({
      organization_id: orgId,
      feature_id: f,
      is_enabled: true
    }));

    await supabase.from('organization_features').insert(featureInserts);
  }
};
