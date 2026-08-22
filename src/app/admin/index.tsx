import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

export default function AdminHomeScreen() {
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('customer_login');

      router.replace('/login');
    } catch (error) {
      console.log(
        'خطا در خروج از حساب:',
        error
      );

      Alert.alert(
        'خطا',
        'خروج از حساب انجام نشد.'
      );
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#F5F5F0',
        padding: 24,
        paddingTop: 60,
      }}
    >
      <Pressable
        onPress={() => router.replace('/')}
        style={{
          alignSelf: 'flex-start',
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#6B705C',
          borderRadius: 10,
          paddingVertical: 10,
          paddingHorizontal: 18,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#6B705C',
            fontSize: 16,
            fontWeight: 'bold',
          }}
        >
          ← بازگشت
        </Text>
      </Pressable>

      <Text
        style={{
          color: '#556B2F',
          fontSize: 30,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 45,
        }}
      >
        پنل مدیریت
      </Text>

      <Pressable
        onPress={() => router.push('/admin/orders')}
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#8A9A5B',
          padding: 22,
          borderRadius: 14,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#556B2F',
            fontSize: 21,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          مدیریت سفارش‌ها
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/admin/prices')}
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#8A9A5B',
          padding: 22,
          borderRadius: 14,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#556B2F',
            fontSize: 21,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          مدیریت قیمت‌ها
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/admin/customers')}
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#8A9A5B',
          padding: 22,
          borderRadius: 14,
        }}
      >
        <Text
          style={{
            color: '#556B2F',
            fontSize: 21,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          مدیریت مشتری‌ها
        </Text>
      </Pressable>

      <Pressable
        onPress={logout}
        style={{
          backgroundColor: '#FFF5F5',
          borderWidth: 1,
          borderColor: '#CC6666',
          padding: 17,
          borderRadius: 14,
          marginTop: 25,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#B44A4A',
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          خروج از حساب
        </Text>
      </Pressable>
    </View>
  );
}