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

export default function PricesScreen() {
  const [goldPrice, setGoldPrice] = useState('');
  const [mazeneBuy, setMazeneBuy] = useState('');
  const [mazeneSell, setMazeneSell] = useState('');
  const [quarterCoin, setQuarterCoin] = useState('');
  const [halfCoin, setHalfCoin] = useState('');
  const [fullCoin, setFullCoin] = useState('');
  const [fullDownCoin, setFullDownCoin] = useState('');

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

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

  const formatPrice = (value: number | null) => {
    if (value === null || value === undefined) {
      return '';
    }

    return value.toLocaleString('en-US');
  };

  useEffect(() => {
    loadCurrentPrices();
  }, []);

  const loadCurrentPrices = async () => {
    try {
      setLoading(true);
      setMessage('');

      const { data, error } = await supabase
        .from('gold_prices')
        .select(
          'id, gold_price, mozane_buy, mozane_sell, quarter_coin, half_coin, full_coin, full_down_coin, updated_at'
        )
        .eq('id', 5)
        .maybeSingle();

      if (error) {
        console.log('خطای دریافت قیمت‌ها:', error);
        setMessage(`خطای دریافت قیمت‌ها: ${error.message}`);
        return;
      }

      if (!data) {
        setMessage('رکورد قیمت‌ها پیدا نشد.');
        return;
      }

      setGoldPrice(formatPrice(data.gold_price));
      setMazeneBuy(formatPrice(data.mozane_buy));
      setMazeneSell(formatPrice(data.mozane_sell));
      setQuarterCoin(formatPrice(data.quarter_coin));
      setHalfCoin(formatPrice(data.half_coin));
      setFullCoin(formatPrice(data.full_coin));
      setFullDownCoin(formatPrice(data.full_down_coin));
    } catch (error) {
      console.log('Load prices error:', error);
      setMessage('خطا در دریافت قیمت‌های ذخیره‌شده.');
    } finally {
      setLoading(false);
    }
  };

  const toNumberOrNull = (value: string) => {
    if (!value.trim()) {
      return null;
    }

    const number = Number(convertNumbers(value));

    if (Number.isNaN(number)) {
      return null;
    }

    return number;
  };

  const savePrices = async () => {
    if (saving) {
      return;
    }

    setMessage('');

    const goldPriceNumber = Number(
      convertNumbers(goldPrice)
    );

    if (
      !goldPrice.trim() ||
      Number.isNaN(goldPriceNumber) ||
      goldPriceNumber <= 0
    ) {
      setMessage(
        'خطا: قیمت طلای آبشده را وارد کنید.'
      );
      return;
    }

    try {
      setSaving(true);
      setMessage('در حال ذخیره قیمت‌ها...');

      const priceData = {
        gold_price: goldPriceNumber,
        mozane_buy: toNumberOrNull(mazeneBuy),
        mozane_sell: toNumberOrNull(mazeneSell),
        quarter_coin: toNumberOrNull(quarterCoin),
        half_coin: toNumberOrNull(halfCoin),
        full_coin: toNumberOrNull(fullCoin),
        full_down_coin: toNumberOrNull(fullDownCoin),
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('gold_prices')
        .update(priceData)
        .eq('id', 5);

      if (error) {
        console.log('Supabase update error:', error);
        setMessage(`خطای دیتابیس: ${error.message}`);
        return;
      }

      setMessage(
        '✅ قیمت‌ها با موفقیت به‌روزرسانی شدند.'
      );

      Alert.alert(
        'انجام شد',
        'قیمت‌ها با موفقیت ذخیره شدند.'
      );
    } catch (error) {
      console.log('Save prices error:', error);

      setMessage(
        `خطای اتصال: ${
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
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: '#111',
      }}
      contentContainerStyle={{
        padding: 24,
        paddingTop: 60,
        paddingBottom: 50,
      }}
    >
      <Text
        style={{
          color: '#D4AF37',
          fontSize: 28,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 35,
        }}
      >
        مدیریت قیمت‌ها
      </Text>

      <View
        style={{
          backgroundColor: '#1C1C1C',
          borderRadius: 15,
          padding: 18,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#fff',
            fontSize: 17,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          قیمت طلای آبشده (هر گرم)
        </Text>

        <TextInput
          value={goldPrice}
          onChangeText={setGoldPrice}
          placeholder="مثلاً ۱۰,۵۰۰,۰۰۰"
          placeholderTextColor="#777"
          keyboardType="numeric"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
          }}
        />
      </View>

      <View
        style={{
          backgroundColor: '#1C1C1C',
          borderRadius: 15,
          padding: 18,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#fff',
            fontSize: 17,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          مظنه خرید از ما
        </Text>

        <TextInput
          value={mazeneBuy}
          onChangeText={setMazeneBuy}
          placeholder="مبلغ مظنه خرید"
          placeholderTextColor="#777"
          keyboardType="numeric"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
            marginBottom: 20,
          }}
        />

        <Text
          style={{
            color: '#fff',
            fontSize: 17,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          مظنه فروش به ما
        </Text>

        <TextInput
          value={mazeneSell}
          onChangeText={setMazeneSell}
          placeholder="مبلغ مظنه فروش"
          placeholderTextColor="#777"
          keyboardType="numeric"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
          }}
        />
      </View>

      <View
        style={{
          backgroundColor: '#1C1C1C',
          borderRadius: 15,
          padding: 18,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#fff',
            fontSize: 17,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          قیمت ربع سکه
        </Text>

        <TextInput
          value={quarterCoin}
          onChangeText={setQuarterCoin}
          placeholder="مثلاً ۲۸,۵۰۰,۰۰۰"
          placeholderTextColor="#777"
          keyboardType="numeric"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
            marginBottom: 20,
          }}
        />

        <Text
          style={{
            color: '#fff',
            fontSize: 17,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          قیمت نیم سکه
        </Text>

        <TextInput
          value={halfCoin}
          onChangeText={setHalfCoin}
          placeholder="مثلاً ۴۸,۵۰۰,۰۰۰"
          placeholderTextColor="#777"
          keyboardType="numeric"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
            marginBottom: 20,
          }}
        />

        <Text
          style={{
            color: '#fff',
            fontSize: 17,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          قیمت تمام امامی
        </Text>

        <TextInput
          value={fullCoin}
          onChangeText={setFullCoin}
          placeholder="مثلاً ۸۵,۵۰۰,۰۰۰"
          placeholderTextColor="#777"
          keyboardType="numeric"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
            marginBottom: 20,
          }}
        />

        <Text
          style={{
            color: '#fff',
            fontSize: 17,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          قیمت تمام پایین
        </Text>

        <TextInput
          value={fullDownCoin}
          onChangeText={setFullDownCoin}
          placeholder="مثلاً ۸۳,۵۰۰,۰۰۰"
          placeholderTextColor="#777"
          keyboardType="numeric"
          style={{
            backgroundColor: '#111',
            color: '#fff',
            borderWidth: 1,
            borderColor: '#444',
            borderRadius: 10,
            padding: 15,
            textAlign: 'right',
          }}
        />
      </View>

      <Pressable
        onPress={savePrices}
        disabled={saving || loading}
        style={{
          backgroundColor:
            saving || loading
              ? '#777'
              : '#D4AF37',
          padding: 17,
          borderRadius: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#111',
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          {saving
            ? 'در حال ذخیره...'
            : 'ذخیره قیمت‌ها'}
        </Text>
      </Pressable>

      {message !== '' && (
        <View
          style={{
            backgroundColor: '#222',
            borderRadius: 12,
            padding: 15,
            marginTop: 20,
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontSize: 15,
              textAlign: 'right',
            }}
          >
            {message}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}