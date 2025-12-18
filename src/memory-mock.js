/**
 * Memory Mock - Simulates browser local storage for player data persistence
 * This is a mock implementation for testing without actual browser storage
 */

export class MemoryMock {
  constructor() {
    this.storage = new Map();
  }

  /**
   * Save player model to storage
   */
  savePlayerModel(playerModel) {
    const data = playerModel.toJSON();
    this.storage.set('playerModel', JSON.stringify(data));
    return true;
  }

  /**
   * Load player model from storage
   */
  loadPlayerModel() {
    const data = this.storage.get('playerModel');
    if (!data) {
      return null;
    }
    
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse player model:', e);
      return null;
    }
  }

  /**
   * Clear all stored data
   */
  clear() {
    this.storage.clear();
  }

  /**
   * Check if player data exists
   */
  hasPlayerData() {
    return this.storage.has('playerModel');
  }

  /**
   * Save game session data
   */
  saveSession(sessionData) {
    this.storage.set('currentSession', JSON.stringify(sessionData));
  }

  /**
   * Load game session data
   */
  loadSession() {
    const data = this.storage.get('currentSession');
    if (!data) {
      return null;
    }
    
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse session data:', e);
      return null;
    }
  }
}

/**
 * Browser Local Storage Adapter (for actual implementation)
 * Wraps browser localStorage with same interface as MemoryMock
 */
export class LocalStorageAdapter {
  constructor() {
    this.prefix = 'coredump_';
  }

  savePlayerModel(playerModel) {
    try {
      const data = playerModel.toJSON();
      localStorage.setItem(this.prefix + 'playerModel', JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Failed to save player model:', e);
      return false;
    }
  }

  loadPlayerModel() {
    try {
      const data = localStorage.getItem(this.prefix + 'playerModel');
      if (!data) {
        return null;
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load player model:', e);
      return null;
    }
  }

  clear() {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
    } catch (e) {
      console.error('Failed to clear storage:', e);
    }
  }

  hasPlayerData() {
    return localStorage.getItem(this.prefix + 'playerModel') !== null;
  }

  saveSession(sessionData) {
    try {
      localStorage.setItem(this.prefix + 'currentSession', JSON.stringify(sessionData));
    } catch (e) {
      console.error('Failed to save session:', e);
    }
  }

  loadSession() {
    try {
      const data = localStorage.getItem(this.prefix + 'currentSession');
      if (!data) {
        return null;
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load session:', e);
      return null;
    }
  }
}
