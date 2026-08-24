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
const SUCCESS = '#4F7D45';

const PRICE_STEP = 10000;

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [updatingPrice, setUpdatingPrice] = useState(false);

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
      setLoading(true);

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

      const {
        data: customerData,
        error: customerError,
      } = await supabase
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

  const changePrice = async (
    field:
      | 'gold_price'
      | 'mozane_buy'
      | 'mozane_sell'
      | 'quarter_coin'
      | 'half_coin'
      | 'full_coin'
      | 'full_down_coin',
    currentValue: string,
    direction: 'increase' | 'decrease'
  ) => {
    if (!isAdmin || updatingPrice) {
      return;
    }

    const numericValue = Number(
      currentValue.replace(/,/g, '')
    );

    if (
      !Number.isFinite(numericValue)
    ) {
      Alert.alert(
        'خطا',
        'قیمت فعلی معتبر نیست.'
      );
      return;
    }

    const newValue =
      direction === 'increase'
        ? numericValue + PRICE_STEP
        : Math.max(
            0,
            numericValue - PRICE_STEP
          );

    try {
      setUpdatingPrice(true);

      const { error } = await supabase
        .from('gold_prices')
        .update({
          [field]: newValue,
        })
        .eq('id', 5);

      if (error) {
        console.log(
          'خطا در تغییر قیمت:',
          error
        );

        Alert.alert(
          'خطا',
          'تغییر قیمت انجام نشد.'
        );

        return;
      }

      const formattedValue =
        formatPrice(newValue);

      if (field === 'gold_price') {
        setGoldPrice(formattedValue);
      }

      if (field === 'mozane_buy') {
        setMazeneBuy(formattedValue);
      }

      if (field === 'mozane_sell') {
        setMazeneSell(formattedValue);
      }

      if (field === 'quarter_coin') {
        setQuarterCoin(formattedValue);
      }

      if (field === 'half_coin') {
        setHalfCoin(formattedValue);
      }

      if (field === 'full_coin') {
        setFullCoin(formattedValue);
      }

      if (field === 'full_down_coin') {
        setFullDownCoin(formattedValue);
      }
    } catch (error) {
      console.log(
        'خطا در تغییر قیمت:',
        error
      );

      Alert.alert(
        'خطا',
        'تغییر قیمت انجام نشد.'
      );
    } finally {
      setUpdatingPrice(false);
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

      {/* قیمت هر گرم */}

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

        {isAdmin && (
          <PriceControls
            onDecrease={() =>
              changePrice(
                'gold_price',
                goldPrice,
                'decrease'
              )
            }
            onIncrease={() =>
              changePrice(
                'gold_price',
                goldPrice,
                'increase'
              )
            }
          />
        )}
      </View>

      {/* مظنه‌ها */}

      <View
        style={{
          flexDirection: 'row',
          marginTop: 15,
        }}
      >
        {/* سمت چپ: مظنه فروش به ما */}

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

          {isAdmin && (
            <PriceControls
              onDecrease={() =>
                changePrice(
                  'mozane_sell',
                  mazeneSell,
                  'decrease'
                )
              }
              onIncrease={() =>
                changePrice(
                  'mozane_sell',
                  mazeneSell,
                  'increase'
                )
              }
            />
          )}
        </View>

        {/* سمت راست: مظنه خرید از ما */}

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

          {isAdmin && (
            <PriceControls
              onDecrease={() =>
                changePrice(
                  'mozane_buy',
                  mazeneBuy,
                  'decrease'
                )
              }
              onIncrease={() =>
                changePrice(
                  'mozane_buy',
                  mazeneBuy,
                  'increase'
                )
              }
            />
          )}
        </View>
      </View>

      {/* قیمت سکه */}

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
          isAdmin={isAdmin}
          onDecrease={() =>
            changePrice(
              'quarter_coin',
              quarterCoin,
              'decrease'
            )
          }
          onIncrease={() =>
            changePrice(
              'quarter_coin',
              quarterCoin,
              'increase'
            )
          }
        />

        <CoinCard
          title="نیم سکه"
          price={halfCoin}
          isAdmin={isAdmin}
          onDecrease={() =>
            changePrice(
              'half_coin',
              halfCoin,
              'decrease'
            )
          }
          onIncrease={() =>
            changePrice(
              'half_coin',
              halfCoin,
              'increase'
            )
          }
        />

        <CoinCard
          title="تمام امامی"
          price={fullCoin}
          isAdmin={isAdmin}
          onDecrease={() =>
            changePrice(
              'full_coin',
              fullCoin,
              'decrease'
            )
          }
          onIncrease={() =>
            changePrice(
              'full_coin',
              fullCoin,
              'increase'
            )
          }
        />

        <CoinCard
          title="تمام پایین"
          price={fullDownCoin}
          isAdmin={isAdmin}
          onDecrease={() =>
            changePrice(
              'full_down_coin',
              fullDownCoin,
              'decrease'
            )
          }
          onIncrease={() =>
            changePrice(
              'full_down_coin',
              fullDownCoin,
              'increase'
            )
          }
        />
      </View>

      {/* خرید و ثبت سفارش */}

      <Pressable
        onPress={() =>
          router.push('/order')
        }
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

      {/* پروفایل مشتری */}

      <Pressable
        onPress={() =>
          router.push('/profile')
        }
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
          👤 پروفایل من
        </Text>
      </Pressable>

      {/* سفارش‌های من */}

      <Pressable
        onPress={() =>
          router.push('/my-orders')
        }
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

      {/* مدیریت فقط برای مدیر */}

      {isAdmin && (
        <Pressable
          onPress={() =>
            router.push('/admin')
          }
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

      {/* خروج */}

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

function PriceControls({
  onDecrease,
  onIncrease,
}: {
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 14,
        gap: 10,
      }}
    >
      <Pressable
        onPress={onDecrease}
        style={{
          width: 42,
          height: 36,
          borderRadius: 9,
          backgroundColor: '#FAF0F0',
          borderWidth: 1,
          borderColor: '#E0BDBD',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: DANGER,
            fontSize: 24,
            fontWeight: 'bold',
            lineHeight: 27,
          }}
        >
          −
        </Text>
      </Pressable>

      <Text
        style={{
          color: SECONDARY,
          fontSize: 11,
          fontWeight: 'bold',
        }}
      >
        ۱۰٬۰۰۰
      </Text>

      <Pressable
        onPress={onIncrease}
        style={{
          width: 42,
          height: 36,
          borderRadius: 9,
          backgroundColor: '#EEF5EB',
          borderWidth: 1,
          borderColor: '#C9DCC5',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: SUCCESS,
            fontSize: 24,
            fontWeight: 'bold',
            lineHeight: 27,
          }}
        >
          +
        </Text>
      </Pressable>
    </View>
  );
}

function CoinCard({
  title,
  price,
  isAdmin,
  onDecrease,
  onIncrease,
}: {
  title: string;
  price: string;
  isAdmin: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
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

      {isAdmin && (
        <PriceControls
          onDecrease={onDecrease}
          onIncrease={onIncrease}
        />
      )}
    </View>
  );
}