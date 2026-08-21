import { useState } from 'react';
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

      setMessage(
        'در حال ذخیره قیمت‌ها...'
      );

      const priceData = {
        gold_price: goldPriceNumber,
        mozane_buy: toNumberOrNull(mazeneBuy),
        mozane_sell: toNumberOrNull(mazeneSell),
        quarter_coin: toNumberOrNull(quarterCoin),
        half_coin: toNumberOrNull(halfCoin),
        full_coin: toNumberOrNull(fullCoin),
        full_down_coin:
          toNumberOrNull(fullDownCoin),
      };

      console.log(
        'Sending price data:',
        priceData
      );

      const { error } = await supabase
        .from('gold_prices')
        .insert(priceData);

      console.log(
        'Supabase error:',
        error
      );

      if (error) {
        setMessage(
          `خطای دیتابیس: ${error.message}`
        );
        return;
      }

      setMessage(
        '✅ قیمت‌ها با موفقیت در دیتابیس ذخیره شدند.'
      );

      Alert.alert(
        'انجام شد',
        'قیمت‌ها با موفقیت ذخیره شدند.'
      );
    } catch (error) {
      console.log(
        'Save prices error:',
        error
      );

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
        disabled={saving}
        style={{
          backgroundColor:
            saving ? '#777' : '#D4AF37',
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