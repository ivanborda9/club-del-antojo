import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { fetchOrder, updateOrderStatus } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { buildWhatsappLink } from "@/lib/whatsapp";
import {
  ORDER_STATUSES,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  formatPrice,
} from "@/lib/orderStatus";
import type { OrderWithItems } from "@/lib/types";

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const [data, setData] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token || !id) return;
    setLoading(true);
    setError(null);
    try {
      setData(await fetchOrder(token, id));
    } catch {
      setError("No se pudo cargar el pedido.");
    } finally {
      setLoading(false);
    }
  }, [token, id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleStatusChange(status: string) {
    if (!token || !id || !data) return;
    setUpdating(status);
    try {
      await updateOrderStatus(token, id, status as never);
      await load();
    } catch {
      Alert.alert("No se pudo cambiar el estado", "Revisá tu conexión e intentá de nuevo.");
    } finally {
      setUpdating(null);
    }
  }

  function handleWhatsapp() {
    if (!data) return;
    const message = `Hola ${data.order.customerName}! Te escribimos de Club del Antojo por tu pedido.`;
    Linking.openURL(buildWhatsappLink(data.order.phone, message));
  }

  if (loading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!data) return null;
  const { order, items } = data;
  const colors = ORDER_STATUS_COLORS[order.status];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Stack.Screen options={{ title: order.customerName }} />

      <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
        <Text style={[styles.statusBadgeText, { color: colors.fg }]}>
          {ORDER_STATUS_LABELS[order.status]}
        </Text>
      </View>

      <Section title="Cliente">
        <Row label="Nombre" value={order.customerName} />
        <Row label="Teléfono" value={order.phone} />
        <Row label="Dirección" value={order.address} />
        {order.notes && <Row label="Notas" value={order.notes} />}
      </Section>

      {order.isBox && (
        <Section title="🎁 Box para regalar">
          <Row label="Tamaño" value={order.boxSizeName ?? "-"} />
          <Row label="Para" value={order.giftRecipientName ?? "-"} />
          {order.giftMessage && <Row label="Mensaje" value={order.giftMessage} />}
        </Section>
      )}

      <Section title="Productos">
        {items.map((it) => (
          <View key={it.id} style={styles.itemRow}>
            <Text style={styles.itemName}>
              {it.quantity}x {it.productName}
              {it.variantName ? ` · ${it.variantName}` : ""}
            </Text>
            <Text style={styles.itemPrice}>{formatPrice(it.unitPrice * it.quantity)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <Row label="Envío" value={formatPrice(order.shippingCost)} />
        <Row label="Pago" value={PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod} />
        <View style={[styles.itemRow, { marginTop: 4 }]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrice(order.total)}</Text>
        </View>
      </Section>

      <Pressable style={styles.whatsappButton} onPress={handleWhatsapp}>
        <Text style={styles.whatsappButtonText}>💬 Escribir por WhatsApp</Text>
      </Pressable>

      <Section title="Cambiar estado">
        <View style={styles.statusGrid}>
          {ORDER_STATUSES.map((status) => {
            const c = ORDER_STATUS_COLORS[status];
            const isCurrent = status === order.status;
            return (
              <Pressable
                key={status}
                disabled={isCurrent || updating !== null}
                onPress={() => handleStatusChange(status)}
                style={[
                  styles.statusOption,
                  { backgroundColor: c.bg, opacity: isCurrent ? 0.4 : 1 },
                ]}
              >
                {updating === status ? (
                  <ActivityIndicator size="small" color={c.fg} />
                ) : (
                  <Text style={[styles.statusOptionText, { color: c.fg }]}>
                    {ORDER_STATUS_LABELS[status]}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  errorText: { color: "#dc2626" },
  statusBadge: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginBottom: 12 },
  statusBadgeText: { fontWeight: "700", fontSize: 13 },
  section: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e4e4e7",
  },
  sectionTitle: { fontWeight: "700", fontSize: 14, color: "#18181b", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4, gap: 12 },
  rowLabel: { color: "#71717a", fontSize: 13 },
  rowValue: { color: "#18181b", fontSize: 13, fontWeight: "600", flexShrink: 1, textAlign: "right" },
  itemRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6, gap: 12 },
  itemName: { color: "#18181b", fontSize: 13, flexShrink: 1 },
  itemPrice: { color: "#18181b", fontSize: 13, fontWeight: "600" },
  divider: { height: 1, backgroundColor: "#e4e4e7", marginVertical: 8 },
  totalLabel: { fontWeight: "700", fontSize: 15 },
  totalValue: { fontWeight: "800", fontSize: 15 },
  whatsappButton: {
    backgroundColor: "#25D366",
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  whatsappButtonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statusOption: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, flexGrow: 1, alignItems: "center" },
  statusOptionText: { fontWeight: "700", fontSize: 13 },
});
