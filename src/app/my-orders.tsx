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

type OrderStatus = 'pending' | 'approved' | 'rejected';

type Order = {
  id: number;
  weight: string;
  amount: string;
  status: OrderStatus;
  reason: string | null;
  customer_id: number | null;
  customer_username: string | null;
};

export default function MyOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMyOrders();
  }, []);

  const loadMyOrders = async () => {
    try {
      setLoading(true);

      const savedLogin = await AsyncStorage.getItem(
        'customer_login'
      );

      if (!savedLogin) {
        Alert.alert(
          'ورود لازم است',
          'ابتدا وارد حساب کاربری خود شوید.'
        );

        router.replace('/login');
        return;
      }

      const customer = JSON.parse(savedLogin);

      if (!customer.id) {
        Alert.alert(
          'خطا',
          'شناسه مشتری پیدا نشد.'
        );
        return;
      }

      const { data, error } = await supabase
        .from('orders')
        .select(
          'id, weight, amount, status, reason, customer_id, customer_username'
        )
        .eq('customer_id', customer.id)
        .order('id', {
          ascending: false,
        });

      console.log('My orders data:', data);
      console.log('My orders error:', error);

      if (error) {
        Alert.alert(
          'خطا',
          `دریافت سفارش‌ها انجام نشد: ${error.message}`
        );
        return;
      }

      setOrders((data || []) as Order[]);
    } catch (error) {
      console.log(
        'خطا در دریافت سفارش‌های مشتری:',
        error
      );

      Alert.alert(
        'خطا',
        'مشکلی در دریافت سفارش‌ها پیش آمد.'
      );
    } finally {
      setLoading(false);
    }
  };

  const statusText = (status: OrderStatus) => {
    if (status === 'approved') {
      return 'تأیید شده';
    }

    if (status === 'rejected') {
      return 'رد شده';
    }

    return 'در انتظار بررسی';
  };

  const statusColor = (status: OrderStatus) => {
    if (status === 'approved') {
      return '#4CAF50';
    }

    if (status === 'rejected') {
      return '#FF5555';
    }

    return '#D4AF37';
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: '#111111',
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
        سفارش‌های من
      </Text>

      {loading ? (
        <View
          style={{
            backgroundColor: '#222222',
            borderRadius: 15,
            padding: 25,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#AAAAAA',
              fontSize: 16,
            }}
          >
            در حال دریافت سفارش‌ها...
          </Text>
        </View>
      ) : orders.length === 0 ? (
        <View
          style={{
            backgroundColor: '#222222',
            borderRadius: 15,
            padding: 25,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#AAAAAA',
              fontSize: 16,
              textAlign: 'center',
            }}
          >
            هنوز سفارشی ثبت نکرده‌اید.
          </Text>
        </View>
      ) : (
        orders.map((order) => (
          <View
            key={order.id}
            style={{
              backgroundColor: '#1C1C1C',
              borderRadius: 16,
              padding: 18,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: '#333333',
            }}
          >
            <Text
              style={{
                color: '#FFFFFF',
                fontSize: 19,
                fontWeight: 'bold',
                textAlign: 'right',
                marginBottom: 15,
              }}
            >
              سفارش #{order.id}
            </Text>

            <Text
              style={{
                color: '#AAAAAA',
                fontSize: 15,
                textAlign: 'right',
                marginBottom: 8,
              }}
            >
              وزن: {order.weight} گرم
            </Text>

            <Text
              style={{
                color: '#AAAAAA',
                fontSize: 15,
                textAlign: 'right',
                marginBottom: 12,
              }}
            >
              مبلغ: {order.amount} تومان
            </Text>

            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: '#333333',
                paddingTop: 12,
              }}
            >
              <Text
                style={{
                  color: statusColor(order.status),
                  fontSize: 16,
                  fontWeight: 'bold',
                  textAlign: 'right',
                }}
              >
                وضعیت: {statusText(order.status)}
              </Text>
            </View>

            {order.status === 'rejected' &&
              order.reason && (
                <View
                  style={{
                    backgroundColor: '#2A1818',
                    borderRadius: 10,
                    padding: 12,
                    marginTop: 12,
                  }}
                >
                  <Text
                    style={{
                      color: '#FF7777',
                      fontSize: 14,
                      fontWeight: 'bold',
                      textAlign: 'right',
                      marginBottom: 5,
                    }}
                  >
                    دلیل رد سفارش:
                  </Text>

                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: 14,
                      textAlign: 'right',
                      lineHeight: 23,
                    }}
                  >
                    {order.reason}
                  </Text>
                </View>
              )}
          </View>
        ))
      )}

      <Pressable
        onPress={loadMyOrders}
        style={{
          backgroundColor: '#222222',
          borderWidth: 1,
          borderColor: '#D4AF37',
          borderRadius: 12,
          padding: 15,
          marginTop: 5,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
            fontSize: 16,
            fontWeight: 'bold',
          }}
        >
          بروزرسانی سفارش‌ها
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.replace('/')}
        style={{
          backgroundColor: '#D4AF37',
          borderRadius: 12,
          padding: 15,
          marginTop: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#111111',
            fontSize: 16,
            fontWeight: 'bold',
          }}
        >
          بازگشت به صفحه اصلی
        </Text>
      </Pressable>
    </ScrollView>
  );
}