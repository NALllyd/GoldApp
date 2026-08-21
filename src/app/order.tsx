import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';

type GoldPrice = {
  gold_price: number | null;
};

export default function OrderScreen() {
  const [weight, setWeight] = useState('');
  const [pricePerGram, setPricePerGram] = useState(0);
  const [loadingPrice, setLoadingPrice] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadPrice();
  }, []);

  const convertNumbers = (value: string) => {
    return value
      .replace(/[۰-۹]/g, (digit) =>
        String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
      )
      .replace(/[٠-٩]/g, (digit) =>
        String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
      )
      .replace(/,/g, '')
      .replace(/٬/g, '')
      .replace(/\s/g, '')
      .trim();
  };

  const loadPrice = async () => {
    try {
      setLoadingPrice(true);

      setMessage(
        'در حال دریافت قیمت از دیتابیس...'
      );

      const { data, error } = await supabase
        .from('gold_prices')
        .select('gold_price')
        .order('id', { ascending: false })
        .limit(1)
        .maybeSingle();

      console.log(
        'Gold price data:',
        data
      );

      console.log(
        'Gold price error:',
        error
      );

      if (error) {
        setPricePerGram(0);

        setMessage(
          `خطا در دریافت قیمت: ${error.message}`
        );

        return;
      }

      if (
        !data ||
        data.gold_price === null ||
        data.gold_price === undefined
      ) {
        setPricePerGram(0);

        setMessage(
          'قیمت طلای آبشده در دیتابیس وارد نشده است.'
        );

        return;
      }

      const numericPrice = Number(
        data.gold_price
      );

      if (
        Number.isNaN(numericPrice) ||
        numericPrice <= 0
      ) {
        setPricePerGram(0);

        setMessage(
          'قیمت ثبت‌شده در دیتابیس معتبر نیست.'
        );

        return;
      }

      setPricePerGram(numericPrice);

      setMessage('');
    } catch (error) {
      console.log(
        'خطا در خواندن قیمت:',
        error
      );

      setPricePerGram(0);

      setMessage(
        `خطای اتصال: ${
          error instanceof Error
            ? error.message
            : String(error)
        }`
      );
    } finally {
      setLoadingPrice(false);
    }
  };

  const numericWeight = Number(
    convertNumbers(weight).replace(',', '.')
  );

  const totalPrice =
    numericWeight > 0 && pricePerGram > 0
      ? Math.round(
          numericWeight * pricePerGram
        )
      : 0;

  const submitOrder = async () => {
    setMessage('');

    if (numericWeight <= 0) {
      setMessage(
        'خطا: وزن طلا وارد نشده است.'
      );
      return;
    }

    if (pricePerGram <= 0) {
      setMessage(
        'خطا: قیمت طلای آبشده موجود نیست.'
      );
      return;
    }

    if (saving) {
      return;
    }

    try {
      setSaving(true);

      setMessage(
        'در حال بررسی اطلاعات مشتری...'
      );

      const savedLogin =
        await AsyncStorage.getItem(
          'customer_login'
        );

      console.log(
        'customer_login:',
        savedLogin
      );

      if (!savedLogin) {
        setMessage(
          'خطا: اطلاعات ورود مشتری پیدا نشد.'
        );
        return;
      }

      const customer =
        JSON.parse(savedLogin);

      console.log(
        'customer:',
        customer
      );

      if (!customer.id) {
        setMessage(
          'خطا: شناسه مشتری پیدا نشد.'
        );
        return;
      }

      setMessage(
        'در حال ارسال سفارش به دیتابیس...'
      );

      const { data, error } =
        await supabase
          .from('orders')
          .insert({
            weight: numericWeight.toString(),
            amount:
              totalPrice.toLocaleString(
                'fa-IR'
              ),
            status: 'pending',
            customer_id: customer.id,
            customer_username:
              customer.username,
          })
          .select()
          .single();

      console.log(
        'Supabase order data:',
        data
      );

      console.log(
        'Supabase order error:',
        error
      );

      if (error) {
        setMessage(
          `خطای دیتابیس: ${error.message}`
        );
        return;
      }

      setMessage(
        '✅ سفارش با موفقیت در دیتابیس ثبت شد.'
      );

      setWeight('');
    } catch (error) {
      console.log(
        'خطای ثبت سفارش:',
        error
      );

      setMessage(
        `خطای ثبت سفارش: ${
          error instanceof Error
            ? error.message
            : String(error)
        }`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#111111',
        padding: 20,
        paddingTop: 60,
      }}
    >
      <Text
        style={{
          color: '#D4AF37',
          fontSize: 28,
          fontWeight: 'bold',
          textAlign: 'right',
        }}
      >
        ثبت سفارش
      </Text>

      <Text
        style={{
          color: '#AAAAAA',
          fontSize: 15,
          textAlign: 'right',
          marginTop: 10,
        }}
      >
        وزن طلای مورد نظر خود را وارد کنید
      </Text>

      <View
        style={{
          backgroundColor: '#1C1C1C',
          borderRadius: 20,
          padding: 20,
          marginTop: 30,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 15,
            textAlign: 'right',
            marginBottom: 10,
          }}
        >
          وزن (گرم)
        </Text>

        <TextInput
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          placeholder="مثلاً 5"
          placeholderTextColor="#666666"
          style={{
            backgroundColor: '#111111',
            borderRadius: 12,
            borderWidth: 1,
            borderColor: '#333333',
            color: '#FFFFFF',
            fontSize: 22,
            padding: 15,
            textAlign: 'right',
          }}
        />

        <Text
          style={{
            color: '#999999',
            fontSize: 13,
            textAlign: 'right',
            marginTop: 20,
          }}
        >
          قیمت هر گرم
        </Text>

        <Text
          style={{
            color: '#D4AF37',
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'right',
            marginTop: 5,
          }}
        >
          {loadingPrice
            ? 'در حال دریافت قیمت...'
            : pricePerGram > 0
            ? `${pricePerGram.toLocaleString(
                'fa-IR'
              )} تومان`
            : 'قیمت وارد نشده'}
        </Text>

        <View
          style={{
            height: 1,
            backgroundColor: '#333333',
            marginVertical: 20,
          }}
        />

        <Text
          style={{
            color: '#999999',
            fontSize: 13,
            textAlign: 'right',
          }}
        >
          مبلغ تقریبی سفارش
        </Text>

        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 28,
            fontWeight: 'bold',
            textAlign: 'right',
            marginTop: 7,
          }}
        >
          {totalPrice.toLocaleString(
            'fa-IR'
          )}{' '}
          تومان
        </Text>
      </View>

      <TouchableOpacity
        onPress={submitOrder}
        disabled={
          saving || loadingPrice
        }
        style={{
          backgroundColor:
            saving || loadingPrice
              ? '#777777'
              : '#D4AF37',
          borderRadius: 15,
          padding: 18,
          marginTop: 25,
        }}
      >
        <Text
          style={{
            color: '#111111',
            fontSize: 17,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          {saving
            ? 'در حال ثبت...'
            : 'ثبت سفارش'}
        </Text>
      </TouchableOpacity>

      {message !== '' && (
        <View
          style={{
            backgroundColor: '#222222',
            borderRadius: 12,
            padding: 15,
            marginTop: 20,
            borderWidth: 1,
            borderColor: '#444444',
          }}
        >
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 15,
              textAlign: 'right',
            }}
          >
            {message}
          </Text>
        </View>
      )}
    </View>
  );
}