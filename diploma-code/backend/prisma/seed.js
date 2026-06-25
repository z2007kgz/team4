import bcrypt from 'bcrypt'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function ensureRole(name) {
  return prisma.role.upsert({
    where: { name },
    create: { name },
    update: {},
  })
}

async function ensureUser({ username, password, roleName }) {
  const role = await prisma.role.findUnique({ where: { name: roleName } })
  if (!role) throw new Error(`Missing role ${roleName}`)
  const passwordHash = await bcrypt.hash(password, 10)
  return prisma.user.upsert({
    where: { username },
    create: { username, passwordHash, roleId: role.id },
    update: { passwordHash, roleId: role.id },
  })
}

async function main() {
  await ensureRole('Admin')
  await ensureRole('Manager')
  await ensureRole('Staff')

  const admin = await ensureUser({ username: 'admin', password: 'admin123', roleName: 'Admin' })
  await ensureUser({ username: 'manager', password: 'manager123', roleName: 'Manager' })
  await ensureUser({ username: 'staff', password: 'staff123', roleName: 'Staff' })

  const catHardware = await prisma.category.upsert({
    where: { name: 'Hardware' },
    create: { name: 'Hardware' },
    update: {},
  })
  const catOffice = await prisma.category.upsert({
    where: { name: 'Office' },
    create: { name: 'Office' },
    update: {},
  })

  const supplier = await prisma.supplier.upsert({
    where: { name: 'Demo Supplier' },
    create: { name: 'Demo Supplier', email: 'supplier@demo.local', phone: '+1-000-000-0000' },
    update: {},
  })

  const wh1 = await prisma.warehouse.upsert({
    where: { code: 'WH-ALM' },
    create: { code: 'WH-ALM', name: 'Almaty Central', location: 'Almaty' },
    update: {},
  })
  const wh2 = await prisma.warehouse.upsert({
    where: { code: 'WH-AST' },
    create: { code: 'WH-AST', name: 'Astana Hub', location: 'Astana' },
    update: {},
  })

  const products = [
    { name: 'USB-C Cable 1m', sku: 'CBL-USBC-1M', unit: 'pcs', minQty: 25, categoryId: catHardware.id },
    { name: 'Warehouse Labels Pack', sku: 'LBL-PACK', unit: 'pack', minQty: 15, categoryId: catOffice.id },
    { name: 'Pallet Wrap', sku: 'WRAP-PALET', unit: 'roll', minQty: 10, categoryId: catOffice.id },
  ]

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      create: p,
      update: { name: p.name, unit: p.unit, minQty: p.minQty, categoryId: p.categoryId },
    })
  }

  const p1 = await prisma.product.findUnique({ where: { sku: 'CBL-USBC-1M' } })
  const p2 = await prisma.product.findUnique({ where: { sku: 'LBL-PACK' } })
  const p3 = await prisma.product.findUnique({ where: { sku: 'WRAP-PALET' } })
  if (!p1 || !p2 || !p3) throw new Error('Seed products missing')

  const initialStocks = [
    { productId: p1.id, warehouseId: wh1.id, qty: 120 },
    { productId: p2.id, warehouseId: wh1.id, qty: 40 },
    { productId: p3.id, warehouseId: wh2.id, qty: 18 },
  ]
  for (const s of initialStocks) {
    await prisma.stock.upsert({
      where: { productId_warehouseId: { productId: s.productId, warehouseId: s.warehouseId } },
      create: s,
      update: { qty: s.qty },
    })
  }

  // demo purchase order
  const po = await prisma.purchaseOrder.upsert({
    where: { code: 'PO-0001' },
    create: {
      code: 'PO-0001',
      supplierId: supplier.id,
      createdById: admin.id,
      status: 'SUBMITTED',
      items: {
        create: [
          { productId: p1.id, qty: 50, price: 2.5 },
          { productId: p2.id, qty: 20, price: 9.9 },
        ],
      },
    },
    update: {},
  })

  // a few movements for charts
  await prisma.stockMovement.createMany({
    data: [
      { type: 'IN', productId: p1.id, qty: 30, toWarehouseId: wh1.id, userId: admin.id, note: 'Initial stock' },
      { type: 'OUT', productId: p2.id, qty: 5, fromWarehouseId: wh1.id, userId: admin.id, note: 'Office use' },
      { type: 'TRANSFER', productId: p3.id, qty: 3, fromWarehouseId: wh2.id, toWarehouseId: wh1.id, userId: admin.id, note: 'Rebalance' },
    ],
    skipDuplicates: true,
  })

  console.log('Seed complete:', {
    roles: ['Admin', 'Manager', 'Staff'],
    users: ['admin', 'manager', 'staff'],
    warehouses: [wh1.code, wh2.code],
    po: po.code,
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

