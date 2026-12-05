---
status: accepted
date: 2026-12-05
---
# 0211. The phone app signs in through Safari, with a code bound to a secret it keeps

## Context
- **The iPhone app** (ADR 0210, `mobile/app`) is a Tauri 2 window showing the live website (`?app=ios`), as GLUE Home's
  window does (ADR 0159). It opens, analyses and plays (the user, 2026-12-05).
- **Google's sign-in refuses app web views:** its button needs a popup and Google blocks embedded browsers
  (`disallowed_useragent`). The user signs in to GLUE with Google, and needs the app in the account to reach their GLUE
  Home.
- **GLUE Home's window** solved the same problem with a single-use code GLUE Home asks for (ADR 0159). The phone app has
  no signed-in companion to ask for one.
- **Safari can sign in:** Google's button works there, and the user may well be signed in to GLUE in Safari already.
- **A custom URL scheme** (`glueapp://`) brings Safari back to the app, but any app could register the same scheme.

## Decision
- **In the app, "Sign in with Google" is GLUE's own button** (`account.renderGoogle` → `renderAppButton` when
  `inApp()`):
  - it makes a secret (32 random bytes, base64url), keeps it in the app (`mco.cloud.appVerifier`);
  - it opens `…/glue/?app=signin&challenge=<base64url SHA-256 of the secret>#/`. The app opens that address in Safari
    (`lib.rs` `stays`), not in its window.
- **In Safari,** the site takes the challenge off the address (`appChallenge()`, kept for the session) and shows a card
  (`AppSignIn.svelte`): Google's button, or email and password. Once signed in (or already), it asks GLUE Cloud for a
  code for that challenge (`POST /v1/auth/app-code`, signed in; two minutes; stored hashed in `app_codes`, migration
  0013) and goes to `glueapp://signed-in?code=…`, also shown as a link.
- **The app** catches the link (`tauri-plugin-deep-link`, scheme `glueapp`) and hands the code to its page
  (`window.__glueAppSignIn`, or `window.__glueAppCode` when it opened cold).
- **The page trades the code and the secret** (`POST /v1/auth/app`): once, within two minutes, only when the secret
  hashes to the challenge. The session is the app's own device, a browser device named "GLUE app on iPhone" (or iPad),
  kept when it signs in again (`deviceId`).

## Alternatives considered
- **Google's own sign-in for iOS** (an iOS OAuth client, `ASWebAuthenticationSession`, Google's SDK): a second Google
  client to set up and keep, and a second way to verify Google's tokens in GLUE Cloud. Safari reuses the website's
  sign-in as it is, and also covers email and password.
- **`ASWebAuthenticationSession` in place of Safari:** a sheet over the app, nicer, but a Swift plugin of our own; Safari
  works with Tauri's plugins today. It can replace Safari later without changing GLUE Cloud.
- **A pairing code typed by hand** (as GLUE Home's): works, but asks the user to copy a code between two apps on one
  phone.
- **The code alone, without the secret:** another app registering `glueapp://` could catch it and sign in as the user.

## Consequences
- GLUE Cloud has two more routes and a table; the website has the card and the app's button.
- The site has to be deployed (on `main`) for the app's sign-in to change: the app shows the live site.
- Leaving the app for Safari and back is a step more than an in-app sheet.
