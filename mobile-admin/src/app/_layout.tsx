import { useEffect } from "react";
import { Stack, router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { AuthProvider } from "@/lib/auth";

export default function RootLayout() {
  useEffect(() => {
    // Si tocan la notificación (o la app estaba cerrada y la abren desde
    // ahí), llevamos directo a la lista de pedidos.
    const sub = Notifications.addNotificationResponseReceivedListener(() => {
      router.push("/orders");
    });
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: "#ea580c" },
            headerTintColor: "#fff",
            headerTitleStyle: { fontWeight: "700" },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="orders/index" options={{ title: "Pedidos" }} />
          <Stack.Screen name="orders/[id]" options={{ title: "Pedido" }} />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
