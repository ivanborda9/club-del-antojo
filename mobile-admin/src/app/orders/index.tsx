import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import { fetchOrders, registerPushToken } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { registerForPushNotificationsAsync } from "@/lib/notifications";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  formatPrice,
  type OrderStatus,
} from "@/lib/orderStatus";
import type { Order } from "@/lib/types";

const FILTERS: { label: string; value: OrderStatus | undefined }[] = [
  { label: "Todos", value: undefined },
  { label: "Pendiente", value: "pendiente_pago" },
  { label: "Pagado", value: "pagado" },
  { label: "En camino", value: "en_camino" },
  { label: "Entregado", value: "entregado" },
  { label: "Cancelado", value: "cancelado" },
];

export default function OrdersListScreen() {
  const { token, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (opts: { silent?: boolean } = {}) => {
      if (!token) return;
      if (!opts.silent) setLoading(true);
      setError(null);
      try {
        const data = await fetchOrders(token, filter);
        setOrders(data);
      } catch {
        setError("No se pudieron cargar los pedidos.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, filter]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial de datos, es el patrón esperado acá
    load();
  }, [load]);

  // Al volver a esta pantalla (ej. después de cambiar el estado de un
  // pedido en el detalle), refrescamos la lista.
  useFocusEffect(
    useCallback(() => {
      load({ silent: true });
    }, [load])
  );

  // Registra el push de este dispositivo apenas hay sesión. Si falla (sin
  // permiso, o Android en Expo Go — ver README), no pasa nada: el resto
  // de la app funciona igual.
  useEffect(() => {
    if (!token) return;
    (async () => {
      const expoToken = await registerForPushNotificationsAsync();
      if (expoToken) {
        await registerPushToken(token, expoToken).catch(() => {});
      }
    })();
  }, [token]);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={logout} hitSlop={12}>
              <Text style={styles.logout}>Salir</Text>
            </Pressable>
          ),
        }}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map((f) => {
          const active = f.value === filter;
          return (
            <Pressable
              key={f.label}
              onPress={() => setFilter(f.value)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : error ? (
        <Text style={styles.empty}>{error}</Text>
      ) : orders.length === 0 ? (
        <Text style={styles.empty}>No hay pedidos en este filtro.</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load({ silent: true });
              }}
            />
          }
          renderItem={({ item }) => {
            const colors = ORDER_STATUS_COLORS[item.status];
            return (
              <Pressable
                style={styles.card}
                onPress={() => router.push(`/orders/${item.id}`)}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.customerName}>{item.customerName}</Text>
                  <View style={[styles.badge, { backgroundColor: colors.bg }]}>
                    <Text style={[styles.badgeText, { color: colors.fg }]}>
                      {ORDER_STATUS_LABELS[item.status]}
                    </Text>
                  </View>
                </View>
                <Text style={styles.address} numberOfLines={1}>
                  {item.isBox ? `🎁 ${item.boxSizeName ?? "Box"} · ` : ""}
                  {item.address}
                </Text>
                <Text style={styles.total}>{formatPrice(item.total)}</Text>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa" },
  logout: { color: "#fff", fontWeight: "600", fontSize: 15 },
  filters: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
    marginRight: 8,
  },
  chipActive: { backgroundColor: "#ea580c", borderColor: "#ea580c" },
  chipText: { fontSize: 13, fontWeight: "600", color: "#52525b" },
  chipTextActive: { color: "#fff" },
  list: { padding: 12, gap: 10 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    marginBottom: 10,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  customerName: { fontSize: 16, fontWeight: "700", color: "#18181b", flexShrink: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginLeft: 8 },
  badgeText: { fontSize: 12, fontWeight: "700" },
  address: { marginTop: 6, color: "#71717a", fontSize: 13 },
  total: { marginTop: 8, fontSize: 15, fontWeight: "800", color: "#18181b" },
  empty: { textAlign: "center", marginTop: 40, color: "#71717a" },
});
