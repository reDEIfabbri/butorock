<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import upperLevelSvg from '../../../../upper_level.svg?raw';

	export let data;

	let mapContainer: HTMLElement;
	let selectedRoomId: number | null = null;
	let drawing = false;
	let startX = 0;
	let startY = 0;
	let currentRect: { x: number; y: number; width: number; height: number } | null = null;

	const handleUpdate = () => {
		return async ({ result }) => {
			if (result.type === 'success') {
				await invalidateAll();
				currentRect = null;
				selectedRoomId = null;
			}
		};
	};

	function getRelativeCoords(event: MouseEvent) {
		const rect = mapContainer.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 100;
		const y = ((event.clientY - rect.top) / rect.height) * 100;
		return { x, y };
	}

	function onMouseDown(event: MouseEvent) {
		if (!selectedRoomId) return;
		drawing = true;
		const { x, y } = getRelativeCoords(event);
		startX = x;
		startY = y;
		currentRect = { x, y, width: 0, height: 0 };
	}

	function onMouseMove(event: MouseEvent) {
		if (!drawing || !currentRect) return;
		const { x, y } = getRelativeCoords(event);
		currentRect.width = Math.abs(x - startX);
		currentRect.height = Math.abs(y - startY);
		currentRect.x = Math.min(x, startX);
		currentRect.y = Math.min(y, startY);
	}

	function onMouseUp() {
		drawing = false;
	}
</script>

<h1>Interactive Map Setup</h1>
<p>
	Select a room from the list, then click and drag on the map to define its position and size. The
	coordinates will be saved as percentages, so the map will be responsive.
</p>

<div class="setup-container">
	<div class="room-list-card">
		<h2>Rooms</h2>
		<ul class="room-list">
			{#each data.rooms as room}
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
				<li
					class:selected={room.id === selectedRoomId}
					on:click={() => (selectedRoomId = room.id)}
				>
					{room.name}
					{#if room.x !== null}
						<span class="mapped-indicator">✓ Mapped</span>
					{/if}
				</li>
			{/each}
		</ul>
	</div>

	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div class="map-card" bind:this={mapContainer} on:mousedown={onMouseDown} on:mousemove={onMouseMove} on:mouseup={onMouseUp} on:mouseleave={onMouseUp}>
		{@html upperLevelSvg}
		{#if currentRect}
			<div
				class="drawn-rect"
				style="left: {currentRect.x}%; top: {currentRect.y}%; width: {currentRect.width}%; height: {currentRect.height}%;"
			/>
		{/if}
	</div>

	{#if selectedRoomId}
		{@const selectedRoom = data.rooms.find((r) => r.id === selectedRoomId)}
		<div class="actions-card">
			<h2>Actions for {selectedRoom?.name}</h2>
			{#if currentRect}
				<p>
					Drawn Box (x: {currentRect.x.toFixed(2)}%, y: {currentRect.y.toFixed(2)}%, w: {currentRect.width.toFixed(
						2
					)}%, h: {currentRect.height.toFixed(2)}%)
				</p>
				<form method="POST" action="?/updateCoordinates" use:enhance={handleUpdate}>
					<input type="hidden" name="roomId" value={selectedRoomId} />
					<input type="hidden" name="x" value={currentRect.x} />
					<input type="hidden" name="y" value={currentRect.y} />
					<input type="hidden" name="width" value={currentRect.width} />
					<input type="hidden" name="height" value={currentRect.height} />
					<button type="submit">Save Coordinates</button>
				</form>
			{/if}
            {#if selectedRoom?.x !== null}
                <form method="POST" action="?/clearCoordinates" use:enhance={handleUpdate}>
                    <input type="hidden" name="roomId" value={selectedRoomId} />
                    <button type="submit" class="danger">Clear Saved Coordinates</button>
                </form>
            {/if}
		</div>
	{/if}
</div>

<style>
	.setup-container {
		display: grid;
		grid-template-columns: 250px 1fr;
		gap: 1rem;
	}
	.room-list-card {
		background: white;
		padding: 1rem;
		border-radius: 0.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		height: fit-content;
	}
	.room-list {
		list-style: none;
		padding: 0;
		margin: 0;
		max-height: 60vh;
		overflow-y: auto;
	}
	.room-list li {
		padding: 0.75rem;
		border-bottom: 1px solid #eee;
		cursor: pointer;
		border-radius: 0.25rem;
	}
	.room-list li:hover {
		background: #f0f0f0;
	}
	.room-list li.selected {
		background: #3b82f6;
		color: white;
		font-weight: bold;
	}
	.mapped-indicator {
		font-size: 0.8rem;
		color: #16a34a;
		margin-left: 0.5rem;
	}
    .room-list li.selected .mapped-indicator {
        color: #bbf7d0;
    }
	.map-card {
		position: relative;
		background: white;
		padding: 1rem;
		border-radius: 0.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		cursor: crosshair;
	}
	.map-card :global(svg) {
		display: block;
		width: 100%;
		height: auto;
	}
	.drawn-rect {
		position: absolute;
		background: rgba(59, 130, 246, 0.4);
		border: 2px solid #2563eb;
	}
	.actions-card {
		grid-column: 1 / -1;
		background: white;
		padding: 1rem;
		border-radius: 0.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}
    .danger {
        background-color: #ef4444;
    }
    .danger:hover {
        background-color: #dc2626;
    }
</style>