import { prisma } from '$lib/prisma';

export async function load() {
  const rooms = await prisma.room.findMany({
    include: {
      people: true,
      furnitures: {
        include: {
          furnitureType: true,
        },
      },
    },
  });

  const furnitureTypes = await prisma.furnitureType.findMany();

  return { rooms, furnitureTypes };
}