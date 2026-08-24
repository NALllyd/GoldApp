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

type OrderStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled';

type Order = {
  id: number;
  weight: string;
  amount: string;
  status: OrderStatus;
  reason: string | null;
  customer_id: number | null;
  customer_username: string | null;
};

const OLIVE = '#6B7A3A';
const BACKGROUND = '#F5F6F0';
const CARD = '#FFFFFF';
const TEXT = '#222222';
const SECONDARY = '#777777';
const BORDER = '#DDE1D2';
const SUCCESS = '#4F7D45';
const DANGER = '#B94A48';
const CANCELLED = '#888888';

export default function MyOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingOrderId, setCancellingOrderId] =
    useState<number | null>(null);

  useEffect(() => {
    loadMyOrders();
  }, []);

  const loadMyOrders = async () => {
    try {
      setLoading(true);

      const savedLogin =
        await AsyncStorage.getItem(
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

      const customer =
        JSON.parse(savedLogin);

      if (!customer.id) {
        Alert.alert(
          'خطا',
          'شناسه مشتری پیدا نشد.'
        );
        return;
      }

      const { data, error } =
        await supabase
          .from('orders')
          .select(
            'id, weight, amount, status, reason, customer_id, customer_username'
          )
          .eq(
            'customer_id',
            customer.id
          )
          .order('id', {
            ascending: false,
          });

      console.log(
        'My orders data:',
        data
      );

      console.log(
        'My orders error:',
        error
      );

      if (error) {
        Alert.alert(
          'خطا',
          `دریافت سفارش‌ها انجام نشد: ${error.message}`
        );
        return;
      }

      setOrders(
        (data || []) as Order[]
      );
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

  const cancelOrder = (
    orderId: number
  ) => {
    Alert.alert(
      'لغو سفارش',
      'آیا مطمئن هستید که می‌خواهید این سفارش را لغو کنید؟',
      [
        {
          text: 'انصراف',
          style: 'cancel',
        },
        {
          text: 'بله، لغو شود',
          style: 'destructive',
          onPress: () =>
            confirmCancelOrder(orderId),
        },
      ]
    );
  };

  const confirmCancelOrder = async (
    orderId: number
  ) => {
    if (cancellingOrderId !== null) {
      return;
    }

    try {
      setCancellingOrderId(orderId);

      const savedLogin =
        await AsyncStorage.getItem(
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

      const customer =
        JSON.parse(savedLogin);

      if (!customer?.id) {
        Alert.alert(
          'خطا',
          'شناسه مشتری پیدا نشد.'
        );
        return;
      }

      const { error } =
        await supabase
          .from('orders')
          .update({
            status: 'cancelled',
          })
          .eq('id', orderId)
          .eq(
            'customer_id',
            customer.id
          )
          .eq('status', 'pending');

      if (error) {
        console.log(
          'خطا در لغو سفارش:',
          error
        );

        Alert.alert(
          'خطا',
          `لغو سفارش انجام نشد: ${error.message}`
        );

        return;
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: 'cancelled',
              }
            : order
        )
      );

      Alert.alert(
        'انجام شد',
        'سفارش با موفقیت لغو شد.'
      );
    } catch (error) {
      console.log(
        'خطا در لغو سفارش:',
        error
      );

      Alert.alert(
        'خطا',
        'لغو سفارش انجام نشد.'
      );
    } finally {
      setCancellingOrderId(null);
    }
  };

  const statusText = (
    status: OrderStatus
  ) => {
    if (status === 'approved') {
      return 'تأیید شده';
    }

    if (status === 'rejected') {
      return 'رد شده';
    }

    if (status === 'cancelled') {
      return 'لغو شده توسط مشتری';
    }

    return 'در انتظار بررسی';
  };

  const statusColor = (
    status: OrderStatus
  ) => {
    if (status === 'approved') {
      return SUCCESS;
    }

    if (status === 'rejected') {
      return DANGER;
    }

    if (status === 'cancelled') {
      return CANCELLED;
    }

    return OLIVE;
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: BACKGROUND,
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 55,
        paddingBottom: 50,
      }}
    >
      <Pressable
        onPress={() => router.back()}
        style={{
          alignSelf: 'flex-start',
          backgroundColor: CARD,
          borderWidth: 1,
          borderColor: OLIVE,
          borderRadius: 10,
          paddingVertical: 8,
          paddingHorizontal: 16,
          marginBottom: 18,
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 16,
            fontWeight: 'bold',
          }}
        >
          ← بازگشت
        </Text>
      </Pressable>

      <Text
        style={{
          color: OLIVE,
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
            backgroundColor: CARD,
            borderRadius: 15,
            padding: 25,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: BORDER,
          }}
        >
          <Text
            style={{
              color: SECONDARY,
              fontSize: 16,
            }}
          >
            در حال دریافت سفارش‌ها...
          </Text>
        </View>
      ) : orders.length === 0 ? (
        <View
          style={{
            backgroundColor: CARD,
            borderRadius: 15,
            padding: 25,
            alignItems: 'center',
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
            هنوز سفارشی ثبت نکرده‌اید.
          </Text>
        </View>
      ) : (
        orders.map((order) => (
          <View
            key={order.id}
            style={{
              backgroundColor: CARD,
              borderRadius: 16,
              padding: 18,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: BORDER,
            }}
          >
            <Text
              style={{
                color: TEXT,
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
                color: SECONDARY,
                fontSize: 15,
                textAlign: 'right',
                marginBottom: 8,
              }}
            >
              وزن: {order.weight} گرم
            </Text>

            <Text
              style={{
                color: SECONDARY,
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
                borderTopColor: BORDER,
                paddingTop: 12,
              }}
            >
              <Text
                style={{
                  color: statusColor(
                    order.status
                  ),
                  fontSize: 16,
                  fontWeight: 'bold',
                  textAlign: 'right',
                }}
              >
                وضعیت:{' '}
                {statusText(
                  order.status
                )}
              </Text>
            </View>

            {order.status ===
              'pending' && (
              <Pressable
                onPress={() =>
                  cancelOrder(order.id)
                }
                disabled={
                  cancellingOrderId ===
                  order.id
                }
                style={{
                  backgroundColor:
                    cancellingOrderId ===
                    order.id
                      ? '#CCCCCC'
                      : '#F5E8E8',
                  borderWidth: 1,
                  borderColor: DANGER,
                  borderRadius: 12,
                  padding: 14,
                  marginTop: 15,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: DANGER,
                    fontSize: 16,
                    fontWeight: 'bold',
                  }}
                >
                  {cancellingOrderId ===
                  order.id
                    ? 'در حال لغو...'
                    : 'لغو سفارش'}
                </Text>
              </Pressable>
            )}

            {order.status ===
              'approved' && (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/invoice',
                    params: {
                      orderId:
                        String(order.id),
                    },
                  })
                }
                style={{
                  backgroundColor: OLIVE,
                  borderRadius: 12,
                  padding: 14,
                  marginTop: 15,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontSize: 16,
                    fontWeight: 'bold',
                  }}
                >
                  مشاهده فاکتور
                </Text>
              </Pressable>
            )}

            {order.status ===
              'rejected' &&
              order.reason && (
                <View
                  style={{
                    backgroundColor: '#FAF0F0',
                    borderRadius: 10,
                    padding: 12,
                    marginTop: 12,
                    borderWidth: 1,
                    borderColor: '#E8C8C8',
                  }}
                >
                  <Text
                    style={{
                      color: DANGER,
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
                      color: TEXT,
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
          backgroundColor: CARD,
          borderWidth: 1,
          borderColor: OLIVE,
          borderRadius: 12,
          padding: 15,
          marginTop: 5,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 16,
            fontWeight: 'bold',
          }}
        >
          بروزرسانی سفارش‌ها
        </Text>
      </Pressable>
    </ScrollView>
  );
}