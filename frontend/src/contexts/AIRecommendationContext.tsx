import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface AIRecommendation {
  menu_item_id: number;
  name: string;
  description?: string;
  price: number;
  category?: string;
  image_url?: string;
  score: number;
  confidence: number;
  reasoning: string;
  recommendation_type: string;
  meal_type?: string;
}

export interface AIRecommendationResponse {
  recommendations: AIRecommendation[];
  total_count: number;
  recommendation_types: string[];
}

export interface UserInteraction {
  menu_item_id: number;
  interaction_type: 'view' | 'order' | 'favorite' | 'rating';
  interaction_value?: number;
  context_data?: Record<string, any>;
}

interface AIRecommendationContextType {
  // Recommendations
  preferenceRecommendations: AIRecommendation[];
  timeBasedRecommendations: AIRecommendation[];
  comboRecommendations: AIRecommendation[];
  dietaryRecommendations: AIRecommendation[];
  calorieConsciousRecommendations: AIRecommendation[];
  weatherBasedRecommendations: AIRecommendation[];
  allRecommendations: AIRecommendation[];
  
  // Loading states
  isLoadingPreferences: boolean;
  isLoadingTimeBased: boolean;
  isLoadingCombos: boolean;
  isLoadingDietary: boolean;
  isLoadingCalorie: boolean;
  isLoadingWeather: boolean;
  isLoadingAll: boolean;
  
  // Error states
  preferencesError: string | null;
  timeBasedError: string | null;
  combosError: string | null;
  dietaryError: string | null;
  calorieError: string | null;
  weatherError: string | null;
  allError: string | null;
  
  // Actions
  fetchPreferenceRecommendations: (limit?: number) => Promise<void>;
  fetchTimeBasedRecommendations: (limit?: number) => Promise<void>;
  fetchComboRecommendations: (limit?: number) => Promise<void>;
  fetchDietaryRecommendations: (limit?: number, restrictions?: string[]) => Promise<void>;
  fetchCalorieConsciousRecommendations: (limit?: number, dailyGoal?: number) => Promise<void>;
  fetchWeatherBasedRecommendations: (limit?: number) => Promise<void>;
  fetchAllRecommendations: (preferenceLimit?: number, timeLimit?: number, comboLimit?: number, dietaryLimit?: number, calorieLimit?: number, dailyGoal?: number, weatherLimit?: number) => Promise<void>;
  saveInteraction: (interaction: UserInteraction) => Promise<void>;
  
  // User preferences
  userPreferences: Record<string, any> | null;
  fetchUserPreferences: () => Promise<void>;
  updateUserPreference: (type: string, value: string, weight?: number) => Promise<void>;
}

const AIRecommendationContext = createContext<AIRecommendationContextType | undefined>(undefined);

export function AIRecommendationProvider({ children }: { children: ReactNode }) {
  const [preferenceRecommendations, setPreferenceRecommendations] = useState<AIRecommendation[]>([]);
  const [timeBasedRecommendations, setTimeBasedRecommendations] = useState<AIRecommendation[]>([]);
  const [comboRecommendations, setComboRecommendations] = useState<AIRecommendation[]>([]);
  const [dietaryRecommendations, setDietaryRecommendations] = useState<AIRecommendation[]>([]);
  const [calorieConsciousRecommendations, setCalorieConsciousRecommendations] = useState<AIRecommendation[]>([]);
  const [weatherBasedRecommendations, setWeatherBasedRecommendations] = useState<AIRecommendation[]>([]);
  const [allRecommendations, setAllRecommendations] = useState<AIRecommendation[]>([]);
  
  const [isLoadingPreferences, setIsLoadingPreferences] = useState(false);
  const [isLoadingTimeBased, setIsLoadingTimeBased] = useState(false);
  const [isLoadingCombos, setIsLoadingCombos] = useState(false);
  const [isLoadingDietary, setIsLoadingDietary] = useState(false);
  const [isLoadingCalorie, setIsLoadingCalorie] = useState(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [timeBasedError, setTimeBasedError] = useState<string | null>(null);
  const [combosError, setCombosError] = useState<string | null>(null);
  const [dietaryError, setDietaryError] = useState<string | null>(null);
  const [calorieError, setCalorieError] = useState<string | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [allError, setAllError] = useState<string | null>(null);
  
  const [userPreferences, setUserPreferences] = useState<Record<string, any> | null>(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('canteen_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchPreferenceRecommendations = async (limit: number = 10) => {
    setIsLoadingPreferences(true);
    setPreferencesError(null);
    
    try {
      const response = await fetch(
        `http://localhost:8000/api/ai/recommendations/preferences?limit=${limit}`,
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: AIRecommendationResponse = await response.json();
      setPreferenceRecommendations(data.recommendations);
    } catch (error) {
      console.error('Error fetching preference recommendations:', error);
      setPreferencesError(error instanceof Error ? error.message : 'Failed to fetch recommendations');
    } finally {
      setIsLoadingPreferences(false);
    }
  };

  const fetchTimeBasedRecommendations = async (limit: number = 5) => {
    setIsLoadingTimeBased(true);
    setTimeBasedError(null);
    
    try {
      const response = await fetch(
        `http://localhost:8000/api/ai/recommendations/time-based?limit=${limit}`,
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: AIRecommendationResponse = await response.json();
      setTimeBasedRecommendations(data.recommendations);
    } catch (error) {
      console.error('Error fetching time-based recommendations:', error);
      setTimeBasedError(error instanceof Error ? error.message : 'Failed to fetch recommendations');
    } finally {
      setIsLoadingTimeBased(false);
    }
  };

  const fetchComboRecommendations = async (limit: number = 5) => {
    setIsLoadingCombos(true);
    setCombosError(null);
    
    try {
      const response = await fetch(
        `http://localhost:8000/api/ai/recommendations/combo?limit=${limit}`,
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: AIRecommendationResponse = await response.json();
      setComboRecommendations(data.recommendations);
    } catch (error) {
      console.error('Error fetching combo recommendations:', error);
      setCombosError(error instanceof Error ? error.message : 'Failed to fetch recommendations');
    } finally {
      setIsLoadingCombos(false);
    }
  };

  const fetchDietaryRecommendations = async (limit: number = 5, restrictions?: string[]) => {
    setIsLoadingDietary(true);
    setDietaryError(null);
    
    try {
      const params = new URLSearchParams({ limit: limit.toString() });
      if (restrictions && restrictions.length > 0) {
        params.append('dietary_restrictions', restrictions.join(','));
      }
      
      const response = await fetch(
        `http://localhost:8000/api/ai/recommendations/dietary?${params}`,
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: AIRecommendationResponse = await response.json();
      setDietaryRecommendations(data.recommendations);
    } catch (error) {
      console.error('Error fetching dietary recommendations:', error);
      setDietaryError(error instanceof Error ? error.message : 'Failed to fetch recommendations');
    } finally {
      setIsLoadingDietary(false);
    }
  };

  const fetchCalorieConsciousRecommendations = async (limit: number = 5, dailyGoal: number = 2000) => {
    setIsLoadingCalorie(true);
    setCalorieError(null);
    
    try {
      const response = await fetch(
        `http://localhost:8000/api/ai/recommendations/calorie-conscious?limit=${limit}&daily_calorie_goal=${dailyGoal}`,
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: AIRecommendationResponse = await response.json();
      setCalorieConsciousRecommendations(data.recommendations);
    } catch (error) {
      console.error('Error fetching calorie-conscious recommendations:', error);
      setCalorieError(error instanceof Error ? error.message : 'Failed to fetch recommendations');
    } finally {
      setIsLoadingCalorie(false);
    }
  };

  const fetchWeatherBasedRecommendations = async (limit: number = 5) => {
    setIsLoadingWeather(true);
    setWeatherError(null);
    
    try {
      const response = await fetch(
        `http://localhost:8000/api/ai/recommendations/weather-based?limit=${limit}`,
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: AIRecommendationResponse = await response.json();
      setWeatherBasedRecommendations(data.recommendations);
    } catch (error) {
      console.error('Error fetching weather-based recommendations:', error);
      setWeatherError(error instanceof Error ? error.message : 'Failed to fetch recommendations');
    } finally {
      setIsLoadingWeather(false);
    }
  };

  const fetchAllRecommendations = async (preferenceLimit: number = 2, timeLimit: number = 2, comboLimit: number = 2, dietaryLimit: number = 2, calorieLimit: number = 2, dailyGoal: number = 2000, weatherLimit: number = 2) => {
    setIsLoadingAll(true);
    setAllError(null);
    
    try {
      const response = await fetch(
        `http://localhost:8000/api/ai/recommendations/all?preference_limit=${preferenceLimit}&time_limit=${timeLimit}&combo_limit=${comboLimit}&dietary_limit=${dietaryLimit}&calorie_limit=${calorieLimit}&daily_calorie_goal=${dailyGoal}`,
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: AIRecommendationResponse = await response.json();
      setAllRecommendations(data.recommendations);
    } catch (error) {
      console.error('Error fetching all recommendations:', error);
      setAllError(error instanceof Error ? error.message : 'Failed to fetch recommendations');
    } finally {
      setIsLoadingAll(false);
    }
  };

  const saveInteraction = async (interaction: UserInteraction) => {
    try {
      const response = await fetch(
        'http://localhost:8000/api/ai/interactions',
        {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(interaction)
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error saving interaction:', error);
      throw error;
    }
  };

  const fetchUserPreferences = async () => {
    try {
      const response = await fetch(
        'http://localhost:8000/api/ai/preferences',
        {
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setUserPreferences(data);
    } catch (error) {
      console.error('Error fetching user preferences:', error);
    }
  };

  const updateUserPreference = async (type: string, value: string, weight: number = 1.0) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/ai/preferences?preference_type=${type}&preference_value=${value}&weight=${weight}`,
        {
          method: 'POST',
          headers: getAuthHeaders()
        }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Refresh preferences after update
      await fetchUserPreferences();
      return await response.json();
    } catch (error) {
      console.error('Error updating user preference:', error);
      throw error;
    }
  };

  // Auto-fetch recommendations on mount
  useEffect(() => {
    fetchAllRecommendations();
    fetchUserPreferences();
  }, []);

  const value: AIRecommendationContextType = {
    // Recommendations
    preferenceRecommendations,
    timeBasedRecommendations,
    comboRecommendations,
    dietaryRecommendations,
    calorieConsciousRecommendations,
    weatherBasedRecommendations,
    allRecommendations,
    
    // Loading states
    isLoadingPreferences,
    isLoadingTimeBased,
    isLoadingCombos,
    isLoadingDietary,
    isLoadingCalorie,
    isLoadingWeather,
    isLoadingAll,
    
    // Error states
    preferencesError,
    timeBasedError,
    combosError,
    dietaryError,
    calorieError,
    weatherError,
    allError,
    
    // Actions
    fetchPreferenceRecommendations,
    fetchTimeBasedRecommendations,
    fetchComboRecommendations,
    fetchDietaryRecommendations,
    fetchCalorieConsciousRecommendations,
    fetchWeatherBasedRecommendations,
    fetchAllRecommendations,
    saveInteraction,
    
    // User preferences
    userPreferences,
    fetchUserPreferences,
    updateUserPreference,
  };

  return (
    <AIRecommendationContext.Provider value={value}>
      {children}
    </AIRecommendationContext.Provider>
  );
}

export function useAIRecommendations() {
  const context = useContext(AIRecommendationContext);
  if (context === undefined) {
    throw new Error('useAIRecommendations must be used within an AIRecommendationProvider');
  }
  return context;
}
