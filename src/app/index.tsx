import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

export default function HomeScreen() {
  const [checkingLogin, setCheckingLogin] = useState(true);

  const [goldPrice, setGoldPrice] = useState('16,500,000');
  const [mazeneBuy, setMazeneBuy] = useState('۷۲,۵۰۰,۰۰۰');
  const [mazeneSell, setMazeneSell] = useState('۷۲,۳۰۰,۰۰۰');

  const [quarterCoin, setQuarterCoin] = useState('۲۸,۵۰۰,۰۰۰');
  const [halfCoin, setHalfCoin] = useState('۴۸,۵۰۰,۰۰۰');
  const [fullCoin, setFullCoin] = useState('۸۵,۵۰۰,۰۰۰');
  const [fullDownCoin, setFullDownCoin] = useState('۸۳,۵۰۰,۰۰۰');

  useEffect(() => {
    checkLogin();
  }, []);

  const checkLogin = async () => {
    try {
      const customerLogin = await AsyncStorage.getItem(
        'customer_login'
      );

      if (!customerLogin) {
        router.replace('/login');
        return;
      }

      const customer = JSON.parse(customerLogin);

      if (!customer?.loggedIn) {
        router.replace('/login');
        return;
      }

      await loadPrices();
      setCheckingLogin(false);
    } catch (error) {
      console.log('خطا در بررسی ورود:', error);
      router.replace('/login');
    }
  };

  const loadPrices = async () => {
    try {
      const savedPrices = await AsyncStorage.getItem(
        'gold_prices'
      );

      if (savedPrices) {
        const prices = JSON.parse(savedPrices);

        if (prices.goldPrice) {
          setGoldPrice(prices.goldPrice);
        }

        if (prices.mazeneBuy) {
          setMazeneBuy(prices.mazeneBuy);
        }

        if (prices.mazeneSell) {
          setMazeneSell(prices.mazeneSell);
        }

        if (prices.quarterCoin) {
          setQuarterCoin(prices.quarterCoin);
        }

        if (prices.halfCoin) {
          setHalfCoin(prices.halfCoin);
        }

        if (prices.fullCoin) {
          setFullCoin(prices.fullCoin);
        }

        if (prices.fullDownCoin) {
          setFullDownCoin(prices.fullDownCoin);
        }
      }
    } catch (error) {
      console.log('خطا در خواندن قیمت‌ها:', error);
    }
  };

  if (checkingLogin) {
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
          در حال بررسی حساب کاربری...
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
        onPress={() => router.push('/admin/orders')}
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
          مدیریت سفارش‌ها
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