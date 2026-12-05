<script lang="ts">
  /* In Safari, signing in for GLUE's phone app (ADR 0211): the app opened this page with its challenge. Signed in here
     (Google's button works in Safari), the account hands the app a single-use code by its glueapp:// link. */
  import { account } from '../lib/account.svelte';
  import { themes } from '../lib/themes.svelte';
  import EmailSignIn from './EmailSignIn.svelte';
  let gbox = $state<HTMLDivElement>();
  $effect(() => {
    const el = gbox, dark = themes.resolved === 'dark';
    if (el && !account.signedIn) account.renderGoogle(el, dark).catch(e => { account.error = (e as Error).message; });
  });
  const close = () => { sessionStorage.removeItem('glue.appChallenge'); account.appChallenge = ''; account.appLink = ''; };
</script>

<div class="back" role="presentation">
  <div class="card" id="app-signin" role="dialog" aria-modal="true" aria-labelledby="app-signin-title">
    <h3 id="app-signin-title">Sign in to the GLUE app</h3>
    {#if account.appLink}
      <p>Signed in. Going back to the app: if Safari asks, choose <b>Open</b>.</p>
      <a class="btn primary" id="app-signin-back" href={account.appLink}>Open the GLUE app</a>
    {:else if account.signedIn || account.phase === 'working'}
      <p>Signed in as {account.user?.email ?? 'you'}. Opening the app…</p>
    {:else}
      <p>The app signs in here, in Safari, and comes back signed in.</p>
      <div class="gbtn" bind:this={gbox}></div>
      <EmailSignIn idPrefix="app-pw" />
    {/if}
    {#if account.error}<p class="err">{account.error}</p>{/if}
    <button type="button" class="mini" onclick={close}>Not now</button>
  </div>
</div>

<style>
  .back { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 16px; background: var(--scrim); }
  .card { width: min(360px, 100%); display: grid; gap: 12px; background: var(--raised); border: 1px solid var(--line-2); border-radius: 12px; padding: 18px; box-shadow: var(--shadow-pop); font-size: 14px; }
  h3 { font-size: 17px; }
  .gbtn { min-height: 44px; }
  .btn { text-align: center; text-decoration: none; }
  .err { color: var(--bad); }
  .mini { justify-self: start; }
</style>
