import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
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
  | 'rejected';

type Order = {
  id: number;
  weight: string;
  amount: string;
  price_per_gram: number | null;
  status: OrderStatus;
  customer_id: number | null;
  customer_username: string | null;
  reason: string | null;
  created_at: string | null;
};

const OLIVE = '#6B7A3A';
const BACKGROUND = '#F5F6F0';
const CARD = '#FFFFFF';
const TEXT = '#222222';
const SECONDARY = '#777777';
const BORDER = '#DDE1D2';
const SUCCESS = '#4F7D45';

const SHOP_NAME = 'سکه و طلای آبشده فرضی';
const SHOP_PHONE = '09363960258';
const SHOP_ADDRESS = 'خیابان امام، پاساژ اسکندرزاده';

export default function InvoiceScreen() {
  const { orderId } =
    useLocalSearchParams<{
      orderId: string;
    }>();

  const [order, setOrder] =
    useState<Order | null>(null);

  const [customerName, setCustomerName] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadInvoice();
  }, []);

  const loadInvoice = async () => {
    try {
      setLoading(true);

      if (!orderId) {
        Alert.alert(
          'خطا',
          'شماره سفارش پیدا نشد.'
        );
        router.back();
        return;
      }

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

        router.back();
        return;
      }

      setCustomerName(
        customer.name ||
          customer.username ||
          ''
      );

      const { data, error } =
        await supabase
          .from('orders')
          .select(
            'id, weight, amount, price_per_gram, status, customer_id, customer_username, reason, created_at'
          )
          .eq(
            'id',
            Number(orderId)
          )
          .eq(
            'customer_id',
            customer.id
          )
          .maybeSingle();

      if (error) {
        console.log(
          'خطا در دریافت فاکتور:',
          error
        );

        Alert.alert(
          'خطا',
          `دریافت فاکتور انجام نشد: ${error.message}`
        );

        router.back();
        return;
      }

      if (!data) {
        Alert.alert(
          'خطا',
          'سفارش مورد نظر پیدا نشد.'
        );

        router.back();
        return;
      }

      if (data.status !== 'approved') {
        Alert.alert(
          'توجه',
          'فقط سفارش‌های تأییدشده دارای فاکتور هستند.'
        );

        router.back();
        return;
      }

      setOrder(data as Order);
    } catch (error) {
      console.log(
        'خطا در دریافت فاکتور:',
        error
      );

      Alert.alert(
        'خطا',
        'دریافت فاکتور انجام نشد.'
      );

      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (
    value: string | null
  ) => {
    if (!value) {
      return '---';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '---';
    }

    return date.toLocaleDateString(
      'fa-IR'
    );
  };

  const formatTime = (
    value: string | null
  ) => {
    if (!value) {
      return '---';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '---';
    }

    return date.toLocaleTimeString(
      'fa-IR',
      {
        hour: '2-digit',
        minute: '2-digit',
      }
    );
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
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          در حال دریافت فاکتور...
        </Text>
      </View>
    );
  }

  if (!order) {
    return null;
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
          marginBottom: 20,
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

      <View
        style={{
          backgroundColor: CARD,
          borderRadius: 20,
          padding: 22,
          borderWidth: 1,
          borderColor: BORDER,
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 26,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          {SHOP_NAME}
        </Text>

        <Text
          style={{
            color: SECONDARY,
            fontSize: 14,
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          شماره تماس: {SHOP_PHONE}
        </Text>

        <Text
          style={{
            color: SECONDARY,
            fontSize: 14,
            textAlign: 'center',
            marginTop: 5,
            lineHeight: 22,
          }}
        >
          آدرس: {SHOP_ADDRESS}
        </Text>

        <View
          style={{
            height: 1,
            backgroundColor: BORDER,
            marginVertical: 20,
          }}
        />

        <Text
          style={{
            color: OLIVE,
            fontSize: 28,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          فاکتور فروش
        </Text>

        <Text
          style={{
            color: SECONDARY,
            fontSize: 14,
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          طلای آبشده
        </Text>

        <View
          style={{
            height: 1,
            backgroundColor: BORDER,
            marginVertical: 22,
          }}
        />

        <InvoiceRow
          title="شماره فاکتور"
          value={`#${order.id}`}
        />

        <InvoiceRow
          title="نام مشتری"
          value={
            customerName ||
            order.customer_username ||
            '---'
          }
        />

        <InvoiceRow
          title="نام کاربری"
          value={
            order.customer_username ||
            '---'
          }
        />

        <InvoiceRow
          title="تاریخ"
          value={formatDate(
            order.created_at
          )}
        />

        <InvoiceRow
          title="ساعت"
          value={formatTime(
            order.created_at
          )}
        />

        <View
          style={{
            height: 1,
            backgroundColor: BORDER,
            marginVertical: 18,
          }}
        />

        <InvoiceRow
          title="وزن طلا"
          value={`${order.weight} گرم`}
        />

        <InvoiceRow
          title="قیمت هر گرم"
          value={
            order.price_per_gram !== null
              ? `${Number(
                  order.price_per_gram
                ).toLocaleString(
                  'fa-IR'
                )} تومان`
              : '---'
          }
        />

        <View
          style={{
            backgroundColor: '#F5F7EE',
            borderRadius: 14,
            padding: 18,
            marginTop: 15,
            borderWidth: 1,
            borderColor: BORDER,
          }}
        >
          <Text
            style={{
              color: SECONDARY,
              fontSize: 14,
              textAlign: 'center',
            }}
          >
            مبلغ نهایی
          </Text>

          <Text
            style={{
              color: OLIVE,
              fontSize: 27,
              fontWeight: 'bold',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            {order.amount} تومان
          </Text>
        </View>

        <View
          style={{
            backgroundColor: '#EEF5EB',
            borderRadius: 12,
            padding: 13,
            marginTop: 18,
            borderWidth: 1,
            borderColor: '#C9DCC5',
          }}
        >
          <Text
            style={{
              color: SUCCESS,
              fontSize: 15,
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          >
            ✓ سفارش تأیید شده است
          </Text>
        </View>

        <View
          style={{
            marginTop: 25,
            paddingTop: 15,
            borderTopWidth: 1,
            borderTopColor: BORDER,
          }}
        >
          <Text
            style={{
              color: SECONDARY,
              fontSize: 12,
              textAlign: 'center',
              lineHeight: 20,
            }}
          >
            این فاکتور بر اساس اطلاعات ثبت‌شده
            هنگام سفارش صادر شده است.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function InvoiceRow({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 13,
      }}
    >
      <Text
        style={{
          color: TEXT,
          fontSize: 15,
          fontWeight: 'bold',
          flex: 1,
        }}
      >
        {value}
      </Text>

      <Text
        style={{
          color: SECONDARY,
          fontSize: 14,
          textAlign: 'right',
          marginLeft: 15,
        }}
      >
        {title}
      </Text>
    </View>
  );
}