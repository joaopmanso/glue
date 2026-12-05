<script lang="ts">
  import Icon from '../Icon.svelte';
  /* The GLUE app's start (ADR 0212): a companion to a collection made on a computer, so no front page, no folders, no
     modes. Signed out: the login (Google through Safari, ADR 0211, or email). Signed in: the account's library opening
     (lib/anywhere), who's using it when the account has several profiles, or what to do when it has no library yet. */
  import { lib } from '../../lib/library.svelte';
  import { account } from '../../lib/account.svelte';
  import { anywhere } from '../../lib/anywhere.svelte';
  import { shared } from '../../lib/shared.svelte';
  import { themes } from '../../lib/themes.svelte';
  import GlueStick from '../GlueStick.svelte';
  import EmailSignIn from '../EmailSignIn.svelte';

  let gbox = $state<HTMLDivElement>();
  let email = $state(false);
  let name = $state('');
  $effect(() => {
    const el = gbox, dark = themes.resolved === 'dark';
    if (el && !account.signedIn) account.renderGoogle(el, dark).catch(e => { account.error = (e as Error).message; });
  });
  const aliases = $derived(lib.home?.aliases ?? []);
  type Step = 'starting' | 'login' | 'opening' | 'who' | 'empty';
  const step = $derived.by<Step>(() => {
    if (!account.ready || lib.phase === 'boot') return 'starting';
    if (!account.signedIn) return account.phase === 'working' ? 'opening' : 'login';
    if (lib.phase === 'profiles' && !anywhere.opening) return 'who';
    if (shared.listed && !shared.list.length && !anywhere.opening) return 'empty';
    return 'opening';
  });
</script>

<div class="start" id="app-start" data-step={step}>
  <div class="brand">
    <span class="stick"><GlueStick size={92} /></span>
    <h1>GLUE</h1>
    <p class="tag">Your music collection, in your pocket.</p>
  </div>

  {#if step === 'login'}
    <div class="panel" id="app-login">
      <p class="lede">Sign in to open the collection you made with GLUE on your computer.</p>
      <div class="gbtn" bind:this={gbox}></div>
      {#if email}<EmailSignIn idPrefix="app-login-pw" />
      {:else}<button type="button" class="plain" id="app-login-email" onclick={() => (email = true)}>Use email and password</button>{/if}
      {#if account.error}<p class="err">{account.error}</p>{/if}
    </div>
  {:else if step === 'who'}
    <div class="panel" id="app-who">
      <h2>Who’s using GLUE?</h2>
      {#if aliases.length}
        <ul class="list">
          {#each aliases as a (a.id)}
            <li><button type="button" class="row" data-alias={a.id} onclick={() => lib.useAlias(a.id)}><span class="dot" style:background={a.color}>{a.name.slice(0, 1).toUpperCase()}</span>{a.name}<span class="chev" aria-hidden="true"><Icon name="chev-right" /></span></button></li>
          {/each}
        </ul>
      {:else}
        <form class="new" onsubmit={e => { e.preventDefault(); if (name.trim()) void lib.createProfile(name); }}>
          <label for="app-who-name">Your name or DJ name</label>
          <input id="app-who-name" bind:value={name} maxlength="60" autocomplete="off" placeholder="e.g. DJ Nova">
          <button type="submit" class="btn primary" disabled={!name.trim()}>Continue</button>
        </form>
      {/if}
    </div>
  {:else if step === 'empty'}
    <div class="panel" id="app-empty">
      <h2>No library on this account yet</h2>
      <p>GLUE on your phone opens the collection you keep on your computer. On your computer, open <b>joaopmanso.github.io/glue</b>, sign in as <b>{account.user?.email ?? 'you'}</b> and turn on cloud sync. It shows here by itself.</p>
      <button type="button" class="plain" onclick={() => void shared.refreshList()}>Look again</button>
    </div>
  {:else}
    <div class="panel wait" id="app-opening" role="status" aria-live="polite">
      <span class="spin" aria-hidden="true"></span>
      <p>{step === 'starting' ? 'Starting…' : anywhere.opening || lib.loading?.text || 'Opening your library…'}</p>
    </div>
  {/if}

  {#if account.signedIn && step !== 'opening'}
    <button type="button" class="plain out" id="app-signout" onclick={() => void account.signOut()}>Sign out{account.user?.email ? ' (' + account.user.email + ')' : ''}</button>
  {/if}
</div>

<style>
  .start { position: fixed; inset: 0; z-index: 5; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 28px;
    padding: calc(env(safe-area-inset-top, 0px) + 9vh) 22px calc(env(safe-area-inset-bottom, 0px) + 24px);
    background: radial-gradient(120% 60% at 50% 18%, color-mix(in srgb, var(--accent) 12%, var(--ground)), var(--ground) 70%); }
  .brand { display: grid; justify-items: center; gap: 6px; text-align: center; }
  .stick { animation: bob 2.4s ease-in-out infinite; margin-bottom: 8px; }
  h1 { margin: 0; font: 800 44px/1 var(--font-display); letter-spacing: .04em; }
  .tag { margin: 0; color: var(--ink-2); font-size: 16px; }
  .panel { width: min(380px, 100%); display: grid; gap: 14px; margin-top: auto; padding: 20px; border-radius: 18px; background: var(--surface); border: 1px solid var(--line); }
  .panel.wait { margin-top: 0; justify-items: center; background: none; border: 0; }
  .lede, .panel p { margin: 0; color: var(--ink-2); font-size: 15px; line-height: 1.45; }
  h2 { margin: 0; font-size: 20px; }
  .gbtn { min-height: 48px; display: grid; }
  .gbtn :global(.app-google) { width: 100%; min-height: 48px; border-radius: 12px; font-size: 16px; justify-content: center; text-align: center; }
  #app-login :global(button[type="submit"]) { width: 100%; min-height: 46px; border-radius: 12px; font-size: 16px; }
  #app-login :global(input) { font-size: 16px; }   /* 16 px or more: iOS doesn't zoom into the field */
  .plain { background: none; border: 0; color: var(--accent); font-size: 15px; font-weight: 600; padding: 10px; cursor: pointer; }
  .out { color: var(--muted); font-weight: 500; font-size: 13px; margin-top: auto; }
  .err { color: var(--bad) !important; }
  .list { list-style: none; margin: 0; padding: 0; border-radius: 12px; overflow: hidden; border: 1px solid var(--line); }
  .row { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 0 14px; background: var(--raised); border: 0; border-bottom: 1px solid var(--line); color: var(--ink); font-size: 17px; font-weight: 600; text-align: left; cursor: pointer; }
  li:last-child .row { border-bottom: 0; }
  .dot { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: var(--accent-ink); font-weight: 800; }
  .chev { margin-left: auto; color: var(--muted); font-size: 22px; }
  .new { display: grid; gap: 10px; }
  .new label { font-size: 13px; color: var(--muted); }
  .new input { padding: 12px 14px; border-radius: 12px; border: 1px solid var(--line-2); background: var(--raised); color: var(--ink); font-size: 16px; }
  .spin { width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--line-2); border-top-color: var(--accent); animation: turn .9s linear infinite; }
  @keyframes turn { to { transform: rotate(360deg); } }
  @keyframes bob { 50% { transform: translateY(-4px) rotate(2deg); } }
  @media (prefers-reduced-motion: reduce) { .stick, .spin { animation: none; } }
</style>
