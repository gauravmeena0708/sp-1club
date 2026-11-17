/**
 * NyotaBahi (न्योता-बही) — Ceremonial Gift Ledger Store.
 * 
 * Implements Section 4.5 requirements:
 * 1. Idempotent imports with stable record IDs.
 * 2. Independent duplicate detection (flags matching gifts for user review instead of deleting).
 * 3. Versioned schema export/import.
 * 4. Integer paise amounts.
 */

import { rupeesToPaise, paiseToRupees } from './byaj_calc.js';
import { scoreMatch } from './phonetic.js';

export const SCHEMA_VERSION = 1;

/**
 * Creates an isolated in-memory or localStorage-backed Nyota Store.
 */
export class NyotaStore {
  constructor(storageAdapter = null) {
    this.storage = storageAdapter;
    this.events = [];
    this.gifts = [];
    this.deviceId = 'dev_' + Math.random().toString(36).substring(2, 9);
    this.loadFromStorage();
  }

  loadFromStorage() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem('nyota_bahi_data');
      if (raw) {
        const data = JSON.parse(raw);
        if (data.events) this.events = data.events;
        if (data.gifts) this.gifts = data.gifts;
      }
    } catch (e) {
      console.warn('Failed to load Nyota data from storage:', e);
    }
  }

  saveToStorage() {
    if (!this.storage) return;
    try {
      this.storage.setItem('nyota_bahi_data', JSON.stringify({
        events: this.events,
        gifts: this.gifts
      }));
    } catch (e) {
      console.warn('Failed to save Nyota data to storage:', e);
    }
  }

  createEvent({ name, date = '' }) {
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('Event name is required.');
    }
    const id = 'evt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const now = new Date().toISOString();
    const event = {
      id,
      name: name.trim(),
      date: date || now.split('T')[0],
      createdAt: now,
      updatedAt: now
    };
    this.events.push(event);
    this.saveToStorage();
    return event;
  }

  addGift({ eventId, name, relative = '', village = '', amountRupees, notes = '' }) {
    const event = this.events.find(e => e.id === eventId);
    if (!event) {
      throw new Error(`Event ${eventId} not found.`);
    }
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('Guest name is required.');
    }
    const amountPaise = rupeesToPaise(amountRupees);
    if (amountPaise <= 0) {
      throw new Error('Gift amount must be positive.');
    }

    const id = 'gft_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const now = new Date().toISOString();

    const gift = {
      id,
      eventId,
      name: name.trim(),
      relative: (relative || '').trim(),
      village: (village || '').trim(),
      amountPaise,
      notes: (notes || '').trim(),
      createdAt: now,
      updatedAt: now,
      deviceId: this.deviceId
    };

    this.gifts.push(gift);
    this.saveToStorage();
    return gift;
  }

  getGiftsForEvent(eventId) {
    return this.gifts.filter(g => g.eventId === eventId);
  }

  getEventSummary(eventId) {
    const eventGifts = this.getGiftsForEvent(eventId);
    const totalPaise = eventGifts.reduce((sum, g) => sum + g.amountPaise, 0);
    return {
      count: eventGifts.length,
      totalPaise,
      totalRupees: paiseToRupees(totalPaise)
    };
  }

  /**
   * Searches gifts in an event using multi-field phonetic matching.
   */
  searchGifts(eventId, query) {
    const list = this.getGiftsForEvent(eventId);
    if (!query || query.trim().length === 0) {
      return list;
    }

    const q = query.trim();
    const scored = [];

    for (const gift of list) {
      // Score against name, relative, and village
      const nameScore = scoreMatch(q, gift.name);
      const relativeScore = scoreMatch(q, gift.relative);
      const villageScore = scoreMatch(q, gift.village);

      const maxScore = Math.max(nameScore, relativeScore, villageScore);
      if (maxScore > 0) {
        scored.push({ gift, score: maxScore });
      }
    }

    // Rank descending by score
    scored.sort((a, b) => b.score - a.score);
    return scored.map(s => s.gift);
  }

  /**
   * Versioned JSON export for backup.
   */
  exportJson() {
    return {
      appName: 'NyotaBahi',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      events: this.events,
      gifts: this.gifts
    };
  }

  /**
   * Idempotent import with potential duplicate detection.
   */
  importJson(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid import data format.');
    }
    if (data.appName !== 'NyotaBahi') {
      throw new Error('Import data is not a NyotaBahi backup.');
    }
    if (data.schemaVersion !== SCHEMA_VERSION) {
      throw new Error(`Unsupported schema version: ${data.schemaVersion}`);
    }

    let importedEventsCount = 0;
    let importedGiftsCount = 0;
    const potentialDuplicates = [];

    // 1. Merge Events idempotently
    if (Array.isArray(data.events)) {
      for (const incEvt of data.events) {
        const existingIdx = this.events.findIndex(e => e.id === incEvt.id);
        if (existingIdx === -1) {
          this.events.push(incEvt);
          importedEventsCount++;
        } else {
          // Update if incoming is newer
          if (new Date(incEvt.updatedAt) > new Date(this.events[existingIdx].updatedAt)) {
            this.events[existingIdx] = incEvt;
          }
        }
      }
    }

    // 2. Merge Gifts idempotently & detect independently entered duplicates
    if (Array.isArray(data.gifts)) {
      for (const incGift of data.gifts) {
        const existingIdx = this.gifts.findIndex(g => g.id === incGift.id);

        if (existingIdx !== -1) {
          // Stable ID match: strictly idempotent
          if (new Date(incGift.updatedAt) > new Date(this.gifts[existingIdx].updatedAt)) {
            this.gifts[existingIdx] = incGift;
          }
        } else {
          // Check for independently entered potential duplicate
          const potentialDup = this.gifts.find(g =>
            g.eventId === incGift.eventId &&
            g.name.trim().toLowerCase() === incGift.name.trim().toLowerCase() &&
            g.village.trim().toLowerCase() === incGift.village.trim().toLowerCase() &&
            g.amountPaise === incGift.amountPaise
          );

          if (potentialDup) {
            potentialDuplicates.push({
              existing: potentialDup,
              incoming: incGift,
              reason: 'MATCHING_NAME_VILLAGE_AMOUNT'
            });
          }

          // Insert incoming gift without destructive overwrite
          this.gifts.push(incGift);
          importedGiftsCount++;
        }
      }
    }

    this.saveToStorage();

    return {
      success: true,
      importedEventsCount,
      importedGiftsCount,
      potentialDuplicates
    };
  }

  /**
   * Generates a clean plaintext WhatsApp-shareable receipt table.
   */
  exportShareableText(eventId) {
    const event = this.events.find(e => e.id === eventId);
    if (!event) return '';

    const gifts = this.getGiftsForEvent(eventId);
    const summary = this.getEventSummary(eventId);

    let text = `*न्योता-बही (NyotaBahi) हिसाब पर्ची*\n`;
    text += `अवसर / कार्यक्रम: ${event.name}\n`;
    text += `दिनांक: ${event.date}\n`;
    text += `कुल प्रविष्टियां: ${summary.count} • कुल न्योता: ${summary.totalRupees}\n`;
    text += `------------------------------------\n`;

    gifts.forEach((g, idx) => {
      text += `${idx + 1}. ${g.name}`;
      if (g.relative) text += ` (पिता/पति: ${g.relative})`;
      if (g.village) text += `, ${g.village}`;
      text += ` — ${paiseToRupees(g.amountPaise)}\n`;
    });

    text += `------------------------------------\n`;
    text += `(₹1 Club • ऑफ़लाइन न्योता-बही)\n`;
    return text;
  }
}
