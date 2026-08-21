import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Slot } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Text,
  View,
} from 'react-native';
import { supabase } from '../../lib/supabase';

export default function AdminLayout() {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const savedLogin =
        await AsyncStorage.getItem(
          'customer_login'
        );

      if (!savedLogin) {
        router.replace('/login');
        return;
      }

      const customer =
        JSON.parse(savedLogin);

      if (
        !customer?.loggedIn ||
        !customer?.id
      ) {
        router.replace('/login');
        return;
      }

      const { data, error } = await supabase
        .from('customers')
        .select('id, is_admin')
        .eq('id', customer.id)
        .maybeSingle();

      if (error) {
        console.log(
          'خطا در بررسی دسترسی مدیر:',
          error
        );

        router.replace('/');
        return;
      }

      if (!data || data.is_admin !== true) {
        router.replace('/');
        return;
      }

      setAllowed(true);
    } catch (error) {
      console.log(
        'خطا در بررسی دسترسی:',
        error
      );

      router.replace('/');
    } finally {
      setChecking(false);
    }
  };

  if (checking) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#111111',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator
          size="large"
          color="#D4AF37"
        />

        <Text
          style={{
            color: '#D4AF37',
            marginTop: 15,
            fontSize: 16,
          }}
        >
          در حال بررسی دسترسی...
        </Text>
      </View>
    );
  }

  if (!allowed) {
    return null;
  }

  return <Slot />;
}