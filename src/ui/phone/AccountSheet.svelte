<script lang="ts">
  import Icon from '../Icon.svelte';
  /* The phone's account and settings (ADR 0212), from Home's avatar: who's signed in, the profile, the devices and their
     GLUE Home, the look, and the rest of GLUE (calendar, help, stats, analysing a file). */
  import { lib } from '../../lib/library.svelte';
  import { account } from '../../lib/account.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { router } from '../../lib/route.svelte';
  import { themes } from '../../lib/themes.svelte';
  import { view } from '../../lib/view.svelte';
  import { inApp } from '../../lib/homeApp';
  import EmailSignIn from '../EmailSignIn.svelte';
  import DevicesSection from '../library/DevicesSection.svelte';

  let gbox = $state<HTMLDivElement>();
  $effect(() => {
    const el = gbox, dark = themes.resolved === 'dark';
    if (el && !account.signedIn) account.renderGoogle(el, dark).catch(e => { account.error = (e as Error).message; });
  });
  const close = () => (phone.account = false);
  const go = (hash: string) => { close(); router.go(hash); };
  const who = $derived(lib.alias ?? lib.profile);
  const initial = $derived((account.user?.name || account.user?.email || '?').slice(0, 1).toUpperCase());
</script>

<div class="scrim" role="presentation" onclick={close}></div>
<div class="sheet" id="account-sheet" role="dialog" aria-modal="true" aria-label="Account and settings">
  <header><span class="grab" aria-hidden="true"></span><h2>Account</h2><button type="button" class="done" id="account-sheet-done" onclick={close}>Done</button></header>
  <div class="body">
    {#if account.signedIn}
      <div class="me">
        <span class="av">{#if account.user?.picture}<img src={account.user.picture} alt="" referrerpolicy="no-referrer">{:else}{initial}{/if}</span>
        <span class="txt"><b>{account.user?.name ?? 'Signed in'}</b><small>{account.user?.email}</small></span>
      </div>
    {:else}
      <div class="group pad">
        <p>Sign in to open your collection and play the songs on your computers.</p>
        <div class="gbtn" bind:this={gbox}></div>
        <EmailSignIn idPrefix="sheet-pw" />
        {#if account.error}<p class="err">{account.error}</p>{/if}
      </div>
    {/if}

    {#if who}
      <div class="sh"><h2>Profile</h2></div>
      <div class="group">
        <button type="button" class="cell" id="phone-switch-profile" onclick={() => { close(); lib.switchProfile(); }}><span class="ico" style:background={who.color} style:color="var(--accent-ink)">{who.name.slice(0, 1).toUpperCase()}</span><span class="txt"><b>{who.name}</b><small>Switch profile</small></span><span class="chev"><Icon name="chev-right" /></span></button>
      </div>
    {/if}

    {#if account.signedIn}
      <div class="sh"><h2>Devices</h2></div>
      <div class="devices"><DevicesSection /></div>
    {/if}

    <div class="sh"><h2>GLUE</h2></div>
    <div class="group">
      <button type="button" class="cell" onclick={() => go('#/events')}><span class="ico"><Icon name="calendar" /></span><span class="txt"><b>Calendar</b></span><span class="chev"><Icon name="chev-right" /></span></button>
      <button type="button" class="cell" onclick={() => { close(); view.statsFor = { title: 'This collection', sel: { kind: 'all' } }; }}><span class="ico"><Icon name="chart" /></span><span class="txt"><b>Stats</b></span><span class="chev"><Icon name="chev-right" /></span></button>
      <button type="button" class="cell" id="phone-help" onclick={() => go('#/help')}><span class="ico"><Icon name="help" /></span><span class="txt"><b>Help</b></span><span class="chev"><Icon name="chev-right" /></span></button>
      <button type="button" class="cell" onclick={() => go('#/analyze')}><span class="ico"><Icon name="wave" /></span><span class="txt"><b>Analyze a file</b></span><span class="chev"><Icon name="chev-right" /></span></button>
      <button type="button" class="cell" id="phone-theme" onclick={() => themes.toggleMode()}><span class="ico"><Icon name={themes.resolved === 'dark' ? 'sun' : 'moon'} /></span><span class="txt"><b>{themes.resolved === 'dark' ? 'Light mode' : 'Dark mode'}</b></span></button>
      {#if account.isAdmin}<button type="button" class="cell" onclick={() => go('#/admin')}><span class="ico"><Icon name="gear" /></span><span class="txt"><b>Admin</b></span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
    </div>

    {#if account.signedIn}
      <div class="group out"><button type="button" class="cell danger" id="sign-out" onclick={() => { close(); void account.signOut(); }}>Sign out</button></div>
    {/if}
    {#if !inApp()}<p class="fine">Your music and your library stay on your computers; the account only connects your devices.</p>{/if}
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; z-index: 60; background: var(--scrim); animation: fade .2s ease-out; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; top: calc(env(safe-area-inset-top, 0px) + 28px); z-index: 61; display: flex; flex-direction: column;
    background: var(--ground); border-radius: 16px 16px 0 0; box-shadow: var(--shadow-pop); animation: rise .28s var(--ease-out, ease-out); }
  header { position: relative; display: flex; align-items: center; justify-content: center; height: 54px; flex: none; }
  header h2 { font-size: 17px; margin: 0; }
  .grab { position: absolute; top: 6px; left: 50%; width: 38px; height: 5px; margin-left: -19px; border-radius: 3px; background: var(--line-2); }
  .done { position: absolute; right: 8px; background: none; border: 0; color: var(--accent); font-size: 16px; font-weight: 700; padding: 10px; cursor: pointer; }
  .body { flex: 1; overflow-y: auto; display: grid; align-content: start; gap: 10px; padding: 4px 0 calc(env(safe-area-inset-bottom, 0px) + 24px); }
  .me { display: flex; align-items: center; gap: 14px; margin: 0 16px; padding: 14px; border-radius: 16px; background: var(--surface); border: 1px solid var(--line); }
  .av { width: 54px; height: 54px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); font-size: 22px; font-weight: 800; flex: none; }
  .av img { width: 100%; height: 100%; object-fit: cover; }
  .txt { display: grid; min-width: 0; }
  .txt small { color: var(--muted); font-size: 13px; overflow: hidden; text-overflow: ellipsis; }
  .pad { padding: 14px; display: grid; gap: 12px; }
  .pad p { margin: 0; color: var(--ink-2); font-size: 14.5px; }
  .gbtn { min-height: 44px; }
  .sh { margin-top: 10px; }
  .devices { padding: 0 16px; }
  .out { margin-top: 18px; }
  .danger { color: var(--bad) !important; justify-content: center; font-weight: 650; }
  .err { color: var(--bad); }
  .fine { margin: 8px 20px 0; font-size: 12.5px; color: var(--muted); }
  @keyframes rise { from { transform: translateY(100%); } }
  @keyframes fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .sheet, .scrim { animation: none; } }
</style>
