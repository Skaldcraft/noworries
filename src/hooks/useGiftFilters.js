import { useState, useEffect } from 'react';

export function useGiftFilters(initialValues = {}) {
  const [tier, setTier] = useState(initialValues.tier || 'all');
  const [budget, setBudget] = useState(initialValues.budget || 'all');
  const [profileId, setProfileId] = useState(initialValues.profileId || 'all');
  const [searchQuery, setSearchQuery] = useState(initialValues.searchQuery || '');

  useEffect(() => {
    setTier(initialValues.tier || 'all');
    setBudget(initialValues.budget || 'all');
    setProfileId(initialValues.profileId || 'all');
    setSearchQuery(initialValues.searchQuery || '');
  }, [initialValues.tier, initialValues.budget, initialValues.profileId, initialValues.searchQuery]);

  return {
    tier,
    budget,
    profileId,
    searchQuery,
    setTier,
    setBudget,
    setProfileId,
    setSearchQuery,
  };
}
