import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';

type Customer = {
  id: number;
  username: string;
  password: string;
};

export default function CustomersScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const savedCustomers =
        await AsyncStorage.getItem('customers');

      if (savedCustomers) {
        setCustomers(JSON.parse(savedCustomers));
      }
    } catch (error) {
      console.log('خطا در خواندن مشتری‌ها:', error);
    }
  };

  const saveCustomers = async (
    newCustomers: Customer[]
  ) => {
    setCustomers(newCustomers);

    await AsyncStorage.setItem(
      'customers',
      JSON.stringify(newCustomers)
    );
  };

  const addCustomer = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert(
        'توجه',
        'لطفاً نام کاربری و رمز عبور را وارد کنید.'
      );
      return;
    }

    const exists = customers.some(
      (customer) =>
        customer.username.toLowerCase() ===
        username.trim().toLowerCase()
    );

    if (exists) {
      Alert.alert(
        'خطا',
        'این نام کاربری قبلاً ثبت شده است.'
      );
      return;
    }

    const newCustomer: Customer = {
      id: Date.now(),
      username: username.trim(),
      password: password.trim(),
    };

    await saveCustomers([
      ...customers,
      newCustomer,
    ]);

    setUsername('');
    setPassword('');

    Alert.alert(
      'انجام شد',
      'مشتری با موفقیت اضافه شد.'
    );
  };

  const deleteCustomer = async (id: number) => {
    const updatedCustomers = customers.filter(
      (customer) => customer.id !== id
    );

    await saveCustomers(updatedCustomers);
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: '#111',
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 55,
        paddingBottom: 50,
      }}
    >
      <Text
        style={{
          color: '#D4AF37',
          fontSize: 28,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 25,
        }}
      >
        مدیریت مشتری‌ها
      </Text>

      <View
        style={{
          backgroundColor: '#1C1C1C',
          borderRadius: 16,
          padding: 20,
          marginBottom: 25,
        }}
      >
        <Text
          style={{
            color: '#fff',
            fontSize: 16,
            textAlign: 'right',
            marginBottom: 8,
          }}
        >
          نام کاربری مشتری
        </Text>

        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="مثلاً ali"
          placeholderTextColor="#666"
          autoCapitalize="none"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#333',
            borderRadius: 10,
            padding: 14,
            textAlign: 'right',
            marginBottom: 18,
          }}
        />

        <Text
          style={{
            color: '#fff',
            fontSize: 16,
            textAlign: 'right',
            marginBottom: 8,
          }}
        >
          رمز عبور مشتری
        </Text>

        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="رمز عبور"
          placeholderTextColor="#666"
          secureTextEntry
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#333',
            borderRadius: 10,
            padding: 14,
            textAlign: 'right',
            marginBottom: 20,
          }}
        />

        <Pressable
          onPress={addCustomer}
          style={{
            backgroundColor: '#D4AF37',
            padding: 15,
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#111',
              fontSize: 17,
              fontWeight: 'bold',
            }}
          >
            افزودن مشتری
          </Text>
        </Pressable>
      </View>

      <Text
        style={{
          color: '#fff',
          fontSize: 20,
          fontWeight: 'bold',
          textAlign: 'right',
          marginBottom: 15,
        }}
      >
        مشتری‌های ثبت‌شده
      </Text>

      {customers.length === 0 ? (
        <View
          style={{
            backgroundColor: '#222',
            borderRadius: 14,
            padding: 25,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#999',
              fontSize: 15,
            }}
          >
            هنوز مشتری‌ای ثبت نشده است
          </Text>
        </View>
      ) : (
        customers.map((customer) => (
          <View
            key={customer.id}
            style={{
              backgroundColor: '#222',
              borderRadius: 14,
              padding: 18,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: '#333',
            }}
          >
            <Text
              style={{
                color: '#D4AF37',
                fontSize: 17,
                fontWeight: 'bold',
                textAlign: 'right',
                marginBottom: 8,
              }}
            >
              {customer.username}
            </Text>

            <Text
              style={{
                color: '#aaa',
                textAlign: 'right',
                marginBottom: 15,
              }}
            >
              رمز عبور: {customer.password}
            </Text>

            <Pressable
              onPress={() =>
                deleteCustomer(customer.id)
              }
              style={{
                backgroundColor: '#8b2d2d',
                padding: 11,
                borderRadius: 8,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#fff',
                  fontWeight: 'bold',
                }}
              >
                حذف مشتری
              </Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}