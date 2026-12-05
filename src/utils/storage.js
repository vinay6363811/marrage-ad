import { defaultMemories, initialCoupleProfile } from '../data/defaultMemories';

const STORAGE_KEY_MEMORIES = 'romantic_museum_memories_v1';
const STORAGE_KEY_PROFILE = 'romantic_museum_profile_v1';
const STORAGE_KEY_SETTINGS = 'romantic_museum_settings_v1';

export function getStoredMemories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MEMORIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to load stored memories, falling back to defaults:', err);
  }
  return defaultMemories;
}

export function saveStoredMemories(memories) {
  try {
    localStorage.setItem(STORAGE_KEY_MEMORIES, JSON.stringify(memories));
  } catch (err) {
    console.error('Failed to save memories to localStorage:', err);
  }
}

export function getStoredProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (raw) {
      return { ...initialCoupleProfile, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.warn('Failed to load couple profile:', err);
  }
  return initialCoupleProfile;
}

export function saveStoredProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save profile to localStorage:', err);
  }
}

export function resetAllToDefaults() {
  localStorage.removeItem(STORAGE_KEY_MEMORIES);
  localStorage.removeItem(STORAGE_KEY_PROFILE);
  return {
    memories: defaultMemories,
    profile: initialCoupleProfile
  };
}

export function exportBackupData() {
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    profile: getStoredProfile(),
    memories: getStoredMemories()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Our-Love-Story-Memories-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackupData(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.memories && Array.isArray(parsed.memories)) {
      saveStoredMemories(parsed.memories);
      if (parsed.profile) {
        saveStoredProfile(parsed.profile);
      }
      return { success: true, count: parsed.memories.length };
    }
    return { success: false, error: 'Invalid file format: missing memories array' };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
