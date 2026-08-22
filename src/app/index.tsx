// src/app/index.tsx

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';

type GoldPrice = {
  gold_price: number;
  mozane_buy: number | null;
  mozane_sell: number | null;
  quarter_coin: number | null;
  half_coin: number | null;
  full_coin: number | null;
  full_down_coin: number | null;
};

const OLIVE = '#6B7A3A';
const BACKGROUND = '#F5F6F0';
const CARD = '#FFFFFF';
const TEXT = '#222222';
const SECONDARY = '#777777';
const BORDER = '#DDE1D2';
const DANGER = '#B94A48';

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [goldPrice, setGoldPrice] = useState('---');
  const [mazeneBuy, setMazeneBuy] = useState('---');
  const [mazeneSell, setMazeneSell] = useState('---');

  const [quarterCoin, setQuarterCoin] = useState('---');
  const [halfCoin, setHalfCoin] = useState('---');
  const [fullCoin, setFullCoin] = useState('---');
  const [fullDownCoin, setFullDownCoin] = useState('---');

  useEffect(() => {
    checkLoginAndLoadPrices();
  }, []);

  const formatPrice = (value: number | null) => {
    if (value === null || value === undefined) {
      return '---';
    }

    return value.toLocaleString('en-US');
  };

  const checkLoginAndLoadPrices = async () => {
    try {
      const customerLogin =
        await AsyncStorage.getItem('customer_login');

      if (!customerLogin) {
        router.replace('/login');
        return;
      }

      const customer = JSON.parse(customerLogin);

      if (!customer?.loggedIn || !customer?.id) {
        router.replace('/login');
        return;
      }

      const { data: customerData, error: customerError } =
        await supabase
          .from('customers')
          .select('is_admin')
          .eq('id', customer.id)
          .maybeSingle();

      if (customerError) {
        console.log(
          'خطای بررسی دسترسی مدیر:',
          customerError
        );
      }

      setIsAdmin(customerData?.is_admin === true);

      const { data, error } = await supabase
        .from('gold_prices')
        .select(
          'gold_price, mozane_buy, mozane_sell, quarter_coin, half_coin, full_coin, full_down_coin'
        )
        .eq('id', 5)
        .maybeSingle();

      if (error) {
        console.log(
          'خطای دریافت قیمت‌ها:',
          error
        );
        return;
      }

      if (!data) {
        console.log(
          'رکورد قیمت‌ها پیدا نشد.'
        );
        return;
      }

      const prices = data as GoldPrice;

      setGoldPrice(formatPrice(prices.gold_price));
      setMazeneBuy(formatPrice(prices.mozane_buy));
      setMazeneSell(formatPrice(prices.mozane_sell));
      setQuarterCoin(formatPrice(prices.quarter_coin));
      setHalfCoin(formatPrice(prices.half_coin));
      setFullCoin(formatPrice(prices.full_coin));
      setFullDownCoin(formatPrice(prices.full_down_coin));
    } catch (error) {
      console.log(
        'خطا در بررسی ورود:',
        error
      );

      router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(
        'customer_login'
      );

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

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: BACKGROUND,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 20,
            fontWeight: 'bold',
          }}
        >
          در حال بررسی حساب...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: BACKGROUND,
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 55,
        paddingBottom: 40,
      }}
    >
      <Text
        style={{
          color: OLIVE,
          fontSize: 30,
          fontWeight: 'bold',
          textAlign: 'center',
        }}
      >
        طلای آبشده
      </Text>

      <View
        style={{
          backgroundColor: CARD,
          borderRadius: 20,
          padding: 25,
          marginTop: 30,
          borderWidth: 1,
          borderColor: BORDER,
        }}
      >
        <Text
          style={{
            color: SECONDARY,
            fontSize: 16,
            textAlign: 'center',
          }}
        >
          قیمت هر گرم آبشده
        </Text>

        <Text
          style={{
            color: OLIVE,
            fontSize: 32,
            fontWeight: 'bold',
            textAlign: 'center',
            marginTop: 10,
          }}
        >
          {goldPrice} تومان
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          marginTop: 15,
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: CARD,
            borderRadius: 15,
            padding: 18,
            marginRight: 7,
            borderWidth: 1,
            borderColor: BORDER,
          }}
        >
          <Text
            style={{
              color: SECONDARY,
              textAlign: 'center',
            }}
          >
            مظنه خرید از ما
          </Text>

          <Text
            style={{
              color: OLIVE,
              fontSize: 18,
              fontWeight: 'bold',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            {mazeneBuy}
          </Text>

          <Text
            style={{
              color: '#999999',
              fontSize: 10,
              textAlign: 'center',
              marginTop: 3,
            }}
          >
            تومان
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            backgroundColor: CARD,
            borderRadius: 15,
            padding: 18,
            marginLeft: 7,
            borderWidth: 1,
            borderColor: BORDER,
          }}
        >
          <Text
            style={{
              color: SECONDARY,
              textAlign: 'center',
            }}
          >
            مظنه فروش به ما
          </Text>

          <Text
            style={{
              color: OLIVE,
              fontSize: 18,
              fontWeight: 'bold',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            {mazeneSell}
          </Text>

          <Text
            style={{
              color: '#999999',
              fontSize: 10,
              textAlign: 'center',
              marginTop: 3,
            }}
          >
            تومان
          </Text>
        </View>
      </View>

      <Text
        style={{
          color: TEXT,
          fontSize: 20,
          fontWeight: 'bold',
          textAlign: 'right',
          marginTop: 25,
          marginBottom: 12,
        }}
      >
        قیمت سکه
      </Text>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <CoinCard
          title="ربع سکه"
          price={quarterCoin}
        />

        <CoinCard
          title="نیم سکه"
          price={halfCoin}
        />

        <CoinCard
          title="تمام امامی"
          price={fullCoin}
        />

        <CoinCard
          title="تمام پایین"
          price={fullDownCoin}
        />
      </View>

      <Pressable
        onPress={() => router.push('/order')}
        style={{
          backgroundColor: OLIVE,
          borderRadius: 15,
          padding: 17,
          marginTop: 25,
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
          خرید و ثبت سفارش
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/my-orders')}
        style={{
          backgroundColor: CARD,
          borderRadius: 15,
          padding: 17,
          marginTop: 12,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: OLIVE,
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 17,
            fontWeight: 'bold',
          }}
        >
          سفارش‌های من
        </Text>
      </Pressable>

      {isAdmin && (
        <Pressable
          onPress={() => router.push('/admin')}
          style={{
            backgroundColor: CARD,
            borderRadius: 15,
            padding: 17,
            marginTop: 12,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: OLIVE,
          }}
        >
          <Text
            style={{
              color: OLIVE,
              fontSize: 17,
              fontWeight: 'bold',
            }}
          >
            مدیریت
          </Text>
        </Pressable>
      )}

      <Pressable
        onPress={logout}
        style={{
          backgroundColor: '#FAF0F0',
          borderRadius: 15,
          padding: 17,
          marginTop: 25,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: '#E0BDBD',
        }}
      >
        <Text
          style={{
            color: DANGER,
            fontSize: 17,
            fontWeight: 'bold',
          }}
        >
          خروج از حساب
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function CoinCard({
  title,
  price,
}: {
  title: string;
  price: string;
}) {
  return (
    <View
      style={{
        width: '48%',
        backgroundColor: CARD,
        borderRadius: 15,
        padding: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: BORDER,
      }}
    >
      <Text
        style={{
          color: SECONDARY,
          fontSize: 13,
        }}
      >
        {title}
      </Text>

      <Text
        style={{
          color: OLIVE,
          fontSize: 17,
          fontWeight: 'bold',
          marginTop: 8,
        }}
      >
        {price}
      </Text>

      <Text
        style={{
          color: '#999999',
          fontSize: 10,
          marginTop: 3,
        }}
      >
        تومان
      </Text>
    </View>
  );
}