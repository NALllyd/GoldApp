import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function AdminHomeScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#111',
        padding: 24,
        paddingTop: 60,
      }}
    >
      <Text
        style={{
          color: '#D4AF37',
          fontSize: 30,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 45,
        }}
      >
        پنل مدیریت
      </Text>

      <Pressable
        onPress={() =>
          router.push('/admin/orders')
        }
        style={{
          backgroundColor: '#222',
          borderWidth: 1,
          borderColor: '#D4AF37',
          padding: 22,
          borderRadius: 14,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
            fontSize: 21,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          مدیریت سفارش‌ها
        </Text>
      </Pressable>

      <Pressable
        onPress={() =>
          router.push('/admin/prices')
        }
        style={{
          backgroundColor: '#222',
          borderWidth: 1,
          borderColor: '#D4AF37',
          padding: 22,
          borderRadius: 14,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
            fontSize: 21,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          مدیریت قیمت‌ها
        </Text>
      </Pressable>

      <Pressable
        onPress={() =>
          router.push('/admin/customers')
        }
        style={{
          backgroundColor: '#222',
          borderWidth: 1,
          borderColor: '#D4AF37',
          padding: 22,
          borderRadius: 14,
        }}
      >
        <Text
          style={{
            color: '#D4AF37',
            fontSize: 21,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          مدیریت مشتری‌ها
        </Text>
      </Pressable>
    </View>
  );
}