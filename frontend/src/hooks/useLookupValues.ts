import { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from '../config';
import { getToken } from '../services/auth';

export interface LookupValue {
  id: number;
  category: string;
  value: string;
  display_name?: string;
  description?: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface LookupCategories {
  industry: LookupValue[];
  vertical: LookupValue[];
  solution: LookupValue[];
  stage: LookupValue[];
  priority: LookupValue[];
  source: LookupValue[];
}

export const useLookupValues = () => {
  const [lookupValues, setLookupValues] = useState<LookupCategories | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLookupValues = async () => {
      try {
        setLoading(true);
        const token = getToken();
        const response = await axios.get<LookupCategories>(apiUrl('/sales/lookup'), {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        setLookupValues(response.data);
        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch lookup values:', err);
        setError('Failed to fetch dropdown options');
      } finally {
        setLoading(false);
      }
    };

    fetchLookupValues();
  }, []);

  // Helper functions to get specific categories
  const getIndustryOptions = () => lookupValues?.industry || [];
  const getVerticalOptions = () => lookupValues?.vertical || [];
  const getSolutionOptions = () => lookupValues?.solution || [];
  const getStageOptions = () => lookupValues?.stage || [];
  const getPriorityOptions = () => lookupValues?.priority || [];
  const getSourceOptions = () => lookupValues?.source || [];

  // Function to refresh lookup values
  const refreshLookupValues = async () => {
    try {
      setLoading(true);
      const token = getToken();
      const response = await axios.get<LookupCategories>(apiUrl('/sales/lookup'), {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      setLookupValues(response.data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to refresh lookup values:', err);
      setError('Failed to refresh dropdown options');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get display value (display_name if available, otherwise value)
  const getDisplayValue = (item: LookupValue) => item.display_name || item.value;

  return {
    lookupValues,
    loading,
    error,
    getIndustryOptions,
    getVerticalOptions,
    getSolutionOptions,
    getStageOptions,
    getPriorityOptions,
    getSourceOptions,
    getDisplayValue,
    refreshLookupValues
  };
};
