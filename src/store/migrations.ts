// src/store/migrations.ts
import type { PersistedState } from 'redux-persist';

export const PERSIST_VERSION = 1;

export const migrations: {
  [key: number]: (state: PersistedState) => PersistedState;
} = {
  // If you bump version to 2 later, add transformation here.
  1: state => {
    // Example: ensure objects exist
    return state;
  },
};
