<script lang="ts">
  import { onMount } from 'svelte';
  import upperLevelSvg from '../../upper_level.svg?raw';

  export let data;

  let svgContainer: HTMLElement;
  let selectedFurniture = '';
  let selectedCondition = 'any';
  let displayMode = 'roomName'; // 'roomName' or 'personName'

  $: {
    // Re-run SVG updates whenever query parameters change
    selectedFurniture;
    selectedCondition;
    displayMode;
    if (svgContainer) {
      updateSvg();
    }
  }

  onMount(() => {
    // Inject the raw SVG content
    svgContainer.innerHTML = upperLevelSvg;
    updateSvg();
  });

  function getRoomColor(roomIdentifier: string) {
    if (!selectedFurniture) return ''; // default color

    const room = data.rooms.find((r: any) => r.name === roomIdentifier || r.svgId === roomIdentifier);
    if (!room) return '';

    const furniture = room.furnitures.find((f: any) => f.furnitureType.name === selectedFurniture);

    if (selectedCondition === 'any') {
      return furniture ? '#a7f3d0' : '#fecaca'; // green if has, red if not
    }

    if (furniture && furniture.condition === selectedCondition) {
      return '#a7f3d0'; // green
    }
    return '#fecaca'; // red
  }

  function getRoomText(roomIdentifier: string, originalText: string) {
    if (displayMode === 'roomName') {
      return originalText;
    }
    const room = data.rooms.find((r: any) => r.name === originalText || r.svgId === originalText);
    if (!room) return originalText;
    return room.people.map((p: any) => p.name).join(', ') || originalText;
  }

  function updateSvg() {
    if (!svgContainer) return;
    const svg = svgContainer.querySelector('svg');
    if (!svg) return;

    // Iterate over elements with an ID (assuming rooms in SVG have id="A1" etc.)
    const elementsWithId = svg.querySelectorAll('[id]');
    elementsWithId.forEach((el: Element) => {
      const htmlEl = el as HTMLElement;
      const roomId = htmlEl.id;
      const room = data.rooms.find((r: any) => r.name === roomId || r.svgId === roomId);

      if (room) {
        // Change fill color for shapes
        if (['rect', 'path', 'polygon', 'circle', 'g'].includes(htmlEl.tagName.toLowerCase())) {
           const color = getRoomColor(roomId);
           if (color) {
             htmlEl.style.fill = color;
           } else {
             htmlEl.style.fill = ''; // Reset to default
           }
        }
      }
    });

    // Update text content for labels
    const texts = svg.querySelectorAll('text, tspan');
    texts.forEach((textEl: Element) => {
        const htmlTextEl = textEl as HTMLElement;
        if (!htmlTextEl.dataset.originalText) {
            htmlTextEl.dataset.originalText = htmlTextEl.textContent?.trim() || '';
        }
        const originalText = htmlTextEl.dataset.originalText;
        if (originalText) {
           const room = data.rooms.find((r: any) => r.name === originalText || r.svgId === originalText);
           if (room) {
               htmlTextEl.textContent = getRoomText(room.name, originalText);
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
    <label for="condition">Condition:</label>
    <select id="condition" bind:value={selectedCondition}>
      <option value="any">Any</option>
      <option value="new">New</option>
      <option value="old">Old</option>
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

<div class="card">
  <h2>Results (Text View)</h2>
  {#if selectedFurniture}
    <ul class="results-list">
      {#each data.rooms as room}
        {@const furniture = room.furnitures.find((f: any) => f.furnitureType.name === selectedFurniture)}
        {#if (selectedCondition === 'any' && furniture) || (furniture && furniture.condition === selectedCondition)}
          <li class="has-furniture">
            <strong>{room.name}</strong> ({getRoomText(room.name, room.name)}) - Has {selectedFurniture} ({furniture.condition})
          </li>
        {:else if selectedCondition === 'any' && !furniture}
          <li class="no-furniture">
            <strong>{room.name}</strong> ({getRoomText(room.name, room.name)}) - Does not have {selectedFurniture}
          </li>
        {/if}
      {/each}
    </ul>
  {:else}
    <p>Select a furniture type to see text results.</p>
  {/if}
</div>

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
  }
  .svg-container :global(svg) {
    width: 100%;
    min-width: 600px;
    height: auto;
  }
  .svg-container :global(rect),
  .svg-container :global(path),
  .svg-container :global(polygon),
  .svg-container :global(circle) {
    transition: fill 0.3s ease;
  }
  .results-list {
    list-style: none;
    padding: 0;
  }
  .results-list li {
    padding: 0.5rem;
    margin-bottom: 0.5rem;
    border-radius: 0.25rem;
  }
  .has-furniture {
    background-color: #d1fae5;
    color: #065f46;
  }
  .no-furniture {
    background-color: #fee2e2;
    color: #991b1b;
  }
</style>