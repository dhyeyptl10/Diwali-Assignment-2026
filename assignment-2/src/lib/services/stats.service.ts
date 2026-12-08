import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import RevenueEntry from "@/models/RevenueEntry";
import {
  getTodayRange,
  getYesterdayRange,
  getThisWeekRange,
  getLastWeekRange,
  getLast7DaysRange,
} from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntry.aggregate([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result[0]?.total ?? 0;
}

export async function getAdminStats() {
  await connectToDatabase();
  const now = new Date();

  const today = getTodayRange(now);
  const yesterday = getYesterdayRange(now);
  const thisWeek = getThisWeekRange(now);
  const lastWeek = getLastWeekRange(now);
  const last7Days = getLast7DaysRange(now);

  const [
    orderStatusCounts,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    totalRevenueAgg,
    dailyTrendAgg,
    recentOrderDocs,
    lowStockDocs,
    totalProducts,
    totalCustomers,
  ] = await Promise.all([
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    sumRevenueInRange(today.start, new Date(now.getTime() + 1000)),
    sumRevenueInRange(yesterday.start, yesterday.end),
    sumRevenueInRange(thisWeek.start, new Date(now.getTime() + 1000)),
    sumRevenueInRange(lastWeek.start, lastWeek.end),
    RevenueEntry.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    RevenueEntry.aggregate([
      { $match: { createdAt: { $gte: last7Days.start } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.find({}).populate("user", "name email").sort({ createdAt: -1 }).limit(8).lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
  ]);

  const countByStatus = new Map<string, number>();
  let totalOrders = 0;
  for (const row of orderStatusCounts) {
    countByStatus.set(row._id, row.count);
    totalOrders += row.count;
  }

  return {
    orders: {
      total: totalOrders,
      pending: countByStatus.get("PENDING") ?? 0,
      inProgress: (countByStatus.get("CONFIRMED") ?? 0) + (countByStatus.get("SHIPPED") ?? 0),
      delivered: countByStatus.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (countByStatus.get("CANCELLED") ?? 0) + (countByStatus.get("REJECTED") ?? 0),
      returnRequests: countByStatus.get("RETURN_REQUESTED") ?? 0,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      total: totalRevenueAgg[0]?.total ?? 0,
      dailyTrend: dailyTrendAgg.map((d) => ({
        date: String(d._id),
        revenue: Number(d.revenue),
      })),
    },
    recentOrders: recentOrderDocs.map((d) => serializeOrder(d)),
    lowStockProducts: lowStockDocs.map((p) => serializeProduct(p)),
    totalProducts,
    totalCustomers,
  };
}
