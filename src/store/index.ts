// src/store/index.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  PersistedState,
} from 'redux-persist';
import rootReducer, { RootState } from './rootReducer';
import { migrations, PERSIST_VERSION } from './migrations';

// Persist config
const persistConfig = {
  key: 'root',
  version: PERSIST_VERSION,
  storage: AsyncStorage,
  // Only persist what you need. Example:
  whitelist: ['transactions', 'settings'] as string[],
  // blacklist: ['someEphemeralUiSlice'],
};

const persistedReducer = persistReducer<ReturnType<typeof rootReducer>>(
  persistConfig,
  rootReducer,
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefault =>
    getDefault({
      // Ignore non-serializable checks for redux-persist internal actions
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        // If you store Dates or other non-serializable values, customize here
      },
      // immutableCheck can be expensive in large lists; keep for dev
    }),
  devTools: __DEV__,
});

// Persistor for PersistGate
export const persistor = persistStore(store);

// Types
export type AppStore = typeof store;
export type AppDispatch = typeof store.dispatch;
export type AppState = RootState;
