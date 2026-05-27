import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const roomTypes = ['bedroom', 'office', 'wc', 'bathroom', 'social/common'];
  for (const name of roomTypes) {
    await prisma.roomType.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const furnitureTypes = ['bed', 'desk', 'wardrobe', 'chair'];
  for (const name of furnitureTypes) {
    await prisma.furnitureType.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })