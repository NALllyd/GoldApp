import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';

type Customer = {
  id: number;
  username: string;
  password: string;
  name: string;
};

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert(
        'توجه',
        'لطفاً نام کاربری و رمز عبور را وارد کنید.'
      );
      return;
    }

    if (loading) {
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('customers')
        .select('id, username, password, name')
        .eq('username', username.trim())
        .eq('password', password)
        .maybeSingle();

      if (error) {
        console.log(
          'خطای Supabase در ورود:',
          error
        );

        Alert.alert(
          'خطا',
          'ارتباط با دیتابیس برقرار نشد.'
        );

        return;
      }

      if (!data) {
        Alert.alert(
          'ورود ناموفق',
          'نام کاربری یا رمز عبور اشتباه است.'
        );

        return;
      }

      const customer = data as Customer;

      await AsyncStorage.setItem(
        'customer_login',
        JSON.stringify({
          id: customer.id,
          username: customer.username,
          name: customer.name,
          loggedIn: true,
        })
      );

      Alert.alert(
        'ورود موفق',
        `خوش آمدید ${customer.name || customer.username}`
      );

      router.replace('/');
    } catch (error) {
      console.log(
        'خطا در ورود:',
        error
      );

      Alert.alert(
        'خطا',
        'مشکلی در ورود به حساب پیش آمد.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 25,
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          color: '#667A3A',
          fontSize: 32,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 10,
        }}
      >
        طلای آبشده
      </Text>

      <Text
        style={{
          color: '#777777',
          fontSize: 16,
          textAlign: 'center',
          marginBottom: 35,
        }}
      >
        ورود به حساب کاربری
      </Text>

      <View
        style={{
          backgroundColor: '#F5F6F0',
          borderRadius: 20,
          padding: 20,
          borderWidth: 1,
          borderColor: '#DDE2D0',
        }}
      >
        <Text
          style={{
            color: '#333333',
            fontSize: 15,
            textAlign: 'right',
            marginBottom: 8,
          }}
        >
          نام کاربری
        </Text>

        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="نام کاربری"
          placeholderTextColor="#999999"
          autoCapitalize="none"
          style={{
            backgroundColor: '#FFFFFF',
            color: '#333333',
            borderWidth: 1,
            borderColor: '#DDE2D0',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
            marginBottom: 20,
          }}
        />

        <Text
          style={{
            color: '#333333',
            fontSize: 15,
            textAlign: 'right',
            marginBottom: 8,
          }}
        >
          رمز عبور
        </Text>

        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="رمز عبور"
          placeholderTextColor="#999999"
          secureTextEntry
          style={{
            backgroundColor: '#FFFFFF',
            color: '#333333',
            borderWidth: 1,
            borderColor: '#DDE2D0',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
            marginBottom: 25,
          }}
        />

        <Pressable
          onPress={login}
          disabled={loading}
          style={{
            backgroundColor: loading
              ? '#AAB39A'
              : '#667A3A',
            padding: 16,
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 18,
              fontWeight: 'bold',
            }}
          >
            {loading
              ? 'در حال ورود...'
              : 'ورود'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}