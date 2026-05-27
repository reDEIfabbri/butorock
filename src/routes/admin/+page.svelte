<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';

	export let data;
	export let form;

	// This function will be called upon a successful form submission with `enhance`
	const handleUpdate = () => {
		return async ({ result }) => {
			if (result.type === 'success') {
				// Invalidate all data to refresh the page content
				await invalidateAll();
			}
		};
	};
</script>

<h1>Admin Panel</h1>

<div class="card">
	<h2>Room Types</h2>
	<ul>
		{#each data.roomTypes as type}
			<li>{type.name} (id: {type.id})</li>
		{/each}
	</ul>
	<form method="POST" action="?/addRoomType" use:enhance={handleUpdate}>
		<input type="text" name="name" placeholder="New Room Type" required />
		<button type="submit">Add</button>
		{#if form?.addRoomType?.missing}<p class="error">Missing name</p>{/if}
	</form>
</div>

<div class="card">
	<h2>Rooms</h2>
	<ul>
		{#each data.rooms as room}
			<li>{room.name} ({room.roomType.name}) - svgId: {room.svgId || 'none'}</li>
		{/each}
	</ul>
	<form method="POST" action="?/addRoom" use:enhance={handleUpdate}>
		<input type="text" name="name" placeholder="New Room Name" required />
		<select name="roomTypeId" required>
			<option value="">-- Select Room Type --</option>
			{#each data.roomTypes as type}
				<option value={type.id}>{type.name}</option>
			{/each}
		</select>
		<input type="text" name="svgId" placeholder="SVG ID (optional)" />
		<button type="submit">Add Room</button>
	</form>
</div>

<div class="card">
	<h2>Furniture Types</h2>
	<ul>
		{#each data.furnitureTypes as type}
			<li>{type.name} (id: {type.id})</li>
		{/each}
	</ul>
	<form method="POST" action="?/addFurnitureType" use:enhance={handleUpdate}>
		<input type="text" name="name" placeholder="New Furniture Type" required />
		<button type="submit">Add</button>
	</form>
</div>

<div class="card">
	<h2>Furnitures</h2>
	<ul>
		{#each data.furnitures as furniture}
			<li>{furniture.room.name} - {furniture.furnitureType.name} ({furniture.condition})</li>
		{/each}
	</ul>
	<form method="POST" action="?/addFurniture" use:enhance={handleUpdate}>
		<select name="roomId" required>
			<option value="">-- Select Room --</option>
			{#each data.rooms as room}
				<option value={room.id}>{room.name}</option>
			{/each}
		</select>
		<select name="furnitureTypeId" required>
			<option value="">-- Select Furniture Type --</option>
			{#each data.furnitureTypes as type}
				<option value={type.id}>{type.name}</option>
			{/each}
		</select>
		<select name="condition" required>
			<option value="new">New</option>
			<option value="old">Old</option>
		</select>
		<button type="submit">Add Furniture</button>
	</form>
</div>

<div class="card">
	<h2>People</h2>
	<ul>
		{#each data.people as person}
			<li>{person.name} ({person.room?.name || 'unassigned'})</li>
		{/each}
	</ul>
	<form method="POST" action="?/addPerson" use:enhance={handleUpdate}>
		<input type="text" name="name" placeholder="Person's Name" required />
		<select name="roomId">
			<option value="">-- Unassigned --</option>
			{#each data.rooms as room}
				<option value={room.id}>{room.name}</option>
			{/each}
		</select>
		<button type="submit">Add Person</button>
	</form>
</div>

<style>
	.error {
		color: red;
	}
    form {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
</style>
