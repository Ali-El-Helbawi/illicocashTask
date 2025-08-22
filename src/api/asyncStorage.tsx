import AsyncStorage from '@react-native-async-storage/async-storage';

interface IStoreData {
  key: string;
  value: string;
}
const storeData = async ({ key, value }: IStoreData) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (e) {
    // saving error
  }
};
interface IGetData {
  key: string;
}
const getData = async ({ key }: IGetData): Promise<any> => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    return null;
    // error reading value
  }
};
export { storeData, getData };
