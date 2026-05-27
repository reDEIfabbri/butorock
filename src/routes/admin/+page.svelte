<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';

	export let data;
	export let form;

	const handleUpdate = () => {
		return async ({ result }) => {
			if (result.type === 'success') {
				await invalidateAll();
			}
		};
	};

	$: unmappedSvgIds = data.svgIds.filter(id => !data.rooms.some(r => r.svgId === id));
    $: unassignedPeople = data.people.filter(p => p.roomId === null);
</script>

<h1>Admin Panel</h1>

<!-- Room Types Card -->
<div class="card">
	<h2>Room Types</h2>
	<ul>
		{#each data.roomTypes as type}
			<li>{type.name}</li>
		{/each}
	</ul>
	<form method="POST" action="?/addRoomType" use:enhance={handleUpdate}>
		<input type="text" name="name" placeholder="New Room Type" required />
		<button type="submit">Add</button>
	</form>
</div>

<!-- Rooms Card -->
<div class="card">
	<h2>Rooms</h2>
	<ul>
		{#each data.rooms as room}
			<li class="list-item-with-action">
				<span>{room.name} ({room.roomType.name}) - SVG ID: {room.svgId || 'Not set'}</span>
				<form method="POST" action="?/deleteRoom" use:enhance={handleUpdate} class="inline-form">
					<input type="hidden" name="roomId" value={room.id} />
					<button type="submit" class="danger-btn" on:click={(e) => {
						if (!confirm(`Are you sure you want to delete ${room.name}? This will remove all its furniture and unassign occupants.`)) {
							e.preventDefault();
						}
					}}>Delete</button>
				</form>
			</li>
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
		<select name="svgId">
			<option value="">-- No SVG ID --</option>
			{#each unmappedSvgIds as id}
				<option value={id}>{id}</option>
			{/each}
		</select>
		<button type="submit">Add Room</button>
	</form>
</div>

<!-- Unassigned People Card -->
{#if unassignedPeople.length > 0}
<div class="card">
    <h2>Unassigned People</h2>
    <ul>
        {#each unassignedPeople as person}
            <li class="list-item-with-action">
                <span>{person.name}</span>
                <div class="action-group">
                    <form method="POST" action="?/assignPersonToRoom" use:enhance={handleUpdate} class="inline-form">
                        <input type="hidden" name="personId" value={person.id} />
                        <select name="roomId" required>
                            <option value="">-- Assign to Room --</option>
                            {#each data.rooms as room}
                                <option value={room.id}>{room.name}</option>
                            {/each}
                        </select>
                        <button type="submit">Assign</button>
                    </form>
                    <form method="POST" action="?/deletePerson" use:enhance={handleUpdate} class="inline-form">
                        <input type="hidden" name="personId" value={person.id} />
                        <button type="submit" class="danger-btn" on:click={(e) => {
                            if (!confirm(`Are you sure you want to delete ${person.name}?`)) {
                                e.preventDefault();
                            }
                        }}>Delete</button>
                    </form>
                </div>
            </li>
        {/each}
    </ul>
</div>
{/if}

<!-- People Card (for adding new people) -->
<div class="card">
	<h2>People</h2>
    <p>Use this form to add a new person. They can be assigned to a room immediately or left unassigned.</p>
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

<!-- Other cards (Furniture Types, Furnitures) -->
<div class="card">
	<h2>Furniture Types</h2>
	<ul>
		{#each data.furnitureTypes as type}
			<li>{type.name}</li>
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


<style>
	.error {
		color: red;
	}
    form {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
	.list-item-with-action {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem 0;
		border-bottom: 1px solid #eee;
	}
    .action-group {
        display: flex;
        gap: 0.5rem;
    }
	.inline-form {
		margin: 0;
	}
	.danger-btn {
		background-color: #ef4444;
		color: white;
		padding: 0.25rem 0.5rem;
		font-size: 0.8rem;
	}
	.danger-btn:hover {
		background-color: #dc2626;
	}
</style>