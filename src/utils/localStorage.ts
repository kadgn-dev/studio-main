/**
 * Safe localStorage utility for Next.js SSR compatibility
 * 
 * This utility provides safe access to localStorage that works
 * in both server-side rendering and client-side environments.
 */

export class SafeLocalStorage {
  /**
   * Safely get an item from localStorage
   */
  static getItem(key: string): string | null {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return null;
    }
    
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn(`Failed to get localStorage item '${key}':`, error);
      return null;
    }
  }

  /**
   * Safely set an item in localStorage
   */
  static setItem(key: string, value: string): boolean {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return false;
    }
    
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn(`Failed to set localStorage item '${key}':`, error);
      return false;
    }
  }

  /**
   * Safely remove an item from localStorage
   */
  static removeItem(key: string): boolean {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return false;
    }
    
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.warn(`Failed to remove localStorage item '${key}':`, error);
      return false;
    }
  }

  /**
   * Safely get and parse JSON from localStorage
   */
  static getJSON<T>(key: string): T | null {
    const item = this.getItem(key);
    if (!item) {
      return null;
    }
    
    try {
      return JSON.parse(item) as T;
    } catch (error) {
      console.warn(`Failed to parse JSON from localStorage item '${key}':`, error);
      return null;
    }
  }

  /**
   * Safely set JSON in localStorage
   */
  static setJSON<T>(key: string, value: T): boolean {
    try {
      const jsonString = JSON.stringify(value);
      return this.setItem(key, jsonString);
    } catch (error) {
      console.warn(`Failed to stringify JSON for localStorage item '${key}':`, error);
      return false;
    }
  }

  /**
   * Check if localStorage is available
   */
  static isAvailable(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }
}

// Export default instance for convenience
export default SafeLocalStorage;
