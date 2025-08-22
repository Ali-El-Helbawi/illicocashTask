// src/store/rootReducer.ts
import { combineReducers } from '@reduxjs/toolkit';
import transactionsReducer from './slices/transactionsSlice';
import settingsReducer from './slices/settings';

const rootReducer = combineReducers({
  transactions: transactionsReducer,
  settings: settingsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
