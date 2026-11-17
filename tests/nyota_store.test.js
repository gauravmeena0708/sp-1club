import test from 'node:test';
import assert from 'node:assert/strict';
import { NyotaStore, SCHEMA_VERSION } from '../src/core/nyota_store.js';

test('NyotaStore: event creation and gift logging in integer paise', () => {
  const store = new NyotaStore();
  const event = store.createEvent({ name: 'पूजा का विवाह', date: '2026-02-15' });

  assert.ok(event.id.startsWith('evt_'));
  assert.equal(event.name, 'पूजा का विवाह');

  const gift1 = store.addGift({
    eventId: event.id,
    name: 'रामदयाल जी',
    relative: 'किशन लाल',
    village: 'गंगापुर सिटी',
    amountRupees: 501
  });

  const gift2 = store.addGift({
    eventId: event.id,
    name: 'सुरेश कुमार',
    relative: 'रामगोपाल',
    village: 'सवाई माधोपुर',
    amountRupees: 1100
  });

  assert.equal(gift1.amountPaise, 50100);
  assert.equal(gift2.amountPaise, 110000);

  const summary = store.getEventSummary(event.id);
  assert.equal(summary.count, 2);
  assert.equal(summary.totalPaise, 160100);
  assert.equal(summary.totalRupees, '₹1,601.00');
});

test('NyotaStore: phonetic & multi-field search across guests', () => {
  const store = new NyotaStore();
  const event = store.createEvent({ name: 'विवाह 2026' });

  store.addGift({
    eventId: event.id,
    name: 'गौरव रामदयाल',
    village: 'गंगापुर',
    amountRupees: 501
  });

  store.addGift({
    eventId: event.id,
    name: 'महेश कुमार',
    village: 'जयपुर',
    amountRupees: 251
  });

  // Search in English "Gaurav" matches Hindi "गौरव रामदयाल"
  const search1 = store.searchGifts(event.id, 'Gaurav');
  assert.equal(search1.length, 1);
  assert.equal(search1[0].name, 'गौरव रामदयाल');

  // Search by village
  const search2 = store.searchGifts(event.id, 'जयपुर');
  assert.equal(search2.length, 1);
  assert.equal(search2[0].name, 'महेश कुमार');
});

test('NyotaStore: idempotent import with stable record IDs', () => {
  const storeA = new NyotaStore();
  const event = storeA.createEvent({ name: 'भात उत्सव' });
  storeA.addGift({ eventId: event.id, name: 'दिनेश जी', amountRupees: 2100 });

  const backup = storeA.exportJson();
  assert.equal(backup.appName, 'NyotaBahi');
  assert.equal(backup.schemaVersion, SCHEMA_VERSION);

  // Store B imports backup
  const storeB = new NyotaStore();
  const import1 = storeB.importJson(backup);
  assert.equal(import1.importedEventsCount, 1);
  assert.equal(import1.importedGiftsCount, 1);
  assert.equal(storeB.getGiftsForEvent(event.id).length, 1);

  // Re-importing the exact same backup is strictly IDEMPOTENT (no duplicates added)
  const import2 = storeB.importJson(backup);
  assert.equal(import2.importedEventsCount, 0);
  assert.equal(import2.importedGiftsCount, 0);
  assert.equal(storeB.getGiftsForEvent(event.id).length, 1);
});

test('NyotaStore: detects independently entered potential duplicates across devices (Section 4.5)', () => {
  const store = new NyotaStore();
  const event = store.createEvent({ name: 'सगाई' });

  // Gift 1 entered locally on Device 1
  store.addGift({
    eventId: event.id,
    name: 'कमलेश मीणा',
    village: 'वजीरपुर',
    amountRupees: 501
  });

  // Device 2 independently entered the same guest with its own generated ID
  const incomingData = {
    appName: 'NyotaBahi',
    schemaVersion: 1,
    events: [event],
    gifts: [
      {
        id: 'gft_independent_device2_uuid',
        eventId: event.id,
        name: 'कमलेश मीणा',
        village: 'वजीरपुर',
        amountPaise: 50100,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
  };

  const importResult = store.importJson(incomingData);
  assert.equal(importResult.potentialDuplicates.length, 1);
  assert.equal(importResult.potentialDuplicates[0].reason, 'MATCHING_NAME_VILLAGE_AMOUNT');
  // Both records are safely preserved without silent deletion
  assert.equal(store.getGiftsForEvent(event.id).length, 2);
});

test('NyotaStore: exportShareableText formats clean WhatsApp statement', () => {
  const store = new NyotaStore();
  const event = store.createEvent({ name: 'शादी', date: '2026-03-10' });
  store.addGift({
    eventId: event.id,
    name: 'हरिप्रसाद',
    village: 'दौसा',
    amountRupees: 1100
  });

  const receipt = store.exportShareableText(event.id);
  assert.ok(receipt.includes('*न्योता-बही (NyotaBahi) हिसाब पर्ची*'));
  assert.ok(receipt.includes('शादी'));
  assert.ok(receipt.includes('हरिप्रसाद'));
  assert.ok(receipt.includes('₹1,100.00'));
});
