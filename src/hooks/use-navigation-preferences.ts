"use client";

import { useState, useEffect } from 'react';

interface NavigationPreferences {
  sidebarCollapsed: boolean;
  favoriteViews: string[];
  recentViews: string[];
  searchHistory: string[];
}

const DEFAULT_PREFERENCES: NavigationPreferences = {
  sidebarCollapsed: false,
  favoriteViews: [],
  recentViews: [],
  searchHistory: []
};

const STORAGE_KEY = 'neura-tradic-navigation-preferences';

export function useNavigationPreferences() {
  const [preferences, setPreferences] = useState<NavigationPreferences>(DEFAULT_PREFERENCES);

  // Load preferences from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setPreferences({ ...DEFAULT_PREFERENCES, ...parsed });
      }
    } catch (error) {
      console.warn('Failed to load navigation preferences:', error);
    }
  }, []);

  // Save preferences to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.warn('Failed to save navigation preferences:', error);
    }
  }, [preferences]);

  const updatePreferences = (updates: Partial<NavigationPreferences>) => {
    setPreferences(prev => ({ ...prev, ...updates }));
  };

  const setSidebarCollapsed = (collapsed: boolean) => {
    updatePreferences({ sidebarCollapsed: collapsed });
  };

  const addToRecentViews = (view: string) => {
    setPreferences(prev => {
      const recentViews = [view, ...prev.recentViews.filter(v => v !== view)].slice(0, 10);
      return { ...prev, recentViews };
    });
  };

  const toggleFavorite = (view: string) => {
    setPreferences(prev => {
      const favoriteViews = prev.favoriteViews.includes(view)
        ? prev.favoriteViews.filter(v => v !== view)
        : [...prev.favoriteViews, view];
      return { ...prev, favoriteViews };
    });
  };

  const addToSearchHistory = (query: string) => {
    if (!query.trim()) return;
    
    setPreferences(prev => {
      const searchHistory = [query, ...prev.searchHistory.filter(q => q !== query)].slice(0, 10);
      return { ...prev, searchHistory };
    });
  };

  const clearSearchHistory = () => {
    updatePreferences({ searchHistory: [] });
  };

  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
  };

  return {
    preferences,
    setSidebarCollapsed,
    addToRecentViews,
    toggleFavorite,
    addToSearchHistory,
    clearSearchHistory,
    resetPreferences,
    updatePreferences
  };
}
