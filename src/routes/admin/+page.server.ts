import { prisma } from '$lib/prisma';
import { fail } from '@sveltejs/kit';

export async function load() {
  const roomTypes = await prisma.roomType.findMany();
  const rooms = await prisma.room.findMany({ include: { roomType: true } });
  const people = await prisma.person.findMany({ include: { room: true } });
  const furnitureTypes = await prisma.furnitureType.findMany();
  const furnitures = await prisma.furniture.findMany({ include: { furnitureType: true, room: true } });

  return { roomTypes, rooms, people, furnitureTypes, furnitures };
}

export const actions = {
  addRoomType: async ({ request }) => {
    const data = await request.formData();
    const name = data.get('name');
    if (typeof name !== 'string' || !name) {
      return fail(400, { name, missing: true });
    }
    await prisma.roomType.create({ data: { name } });
    return { success: true };
  },
  addRoom: async ({ request }) => {
    const data = await request.formData();
    const name = data.get('name');
    const roomTypeId = Number(data.get('roomTypeId'));
    const svgId = data.get('svgId');

    if (typeof name !== 'string' || !name || !roomTypeId || typeof svgId !== 'string') {
      return fail(400, { name, roomTypeId, svgId, missing: true });
    }
    await prisma.room.create({ data: { name, roomTypeId, svgId } });
    return { success: true };
  },
  addFurnitureType: async ({ request }) => {
    const data = await request.formData();
    const name = data.get('name');
    if (typeof name !== 'string' || !name) {
      return fail(400, { name, missing: true });
    }
    await prisma.furnitureType.create({ data: { name } });
    return { success: true };
  },
  addFurniture: async ({ request }) => {
    const data = await request.formData();
    const furnitureTypeId = Number(data.get('furnitureTypeId'));
    const roomId = Number(data.get('roomId'));
    const condition = data.get('condition');

    if (!furnitureTypeId || !roomId || typeof condition !== 'string' || !condition) {
      return fail(400, { furnitureTypeId, roomId, condition, missing: true });
    }
    await prisma.furniture.create({ data: { furnitureTypeId, roomId, condition } });
    return { success: true };
  },
  addPerson: async ({ request }) => {
    const data = await request.formData();
    const name = data.get('name');
    const roomId = Number(data.get('roomId'));
    if (typeof name !== 'string' || !name) {
      return fail(400, { name, missing: true });
    }
    await prisma.person.create({ data: { name, roomId: roomId || null } });
    return { success: true };
  }
};