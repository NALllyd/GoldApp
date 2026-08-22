import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { supabase } from '../../lib/supabase';

type OrderStatus = 'pending' | 'approved' | 'rejected';

type Order = {
  id: number;
  weight: string;
  amount: string;
  status: OrderStatus;
  reason?: string | null;
  customer_id?: number | null;
  customer_username?: string | null;
};

const OLIVE = '#6B7A3A';
const OLIVE_DARK = '#556B2F';
const BACKGROUND = '#F5F6F0';
const CARD = '#FFFFFF';
const TEXT = '#222222';
const SECONDARY = '#777777';
const BORDER = '#DDE1D2';
const INPUT = '#F8F9F5';
const SUCCESS = '#5F8A3A';
const DANGER = '#B94A48';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [rejectReasons, setRejectReasons] = useState<{
    [key: number]: string;
  }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('id', { ascending: false });

      if (error) {
        console.log('خطا در خواندن سفارش‌ها:', error);
        Alert.alert('خطا', 'دریافت سفارش‌ها از سرور انجام نشد.');
        return;
      }

      setOrders((data || []) as Order[]);
    } catch (error) {
      console.log('خطا در خواندن سفارش‌ها:', error);
      Alert.alert('خطا', 'دریافت سفارش‌ها انجام نشد.');
    } finally {
      setLoading(false);
    }
  };

  const approveOrder = async (id: number) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'approved',
          reason: null,
        })
        .eq('id', id);

      if (error) {
        Alert.alert('خطا', 'تأیید سفارش انجام نشد.');
        return;
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === id
            ? {
                ...order,
                status: 'approved',
                reason: null,
              }
            : order
        )
      );

      Alert.alert('انجام شد', 'سفارش تأیید شد.');
    } catch (error) {
      console.log('خطا در تأیید سفارش:', error);
      Alert.alert('خطا', 'تأیید سفارش انجام نشد.');
    }
  };

  const rejectOrder = async (id: number) => {
    const reason = rejectReasons[id]?.trim();

    if (!reason) {
      Alert.alert(
        'توجه',
        'لطفاً دلیل رد سفارش را وارد کنید.'
      );
      return;
    }

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'rejected',
          reason: reason,
        })
        .eq('id', id);

      if (error) {
        Alert.alert('خطا', 'رد سفارش انجام نشد.');
        return;
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === id
            ? {
                ...order,
                status: 'rejected',
                reason: reason,
              }
            : order
        )
      );

      setRejectReasons((currentReasons) => {
        const updatedReasons = {
          ...currentReasons,
        };

        delete updatedReasons[id];

        return updatedReasons;
      });

      Alert.alert('انجام شد', 'سفارش رد شد.');
    } catch (error) {
      console.log('خطا در رد سفارش:', error);
      Alert.alert('خطا', 'رد سفارش انجام نشد.');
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
      return SUCCESS;
    }

    if (status === 'rejected') {
      return DANGER;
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
        paddingBottom: 40,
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
            color: OLIVE_DARK,
            fontSize: 16,
            fontWeight: 'bold',
          }}
        >
          ← بازگشت
        </Text>
      </Pressable>

      <Text
        style={{
          color: OLIVE_DARK,
          fontSize: 28,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 25,
        }}
      >
        مدیریت سفارش‌ها
      </Text>

      {loading ? (
        <View
          style={{
            backgroundColor: CARD,
            borderRadius: 14,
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
            borderRadius: 14,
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
            هنوز سفارشی ثبت نشده است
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
                fontSize: 18,
                fontWeight: 'bold',
                marginBottom: 10,
                textAlign: 'right',
              }}
            >
              سفارش #{order.id}
            </Text>

            {order.customer_username && (
              <Text
                style={{
                  color: SECONDARY,
                  marginBottom: 6,
                  textAlign: 'right',
                }}
              >
                مشتری: {order.customer_username}
              </Text>
            )}

            <Text
              style={{
                color: SECONDARY,
                marginBottom: 6,
                textAlign: 'right',
              }}
            >
              وزن: {order.weight} گرم
            </Text>

            <Text
              style={{
                color: SECONDARY,
                marginBottom: 10,
                textAlign: 'right',
              }}
            >
              مبلغ: {order.amount} تومان
            </Text>

            <View
              style={{
                backgroundColor: '#F5F7EF',
                borderRadius: 10,
                padding: 10,
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  color: statusColor(order.status),
                  fontWeight: 'bold',
                  textAlign: 'right',
                }}
              >
                وضعیت: {statusText(order.status)}
              </Text>
            </View>

            {order.reason && (
              <View
                style={{
                  backgroundColor: '#FFF5F5',
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: '#E8CCCC',
                }}
              >
                <Text
                  style={{
                    color: DANGER,
                    marginBottom: 4,
                    fontWeight: 'bold',
                    textAlign: 'right',
                  }}
                >
                  دلیل رد:
                </Text>

                <Text
                  style={{
                    color: TEXT,
                    textAlign: 'right',
                    lineHeight: 22,
                  }}
                >
                  {order.reason}
                </Text>
              </View>
            )}

            {order.status === 'pending' && (
              <View>
                <TextInput
                  value={rejectReasons[order.id] || ''}
                  onChangeText={(text) =>
                    setRejectReasons(
                      (currentReasons) => ({
                        ...currentReasons,
                        [order.id]: text,
                      })
                    )
                  }
                  placeholder="در صورت رد، دلیل را وارد کنید"
                  placeholderTextColor="#999999"
                  multiline
                  style={{
                    backgroundColor: INPUT,
                    color: TEXT,
                    borderWidth: 1,
                    borderColor: BORDER,
                    borderRadius: 10,
                    padding: 12,
                    minHeight: 70,
                    textAlign: 'right',
                    marginBottom: 12,
                  }}
                />

                <View
                  style={{
                    flexDirection: 'row',
                    gap: 10,
                  }}
                >
                  <Pressable
                    onPress={() =>
                      approveOrder(order.id)
                    }
                    style={{
                      flex: 1,
                      backgroundColor: SUCCESS,
                      padding: 12,
                      borderRadius: 8,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                      }}
                    >
                      تأیید
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      rejectOrder(order.id)
                    }
                    style={{
                      flex: 1,
                      backgroundColor: DANGER,
                      padding: 12,
                      borderRadius: 8,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                      }}
                    >
                      رد سفارش
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}