import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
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

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);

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
        await AsyncStorage.getItem(
          'customer_login'
        );

      if (!customerLogin) {
        router.replace('/login');
        return;
      }

      const customer =
        JSON.parse(customerLogin);

      if (!customer?.loggedIn) {
        router.replace('/login');
        return;
      }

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

      setGoldPrice(
        formatPrice(prices.gold_price)
      );

      setMazeneBuy(
        formatPrice(prices.mozane_buy)
      );

      setMazeneSell(
        formatPrice(prices.mozane_sell)
      );

      setQuarterCoin(
        formatPrice(prices.quarter_coin)
      );

      setHalfCoin(
        formatPrice(prices.half_coin)
      );

      setFullCoin(
        formatPrice(prices.full_coin)
      );

      setFullDownCoin(
        formatPrice(prices.full_down_coin)
      );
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

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#111111',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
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
        backgroundColor: '#111111',
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 55,
        paddingBottom: 40,
      }}
    >
      <Text
        style={{
          color: '#D4AF37',
          fontSize: 30,
          fontWeight: 'bold',
          textAlign: 'center',
        }}
      >
        طلای آبشده
      </Text>

      <View
        style={{
          backgroundColor: '#1C1C1C',
          borderRadius: 20,
          padding: 25,
          marginTop: 30,
        }}
      >
        <Text
          style={{
            color: '#AAAAAA',
            fontSize: 16,
            textAlign: 'center',
          }}
        >
          قیمت هر گرم آبشده
        </Text>

        <Text
          style={{
            color: '#D4AF37',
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
            backgroundColor: '#1C1C1C',
            borderRadius: 15,
            padding: 18,
            marginRight: 7,
          }}
        >
          <Text
            style={{
              color: '#999999',
              textAlign: 'center',
            }}
          >
            مظنه خرید از ما
          </Text>

          <Text
            style={{
              color: '#D4AF37',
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
              color: '#777777',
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
            backgroundColor: '#1C1C1C',
            borderRadius: 15,
            padding: 18,
            marginLeft: 7,
          }}
        >
          <Text
            style={{
              color: '#999999',
              textAlign: 'center',
            }}
          >
            مظنه فروش به ما
          </Text>

          <Text
            style={{
              color: '#D4AF37',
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
              color: '#777777',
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
          color: '#FFFFFF',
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
          backgroundColor: '#D4AF37',
          borderRadius: 15,
          padding: 17,
          marginTop: 25,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#111111',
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
          backgroundColor: '#1C1C1C',
          borderRadius: 15,
          padding: 17,
          marginTop: 12,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: '#D4AF37',
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
            fontSize: 17,
            fontWeight: 'bold',
          }}
        >
          سفارش‌های من
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/admin')}
        style={{
          backgroundColor: '#1C1C1C',
          borderRadius: 15,
          padding: 17,
          marginTop: 12,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: '#D4AF37',
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
            fontSize: 17,
            fontWeight: 'bold',
          }}
        >
          مدیریت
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
        backgroundColor: '#1C1C1C',
        borderRadius: 15,
        padding: 15,
        alignItems: 'center',
      }}
    >
      <Text
        style={{
          color: '#999999',
          fontSize: 13,
        }}
      >
        {title}
      </Text>

      <Text
        style={{
          color: '#D4AF37',
          fontSize: 17,
          fontWeight: 'bold',
          marginTop: 8,
        }}
      >
        {price}
      </Text>

      <Text
        style={{
          color: '#777777',
          fontSize: 10,
          marginTop: 3,
        }}
      >
        تومان
      </Text>
    </View>
  );
}