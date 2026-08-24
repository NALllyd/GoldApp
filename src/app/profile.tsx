import AsyncStorage from '@react-native-async-storage/async-storage';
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
import { supabase } from '../lib/supabase';

type Customer = {
  id: number;
  username: string;
  name: string;
  phone: string | null;
  address: string | null;
};

type OrderStatus =
  | 'pending'
  | 'approved'
  | 'rejected';

type Order = {
  id: number;
  weight: string;
  amount: string;
  status: OrderStatus;
  reason: string | null;
};

const OLIVE = '#6B7A3A';
const BACKGROUND = '#F5F6F0';
const CARD = '#FFFFFF';
const TEXT = '#222222';
const SECONDARY = '#777777';
const BORDER = '#DDE1D2';
const INPUT = '#F8F9F5';
const SUCCESS = '#4F7D45';
const DANGER = '#B94A48';

export default function ProfileScreen() {
  const [customer, setCustomer] =
    useState<Customer | null>(null);

  const [orders, setOrders] =
    useState<Order[]>([]);

  const [phone, setPhone] =
    useState('');

  const [address, setAddress] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [editing, setEditing] =
    useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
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

      const login =
        JSON.parse(savedLogin);

      if (!login?.id) {
        Alert.alert(
          'خطا',
          'اطلاعات حساب مشتری پیدا نشد.'
        );

        router.replace('/login');
        return;
      }

      const { data: customerData, error: customerError } =
        await supabase
          .from('customers')
          .select(
            'id, username, name, phone, address'
          )
          .eq('id', login.id)
          .maybeSingle();

      if (customerError) {
        console.log(
          'خطا در دریافت پروفایل:',
          customerError
        );

        Alert.alert(
          'خطا',
          `دریافت اطلاعات پروفایل انجام نشد: ${customerError.message}`
        );

        return;
      }

      if (!customerData) {
        Alert.alert(
          'خطا',
          'اطلاعات مشتری پیدا نشد.'
        );

        return;
      }

      const customerInfo =
        customerData as Customer;

      setCustomer(customerInfo);
      setPhone(customerInfo.phone || '');
      setAddress(customerInfo.address || '');

      const { data: ordersData, error: ordersError } =
        await supabase
          .from('orders')
          .select(
            'id, weight, amount, status, reason'
          )
          .eq(
            'customer_id',
            login.id
          )
          .order('id', {
            ascending: false,
          });

      if (ordersError) {
        console.log(
          'خطا در دریافت سابقه سفارش‌ها:',
          ordersError
        );

        return;
      }

      setOrders(
        (ordersData || []) as Order[]
      );
    } catch (error) {
      console.log(
        'خطا در دریافت پروفایل:',
        error
      );

      Alert.alert(
        'خطا',
        'دریافت اطلاعات پروفایل انجام نشد.'
      );
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!customer) {
      return;
    }

    if (saving) {
      return;
    }

    try {
      setSaving(true);

      const { data, error } =
        await supabase
          .from('customers')
          .update({
            phone: phone.trim() || null,
            address: address.trim() || null,
          })
          .eq(
            'id',
            customer.id
          )
          .select(
            'id, username, name, phone, address'
          )
          .single();

      if (error) {
        console.log(
          'خطا در ذخیره پروفایل:',
          error
        );

        Alert.alert(
          'خطا',
          `ذخیره اطلاعات انجام نشد: ${error.message}`
        );

        return;
      }

      setCustomer(
        data as Customer
      );

      setPhone(data.phone || '');
      setAddress(data.address || '');

      setEditing(false);

      Alert.alert(
        'انجام شد',
        'اطلاعات پروفایل با موفقیت ذخیره شد.'
      );
    } catch (error) {
      console.log(
        'خطا در ذخیره پروفایل:',
        error
      );

      Alert.alert(
        'خطا',
        'ذخیره اطلاعات انجام نشد.'
      );
    } finally {
      setSaving(false);
    }
  };

  const totalOrders =
    orders.length;

  const approvedOrders =
    orders.filter(
      (order) =>
        order.status === 'approved'
    ).length;

  const pendingOrders =
    orders.filter(
      (order) =>
        order.status === 'pending'
    ).length;

  const rejectedOrders =
    orders.filter(
      (order) =>
        order.status === 'rejected'
    ).length;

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

  const statusColor = (
    status: OrderStatus
  ) => {
    if (status === 'approved') {
      return SUCCESS;
    }

    if (status === 'rejected') {
      return DANGER;
    }

    return OLIVE;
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
            fontSize: 19,
            fontWeight: 'bold',
          }}
        >
          در حال دریافت پروفایل...
        </Text>
      </View>
    );
  }

  if (!customer) {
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

      <Text
        style={{
          color: OLIVE,
          fontSize: 30,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 25,
        }}
      >
        پروفایل من
      </Text>

      {/* اطلاعات مشتری */}

      <View
        style={{
          backgroundColor: CARD,
          borderRadius: 18,
          padding: 20,
          borderWidth: 1,
          borderColor: BORDER,
          marginBottom: 18,
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'right',
            marginBottom: 18,
          }}
        >
          اطلاعات مشتری
        </Text>

        <ProfileRow
          title="نام و نام خانوادگی"
          value={customer.name || '---'}
        />

        <ProfileRow
          title="نام کاربری"
          value={customer.username || '---'}
        />
      </View>

      {/* اطلاعات تماس */}

      <View
        style={{
          backgroundColor: CARD,
          borderRadius: 18,
          padding: 20,
          borderWidth: 1,
          borderColor: BORDER,
          marginBottom: 18,
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'right',
            marginBottom: 18,
          }}
        >
          اطلاعات تماس
        </Text>

        {editing ? (
          <View>
            <Text
              style={{
                color: SECONDARY,
                fontSize: 14,
                textAlign: 'right',
                marginBottom: 7,
              }}
            >
              شماره موبایل
            </Text>

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="شماره موبایل"
              placeholderTextColor="#999999"
              keyboardType="phone-pad"
              style={{
                backgroundColor: INPUT,
                color: TEXT,
                borderWidth: 1,
                borderColor: BORDER,
                borderRadius: 10,
                padding: 13,
                textAlign: 'right',
                marginBottom: 15,
              }}
            />

            <Text
              style={{
                color: SECONDARY,
                fontSize: 14,
                textAlign: 'right',
                marginBottom: 7,
              }}
            >
              آدرس
            </Text>

            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="آدرس"
              placeholderTextColor="#999999"
              multiline
              style={{
                backgroundColor: INPUT,
                color: TEXT,
                borderWidth: 1,
                borderColor: BORDER,
                borderRadius: 10,
                padding: 13,
                minHeight: 90,
                textAlign: 'right',
                textAlignVertical: 'top',
                marginBottom: 15,
              }}
            />

            <Pressable
              onPress={saveProfile}
              disabled={saving}
              style={{
                backgroundColor: saving
                  ? '#A5AA9A'
                  : OLIVE,
                borderRadius: 11,
                padding: 14,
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
                {saving
                  ? 'در حال ذخیره...'
                  : 'ذخیره اطلاعات'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setPhone(
                  customer.phone || ''
                );

                setAddress(
                  customer.address || ''
                );

                setEditing(false);
              }}
              disabled={saving}
              style={{
                backgroundColor: '#F0F1EB',
                borderWidth: 1,
                borderColor: OLIVE,
                borderRadius: 11,
                padding: 14,
                alignItems: 'center',
                marginTop: 10,
              }}
            >
              <Text
                style={{
                  color: OLIVE,
                  fontSize: 16,
                  fontWeight: 'bold',
                }}
              >
                لغو
              </Text>
            </Pressable>
          </View>
        ) : (
          <View>
            <ProfileRow
              title="شماره موبایل"
              value={
                customer.phone || 'ثبت نشده'
              }
            />

            <ProfileRow
              title="آدرس"
              value={
                customer.address || 'ثبت نشده'
              }
            />

            <Pressable
              onPress={() =>
                setEditing(true)
              }
              style={{
                backgroundColor: '#F0F1EB',
                borderWidth: 1,
                borderColor: OLIVE,
                borderRadius: 11,
                padding: 13,
                alignItems: 'center',
                marginTop: 5,
              }}
            >
              <Text
                style={{
                  color: OLIVE,
                  fontSize: 16,
                  fontWeight: 'bold',
                }}
              >
                ویرایش اطلاعات تماس
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* آمار سفارش‌ها */}

      <View
        style={{
          backgroundColor: CARD,
          borderRadius: 18,
          padding: 20,
          borderWidth: 1,
          borderColor: BORDER,
          marginBottom: 18,
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'right',
            marginBottom: 18,
          }}
        >
          خلاصه سفارش‌ها
        </Text>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <StatCard
            title="کل سفارش‌ها"
            value={totalOrders}
            color={OLIVE}
          />

          <StatCard
            title="تأیید شده"
            value={approvedOrders}
            color={SUCCESS}
          />

          <StatCard
            title="در انتظار"
            value={pendingOrders}
            color={OLIVE}
          />

          <StatCard
            title="رد شده"
            value={rejectedOrders}
            color={DANGER}
          />
        </View>
      </View>

      {/* سابقه سفارش‌ها */}

      <View
        style={{
          backgroundColor: CARD,
          borderRadius: 18,
          padding: 20,
          borderWidth: 1,
          borderColor: BORDER,
        }}
      >
        <Text
          style={{
            color: OLIVE,
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'right',
            marginBottom: 18,
          }}
        >
          سابقه سفارش‌ها
        </Text>

        {orders.length === 0 ? (
          <Text
            style={{
              color: SECONDARY,
              textAlign: 'center',
              paddingVertical: 15,
            }}
          >
            هنوز سفارشی ثبت نکرده‌اید.
          </Text>
        ) : (
          orders.map((order) => (
            <View
              key={order.id}
              style={{
                borderWidth: 1,
                borderColor: BORDER,
                borderRadius: 13,
                padding: 15,
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  color: TEXT,
                  fontSize: 17,
                  fontWeight: 'bold',
                  textAlign: 'right',
                }}
              >
                سفارش #{order.id}
              </Text>

              <Text
                style={{
                  color: SECONDARY,
                  marginTop: 8,
                  textAlign: 'right',
                }}
              >
                وزن: {order.weight} گرم
              </Text>

              <Text
                style={{
                  color: SECONDARY,
                  marginTop: 5,
                  textAlign: 'right',
                }}
              >
                مبلغ: {order.amount} تومان
              </Text>

              <Text
                style={{
                  color: statusColor(
                    order.status
                  ),
                  fontWeight: 'bold',
                  marginTop: 8,
                  textAlign: 'right',
                }}
              >
                وضعیت: {statusText(
                  order.status
                )}
              </Text>

              {order.status ===
                'rejected' &&
                order.reason && (
                  <View
                    style={{
                      backgroundColor: '#FAF0F0',
                      borderRadius: 9,
                      padding: 10,
                      marginTop: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: DANGER,
                        fontWeight: 'bold',
                        textAlign: 'right',
                      }}
                    >
                      دلیل رد:
                    </Text>

                    <Text
                      style={{
                        color: TEXT,
                        marginTop: 4,
                        textAlign: 'right',
                        lineHeight: 21,
                      }}
                    >
                      {order.reason}
                    </Text>
                  </View>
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
                    borderRadius: 10,
                    padding: 12,
                    marginTop: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontWeight: 'bold',
                    }}
                  >
                    مشاهده فاکتور
                  </Text>
                </Pressable>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function ProfileRow({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <View
      style={{
        marginBottom: 13,
      }}
    >
      <Text
        style={{
          color: SECONDARY,
          fontSize: 13,
          textAlign: 'right',
          marginBottom: 4,
        }}
      >
        {title}
      </Text>

      <Text
        style={{
          color: TEXT,
          fontSize: 16,
          fontWeight: 'bold',
          textAlign: 'right',
          lineHeight: 24,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <View
      style={{
        width: '48%',
        backgroundColor: '#F8F9F5',
        borderRadius: 12,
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
          textAlign: 'center',
        }}
      >
        {title}
      </Text>

      <Text
        style={{
          color,
          fontSize: 25,
          fontWeight: 'bold',
          marginTop: 6,
        }}
      >
        {value}
      </Text>
    </View>
  );
}