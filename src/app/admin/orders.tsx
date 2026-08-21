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
        console.log(
          'خطا در خواندن سفارش‌ها از Supabase:',
          error
        );

        Alert.alert(
          'خطا',
          'دریافت سفارش‌ها از سرور انجام نشد.'
        );

        return;
      }

      setOrders((data || []) as Order[]);
    } catch (error) {
      console.log(
        'خطا در خواندن سفارش‌ها:',
        error
      );

      Alert.alert(
        'خطا',
        'دریافت سفارش‌ها انجام نشد.'
      );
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
        console.log(
          'خطا در تأیید سفارش:',
          error
        );

        Alert.alert(
          'خطا',
          'تأیید سفارش انجام نشد.'
        );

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

      Alert.alert(
        'انجام شد',
        'سفارش تأیید شد.'
      );
    } catch (error) {
      console.log(
        'خطا در تأیید سفارش:',
        error
      );

      Alert.alert(
        'خطا',
        'تأیید سفارش انجام نشد.'
      );
    }
  };

  const rejectOrder = async (id: number) => {
    const reason =
      rejectReasons[id]?.trim();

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
        console.log(
          'خطا در رد سفارش:',
          error
        );

        Alert.alert(
          'خطا',
          'رد سفارش انجام نشد.'
        );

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

      Alert.alert(
        'انجام شد',
        'سفارش رد شد.'
      );
    } catch (error) {
      console.log(
        'خطا در رد سفارش:',
        error
      );

      Alert.alert(
        'خطا',
        'رد سفارش انجام نشد.'
      );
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

    return 'در انتظار بررسی';
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: '#111',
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
            backgroundColor: '#222',
            borderRadius: 14,
            padding: 25,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#999',
              fontSize: 16,
            }}
          >
            در حال دریافت سفارش‌ها...
          </Text>
        </View>
      ) : orders.length === 0 ? (
        <View
          style={{
            backgroundColor: '#222',
            borderRadius: 14,
            padding: 25,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#999',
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
              backgroundColor: '#222',
              borderRadius: 14,
              padding: 18,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: '#444',
            }}
          >
            <Text
              style={{
                color: '#fff',
                fontSize: 18,
                marginBottom: 8,
              }}
            >
              سفارش #{order.id}
            </Text>

            {order.customer_username && (
              <Text
                style={{
                  color: '#aaa',
                  marginBottom: 6,
                }}
              >
                مشتری: {order.customer_username}
              </Text>
            )}

            <Text
              style={{
                color: '#ccc',
                marginBottom: 6,
              }}
            >
              وزن: {order.weight} گرم
            </Text>

            <Text
              style={{
                color: '#ccc',
                marginBottom: 10,
              }}
            >
              مبلغ: {order.amount} تومان
            </Text>

            <Text
              style={{
                color: '#D4AF37',
                fontWeight: 'bold',
                marginBottom: 12,
              }}
            >
              وضعیت: {statusText(order.status)}
            </Text>

            {order.reason && (
              <Text
                style={{
                  color: '#ff7777',
                  marginBottom: 12,
                }}
              >
                دلیل رد: {order.reason}
              </Text>
            )}

            {order.status === 'pending' && (
              <View>
                <TextInput
                  value={
                    rejectReasons[order.id] || ''
                  }
                  onChangeText={(text) =>
                    setRejectReasons(
                      (currentReasons) => ({
                        ...currentReasons,
                        [order.id]: text,
                      })
                    )
                  }
                  placeholder="در صورت رد، دلیل را وارد کنید"
                  placeholderTextColor="#777"
                  multiline
                  style={{
                    backgroundColor: '#111',
                    color: '#fff',
                    borderWidth: 1,
                    borderColor: '#444',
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
                      backgroundColor: '#1f6b3a',
                      padding: 12,
                      borderRadius: 8,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#fff',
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
                      backgroundColor: '#8b2d2d',
                      padding: 12,
                      borderRadius: 8,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#fff',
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