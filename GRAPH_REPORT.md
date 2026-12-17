# Graph Report - GLUE  (2026-12-17)

## Corpus Check
- 1046 files · ~938,975 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 9530 nodes · 23954 edges · 413 communities (303 shown, 110 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 987 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- library.svelte.ts
- glue-interop/src/sync.rs
- trackMenu.ts
- queue.rs
- src/subsonic.rs
- Roadmap (milestones and status)
- Host
- store/types.ts
- merge.ts
- GLUE vault index
- remoteFiles.svelte.ts
- ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)
- App
- enginedb.rs
- parse.rs
- app.svelte.ts
- account.svelte.ts
- djdrive.rs
- GLUE Cloud: accounts, GLUE Home and devices
- Playlists, folders & smart lists
- LibraryView.svelte
- collection.ts
- engine.svelte.ts
- prepare.svelte.ts
- library/analysis.ts
- mixer.ts
- homemode.spec.ts
- ADR 0199: A set is a playlist laid out on one beat clock, mixed by one engine for the preview and th
- tests/engine.rs
- tests/subsonic.rs
- H
- djLibraries.ts
- store.golden.test.ts
- nowPlaying.svelte.ts
- Store<D>
- shared.svelte.ts
- view.svelte.ts
- SetPlan
- handle()
- CLAUDE.md: GLUE project rules
- api.ts
- ADR 0170: Engine DJ kept in step both ways: cues, loops and the beat grid
- events.ts
- auto.svelte.ts
- tests/room.rs
- glue-interop/src/types.rs
- analyze.ts
- library.rs
- glue-engine/src/sync.rs
- ADR 0044: GLUE Home is a Tauri tray app; the website sends songs to it over WebRTC
- lib/analysis.ts
- fsx.ts
- home.spec.ts
- read_json()
- ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address
- parse.ts
- DuplicatesView.svelte
- Store
- local.rs
- Background analysis
- ws.rs
- discogsBuild.svelte.ts
- glue-engine/src/tags.rs
- String
- platform/index.ts
- Welcome.svelte
- Player
- rtc.rs
- text()
- dsp.rs
- sets.test.ts
- verdict.rs
- glue-engine/src/dupes.rs
- Engine<H>
- analysis.worker.ts
- player
- ADR 0046: GLUE Home keeps and shares the analyses; TO BE SORTED lists its incoming folder
- guide.test.ts
- signal.ts
- merge.rs
- core/types.ts
- edits.ts
- remoteFiles
- phone.spec.ts
- lib/perf.ts
- interop/types.ts
- ADR 0187: The Discogs collection: read by GLUE Home, kept in the profile, matched on the page
- CloudError
- parse_engine_db()
- tauri.conf.json
- flac.ts
- HomeStore
- List
- sharedCloud.ts
- glue-audio/src/types.rs
- AppHandle
- users
- downloads.svelte.ts
- analyze.rs
- ADR 0214: A set is planned once and kept on every device; GLUE Home draws the waveforms planning nee
- zip.ts
- duplicates.ts
- protocol.rs
- js
- files.rs
- src/room.rs
- Disk
- set.svelte.ts
- disk.rs
- Track
- Mixer
- glue-audio/src/lib.rs
- .song()
- covers.golden.test.ts
- collections.ts
- .answer()
- src/discogs.rs
- relink.ts
- dsd.rs
- project.rs
- perf.spec.ts
- sets
- Pv
- ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs 
- ref_node_url
- themes.svelte.ts
- DiscogsView.svelte
- engineClient
- interop.golden.test.ts
- ADR 0036: Optional accounts and a small free cloud service (Cloudflare) for devices and signaling
- flac.rs
- djsync.rs
- verify.rs
- imports.ts
- guide
- shared/engine.ts
- ADR 0154: The analysis queue in GLUE Home's engine, in Rust
- admin.ts
- Engine
- names.rs
- opus.rs
- Engine<H>
- serde_json
- truthy()
- Automatic playlists (feature)
- ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device
- bridge.ts
- fakeHome.ts
- package.json
- golden.test.ts
- covers
- js.rs
- covers.rs
- parse_serato_database()
- glue-sets/src/types.rs
- ADR 0197: Give every song a sound profile: loudness, busyness, timbre and loudness over time
- autoplaylist.ts
- glue-rtc/src/lib.rs
- merge3.rs
- main.rs
- window.rs
- onScreen.test.ts
- ADR 0094: One shared collection in GLUE Cloud, the same on every device
- .dj_check()
- service.rs
- xml.rs
- ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad
- ADR 0065: Live sync of DJ libraries is GLUE Home's; in the browser alone, Refresh
- discogsMatch.ts
- ZipWriter
- djWatch.svelte.ts
- signal.rs
- types
- analyse_into()
- js_keys()
- dock.rs
- libraries.rs
- make-audio.ts
- SetLanes.svelte
- GuideLayer.svelte
- reminders.rs
- ADR 0164: GLUE Home matches the duplicates' fingerprints
- capture.ts
- homeMode()
- RelinkView.svelte
- Query
- String
- sets.rs
- Replay
- glue-sets/tests/golden.rs
- backup.rs
- graph_docs.py
- importActions.ts
- auto
- HomeDir
- DevicesSection.svelte
- src/answers.rs
- automation.rs
- smoke-local.ts
- glue-audio/tests/golden.rs
- Session
- src-tauri/src/dupes.rs
- library.spec.ts
- decodeAudio()
- phone
- waveform.rs
- crate
- repair.rs
- ADR 0063: DJ libraries are browsed live; playlists come into GLUE on demand and stay linked
- compilerOptions
- stems
- dupeGroups.golden.test.ts
- tempo.ts
- thumbs
- sync.golden.test.ts
- PlayerPanel.svelte
- djinfo.rs
- tauri-mock.ts
- ADR 0139: A socket for the background loads from GLUE Home, and a list that stays put
- sound.ts
- discogsBuild.ts
- automation.ts
- Gate
- ADR 0113: Profiles are the account's artist aliases; a GLUE folder keeps one library that every alia
- src-tauri/src/tags.rs
- dependencies
- merge3.ts
- push()
- HomeSocket
- EventEditor.svelte
- summary.rs
- .get()
- incoming.rs
- traktor.rs
- TempoMap
- stems.worker.ts
- FakeHome
- columns
- scratch
- HomeDisk
- glue-audio.rs
- .computers_here()
- .set_opus()
- from_snapshot()
- SharedCloudServer
- analysis.rs
- activity.rs
- updates.ts
- devDependencies
- stems.svelte.ts
- Waterfall3D
- import_golden.rs
- ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo
- discogsBuild
- Downloads (feature, shipped M6)
- drag
- incoming
- synthetic.ts
- cloud/package.json
- ADR 0091: A device is a computer; signing in only to browse is a session
- super
- parse_rekordbox_xml()
- Songs
- ADR 0027: Dragging out to other apps uses Chromium's DownloadURL
- serato.ts
- energy.ts
- lossy.rs
- lossy_golden.rs
- ui/engine.ts
- scripts
- HomeFile
- patch.test.ts
- 0197. Give every song a sound profile: loudness, busyness, timbre and loudness over time
- control.rs
- jsmath.rs
- dupes_golden.rs
- platform/homeDisk.ts
- Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan
- covers_golden.rs
- Arriving
- Handler<H>
- Client
- patchFloat64()
- Shared sync (snapshot and log in GLUE Cloud)
- 0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once
- shared.spec.ts
- ADR 0103: GLUE Home analyses its computer's songs; the tab takes the results; Stop, Analyse now, and
- tsconfig.test.json
- 0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it
- .check()
- homeAnalysis
- ADR 0143: A sync takes in what it wrote, even when it fails; this computer's GLUE Home is looked for
- EditInfo.svelte
- homeBundle.test.ts
- Shows & sessions
- .background_set()
- .join()
- ADR 0019: Background analysis: browser decoding feeding a pool of analysis workers
- glue-engine
- tabs
- SharedCloud
- PerformanceData row: cues, loops and grid per song
- turn.ts
- default.json
- 0130. The same file on two computers is one song, with a copy on each
- output
- 0009. JSON files in the GLUE folder are the store; no database
- 0140. A song played pauses the analysis's reads, not only its new songs
- Help: Devices, accounts and profiles
- ADR 0163: One computer never clashes with itself
- decode_song.rs
- appsignin.spec.ts
- Pri
- Song Page Feature
- Prepare help article
- 0159. GLUE Home's first run, a GLUE folder always offered, and its window signed in by GLUE Home
- 0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer
- 0145. Judge "the same name" one way, in `core/library/names.ts`
- 0155. GLUE Home syncs the shared collections in Rust, held to the website's sync
- 0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page
- 0189. Discogs playlists: vinyl and digital together, kept under Discogs
- 0190. The Discogs playlist builder: from records or tracks, refined, into a playlist to arrange
- 0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab
- 0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs
- 0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth
- 0209. Draw the song's menu as labelled tiles round the pointer; bring a song into view only when none of it shows
- Downloads
- The details' spectrogram: what it costs, and what would shrink it
- jsmath.mjs
- help/discogs.md
- help/downloads.md
- anywhere
- 0125. A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it can read
- Help: Adding music
- help/sets.md
- features/discogs.md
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
- OpenSubsonic API (version 1.16.1)
- OutdatedStore pattern
- Player login (token, password, enc: password)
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
1. `GLUE vault index` - 186 edges
2. `Track` - 127 edges
3. `vitest` - 76 edges
4. `Roadmap (milestones and status)` - 73 edges
5. `GLUE Cloud: accounts, GLUE Home and devices` - 72 edges
6. `text()` - 71 edges
7. `CollectionStore` - 61 edges
8. `handle()` - 56 edges
9. `account` - 52 edges
10. `Engine` - 46 edges

## Surprising Connections (you probably didn't know these)
- `Context` --references--> `norm()`  [INFERRED]
  vault/adr/0145-one-rule-for-the-same-name.md → src/core/library/coverSearch.ts
- `Context` --references--> `scanFolder()`  [INFERRED]
  vault/adr/0134-network-folders-found-quickly-and-read-past-odd-names.md → src/core/library/scan.ts
- `Context` --references--> `fillInfo()`  [INFERRED]
  vault/adr/0135-analysis-around-network-folders-and-tags-by-glue-home.md → src/core/library/tags.ts
- `Alternatives considered` --references--> `trackKey()`  [INFERRED]
  vault/adr/0130-same-file-on-two-computers-is-one-song.md → src/core/shared/match.ts
- `Consequences` --references--> `main()`  [INFERRED]
  vault/adr/0174-songs-stream-as-they-arrive.md → src/lib/bpm.ts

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
- **Discogs cover look-up with the user's token** — vault_adr_0186_discogs_covers_with_the_users_token_decision, vault_adr_0186_discogs_token_only_to_discogs, vault_features_song_info_covers_looked_up [EXTRACTED 1.00]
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
- **Music player path: Music Assistant to the engine's edits** — opensubsonic_api, engine_rust, glue_folder [EXTRACTED 1.00]
- **A set mixed by GLUE Home and streamed to another device** — sets, set_mixer, engine_rust, home_stream [EXTRACTED 1.00]
- **Shared collection sync through GLUE Cloud and GLUE Home** — shared_collection, shared_sync, glue_cloud, engine_rust [EXTRACTED 1.00]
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
- **Music Assistant sees GLUE: server, playlists and mixed sets** — vault_features_music_players_open_subsonic_server, vault_features_music_players_playlist_sync, vault_features_music_players_mixed_sets [EXTRACTED 1.00]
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

## Communities (413 total, 110 thin omitted)

### Community 0 - "library.svelte.ts"
Cohesion: 0.04
Nodes (50): appStart, dropIntoLibrary(), hasFiles(), needing, onDrop(), Phone companion app tabs: Home, Library, Playlists, Sets, Search, Phone player: tempo, key, quality, waveform with cue points, controls, CoverSize (+42 more)

### Community 1 - "glue-interop/src/sync.rs"
Cohesion: 0.05
Nodes (63): base_name(), Engine<H>, GLUE_FOLDER, items_of(), keep_unsent(), kept_in(), kept_lists(), kept_lists_are_the_ones_marked_and_what_their_folders_hold() (+55 more)

### Community 2 - "trackMenu.ts"
Cohesion: 0.04
Nodes (80): ids(), djEntries(), djEntryOf(), glueSong(), ADR-0179, addToDiscogsList(), discogsListPicker(), newDiscogsListWith() (+72 more)

### Community 3 - "queue.rs"
Cohesion: 0.06
Nodes (42): truthy(), after_analysis(), ANALYSIS_VERSION, at(), cores(), differ(), Engine<H>, failed_before() (+34 more)

### Community 4 - "src/subsonic.rs"
Cohesion: 0.05
Nodes (51): Album, API, arg(), args(), Artist, authed(), Closer, Closer<H> (+43 more)

### Community 5 - "Roadmap (milestones and status)"
Cohesion: 0.03
Nodes (78): App secret and SHA-256 challenge, CarPlay draws only Apple's templates and needs an Apple entitlement, ADR-0211, ADR-0215, glue-mobile core (Rust, UniFFI), glueapp:// deep link, M11 Mobile apps (milestone), M9 Player and audio (milestone) (+70 more)

### Community 6 - "Host"
Cohesion: 0.06
Nodes (9): changed_over(), command(), Engine<H>, get(), Host, iso(), Job, key() (+1 more)

### Community 7 - "store/types.ts"
Cohesion: 0.06
Nodes (41): vitest, Dir, readJSON(), writeJSON(), asDir(), MemDir, MemFile, Node (+33 more)

### Community 8 - "merge.ts"
Cohesion: 0.05
Nodes (68): FileEntry, Linkable, matchTracks(), segs(), firstName(), ADR-0167, ADR-0167, ADR-0167 (+60 more)

### Community 9 - "GLUE vault index"
Cohesion: 0.03
Nodes (75): ADR-0018, ADR-0026, GLUE README, Speklone, HT-Demucs stem separation on WebGPU, src/lib/library.svelte, src/platform, src_ui_GlueStick (+67 more)

### Community 10 - "remoteFiles.svelte.ts"
Cohesion: 0.04
Nodes (75): ADR-0132, Conn, MockHome, putKeys(), rtc(), sendFile(), sendStream(), serve() (+67 more)

### Community 11 - "ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)"
Cohesion: 0.03
Nodes (72): DJ libraries read in GLUE Home (Rust, glue-interop), ADR-0194, GLUE's own Engine DJ library shown as a drive, Engine DJ kept in step both ways, GLUE playlists as a rekordbox XML for Engine DJ, enginedj::fix_folders, folders_own, ADR-0195 (+64 more)

### Community 12 - "App"
Cohesion: 0.06
Nodes (29): a_collection_read_today_without_its_tracklists_gets_them_without_reading_the_list_again(), discogs_is_asked_last_with_the_token_and_only_its_api_gets_it(), engine(), H, item(), looked_up(), nothing_found_before_the_token_is_looked_up_again(), PNG (+21 more)

### Community 13 - "enginedb.rs"
Cohesion: 0.07
Nodes (47): ancestors(), depth(), Engine<H>, holds(), insert_with_id(), l(), tree_at(), uuid_of() (+39 more)

### Community 14 - "parse.rs"
Cohesion: 0.08
Nodes (44): decode(), Decoded, keep_range(), mp4_edit(), push(), AAC_SR, add_tag(), apply_stream_info() (+36 more)

### Community 15 - "app.svelte.ts"
Cohesion: 0.06
Nodes (42): fmtDb(), fmtKHz(), fmtTime(), freqLabel(), niceStep(), niceTimeStep(), MARKED_FINE, summarize() (+34 more)

### Community 16 - "account.svelte.ts"
Cohesion: 0.06
Nodes (30): ADR-0210, passwordKey(), account, API_BASE, b64(), challengeOf(), CloudUser, deviceName() (+22 more)

### Community 17 - "djdrive.rs"
Cohesion: 0.06
Nodes (36): apply(), DriveState, e(), Engine<H>, folder(), folder_now(), folder_songs(), key() (+28 more)

### Community 18 - "GLUE Cloud: accounts, GLUE Home and devices"
Cohesion: 0.03
Nodes (66): ADR-0102, ADR-0102, ADR-0098, ADR-0115, ADR-0150, ADR-0097, ADR-0095, ADR-0102 (+58 more)

### Community 19 - "Playlists, folders & smart lists"
Cohesion: 0.03
Nodes (66): ADR-0061, ADR-0056, ADR-0061, ADR-0178, ADR-0179, ADR-0180, Engine DJ backup strategy, crates/glue-interop (+58 more)

### Community 20 - "LibraryView.svelte"
Cohesion: 0.04
Nodes (37): threejs-visualisers, AppState, ColDef, ColKey, DEFAULT_HIDDEN, DEFAULT_ORDER, load(), overview (+29 more)

### Community 21 - "collection.ts"
Cohesion: 0.07
Nodes (61): ADR-0108, ADR-0108, ADR-0108, ADR-0108, ADR-0108, Adopted, OwnParts, SharedParts (+53 more)

### Community 22 - "engine.svelte.ts"
Cohesion: 0.06
Nodes (44): DiscogsFile, DupGroup, Match, RelinkMatch, Songish, record(), time(), timeAsync() (+36 more)

### Community 23 - "prepare.svelte.ts"
Cohesion: 0.05
Nodes (60): ADR-0052, beatGrid(), beatsBetween(), RATE, ADR-0052, Waveform, CuePoint, BpmRange (+52 more)

### Community 24 - "library/analysis.ts"
Cohesion: 0.05
Nodes (55): ADR-0125, afterAnalysis(), analysed, analysisState, isTransient(), needsAnalysis(), ADR-0109, Entries (+47 more)

### Community 25 - "mixer.ts"
Cohesion: 0.04
Nodes (40): Biquad, cubicAt(), Echo, Isolator, Limiter, LR4, OneKnob, Wsola (+32 more)

### Community 26 - "homemode.spec.ts"
Cohesion: 0.08
Nodes (36): test, test, errors, fixture(), libraryWithASong(), test, errors, MUSIC (+28 more)

### Community 27 - "ADR 0199: A set is a playlist laid out on one beat clock, mixed by one engine for the preview and th"
Cohesion: 0.06
Nodes (50): ADR-0199, makePcmReader(), pcm24(), wavHeader(), resample(), ADR-0199, Pcm, ADR-0199 (+42 more)

### Community 28 - "tests/engine.rs"
Cohesion: 0.09
Nodes (40): a_collection_deleted_from_the_account_is_backed_up_and_put_away(), a_collection_is_tidied_when_it_opens(), a_job_removes_songs_and_their_copies(), a_shared_collection_is_put_right_once_with_a_backup(), a_song_that_cant_go_to_engine_dj_stays_in_glues_playlist_and_says_why(), an_analysis_running_while_its_tags_are_written_takes_the_new_date(), an_edit_is_saved_and_told(), C (+32 more)

### Community 29 - "tests/subsonic.rs"
Cohesion: 0.06
Nodes (27): a_songs_full_waveform_made_once_then_kept_for_its_file(), a_songs_parts_made_when_asked_then_kept(), C, covers_looked_up_once_gently_and_refused_for_good(), data(), H, put(), Seen (+19 more)

### Community 30 - "H"
Cohesion: 0.08
Nodes (7): call(), H, main(), PagePeers, PageSocket, say(), State

### Community 31 - "djLibraries.ts"
Cohesion: 0.04
Nodes (47): ADR-0146, ADR-0162, ADR-0169, The main DJ library (one per computer), Detected, Entries, findLibraries(), head() (+39 more)

### Community 32 - "store.golden.test.ts"
Cohesion: 0.04
Nodes (58): ADR-0152, GLUE Home build and release workflow (home.yml), ADR-0134, ADR-0100, StoreOp, ADR-0100, ADR-0134, ADR-0100 (+50 more)

### Community 33 - "nowPlaying.svelte.ts"
Cohesion: 0.07
Nodes (33): Full player bar, facetInfo(), advance(), back(), clear(), dequeue(), EMPTY_QUEUE, enqueue() (+25 more)

### Community 34 - "Store<D>"
Cohesion: 0.11
Nodes (15): collection_here(), BinEntry, get(), id_of(), LoadOpts, migrate(), num(), OUTDATED (+7 more)

### Community 35 - "shared.svelte.ts"
Cohesion: 0.07
Nodes (29): ADR-0112, ADR-0112, ADR-0101, Shared collection form (one copy in GLUE Cloud), Counts, countsOf(), holdsMusic(), sendCounts() (+21 more)

### Community 36 - "view.svelte.ts"
Cohesion: 0.06
Nodes (38): KeyNotation, Facet, FacetItem, facetItems(), facetKey(), FACETS, facetValue(), inFacet() (+30 more)

### Community 37 - "SetPlan"
Cohesion: 0.07
Nodes (26): ADR-0213, ADR-0213, SetPlan, ADR-0213, Listening away from the music: a computer's GLUE Home mixes and streams the set, ADR-0213, setExport, HomeSet (+18 more)

### Community 38 - "handle()"
Cohesion: 0.09
Nodes (48): handle(), MAX_BUNDLE, MAX_BUNDLE_PATHS, MAX_BYTES, MAX_FILE, SyncError, Alias, color() (+40 more)

### Community 39 - "CLAUDE.md: GLUE project rules"
Cohesion: 0.05
Nodes (44): CLAUDE.md: GLUE project rules, Code map: graphify knowledge graph, ADR-0127, ADR-0129, Code map view step in deploy, Latest threejs-visualisers step, GitHub Pages deployment, Test and deploy workflow (+36 more)

### Community 40 - "api.ts"
Cohesion: 0.14
Nodes (40): ACCESS_TTL, appCode(), appSignIn(), attach(), authed(), bad(), browserSession(), claim() (+32 more)

### Community 41 - "ADR 0170: Engine DJ kept in step both ways: cues, loops and the beat grid"
Cohesion: 0.07
Nodes (41): ADR-0168, beatData(), colour(), hex(), loops(), performance(), quickCues(), Reader (+33 more)

### Community 42 - "events.ts"
Cohesion: 0.08
Nodes (29): ADR-0074, ADR-0074, ADR-0074, blankEvent(), daysUntil(), eventDay(), EventStatus, folderName() (+21 more)

### Community 43 - "auto.svelte.ts"
Cohesion: 0.08
Nodes (38): AutoOptions, Candidate, Harmonic, SeedRole, bpmInUse(), insights, InsightTrack, tagOverlap() (+30 more)

### Community 44 - "tests/room.rs"
Cohesion: 0.09
Nodes (16): a_silent_room_is_connected_again(), a_start_overtaken_by_stop_says_nothing(), Calls, FakePeers, FakeSocket, full_refused_and_the_same_tab_replaces_its_own(), H, offer() (+8 more)

### Community 45 - "glue-interop/src/types.rs"
Cohesion: 0.09
Nodes (28): parse_m3u(), array_index(), base_name(), blank_track(), collate(), CuePoint, decode_uri_component(), EngineSet (+20 more)

### Community 46 - "analyze.ts"
Cohesion: 0.08
Nodes (38): ADR-0006, analyzeMusic(), analyzeSamples(), computeSpectrum(), decimate(), FrameReader, onsetEnvelope(), runJob() (+30 more)

### Community 47 - "library.rs"
Cohesion: 0.11
Nodes (16): away(), Engine<H>, exists(), HEX, INCOMING_ROOT, is_away(), join(), Known (+8 more)

### Community 48 - "glue-engine/src/sync.rs"
Cohesion: 0.17
Nodes (32): agreed_dir(), apply_change(), base(), checkpoint(), diff_file(), DIRS, files_and_changes(), js_len() (+24 more)

### Community 49 - "ADR 0044: GLUE Home is a Tauri tray app; the website sends songs to it over WebRTC"
Cohesion: 0.05
Nodes (40): ADR-0067, ADR-0078, ADR-0078, ADR-0078, ADR-0078, ADR-0044, M6 GLUE Cloud (milestone), ADR-0044 (+32 more)

### Community 50 - "lib/analysis.ts"
Cohesion: 0.09
Nodes (33): pick(), FileInfo, analysisWorker(), analyze(), decodedByWorker(), fingerprintOf(), NeedsPageDecode, pageJob() (+25 more)

### Community 51 - "fsx.ts"
Cohesion: 0.10
Nodes (35): adopt(), empty(), freeId(), listPath(), ZipEntry, profiles, AUTO_DIR, AUTO_KEEP (+27 more)

### Community 52 - "home.spec.ts"
Cohesion: 0.05
Nodes (39): ADR-0159, ADR-0105, ADR-0158, ADR-0070, ADR-0158, ADR-0159, LIBRARY, ADR-0070 (+31 more)

### Community 53 - "read_json()"
Cohesion: 0.12
Nodes (10): Dir, FsDir, MemDir, read_json(), ReadError, Damaged, Io, temp_for() (+2 more)

### Community 54 - "ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address"
Cohesion: 0.04
Nodes (41): ADR-0051, ADR-0072, ADR-0082, ADR-0082, ADR-0072, ADR-0082, ADR-0082, ADR-0051 (+33 more)

### Community 55 - "parse.ts"
Cohesion: 0.10
Nodes (40): CLUES, scanClues(), AAC_SR, addTag(), decodeId3Text(), ext80(), latin1(), latin1Dec (+32 more)

### Community 56 - "DuplicatesView.svelte"
Cohesion: 0.07
Nodes (32): camelotNum(), fifthsPos(), harmonicNeighbours(), keyAt(), keyLabel(), MAJOR_NAMES, MINOR_NAMES, shortMusical() (+24 more)

### Community 57 - "Store"
Cohesion: 0.16
Nodes (22): arr(), copies(), get(), glue_path(), GONE_AFTER, import_lists(), Importer, Importer<'_, D> (+14 more)

### Community 58 - "local.rs"
Cohesion: 0.08
Nodes (27): an_analysis_read_waits_while_a_song_plays_then_goes_on(), answer(), busy_for_test(), BUSY_UNTIL, decode(), EDITS, FOREGROUND_AT, handle() (+19 more)

### Community 59 - "Background analysis"
Cohesion: 0.05
Nodes (34): analysisState, Background analysis worker pool, follow_moves, GLUE Home cache tidy (daily), GLUE Home native analysis engine (glue-audio), ADR-0024, tidy_cache (GLUE Home service), ADR-0147 (+26 more)

### Community 60 - "ws.rs"
Cohesion: 0.07
Nodes (19): allowed(), get(), get_with(), host_of(), HOSTS, IMAGE_HOSTS, MAX, sends() (+11 more)

### Community 61 - "discogsBuild.svelte.ts"
Cohesion: 0.09
Nodes (35): ADR-0189, ADR-0190, DgCandidate, ADR-0190, discogsAuto(), DiscogsRules, isVinyl(), itemOf() (+27 more)

### Community 62 - "glue-engine/src/tags.rs"
Cohesion: 0.08
Nodes (17): Cover, cover_of(), from_image(), jpeg(), LARGE, picture(), picture_from(), SMALL (+9 more)

### Community 63 - "String"
Cohesion: 0.16
Nodes (6): Chan, Host, now_ms(), put_keys(), Server<H>, Song

### Community 64 - "platform/index.ts"
Cohesion: 0.08
Nodes (31): ADR-0007, idbDel(), idbGet(), idbSet(), tx(), addLibraryPlace(), browserHome(), Dir (+23 more)

### Community 65 - "Welcome.svelte"
Cohesion: 0.05
Nodes (24): homePairLink(), headline, os, steps, aliases, busy, chooseHome(), collectionName (+16 more)

### Community 66 - "Player"
Cohesion: 0.06
Nodes (36): AIFF format handling, Audio element management, Deferred track page loading, ADR-0076, ADR-0076, ADR-0088, GLUE Home song port, iPhone playback support (+28 more)

### Community 67 - "rtc.rs"
Cohesion: 0.09
Nodes (7): answer(), App, Conns, new(), Playing, RECEIVING, SERVING

### Community 68 - "text()"
Cohesion: 0.15
Nodes (16): edits_show_on_the_tree(), Engine<H>, find(), insert(), items_in(), names(), OPS, order_before() (+8 more)

### Community 69 - "dsp.rs"
Cohesion: 0.08
Nodes (19): at(), Biquad, BW, cubic_at(), Echo, fl(), Isolator, Limiter (+11 more)

### Community 70 - "sets.test.ts"
Cohesion: 0.09
Nodes (28): ADR-0206, ADR-0205, clamped(), clearLows(), end(), Lengths, moveEnd(), moveSong() (+20 more)

### Community 71 - "verdict.rs"
Cohesion: 0.12
Nodes (27): article(), at(), Beyond, beyond_wall(), classify(), detect_cutoff(), expected_cutoff(), expected_table() (+19 more)

### Community 72 - "glue-engine/src/dupes.rs"
Cohesion: 0.14
Nodes (29): a_fingerprint_reads_as_the_website_writes_it(), ber(), build_groups(), certainty(), concerns(), confirm(), copy_score(), decode() (+21 more)

### Community 73 - "Engine<H>"
Cohesion: 0.14
Nodes (4): Engine<H>, now(), room_loop(), max_of()

### Community 74 - "analysis.worker.ts"
Cohesion: 0.08
Nodes (29): ADR-0060, ADR-0060, mediabunny, KeepInput, keepRange(), mp4Edit(), ADR-0060, mp3Gapless() (+21 more)

### Community 75 - "player"
Cohesion: 0.10
Nodes (7): Grid, metronome, ADR-0052, mediaError(), player, refusal(), toSink()

### Community 76 - "ADR 0046: GLUE Home keeps and shares the analyses; TO BE SORTED lists its incoming folder"
Cohesion: 0.06
Nodes (35): ADR-0045, ADR-0047, ADR-0048, ADR-0045, ADR-0046, ADR-0077, GLUE Cloud (optional account, Cloudflare Worker), ADR-0046 (+27 more)

### Community 77 - "guide.test.ts"
Cohesion: 0.08
Nodes (31): ADR-0126, ADR-0126, ADR-0126, ADR-0126, Article, esc(), inline(), parseArticle() (+23 more)

### Community 78 - "signal.ts"
Cohesion: 0.10
Nodes (15): Att, ClientMsg, Env, prepare(), RoomMsg, Signal, STALE, State (+7 more)

### Community 79 - "merge.rs"
Cohesion: 0.12
Nodes (20): apply_import(), blank_lib_track(), carried_engine(), CuePoint, fill_info(), has_file(), ImportedLibrary, ImportedTrack (+12 more)

### Community 80 - "core/types.ts"
Cohesion: 0.08
Nodes (33): ADR-0119, Quality verdicts (hi-res, lowpass, lossless), article(), beyondWall(), classify(), declaredLabel(), detectCutoff(), EXPECTED (+25 more)

### Community 81 - "edits.ts"
Cohesion: 0.08
Nodes (31): ADR-0071, djValues, listsByTrack(), ADR-0059, INFO_FIELDS, InfoField, ADR-0071, edits (+23 more)

### Community 82 - "remoteFiles"
Cohesion: 0.14
Nodes (5): incomingKey(), companionOf(), companionOnline(), remoteFiles, streamsReady()

### Community 83 - "phone.spec.ts"
Cohesion: 0.06
Nodes (28): test, ADR-0106, ADR-0174, ADR-0175, ADR-0212, Streaming songs to other devices, public/glue-stream-sw.js, ADR-0175 (+20 more)

### Community 84 - "lib/perf.ts"
Cohesion: 0.10
Nodes (21): enablePerf(), perfStats(), resetPerf(), Stat, stats, takeFrameWork(), ADR-0058, ADR-0058 (+13 more)

### Community 85 - "interop/types.ts"
Cohesion: 0.16
Nodes (29): parseAppleLibrary(), plistValue(), PV, parseM3u(), parseRekordboxXml(), MAJOR, nmlPath(), parseTraktorNml() (+21 more)

### Community 86 - "ADR 0187: The Discogs collection: read by GLUE Home, kept in the profile, matched on the page"
Cohesion: 0.07
Nodes (27): Discogs integration (token, collection, playlists), ADR-0186, ADR-0188, ADR-0186, ADR-0187, Discogs help article, ADR-0187, ADR-0188 (+19 more)

### Community 87 - "CloudError"
Cohesion: 0.13
Nodes (6): Engine<H>, HttpCloud, HttpCloud<'_, H>, own_devices(), send_counts(), CloudError

### Community 88 - "parse_engine_db()"
Cohesion: 0.14
Nodes (14): Cell, Blob, Null, Num, Text, cols(), combine_engine(), combine_engine_with_tree() (+6 more)

### Community 89 - "tauri.conf.json"
Cohesion: 0.06
Nodes (33): app, security, windows, build, devUrl, frontendDist, bundle, active (+25 more)

### Community 90 - "flac.ts"
Cohesion: 0.11
Nodes (23): Bits, BLOCK, decodeFlac(), fixed(), flacHeader(), FlacInfo, FlacPcm, frame() (+15 more)

### Community 91 - "HomeStore"
Cohesion: 0.12
Nodes (10): CloudAlias, isAlias(), Listed, profiles, toCloud(), toLocal(), HomeStore, now() (+2 more)

### Community 92 - "List"
Cohesion: 0.09
Nodes (16): mco.json index (profiles, aliases, container), ListEntry, listTree, describeRemoval(), orphans(), removalImpact, ADR-0111, Help: No file linked (+8 more)

### Community 93 - "sharedCloud.ts"
Cohesion: 0.12
Nodes (27): Deps, Env, Access, b64url(), enc, GoogleClaims, googleKeys(), hmacKey() (+19 more)

### Community 94 - "glue-audio/src/types.rs"
Cohesion: 0.15
Nodes (27): AnalysisResult, AnalysisSummary, Clue, Cutoff, Depth, Expected, FileInfo, Finding (+19 more)

### Community 95 - "AppHandle"
Cohesion: 0.16
Nodes (26): a_folder_is_looked_up_once(), activity_now(), allowed(), cache_path(), cache_put(), cfg_str(), config_path(), default_incoming() (+18 more)

### Community 96 - "users"
Cohesion: 0.10
Nodes (23): attempts, credentials, credentials_device, devices, devices_user, identities, pairing_codes, users (+15 more)

### Community 97 - "downloads.svelte.ts"
Cohesion: 0.14
Nodes (23): PlanItem, PlanList, planLists(), PlanSong, planSongs(), safeName(), ADR-0193, unique() (+15 more)

### Community 98 - "analyze.rs"
Cohesion: 0.12
Nodes (19): analyze_music(), analyze_samples(), compute_spectrum(), decimate(), gauss(), Job, Demo, Float (+11 more)

### Community 99 - "ADR 0214: A set is planned once and kept on every device; GLUE Home draws the waveforms planning nee"
Cohesion: 0.10
Nodes (23): ADR-0214, ADR-0214, ADR-0214, ADR-0214, M10 Sets (milestone), One set mixer (TypeScript and Rust), planFits(), ADR-0214 (+15 more)

### Community 100 - "zip.ts"
Cohesion: 0.10
Nodes (24): ADR-0193, ADR-0193, fmtLeft(), secondsLeft(), ADR-0193, crc32(), CRC_TABLE, createZip() (+16 more)

### Community 101 - "duplicates.ts"
Cohesion: 0.12
Nodes (27): buildGroups(), certainty(), concerns(), confirm(), Copy, copyScore(), findMatchesFor(), findSameRecordings() (+19 more)

### Community 102 - "protocol.rs"
Cohesion: 0.11
Nodes (6): a_device_asks_and_sends(), H, Mem, next_text(), Sink, the_relays_servers_are_taken()

### Community 103 - "js"
Cohesion: 0.08
Nodes (17): BANDS, F_HI, F_LO, fingerprint(), FP_HOP, FP_N, FP_RATE, FP_SECONDS (+9 more)

### Community 104 - "files.rs"
Cohesion: 0.10
Nodes (20): analysed(), analysed_failed(), decode_details(), details(), DETAILS_VERSION, fingerprint_file(), format_of(), MAX_ROWS (+12 more)

### Community 105 - "src/room.rs"
Cohesion: 0.09
Nodes (12): API, enc(), Peers, Received, Closed, Nothing, Text, Room (+4 more)

### Community 106 - "Disk"
Cohesion: 0.13
Nodes (4): Disk, Fwd, main(), Probe

### Community 107 - "set.svelte.ts"
Cohesion: 0.15
Nodes (29): ADR-0200, keyFit(), barAt(), barBefore(), barOf(), bassBars(), bassIns(), dropsOf() (+21 more)

### Community 108 - "disk.rs"
Cohesion: 0.17
Nodes (15): cfg_path(), check(), colons_and_backslashes_only_matter_on_windows(), describe(), fail(), handle(), inside(), io_fail() (+7 more)

### Community 109 - "Track"
Cohesion: 0.15
Nodes (5): Grid, dock, prepare, Row, Track

### Community 110 - "Mixer"
Cohesion: 0.10
Nodes (6): Deck, H, Mixer, Pcm, Sources, TAIL

### Community 111 - "glue-audio/src/lib.rs"
Cohesion: 0.18
Nodes (14): analyse(), analyse_demo(), Analysis, Compressed, decode_compressed(), decode_song(), ext_of(), Failure (+6 more)

### Community 112 - ".song()"
Cohesion: 0.18
Nodes (9): Engine<H>, kbps(), origin(), parent_id(), real_path(), repoint(), Songs, Songs<'a> (+1 more)

### Community 113 - "covers.golden.test.ts"
Cohesion: 0.13
Nodes (26): ADR-0086, ADR-0086, CoverQuery, lookupKey(), norm(), pick(), queryOf(), quote() (+18 more)

### Community 114 - "collections.ts"
Cohesion: 0.07
Nodes (26): ADR-0090, collections, ADR-0090, ADR-0094, ADR-0130, ADR-0162, ADR-0177, ADR-0130 (+18 more)

### Community 115 - ".answer()"
Cohesion: 0.22
Nodes (7): Answer, Data, File, Stream, data(), Engine<H>, ids()

### Community 116 - "src/discogs.rs"
Cohesion: 0.18
Nodes (12): AGAIN_MS, API, cached_of(), Engine<H>, file_of(), lacks(), NO_ART, PAGE (+4 more)

### Community 117 - "relink.ts"
Cohesion: 0.16
Nodes (25): No file linked (relink to library songs), bare(), fold(), lower(), SAME_MARK, saysNothing(), songName(), spaced() (+17 more)

### Community 118 - "dsd.rs"
Cohesion: 0.16
Nodes (22): a_dsf_file_is_analysed(), a_dsf_sine_comes_out_as_that_sine_at_88_2_khz(), BYTES1, channel_bytes(), decode(), Dsd, dsf_sine(), factor() (+14 more)

### Community 119 - "project.rs"
Cohesion: 0.21
Nodes (20): analysis_here(), analysis_shared(), collection_shared(), COPY_FIELDS, dedup(), get(), Here, INFO_FIELDS (+12 more)

### Community 120 - "perf.spec.ts"
Cohesion: 0.07
Nodes (16): fixtures, afterPaint(), BUDGET, errors, Long, note(), over, results (+8 more)

### Community 122 - "Pv"
Cohesion: 0.14
Nodes (12): HEAD, parse_apple_library(), Pv, Arr, Bool, Dict, Null, Num (+4 more)

### Community 123 - "ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs "
Cohesion: 0.10
Nodes (22): ADR-0202, Hand-over chip box on the timeline, Layer hand-over style (8-bar rise without bass, then bass swap), ADR-0201, Set timeline, hand-overs and bass edits, src/ui/sets/SetLanes.svelte (timeline lanes), ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs , Hand edits in whole bars: move a song, trim its in-point, move its end (+14 more)

### Community 124 - "ref_node_url"
Cohesion: 0.08
Nodes (15): errors, files, FIX, OUT, ADR-0147, ADR-0044, vite, { channels, sr } (+7 more)

### Community 125 - "themes.svelte.ts"
Cohesion: 0.10
Nodes (11): svelte, CONSOLE, loadedFonts, loadFonts(), Mode, themeById(), themeCss(), ThemeDef (+3 more)

### Community 126 - "DiscogsView.svelte"
Cohesion: 0.08
Nodes (19): openDiscogsList(), var(), choose(), chosen, chosenMatch, #each(), first, found (+11 more)

### Community 128 - "interop.golden.test.ts"
Cohesion: 0.15
Nodes (23): be64(), beats(), cases(), cat(), cp1252, crate(), enc(), engineDrive() (+15 more)

### Community 129 - "ADR 0036: Optional accounts and a small free cloud service (Cloudflare) for devices and signaling"
Cohesion: 0.08
Nodes (19): ADR-0036, ADR-0081, ADR-0036, ADR-0036, ADR-0081, ADR-0037, ADR-0037, ADR-0036 (+11 more)

### Community 130 - "flac.rs"
Cohesion: 0.20
Nodes (13): Bits, BLOCK, decode_flac(), fixed(), flac_header(), FlacInfo, FlacPcm, frame() (+5 more)

### Community 131 - "djsync.rs"
Cohesion: 0.15
Nodes (8): busy(), ENGINE_APPS, Engine<H>, engine_writes(), has_col(), mtime(), Song, Synced

### Community 132 - "verify.rs"
Cohesion: 0.14
Nodes (11): bit_errors(), bytes_off(), Check, Engine<H>, fresh(), HEX, near(), same() (+3 more)

### Community 133 - "imports.ts"
Cohesion: 0.16
Nodes (20): sql.js, isAppleLibrary(), cols(), combineEngine(), engineKey(), isSqlite(), libOf(), linkedOrder() (+12 more)

### Community 134 - "guide"
Cohesion: 0.15
Nodes (8): emptyGuide(), guideAdds(), GuideState, mergeGuide(), ADR-0126, tourById(), guide, readLocal()

### Community 135 - "shared/engine.ts"
Cohesion: 0.17
Nodes (24): setAt(), applyChange(), base(), diffFile(), DIRS, entryOf(), FileChange, fromB64() (+16 more)

### Community 136 - "ADR 0154: The analysis queue in GLUE Home's engine, in Rust"
Cohesion: 0.08
Nodes (23): Analysis queue (songs at a time), ADR-0104, ADR-0154, ADR-0154, ADR-0154, ADR-0154, ADR-0154, ADR-0154 (+15 more)

### Community 137 - "admin.ts"
Cohesion: 0.12
Nodes (21): AdminError, count(), maintenance(), N, route(), sessions(), stats(), TIERS (+13 more)

### Community 138 - "Engine"
Cohesion: 0.09
Nodes (5): Done, Engine, Feed, FULL_EVERY, JOBS

### Community 139 - "names.rs"
Cohesion: 0.22
Nodes (20): AND, bare(), BRACKETS, DASH, FEATURING, fold(), LIVE, lower() (+12 more)

### Community 140 - "opus.rs"
Cohesion: 0.14
Nodes (9): BITRATE, Encoder, FRAME, HALF, packets_decode_back(), PHASES, RATE, Resampler (+1 more)

### Community 141 - "Engine<H>"
Cohesion: 0.21
Nodes (3): Engine<H>, ms(), running()

### Community 142 - "serde_json"
Cohesion: 0.10
Nodes (6): root(), same(), the_libraries_read_as_the_website_reads_them(), root(), run(), the_store_writes_what_the_website_writes()

### Community 143 - "truthy()"
Cohesion: 0.22
Nodes (11): truthy(), file_key(), FileEntry, get(), Linkable, LOOSE, match_tracks(), NUMBERED (+3 more)

### Community 144 - "Automatic playlists (feature)"
Cohesion: 0.09
Nodes (22): ADR-0029, Playlist builder (flow, beam search), ADR-0025, ADR-0025, ADR-0032, ADR-0032, ADR-0032, ADR-0032 (+14 more)

### Community 145 - "ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device"
Cohesion: 0.08
Nodes (22): ADR-0040, ADR-0089, src_core_library_cloudEdits, src_core_library_mergeCollections, ADR-0042, ADR-0042, ADR-0042, ADR-0092 (+14 more)

### Community 146 - "bridge.ts"
Cohesion: 0.09
Nodes (17): ADR-0083, Activity, API, askYesNo(), bridge, openFolder(), openUrl(), pickFolder() (+9 more)

### Community 147 - "fakeHome.ts"
Cohesion: 0.08
Nodes (14): FakeHomeDirs, ADR-0141, ADR-0155, ADR-0157, ADR-0204, ADR-0155, ADR-0155, child (+6 more)

### Community 148 - "package.json"
Cohesion: 0.08
Nodes (22): autostart(), onPairLink(), allowScripts, github:festanqueiro/threejs-visualisers#3a85cac1d9db9d8c3ba30a5f65d90831f137944b, description, name, private, type (+14 more)

### Community 149 - "golden.test.ts"
Cohesion: 0.16
Nodes (21): monoOf(), biquad(), computeWaveform(), blankInfo(), makeThumb(), makeWaveThumb(), THUMB_H, THUMB_W (+13 more)

### Community 151 - "js.rs"
Cohesion: 0.10
Nodes (4): fixed_num(), grouped(), num_str(), to_fixed()

### Community 152 - "covers.rs"
Cohesion: 0.13
Nodes (18): ART_SIZE, ARTISTS, enc(), GAP, js_len(), norm(), pick(), quote() (+10 more)

### Community 153 - "parse_serato_database()"
Cohesion: 0.20
Nodes (15): build_serato_library(), get(), minutes(), parse_serato(), parse_serato_crate(), parse_serato_database(), serato_path(), SField (+7 more)

### Community 154 - "glue-sets/src/types.rs"
Cohesion: 0.12
Nodes (19): BassChoice, Auto, Both, In, Out, Fx, FxStyle, BassSwap (+11 more)

### Community 155 - "ADR 0197: Give every song a sound profile: loudness, busyness, timbre and loudness over time"
Cohesion: 0.11
Nodes (21): ADR-0198, Energy 1-10 relative to the collection, Sound profile (loudness, onsets, timbre, curve), ADR-0197, ADR-0198, ADR-0197, Building a playlist, Flow (+13 more)

### Community 156 - "autoplaylist.ts"
Cohesion: 0.14
Nodes (21): AutoResult, Beam, bpmFit(), energyFit(), flowAt(), FLOWS, generate(), replaceSlot() (+13 more)

### Community 157 - "glue-rtc/src/lib.rs"
Cohesion: 0.11
Nodes (12): CHUNK, Conn, frame(), Handler, HIGH_WATER, MAX_FILE, MAX_RANGE, safe_part() (+4 more)

### Community 158 - "merge3.rs"
Cohesion: 0.21
Nodes (15): arr(), Clash, Kind, Analysis, Collection, Other, Tracks, merge3() (+7 more)

### Community 159 - "main.rs"
Cohesion: 0.11
Nodes (11): File read folder lookup: resolve each folder only once, remember for 10 min, CONFIG, follow_windows(), incoming_list_impl(), LIBRARY_URL, main(), open_settings(), roots_for() (+3 more)

### Community 160 - "window.rs"
Cohesion: 0.16
Nodes (11): free_name(), LABEL, open(), Place, place_file(), popup(), read_place(), save_place() (+3 more)

### Community 161 - "onScreen.test.ts"
Cohesion: 0.11
Nodes (12): OnScreen and Retries, OnScreen, Retries, ADR-0131, Why, bytes, state, ADR-0131 (+4 more)

### Community 162 - "ADR 0094: One shared collection in GLUE Cloud, the same on every device"
Cohesion: 0.09
Nodes (21): ADR-0094, ADR-0094, ADR-0094, ADR-0094, ADR-0094, ADR-0094, ADR-0094, ADR-0099 (+13 more)

### Community 163 - ".dj_check()"
Cohesion: 0.26
Nodes (4): Engine<H>, find_libraries(), Found, mtime()

### Community 164 - "service.rs"
Cohesion: 0.13
Nodes (10): AUTO_DIR, AUTO_KEEP, CACHED, HEX, newly_found(), size_text(), song_ids(), St (+2 more)

### Community 165 - "xml.rs"
Cohesion: 0.15
Nodes (9): is_space(), ATTR, decode_entities(), ENTITY, parse_int(), parse_xml(), reads_what_the_website_reads(), SP (+1 more)

### Community 166 - "ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad"
Cohesion: 0.10
Nodes (20): ADR-0028, ADR-0191, GLUE website HTML shell (index.html), Google Fonts loaded by the shell: Archivo, Host Grotesk, Atkinson Hyperlegible Mono, Parts, ADR 0028: Themes: one token table, dark and light for each, 0191. Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces made one system, Alternatives considered (+12 more)

### Community 167 - "ADR 0065: Live sync of DJ libraries is GLUE Home's; in the browser alone, Refresh"
Cohesion: 0.12
Nodes (21): ADR-0065, ADR-0065, ADR-0020, ADR-0065, ADR-0030, ADR-0065, ADR-0030, ADR-0065 (+13 more)

### Community 168 - "discogsMatch.ts"
Cohesion: 0.15
Nodes (6): close(), discogsMatcher(), DiscogsRecord, DiscogsTrack, Songish, discogs

### Community 169 - "ZipWriter"
Cohesion: 0.15
Nodes (5): u64(), ZipSink, ZipWriter, downloads, isDiskError()

### Community 170 - "djWatch.svelte.ts"
Cohesion: 0.14
Nodes (13): AnyFile, Dir, DjState, djWatch, homeFollows(), placeDir(), stat(), ADR-0063 (+5 more)

### Community 171 - "signal.rs"
Cohesion: 0.14
Nodes (3): open(), Room, tcp()

### Community 172 - "types"
Cohesion: 0.12
Nodes (5): CLUES, patterns(), scan_clues(), parse_library_files(), EXTINF

### Community 173 - "analyse_into()"
Cohesion: 0.14
Nodes (7): analyse_into(), key(), now_iso(), on_own_thread(), read_whole(), time_for(), wave_of()

### Community 174 - "js_keys()"
Cohesion: 0.22
Nodes (13): index_key(), js_gt(), js_keys(), locale_cmp(), num_str(), parse(), pretty(), quote() (+5 more)

### Community 175 - "dock.rs"
Cohesion: 0.22
Nodes (13): changed(), clear(), current(), DOCK, dock_add(), dock_clear(), dock_items(), dock_remove() (+5 more)

### Community 176 - "libraries.rs"
Cohesion: 0.22
Nodes (10): CACHE, find(), Found, home(), is_library(), json(), look(), picked() (+2 more)

### Community 177 - "make-audio.ts"
Cohesion: 0.11
Nodes (17): DUPLICATE, encode(), entries, EXT, ff(), FILES, hz(), MAJOR (+9 more)

### Community 178 - "SetLanes.svelte"
Cohesion: 0.12
Nodes (10): edited(), apply(), lowUp(), move(), rulerDown(), seekAt(), setBass(), setFx() (+2 more)

### Community 179 - "GuideLayer.svelte"
Cohesion: 0.10
Nodes (13): isAction(), load(), at, find(), looking, ready, run, size (+5 more)

### Community 180 - "reminders.rs"
Cohesion: 0.24
Nodes (11): at(), day_key(), days_until(), ev(), message(), needs_music(), needs_music_as_the_website_says(), parse_local() (+3 more)

### Community 181 - "ADR 0164: GLUE Home matches the duplicates' fingerprints"
Cohesion: 0.10
Nodes (15): ADR-0120, ADR-0121, Duplicates and the best copy, ADR-0117, ADR-0117, ADR-0164, ADR-0164, ADR-0117 (+7 more)

### Community 182 - "capture.ts"
Cohesion: 0.13
Nodes (16): ADR-0153, ADR-0153, EDGE_ARGS, ADR-0153, End-to-end tests workflow (GitHub Actions), ADR-0153, ADR-0153, clip() (+8 more)

### Community 183 - "homeMode()"
Cohesion: 0.15
Nodes (20): cleanUp(), cleanUpPlan(), cleanDuplicates(), fileLink(), folderHandle(), folderReachable(), homeLibraries(), homeLibraryDir() (+12 more)

### Community 184 - "RelinkView.svelte"
Cohesion: 0.11
Nodes (11): doubtful, askDoubtful, askPlan, chosen, includeDoubtful, limit, matched, pickedShown (+3 more)

### Community 185 - "Query"
Cohesion: 0.28
Nodes (7): Engine<H>, kept_at(), lookup_key(), now(), Query, query_of(), search_url()

### Community 186 - "String"
Cohesion: 0.20
Nodes (5): best_lists(), Engine<H>, groups_path(), Pending, saved_path()

### Community 187 - "sets.rs"
Cohesion: 0.13
Nodes (7): AHEAD_S, BLOCK, Gate, IDLE, KEEP, Sets, SetStream

### Community 188 - "Replay"
Cohesion: 0.19
Nodes (4): entry_of(), pack_text(), Replay, the_sync_does_what_the_website_does()

### Community 189 - "glue-sets/tests/golden.rs"
Cohesion: 0.18
Nodes (9): Case, DIR, File, floats(), mixes_as_the_typescript_does(), Resample, Song, Songs (+1 more)

### Community 190 - "backup.rs"
Cohesion: 0.23
Nodes (11): a_backup_holds_the_profile_and_says_what_it_is(), BACKUP_FORMAT, BACKUP_VERSION, build_backup(), crc32(), create_zip(), created_ms(), dos_time() (+3 more)

### Community 191 - "graph_docs.py"
Cohesion: 0.17
Nodes (9): adr_files(), digest(), finish(), node_id(), link(), prepare(), rel(), stem_id() (+1 more)

### Community 192 - "importActions.ts"
Cohesion: 0.22
Nodes (17): libraryAt(), APPS, importDetected(), importFiles(), importFound(), importSeratoFolder(), importWithHome(), pickSeratoFolder() (+9 more)

### Community 195 - "DevicesSection.svelte"
Cohesion: 0.14
Nodes (16): #each(), ago(), copied, deviceMenu(), left, now, only, openMenu() (+8 more)

### Community 196 - "src/answers.rs"
Cohesion: 0.12
Nodes (8): Devices, HEX, joined(), PENDING, safe_hash(), type_of(), WAVE_WAIT, Lookups

### Community 197 - "automation.rs"
Cohesion: 0.25
Nodes (13): clamp(), controls_at(), Ctl, down(), FLAT, fx_of(), hand_over(), Side (+5 more)

### Community 198 - "smoke-local.ts"
Cohesion: 0.13
Nodes (13): both, got, homeLog, kicked, signalled, stop(), ws, claim() (+5 more)

### Community 199 - "glue-audio/tests/golden.rs"
Cohesion: 0.24
Nodes (10): b64(), check(), check_files(), golden(), lossless_fixtures_match_javascript(), result_json(), root(), same() (+2 more)

### Community 200 - "Session"
Cohesion: 0.24
Nodes (3): Have, Session, Songs

### Community 201 - "src-tauri/src/dupes.rs"
Cohesion: 0.23
Nodes (9): default_duplicates(), duplicates_dir(), free(), move_into(), moves_under_the_folder_name_and_path_and_numbers_clashes(), music_roots(), refuses_paths_that_leave_the_folder_and_folders(), run() (+1 more)

### Community 202 - "library.spec.ts"
Cohesion: 0.12
Nodes (10): homeDisk, errors, fixture(), Got, MUSIC, seed(), test, ADR-0062 (+2 more)

### Community 203 - "decodeAudio()"
Cohesion: 0.14
Nodes (8): decodeAudio(), PROCESSOR, Msg, 0192. Scrub the Prepare deck like vinyl: the track in an AudioWorklet platter, the player taking over on release, Alternatives considered, Consequences, Context, ADR 0192: Scrub the Prepare deck like vinyl: the track in an AudioWorklet platter, the player taking

### Community 205 - "waveform.rs"
Cohesion: 0.18
Nodes (10): biquad(), compute_waveform(), mono_of(), ONSET_LAG, ONSET_N, RATE, scaled(), Waveform (+2 more)

### Community 206 - "crate"
Cohesion: 0.12
Nodes (4): APPS, AT_MOST, DjWatch, MAX_DIRS

### Community 207 - "repair.rs"
Cohesion: 0.35
Nodes (11): Counts, fold_computer(), FoldInput, FoldResult, get(), has_stand_in(), needs_fold(), obj() (+3 more)

### Community 208 - "ADR 0063: DJ libraries are browsed live; playlists come into GLUE on demand and stay linked"
Cohesion: 0.12
Nodes (15): ADR-0063, ADR-0063, ADR-0063, ADR-0063, ADR-0063, ADR-0063, ADR-0063, ADR-0063 (+7 more)

### Community 209 - "compilerOptions"
Cohesion: 0.12
Nodes (16): @tsconfig/svelte/tsconfig.json, compilerOptions, isolatedModules, lib, module, moduleResolution, noFallthroughCasesInSwitch, noImplicitOverride (+8 more)

### Community 210 - "stems"
Cohesion: 0.21
Nodes (3): encodeWav(), stemErrorText(), stems

### Community 211 - "dupeGroups.golden.test.ts"
Cohesion: 0.17
Nodes (14): bestLists(), GroupInput, graded(), input(), lossless(), lossy(), m(), OUT (+6 more)

### Community 212 - "tempo.ts"
Cohesion: 0.18
Nodes (9): Knot, knotsOf(), TempoMap, tempoOf(), FXN, LENGTHS, setLength(), STYLES (+1 more)

### Community 214 - "sync.golden.test.ts"
Cohesion: 0.21
Nodes (16): syncShared(), asDir(), Call, Golden, J(), lapEdit(), memDir(), meta (+8 more)

### Community 215 - "PlayerPanel.svelte"
Cohesion: 0.13
Nodes (14): i(), dropOn, full, fullscreen(), h, played, press(), q (+6 more)

### Community 216 - "djinfo.rs"
Cohesion: 0.33
Nodes (10): app_info(), app_value(), each_sides_change_goes_to_the_other(), FIELDS, glue_and_engine_djs_forms(), glue_info(), info(), InfoMerge (+2 more)

### Community 217 - "tauri-mock.ts"
Cohesion: 0.12
Nodes (12): ADR-0156, ADR-0087, ADR-0156, ADR-0156, ADR-0156, ADR-0156, ADR-0087, ADR-0156 (+4 more)

### Community 218 - "ADR 0139: A socket for the background loads from GLUE Home, and a list that stays put"
Cohesion: 0.13
Nodes (11): ADR-0139, cacheFile(), ADR-0139, ADR-0139, ADR-0139, ADR-0139, 0139. A socket for the background loads from GLUE Home, and a list that stays put, Alternatives considered (+3 more)

### Community 219 - "sound.ts"
Cohesion: 0.25
Nodes (14): curveOf(), fromB64(), lufsOf(), r2(), r3(), SOUND_BANDS, soundProfile(), TIMBRE_LEN (+6 more)

### Community 220 - "discogsBuild.ts"
Cohesion: 0.24
Nodes (12): rng(), BUILD_DEFAULTS, buildDiscogs(), BuildResult, Have, low(), passes(), profileOf() (+4 more)

### Community 221 - "automation.ts"
Cohesion: 0.18
Nodes (14): bassSwapAt(), clamp(), controlsAt(), Ctl, down(), FLAT, handOver(), SILENT (+6 more)

### Community 222 - "Gate"
Cohesion: 0.14
Nodes (9): ADR-0138, Gate, ADR-0138, ADR-0138, 0138. What the user asks for goes first: background requests gated, playing ahead of the analysis, songs read whole, Alternatives considered, Consequences, Context (+1 more)

### Community 223 - "ADR 0113: Profiles are the account's artist aliases; a GLUE folder keeps one library that every alia"
Cohesion: 0.13
Nodes (14): ADR-0113, ADR-0113, ADR-0114, ADR-0113, Profile (artist alias), ADR-0113, ADR-0113, ADR-0113 (+6 more)

### Community 224 - "src-tauri/src/tags.rs"
Cohesion: 0.22
Nodes (5): apply(), FIELDS, fixture(), write_tags(), writes_into_every_format_and_reads_back()

### Community 225 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @crabnebula/tauri-plugin-drag, mediabunny, @mediabunny/mp3-encoder, sql.js, @tauri-apps/api, @tauri-apps/plugin-autostart, @tauri-apps/plugin-deep-link (+7 more)

### Community 226 - "merge3.ts"
Cohesion: 0.23
Nodes (11): isObj(), kind(), merge3(), mergeBoth(), Merged, mergeSequence(), mergeSets(), mergeValue() (+3 more)

### Community 227 - "push()"
Cohesion: 0.21
Nodes (8): Clash, agreedDir(), checkpoint(), push(), State, statePath(), syncedPaths(), SyncResult

### Community 228 - "HomeSocket"
Cohesion: 0.16
Nodes (5): HomeSocket, ADR-0139, Waiting, FakeSocket, ADR-0139

### Community 229 - "EventEditor.svelte"
Cohesion: 0.13
Nodes (14): address, city, date, ends, lineup, name, notes, remindDays (+6 more)

### Community 230 - "summary.rs"
Cohesion: 0.20
Nodes (7): ANALYSIS_VERSION, ENGINE, failed(), iso(), now_iso(), summarize(), VERDICT_VERSION

### Community 231 - ".get()"
Cohesion: 0.26
Nodes (3): IceCache, kept_until_the_relay_ends_or_ten_minutes(), public_servers()

### Community 232 - "incoming.rs"
Cohesion: 0.23
Nodes (6): list(), move_to(), moves_without_overwriting(), safe_name(), with_number(), incoming_part()

### Community 233 - "traktor.rs"
Cohesion: 0.25
Nodes (6): get(), HEAD, MAJOR, nml_path(), parse_traktor_nml(), traktor_key()

### Community 234 - "TempoMap"
Cohesion: 0.32
Nodes (5): Knot, knots_of(), span(), tempo_of(), TempoMap

### Community 235 - "stems.worker.ts"
Cohesion: 0.22
Nodes (13): ADR-0003, STEM_N, STEM_OVERLAP, cancelled, check(), download(), gpuUsable(), init() (+5 more)

### Community 237 - "columns"
Cohesion: 0.21
Nodes (4): columns, Discogs' API: what GLUE uses, as probed, Not seen yet [UNVERIFIED], Seen in the answers (2026-10-31)

### Community 240 - "glue-audio.rs"
Cohesion: 0.22
Nodes (5): AUDIO, b64(), main(), one(), songs()

### Community 243 - "from_snapshot()"
Cohesion: 0.27
Nodes (3): from_snapshot(), SharedCloud, unpack_text()

### Community 245 - "analysis.rs"
Cohesion: 0.21
Nodes (3): ENGINE, read_song(), read_song_playing()

### Community 246 - "activity.rs"
Cohesion: 0.26
Nodes (6): Act, counts_calls_time_and_bytes(), note(), snapshot(), start(), STARTED

### Community 247 - "updates.ts"
Cohesion: 0.15
Nodes (7): Dock, GLUE drag dock page, ADR-0045, @crabnebula/tauri-plugin-drag, @tauri-apps/api, @tauri-apps/plugin-process, @tauri-apps/plugin-updater

### Community 248 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, @playwright/test, svelte, svelte-check, @sveltejs/vite-plugin-svelte, @tauri-apps/cli, @tsconfig/svelte, @types/node (+5 more)

### Community 249 - "stems.svelte.ts"
Cohesion: 0.26
Nodes (11): fmtEta(), LEGACY_MODEL_CACHE, MODEL_CACHE, MODEL_FILE, MODEL_SIZE, MODEL_URL, ORT_URL, STEM_SR (+3 more)

### Community 251 - "import_golden.rs"
Cohesion: 0.20
Nodes (3): iso(), libraries_come_in_as_on_the_website(), root()

### Community 252 - "ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo"
Cohesion: 0.18
Nodes (8): Gluey tour: playlists, Mixing a set (help article), ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo, ADR 0208: Make the song's menu only buttons round the pointer, wherever it was clicked, Bring into view only when none of it shows, ADR 0209: Draw the song's menu as labelled tiles round the pointer; bring a song into view only when, Fixed tile spots round the pointer (SPOT), Sets: a playlist mixed, exported as one file (feature)

### Community 254 - "Downloads (feature, shipped M6)"
Cohesion: 0.17
Nodes (10): Downloading songs (help article), Songs left out, listed with the reason, Byte sources: file, incoming folder over local link, remote 4 MB ranges, DJ-app USB exports (rekordbox, Engine DJ databases) are a separate feature, Downloads (feature, shipped M6), Safe file names for Windows, FAT32 and exFAT, unique per folder, Download panel: progress, waiting state, cancel, report, remoteFiles.pull: fetching from another computer (+2 more)

### Community 257 - "synthetic.ts"
Cohesion: 0.18
Nodes (11): VERDICT_VERSION, FORMATS, GENRES, GRADES, KEYS_CAMELOT, MIXES, rng(), SYL (+3 more)

### Community 258 - "cloud/package.json"
Cohesion: 0.18
Nodes (10): description, devDependencies, wrangler, name, private, scripts, deploy, dev (+2 more)

### Community 259 - "ADR 0091: A device is a computer; signing in only to browse is a session"
Cohesion: 0.18
Nodes (10): ADR-0091, ADR-0091, ADR-0091, ADR-0091, ADR-0091, ADR-0091, ADR-0091, ADR-0091 (+2 more)

### Community 260 - "super"
Cohesion: 0.20
Nodes (5): Admit, Full, Ok, Refused, session_key()

### Community 261 - "parse_rekordbox_xml()"
Cohesion: 0.24
Nodes (3): channel(), HEAD, parse_rekordbox_xml()

### Community 262 - "Songs"
Cohesion: 0.27
Nodes (3): main(), Songs, tone()

### Community 263 - "ADR 0027: Dragging out to other apps uses Chromium's DownloadURL"
Cohesion: 0.20
Nodes (10): ADR-0027, ADR-0054, ADR-0054, ADR-0054, ADR-0054, ADR 0027: Dragging out to other apps uses Chromium's DownloadURL, DownloadURL drag type, Playlist drag as m3u8 (+2 more)

### Community 264 - "serato.ts"
Cohesion: 0.35
Nodes (10): buildSeratoLibrary(), get(), parseSerato(), parseSeratoCrate(), parseSeratoDatabase(), seratoPath(), SField, str() (+2 more)

### Community 265 - "energy.ts"
Cohesion: 0.31
Nodes (8): centroid(), fold(), mikEnergy(), rankIn(), SoundIn, soundSpace, ADR-0197, SoundProfile

### Community 266 - "lossy.rs"
Cohesion: 0.31
Nodes (6): a_damaged_mp3_frame_keeps_the_time(), a_deadline_stops_the_analysis(), alac_is_the_same_as_flac(), fixture(), lossy_files_decode(), run()

### Community 267 - "lossy_golden.rs"
Cohesion: 0.38
Nodes (6): bytes_b64(), FILES, json(), lossy_files_match_the_browser(), root(), same()

### Community 268 - "ui/engine.ts"
Cohesion: 0.27
Nodes (8): HomeConfig, describe(), LibraryInfo, Speed, ADR-0136, collectionKey(), shared(), ADR-0045

### Community 269 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, check, dev, home:dev, home:preview, home:ui, preview (+2 more)

### Community 271 - "patch.test.ts"
Cohesion: 0.44
Nodes (8): cat(), child(), doubleTensor(), lenField(), model(), readFields(), varint(), vfield()

### Community 272 - "0197. Give every song a sound profile: loudness, busyness, timbre and loudness over time"
Cohesion: 0.18
Nodes (8): 0197. Give every song a sound profile: loudness, busyness, timbre and loudness over time, Alternatives considered, Consequences, Context, 0200. Plan a set's hand-overs on phrases, in the set's style, Alternatives considered, Consequences, Context

### Community 273 - "control.rs"
Cohesion: 0.25
Nodes (3): check(), set_deadline(), TOO_LONG

### Community 274 - "jsmath.rs"
Cohesion: 0.42
Nodes (5): grid(), math_within_2_ulp_of_v8(), outputs(), v8(), where_it_differs()

### Community 276 - "platform/homeDisk.ts"
Cohesion: 0.22
Nodes (7): Entry, HomeDown, HomeRoots, join(), ADR-0051, ADR-0135, ADR-0141

### Community 277 - "Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan"
Cohesion: 0.22
Nodes (9): Android, CarPlay, Rust on Apple's devices, Sharing Rust with Swift and Kotlin, Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan, Tauri 2 on iOS and Android, TestFlight, Web views (+1 more)

### Community 278 - "covers_golden.rs"
Cohesion: 0.39
Nodes (4): golden(), names_as_the_website_judges_them(), the_same_keys_kept_files_and_addresses(), the_same_names_and_picks()

### Community 279 - "Arriving"
Cohesion: 0.25
Nodes (3): Arriving, ReadSeek, T

### Community 282 - "patchFloat64()"
Cohesion: 0.39
Nodes (6): ADR-0004, patchFloat64(), fields(), message(), tensor(), varint()

### Community 283 - "Shared sync (snapshot and log in GLUE Cloud)"
Cohesion: 0.25
Nodes (7): ADR-0107, Shared sync (snapshot and log in GLUE Cloud), 0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file, Alternatives considered, Consequences, Context, ADR 0107: The shared sync looks only at the files that changed, and keeps its agreed copies file by 

### Community 284 - "0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once"
Cohesion: 0.29
Nodes (7): ADR-0149, engine(), 0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once, Alternatives considered, Consequences, Context, ADR 0149: GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failur

### Community 285 - "shared.spec.ts"
Cohesion: 0.29
Nodes (6): browserFor(), D, fixture(), MUSIC, seed(), ADR-0106

### Community 286 - "ADR 0103: GLUE Home analyses its computer's songs; the tab takes the results; Stop, Analyse now, and"
Cohesion: 0.25
Nodes (7): ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103

### Community 287 - "tsconfig.test.json"
Cohesion: 0.25
Nodes (7): ./tsconfig.json, compilerOptions, allowImportingTsExtensions, noEmit, types, extends, include

### Community 288 - "0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it"
Cohesion: 0.25
Nodes (7): ADR-0142, ADR-0142, 0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it, Alternatives considered, Consequences, Context, ADR 0142: A row on screen always gets what it asked for: held by its song's id, and asked again when

### Community 291 - "ADR 0143: A sync takes in what it wrote, even when it fails; this computer's GLUE Home is looked for"
Cohesion: 0.25
Nodes (7): ADR-0143, ADR-0143, 0143. A sync takes in what it wrote, even when it fails; this computer's GLUE Home is looked for only with a reason, Alternatives considered, Consequences, Context, ADR 0143: A sync takes in what it wrote, even when it fails; this computer's GLUE Home is looked for

### Community 292 - "EditInfo.svelte"
Cohesion: 0.32
Nodes (7): changed, close(), focus(), lists, save(), suggest(), values

### Community 293 - "homeBundle.test.ts"
Cohesion: 0.29
Nodes (7): FORBIDDEN, FORBIDDEN_PACKAGES, reach(), resolveImport(), ROOT, ADR-0147, ADR-0160

### Community 294 - "Shows & sessions"
Cohesion: 0.25
Nodes (7): 0074. Events: a calendar in GLUE, each event with a folder of playlists, reminders in GLUE and from GLUE Home, Alternatives considered, Consequences, Context, Avoid songs played in recent shows, Events calendar feature, Shows & sessions

### Community 297 - "ADR 0019: Background analysis: browser decoding feeding a pool of analysis workers"
Cohesion: 0.29
Nodes (6): ADR-0023, ADR-0019, ADR-0019, ADR-0019, ADR 0023: Track pages store their full analysis, Stored track details

### Community 298 - "glue-engine"
Cohesion: 0.48
Nodes (7): glue-audio, glue-engine, glue-home, glue-interop, glue-rtc, glue-sets, glue-store

### Community 301 - "PerformanceData row: cues, loops and grid per song"
Cohesion: 0.43
Nodes (7): beatData blob format (grid markers), libdjinterop (reference for the blob encoders), loops blob format, Cue restore into F: (CUE-button cues and pad 1), Cues missing after a pen drive sync (2026-11-27), PerformanceData row: cues, loops and grid per song, quickCues blob format

### Community 302 - "turn.ts"
Cohesion: 0.40
Nodes (5): Ice, ADR-0037, TURN_TTL, turnServers(), usable()

### Community 303 - "default.json"
Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 304 - "0130. The same file on two computers is one song, with a copy on each"
Cohesion: 0.33
Nodes (5): fileName(), 0130. The same file on two computers is one song, with a copy on each, Alternatives considered, Consequences, Context

### Community 306 - "0009. JSON files in the GLUE folder are the store; no database"
Cohesion: 0.33
Nodes (6): 0009. JSON files in the GLUE folder are the store; no database, Alternatives considered, Amendment (2026-09-24, later): saving is per file, Amendment (2026-09-24, M2): interrupted writes, Consequences, Context

### Community 307 - "0140. A song played pauses the analysis's reads, not only its new songs"
Cohesion: 0.33
Nodes (5): 0140. A song played pauses the analysis's reads, not only its new songs, Alternatives considered, Consequences, Context, ADR 0140: A song played pauses the analysis's reads, not only its new songs

### Community 308 - "Help: Devices, accounts and profiles"
Cohesion: 0.60
Nodes (5): Accounts (optional), Clash resolution box, GLUE Cloud, Profiles (artist aliases), Help: Devices, accounts and profiles

### Community 309 - "ADR 0163: One computer never clashes with itself"
Cohesion: 0.40
Nodes (3): A computer never clashes with itself, GLUE Home shows clashes in the tab, Tab sends only what it changed

### Community 311 - "appsignin.spec.ts"
Cohesion: 0.40
Nodes (3): ADR-0211, ADR-0212, user

### Community 312 - "Pri"
Cohesion: 0.40
Nodes (4): Paced, Pri, Analysis, Play

### Community 313 - "Song Page Feature"
Cohesion: 0.40
Nodes (5): Prepare Tab: Beat Grid and Cues, Song Verdict: Quality Assessment, Spectrogram Visualization, Song Page Feature, Stems Separation

### Community 314 - "Prepare help article"
Cohesion: 0.40
Nodes (5): Prepare help article, Beat grid (help), Cues and loops (help), In your DJ apps (help), Scrubbing like vinyl (help)

### Community 315 - "0159. GLUE Home's first run, a GLUE folder always offered, and its window signed in by GLUE Home"
Cohesion: 0.40
Nodes (5): canPickFolders(), 0159. GLUE Home's first run, a GLUE folder always offered, and its window signed in by GLUE Home, Alternatives considered, Consequences, Context

### Community 316 - "0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer"
Cohesion: 0.40
Nodes (4): 0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer, Alternatives considered, Consequences, Context

### Community 317 - "0145. Judge "the same name" one way, in `core/library/names.ts`"
Cohesion: 0.40
Nodes (4): 0145. Judge "the same name" one way, in `core/library/names.ts`, Alternatives considered, Consequences, Context

### Community 318 - "0155. GLUE Home syncs the shared collections in Rust, held to the website's sync"
Cohesion: 0.40
Nodes (4): 0155. GLUE Home syncs the shared collections in Rust, held to the website's sync, Alternatives considered, Consequences, Context

### Community 319 - "0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page"
Cohesion: 0.40
Nodes (4): 0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page, Alternatives considered, Consequences, Context

### Community 320 - "0189. Discogs playlists: vinyl and digital together, kept under Discogs"
Cohesion: 0.40
Nodes (4): 0189. Discogs playlists: vinyl and digital together, kept under Discogs, Alternatives considered, Consequences, Context

### Community 321 - "0190. The Discogs playlist builder: from records or tracks, refined, into a playlist to arrange"
Cohesion: 0.40
Nodes (4): 0190. The Discogs playlist builder: from records or tracks, refined, into a playlist to arrange, Alternatives considered, Consequences, Context

### Community 322 - "0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab"
Cohesion: 0.40
Nodes (4): 0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab, Alternatives considered, Consequences, Context

### Community 323 - "0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs"
Cohesion: 0.40
Nodes (4): 0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs, Alternatives considered, Consequences, Context

### Community 324 - "0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth"
Cohesion: 0.40
Nodes (4): 0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth, Alternatives considered, Consequences, Context

### Community 325 - "0209. Draw the song's menu as labelled tiles round the pointer; bring a song into view only when none of it shows"
Cohesion: 0.40
Nodes (4): 0209. Draw the song's menu as labelled tiles round the pointer; bring a song into view only when none of it shows, Alternatives considered, Consequences, Context

### Community 326 - "Downloads"
Cohesion: 0.40
Nodes (4): Downloads, Now, Open, What it does

### Community 327 - "The details' spectrogram: what it costs, and what would shrink it"
Cohesion: 0.40
Nodes (4): Encodings tried (average per song), The details' spectrogram: what it costs, and what would shrink it, The other way, not taken, What's stored

### Community 329 - "help/discogs.md"
Cohesion: 0.50
Nodes (3): Connecting Discogs, Covers, Your records

### Community 330 - "help/downloads.md"
Cohesion: 0.50
Nodes (3): For a USB drive, What to download, While it downloads

### Community 332 - "0125. A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it can read"
Cohesion: 0.50
Nodes (3): 0125. A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it can read, Consequences, Context

### Community 333 - "Help: Adding music"
Cohesion: 0.67
Nodes (3): tour: adding-music, Help: Adding music, TO BE SORTED: incoming folder for sent songs

## Knowledge Gaps
- **1399 isolated node(s):** `attempts`, `name`, `private`, `description`, `type` (+1394 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2504 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **110 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ADR 0213: GLUE Home streams a set to another device as Opus, rendered only as far as the device lets` connect `SetPlan` to `library.svelte.ts`, `ADR 0214: A set is planned once and kept on every device; GLUE Home draws the waveforms planning nee`, `src/answers.rs`, `rtc.rs`, `Roadmap (milestones and status)`, `remoteFiles.svelte.ts`, `opus.rs`, `remoteFiles`, `GLUE Cloud: accounts, GLUE Home and devices`, `mixer.ts`, `homemode.spec.ts`, `sets.rs`, `ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo`, `glue-rtc/src/lib.rs`, `Gate`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Why does `GLUE vault index` connect `GLUE vault index` to `ADR 0036: Optional accounts and a small free cloud service (Cloudflare) for devices and signaling`, `Roadmap (milestones and status)`, `ADR 0027: Dragging out to other apps uses Chromium's DownloadURL`, `ADR 0154: The analysis queue in GLUE Home's engine, in Rust`, `admin.ts`, `remoteFiles.svelte.ts`, `ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)`, `app.svelte.ts`, `Automatic playlists (feature)`, `ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device`, `GLUE Cloud: accounts, GLUE Home and devices`, `Playlists, folders & smart lists`, `0197. Give every song a sound profile: loudness, busyness, timbre and loudness over time`, `golden.test.ts`, `collection.ts`, `mixer.ts`, `Shared sync (snapshot and log in GLUE Cloud)`, `0149. GLUE Home analyses DSD as its 88.2 kHz PCM conversion, and retries the JavaScript's failures once`, `djLibraries.ts`, `store.golden.test.ts`, `nowPlaying.svelte.ts`, `ADR 0094: One shared collection in GLUE Cloud, the same on every device`, `onScreen.test.ts`, `0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it`, `ADR 0143: A sync takes in what it wrote, even when it fails; this computer's GLUE Home is looked for`, `ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad`, `CLAUDE.md: GLUE project rules`, `ADR 0065: Live sync of DJ libraries is GLUE Home's; in the browser alone, Refresh`, `ADR 0019: Background analysis: browser decoding feeding a pool of analysis workers`, `Shows & sessions`, `events.ts`, `shared.svelte.ts`, `ADR 0170: Engine DJ kept in step both ways: cues, loops and the beat grid`, `0130. The same file on two computers is one song, with a copy on each`, `ADR 0044: GLUE Home is a Tauri tray app; the website sends songs to it over WebRTC`, `0140. A song played pauses the analysis's reads, not only its new songs`, `home.spec.ts`, `ADR 0164: GLUE Home matches the duplicates' fingerprints`, `ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address`, `Background analysis`, `0137. This computer's browser is never a remote session, and isn't counted; the direct link isn't dropped on one slow answer`, `0145. Judge "the same name" one way, in `core/library/names.ts``, `0155. GLUE Home syncs the shared collections in Rust, held to the website's sync`, `0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page`, `0189. Discogs playlists: vinyl and digital together, kept under Discogs`, `0190. The Discogs playlist builder: from records or tracks, refined, into a playlist to arrange`, `0204. GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to the tab`, `0205. Bring the incoming song in on its drop; let the bass be cut or opened over part of a song; select several songs`, `0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth`, `0209. Draw the song's menu as labelled tiles round the pointer; bring a song into view only when none of it shows`, `decodeAudio()`, `ADR 0046: GLUE Home keeps and shares the analyses; TO BE SORTED lists its incoming folder`, `0125. A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it can read`, `features/discogs.md`, `dupeGroups.golden.test.ts`, `lib/perf.ts`, `phone.spec.ts`, `ADR 0187: The Discogs collection: read by GLUE Home, kept in the profile, matched on the page`, `ADR 0139: A socket for the background loads from GLUE Home, and a list that stays put`, `flac.ts`, `List`, `Gate`, `zip.ts`, `collections.ts`, `perf.spec.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Why does `ADR 0214: A set is planned once and kept on every device; GLUE Home draws the waveforms planning nee` connect `ADR 0214: A set is planned once and kept on every device; GLUE Home draws the waveforms planning nee` to `library.svelte.ts`, `ADR 0094: One shared collection in GLUE Cloud, the same on every device`, `SetPlan`, `Roadmap (milestones and status)`, `set.svelte.ts`, `waveform.rs`, `remoteFiles`, `golden.test.ts`, `ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address`, `ADR 0199: A set is a playlist laid out on one beat clock, mixed by one engine for the preview and th`, `ADR 0207: Trim the song's menu to fixed, labelled places; follow the playhead only until the user lo`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **What connects `attempts`, `name`, `private` to the rest of the system?**
  _1399 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `library.svelte.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03576751117734724 - nodes in this community are weakly interconnected._
- **Should `glue-interop/src/sync.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.0548790658882402 - nodes in this community are weakly interconnected._
- **Should `trackMenu.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.037886510363574585 - nodes in this community are weakly interconnected._