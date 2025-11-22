/**
 * Local Storage Service
 * Stores reading secrets securely in browser localStorage
 */

export interface ReadingData {
  readingId: number;
  randomness: string;
  userSecret: string;
  commitment: string;
  spreadType: number;
  timestamp: number;
  cipherText?: string;
  cards?: number[];
}

const STORAGE_KEY = 'tarot_readings';

export class StorageService {
  /**
   * Save reading data
   */
  static saveReading(data: ReadingData): void {
    const readings = this.getAllReadings();
    readings.push(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readings));
    console.log('💾 Reading saved to localStorage:', data.readingId);
  }

  /**
   * Get reading by ID
   */
  static getReading(readingId: number): ReadingData | null {
    const readings = this.getAllReadings();
    return readings.find(r => r.readingId === readingId) || null;
  }

  /**
   * Get all readings
   */
  static getAllReadings(): ReadingData[] {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];

    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  /**
   * Update reading with cipher text and cards
   */
  static updateReading(readingId: number, updates: Partial<ReadingData>): void {
    const readings = this.getAllReadings();
    const index = readings.findIndex(r => r.readingId === readingId);

    if (index !== -1) {
      readings[index] = { ...readings[index], ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readings));
      console.log('💾 Reading updated:', readingId);
    }
  }

  /**
   * Clear all readings
   */
  static clearAll(): void {
    localStorage.removeItem(STORAGE_KEY);
    console.log('🗑️ All readings cleared');
  }

  /**
   * Get last reading
   */
  static getLastReading(): ReadingData | null {
    const readings = this.getAllReadings();
    return readings.length > 0 ? readings[readings.length - 1] : null;
  }
}
