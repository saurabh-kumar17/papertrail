type OrderKey = {
  reference: string;
  email: string;
  service: string;
  receivedOn: string;
};

/**
 * Returns the references of orders that share the same email, service and
 * received date. It is only a hint: nothing is merged or deleted.
 */
export function possibleDuplicates(orders: OrderKey[]): Set<string> {
  const groups = new Map<string, string[]>();
  for (const order of orders) {
    const key = JSON.stringify([order.email, order.service, order.receivedOn]);
    groups.set(key, [...(groups.get(key) ?? []), order.reference]);
  }
  return new Set([...groups.values()].filter((g) => g.length > 1).flat());
}
