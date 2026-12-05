# Graph Report - glue  (2026-12-05)

## Corpus Check
- 1042 files · ~927,988 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 9341 nodes · 23403 edges · 402 communities (297 shown, 105 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 971 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- homemode.spec.ts
- library.svelte.ts
- trackMenu.ts
- glue-engine/src/sync.rs
- vitest
- queue.rs
- Host
- core/types.ts
- player.svelte.ts
- store/types.ts
- shared/engine.ts
- auto.svelte.ts
- collection.ts
- shared.svelte.ts
- enginedb.rs
- parse.rs
- glue-engine/src/dupes.rs
- merge.ts
- glue-interop/src/sync.rs
- interop/types.ts
- app.svelte.ts
- account.svelte.ts
- Roadmap
- GLUE vault README (index)
- player
- GLUE Cloud: accounts, GLUE Home and devices
- writePref()
- tests/engine.rs
- nowPlaying.svelte.ts
- stems.svelte.ts
- Background analysis
- Store<D>
- H
- glue-audio/src/types.rs
- glue-interop/src/types.rs
- view.svelte.ts
- djLibraries.ts
- ADR 0196: GLUE's playlists reach Engine DJ through a library of GLUE's own, shown as a drive
- main.rs
- List
- parse.ts
- remoteFiles.svelte.ts
- transfer.ts
- store.golden.test.ts
- events.ts
- tests/room.rs
- library.rs
- sets.rs
- localHome.svelte.ts
- local.rs
- api.ts
- fakeHome.ts
- read_json()
- Player
- DuplicatesView.svelte
- mixer.ts
- homeHandover.ts
- String
- Store
- Automatic playlists (feature)
- ws.rs
- ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)
- Playlists, folders & smart lists
- Track
- platform/index.ts
- engineClient
- protocol.rs
- rtc.rs
- ADR 0036: Optional accounts and a small free cloud service (Cloudflare) for devices and signaling
- glue-engine/src/tags.rs
- Engine<H>
- crate
- ADR 0094: One shared collection in GLUE Cloud, the same on every device
- shared.ts
- verdict.rs
- Disk
- dsp.rs
- handle()
- signal.ts
- importActions.ts
- account
- set.svelte.ts
- lib/perf.ts
- serde_json
- guide.test.ts
- dupes.svelte.ts
- ADR 0179: Engine DJ's own playlists, and its songs' info, edited from GLUE
- sets/types.ts
- text()
- tests/discogs.rs
- parse_engine_db()
- merge.rs
- App
- tauri.conf.json
- djdrive.rs
- discogsMatch.ts
- flac.ts
- prepare.svelte.ts
- tests/answers.rs
- users
- analyze.rs
- djedit.rs
- ADR 0197: Give every song a sound profile: loudness, busyness, timbre and loudness over time
- disk.rs
- files.rs
- covers.rs
- 0009-json-files-store.md
- SetLanes.svelte
- Song info and covers (feature)
- sets.test.ts
- thumbs.svelte.ts
- Mixer
- .song()
- glue-audio/src/lib.rs
- project.rs
- discogsLists.ts
- src/discogs.rs
- SetPlan
- djmirror.rs
- js
- dsd.rs
- .answer()
- themes.svelte.ts
- djWatch.svelte.ts
- rekordbox_out.rs
- src/room.rs
- traktor.rs
- ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device
- ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs 
- make-audio.ts
- relink.ts
- GuideLayer.svelte
- interop.golden.test.ts
- flac.rs
- verify.rs
- Pv
- ADR 0061: Songs go onto the drag dock by dragging them there too
- discogsBuild.ts
- ADR 0199: A set is a playlist laid out on one beat clock, mixed by one engine for the preview and th
- guide
- ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo
- DiscogsView.svelte
- admin.ts
- src/profiles.ts
- opus.rs
- Engine<H>
- parse_serato_database()
- package.json
- sets
- js.rs
- tidy.rs
- Socket
- merge3.rs
- src-tauri/src/engine.rs
- window.rs
- drag.svelte.ts
- downloads.svelte.ts
- service.rs
- xml.rs
- ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad
- duplicates.ts
- plan.ts
- Performance
- ADR 0030: DJ libraries are detected in folders the user has allowed
- glue-rtc/src/lib.rs
- analyse_into()
- djxml.rs
- js_keys()
- cover.ts
- ADR 0139: A socket for the background loads from GLUE Home, and a list that stays put
- dock.rs
- libraries.rs
- fingerprint.ts
- covers.golden.test.ts
- engine.svelte.ts
- reminders.rs
- glue-sets/tests/golden.rs
- backup.rs
- bridge.ts
- mixdown.worker.ts
- Right-click menus (feature)
- homeMode()
- EventEditor.svelte
- Engine DJ: what writing back to it involves
- Engine
- src-tauri/src/dupes.rs
- graph_docs.py
- auto
- dupeGroups.golden.test.ts
- HomeDir
- src/answers.rs
- automation.rs
- smoke-local.ts
- ADR 0102: Caches follow a collection; turning cloud sync off keeps it here, the account's copy optio
- glue-audio/tests/golden.rs
- ADR 0052: A Prepare tab: waveform, beat grid, metronome and the user's corrections
- enginePerf.ts
- cues.ts
- Mixer
- waveform.rs
- types
- repair.rs
- compilerOptions
- prepare
- .start()
- thumbs
- PlayerPanel.svelte
- DevicesSection.svelte
- djinfo.rs
- platform/homeDisk.ts
- ADR 0071: Song info is edited in GLUE and written into the music files by GLUE Home
- src-tauri/src/tags.rs
- sound.ts
- automation.ts
- ZipWriter
- ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address
- dependencies
- discogsBuild
- preview
- summary.rs
- IceCache
- TempoMap
- FakeHome
- lossy-fixtures.mjs
- incoming
- zip.ts
- HomeDisk
- ADR 0211: The phone app signs in through Safari, with a code bound to a secret it keeps
- glue-audio.rs
- .computers_here()
- analysis.rs
- activity.rs
- ui/engine.ts
- updates.ts
- devDependencies
- discogs
- energy.ts
- Waterfall3D
- sound.rs
- incoming.rs
- ADR 0175: Back from the background, the room and the sessions are made again at once
- Downloads (feature, shipped M6)
- synthetic.ts
- ADR 0129: Refresh the code map's docs in every session that changes them, without the skill; browse 
- cloud/package.json
- super
- Songs
- Profiles
- ADR 0125: A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it ca
- ADR 0193: Download songs as files: ranges from GLUE Home, a zip written as it goes
- lossy.rs
- lossy_golden.rs
- ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer
- ADR 0104: GLUE Home is the library's engine; the website on its computer is its screen
- ADR 0151: GLUE opens in GLUE Home's own window, showing the live site
- scripts
- HomeFile
- covers_golden.rs
- control.rs
- ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules
- 0098. Duplicates across computers: each computer publishes its own matches
- ADR 0213: GLUE Home streams a set to another device as Opus, rendered only as far as the device lets
- ADR 0077: A device without a library of its own opens the account's library from GLUE Cloud, and pla
- ADR 0133: A session per device with GLUE Home: opened at sign-in, kept alive, limited, and told what
- graph.mjs
- homeAnalysis
- Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan
- .background_set()
- glue-interop/tests/golden.rs
- Handler<H>
- ADR 0103: GLUE Home analyses its computer's songs; the tab takes the results; Stop, Analyse now, and
- tsconfig.test.json
- .bestInLists()
- download.test.ts
- 0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it
- relink
- EditInfo.svelte
- Service
- .join()
- 0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file
- glue-engine
- TempoMap
- metronome
- sidebar
- tabs
- PageSocket
- default.json
- output
- 0140. A song played pauses the analysis's reads, not only its new songs
- Help: Devices, accounts and profiles
- ADR 0163: One computer never clashes with itself
- decode_song.rs
- Regex
- appsignin.spec.ts
- Song Page Feature
- Help: Getting started
- 0128. Build the code map on GitHub for every push, and use it by fixed rules
- 0129. Refresh the code map's docs in every session that changes them, without the skill; browse it on the site
- 0131. What rows on screen need from another computer is asked for until it's answered
- 0132. Connections to GLUE Home are bounded: abandoned set-ups let go, failures said, reconnects paced
- 0134. Folders dropped in Home mode are looked for briefly, then asked for, with the page saying so; scans read past odd names
- 0135. Analysis around network folders: their songs take turns, GLUE Home reads tags in batches, one "left" count
- 0136. Analysis limits are the user's to set, with the speed shown and a suggestion from it
- 0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer
- 0139. A socket for the background loads from GLUE Home, and a list that stays put
- 0145. Judge "the same name" one way, in `core/library/names.ts`
- 0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once
- 0153. GLUE Home's library engine in Rust, tested end to end against the real one
- 0175. Back from the background, the room and the sessions are made again at once
- 0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page
- 0189. Discogs playlists: vinyl and digital together, kept under Discogs
- 0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab
- 0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs
- 0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth
- Mobile apps: iPhone, iPad, Apple TV, Apple Watch, CarPlay, Android
- The details' spectrogram: what it costs, and what would shrink it
- jsmath.mjs
- ADR 0117: Duplicates are the same version of a song; the user can say which aren't, and which are
- help/discogs.md
- help/downloads.md
- anywhere
- ADR-0101
- Tray
- Help: Adding music
- ADR 0013: Three tiers of duplicate detection
- help/sets.md
- e2e/home-public/home.html: GLUE Home test stand-in page
- GLUE Home analysis (fillInfo)
- From each network folder at a time setting
- Tour: analyze
- Tour: calendar
- Help: Backups and restoring
- Help: gluey
- Help: themes
- DJ library formats research
- Deploy GLUE Cloud workflow
- Follow threejs-visualisers workflow
- Away music folder
- Folder listing mechanism
- GLUE Home Stop semantics
- GLUE Home release notes (installers, unsigned)
- GLUE Home settings page
- OnScreen helper
- OutdatedStore pattern
- Remote data fetch from another computer
- Remote Session
- Retries mechanism
- RTCPeerConnection
- crates/glue-engine/src/service.rs: service implementation
- Quality verdict detection logic
- analysisState function for verdict
- Quality help article
- Song Page Article
- Home mode tab logic
- Analysis worker pool
- Profiles state and methods
- Home mode disk access through local link
- Tag reading in queue
- notes.txt test fixture
- Thumbnails, waveforms, covers loader
- One 'left' count (queued + running)
- Found on the way: a start overtaken by Stop
- Engine DJ 5.3 merges drives into the Collection at each start
- Import Engine DJ feature
- Import Rekordbox feature
- crates/glue-engine/src/verify.rs: native check
- withCopies function

## God Nodes (most connected - your core abstractions)
1. `GLUE vault README (index)` - 183 edges
2. `Track` - 127 edges
3. `vitest` - 76 edges
4. `GLUE Cloud: accounts, GLUE Home and devices` - 72 edges
5. `text()` - 67 edges
6. `Roadmap` - 66 edges
7. `CollectionStore` - 61 edges
8. `handle()` - 56 edges
9. `account` - 52 edges
10. `writePref()` - 46 edges

## Surprising Connections (you probably didn't know these)
- `Alternatives considered` --references--> `Source`  [INFERRED]
  vault/adr/0187-discogs-collection-read-by-glue-home.md → src/store/types.ts
- `Consequences` --references--> `Retries`  [INFERRED]
  vault/adr/0131-rows-on-screen-ask-until-answered.md → src/lib/onScreen.ts
- `Context` --references--> `HomeDir`  [INFERRED]
  vault/adr/0125-dropped-songs-placed-by-glue-home.md → src/platform/homeDisk.ts
- `Next (S3)` --references--> `Mixer`  [INFERRED]
  vault/features/sets.md → src/core/sets/mixer.ts
- `Context` --references--> `CollectionStore`  [INFERRED]
  vault/adr/0152-the-library-store-in-rust.md → src/store/collection.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Client-side stem separation pipeline** — vault_adr_0003_client_side_stems_webgpu, vault_adr_0004_float64_model_patch, vault_adr_0005_model_from_huggingface [EXTRACTED 0.90]
- **Engine DJ merges GLUE's drive library at start** — vault_adr_0196_aggregating_drives, vault_adr_0196_engine_dj_drive_subst, vault_adr_0196_glues_own_engine_dj_library_on_a_drive_of_its_own_decision [EXTRACTED 1.00]
- **Analysis flow: concurrency -> speed tracking -> suggestion** — network_folder_concurrency, speed_suggestion_algorithm [EXTRACTED 1.00]
- **GLUE Home cache tidy: decision, sweep and the background feature** — vault_adr_0185_the_cache_of_songs_that_left_is_tidied_decision, glue_home_cache_tidy, vault_features_background_analysis_feature [EXTRACTED 1.00]
- **Discogs playlist flow: decision, list marker, logic, view** — vault_adr_0189_discogs_playlists_decision, src_core_library_discogslists, src_ui_library_discogslistview, vault_features_discogs_feature [EXTRACTED 1.00]
- **Documentation refresh workflow** — vault_adr_0129_code_map_docs_every_session_decision, scripts_graph_docs [EXTRACTED 1.00]
- **Download flow: fetch bytes, write zip, report progress** — vault_features_downloads_byte_sources, vault_features_downloads_writing_modes, vault_features_downloads_panel [EXTRACTED 1.00]
- **Engine DJ folder repair: shipped in 0.74.0, turned off in 0.74.1** — vault_adr_0183_engine_dj_folders_kept_as_engine_dj_keeps_them_decision, enginedj_fix_folders, vault_adr_0184_engine_dj_folder_repair_turned_off_decision [EXTRACTED 1.00]
- **Discogs collection flow: read by GLUE Home, kept per profile, matched on the page, shown as a view** — vault_adr_0187_discogs_collection_read_by_glue_home_decision, vault_adr_0187_discogs_collection_read_by_glue_home_profile_file, vault_adr_0187_discogs_collection_read_by_glue_home_matching, vault_adr_0187_discogs_collection_read_by_glue_home_view [EXTRACTED 1.00]
- **Discogs cover look-up with the user's token** — vault_adr_0186_discogs_covers_with_the_users_token_decision, vault_adr_0186_discogs_token_only_to_discogs, src_help_glue_home_covers_from_discogs, vault_features_song_info_covers_looked_up [EXTRACTED 1.00]
- **Discogs playlist builder: ticked records to a saved playlist** — vault_features_discogs_playlist_builder, vault_features_discogs_playlists, vault_adr_0190_the_discogs_playlist_builder_decision, src_help_discogs_article [EXTRACTED 1.00]
- **Engine DJ 5.3 merge growing to 13 GB** — vault_research_engine_dj_write_back_engine_5_3_aggregating_drives, vault_research_engine_dj_write_back_parent_id_loop, vault_research_engine_dj_write_back_engine_logs [EXTRACTED 1.00]
- **Engine DJ writes switched off** — vault_adr_0194_engine_writes_setting [EXTRACTED 1.00]
- **One Rust core under the app's web UI and native Swift targets (ADR 0210)** — glue_mobile_core, tauri_ios_shell, native_swift_targets [EXTRACTED 1.00]
- **Phone sign-in through Safari (ADR 0211)** — safari_sign_in_flow, app_secret_challenge, glueapp_scheme [EXTRACTED 1.00]
- **A tap on a song opens the phone player with its waveform and cue points** — src_help_phone_player, src_ui_phone_phoneplayer, src_ui_phone_phonewave [EXTRACTED 1.00]
- **GLUE's playlists reach Engine DJ through the rekordbox XML** — vault_adr_0195_glues_playlists_reach_engine_dj_as_a_rekordbox_xml_decision, src_help_playlists_keep_in_engine_dj, vault_features_exports_feature, src_help_dj_libraries_article [EXTRACTED 1.00]
- **Planning a set again: kept plan, waveforms from GLUE Home, no song downloaded** — set_planned_once_kept, glue_home_draws_waveforms, device_never_downloads_song_to_plan, src_lib_waves, src_store_waveform, crates_glue_audio_src_audio_waveform [EXTRACTED 1.00]
- **A set streamed to another device** — vault_adr_0213_glue_home_streams_a_set_to_another_device_decision, vault_features_sets_feature [EXTRACTED 1.00]
- **Layering on 3 decks: length, layering and hand-over style** — sets_length_asked_for, sets_layering_on_three_decks, sets_layer_handover_style [EXTRACTED 1.00]
- **Timeline gestures: select, move, zoom, seek** — sets_timeline_gestures, sets_handover_chip_box, src_ui_sets_setlanes_svelte [EXTRACTED 1.00]
- **A DJ app's playlists: kept in its DJ collection, imported, or GLUE's own** — vault_adr_0178_dj_playlists_stay_in_the_dj_collection_decision, vault_adr_0179_engine_dj_edited_in_the_dj_collection_decision, vault_adr_0180_glues_playlists_in_engine_djs_glue_folder_decision [EXTRACTED 1.00]
- **Where an Engine DJ playlist write lands: the Collection, then each drive's copy** — vault_adr_0181_engine_dj_libraries_made_where_a_drive_has_none_decision, vault_adr_0182_engine_dj_collection_and_its_drive_copies_decision, vault_adr_0179_engine_dj_edited_in_the_dj_collection_decision [EXTRACTED 1.00]
- **Streamed song start: piece stream, reconnect after background, console timing** — vault_adr_0174_songs_stream_as_they_arrive_decision, vault_adr_0175_back_from_the_background_connected_at_once_decision, vault_adr_0176_a_songs_start_timing_in_the_console_only_decision [EXTRACTED 1.00]
- **One analysis pipeline: folder listing, tag reading, and song analysis** — folder_listing_concept, tag_reading_concept [EXTRACTED 1.00]
- **Player bar and queue UI system** — full_player_bar_ui, queue_system, visualiser_feature [EXTRACTED 1.00]
- **Export: a song is read from the page as the mix reaches it, mixed in the worker, written to the file as it goes** — src_lib_sets_export_svelte, src_workers_mixdown_worker, src_core_sets_mixer [EXTRACTED 1.00]
- **A set: planned on phrases, rendered by one engine, exported as a file** — vault_adr_0200_planning_a_set_on_phrases_decision, vault_adr_0199_a_set_is_a_playlist_mixed_by_one_engine_decision, src_core_sets_plan, src_core_sets_mixer, src_workers_mixdown_worker, src_lib_sets_export_svelte [EXTRACTED 1.00]
- **The set's song menu: one round menu, trimmed, buttons only at the pointer** — vault_adr_0208_the_set_menu_is_only_buttons_at_the_pointer_decision, src_help_sets_article [EXTRACTED 1.00]
- **Builder flow as the help article describes it** — src_help_playlists_building_a_playlist, src_help_playlists_flow, src_help_playlists_sound_varied_to_close, src_help_playlists_starting_songs_roles [EXTRACTED 1.00]
- **Discogs records matched: tracklist, track match, by hand** — vault_adr_0188_discogs_records_matched_track_by_track_tracklist, vault_adr_0188_discogs_records_matched_track_by_track_track_match, vault_adr_0188_discogs_records_matched_track_by_track_by_hand [EXTRACTED 1.00]
- **Vinyl scrub flow: the engine feeds the platter, which hands over to the player** — vault_adr_0192_vinyl_scrubbing_engine, vault_adr_0192_vinyl_scrubbing_platter, vault_adr_0192_vinyl_scrubbing_handover [EXTRACTED 1.00]
- **Hand-over bass: the style, then the choice, then the timeline marker** — vault_adr_0203_whose_bass_plays_in_a_hand_over_fx_bass, vault_adr_0203_whose_bass_plays_in_a_hand_over_fx_swap, vault_adr_0203_whose_bass_plays_in_a_hand_over_handover_rule, vault_adr_0203_whose_bass_plays_in_a_hand_over_bass_swap_at [EXTRACTED 1.00]
- **One mixer in two languages, held to each other by goldens** — src_core_sets_mixer, vault_adr_0204_glue_sets_crate, tests_sets_golden_test [EXTRACTED 1.00]
- **The set mix streamed from GLUE Home to the tab** — vault_adr_0204_set_sessions, vault_adr_0204_pcm_stream, src_lib_sets_home, src_workers_setplay_worker, src_workers_mixdown_worker [EXTRACTED 1.00]
- **A drop found in the lows, then the bass changes hands on it** — vault_adr_0205_hand_overs_on_the_drop_and_the_bass_by_hand_drops_from_the_lows, vault_adr_0205_hand_overs_on_the_drop_and_the_bass_by_hand_incoming_on_its_drop, vault_adr_0205_hand_overs_on_the_drop_and_the_bass_by_hand_bass_spans [EXTRACTED 1.00]
- **Timeline gestures for the bass and the selection** — vault_adr_0205_hand_overs_on_the_drop_and_the_bass_by_hand_bass_spans, vault_adr_0205_hand_overs_on_the_drop_and_the_bass_by_hand_several_selected, vault_adr_0205_hand_overs_on_the_drop_and_the_bass_by_hand_press_and_hold [EXTRACTED 1.00]
- **Verdict re-checking from stored analyses** — vault_adr_0166_glue_home_rechecks_verdicts_and_tidies_decision [EXTRACTED 1.00]
- **Engine DJ 5.3 incident led to paused writes and the XML route** — vault_system_engine_dj_5_3_incident, vault_adr_0195_glues_playlists_reach_engine_dj_as_a_rekordbox_xml_decision [INFERRED 0.75]
- **GLUE write policy formed from the drive incidents** — vault_research_engine_dj_write_back_f_only_glue_writes, vault_research_engine_dj_write_back_library_shown_as_drive, vault_research_engine_dj_write_back_glue_write_policy [INFERRED 0.75]
- **Library organization and discovery system** — src_help_library_article, vault_features_library_scanner_feature, vault_features_duplicates_feature [INFERRED 0.75]
- **Cloud sync lineage** — vault_adr_0036_optional_accounts_and_cloud_signaling_decision, vault_adr_0040_cloud_sync_and_merged_collections_decision, vault_adr_0042_merged_collection_in_the_local_library_decision, vault_adr_0043_batched_sync_and_progressive_loading_decision [INFERRED 0.85]
- **Direct link reliability under load** — remote_session_concept [INFERRED 0.85]
- **DJ library importers** — vault_features_import_traktor_feature, vault_features_import_serato_feature, vault_features_import_apple_icloud_feature [INFERRED 0.85]
- **File scanning with live updates and detection** — src_core_library_scan, quick_hash_mechanism, file_system_observer_mechanism, quick_tag_parsing [INFERRED 0.85]
- **Hallmark Console treatment: decision, shared tokens, the look it shapes, and the theme feature** — vault_adr_0191_hallmark_console_treatment_decision, vault_adr_0191_hallmark_console_treatment_tokens, vault_features_themes_feature [INFERRED 0.85]
- **Discogs: read, match, then playlists** — vault_features_discogs_reading, vault_features_discogs_track_matching, vault_features_discogs_playlists [INFERRED 0.85]
- **The phone app's start and tabs** — vault_adr_0212_the_phone_layout_is_a_companion_app_decision, vault_features_phone_app_feature, src_help_phone_article [INFERRED 0.85]
- **Integrated imported records into library with visual representation** — imported_record_matching_mechanism, waveform_thumbnails_mechanism, src_store_merge, src_core_library_thumb [INFERRED 0.85]
- **Following the playhead, off once the user looks elsewhere, on again by Play's crosshair** — vault_adr_0207_follow_playhead_until_user_looks, vault_features_sets_sets_a_playlist_mixed_exported_as_one_file [INFERRED 0.85]
- **The song's menu: fixed places, opened by a click on the song or its bass strip** — vault_adr_0207_fixed_labelled_menu_places, vault_adr_0207_bass_strip_click_opens_menu, vault_adr_0207_press_grab_450ms [INFERRED 0.85]
- **Spectrogram cache storage decision flow** — vault_research_spectrogram_size_spectrogram_storage, vault_research_spectrogram_size_encodings_tried, vault_research_spectrogram_size_compute_on_open_not_taken, vault_research_spectrogram_size_leave_as_is [INFERRED 0.85]
- **Network folder analysis optimization** — unified_progress_count_concept, network_folder_song_queuing_mechanism, tag_batch_reading_mechanism [INFERRED 0.95]
- **On-screen data loading and retry flow** — on_screen_helper_concept, retries_mechanism_concept, remote_data_fetch_concept [INFERRED 0.95]
- **Playback performance: separate port and folder-scoped lookups** — play_port_mechanism, folder_lookup_optimization_mechanism [INFERRED 0.95]

## Communities (402 total, 105 thin omitted)

### Community 0 - "homemode.spec.ts"
Cohesion: 0.03
Nodes (84): errors, test, test, ADR-0153, errors, fixture(), libraryWithASong(), test (+76 more)

### Community 1 - "library.svelte.ts"
Cohesion: 0.03
Nodes (65): ADR-0146, appStart, dropIntoLibrary(), hasFiles(), needing, onDrop(), Facet, FacetItem (+57 more)

### Community 2 - "trackMenu.ts"
Cohesion: 0.03
Nodes (83): ADR-0067, ids(), TIPS, ADR-0126, safeName(), NONE, absolutePath(), MIME (+75 more)

### Community 3 - "glue-engine/src/sync.rs"
Cohesion: 0.05
Nodes (47): Engine<H>, HttpCloud, HttpCloud<'_, H>, own_devices(), send_counts(), agreed_dir(), apply_change(), base() (+39 more)

### Community 4 - "vitest"
Cohesion: 0.05
Nodes (40): vitest, scanFolder(), Dir, readJSON(), writeJSON(), writeText(), HomeStore, now() (+32 more)

### Community 5 - "queue.rs"
Cohesion: 0.06
Nodes (41): after_analysis(), ANALYSIS_VERSION, at(), cores(), differ(), Engine<H>, failed_before(), gave_up() (+33 more)

### Community 6 - "Host"
Cohesion: 0.06
Nodes (11): changed_over(), command(), Engine<H>, FULL_EVERY, get(), Host, iso(), Job (+3 more)

### Community 7 - "core/types.ts"
Cohesion: 0.04
Nodes (79): ADR-0006, ADR-0119, analyzeMusic(), analyzeSamples(), computeSpectrum(), decimate(), FrameReader, makePcmReader() (+71 more)

### Community 8 - "player.svelte.ts"
Cohesion: 0.04
Nodes (59): beatsBetween(), fmtDb(), fmtKHz(), fmtTime(), freqLabel(), niceStep(), niceTimeStep(), CuePoint (+51 more)

### Community 9 - "store/types.ts"
Cohesion: 0.05
Nodes (70): analysisState, afterAnalysis(), analysed, analysisState, gaveUp(), isTransient(), needsAnalysis(), ADR-0109 (+62 more)

### Community 10 - "shared/engine.ts"
Cohesion: 0.05
Nodes (62): fakeCloud(), Clash, isObj(), merge3(), Merged, mergeSequence(), mergeSets(), mergeValue() (+54 more)

### Community 11 - "auto.svelte.ts"
Cohesion: 0.05
Nodes (70): camelotNum(), fifthsPos(), harmonicNeighbours(), keyAt(), keyLabel(), MAJOR_NAMES, MINOR_NAMES, shortMusical() (+62 more)

### Community 12 - "collection.ts"
Cohesion: 0.06
Nodes (75): ADR-0108, ADR-0108, ADR-0108, ADR-0108, ADR-0108, GroupInput, record(), timeAsync() (+67 more)

### Community 13 - "shared.svelte.ts"
Cohesion: 0.05
Nodes (50): Counts, countsOf(), holdsMusic(), sendCounts(), ADR-0112, mergeBoth(), ZipEntry, askDeleteShared() (+42 more)

### Community 14 - "enginedb.rs"
Cohesion: 0.07
Nodes (47): ancestors(), depth(), Engine<H>, holds(), insert_with_id(), l(), tree_at(), uuid_of() (+39 more)

### Community 15 - "parse.rs"
Cohesion: 0.08
Nodes (44): decode(), Decoded, keep_range(), mp4_edit(), push(), AAC_SR, add_tag(), apply_stream_info() (+36 more)

### Community 16 - "glue-engine/src/dupes.rs"
Cohesion: 0.07
Nodes (54): a_fingerprint_reads_as_the_website_writes_it(), ber(), best_lists(), build_groups(), certainty(), concerns(), confirm(), copy_score() (+46 more)

### Community 17 - "merge.ts"
Cohesion: 0.06
Nodes (54): baseName(), normPath(), FileEntry, Linkable, matchTracks(), segs(), firstName(), ADR-0124 (+46 more)

### Community 18 - "glue-interop/src/sync.rs"
Cohesion: 0.08
Nodes (50): a_grid_written_reads_back_the_same(), argb(), beat_data(), encode_grid(), encode_hot(), encode_loops(), Hot, hot_slots() (+42 more)

### Community 19 - "interop/types.ts"
Cohesion: 0.08
Nodes (60): sql.js, isAppleLibrary(), parseAppleLibrary(), plistValue(), PV, cols(), combineEngine(), engineKey() (+52 more)

### Community 20 - "app.svelte.ts"
Cohesion: 0.06
Nodes (51): Background analysis worker pool, pick(), pcmToWav(), MARKED_FINE, summarize(), ADR-0019, AnalysisResult, FileInfo (+43 more)

### Community 21 - "account.svelte.ts"
Cohesion: 0.04
Nodes (42): ADR-0210, passwordKey(), API_BASE, CloudDevice, CloudUser, GOOGLE_CLIENT_ID, GoogleId, Session (+34 more)

### Community 22 - "Roadmap"
Cohesion: 0.04
Nodes (59): CarPlay draws only Apple's templates and needs an Apple entitlement, ADR-0078, ADR-0078, ADR-0078, ADR-0078, glue-mobile core (Rust, UniFFI), Native Swift targets: CarPlay, Apple Watch, Apple TV, GLUE on your phone (help article) (+51 more)

### Community 23 - "GLUE vault README (index)"
Cohesion: 0.03
Nodes (56): ADR-0023, ADR-0105, legacy/index.html, GLUE README, Speklone, HT-Demucs stem separation on WebGPU, src_ui_GlueStick, ADR 0001: Record architecture decisions (+48 more)

### Community 24 - "player"
Cohesion: 0.05
Nodes (17): Prepare help article, Beat grid (help), Cues and loops (help), In your DJ apps (help), Scrubbing like vinyl (help), PROCESSOR, mediaError(), player (+9 more)

### Community 25 - "GLUE Cloud: accounts, GLUE Home and devices"
Cohesion: 0.04
Nodes (54): ADR-0115, ADR-0150, ADR-0097, ADR-0095, ADR-0150, ADR-0150, ADR-0097, ADR-0115 (+46 more)

### Community 26 - "writePref()"
Cohesion: 0.05
Nodes (29): threejs-visualisers, kind(), AppState, ColDef, ColKey, columns, DEFAULT_HIDDEN, DEFAULT_ORDER (+21 more)

### Community 27 - "tests/engine.rs"
Cohesion: 0.09
Nodes (40): a_collection_deleted_from_the_account_is_backed_up_and_put_away(), a_collection_is_tidied_when_it_opens(), a_job_removes_songs_and_their_copies(), a_shared_collection_is_put_right_once_with_a_backup(), a_song_that_cant_go_to_engine_dj_stays_in_glues_playlist_and_says_why(), an_analysis_running_while_its_tags_are_written_takes_the_new_date(), an_edit_is_saved_and_told(), C (+32 more)

### Community 28 - "nowPlaying.svelte.ts"
Cohesion: 0.07
Nodes (33): Full player bar, facetInfo(), advance(), back(), clear(), dequeue(), EMPTY_QUEUE, enqueue() (+25 more)

### Community 29 - "stems.svelte.ts"
Cohesion: 0.06
Nodes (41): ADR-0003, ADR-0004, fmtEta(), encodeWav(), LEGACY_MODEL_CACHE, MODEL_CACHE, MODEL_FILE, MODEL_SIZE (+33 more)

### Community 30 - "Background analysis"
Cohesion: 0.04
Nodes (49): follow_moves, GLUE Home native analysis engine (glue-audio), ADR-0024, ADR-0149, ADR-0154, files, FIX, OUT (+41 more)

### Community 31 - "Store<D>"
Cohesion: 0.11
Nodes (15): collection_here(), BinEntry, get(), id_of(), LoadOpts, migrate(), num(), OUTDATED (+7 more)

### Community 32 - "H"
Cohesion: 0.09
Nodes (6): call(), H, main(), PagePeers, say(), State

### Community 33 - "glue-audio/src/types.rs"
Cohesion: 0.07
Nodes (46): AnalysisResult, AnalysisSummary, Clue, Cutoff, Depth, Expected, FileInfo, Finding (+38 more)

### Community 34 - "glue-interop/src/types.rs"
Cohesion: 0.08
Nodes (30): parse_library_files(), parse_m3u(), array_index(), base_name(), collate(), CuePoint, decode_uri_component(), EngineSet (+22 more)

### Community 35 - "view.svelte.ts"
Cohesion: 0.06
Nodes (37): KeyNotation, facetItems(), facetKey(), facetValue(), inFacet(), sortFacet(), asShown(), APP_NAMES (+29 more)

### Community 36 - "djLibraries.ts"
Cohesion: 0.05
Nodes (39): ADR-0162, ADR-0169, Detected, Entries, findLibraries(), head(), libraryAt(), ADR-0030 (+31 more)

### Community 37 - "ADR 0196: GLUE's playlists reach Engine DJ through a library of GLUE's own, shown as a drive"
Cohesion: 0.04
Nodes (42): enginedj::fix_folders, folders_own, ADR-0195, ADR-0196, ADR-0196, ADR-0195, ADR-0196, ADR 0010: Read-only import and file export before any write-back (+34 more)

### Community 38 - "main.rs"
Cohesion: 0.11
Nodes (37): File read folder lookup: resolve each folder only once, remember for 10 min, a_folder_is_looked_up_once(), activity_now(), allowed(), cache_path(), cache_put(), cfg_str(), CONFIG (+29 more)

### Community 39 - "List"
Cohesion: 0.05
Nodes (32): ListEntry, listTree, describeRemoval(), orphans(), removalImpact, ADR-0111, Entries, findFile() (+24 more)

### Community 40 - "parse.ts"
Cohesion: 0.10
Nodes (43): KeepInput, keepRange(), mp4Edit(), AAC_SR, addTag(), blankInfo(), decodeId3Text(), ext80() (+35 more)

### Community 41 - "remoteFiles.svelte.ts"
Cohesion: 0.09
Nodes (17): incomingKey(), StreamReply, browserName(), tabConn, HomeChannel, playsNatively(), typeOfName(), Answer (+9 more)

### Community 42 - "transfer.ts"
Cohesion: 0.07
Nodes (41): ADR-0132, Conn, MockHome, putKeys(), rtc(), sendFile(), sendStream(), serve() (+33 more)

### Community 43 - "store.golden.test.ts"
Cohesion: 0.05
Nodes (48): ADR-0152, GLUE Home build and release workflow (home.yml), ADR-0134, StoreOp, ADR-0134, ADR-0134, common(), copy() (+40 more)

### Community 44 - "events.ts"
Cohesion: 0.08
Nodes (29): ADR-0074, ADR-0074, ADR-0074, blankEvent(), daysUntil(), eventDay(), EventStatus, folderName() (+21 more)

### Community 45 - "tests/room.rs"
Cohesion: 0.09
Nodes (16): a_silent_room_is_connected_again(), a_start_overtaken_by_stop_says_nothing(), Calls, FakePeers, FakeSocket, full_refused_and_the_same_tab_replaces_its_own(), H, offer() (+8 more)

### Community 46 - "library.rs"
Cohesion: 0.11
Nodes (16): away(), Engine<H>, exists(), HEX, INCOMING_ROOT, is_away(), join(), Known (+8 more)

### Community 47 - "sets.rs"
Cohesion: 0.11
Nodes (11): AHEAD_S, BLOCK, Engine<H>, Gate, Have, IDLE, KEEP, Session (+3 more)

### Community 48 - "localHome.svelte.ts"
Cohesion: 0.07
Nodes (30): attachHere(), ADR-0091, ADR-0108, homeOs, inWindow(), ADR-0177, ADR-0177, connect() (+22 more)

### Community 49 - "local.rs"
Cohesion: 0.07
Nodes (31): an_analysis_read_waits_while_a_song_plays_then_goes_on(), answer(), busy_for_test(), BUSY_UNTIL, decode(), EDITS, FOREGROUND_AT, handle() (+23 more)

### Community 50 - "api.ts"
Cohesion: 0.09
Nodes (37): ACCESS_TTL, CODE_TTL, DB, Deps, DEVICE_TTL, DeviceRow, Env, REFRESH_TTL (+29 more)

### Community 51 - "fakeHome.ts"
Cohesion: 0.04
Nodes (35): ADR-0159, ADR-0156, ADR-0158, FakeHomeDirs, ADR-0070, ADR-0141, ADR-0155, ADR-0156 (+27 more)

### Community 52 - "read_json()"
Cohesion: 0.12
Nodes (10): Dir, FsDir, MemDir, read_json(), ReadError, Damaged, Io, temp_for() (+2 more)

### Community 53 - "Player"
Cohesion: 0.05
Nodes (41): AIFF format handling, Audio element management, Deferred track page loading, ADR-0076, ADR-0076, ADR-0088, ADR-0174, GLUE Home song port (+33 more)

### Community 54 - "DuplicatesView.svelte"
Cohesion: 0.05
Nodes (28): fmtBytes(), cleaning, doClean(), doubtful, fmt(), hidden, includeDoubtful, limit (+20 more)

### Community 55 - "mixer.ts"
Cohesion: 0.07
Nodes (24): CLAUDE.md: GLUE project rules, Biquad, cubicAt(), Echo, Isolator, LR4, OneKnob, resample() (+16 more)

### Community 56 - "homeHandover.ts"
Cohesion: 0.05
Nodes (36): ADR-0045, ADR-0047, ADR-0083, ADR-0048, ADR-0045, ADR-0046, ADR-0082, ADR-0085 (+28 more)

### Community 57 - "String"
Cohesion: 0.15
Nodes (7): Chan, Host, now_ms(), put_keys(), Server<H>, settings(), Song

### Community 58 - "Store"
Cohesion: 0.17
Nodes (22): arr(), copies(), get(), glue_path(), GONE_AFTER, import_lists(), Importer, Importer<'_, D> (+14 more)

### Community 59 - "Automatic playlists (feature)"
Cohesion: 0.06
Nodes (39): ADR-0029, ADR-0059, ADR-0032, ADR-0032, DJ libraries (help article), Kept in step both ways with Engine DJ (paused), Libraries followed live, GLUE's playlists in Engine DJ (+31 more)

### Community 60 - "ws.rs"
Cohesion: 0.07
Nodes (19): allowed(), get(), get_with(), host_of(), HOSTS, IMAGE_HOSTS, MAX, sends() (+11 more)

### Community 61 - "ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)"
Cohesion: 0.06
Nodes (35): ADR-0194, ADR-0168, ADR-0170, ADR-0168, ADR-0170, ADR-0170, ADR-0194, ADR-0170 (+27 more)

### Community 62 - "Playlists, folders & smart lists"
Cohesion: 0.05
Nodes (31): ADR-0062, ADR-0049, ADR-0062, ADR-0049, ADR-0062, ADR-0049, 0171. Engine DJ's playlists kept in step both ways, Alternatives considered (+23 more)

### Community 63 - "Track"
Cohesion: 0.12
Nodes (7): RelinkMatch, Songish, covers, dock, Orphan, Row, Track

### Community 64 - "platform/index.ts"
Cohesion: 0.08
Nodes (31): ADR-0007, idbDel(), idbGet(), idbSet(), tx(), addLibraryPlace(), browserHome(), Dir (+23 more)

### Community 65 - "engineClient"
Cohesion: 0.12
Nodes (5): cacheFile(), engineClient, setLeaseHeld(), ADR 0138: What the user asks for goes first: background requests gated, playing ahead of the analysi, Found on the way: an analysis landing after its file's tags were written

### Community 66 - "protocol.rs"
Cohesion: 0.08
Nodes (7): a_device_asks_and_sends(), Client, H, Mem, next_text(), Sink, the_relays_servers_are_taken()

### Community 67 - "rtc.rs"
Cohesion: 0.09
Nodes (7): answer(), App, Conns, new(), Playing, RECEIVING, SERVING

### Community 68 - "ADR 0036: Optional accounts and a small free cloud service (Cloudflare) for devices and signaling"
Cohesion: 0.05
Nodes (31): ADR-0091, ADR-0036, ADR-0081, ADR-0091, ADR-0036, ADR-0036, ADR-0091, Ice (+23 more)

### Community 69 - "glue-engine/src/tags.rs"
Cohesion: 0.09
Nodes (17): Cover, cover_of(), from_image(), jpeg(), LARGE, picture(), picture_from(), SMALL (+9 more)

### Community 70 - "Engine<H>"
Cohesion: 0.14
Nodes (5): Engine<H>, now(), Peers, room_loop(), max_of()

### Community 71 - "crate"
Cohesion: 0.11
Nodes (8): APPS, AT_MOST, DjWatch, Engine<H>, find_libraries(), Found, MAX_DIRS, mtime()

### Community 72 - "ADR 0094: One shared collection in GLUE Cloud, the same on every device"
Cohesion: 0.05
Nodes (35): ADR-0094, ADR-0094, ADR-0094, ADR-0094, ADR-0094, ADR-0094, ADR-0090, ADR-0090 (+27 more)

### Community 73 - "shared.ts"
Cohesion: 0.10
Nodes (36): MAX_BUNDLE, MAX_BUNDLE_PATHS, MAX_BYTES, MAX_FILE, SyncError, append(), bin(), bundle() (+28 more)

### Community 74 - "verdict.rs"
Cohesion: 0.12
Nodes (27): article(), at(), Beyond, beyond_wall(), classify(), detect_cutoff(), expected_cutoff(), expected_table() (+19 more)

### Community 75 - "Disk"
Cohesion: 0.10
Nodes (7): Disk, Fwd, main(), Probe, Arriving, ReadSeek, T

### Community 76 - "dsp.rs"
Cohesion: 0.09
Nodes (18): at(), Biquad, BW, cubic_at(), Echo, fl(), Isolator, Limiter (+10 more)

### Community 77 - "handle()"
Cohesion: 0.22
Nodes (30): appCode(), appSignIn(), attach(), authed(), bad(), browserSession(), claim(), computerOf() (+22 more)

### Community 78 - "signal.ts"
Cohesion: 0.10
Nodes (15): Att, ClientMsg, Env, prepare(), RoomMsg, Signal, STALE, State (+7 more)

### Community 79 - "importActions.ts"
Cohesion: 0.09
Nodes (34): ADR-0063, ADR-0063, ADR-0063, ADR-0063, homeFollows(), ADR-0063, APPS, importDetected() (+26 more)

### Community 80 - "account"
Cohesion: 0.13
Nodes (5): account, b64(), challengeOf(), deviceName(), inApp()

### Community 81 - "set.svelte.ts"
Cohesion: 0.09
Nodes (25): ADR-0214, ADR-0214, ADR-0214, ADR-0214, Waveform, planFits(), ADR-0214, ADR-0214 (+17 more)

### Community 82 - "lib/perf.ts"
Cohesion: 0.09
Nodes (22): ADR-0058, enablePerf(), perfStats(), resetPerf(), Stat, stats, takeFrameWork(), ADR-0058 (+14 more)

### Community 83 - "serde_json"
Cohesion: 0.08
Nodes (8): set_source_sync(), iso(), libraries_come_in_as_on_the_website(), root(), run(), root(), run(), the_store_writes_what_the_website_writes()

### Community 84 - "guide.test.ts"
Cohesion: 0.09
Nodes (29): ADR-0126, ADR-0126, ADR-0126, ADR-0126, Article, esc(), inline(), parseArticle() (+21 more)

### Community 85 - "dupes.svelte.ts"
Cohesion: 0.12
Nodes (14): ADR-0121, DupGroup, Match, pairKey(), time(), dupes, Saved, savedPath() (+6 more)

### Community 86 - "ADR 0179: Engine DJ's own playlists, and its songs' info, edited from GLUE"
Cohesion: 0.07
Nodes (33): ADR-0178, ADR-0179, ADR-0180, Engine DJ backup strategy, crates/glue-interop, Playlist Order Sync, Engine DJ Songs Relinking, ADR-0171 (+25 more)

### Community 87 - "sets/types.ts"
Cohesion: 0.10
Nodes (26): MIX_RATE, ADR-0201, packets(), REMOTE_RATE, RemoteStream, ADR-0213, Where, Asker (+18 more)

### Community 88 - "text()"
Cohesion: 0.12
Nodes (12): busy(), ENGINE_APPS, Engine<H>, engine_writes(), has_col(), mtime(), Song, Synced (+4 more)

### Community 89 - "tests/discogs.rs"
Cohesion: 0.12
Nodes (13): a_collection_read_today_without_its_tracklists_gets_them_without_reading_the_list_again(), discogs_is_asked_last_with_the_token_and_only_its_api_gets_it(), engine(), H, item(), looked_up(), nothing_found_before_the_token_is_looked_up_again(), PNG (+5 more)

### Community 90 - "parse_engine_db()"
Cohesion: 0.14
Nodes (14): Cell, Blob, Null, Num, Text, cols(), combine_engine(), combine_engine_with_tree() (+6 more)

### Community 91 - "merge.rs"
Cohesion: 0.14
Nodes (18): apply_import(), blank_lib_track(), carried_engine(), CuePoint, fill_info(), has_file(), ImportedLibrary, ImportedTrack (+10 more)

### Community 92 - "App"
Cohesion: 0.14
Nodes (5): access(), api_of(), App, engine_drive(), subst()

### Community 93 - "tauri.conf.json"
Cohesion: 0.06
Nodes (33): app, security, windows, build, devUrl, frontendDist, bundle, active (+25 more)

### Community 94 - "djdrive.rs"
Cohesion: 0.15
Nodes (13): apply(), DriveState, e(), Engine<H>, folder(), folder_now(), folder_songs(), key() (+5 more)

### Community 95 - "discogsMatch.ts"
Cohesion: 0.08
Nodes (23): ADR-0188, close(), discogsMatcher(), Songish, ADR-0187, Discogs help article, ADR-0187, ADR-0187 (+15 more)

### Community 96 - "flac.ts"
Cohesion: 0.11
Nodes (22): Bits, BLOCK, decodeFlac(), fixed(), flacHeader(), FlacInfo, FlacPcm, frame() (+14 more)

### Community 97 - "prepare.svelte.ts"
Cohesion: 0.12
Nodes (26): bpmInUse(), BpmRange, fmtBpm(), foldInto(), shownBpm(), ADR-0052, addMemory(), autoLoop() (+18 more)

### Community 98 - "tests/answers.rs"
Cohesion: 0.13
Nodes (13): a_songs_full_waveform_made_once_then_kept_for_its_file(), a_songs_parts_made_when_asked_then_kept(), C, covers_looked_up_once_gently_and_refused_for_good(), data(), H, put(), Seen (+5 more)

### Community 99 - "users"
Cohesion: 0.10
Nodes (23): attempts, credentials, credentials_device, devices, devices_user, identities, pairing_codes, users (+15 more)

### Community 100 - "analyze.rs"
Cohesion: 0.12
Nodes (19): analyze_music(), analyze_samples(), compute_spectrum(), decimate(), gauss(), Job, Demo, Float (+11 more)

### Community 101 - "djedit.rs"
Cohesion: 0.20
Nodes (13): edits_show_on_the_tree(), Engine<H>, find(), insert(), items_in(), names(), OPS, order_before() (+5 more)

### Community 102 - "ADR 0197: Give every song a sound profile: loudness, busyness, timbre and loudness over time"
Cohesion: 0.07
Nodes (27): ADR-0198, ADR-0197, ADR-0198, ADR-0197, Building a playlist, Flow, ADR-0197, ADR-0198 (+19 more)

### Community 103 - "disk.rs"
Cohesion: 0.16
Nodes (15): cfg_path(), check(), colons_and_backslashes_only_matter_on_windows(), describe(), fail(), handle(), inside(), io_fail() (+7 more)

### Community 104 - "files.rs"
Cohesion: 0.10
Nodes (20): analysed(), analysed_failed(), decode_details(), details(), DETAILS_VERSION, fingerprint_file(), format_of(), MAX_ROWS (+12 more)

### Community 105 - "covers.rs"
Cohesion: 0.17
Nodes (16): enc(), Engine<H>, GAP, js_len(), kept_at(), lookup_key(), norm(), now() (+8 more)

### Community 106 - "0009-json-files-store.md"
Cohesion: 0.07
Nodes (25): ADR-0026, src/platform, ADR 0007: Web-first platform layer, 0009. JSON files in the GLUE folder are the store; no database, Alternatives considered, Amendment (2026-09-24, later): saving is per file, Amendment (2026-09-24, M2): interrupted writes, Consequences (+17 more)

### Community 107 - "SetLanes.svelte"
Cohesion: 0.08
Nodes (16): ADR-0206, edited(), part(), nameOf(), apply(), lowUp(), move(), rulerDown() (+8 more)

### Community 108 - "Song info and covers (feature)"
Cohesion: 0.08
Nodes (26): ADR-0086, ADR-0186, ADR-0086, ADR-0186, ADR-0086, ADR-0086, Covers from Discogs (help), ADR-0086 (+18 more)

### Community 109 - "sets.test.ts"
Cohesion: 0.12
Nodes (21): ADR-0205, clamped(), clearLows(), end(), Lengths, moveEnd(), moveSong(), moveSongs() (+13 more)

### Community 110 - "thumbs.svelte.ts"
Cohesion: 0.11
Nodes (18): OnScreen and Retries, makeThumb(), makeWaveThumb(), THUMB_H, THUMB_W, ADR-0031, WAVE_BYTES, OnScreen (+10 more)

### Community 111 - "Mixer"
Cohesion: 0.10
Nodes (6): Deck, H, Mixer, Pcm, Sources, TAIL

### Community 112 - ".song()"
Cohesion: 0.17
Nodes (7): Engine<H>, kbps(), origin(), parent_id(), repoint(), Songs, Songs<'a>

### Community 113 - "glue-audio/src/lib.rs"
Cohesion: 0.18
Nodes (14): analyse(), analyse_demo(), Analysis, Compressed, decode_compressed(), decode_song(), ext_of(), Failure (+6 more)

### Community 114 - "project.rs"
Cohesion: 0.21
Nodes (21): analysis_here(), analysis_shared(), collection_shared(), COPY_FIELDS, dedup(), get(), Here, INFO_FIELDS (+13 more)

### Community 115 - "discogsLists.ts"
Cohesion: 0.12
Nodes (26): ADR-0189, discogsAuto(), DiscogsRules, isVinyl(), itemOf(), lower(), NO_RULES, parseRef() (+18 more)

### Community 116 - "src/discogs.rs"
Cohesion: 0.18
Nodes (12): AGAIN_MS, API, cached_of(), Engine<H>, file_of(), lacks(), NO_ART, PAGE (+4 more)

### Community 117 - "SetPlan"
Cohesion: 0.12
Nodes (15): SetPlan, SavePicker, setExport, ADR-0199, ADR-0204, HomeMix, HomeSet, ADR-0204 (+7 more)

### Community 118 - "djmirror.rs"
Cohesion: 0.15
Nodes (11): base_name(), Engine<H>, GLUE_FOLDER, items_of(), keep_unsent(), kept_in(), kept_lists(), kept_lists_are_the_ones_marked_and_what_their_folders_hold() (+3 more)

### Community 119 - "js"
Cohesion: 0.10
Nodes (15): BANDS, F_HI, F_LO, fingerprint(), FP_HOP, FP_N, FP_RATE, FP_SECONDS (+7 more)

### Community 120 - "dsd.rs"
Cohesion: 0.16
Nodes (22): a_dsf_file_is_analysed(), a_dsf_sine_comes_out_as_that_sine_at_88_2_khz(), BYTES1, channel_bytes(), decode(), Dsd, dsf_sine(), factor() (+14 more)

### Community 121 - ".answer()"
Cohesion: 0.23
Nodes (7): Answer, Data, File, Stream, data(), Engine<H>, ids()

### Community 122 - "themes.svelte.ts"
Cohesion: 0.10
Nodes (15): svelte, glueFolder, ADR-0051, ADR-0108, ADR-0113, CONSOLE, loadedFonts, loadFonts() (+7 more)

### Community 123 - "djWatch.svelte.ts"
Cohesion: 0.10
Nodes (19): AnyFile, Dir, DjState, djWatch, placeDir(), stat(), ADR-0167, walk() (+11 more)

### Community 124 - "rekordbox_out.rs"
Cohesion: 0.15
Nodes (18): sig(), esc(), every_bar_position_comes_back(), key_text(), kind_of(), n2(), n3(), node() (+10 more)

### Community 125 - "src/room.rs"
Cohesion: 0.10
Nodes (10): API, enc(), Received, Closed, Nothing, Text, Room, Session (+2 more)

### Community 126 - "traktor.rs"
Cohesion: 0.11
Nodes (10): channel(), HEAD, parse_rekordbox_xml(), get(), HEAD, MAJOR, nml_path(), parse_traktor_nml() (+2 more)

### Community 127 - "ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device"
Cohesion: 0.08
Nodes (24): ADR-0040, ADR-0089, src_core_library_cloudEdits, src_core_library_mergeCollections, ADR-0042, ADR-0042, ADR-0042, ADR-0092 (+16 more)

### Community 128 - "ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs "
Cohesion: 0.10
Nodes (22): ADR-0202, Hand-over chip box on the timeline, Layer hand-over style (8-bar rise without bass, then bass swap), ADR-0201, Set timeline, hand-overs and bass edits, src/ui/sets/SetLanes.svelte (timeline lanes), ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs , Hand edits in whole bars: move a song, trim its in-point, move its end (+14 more)

### Community 129 - "make-audio.ts"
Cohesion: 0.09
Nodes (22): DUPLICATE, encode(), entries, EXT, ff(), fileName(), FILES, hz() (+14 more)

### Community 130 - "relink.ts"
Cohesion: 0.18
Nodes (23): bare(), fold(), lower(), SAME_MARK, saysNothing(), songName(), spaced(), artistsOf() (+15 more)

### Community 131 - "GuideLayer.svelte"
Cohesion: 0.08
Nodes (14): isAction(), load(), at, find(), looking, ready, run, size (+6 more)

### Community 132 - "interop.golden.test.ts"
Cohesion: 0.15
Nodes (23): be64(), beats(), cases(), cat(), cp1252, crate(), enc(), engineDrive() (+15 more)

### Community 133 - "flac.rs"
Cohesion: 0.20
Nodes (13): Bits, BLOCK, decode_flac(), fixed(), flac_header(), FlacInfo, FlacPcm, frame() (+5 more)

### Community 134 - "verify.rs"
Cohesion: 0.14
Nodes (11): bit_errors(), bytes_off(), Check, Engine<H>, fresh(), HEX, near(), same() (+3 more)

### Community 135 - "Pv"
Cohesion: 0.15
Nodes (12): HEAD, parse_apple_library(), Pv, Arr, Bool, Dict, Null, Num (+4 more)

### Community 136 - "ADR 0061: Songs go onto the drag dock by dragging them there too"
Cohesion: 0.10
Nodes (23): ADR-0027, ADR-0054, ADR-0061, ADR-0054, ADR-0056, ADR-0061, ADR-0054, ADR-0056 (+15 more)

### Community 137 - "discogsBuild.ts"
Cohesion: 0.13
Nodes (21): ADR-0190, rng(), BUILD_DEFAULTS, buildDiscogs(), BuildResult, Have, low(), passes() (+13 more)

### Community 138 - "ADR 0199: A set is a playlist laid out on one beat clock, mixed by one engine for the preview and th"
Cohesion: 0.11
Nodes (23): ADR-0199, ADR-0199, ADR-0199, Knot, knotsOf(), tempoOf(), ADR-0199, clock() (+15 more)

### Community 139 - "guide"
Cohesion: 0.15
Nodes (8): cleanGuide(), emptyGuide(), guideAdds(), GuideState, mergeGuide(), ADR-0126, guide, readLocal()

### Community 140 - "ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo"
Cohesion: 0.08
Nodes (19): Gluey tour: playlists, Mixing a set (help article), 0207. Trim the song's menu to fixed, labelled places; follow the playhead only until the user looks elsewhere, Alternatives considered, Consequences, Context, ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo, 0208. Make the song's menu only buttons round the pointer, wherever it was clicked (+11 more)

### Community 141 - "DiscogsView.svelte"
Cohesion: 0.10
Nodes (20): addToDiscogsList(), discogsListPicker(), newDiscogsListWith(), openDiscogsList(), plural(), choose(), chosen, chosenMatch (+12 more)

### Community 142 - "admin.ts"
Cohesion: 0.12
Nodes (21): AdminError, count(), maintenance(), N, route(), sessions(), stats(), TIERS (+13 more)

### Community 143 - "src/profiles.ts"
Cohesion: 0.12
Nodes (22): ADR-0113, Alias, color(), create(), list(), merge(), name(), one() (+14 more)

### Community 144 - "opus.rs"
Cohesion: 0.14
Nodes (9): BITRATE, Encoder, FRAME, HALF, packets_decode_back(), PHASES, RATE, Resampler (+1 more)

### Community 145 - "Engine<H>"
Cohesion: 0.21
Nodes (3): Engine<H>, ms(), running()

### Community 146 - "parse_serato_database()"
Cohesion: 0.19
Nodes (16): build_serato_library(), get(), minutes(), parse_serato(), parse_serato_crate(), parse_serato_database(), serato_path(), SField (+8 more)

### Community 147 - "package.json"
Cohesion: 0.08
Nodes (22): autostart(), onPairLink(), allowScripts, github:festanqueiro/threejs-visualisers#3a85cac1d9db9d8c3ba30a5f65d90831f137944b, description, name, private, type (+14 more)

### Community 149 - "js.rs"
Cohesion: 0.10
Nodes (4): fixed_num(), grouped(), num_str(), to_fixed()

### Community 150 - "tidy.rs"
Cohesion: 0.22
Nodes (10): file_key(), FileEntry, get(), Linkable, LOOSE, match_tracks(), NUMBERED, s() (+2 more)

### Community 151 - "Socket"
Cohesion: 0.13
Nodes (4): Socket, open(), Room, tcp()

### Community 152 - "merge3.rs"
Cohesion: 0.21
Nodes (15): arr(), Clash, Kind, Analysis, Collection, Other, Tracks, merge3() (+7 more)

### Community 153 - "src-tauri/src/engine.rs"
Cohesion: 0.20
Nodes (11): cfg(), chosen(), current(), ENGINE, engine_cmd(), folder(), GLUE_DRIVE, rpc() (+3 more)

### Community 154 - "window.rs"
Cohesion: 0.16
Nodes (11): free_name(), LABEL, open(), Place, place_file(), popup(), read_place(), save_place() (+3 more)

### Community 155 - "drag.svelte.ts"
Cohesion: 0.15
Nodes (9): djEntries(), djEntryOf(), glueSong(), ADR-0179, djAdd(), drag, Payload, Target (+1 more)

### Community 156 - "downloads.svelte.ts"
Cohesion: 0.20
Nodes (18): PlanItem, PlanList, planLists(), PlanSong, planSongs(), safeName(), ADR-0193, unique() (+10 more)

### Community 157 - "service.rs"
Cohesion: 0.13
Nodes (10): AUTO_DIR, AUTO_KEEP, CACHED, HEX, newly_found(), size_text(), song_ids(), St (+2 more)

### Community 158 - "xml.rs"
Cohesion: 0.15
Nodes (9): is_space(), ATTR, decode_entities(), ENTITY, parse_int(), parse_xml(), reads_what_the_website_reads(), SP (+1 more)

### Community 159 - "ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad"
Cohesion: 0.10
Nodes (20): ADR-0028, ADR-0191, GLUE website HTML shell (index.html), Google Fonts loaded by the shell: Archivo, Host Grotesk, Atkinson Hyperlegible Mono, Parts, ADR 0028: Themes: one token table, dark and light for each, 0191. Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces made one system, Alternatives considered (+12 more)

### Community 160 - "duplicates.ts"
Cohesion: 0.19
Nodes (18): ADR-0120, buildGroups(), certainty(), concerns(), Copy, copyScore(), GRADE, groupKey() (+10 more)

### Community 161 - "plan.ts"
Cohesion: 0.25
Nodes (21): ADR-0200, keyFit(), barAt(), barBefore(), barOf(), bassBars(), bassIns(), dropsOf() (+13 more)

### Community 162 - "Performance"
Cohesion: 0.10
Nodes (13): fixtures, ADR-0060, ADR-0060, ?perf performance panel, ADR-0060, ADR-0060, ADR-0060, ADR-0060 (+5 more)

### Community 163 - "ADR 0030: DJ libraries are detected in folders the user has allowed"
Cohesion: 0.12
Nodes (21): ADR-0020, ADR-0030, ADR-0030, ADR-0020, Root abs_path, ADR 0012: How exports get absolute file paths, ADR 0020: Imports bring metadata first; music folders are linked afterwards, Sources and unlinked tracks (+13 more)

### Community 164 - "glue-rtc/src/lib.rs"
Cohesion: 0.13
Nodes (11): CHUNK, Conn, frame(), Handler, HIGH_WATER, MAX_FILE, MAX_RANGE, safe_part() (+3 more)

### Community 165 - "analyse_into()"
Cohesion: 0.14
Nodes (7): analyse_into(), key(), now_iso(), on_own_thread(), read_whole(), time_for(), wave_of()

### Community 166 - "djxml.rs"
Cohesion: 0.20
Nodes (6): Engine<H>, file_here(), num(), parent_id(), song(), XmlState

### Community 167 - "js_keys()"
Cohesion: 0.22
Nodes (13): index_key(), js_gt(), js_keys(), locale_cmp(), num_str(), parse(), pretty(), quote() (+5 more)

### Community 168 - "cover.ts"
Cohesion: 0.12
Nodes (19): ADR-0072, mediabunny, ADR-0072, ADR-0072, ADR-0072, COVER_LARGE, COVER_SMALL, coverFromImage() (+11 more)

### Community 169 - "ADR 0139: A socket for the background loads from GLUE Home, and a list that stays put"
Cohesion: 0.11
Nodes (11): ADR-0139, ADR-0139, ADR-0139, ADR-0139, ADR-0139, HomeSocket, ADR-0139, Waiting (+3 more)

### Community 170 - "dock.rs"
Cohesion: 0.22
Nodes (13): changed(), clear(), current(), DOCK, dock_add(), dock_clear(), dock_items(), dock_remove() (+5 more)

### Community 171 - "libraries.rs"
Cohesion: 0.22
Nodes (10): CACHE, find(), Found, home(), is_library(), json(), look(), picked() (+2 more)

### Community 172 - "fingerprint.ts"
Cohesion: 0.12
Nodes (16): ber(), FP_FRAME_SEC, FP_HOP, FP_N, FP_RATE, FP_SECONDS, popcount(), resample() (+8 more)

### Community 173 - "covers.golden.test.ts"
Cohesion: 0.22
Nodes (18): CoverQuery, lookupKey(), norm(), pick(), queryOf(), quote(), same(), sameArtist() (+10 more)

### Community 174 - "engine.svelte.ts"
Cohesion: 0.11
Nodes (14): DiscogsFile, cacheGate, Change, DiscogsState, DjDrive, DjXml, EngineState, ADR-0138 (+6 more)

### Community 175 - "reminders.rs"
Cohesion: 0.24
Nodes (11): at(), day_key(), days_until(), ev(), message(), needs_music(), needs_music_as_the_website_says(), parse_local() (+3 more)

### Community 176 - "glue-sets/tests/golden.rs"
Cohesion: 0.18
Nodes (10): Case, DIR, File, floats(), mixes_as_the_typescript_does(), Resample, resamples_as_the_typescript_does(), Song (+2 more)

### Community 177 - "backup.rs"
Cohesion: 0.22
Nodes (11): a_backup_holds_the_profile_and_says_what_it_is(), BACKUP_FORMAT, BACKUP_VERSION, build_backup(), crc32(), create_zip(), created_ms(), dos_time() (+3 more)

### Community 178 - "bridge.ts"
Cohesion: 0.11
Nodes (13): Activity, API, askYesNo(), bridge, openFolder(), openUrl(), pickFolder(), Received (+5 more)

### Community 179 - "mixdown.worker.ts"
Cohesion: 0.18
Nodes (14): pcm24(), wavHeader(), framer(), ADR-0204, asker, blobSink(), fileSink(), Frames (+6 more)

### Community 180 - "Right-click menus (feature)"
Cohesion: 0.10
Nodes (15): Help: Duplicates and the best copy, Library and its views help, ADR 0069: Content beyond a wall that follows the music isn't an encoder's cut; specks far under it a, 0109. "Not analysed" means one thing everywhere; failures that pass are retried, never kept, Alternatives considered, Consequences, Context, 0166. GLUE Home makes old verdicts again and repairs a collection when it opens (+7 more)

### Community 181 - "homeMode()"
Cohesion: 0.15
Nodes (20): cleanUp(), canPickFolders(), cleanDuplicates(), fileLink(), folderHandle(), folderReachable(), homeLibraries(), homeLibraryDir() (+12 more)

### Community 182 - "EventEditor.svelte"
Cohesion: 0.11
Nodes (15): menu, address, city, date, ends, lineup, name, notes (+7 more)

### Community 183 - "Engine DJ: what writing back to it involves"
Cohesion: 0.14
Nodes (17): beatData blob format (grid markers), Engine DJ 5.3 Aggregating drives job, Engine DJ: what writing back to it involves, Engine DJ session logs, GLUE playlist writes into one drive only (0.68 to 0.72), Playlist id 9047 clash between C: and F:, libdjinterop (reference for the blob encoders), GLUE library shown as a drive (subst Z:) (+9 more)

### Community 184 - "Engine"
Cohesion: 0.11
Nodes (3): Done, Engine, Feed

### Community 185 - "src-tauri/src/dupes.rs"
Cohesion: 0.21
Nodes (9): default_duplicates(), duplicates_dir(), free(), move_into(), moves_under_the_folder_name_and_path_and_numbers_clashes(), music_roots(), refuses_paths_that_leave_the_folder_and_folders(), run() (+1 more)

### Community 186 - "graph_docs.py"
Cohesion: 0.17
Nodes (9): adr_files(), digest(), finish(), node_id(), link(), prepare(), rel(), stem_id() (+1 more)

### Community 188 - "dupeGroups.golden.test.ts"
Cohesion: 0.13
Nodes (16): ADR-0164, ADR-0164, graded(), input(), lossless(), lossy(), m(), OUT (+8 more)

### Community 190 - "src/answers.rs"
Cohesion: 0.12
Nodes (8): Devices, HEX, joined(), PENDING, safe_hash(), type_of(), WAVE_WAIT, Lookups

### Community 191 - "automation.rs"
Cohesion: 0.25
Nodes (13): clamp(), controls_at(), Ctl, down(), FLAT, fx_of(), hand_over(), Side (+5 more)

### Community 192 - "smoke-local.ts"
Cohesion: 0.13
Nodes (13): both, got, homeLog, kicked, signalled, stop(), ws, claim() (+5 more)

### Community 193 - "ADR 0102: Caches follow a collection; turning cloud sync off keeps it here, the account's copy optio"
Cohesion: 0.11
Nodes (17): ADR-0112, ADR-0102, ADR-0102, ADR-0112, ADR-0102, ADR-0112, ADR-0102, ADR-0112 (+9 more)

### Community 194 - "glue-audio/tests/golden.rs"
Cohesion: 0.24
Nodes (10): b64(), check(), check_files(), golden(), lossless_fixtures_match_javascript(), result_json(), root(), same() (+2 more)

### Community 195 - "ADR 0052: A Prepare tab: waveform, beat grid, metronome and the user's corrections"
Cohesion: 0.12
Nodes (16): ADR-0052, beatGrid(), ADR-0052, ADR-0052, gridFor(), ADR-0052, ADR-0199, ADR-0052 (+8 more)

### Community 196 - "enginePerf.ts"
Cohesion: 0.33
Nodes (10): beatData(), colour(), hex(), loops(), performance(), quickCues(), Reader, trackRate() (+2 more)

### Community 197 - "cues.ts"
Cohesion: 0.14
Nodes (15): bpmOf(), main(), byRecord, bySource, cuesFor(), fromApps(), index(), mainOf() (+7 more)

### Community 198 - "Mixer"
Cohesion: 0.13
Nodes (10): Limiter, Mixer, 0199. A set is a playlist laid out on one beat clock, mixed by one engine for the preview and the file, Alternatives considered, Consequences, Context, 0201. A set shaped by hand on its timeline, heard live from a worker, with headroom where songs play together, Alternatives considered (+2 more)

### Community 199 - "waveform.rs"
Cohesion: 0.18
Nodes (10): biquad(), compute_waveform(), mono_of(), ONSET_LAG, ONSET_N, RATE, scaled(), Waveform (+2 more)

### Community 200 - "types"
Cohesion: 0.15
Nodes (4): CLUES, patterns(), scan_clues(), EXTINF

### Community 201 - "repair.rs"
Cohesion: 0.35
Nodes (11): Counts, fold_computer(), FoldInput, FoldResult, get(), has_stand_in(), needs_fold(), obj() (+3 more)

### Community 202 - "compilerOptions"
Cohesion: 0.12
Nodes (16): @tsconfig/svelte/tsconfig.json, compilerOptions, isolatedModules, lib, module, moduleResolution, noFallthroughCasesInSwitch, noImplicitOverride (+8 more)

### Community 204 - ".start()"
Cohesion: 0.17
Nodes (6): RateMeter, diskTarget(), downloads, notice(), SaveHandle, Target

### Community 206 - "PlayerPanel.svelte"
Cohesion: 0.13
Nodes (14): i(), dropOn, full, fullscreen(), h, played, press(), q (+6 more)

### Community 207 - "DevicesSection.svelte"
Cohesion: 0.16
Nodes (14): ago(), copied, deviceMenu(), left, now, only, openMenu(), pairError (+6 more)

### Community 208 - "djinfo.rs"
Cohesion: 0.33
Nodes (10): app_info(), app_value(), each_sides_change_goes_to_the_other(), FIELDS, glue_and_engine_djs_forms(), glue_info(), info(), InfoMerge (+2 more)

### Community 209 - "platform/homeDisk.ts"
Cohesion: 0.12
Nodes (14): ADR-0065, ADR-0065, ADR-0065, ADR-0065, ADR-0065, Entry, HomeDown, HomeRoots (+6 more)

### Community 210 - "ADR 0071: Song info is edited in GLUE and written into the music files by GLUE Home"
Cohesion: 0.12
Nodes (14): ADR-0071, ADR-0087, ADR-0087, ADR-0071, ADR-0087, ADR-0071, ADR-0087, ADR-0071 (+6 more)

### Community 211 - "src-tauri/src/tags.rs"
Cohesion: 0.20
Nodes (5): apply(), FIELDS, fixture(), write_tags(), writes_into_every_format_and_reads_back()

### Community 212 - "sound.ts"
Cohesion: 0.25
Nodes (14): curveOf(), fromB64(), lufsOf(), r2(), r3(), SOUND_BANDS, soundProfile(), TIMBRE_LEN (+6 more)

### Community 213 - "automation.ts"
Cohesion: 0.18
Nodes (13): bassSwapAt(), clamp(), controlsAt(), Ctl, down(), FLAT, handOver(), SILENT (+5 more)

### Community 214 - "ZipWriter"
Cohesion: 0.22
Nodes (4): u64(), ZipSink, ZipWriter, isDiskError()

### Community 215 - "ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address"
Cohesion: 0.13
Nodes (14): ADR-0051, ADR-0051, ADR-0051, ADR-0051, ADR-0051, ADR-0051, ADR-0051, ADR-0051 (+6 more)

### Community 216 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @crabnebula/tauri-plugin-drag, mediabunny, @mediabunny/mp3-encoder, sql.js, @tauri-apps/api, @tauri-apps/plugin-autostart, @tauri-apps/plugin-deep-link (+7 more)

### Community 217 - "discogsBuild"
Cohesion: 0.21
Nodes (4): BuildOptions, DgCandidate, discogsBuild, yearOf()

### Community 219 - "summary.rs"
Cohesion: 0.20
Nodes (7): ANALYSIS_VERSION, ENGINE, failed(), iso(), now_iso(), summarize(), VERDICT_VERSION

### Community 220 - "IceCache"
Cohesion: 0.26
Nodes (3): IceCache, kept_until_the_relay_ends_or_ten_minutes(), public_servers()

### Community 221 - "TempoMap"
Cohesion: 0.32
Nodes (5): Knot, knots_of(), span(), tempo_of(), TempoMap

### Community 223 - "lossy-fixtures.mjs"
Cohesion: 0.14
Nodes (9): ADR-0044, vite, { channels, sr }, data, head, make, out, tmp (+1 more)

### Community 224 - "incoming"
Cohesion: 0.24
Nodes (4): IncomingFile, fnv(), incoming, plain()

### Community 225 - "zip.ts"
Cohesion: 0.25
Nodes (11): crc32(), CRC_TABLE, createZip(), dec, dosTime(), enc, pipe(), readZip() (+3 more)

### Community 227 - "ADR 0211: The phone app signs in through Safari, with a code bound to a secret it keeps"
Cohesion: 0.17
Nodes (12): App secret and SHA-256 challenge, ADR-0211, glueapp:// deep link, Phone sign-in through Safari (app code and secret), ADR-0211, appChallenge(), ADR-0211, 0211. The phone app signs in through Safari, with a code bound to a secret it keeps (+4 more)

### Community 228 - "glue-audio.rs"
Cohesion: 0.22
Nodes (5): AUDIO, b64(), main(), one(), songs()

### Community 230 - "analysis.rs"
Cohesion: 0.21
Nodes (3): ENGINE, read_song(), read_song_playing()

### Community 231 - "activity.rs"
Cohesion: 0.26
Nodes (6): Act, counts_calls_time_and_bytes(), note(), snapshot(), start(), STARTED

### Community 232 - "ui/engine.ts"
Cohesion: 0.21
Nodes (11): HomeConfig, Status, AnalysisState, describe(), EngineStatus, LibraryInfo, Speed, ADR-0136 (+3 more)

### Community 233 - "updates.ts"
Cohesion: 0.15
Nodes (7): Dock, GLUE drag dock page, ADR-0045, @crabnebula/tauri-plugin-drag, @tauri-apps/api, @tauri-apps/plugin-process, @tauri-apps/plugin-updater

### Community 234 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, @playwright/test, svelte, svelte-check, @sveltejs/vite-plugin-svelte, @tauri-apps/cli, @tsconfig/svelte, @types/node (+5 more)

### Community 236 - "energy.ts"
Cohesion: 0.26
Nodes (9): centroid(), fold(), likeness(), mikEnergy(), rankIn(), SoundIn, soundSpace, ADR-0197 (+1 more)

### Community 238 - "sound.rs"
Cohesion: 0.24
Nodes (7): B64, lufs_of(), r2(), r3(), SOUND_BANDS, sound_profile(), to_b64()

### Community 239 - "incoming.rs"
Cohesion: 0.27
Nodes (5): list(), move_to(), moves_without_overwriting(), safe_name(), with_number()

### Community 240 - "ADR 0175: Back from the background, the room and the sessions are made again at once"
Cohesion: 0.17
Nodes (10): ADR-0175, ADR-0175, ADR-0175, ADR-0175, ADR 0175: Back from the background, the room and the sessions are made again at once, 0176. A streamed song's start timing in the console only, Alternatives considered, Consequences (+2 more)

### Community 241 - "Downloads (feature, shipped M6)"
Cohesion: 0.17
Nodes (10): Downloading songs (help article), Songs left out, listed with the reason, Byte sources: file, incoming folder over local link, remote 4 MB ranges, DJ-app USB exports (rekordbox, Engine DJ databases) are a separate feature, Downloads (feature, shipped M6), Safe file names for Windows, FAT32 and exFAT, unique per folder, Download panel: progress, waiting state, cancel, report, remoteFiles.pull: fetching from another computer (+2 more)

### Community 242 - "synthetic.ts"
Cohesion: 0.18
Nodes (11): SourceTrack, FORMATS, GENRES, GRADES, KEYS_CAMELOT, MIXES, rng(), SYL (+3 more)

### Community 243 - "ADR 0129: Refresh the code map's docs in every session that changes them, without the skill; browse "
Cohesion: 0.18
Nodes (9): ADR-0129, Code map view step in deploy, Latest threejs-visualisers step, GitHub Pages deployment, Test and deploy workflow, Interactive graph view on website, .graphifyignore: vault/log/ exclusion, scripts/graph-extract.md (+1 more)

### Community 244 - "cloud/package.json"
Cohesion: 0.18
Nodes (10): description, devDependencies, wrangler, name, private, scripts, deploy, dev (+2 more)

### Community 245 - "super"
Cohesion: 0.20
Nodes (5): Admit, Full, Ok, Refused, session_key()

### Community 246 - "Songs"
Cohesion: 0.27
Nodes (3): main(), Songs, tone()

### Community 247 - "Profiles"
Cohesion: 0.18
Nodes (10): ADR-0018, ADR-0114, src/lib/library.svelte, ADR 0018: Local profiles, no password; profiles own collections, Profiles with no password, 0114. The account's profiles are every device's; each device picks its own, Consequences, Context (+2 more)

### Community 248 - "ADR 0125: A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it ca"
Cohesion: 0.18
Nodes (10): ADR-0125, ADR-0125, ADR-0125, ADR-0125, ADR-0125, ADR-0125, 0125. A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it can read, Consequences (+2 more)

### Community 249 - "ADR 0193: Download songs as files: ranges from GLUE Home, a zip written as it goes"
Cohesion: 0.18
Nodes (9): ADR-0193, ADR-0193, ADR-0193, ADR-0193, 0193. Download songs as files: ranges from GLUE Home, a zip written as it goes, Alternatives considered, Consequences, Context (+1 more)

### Community 250 - "lossy.rs"
Cohesion: 0.31
Nodes (6): a_damaged_mp3_frame_keeps_the_time(), a_deadline_stops_the_analysis(), alac_is_the_same_as_flac(), fixture(), lossy_files_decode(), run()

### Community 251 - "lossy_golden.rs"
Cohesion: 0.38
Nodes (6): bytes_b64(), FILES, json(), lossy_files_match_the_browser(), root(), same()

### Community 252 - "ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer"
Cohesion: 0.20
Nodes (9): ADR-0127, Code map coverage and graphifyignore, 0127. Give coding sessions a map of the code: a graphify knowledge graph, built per computer, Alternatives considered, Consequences, Context, ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer, graphify developer tool (+1 more)

### Community 253 - "ADR 0104: GLUE Home is the library's engine; the website on its computer is its screen"
Cohesion: 0.20
Nodes (9): ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104 (+1 more)

### Community 254 - "ADR 0151: GLUE opens in GLUE Home's own window, showing the live site"
Cohesion: 0.20
Nodes (9): ADR-0151, ADR-0151, ADR-0151, ADR-0151, 0151. GLUE opens in GLUE Home's own window, showing the live site, Alternatives considered, Consequences, Context (+1 more)

### Community 255 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, check, dev, home:dev, home:preview, home:ui, preview (+2 more)

### Community 257 - "covers_golden.rs"
Cohesion: 0.33
Nodes (4): golden(), names_as_the_website_judges_them(), the_same_keys_kept_files_and_addresses(), the_same_names_and_picks()

### Community 258 - "control.rs"
Cohesion: 0.25
Nodes (3): check(), set_deadline(), TOO_LONG

### Community 259 - "ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules"
Cohesion: 0.22
Nodes (7): Code map: graphify knowledge graph, Workflow: Code map (graphify knowledge graph), graphify: knowledge graph extraction tool, ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules, graph.mjs fetch and publish, Branch graphify (one replaced commit), Claude Code session-start fetch and grep nudge hooks

### Community 260 - "0098. Duplicates across computers: each computer publishes its own matches"
Cohesion: 0.22
Nodes (8): ADR-0098, cleanUpPlan(), plan, 0098. Duplicates across computers: each computer publishes its own matches, Alternatives considered, Consequences, Context, ADR 0098: Duplicates across computers: each computer publishes its own matches

### Community 261 - "ADR 0213: GLUE Home streams a set to another device as Opus, rendered only as far as the device lets"
Cohesion: 0.25
Nodes (9): ADR-0213, ADR-0213, ADR-0213, Listening away from the music: a computer's GLUE Home mixes and streams the set, ADR-0213, ADR-0213, ADR 0213: GLUE Home streams a set to another device as Opus, rendered only as far as the device lets, Sets: a playlist mixed, exported as one file (feature) (+1 more)

### Community 262 - "ADR 0077: A device without a library of its own opens the account's library from GLUE Cloud, and pla"
Cohesion: 0.22
Nodes (9): ADR-0077, ADR-0077, ADR-0077, ADR-0077, ADR-0077, 0077. A device without a library of its own opens the account's library from GLUE Cloud, and plays it, Consequences, Context (+1 more)

### Community 263 - "ADR 0133: A session per device with GLUE Home: opened at sign-in, kept alive, limited, and told what"
Cohesion: 0.22
Nodes (9): ADR-0133, ADR-0133, ADR-0133, ADR-0133, ADR-0133, ADR-0133, ADR-0133, ADR-0133 (+1 more)

### Community 264 - "graph.mjs"
Cohesion: 0.25
Nodes (8): FETCHED, gitDir, inOut(), KEEP, OUT, own, run(), scratch

### Community 266 - "Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan"
Cohesion: 0.22
Nodes (9): Android, CarPlay, Rust on Apple's devices, Sharing Rust with Swift and Kotlin, Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan, Tauri 2 on iOS and Android, TestFlight, Web views (+1 more)

### Community 268 - "glue-interop/tests/golden.rs"
Cohesion: 0.36
Nodes (3): root(), same(), the_libraries_read_as_the_website_reads_them()

### Community 270 - "ADR 0103: GLUE Home analyses its computer's songs; the tab takes the results; Stop, Analyse now, and"
Cohesion: 0.25
Nodes (7): ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103

### Community 271 - "tsconfig.test.json"
Cohesion: 0.25
Nodes (7): ./tsconfig.json, compilerOptions, allowImportingTsExtensions, noEmit, types, extends, include

### Community 272 - ".bestInLists()"
Cohesion: 0.32
Nodes (6): bestLists(), 0165. GLUE Home makes the duplicate groups and points playlists at the best copies, Alternatives considered, Consequences, Context, ADR 0165: GLUE Home makes the duplicate groups and points playlists at the best copies

### Community 273 - "download.test.ts"
Cohesion: 0.32
Nodes (4): fmtLeft(), secondsLeft(), ADR-0193, read()

### Community 274 - "0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it"
Cohesion: 0.25
Nodes (7): ADR-0142, ADR-0142, 0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it, Alternatives considered, Consequences, Context, ADR 0142: A row on screen always gets what it asked for: held by its song's id, and asked again when

### Community 275 - "relink"
Cohesion: 0.25
Nodes (4): relink, said(), songish(), found

### Community 276 - "EditInfo.svelte"
Cohesion: 0.32
Nodes (7): changed, close(), focus(), lists, save(), suggest(), values

### Community 277 - "Service"
Cohesion: 0.29
Nodes (6): Service, Deezer, Discogs, Itunes, Musicbrainz, SERVICES

### Community 279 - "0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file"
Cohesion: 0.29
Nodes (6): ADR-0107, 0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file, Alternatives considered, Consequences, Context, ADR 0107: The shared sync looks only at the files that changed, and keeps its agreed copies file by 

### Community 280 - "glue-engine"
Cohesion: 0.48
Nodes (7): glue-audio, glue-engine, glue-home, glue-interop, glue-rtc, glue-sets, glue-store

### Community 286 - "default.json"
Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 288 - "0140. A song played pauses the analysis's reads, not only its new songs"
Cohesion: 0.33
Nodes (5): 0140. A song played pauses the analysis's reads, not only its new songs, Alternatives considered, Consequences, Context, ADR 0140: A song played pauses the analysis's reads, not only its new songs

### Community 289 - "Help: Devices, accounts and profiles"
Cohesion: 0.60
Nodes (5): Accounts (optional), Clash resolution box, GLUE Cloud, Profiles (artist aliases), Help: Devices, accounts and profiles

### Community 290 - "ADR 0163: One computer never clashes with itself"
Cohesion: 0.40
Nodes (3): A computer never clashes with itself, GLUE Home shows clashes in the tab, Tab sends only what it changed

### Community 292 - "Regex"
Cohesion: 0.60
Nodes (3): ART_SIZE, ARTISTS, WITH

### Community 293 - "appsignin.spec.ts"
Cohesion: 0.40
Nodes (3): ADR-0211, ADR-0212, user

### Community 294 - "Song Page Feature"
Cohesion: 0.40
Nodes (5): Prepare Tab: Beat Grid and Cues, Song Verdict: Quality Assessment, Spectrogram Visualization, Song Page Feature, Stems Separation

### Community 295 - "Help: Getting started"
Cohesion: 0.40
Nodes (5): Tour: welcome, Help: Getting started, GLUE folder, GLUE Home (optional companion app), GLUE Home help article

### Community 296 - "0128. Build the code map on GitHub for every push, and use it by fixed rules"
Cohesion: 0.40
Nodes (4): 0128. Build the code map on GitHub for every push, and use it by fixed rules, Alternatives considered, Consequences, Context

### Community 297 - "0129. Refresh the code map's docs in every session that changes them, without the skill; browse it on the site"
Cohesion: 0.40
Nodes (4): 0129. Refresh the code map's docs in every session that changes them, without the skill; browse it on the site, Alternatives considered, Consequences, Context

### Community 298 - "0131. What rows on screen need from another computer is asked for until it's answered"
Cohesion: 0.40
Nodes (4): 0131. What rows on screen need from another computer is asked for until it's answered, Alternatives considered, Consequences, Context

### Community 299 - "0132. Connections to GLUE Home are bounded: abandoned set-ups let go, failures said, reconnects paced"
Cohesion: 0.40
Nodes (4): 0132. Connections to GLUE Home are bounded: abandoned set-ups let go, failures said, reconnects paced, Alternatives considered, Consequences, Context

### Community 300 - "0134. Folders dropped in Home mode are looked for briefly, then asked for, with the page saying so; scans read past odd names"
Cohesion: 0.40
Nodes (4): 0134. Folders dropped in Home mode are looked for briefly, then asked for, with the page saying so; scans read past odd names, Alternatives considered, Consequences, Context

### Community 301 - "0135. Analysis around network folders: their songs take turns, GLUE Home reads tags in batches, one "left" count"
Cohesion: 0.40
Nodes (4): 0135. Analysis around network folders: their songs take turns, GLUE Home reads tags in batches, one "left" count, Alternatives considered, Consequences, Context

### Community 302 - "0136. Analysis limits are the user's to set, with the speed shown and a suggestion from it"
Cohesion: 0.40
Nodes (4): 0136. Analysis limits are the user's to set, with the speed shown and a suggestion from it, Alternatives considered, Consequences, Context

### Community 303 - "0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer"
Cohesion: 0.40
Nodes (4): 0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer, Alternatives considered, Consequences, Context

### Community 304 - "0139. A socket for the background loads from GLUE Home, and a list that stays put"
Cohesion: 0.40
Nodes (4): 0139. A socket for the background loads from GLUE Home, and a list that stays put, Alternatives considered, Consequences, Context

### Community 305 - "0145. Judge "the same name" one way, in `core/library/names.ts`"
Cohesion: 0.40
Nodes (4): 0145. Judge "the same name" one way, in `core/library/names.ts`, Alternatives considered, Consequences, Context

### Community 306 - "0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once"
Cohesion: 0.40
Nodes (4): 0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once, Alternatives considered, Consequences, Context

### Community 307 - "0153. GLUE Home's library engine in Rust, tested end to end against the real one"
Cohesion: 0.40
Nodes (4): 0153. GLUE Home's library engine in Rust, tested end to end against the real one, Alternatives considered, Consequences, Context

### Community 308 - "0175. Back from the background, the room and the sessions are made again at once"
Cohesion: 0.40
Nodes (4): 0175. Back from the background, the room and the sessions are made again at once, Alternatives considered, Consequences, Context

### Community 309 - "0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page"
Cohesion: 0.40
Nodes (4): 0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page, Alternatives considered, Consequences, Context

### Community 310 - "0189. Discogs playlists: vinyl and digital together, kept under Discogs"
Cohesion: 0.40
Nodes (4): 0189. Discogs playlists: vinyl and digital together, kept under Discogs, Alternatives considered, Consequences, Context

### Community 311 - "0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab"
Cohesion: 0.40
Nodes (4): 0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab, Alternatives considered, Consequences, Context

### Community 312 - "0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs"
Cohesion: 0.40
Nodes (4): 0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs, Alternatives considered, Consequences, Context

### Community 313 - "0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth"
Cohesion: 0.40
Nodes (4): 0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth, Alternatives considered, Consequences, Context

### Community 314 - "Mobile apps: iPhone, iPad, Apple TV, Apple Watch, CarPlay, Android"
Cohesion: 0.40
Nodes (5): Mobile apps: iPhone, iPad, Apple TV, Apple Watch, CarPlay, Android, Now (2026-12-05, step 1 begun), Open questions, Plan (each step shipped through TestFlight and checked on the user's devices), What it does (when done)

### Community 315 - "The details' spectrogram: what it costs, and what would shrink it"
Cohesion: 0.40
Nodes (4): Encodings tried (average per song), The details' spectrogram: what it costs, and what would shrink it, The other way, not taken, What's stored

### Community 317 - "ADR 0117: Duplicates are the same version of a song; the user can say which aren't, and which are"
Cohesion: 0.50
Nodes (3): ADR-0117, ADR-0117, ADR-0117

### Community 318 - "help/discogs.md"
Cohesion: 0.50
Nodes (3): Connecting Discogs, Covers, Your records

### Community 319 - "help/downloads.md"
Cohesion: 0.50
Nodes (3): For a USB drive, What to download, While it downloads

### Community 323 - "Help: Adding music"
Cohesion: 0.67
Nodes (3): tour: adding-music, Help: Adding music, TO BE SORTED: incoming folder for sent songs

## Knowledge Gaps
- **1383 isolated node(s):** `Opts`, `Got`, `Long`, `Stat`, `Summary` (+1378 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2471 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **105 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ADR 0213: GLUE Home streams a set to another device as Opus, rendered only as far as the device lets` connect `ADR 0213: GLUE Home streams a set to another device as Opus, rendered only as far as the device lets` to `homemode.spec.ts`, `library.svelte.ts`, `rtc.rs`, `glue-rtc/src/lib.rs`, `remoteFiles.svelte.ts`, `transfer.ts`, `engine.svelte.ts`, `sets.rs`, `opus.rs`, `set.svelte.ts`, `SetPlan`, `Roadmap`, `sets/types.ts`, `mixer.ts`, `GLUE Cloud: accounts, GLUE Home and devices`, `src/answers.rs`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **Why does `CLAUDE.md: GLUE project rules` connect `mixer.ts` to `homemode.spec.ts`, `ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules`, `ADR 0199: A set is a playlist laid out on one beat clock, mixed by one engine for the preview and th`, `GLUE vault README (index)`, `GLUE Cloud: accounts, GLUE Home and devices`, `Background analysis`, `djLibraries.ts`, `List`, `transfer.ts`, `store.golden.test.ts`, `sets.rs`, `local.rs`, `fakeHome.ts`, `graph_docs.py`, `ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)`, `ADR 0036: Optional accounts and a small free cloud service (Cloudflare) for devices and signaling`, `guide.test.ts`, `ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address`, `ADR 0129: Refresh the code map's docs in every session that changes them, without the skill; browse `, `ADR 0193: Download songs as files: ranges from GLUE Home, a zip written as it goes`, `djWatch.svelte.ts`, `ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Why does `GLUE vault README (index)` connect `GLUE vault README (index)` to `make-audio.ts`, `trackMenu.ts`, `0098. Duplicates across computers: each computer publishes its own matches`, `ADR 0061: Songs go onto the drag dock by dragging them there too`, `discogsBuild.ts`, `player.svelte.ts`, `collection.ts`, `shared.svelte.ts`, `admin.ts`, `ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo`, `.bestInLists()`, `0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it`, `Roadmap`, `0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file`, `player`, `GLUE Cloud: accounts, GLUE Home and devices`, `nowPlaying.svelte.ts`, `Background analysis`, `ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad`, `0140. A song played pauses the analysis's reads, not only its new songs`, `Performance`, `ADR 0030: DJ libraries are detected in folders the user has allowed`, `djLibraries.ts`, `ADR 0196: GLUE's playlists reach Engine DJ through a library of GLUE's own, shown as a drive`, `List`, `cover.ts`, `0128. Build the code map on GitHub for every push, and use it by fixed rules`, `0129. Refresh the code map's docs in every session that changes them, without the skill; browse it on the site`, `0131. What rows on screen need from another computer is asked for until it's answered`, `0132. Connections to GLUE Home are bounded: abandoned set-ups let go, failures said, reconnects paced`, `0134. Folders dropped in Home mode are looked for briefly, then asked for, with the page saying so; scans read past odd names`, `0135. Analysis around network folders: their songs take turns, GLUE Home reads tags in batches, one "left" count`, `0136. Analysis limits are the user's to set, with the speed shown and a suggestion from it`, `0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer`, `0139. A socket for the background loads from GLUE Home, and a list that stays put`, `localHome.svelte.ts`, `0145. Judge "the same name" one way, in `core/library/names.ts``, `Right-click menus (feature)`, `0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once`, `0153. GLUE Home's library engine in Rust, tested end to end against the real one`, `0175. Back from the background, the room and the sessions are made again at once`, `homeHandover.ts`, `0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page`, `0189. Discogs playlists: vinyl and digital together, kept under Discogs`, `Automatic playlists (feature)`, `dupeGroups.golden.test.ts`, `ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)`, `Playlists, folders & smart lists`, `0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab`, `0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs`, `ADR 0102: Caches follow a collection; turning cloud sync off keeps it here, the account's copy optio`, `0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth`, `ADR 0036: Optional accounts and a small free cloud service (Cloudflare) for devices and signaling`, `cues.ts`, `Mixer`, `ADR 0094: One shared collection in GLUE Cloud, the same on every device`, `platform/homeDisk.ts`, `lib/perf.ts`, `ADR 0179: Engine DJ's own playlists, and its songs' info, edited from GLUE`, `store.golden.test.ts`, `events.ts`, `discogsMatch.ts`, `flac.ts`, `ADR 0211: The phone app signs in through Safari, with a code bound to a secret it keeps`, `ADR 0197: Give every song a sound profile: loudness, busyness, timbre and loudness over time`, `0009-json-files-store.md`, `Song info and covers (feature)`, `thumbs.svelte.ts`, `ADR 0175: Back from the background, the room and the sessions are made again at once`, `Profiles`, `ADR 0125: A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it ca`, `ADR 0193: Download songs as files: ranges from GLUE Home, a zip written as it goes`, `ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer`, `ADR 0151: GLUE opens in GLUE Home's own window, showing the live site`, `ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Are the 57 inferred relationships involving `text()` (e.g. with `.answer()` and `.background_todo()`) actually correct?**
  _`text()` has 57 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Opts`, `Got`, `Long` to the rest of the system?**
  _1383 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `homemode.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.031365139348134154 - nodes in this community are weakly interconnected._
- **Should `library.svelte.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.030966531122927746 - nodes in this community are weakly interconnected._