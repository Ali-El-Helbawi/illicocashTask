// src/store/slices/transactionsSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Language, Transaction } from '../../types';

interface SettingsState {
  language: Language;
}

const initialState: SettingsState = {
  language: 'en',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    toggleLanguage(state) {
      state.language = state.language === 'en' ? 'ar' : 'en';
    },
  },
});

export const { toggleLanguage } = settingsSlice.actions;
export default settingsSlice.reducer;
