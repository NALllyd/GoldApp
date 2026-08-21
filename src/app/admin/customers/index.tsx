import { useEffect, useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { supabase } from '../../../lib/supabase';

type Customer = {
  id: number;
  username: string;
  password: string;
  name: string;
  is_admin: boolean;
};

export default function CustomersScreen() {
  const [customers, setCustomers] = useState<Customer[]>(
    []
  );

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingCustomerId, setEditingCustomerId] =
    useState<number | null>(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('customers')
        .select(
          'id, username, password, name, is_admin'
        )
        .order('id', {
          ascending: false,
        });

      if (error) {
        console.log(
          'خطا در دریافت مشتری‌ها:',
          error
        );

        Alert.alert(
          'خطا',
          'دریافت مشتری‌ها انجام نشد.'
        );

        return;
      }

      setCustomers(
        (data || []) as Customer[]
      );
    } catch (error) {
      console.log(
        'خطا در دریافت مشتری‌ها:',
        error
      );

      Alert.alert(
        'خطا',
        'دریافت مشتری‌ها انجام نشد.'
      );
    } finally {
      setLoading(false);
    }
  };

  const addCustomer = async () => {
    if (
      !username.trim() ||
      !password.trim() ||
      !name.trim()
    ) {
      Alert.alert(
        'توجه',
        'لطفاً نام، نام کاربری و رمز عبور را وارد کنید.'
      );

      return;
    }

    if (saving) {
      return;
    }

    try {
      setSaving(true);

      const { data, error } = await supabase
        .from('customers')
        .insert({
          username: username.trim(),
          password: password.trim(),
          name: name.trim(),
          is_admin: false,
        })
        .select(
          'id, username, password, name, is_admin'
        )
        .single();

      if (error) {
        console.log(
          'خطا در ساخت مشتری:',
          error
        );

        Alert.alert(
          'خطا',
          error.message
        );

        return;
      }

      setCustomers((current) => [
        data as Customer,
        ...current,
      ]);

      setUsername('');
      setPassword('');
      setName('');

      Alert.alert(
        'انجام شد',
        'مشتری با موفقیت ساخته شد.'
      );
    } catch (error) {
      console.log(
        'خطا در ساخت مشتری:',
        error
      );

      Alert.alert(
        'خطا',
        'ساخت مشتری انجام نشد.'
      );
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (customer: Customer) => {
    setEditingCustomerId(customer.id);
    setName(customer.name);
    setUsername(customer.username);
    setPassword(customer.password);
  };

  const cancelEditing = () => {
    setEditingCustomerId(null);
    setName('');
    setUsername('');
    setPassword('');
  };

  const updateCustomer = async () => {
    if (editingCustomerId === null) {
      return;
    }

    if (
      !username.trim() ||
      !password.trim() ||
      !name.trim()
    ) {
      Alert.alert(
        'توجه',
        'لطفاً نام، نام کاربری و رمز عبور را وارد کنید.'
      );

      return;
    }

    if (saving) {
      return;
    }

    try {
      setSaving(true);

      const { data, error } = await supabase
        .from('customers')
        .update({
          username: username.trim(),
          password: password.trim(),
          name: name.trim(),
        })
        .eq('id', editingCustomerId)
        .select(
          'id, username, password, name, is_admin'
        )
        .single();

      if (error) {
        console.log(
          'خطا در ویرایش مشتری:',
          error
        );

        Alert.alert(
          'خطا',
          error.message
        );

        return;
      }

      setCustomers((current) =>
        current.map((customer) =>
          customer.id === editingCustomerId
            ? (data as Customer)
            : customer
        )
      );

      setEditingCustomerId(null);
      setUsername('');
      setPassword('');
      setName('');

      Alert.alert(
        'انجام شد',
        'اطلاعات مشتری با موفقیت ویرایش شد.'
      );
    } catch (error) {
      console.log(
        'خطا در ویرایش مشتری:',
        error
      );

      Alert.alert(
        'خطا',
        'ویرایش مشتری انجام نشد.'
      );
    } finally {
      setSaving(false);
    }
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
        مدیریت مشتری‌ها
      </Text>

      <View
        style={{
          backgroundColor: '#222',
          borderRadius: 16,
          padding: 18,
          marginBottom: 25,
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'right',
            marginBottom: 20,
          }}
        >
          {editingCustomerId !== null
            ? 'ویرایش مشتری'
            : 'افزودن مشتری جدید'}
        </Text>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="نام مشتری"
          placeholderTextColor="#777"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 14,
            textAlign: 'right',
            marginBottom: 12,
          }}
        />

        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="نام کاربری"
          placeholderTextColor="#777"
          autoCapitalize="none"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 14,
            textAlign: 'right',
            marginBottom: 12,
          }}
        />

        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="رمز عبور"
          placeholderTextColor="#777"
          secureTextEntry
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 14,
            textAlign: 'right',
            marginBottom: 15,
          }}
        />

        {editingCustomerId !== null ? (
          <View>
            <Pressable
              onPress={updateCustomer}
              disabled={saving}
              style={{
                backgroundColor: saving
                  ? '#777'
                  : '#D4AF37',
                borderRadius: 10,
                padding: 15,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#111',
                  fontSize: 17,
                  fontWeight: 'bold',
                }}
              >
                {saving
                  ? 'در حال ذخیره...'
                  : 'ذخیره تغییرات'}
              </Text>
            </Pressable>

            <Pressable
              onPress={cancelEditing}
              disabled={saving}
              style={{
                backgroundColor: '#333',
                borderRadius: 10,
                padding: 15,
                alignItems: 'center',
                marginTop: 10,
              }}
            >
              <Text
                style={{
                  color: '#D4AF37',
                  fontSize: 17,
                  fontWeight: 'bold',
                }}
              >
                لغو ویرایش
              </Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={addCustomer}
            disabled={saving}
            style={{
              backgroundColor: saving
                ? '#777'
                : '#D4AF37',
              borderRadius: 10,
              padding: 15,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: '#111',
                fontSize: 17,
                fontWeight: 'bold',
              }}
            >
              {saving
                ? 'در حال ذخیره...'
                : 'افزودن مشتری'}
            </Text>
          </Pressable>
        )}
      </View>

      <Text
        style={{
          color: '#fff',
          fontSize: 20,
          fontWeight: 'bold',
          textAlign: 'right',
          marginBottom: 12,
        }}
      >
        مشتری‌های موجود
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
            }}
          >
            در حال دریافت مشتری‌ها...
          </Text>
        </View>
      ) : customers.length === 0 ? (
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
            }}
          >
            هنوز مشتری‌ای ثبت نشده است.
          </Text>
        </View>
      ) : (
        customers.map((customer) => (
          <View
            key={customer.id}
            style={{
              backgroundColor: '#222',
              borderRadius: 14,
              padding: 18,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: customer.is_admin
                ? '#D4AF37'
                : '#444',
            }}
          >
            <Text
              style={{
                color: '#fff',
                fontSize: 18,
                fontWeight: 'bold',
                textAlign: 'right',
              }}
            >
              {customer.name}
            </Text>

            <Text
              style={{
                color: '#aaa',
                marginTop: 8,
                textAlign: 'right',
              }}
            >
              نام کاربری: {customer.username}
            </Text>

            <Text
              style={{
                color: customer.is_admin
                  ? '#D4AF37'
                  : '#999',
                marginTop: 8,
                fontWeight: 'bold',
                textAlign: 'right',
              }}
            >
              {customer.is_admin
                ? 'مدیر'
                : 'مشتری'}
            </Text>

            <Pressable
              onPress={() =>
                startEditing(customer)
              }
              style={{
                backgroundColor: '#333',
                borderWidth: 1,
                borderColor: '#D4AF37',
                borderRadius: 10,
                padding: 12,
                marginTop: 15,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#D4AF37',
                  fontWeight: 'bold',
                }}
              >
                ویرایش
              </Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}