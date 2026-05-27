<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import upperLevelSvg from '../../upper_level.svg?raw';

	export let data;

	let svgContainer: HTMLElement;
	let selectedFurniture = '';
	let displayMode = 'roomName';
	let selectedRoomId: number | null = null;

	$: selectedRoom = data.rooms.find((r) => r.id === selectedRoomId);

	const handleUpdate = () => {
		return async ({ result }) => {
			if (result.type === 'success') {
				await invalidateAll();
			}
		};
	};

	onMount(async () => {
		if (svgContainer) {
			svgContainer.innerHTML = `<div style="background-color: white; border-radius: 8px;">${upperLevelSvg}</div>`;
			await tick();
			setupInteractivity();
			updateSvg();
		}
	});

	$: {
		selectedFurniture;
		displayMode;
		selectedRoomId;
		data.rooms;
		if (svgContainer) {
			updateSvg();
		}
	}

	/**
	 * Analyzes a room's furniture to determine its state.
	 */
	function getFurnitureState(room, furnitureName) {
		if (!furnitureName) return { state: 'none' };

		const relevantFurniture = room.furnitures.filter((f) => f.furnitureType.name === furnitureName);
		if (relevantFurniture.length === 0) return { state: 'none' };

		const newCount = relevantFurniture.filter((f) => f.condition === 'new').length;
		const oldCo_unt = relevantFurniture.length - newCount;

		if (oldCo_unt === 0) return { state: 'all_new', count: newCount };
		if (newCount === 0) return { state: 'all_old', count: oldCo_unt };

		return {
			state: 'mixed',
			newCount,
			oldCo_unt,
			total: relevantFurniture.length
		};
	}

	function getRoomColor(room) {
		if (room.id === selectedRoomId) return '#93c5fd'; // Selected is always blue

		const state = getFurnitureState(room, selectedFurniture);

		switch (state.state) {
			case 'all_new':
				return '#86efac'; // Green
			case 'all_old':
				return '#fca5a5'; // Red
			case 'mixed': {
				const ratio = state.newCount / state.total;
				// Interpolate between red (fca5a5) and green (86efac)
				const r = Math.round(252 + (134 - 252) * ratio);
				const g = Math.round(165 + (239 - 165) * ratio);
				const b = Math.round(165 + (172 - 165) * ratio);
				return `rgb(${r}, ${g}, ${b})`;
			}
			default:
				return ''; // Fallback to CSS default
		}
	}

	function getRoomLines(room) {
		if (displayMode === 'personName') {
			const names = room.people.map((p) => p.name);
			return names.length > 0 ? names : [room.name];
		}

		const state = getFurnitureState(room, selectedFurniture);
		if (state.state === 'mixed' || state.state === 'all_new' || state.state === 'all_old') {
            const count = state.state === 'mixed' ? state.newCount : (state.state === 'all_new' ? state.count : 0);
            const total = state.state === 'mixed' ? state.total : state.count;
			return [room.name, `New: ${count}/${total}`];
		}

		return [room.name];
	}

	function setupInteractivity() {
		const svg = svgContainer.querySelector('svg');
		if (!svg) return;

		svg.style.width = '100%';
		svg.style.height = 'auto';

		const interactableElements = svg.querySelectorAll('[id], [inkscape\\:label]');

		interactableElements.forEach((el) => {
			const htmlEl = el as HTMLElement;
			const identifier = htmlEl.getAttribute('inkscape:label') || htmlEl.id;
			const room = data.rooms.find((r) => r.svgId === identifier);

			if (room) {
				htmlEl.style.cursor = 'pointer';
				htmlEl.style.transition = 'fill 0.3s ease, stroke-width 0.3s ease';
				htmlEl.classList.add('interactive-room');

				htmlEl.addEventListener('click', (e) => {
					e.stopPropagation();
					selectedRoomId = selectedRoomId === room.id ? null : room.id;
				});

				ensureLabelExists(svg, htmlEl, identifier, room);
			} else {
				const computedStyle = window.getComputedStyle(htmlEl);
				if (computedStyle.fill === 'rgb(0, 0, 0)' && !htmlEl.hasAttribute('fill')) {
					htmlEl.style.fill = 'none';
				}
			}
		});
	}

	function ensureLabelExists(svg: SVGElement, element: HTMLElement, identifier: string, room: any) {
		const labelGroupId = `label-group-${identifier}`;
		if (svg.querySelector(`#${labelGroupId}`)) return;

		try {
			const bbox = (element as any).getBBox();
			if (!bbox || bbox.width === 0 || bbox.height === 0) return;

			const cx = bbox.x + bbox.width / 2;
			const cy = bbox.y + bbox.height / 2;

			const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
			g.id = labelGroupId;
			g.setAttribute("style", "pointer-events: none;");

			const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
			rect.setAttribute("fill", "rgba(255, 255, 255, 0.8)");
			rect.setAttribute("rx", "2");

			const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
			text.setAttribute("x", cx.toString());
			text.setAttribute("y", cy.toString());
			text.setAttribute("text-anchor", "middle");
			text.setAttribute("dominant-baseline", "central");
			text.setAttribute("fill", "#1f2937");
			text.setAttribute("font-size", "14px");
			text.setAttribute("font-family", "sans-serif");
			text.setAttribute("font-weight", "600");
			text.setAttribute("data-room-identifier", identifier);

			g.appendChild(rect);
			g.appendChild(text);
			svg.appendChild(g);

            updateTextContent(text, room);

		} catch (error) {
			console.warn(`Could not add label for ${identifier}:`, error);
		}
	}

    function updateTextContent(textEl: SVGTextElement, room: any) {
        const lines = getRoomLines(room);

        while (textEl.firstChild) {
            textEl.removeChild(textEl.firstChild);
        }

        const x = textEl.getAttribute('x');
        const dy = 16;
        const startYOffset = -((lines.length - 1) * dy) / 2;

        lines.forEach((line, index) => {
            const tspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
            tspan.setAttribute("x", x!);
            tspan.setAttribute("dy", index === 0 ? startYOffset.toString() : dy.toString());
            tspan.textContent = line;
            textEl.appendChild(tspan);
        });

        setTimeout(() => {
            try {
                const rect = textEl.previousElementSibling as SVGRectElement;
                if (rect) {
                    const textBBox = (textEl as any).getBBox();
                    const paddingX = 6;
                    const paddingY = 4;
                    rect.setAttribute("x", (textBBox.x - paddingX).toString());
                    rect.setAttribute("y", (textBBox.y - paddingY).toString());
                    rect.setAttribute("width", (textBBox.width + paddingX * 2).toString());
                    rect.setAttribute("height", (textBBox.height + paddingY * 2).toString());
                }
            } catch (e) {}
        }, 0);
    }

	function updateSvg() {
		if (!svgContainer) return;
		const svg = svgContainer.querySelector('svg');
		if (!svg) return;

		const interactableElements = svg.querySelectorAll('.interactive-room');
		interactableElements.forEach((el) => {
			const htmlEl = el as HTMLElement;
			const identifier = htmlEl.getAttribute('inkscape:label') || htmlEl.id;
			const room = data.rooms.find((r) => r.svgId === identifier);

			if (room) {
				const color = getRoomColor(room);
				if (color) {
					htmlEl.style.fill = color;
				} else {
					htmlEl.style.removeProperty('fill');
				}
			}
		});

		const textElements = svg.querySelectorAll('text[data-room-identifier]');
		textElements.forEach((textEl) => {
			const identifier = textEl.getAttribute('data-room-identifier');
			if (identifier) {
				const room = data.rooms.find((r) => r.svgId === identifier);
				if (room) {
					updateTextContent(textEl as SVGTextElement, room);
				}
			}
		});
	}
</script>

<h1>Dormitory Furniture Map</h1>

<div class="card query-grid">
	<div>
		<label for="furniture">Furniture:</label>
		<select id="furniture" bind:value={selectedFurniture}>
			<option value="">-- None --</option>
			{#each data.furnitureTypes as type}
				<option value={type.name}>{type.name}</option>
			{/each}
		</select>
	</div>

	<div>
		<label for="display">Display:</label>
		<select id="display" bind:value={displayMode}>
			<option value="roomName">Show Room Names</option>
			<option value="personName">Show Occupants</option>
		</select>
	</div>
</div>

<div class="card map-card">
	<div bind:this={svgContainer} class="svg-container"></div>
</div>

{#if selectedRoom}
	<!-- ... Editor Section remains unchanged ... -->
	<div class="card editor-card">
		<h2>Edit Room: {selectedRoom.name} ({selectedRoom.roomType.name})</h2>

		<!-- People Management -->
		<div class="editor-section">
			<h3>Occupants</h3>
			<ul>
				{#each selectedRoom.people as person}
					<li>
						{person.name}
						<form method="POST" action="?/unassignPerson" use:enhance={handleUpdate} style="display: inline;">
							<input type="hidden" name="personId" value={person.id} />
							<button type="submit" class="remove-btn">Remove</button>
						</form>
					</li>
				{:else}
					<li>No occupants assigned.</li>
				{/each}
			</ul>
			<form method="POST" action="?/assignPerson" use:enhance={handleUpdate} class="inline-form">
				<input type="hidden" name="roomId" value={selectedRoom.id} />
				<select name="personId" required>
					<option value="">-- Assign Person --</option>
					{#each data.people.filter(p => p.roomId !== selectedRoom.id) as person}
						<option value={person.id}>{person.name} {person.roomId ? '(Switch room)' : ''}</option>
					{/each}
				</select>
				<button type="submit">Assign</button>
			</form>
		</div>

		<!-- Furniture Management -->
		<div class="editor-section">
			<h3>Furniture</h3>
			<ul>
				{#each selectedRoom.furnitures as furniture}
					<li>
						{furniture.furnitureType.name} ({furniture.condition})
						<form method="POST" action="?/removeFurniture" use:enhance={handleUpdate} style="display: inline;">
							<input type="hidden" name="furnitureId" value={furniture.id} />
							<button type="submit" class="remove-btn">Remove</button>
						</form>
					</li>
				{:else}
					<li>No furniture found.</li>
				{/each}
			</ul>
			<form method="POST" action="?/addFurniture" use:enhance={handleUpdate} class="inline-form">
				<input type="hidden" name="roomId" value={selectedRoom.id} />
				<select name="furnitureTypeId" required>
					<option value="">-- Add Furniture --</option>
					{#each data.furnitureTypes as type}
						<option value={type.id}>{type.name}</option>
					{/each}
				</select>
				<select name="condition" required>
					<option value="new">New</option>
					<option value="old">Old</option>
				</select>
				<button type="submit">Add</button>
			</form>
		</div>
	</div>
{/if}

<style>
	.query-grid {
		display: flex;
		gap: 1.5rem;
		flex-wrap: wrap;
		align-items: flex-end;
	}
	.query-grid label {
		display: block;
		margin-bottom: 0.25rem;
		font-weight: 500;
	}
	.map-card {
		overflow-x: auto;
		background: #f3f4f6; /* Outer background */
		padding: 1rem;
	}
	.svg-container {
		min-width: 600px;
		display: flex;
		justify-content: center;
	}
	/* Default styling for rooms when no query is active */
	:global(.interactive-room) {
		fill: #e5e7eb; /* Default light gray fill */
		stroke: #9ca3af; /* Gray border */
		stroke-width: 1px;
	}
	:global(.interactive-room:hover) {
		stroke: #3b82f6; /* Blue border on hover */
		stroke-width: 2px;
	}
	.editor-card {
		background-color: #f9fafb;
		border: 1px solid #e5e7eb;
		margin-top: 1rem;
	}
	.editor-section {
		margin-top: 1rem;
		padding: 1rem;
		background: white;
		border-radius: 0.5rem;
		border: 1px solid #e5e7eb;
	}
	.editor-section ul {
		margin-top: 0;
		padding-left: 1.2rem;
	}
	.remove-btn {
		background: none;
		border: none;
		color: #ef4444;
		text-decoration: underline;
		cursor: pointer;
		font-size: 0.875rem;
		padding: 0;
		margin-left: 0.5rem;
	}
	.inline-form {
		display: flex;
		gap: 0.5rem;
		margin-top: 1rem;
	}
</style>