<script lang="ts">
  /* The small line icons that replaced emoji glyphs (ADR 0191): one stroke, currentColor, sized to the text. */
  type Name = 'folder' | 'folder-open' | 'note' | 'disc' | 'gear' | 'play' | 'pause' | 'prev' | 'next' | 'chev-left' | 'chev-right' | 'chev-double' | 'mix' | 'user' | 'spark' | 'inbox' | 'tag' | 'calendar' | 'chart' | 'help' | 'wave' | 'moon' | 'sun' | 'alert' | 'clock' | 'unlink' | 'plus' | 'play-next' | 'undo' | 'redo' | 'search';
  let { name, size = '1em' }: { name: Name; size?: string } = $props();
</script>

<svg class="icon" viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'folder'}<path d="M1.5 4.5v8h13V6H8L6.5 4.5z"/>
  {:else if name === 'folder-open'}<path d="M1.5 12.5v-8h5L8 6h5v1.5M1.5 12.5l2-5h11l-2 5z"/>
  {:else if name === 'note'}<path d="M6 12V3l7-1.5v9"/><circle cx="4.5" cy="12" r="1.8"/><circle cx="11.5" cy="10.5" r="1.8"/>
  {:else if name === 'disc'}<circle cx="8" cy="8" r="6.5"/><circle cx="8" cy="8" r="1.6"/>
  {:else if name === 'gear'}<circle cx="8" cy="8" r="2.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>
  {:else if name === 'play'}<path d="M4.5 2.5v11l9-5.5z" fill="currentColor"/>
  {:else if name === 'pause'}<path d="M5 3v10M11 3v10" stroke-width="2.4"/>
  {:else if name === 'prev'}<path d="M11.5 2.5v11l-8-5.5z" fill="currentColor"/>
  {:else if name === 'next'}<path d="M4.5 2.5v11l8-5.5z" fill="currentColor"/>
  {:else if name === 'spark'}<path d="M8 2v3M8 11v3M2 8h3M11 8h3M4 4l1.8 1.8M10.2 10.2 12 12M4 12l1.8-1.8M10.2 5.8 12 4"/>
  {:else if name === 'inbox'}<path d="M2 9.5h3.5l1 1.5h3l1-1.5H14M2 9.5 4 3.5h8l2 6V13H2z"/>
  {:else if name === 'tag'}<path d="M2.5 2.5h5l6 6-5 5-6-6z"/><circle cx="5.5" cy="5.5" r=".6"/>
  {:else if name === 'calendar'}<path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3"/>
  {:else if name === 'chart'}<path d="M2.5 13.5h11M4.5 11V7M8 11V4M11.5 11V8.5"/>
  {:else if name === 'help'}<circle cx="8" cy="8" r="6.5"/><path d="M6.3 6.2a1.8 1.8 0 1 1 2.6 1.6c-.6.3-.9.7-.9 1.4M8 11.5h.01"/>
  {:else if name === 'wave'}<path d="M1.5 8H3l1.5-4 2 8 2-10 2 9L12 8h2.5"/>
  {:else if name === 'moon'}<path d="M13 10A5.5 5.5 0 0 1 6 3a5.5 5.5 0 1 0 7 7z"/>
  {:else if name === 'sun'}<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>
  {:else if name === 'alert'}<path d="M8 2 14.5 13.5h-13zM8 6.5v3M8 11.5h.01"/>
  {:else if name === 'clock'}<circle cx="8" cy="8" r="6.5"/><path d="M8 4.5V8l2.5 1.5"/>
  {:else if name === 'unlink'}<path d="M5 7.5 3.5 9a2.1 2.1 0 0 0 3 3L8 10.5M11 8.5 12.5 7a2.1 2.1 0 0 0-3-3L8 5.5M2.5 2.5l11 11"/>
  {:else if name === 'plus'}<path d="M8 3v10M3 8h10"/>
  {:else if name === 'play-next'}<path d="M2.5 4h8M2.5 7.5h5M2.5 11h5M10 9.5v4l3.5-2z"/>
  {:else if name === 'undo'}<path d="M5.5 3.5 2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7H7"/>
  {:else if name === 'redo'}<path d="M10.5 3.5l3 3-3 3M13.5 6.5h-7a3.5 3.5 0 0 0 0 7H9"/>
  {:else if name === 'search'}<path d="M7 2.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM10.3 10.3 13.5 13.5"/>
  {:else if name === 'user'}<circle cx="8" cy="5.5" r="2.8"/><path d="M2.5 14c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/>
  {:else if name === 'chev-left'}<path d="M10 3 5 8l5 5"/>
  {:else if name === 'chev-right'}<path d="m6 3 5 5-5 5"/>
  {:else if name === 'mix'}<path d="M1.5 4h4l5 8h4M1.5 12h4l5-8h4"/>
  {:else if name === 'chev-double'}<path d="m3.5 3 5 5-5 5M8.5 3l5 5-5 5"/>
  {/if}
</svg>

<style>
  .icon { display: inline-block; flex: none; vertical-align: -0.125em; }
</style>
