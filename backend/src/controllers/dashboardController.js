import { listMovements } from '../models/stockMovementModel.js';
import { listLowStock, totalStockQuantity } from '../models/productModel.js';
import { listPurchaseOrders } from '../models/purchaseOrderModel.js';

export async function summary(_req, res, next) {
  try {
    const [totalQty, lowStock, recentMovements, purchaseOrders] = await Promise.all([
      totalStockQuantity(),
      listLowStock(),
      listMovements(10),
      listPurchaseOrders(),
    ]);

    const activePurchases = purchaseOrders.filter((po) => po.status !== 'Completed').slice(0, 10);

    res.json({
      totalStockQuantity: totalQty,
      lowStockProducts: lowStock.slice(0, 10),
      recentMovements,
      activePurchases,
    });
  } catch (e) {
    next(e);
  }
}

