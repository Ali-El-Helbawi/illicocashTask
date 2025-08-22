// src/store/slices/transactionsSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Transaction } from '../../types';

interface TransactionsState {
  transactions: Transaction[];
  page: number;
  // non‑persistent UI state can live here but we’ll blacklist it later if needed
}

const initialState: TransactionsState = {
  transactions: [],
  page: 1,
};

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setTransactions(state, action: PayloadAction<Transaction[]>) {
      state.transactions = action.payload;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    addTransactions(state, action: PayloadAction<Transaction[]>) {
      state.transactions = [...state.transactions, ...action.payload];
    },
    incrementPage(state) {
      state.page = state.page + 1;
    },
    resetTransactions(state) {
      state.transactions = [];
      state.page = 1;
    },
    bookmarkTransaction(state, action: PayloadAction<Transaction>) {
      let newTransactions = state.transactions.map(t =>
        t.id === action.payload.id ? { ...t, bookmarked: !t.bookmarked } : t,
      );
      state.transactions = newTransactions;
    },
  },
});

export const {
  setTransactions,
  setPage,
  addTransactions,
  resetTransactions,
  incrementPage,
  bookmarkTransaction,
} = transactionsSlice.actions;
export default transactionsSlice.reducer;
