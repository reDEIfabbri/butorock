import { prisma } from '$lib/prisma';
import { fail } from '@sveltejs/kit';
import fs from 'fs';
import path from 'path';

export async function load() {
  const roomTypes = await prisma.roomType.findMany();
  const rooms = await prisma.room.findMany({ include: { roomType: true }, orderBy: {name: 'asc'} });
  const people = await prisma.person.findMany({ include: { room: true }, orderBy: {name: 'asc'} });
  const furnitureTypes = await prisma.furnitureType.findMany();
  const furnitures = await prisma.furniture.findMany({ include: { furnitureType: true, room: true } });

  // --- Improved SVG ID Extraction ---
  let allPossibleIds: string[] = [];
  try {
      const svgContent = fs.readFileSync(path.resolve('upper_level.svg'), 'utf-8');
      
      const idRegex = /id="([^"]+)"/g;
      const labelRegex = /inkscape:label="([^"]+)"/g;
      
      const idMatches = svgContent.match(idRegex) || [];
      const labelMatches = svgContent.match(labelRegex) || [];

      const ids = idMatches.map(m => m.slice(4, -1));
      const labels = labelMatches.map(m => m.slice(16, -1));

      allPossibleIds = [...new Set([...ids, ...labels])].sort();

  } catch (e) {
      console.error("Could not read SVG to extract IDs", e);
  }

  return { roomTypes, rooms, people, furnitureTypes, furnitures, svgIds: allPossibleIds };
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

    if (typeof name !== 'string' || !name || !roomTypeId) {
      return fail(400, { name, roomTypeId, missing: true });
    }
    
    const finalSvgId = (typeof svgId === 'string' && svgId.trim() !== '') ? svgId : null;

    await prisma.room.create({ data: { name, roomTypeId, svgId: finalSvgId } });
    return { success: true };
  },
  deleteRoom: async ({ request }) => {
    const data = await request.formData();
    const roomId = Number(data.get('roomId'));

    if (!roomId) {
        return fail(400, { missing: true });
    }

    try {
        await prisma.$transaction([
            prisma.person.updateMany({
                where: { roomId: roomId },
                data: { roomId: null },
            }),
            prisma.furniture.deleteMany({
                where: { roomId: roomId },
            }),
            prisma.room.delete({
                where: { id: roomId },
            }),
        ]);
    } catch (e) {
        console.error("Failed to delete room:", e);
        return fail(500, { error: "Failed to delete room." });
    }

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
  },
  deletePerson: async ({ request }) => {
      const data = await request.formData();
      const personId = Number(data.get('personId'));

      if (!personId) {
          return fail(400, { missing: true });
      }

      await prisma.person.delete({
          where: { id: personId }
      });

      return { success: true };
  },
  assignPersonToRoom: async ({ request }) => {
      const data = await request.formData();
      const personId = Number(data.get('personId'));
      const roomId = Number(data.get('roomId'));

      if (!personId || !roomId) {
          return fail(400, { missing: true });
      }

      await prisma.person.update({
          where: { id: personId },
          data: { roomId: roomId }
      });

      return { success: true };
  }
};