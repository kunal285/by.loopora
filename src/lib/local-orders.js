/**
 * In-memory order store fallback when Firestore is not yet enabled/configured.
 * Keeps local dual-checkout & /admin/orders working seamlessly during development.
 */

const globalForOrders = globalThis;
if (!globalForOrders.__looporaLocalOrders) {
  globalForOrders.__looporaLocalOrders = [];
}

export function getLocalOrders() {
  return globalForOrders.__looporaLocalOrders;
}

export function addLocalOrder(order) {
  const list = getLocalOrders();
  const entry = {
    id: order.id || order.order_id,
    ...order,
  };
  list.unshift(entry);
  return entry;
}

export function findLocalOrder(orderIdOrDocId) {
  return (
    getLocalOrders().find(
      (o) => o.id === orderIdOrDocId || o.order_id === orderIdOrDocId
    ) || null
  );
}

export function updateLocalOrder(orderIdOrDocId, patch) {
  const list = getLocalOrders();
  const idx = list.findIndex(
    (o) => o.id === orderIdOrDocId || o.order_id === orderIdOrDocId
  );
  if (idx === -1) return null;
  list[idx] = {
    ...list[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  return list[idx];
}
