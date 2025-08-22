import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Button,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { transactionsApi } from '../api';
import { COLORS } from '../theme';
import { Language, Transaction } from '../types';
import { bookmarkTransaction } from '../store/slices/transactionsSlice';

import Ionicons from '@react-native-vector-icons/ionicons';
import { useAppDispatch } from '../store/hooks';
interface TransactionItemProps {
  item: Transaction;
  index: number;
  language: Language;
}
const TransactionItem = ({ item, index, language }: TransactionItemProps) => {
  const dispatch = useAppDispatch();

  return (
    <View
      key={index}
      style={[
        styles.transactionItem,
        language === 'ar' && { flexDirection: 'row-reverse' },
      ]}
    >
      <Text style={styles.merchant}>{item.merchant}</Text>
      <Text style={styles.amount}>
        {item.amount} <Text style={styles.currency}>{item.currency}</Text>
      </Text>
      <TouchableOpacity onPress={() => dispatch(bookmarkTransaction(item))}>
        <Ionicons
          name={item.bookmarked ? 'bookmark' : 'bookmark-outline'}
          size={24}
          color={COLORS.blue}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#f9f9f9',
    marginBottom: 5,
    borderRadius: 8,
    width: '100%',
  },
  merchant: {
    fontSize: 16,
    fontWeight: '500',
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.blue,
  },
  currency: {
    fontSize: 14,
    color: COLORS.black,
  },
});

export default TransactionItem;
