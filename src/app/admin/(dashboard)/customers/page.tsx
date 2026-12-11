import { prisma } from "@/lib/prisma";
import { Card, Badge } from "@/components/ui/primitives";
import { formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const [customers, subscribers] = await Promise.all([
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      include: {
        orders: {
          select: { totalAmount: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Customers &amp; Subscribers</h1>
        <p className="text-sm text-[#6e655a]">
          Registered customer accounts and newsletter audience.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-[#e5dac4] bg-[#f6f1e7]">
          <h2 className="font-serif text-xl">Registered Customers ({customers.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#fcfaf5] text-xs uppercase tracking-wider border-b border-[#efe7d8]">
              <tr>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left">Orders</th>
                <th className="p-3 text-left">Total Spent</th>
                <th className="p-3 text-left">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe7d8]">
              {customers.map((c) => {
                const spent = c.orders
                  .filter((o) => o.status !== "CANCELLED")
                  .reduce((s, o) => s + o.totalAmount, 0);
                return (
                  <tr key={c.id}>
                    <td className="p-3">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-[#6e655a]">{c.email}</p>
                    </td>
                    <td className="p-3 text-xs">{c.phone || "—"}</td>
                    <td className="p-3">{c.orders.length}</td>
                    <td className="p-3 font-semibold">{formatPKR(spent)}</td>
                    <td className="p-3 text-xs text-[#6e655a]">
                      {new Date(c.createdAt).toLocaleDateString("en-PK")}
                    </td>
                  </tr>
                );
              })}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-[#6e655a]">
                    No registered customers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-[#e5dac4] bg-[#f6f1e7]">
          <h2 className="font-serif text-xl">
            Newsletter Subscribers ({subscribers.length})
          </h2>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {subscribers.map((sub) => (
            <div
              key={sub.id}
              className="flex items-center justify-between p-3 border border-[#efe7d8] rounded-sm text-sm"
            >
              <span className="truncate">{sub.email}</span>
              <Badge variant={sub.isActive ? "success" : "outline"}>
                {sub.isActive ? "Active" : "Unsub"}
              </Badge>
            </div>
          ))}
          {subscribers.length === 0 && (
            <p className="text-sm text-[#6e655a]">No newsletter subscribers yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
