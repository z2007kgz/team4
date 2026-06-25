import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const p1 = await prisma.product.findUnique({ where: { sku: 'CBL-USBC-1M' } })
  const p2 = await prisma.product.findUnique({ where: { sku: 'LBL-PACK' } })
  const p3 = await prisma.product.findUnique({ where: { sku: 'WRAP-PALET' } })
  
  const admin = await prisma.user.findFirst()
  const wh1 = await prisma.warehouse.findFirst()

  if (!p1 || !admin || !wh1) return console.log("Missing data to seed movements")

  const products = [p1, p2, p3]
  const data = []

  // Generate random movements over the last 14 days
  for (let i = 14; i >= 0; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    
    // 2-8 movements per day
    const numMovements = Math.floor(Math.random() * 7) + 2
    for (let j = 0; j < numMovements; j++) {
      const product = products[Math.floor(Math.random() * products.length)]
      data.push({
        type: Math.random() > 0.5 ? 'IN' : 'OUT',
        productId: product.id,
        qty: Math.floor(Math.random() * 20) + 1,
        toWarehouseId: wh1.id,
        userId: admin.id,
        note: 'Mock data',
        createdAt: date
      })
    }
  }

  await prisma.stockMovement.createMany({ data })
  console.log(`Added ${data.length} historical movements`)
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())
