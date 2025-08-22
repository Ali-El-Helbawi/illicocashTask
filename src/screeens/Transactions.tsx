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
import { Transaction } from '../types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setTransactions,
  resetTransactions,
  addTransactions,
  setPage,
  incrementPage,
  bookmarkTransaction,
} from '../store/slices/transactionsSlice';
import { toggleLanguage } from '../store/slices/settings';
import { useDebounce } from 'use-debounce';
import { showToast } from '../helpers/showToast';
import { MotiView } from 'moti';
import Ionicons from '@react-native-vector-icons/ionicons';
import { TransactionItem } from '../components';
const Transactions = () => {
  const dispatch = useAppDispatch();
  const { transactions, page } = useAppSelector(state => state.transactions);
  const { language } = useAppSelector(state => state.settings);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [debouncedSearch] = useDebounce(search, 300);
  const searchInputRef = useRef<TextInput>(null);
  // Filter transactions based on search query
  const filteredTransactions = useMemo(() => {
    if (!debouncedSearch.trim()) {
      return transactions;
    }

    const searchLower = debouncedSearch.toLowerCase().trim();
    return transactions.filter(transaction =>
      transaction.merchant.toLowerCase().includes(searchLower),
    );
  }, [transactions, debouncedSearch]);

  const fetchTransactions = useCallback(async (pageNumber: number = 1) => {
    // Prevent multiple simultaneous requests
    if (loading) return;

    try {
      setLoading(true);

      const response = await transactionsApi.fetchTransactions(pageNumber);
      console.log('Data length:', response.data.length);
      console.log('Next page:', response.data.length);

      if (pageNumber === 1) {
        // First page - replace all transactions
        dispatch(setTransactions(response.data));
      } else {
        // Subsequent pages - append transactions
        dispatch(addTransactions(response.data));
      }

      dispatch(incrementPage());
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : 'An unknown error occurred';
      setError(errorMsg);
      showToast({ title: errorMsg });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    dispatch(resetTransactions());
    fetchTransactions(1);

    // if (transactions.length === 0) {
    //   fetchTransactions(1);
    // }
  }, [fetchTransactions]);

  const handleLoadMore = useCallback(() => {
    if (search.trim().length > 0) return;
    // Only load more if we have more data and aren't already loading
    if (!loading && page > 1) {
      fetchTransactions(page);
    }
  }, [loading, page, fetchTransactions]);

  const renderItem = useCallback(
    ({ item, index }: { item: Transaction; index: number }) => (
      <TransactionItem item={item} index={index} language={language} />
    ),
    [language],
  );

  const renderFooter = useCallback(
    () => (
      <View style={styles.footer}>
        {!refreshing && loading && search.trim().length === 0 && (
          <ActivityIndicator size="large" color={COLORS.blue} />
        )}

        {transactions.length > 0 && (
          <Text style={styles.noMoreData}>No more transactions</Text>
        )}
      </View>
    ),
    [loading, transactions.length],
  );

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing' }}
        />
        {search.trim() && (
          <Button
            title="Clear Search"
            onPress={() => {
              setSearch('');
              searchInputRef.current?.clear();
            }}
            color={COLORS.blue}
          />
        )}
      </View>
    ),
    [search],
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setSearch(''); // Clear search on refresh
    dispatch(resetTransactions());
    dispatch(setPage(1));
    fetchTransactions(1)
      .then(() => {
        setRefreshing(false);
        dispatch(setPage(2));
      })
      .catch(() => {
        setRefreshing(false);
      });
  }, [fetchTransactions, dispatch]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <FlatList
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
          data={filteredTransactions}
          keyExtractor={(item, index) => item.id + '_' + index.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <View style={styles.headerContainer}>
              <TouchableOpacity
                onPress={() => dispatch(toggleLanguage())}
                style={styles.languageButton}
              >
                <Text style={styles.languageText}>
                  Toggle Language {language}
                </Text>
              </TouchableOpacity>
              <Text style={styles.title}>Transactions</Text>
              <View style={styles.searchContainer}>
                <TextInput
                  ref={searchInputRef}
                  style={styles.searchInput}
                  placeholder="Search by merchant..."
                  placeholderTextColor="#999"
                  value={search}
                  onChangeText={setSearch}
                  autoCapitalize="none"
                  autoCorrect={false}
                  //    clearButtonMode="while-editing"
                />
                {search.length > 0 && (
                  <Text style={styles.searchResults}>
                    {filteredTransactions.length} of {transactions.length}{' '}
                    results
                  </Text>
                )}
              </View>
            </View>
          }
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          initialNumToRender={10}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  container: {
    flex: 1,
    // alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  info: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },

  moreText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  },
  noData: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  noMoreData: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  },

  loading: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    //  bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  footer: {
    marginTop: 10,
    alignItems: 'center',
  },
  headerContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  searchContainer: {
    width: '100%',
    marginTop: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 0,
    color: '#333',
    width: '100%',
  },
  searchResults: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  languageButton: {
    backgroundColor: COLORS.lightGray,
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  languageText: {
    color: COLORS.black,
  },
});

export default Transactions;
