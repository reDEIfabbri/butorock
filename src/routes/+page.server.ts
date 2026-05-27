import { prisma } from '$lib/prisma';
import { fail } from '@sveltejs/kit';

export async function load() {
	const rooms = await prisma.room.findMany({
		orderBy: { name: 'asc' },
		include: {
			people: true,
			furnitures: {
				include: {
					furnitureType: true
				}
			},
			roomType: true
		}
	});

	const furnitureTypes = await prisma.furnitureType.findMany();
	const people = await prisma.person.findMany();
	const roomTypes = await prisma.roomType.findMany();

	return { rooms, furnitureTypes, people, roomTypes };
}

export const actions = {
	assignPerson: async ({ request }) => {
		const data = await request.formData();
		const roomId = Number(data.get('roomId'));
		const personId = Number(data.get('personId'));

		if (!roomId || !personId) {
			return fail(400, { missing: true });
		}

		await prisma.person.update({
			where: { id: personId },
			data: { roomId: roomId }
		});

		return { success: true };
	},

	unassignPerson: async ({ request }) => {
		const data = await request.formData();
		const personId = Number(data.get('personId'));

		if (!personId) {
			return fail(400, { missing: true });
		}

		await prisma.person.update({
			where: { id: personId },
			data: { roomId: null }
		});

		return { success: true };
	},

	addFurniture: async ({ request }) => {
		const data = await request.formData();
		const roomId = Number(data.get('roomId'));
		const furnitureTypeId = Number(data.get('furnitureTypeId'));
		const condition = data.get('condition') as string;

		if (!roomId || !furnitureTypeId || !condition) {
			return fail(400, { missing: true });
		}

		await prisma.furniture.create({
			data: {
				roomId,
				furnitureTypeId,
				condition
			}
		});

		return { success: true };
	},

	removeFurniture: async ({ request }) => {
		const data = await request.formData();
		const furnitureId = Number(data.get('furnitureId'));

		if (!furnitureId) {
			return fail(400, { missing: true });
		}

		await prisma.furniture.delete({
			where: { id: furnitureId }
		});

		return { success: true };
	}
};