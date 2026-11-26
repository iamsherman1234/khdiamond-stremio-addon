"use strict";

class SimpleCache {
  constructor(defaultTtlSeconds = 3600, maxEntries = 256) {
    this.store = new Map();
    this.defaultTtlMs = Number.isFinite(defaultTtlSeconds) && defaultTtlSeconds > 0 ? defaultTtlSeconds * 1000 : 3600000;
    this.maxEntries = Number.isSafeInteger(maxEntries) && maxEntries > 0 ? maxEntries : 256;
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  set(key, value, ttlSeconds) {
    const ttlMs = Number.isFinite(ttlSeconds) && ttlSeconds > 0 ? ttlSeconds * 1000 : this.defaultTtlMs;
    for (const [k, entry] of this.store) if (Date.now() >= entry.expiresAt) this.store.delete(k);
    this.store.delete(key);
    while (this.store.size >= this.maxEntries) this.store.delete(this.store.keys().next().value);
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  has(key) {
    return this.get(key) !== null;
  }

  delete(key) {
    return this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }
}

module.exports = { SimpleCache };
