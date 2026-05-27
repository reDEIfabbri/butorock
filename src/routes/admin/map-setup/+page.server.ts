import { prisma } from '$lib/prisma';
import { fail } from '@sveltejs/kit';

export async function load() {
	const rooms = await prisma.room.findMany({
		orderBy: { name: 'asc' }
	});
	return { rooms };
}

export const actions = {
	updateCoordinates: async ({ request }) => {
		const data = await request.formData();
		const roomId = Number(data.get('roomId'));
		const x = Number(data.get('x'));
		const y = Number(data.get('y'));
		const width = Number(data.get('width'));
		const height = Number(data.get('height'));

		if (!roomId || isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
			return fail(400, { missing: true });
		}

		await prisma.room.update({
			where: { id: roomId },
			data: { x, y, width, height }
		});

		return { success: true };
	},
    clearCoordinates: async ({ request }) => {
		const data = await request.formData();
		const roomId = Number(data.get('roomId'));

		if (!roomId) {
			return fail(400, { missing: true });
		}

		await prisma.room.update({
			where: { id: roomId },
			data: { x: null, y: null, width: null, height: null }
		});

		return { success: true };
	}
};