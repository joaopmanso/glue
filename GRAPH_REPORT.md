# Graph Report - glue  (2026-12-05)

## Corpus Check
- 1011 files · ~900,583 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 9170 nodes · 22809 edges · 392 communities (295 shown, 97 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 953 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- glue-engine/src/sync.rs
- collection.ts
- enginedb.rs
- queue.rs
- merge.ts
- set.svelte.ts
- Host
- account.svelte.ts
- app.svelte.ts
- .answer()
- parse.rs
- importActions.ts
- glue-interop/src/sync.rs
- store/types.ts
- guide.svelte.ts
- player.svelte.ts
- core/types.ts
- trackMenu.ts
- sets.rs
- parse.ts
- interop/types.ts
- lib
- LibraryView.svelte
- backup.ts
- library.svelte.ts
- service.rs
- AnalysisSummary
- remoteFiles.svelte.ts
- tests/engine.rs
- covers.svelte.ts
- Playlists, folders & smart lists
- stems.svelte.ts
- Store<D>
- view.svelte.ts
- Player
- H
- nowPlaying.svelte.ts
- api.ts
- glue-engine/src/tags.rs
- @playwright/test
- main.rs
- shared/engine.ts
- shared.ts
- library.spec.ts
- Track
- ADR 0204: GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to 
- glue-interop/src/types.rs
- events.ts
- tests/room.rs
- Roadmap: milestones and their status
- folders.ts
- rekordbox_out.rs
- shared.svelte.ts
- TrackTable.svelte
- crypto.ts
- covers.rs
- library.rs
- read_json()
- drag.svelte.ts
- verdict.ts
- duplicates.ts
- DuplicatesView.svelte
- localHome.svelte.ts
- protocol.rs
- local.rs
- Phone app feature (remote and offline)
- platform/index.ts
- Store
- dupes.svelte.ts
- Vault README: index and conventions
- Sets: a playlist mixed, exported as one file
- engineClient
- rtc.rs
- Engine<H>
- .serve()
- verdict.rs
- dsp.rs
- Library
- GLUE Cloud: accounts, GLUE Home and devices
- signal.ts
- store.golden.test.ts
- admin.ts
- fingerprint.ts
- dj.rs
- parse_engine_db()
- edits.ts
- fakeHome.ts
- text()
- tests/discogs.rs
- merge.rs
- Disk
- lib/perf.ts
- tauri.conf.json
- package.json
- homeHandover.ts
- glue-audio/src/types.rs
- djdrive.rs
- App
- RelinkView.svelte
- users
- analyze.rs
- djedit.rs
- 0009-json-files-store.md
- ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)
- ADR 0170: Engine DJ kept in step both ways: cues, loops and the beat grid
- discogsBuild.svelte.ts
- ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs 
- tests/answers.rs
- files.rs
- sync.golden.test.ts
- disk.rs
- auto.svelte.ts
- Welcome.svelte
- Mixer
- .song()
- project.rs
- ADR 0182: Engine DJ's playlists written as Engine DJ writes them: its Collection, then each drive's 
- src/discogs.rs
- glue-engine/src/dupes.rs
- bridge.ts
- homemode.spec.ts
- ref_node_path
- player
- analyse()
- dsd.rs
- route.svelte.ts
- serde_json
- src/room.rs
- Pv
- traktor.rs
- ADR 0189: Discogs playlists: vinyl and digital together, kept under Discogs
- make-audio.ts
- DiscogsView.svelte
- interop.golden.test.ts
- ADR 0094: One shared collection in GLUE Cloud, the same on every device
- flac.rs
- verify.rs
- dock.svelte.ts
- ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device
- discogsMatch.ts
- engine.svelte.ts
- sets.test.ts
- String
- Engine
- names.rs
- parse_serato_database()
- ws.rs
- src-tauri/src/engine.rs
- covers
- fingerprints.ts
- js.rs
- glue-sets/src/types.rs
- tidy.rs
- flac.ts
- sets
- Socket
- merge3.rs
- ref_node_url
- ADR 0197: Give every song a sound profile: loudness, busyness, timbre and loudness over time
- covers.golden.test.ts
- ADR 0192: Scrub the Prepare deck like vinyl: the track in an AudioWorklet platter, the player taking
- glue-rtc/src/lib.rs
- downloads.svelte.ts
- xml.rs
- ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad
- Automatic playlists (feature)
- Mixer
- js_keys()
- ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address
- dock.rs
- window.rs
- SetLanes.svelte
- SetPlan
- DevicesSection.svelte
- themes.svelte.ts
- lossy_golden.rs
- backup.rs
- src-tauri/src/dupes.rs
- plan.ts
- capture.ts
- ADR 0147: GLUE Home analyses natively, in Rust
- graph_docs.py
- Settings.svelte
- ADR 0109: "Not analysed" means one thing everywhere; failures that pass are retried, never kept
- merge3.ts
- incoming.svelte.ts
- auto
- HomeDir
- automation.rs
- smoke-local.ts
- ADR 0096: Move merged collections into the shared one, one computer at a time
- fingerprint.rs
- enginePerf.ts
- types
- glue-audio/tests/golden.rs
- repair.rs
- web.rs
- ADR 0196: GLUE's playlists reach Engine DJ through a library of GLUE's own, shown as a drive
- compilerOptions
- zip.ts
- automation.ts
- thumbs
- import_golden.rs
- djinfo.rs
- ADR 0202: A set's length asked for, songs layered on 3 decks, and the timeline's gestures
- perf.spec.ts
- discogsBuild.ts
- dupeGroups.golden.test.ts
- prepare
- homeMode()
- PhoneSongs.svelte
- js
- ADR 0186: Discogs covers, with the user's token
- ADR 0150: GLUE Home's connections to other devices are Rust's
- dependencies
- sound.ts
- ZipWriter
- guide
- HomeSocket
- ADR 0185: The cache of songs that left is tidied
- IceCache
- incoming.rs
- TempoMap
- FakeHome
- Playlists, tags and the builder (help article)
- scratch
- HomeDisk
- glue-audio.rs
- .computers_here()
- ADR 0133: A session per device with GLUE Home: opened at sign-in, kept alive, limited, and told what
- analysis.rs
- activity.rs
- devDependencies
- discogs
- Profiles
- sound.rs
- ADR 0179: Engine DJ's own playlists, and its songs' info, edited from GLUE
- discogsBuild
- Downloads (feature, shipped M6)
- ADR 0129: Refresh the code map's docs in every session that changes them, without the skill; browse 
- cloud/package.json
- super
- anywhere.svelte.ts
- ADR 0125: A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it ca
- ui/engine.ts
- .start()
- ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer
- ADR 0104: GLUE Home is the library's engine; the website on its computer is its screen
- scripts
- energy.ts
- dragout.ts
- ADR 0139: A socket for the background loads from GLUE Home, and a list that stays put
- .send()
- platform/homeDisk.ts
- HomeFile
- covers_golden.rs
- control.rs
- ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules
- jsmath.rs
- graph.mjs
- Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan
- glue-interop/tests/golden.rs
- Handler<H>
- ADR 0078: On a narrow screen, show the library as a phone app
- ADR 0103: GLUE Home analyses its computer's songs; the tab takes the results; Stop, Analyse now, and
- tsconfig.test.json
- EditInfo.svelte
- room.test.ts
- Vision
- .join()
- 0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file
- glue-engine
- download.test.ts
- metronome
- tabs
- PerformanceData row: cues, loops and grid per song
- PageSocket
- default.json
- downloads
- 0140. A song played pauses the analysis's reads, not only its new songs
- Help: Devices, accounts and profiles
- ADR 0163: One computer never clashes with itself
- decode_song.rs
- Pri
- Song Page Feature
- Help: Getting started
- 0159. GLUE Home's first run, a GLUE folder always offered, and its window signed in by GLUE Home
- 0128. Build the code map on GitHub for every push, and use it by fixed rules
- 0129. Refresh the code map's docs in every session that changes them, without the skill; browse it on the site
- 0131. What rows on screen need from another computer is asked for until it's answered
- 0135. Analysis around network folders: their songs take turns, GLUE Home reads tags in batches, one "left" count
- 0136. Analysis limits are the user's to set, with the speed shown and a suggestion from it
- 0141. Songs played get their own port, and a file read looks up only its own folder
- 0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it
- 0144. FLAC decoded by GLUE itself; a big song gets the time it needs; a song given up on says so
- 0145. Judge "the same name" one way, in `core/library/names.ts`
- 0151. GLUE opens in GLUE Home's own window, showing the live site
- 0153. GLUE Home's library engine in Rust, tested end to end against the real one
- 0154. The analysis queue in GLUE Home's engine, in Rust
- 0155. GLUE Home syncs the shared collections in Rust, held to the website's sync
- 0160. GLUE Home's service in its engine: the hidden page removed
- 0161. Never write a computer's own form into a shared collection; give a record without copies its writer's copy
- 0164. GLUE Home matches the duplicates' fingerprints
- 0175. Back from the background, the room and the sessions are made again at once
- 0183. Keep Engine DJ's folders as Engine DJ keeps them
- 0186. Discogs covers, with the user's token
- 0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page
- 0188. Discogs records matched track by track, and by hand on the songs
- 0197. Give every song a sound profile: loudness, busyness, timbre and loudness over time
- 0200. Plan a set's hand-overs on phrases, in the set's style
- Downloads
- The details' spectrogram: what it costs, and what would shrink it
- Pending
- help/discogs.md
- help/downloads.md
- Help: Adding music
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
1. `Vault README: index and conventions` - 181 edges
2. `Track` - 123 edges
3. `vitest` - 75 edges
4. `GLUE Cloud: accounts, GLUE Home and devices` - 72 edges
5. `text()` - 67 edges
6. `Roadmap: milestones and their status` - 62 edges
7. `CollectionStore` - 61 edges
8. `handle()` - 56 edges
9. `account` - 51 edges
10. `writePref()` - 46 edges

## Surprising Connections (you probably didn't know these)
- `ADR 0205: Bring the incoming song in on its drop; let the bass be cut or opened over part of a song;` --references--> `on`  [INFERRED]
  vault/adr/0205-hand-overs-on-the-drop-and-the-bass-by-hand.md → src/ui/library/FilterList.svelte
- `Alternatives considered` --references--> `Source`  [INFERRED]
  vault/adr/0187-discogs-collection-read-by-glue-home.md → src/store/types.ts
- `Context` --references--> `HomeDir`  [INFERRED]
  vault/adr/0125-dropped-songs-placed-by-glue-home.md → src/platform/homeDisk.ts
- `Consequences` --references--> `Retries`  [INFERRED]
  vault/adr/0131-rows-on-screen-ask-until-answered.md → src/lib/onScreen.ts
- `Context` --references--> `applyScan()`  [INFERRED]
  vault/adr/0130-same-file-on-two-computers-is-one-song.md → src/store/merge.ts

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
- **Phone sign-in through Safari (ADR 0211)** — safari_sign_in_flow, app_secret_challenge, glueapp_scheme, glue_cloud_app_routes [EXTRACTED 1.00]
- **GLUE's playlists reach Engine DJ through the rekordbox XML** — vault_adr_0195_glues_playlists_reach_engine_dj_as_a_rekordbox_xml_decision, src_help_playlists_keep_in_engine_dj, vault_features_exports_feature, src_help_dj_libraries_article [EXTRACTED 1.00]
- **Layering on 3 decks: length, layering and hand-over style** — sets_length_asked_for, sets_layering_on_three_decks, sets_layer_handover_style [EXTRACTED 1.00]
- **Timeline gestures: select, move, zoom, seek** — sets_timeline_gestures, sets_handover_chip_box, src_ui_sets_setlanes_svelte [EXTRACTED 1.00]
- **A DJ app's playlists: kept in its DJ collection, imported, or GLUE's own** — vault_adr_0178_dj_playlists_stay_in_the_dj_collection_decision, vault_adr_0179_engine_dj_edited_in_the_dj_collection_decision, vault_adr_0180_glues_playlists_in_engine_djs_glue_folder_decision [EXTRACTED 1.00]
- **Where an Engine DJ playlist write lands: the Collection, then each drive's copy** — vault_adr_0181_engine_dj_libraries_made_where_a_drive_has_none_decision, vault_adr_0182_engine_dj_collection_and_its_drive_copies_decision, vault_adr_0179_engine_dj_edited_in_the_dj_collection_decision [EXTRACTED 1.00]
- **Streamed song start: piece stream, reconnect after background, console timing** — vault_adr_0174_songs_stream_as_they_arrive_decision, vault_adr_0175_back_from_the_background_connected_at_once_decision, vault_adr_0176_a_songs_start_timing_in_the_console_only_decision [EXTRACTED 1.00]
- **One analysis pipeline: folder listing, tag reading, and song analysis** — folder_listing_concept, tag_reading_concept [EXTRACTED 1.00]
- **Player bar and queue UI system** — full_player_bar_ui, queue_system, visualiser_feature [EXTRACTED 1.00]
- **Export: a song is read from the page as the mix reaches it, mixed in the worker, written to the file as it goes** — src_lib_sets_export_svelte, src_workers_mixdown_worker, src_core_sets_mixer [EXTRACTED 1.00]
- **A set: planned on phrases, rendered by one engine, exported as a file** — vault_adr_0200_planning_a_set_on_phrases_decision, vault_adr_0199_a_set_is_a_playlist_mixed_by_one_engine_decision, src_core_sets_plan, src_core_sets_mixer, src_workers_mixdown_worker, src_lib_sets_export_svelte [EXTRACTED 1.00]
- **The set menu's decisions, 0206 to 0209** — vault_adr_0206_a_sets_page_one_menu_a_pinned_timeline_decision, vault_adr_0207_a_set_menu_trimmed_and_follow_mode_decision, vault_adr_0208_the_set_menu_is_only_buttons_at_the_pointer_decision, vault_adr_0209_the_set_menu_as_labelled_tiles_decision [EXTRACTED 1.00]
- **A set's planning, mixing and hand-overs, 0199 to 0204** — vault_adr_0199_a_set_is_a_playlist_mixed_by_one_engine_decision, vault_adr_0200_planning_a_set_on_phrases_decision, vault_adr_0201_a_set_shaped_by_hand_and_heard_live_decision, vault_adr_0202_a_sets_length_layering_and_timeline_gestures_decision, vault_adr_0203_whose_bass_plays_in_a_hand_over_decision, vault_adr_0204_glue_home_mixes_the_set_decision [EXTRACTED 1.00]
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
- **Integrated imported records into library with visual representation** — imported_record_matching_mechanism, waveform_thumbnails_mechanism, src_store_merge, src_core_library_thumb [INFERRED 0.85]
- **Following the playhead, off once the user looks elsewhere, on again by Play's crosshair** — vault_adr_0207_follow_playhead_until_user_looks, vault_features_sets_sets_a_playlist_mixed_exported_as_one_file [INFERRED 0.85]
- **The song's menu: fixed places, opened by a click on the song or its bass strip** — vault_adr_0207_fixed_labelled_menu_places, vault_adr_0207_bass_strip_click_opens_menu, vault_adr_0207_press_grab_450ms [INFERRED 0.85]
- **Spectrogram cache storage decision flow** — vault_research_spectrogram_size_spectrogram_storage, vault_research_spectrogram_size_encodings_tried, vault_research_spectrogram_size_compute_on_open_not_taken, vault_research_spectrogram_size_leave_as_is [INFERRED 0.85]
- **Network folder analysis optimization** — unified_progress_count_concept, network_folder_song_queuing_mechanism, tag_batch_reading_mechanism [INFERRED 0.95]
- **On-screen data loading and retry flow** — on_screen_helper_concept, retries_mechanism_concept, remote_data_fetch_concept [INFERRED 0.95]
- **Playback performance: separate port and folder-scoped lookups** — play_port_mechanism, folder_lookup_optimization_mechanism [INFERRED 0.95]

## Communities (392 total, 97 thin omitted)

### Community 0 - "glue-engine/src/sync.rs"
Cohesion: 0.05
Nodes (46): Engine<H>, HttpCloud<'_, H>, own_devices(), send_counts(), agreed_dir(), apply_change(), base(), checkpoint() (+38 more)

### Community 1 - "collection.ts"
Cohesion: 0.05
Nodes (58): vitest, Here, autoBackup(), jsonFiles(), Shard, ADR-0161, DamagedFile, Dir (+50 more)

### Community 2 - "enginedb.rs"
Cohesion: 0.05
Nodes (58): ancestors(), depth(), Engine<H>, holds(), insert_with_id(), l(), tree_at(), uuid_of() (+50 more)

### Community 3 - "queue.rs"
Cohesion: 0.06
Nodes (41): after_analysis(), ANALYSIS_VERSION, at(), cores(), differ(), Engine<H>, failed_before(), gave_up() (+33 more)

### Community 4 - "merge.ts"
Cohesion: 0.04
Nodes (71): ADR-0152, ADR-0169, GLUE Home build and release workflow (home.yml), baseName(), normPath(), FileEntry, Linkable, matchTracks() (+63 more)

### Community 5 - "set.svelte.ts"
Cohesion: 0.04
Nodes (79): ADR-0052, analyzeMusic(), decimate(), onsetEnvelope(), beatGrid(), beatsBetween(), biquad(), computeWaveform() (+71 more)

### Community 6 - "Host"
Cohesion: 0.06
Nodes (9): changed_over(), command(), Engine<H>, get(), Host, iso(), Job, key() (+1 more)

### Community 7 - "account.svelte.ts"
Cohesion: 0.04
Nodes (36): ADR-0211, ADR-0210, ADR-0151, ADR-0175, ADR-0151, passwordKey(), account, API_BASE (+28 more)

### Community 8 - "app.svelte.ts"
Cohesion: 0.05
Nodes (63): Background analysis worker pool, GLUE Home native analysis engine (glue-audio), ADR-0023, ADR-0024, ADR-0060, ADR-0060, ADR-0060, ADR-0019 (+55 more)

### Community 9 - ".answer()"
Cohesion: 0.05
Nodes (30): analyse_into(), key(), now_iso(), on_own_thread(), read_whole(), time_for(), wave_of(), Answer (+22 more)

### Community 10 - "parse.rs"
Cohesion: 0.08
Nodes (44): decode(), Decoded, keep_range(), mp4_edit(), push(), AAC_SR, add_tag(), apply_stream_info() (+36 more)

### Community 11 - "importActions.ts"
Cohesion: 0.04
Nodes (67): ADR-0065, ADR-0063, ADR-0065, ADR-0063, ADR-0063, Detected, Entries, findLibraries() (+59 more)

### Community 12 - "glue-interop/src/sync.rs"
Cohesion: 0.08
Nodes (51): a_grid_written_reads_back_the_same(), argb(), beat_data(), encode_grid(), encode_hot(), encode_loops(), Hot, hot_slots() (+43 more)

### Community 13 - "store/types.ts"
Cohesion: 0.04
Nodes (51): ADR-0062, djValues, listsByTrack(), ADR-0059, ListEntry, listTree, ADR-0062, describeRemoval() (+43 more)

### Community 14 - "guide.svelte.ts"
Cohesion: 0.05
Nodes (52): ADR-0126, ADR-0126, Article, esc(), inline(), parseArticle(), renderMarkdown(), safeHref() (+44 more)

### Community 15 - "player.svelte.ts"
Cohesion: 0.06
Nodes (38): fmtDb(), fmtKHz(), fmtTime(), freqLabel(), niceStep(), niceTimeStep(), Verdict, Grid (+30 more)

### Community 16 - "core/types.ts"
Cohesion: 0.06
Nodes (61): ADR-0006, analyzeSamples(), FrameReader, makePcmReader(), monoOf(), runJob(), synthDemo(), gauss() (+53 more)

### Community 17 - "trackMenu.ts"
Cohesion: 0.06
Nodes (50): ADR-0067, absolutePath(), filterMenu(), shownFilters(), titleOf(), ADR-0067, whatsThis(), MenuAction (+42 more)

### Community 18 - "sets.rs"
Cohesion: 0.06
Nodes (23): AHEAD_S, BLOCK, Engine<H>, Have, IDLE, KEEP, Session, Sets (+15 more)

### Community 19 - "parse.ts"
Cohesion: 0.07
Nodes (55): FNS, GRIDS, KeepInput, keepRange(), mp4Edit(), CLUES, scanClues(), AAC_SR (+47 more)

### Community 20 - "interop/types.ts"
Cohesion: 0.09
Nodes (57): sql.js, isAppleLibrary(), parseAppleLibrary(), plistValue(), PV, cols(), combineEngine(), engineKey() (+49 more)

### Community 21 - "lib"
Cohesion: 0.06
Nodes (52): @mediabunny/mp3-encoder, pcm24(), wavHeader(), Pcm, Sources, ADR-0199, framer(), MIX_RATE (+44 more)

### Community 22 - "LibraryView.svelte"
Cohesion: 0.04
Nodes (26): threejs-visualisers, AppState, OverviewPrefs, output, OutputDevice, ADR-0068, writePref(), LibView (+18 more)

### Community 23 - "backup.ts"
Cohesion: 0.05
Nodes (38): ADR-0113, ADR-0113, ADR-0113, ZipEntry, ADR-0113, glueFolder, ADR-0051, ADR-0108 (+30 more)

### Community 24 - "library.svelte.ts"
Cohesion: 0.04
Nodes (34): dropIntoLibrary(), hasFiles(), needing, onDrop(), pick(), part(), analysis, collections (+26 more)

### Community 25 - "service.rs"
Cohesion: 0.07
Nodes (24): at(), day_key(), days_until(), ev(), message(), needs_music(), needs_music_as_the_website_says(), parse_local() (+16 more)

### Community 26 - "AnalysisSummary"
Cohesion: 0.07
Nodes (54): ADR-0108, ADR-0108, ADR-0108, ADR-0108, GroupInput, adopt(), Adopted, empty() (+46 more)

### Community 27 - "remoteFiles.svelte.ts"
Cohesion: 0.06
Nodes (54): ADR-0132, Conn, MockHome, putKeys(), rtc(), sendFile(), serve(), tell() (+46 more)

### Community 28 - "tests/engine.rs"
Cohesion: 0.09
Nodes (40): a_collection_deleted_from_the_account_is_backed_up_and_put_away(), a_collection_is_tidied_when_it_opens(), a_job_removes_songs_and_their_copies(), a_shared_collection_is_put_right_once_with_a_backup(), a_song_that_cant_go_to_engine_dj_stays_in_glues_playlist_and_says_why(), an_analysis_running_while_its_tags_are_written_takes_the_new_date(), an_edit_is_saved_and_told(), C (+32 more)

### Community 29 - "covers.svelte.ts"
Cohesion: 0.04
Nodes (48): ADR-0086, ADR-0072, ADR-0082, ADR-0086, OnScreen and Retries, mediabunny, ADR-0082, ADR-0086 (+40 more)

### Community 30 - "Playlists, folders & smart lists"
Cohesion: 0.05
Nodes (53): ADR-0178, ADR-0180, Engine DJ backup strategy, crates/glue-interop, Playlist Order Sync, Engine DJ Songs Relinking, ADR-0171, ADR-0180 (+45 more)

### Community 31 - "stems.svelte.ts"
Cohesion: 0.06
Nodes (41): ADR-0003, ADR-0004, fmtEta(), encodeWav(), LEGACY_MODEL_CACHE, MODEL_CACHE, MODEL_FILE, MODEL_SIZE (+33 more)

### Community 32 - "Store<D>"
Cohesion: 0.11
Nodes (15): collection_here(), BinEntry, get(), id_of(), LoadOpts, migrate(), num(), OUTDATED (+7 more)

### Community 33 - "view.svelte.ts"
Cohesion: 0.06
Nodes (41): KeyNotation, Facet, FacetItem, facetItems(), facetKey(), FACETS, facetValue(), inFacet() (+33 more)

### Community 34 - "Player"
Cohesion: 0.04
Nodes (51): AIFF format handling, Audio element management, Deferred track page loading, ADR-0076, ADR-0076, ADR-0088, ADR-0174, GLUE Home song port (+43 more)

### Community 35 - "H"
Cohesion: 0.09
Nodes (6): call(), H, main(), PagePeers, say(), State

### Community 36 - "nowPlaying.svelte.ts"
Cohesion: 0.07
Nodes (31): Full player bar, facetInfo(), advance(), back(), clear(), dequeue(), EMPTY_QUEUE, enqueue() (+23 more)

### Community 37 - "api.ts"
Cohesion: 0.14
Nodes (43): ACCESS_TTL, appCode(), appSignIn(), attach(), authed(), bad(), browserSession(), claim() (+35 more)

### Community 38 - "glue-engine/src/tags.rs"
Cohesion: 0.06
Nodes (22): Cover, cover_of(), from_image(), jpeg(), LARGE, picture(), picture_from(), SMALL (+14 more)

### Community 39 - "@playwright/test"
Cohesion: 0.06
Nodes (32): errors, ADR-0211, user, test, test, texts(), ADR-0108, launch() (+24 more)

### Community 40 - "main.rs"
Cohesion: 0.10
Nodes (37): File read folder lookup: resolve each folder only once, remember for 10 min, a_folder_is_looked_up_once(), activity_now(), allowed(), cache_path(), cache_put(), cfg_str(), CONFIG (+29 more)

### Community 41 - "shared/engine.ts"
Cohesion: 0.09
Nodes (37): hex(), Clash, merge3(), setAt(), agreedDir(), applyChange(), base(), checkpoint() (+29 more)

### Community 42 - "shared.ts"
Cohesion: 0.07
Nodes (49): Access, MAX_BUNDLE, MAX_BUNDLE_PATHS, MAX_BYTES, MAX_FILE, SyncError, Alias, color() (+41 more)

### Community 43 - "library.spec.ts"
Cohesion: 0.05
Nodes (36): test, ADR-0156, ADR-0158, ADR-0154, ADR-0156, ADR-0158, ADR-0156, LIBRARY (+28 more)

### Community 44 - "Track"
Cohesion: 0.09
Nodes (12): incomingKey(), dock, Payload, companionOf(), companionOnline(), remoteFiles, Track, Context (+4 more)

### Community 45 - "ADR 0204: GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to "
Cohesion: 0.05
Nodes (34): CLAUDE.md: GLUE project rules, legacy/index.html, GLUE README, Speklone, HT-Demucs stem separation on WebGPU, Biquad, Echo, Isolator (+26 more)

### Community 46 - "glue-interop/src/types.rs"
Cohesion: 0.08
Nodes (26): parse_library_files(), parse_m3u(), array_index(), base_name(), collate(), CuePoint, decode_uri_component(), EngineSet (+18 more)

### Community 47 - "events.ts"
Cohesion: 0.08
Nodes (29): ADR-0074, ADR-0074, ADR-0074, blankEvent(), daysUntil(), eventDay(), EventStatus, folderName() (+21 more)

### Community 48 - "tests/room.rs"
Cohesion: 0.09
Nodes (16): a_silent_room_is_connected_again(), a_start_overtaken_by_stop_says_nothing(), Calls, FakePeers, FakeSocket, full_refused_and_the_same_tab_replaces_its_own(), H, offer() (+8 more)

### Community 49 - "Roadmap: milestones and their status"
Cohesion: 0.04
Nodes (39): 0169. The main DJ library, Alternatives considered, Consequences, Context, 0171. Engine DJ's playlists kept in step both ways, Alternatives considered, Consequences, Context (+31 more)

### Community 50 - "folders.ts"
Cohesion: 0.07
Nodes (39): analysisState, afterAnalysis(), analysed, needsAnalysis(), Entries, findFile(), scanFolder(), ScannedFile (+31 more)

### Community 51 - "rekordbox_out.rs"
Cohesion: 0.09
Nodes (25): sig(), Engine<H>, file_here(), num(), parent_id(), song(), XmlState, esc() (+17 more)

### Community 52 - "shared.svelte.ts"
Cohesion: 0.09
Nodes (22): ADR-0112, ADR-0112, ADR-0101, Counts, countsOf(), holdsMusic(), sendCounts(), ADR-0112 (+14 more)

### Community 53 - "TrackTable.svelte"
Cohesion: 0.05
Nodes (30): isAction(), load(), find(), i(), tick(), keep(), dropOn, full (+22 more)

### Community 54 - "crypto.ts"
Cohesion: 0.07
Nodes (41): Deps, Env, ADR-0036, ADR-0081, b64url(), enc, GoogleClaims, googleKeys() (+33 more)

### Community 55 - "covers.rs"
Cohesion: 0.10
Nodes (26): ART_SIZE, ARTISTS, enc(), Engine<H>, GAP, js_len(), kept_at(), lookup_key() (+18 more)

### Community 56 - "library.rs"
Cohesion: 0.11
Nodes (16): away(), Engine<H>, exists(), HEX, INCOMING_ROOT, is_away(), join(), Known (+8 more)

### Community 57 - "read_json()"
Cohesion: 0.12
Nodes (10): Dir, FsDir, MemDir, read_json(), ReadError, Damaged, Io, temp_for() (+2 more)

### Community 58 - "drag.svelte.ts"
Cohesion: 0.07
Nodes (23): ADR-0049, djEntries(), djEntryOf(), glueSong(), ADR-0179, ColDef, ColKey, columns (+15 more)

### Community 59 - "verdict.ts"
Cohesion: 0.08
Nodes (39): ADR-0119, computeSpectrum(), FFT, makeFFT(), article(), beyondWall(), classify(), declaredLabel() (+31 more)

### Community 60 - "duplicates.ts"
Cohesion: 0.11
Nodes (38): ADR-0120, certainty(), concerns(), Copy, GRADE, MIN_OVERLAP_SEC, nameGroups(), nameKey() (+30 more)

### Community 61 - "DuplicatesView.svelte"
Cohesion: 0.06
Nodes (33): camelotNum(), fifthsPos(), harmonicNeighbours(), keyAt(), keyLabel(), MAJOR_NAMES, MINOR_NAMES, shortMusical() (+25 more)

### Community 62 - "localHome.svelte.ts"
Cohesion: 0.08
Nodes (26): attachHere(), homeOs, connect(), discover(), hello(), homeSocket, localHome, LocalLink (+18 more)

### Community 63 - "protocol.rs"
Cohesion: 0.07
Nodes (9): ReadSeek, T, a_device_asks_and_sends(), Client, H, Mem, next_text(), Sink (+1 more)

### Community 64 - "local.rs"
Cohesion: 0.08
Nodes (27): an_analysis_read_waits_while_a_song_plays_then_goes_on(), answer(), busy_for_test(), BUSY_UNTIL, decode(), EDITS, FOREGROUND_AT, handle() (+19 more)

### Community 65 - "Phone app feature (remote and offline)"
Cohesion: 0.06
Nodes (41): App secret and SHA-256 challenge, CarPlay draws only Apple's templates and needs an Apple entitlement, ADR-0077, .github/workflows/mobile.yml, Songs stream from GLUE Home by byte range, glue-mobile core (Rust, UniFFI), GLUE Probe (SwiftUI test app, mobile/apple/Probe), glueapp:// deep link (+33 more)

### Community 66 - "platform/index.ts"
Cohesion: 0.08
Nodes (33): ADR-0007, idbDel(), idbGet(), idbSet(), tx(), addLibraryPlace(), browserHome(), canKeepFiles() (+25 more)

### Community 67 - "Store"
Cohesion: 0.17
Nodes (22): arr(), copies(), get(), glue_path(), GONE_AFTER, import_lists(), Importer, Importer<'_, D> (+14 more)

### Community 68 - "dupes.svelte.ts"
Cohesion: 0.09
Nodes (22): ADR-0098, ADR-0121, buildGroups(), copyScore(), DupGroup, groupKey(), Match, pairKey() (+14 more)

### Community 69 - "Vault README: index and conventions"
Cohesion: 0.07
Nodes (34): ADR-0105, ADR-0030, ADR-0020, src_ui_GlueStick, ADR 0001: Record architecture decisions, ADR 0003: Client-side stems on WebGPU, ADR 0004: Float64 model patch, ADR 0005: Model from Hugging Face (+26 more)

### Community 70 - "Sets: a playlist mixed, exported as one file"
Cohesion: 0.06
Nodes (33): ADR-0206, Mixing a set, Hand-overs in a set, The set's timeline and song menu, 0206. Give the set's page one round menu per song and a pinned timeline; give the site's ground some depth, Alternatives considered, Consequences, Context (+25 more)

### Community 71 - "engineClient"
Cohesion: 0.11
Nodes (6): cacheFile(), engineClient, setLeaseHeld(), Found on the way: an analysis landing after its file's tags were written, Discogs, Now

### Community 72 - "rtc.rs"
Cohesion: 0.09
Nodes (7): answer(), App, Conns, new(), Playing, RECEIVING, SERVING

### Community 73 - "Engine<H>"
Cohesion: 0.14
Nodes (5): Engine<H>, now(), Peers, room_loop(), max_of()

### Community 74 - ".serve()"
Cohesion: 0.15
Nodes (6): Chan, Host, now_ms(), Server<H>, settings(), Song

### Community 75 - "verdict.rs"
Cohesion: 0.12
Nodes (27): article(), at(), Beyond, beyond_wall(), classify(), detect_cutoff(), expected_cutoff(), expected_table() (+19 more)

### Community 76 - "dsp.rs"
Cohesion: 0.09
Nodes (18): at(), Biquad, BW, cubic_at(), Echo, fl(), Isolator, Limiter (+10 more)

### Community 77 - "Library"
Cohesion: 0.06
Nodes (27): ADR-0146, ADR-0162, ADR-0162, ADR-0162, ADR-0090, ADR-0130, ADR-0162, ADR-0162 (+19 more)

### Community 78 - "GLUE Cloud: accounts, GLUE Home and devices"
Cohesion: 0.06
Nodes (32): 0074. Events: a calendar in GLUE, each event with a folder of playlists, reminders in GLUE and from GLUE Home, Alternatives considered, Consequences, Context, 0098. Duplicates across computers: each computer publishes its own matches, Alternatives considered, Consequences, Context (+24 more)

### Community 79 - "signal.ts"
Cohesion: 0.10
Nodes (15): Att, ClientMsg, Env, prepare(), RoomMsg, Signal, STALE, State (+7 more)

### Community 80 - "store.golden.test.ts"
Cohesion: 0.07
Nodes (36): common(), copy(), damaged, engineImport, engineLib(), fold, IMPORTS, J() (+28 more)

### Community 81 - "admin.ts"
Cohesion: 0.07
Nodes (32): AdminError, count(), maintenance(), N, route(), sessions(), stats(), TIERS (+24 more)

### Community 82 - "fingerprint.ts"
Cohesion: 0.08
Nodes (29): ber(), fingerprint, FP_FRAME_SEC, FP_HOP, FP_N, FP_RATE, FP_SECONDS, popcount() (+21 more)

### Community 83 - "dj.rs"
Cohesion: 0.12
Nodes (8): APPS, AT_MOST, DjWatch, Engine<H>, find_libraries(), Found, MAX_DIRS, mtime()

### Community 84 - "parse_engine_db()"
Cohesion: 0.13
Nodes (14): Cell, Blob, Null, Num, Text, cols(), combine_engine(), combine_engine_with_tree() (+6 more)

### Community 85 - "edits.ts"
Cohesion: 0.12
Nodes (27): insights, InsightTrack, tagOverlap(), addTags(), cleanTag(), foundTags(), hasTag(), MAX_TAG (+19 more)

### Community 86 - "fakeHome.ts"
Cohesion: 0.06
Nodes (27): ADR-0159, FakeHomeDirs, ADR-0070, ADR-0071, ADR-0087, ADR-0141, ADR-0157, ADR-0159 (+19 more)

### Community 87 - "text()"
Cohesion: 0.12
Nodes (12): busy(), ENGINE_APPS, Engine<H>, engine_writes(), has_col(), mtime(), Song, Synced (+4 more)

### Community 88 - "tests/discogs.rs"
Cohesion: 0.12
Nodes (13): a_collection_read_today_without_its_tracklists_gets_them_without_reading_the_list_again(), discogs_is_asked_last_with_the_token_and_only_its_api_gets_it(), engine(), H, item(), looked_up(), nothing_found_before_the_token_is_looked_up_again(), PNG (+5 more)

### Community 89 - "merge.rs"
Cohesion: 0.14
Nodes (18): apply_import(), blank_lib_track(), carried_engine(), CuePoint, fill_info(), has_file(), ImportedLibrary, ImportedTrack (+10 more)

### Community 90 - "Disk"
Cohesion: 0.12
Nodes (5): Disk, Fwd, main(), Probe, Arriving

### Community 91 - "lib/perf.ts"
Cohesion: 0.11
Nodes (21): ADR-0058, enablePerf(), perfStats(), record(), resetPerf(), Stat, stats, takeFrameWork() (+13 more)

### Community 92 - "tauri.conf.json"
Cohesion: 0.06
Nodes (33): app, security, windows, build, devUrl, frontendDist, bundle, active (+25 more)

### Community 93 - "package.json"
Cohesion: 0.06
Nodes (25): Dock, GLUE drag dock page, ADR-0054, ADR-0045, allowScripts, github:festanqueiro/threejs-visualisers#3a85cac1d9db9d8c3ba30a5f65d90831f137944b, description, name (+17 more)

### Community 94 - "homeHandover.ts"
Cohesion: 0.07
Nodes (28): ADR-0045, ADR-0047, ADR-0048, ADR-0045, ADR-0046, ADR-0085, ADR-0046, ADR-0045 (+20 more)

### Community 95 - "glue-audio/src/types.rs"
Cohesion: 0.15
Nodes (27): AnalysisResult, AnalysisSummary, Clue, Cutoff, Depth, Expected, FileInfo, Finding (+19 more)

### Community 96 - "djdrive.rs"
Cohesion: 0.15
Nodes (13): apply(), DriveState, e(), Engine<H>, folder(), folder_now(), folder_songs(), key() (+5 more)

### Community 97 - "App"
Cohesion: 0.14
Nodes (5): access(), api_of(), App, engine_drive(), subst()

### Community 98 - "RelinkView.svelte"
Cohesion: 0.07
Nodes (18): RelinkMatch, Songish, Orphan, relink, said(), songish(), doubtful, askDoubtful (+10 more)

### Community 99 - "users"
Cohesion: 0.10
Nodes (23): attempts, credentials, credentials_device, devices, devices_user, identities, pairing_codes, users (+15 more)

### Community 100 - "analyze.rs"
Cohesion: 0.12
Nodes (19): analyze_music(), analyze_samples(), compute_spectrum(), decimate(), gauss(), Job, Demo, Float (+11 more)

### Community 101 - "djedit.rs"
Cohesion: 0.20
Nodes (13): edits_show_on_the_tree(), Engine<H>, find(), insert(), items_in(), names(), OPS, order_before() (+5 more)

### Community 102 - "0009-json-files-store.md"
Cohesion: 0.07
Nodes (25): ADR-0026, src/platform, ADR 0007: Web-first platform layer, 0009. JSON files in the GLUE folder are the store; no database, Alternatives considered, Amendment (2026-09-24, later): saving is per file, Amendment (2026-09-24, M2): interrupted writes, Consequences (+17 more)

### Community 103 - "ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)"
Cohesion: 0.07
Nodes (24): ADR-0194, enginedj::fix_folders, folders_own, ADR-0195, ADR-0194, ADR-0195, ADR-0194, ADR-0195 (+16 more)

### Community 104 - "ADR 0170: Engine DJ kept in step both ways: cues, loops and the beat grid"
Cohesion: 0.07
Nodes (29): ADR-0168, ADR-0170, ADR-0168, ADR-0170, ADR-0170, ADR-0170, ADR-0168, ADR-0170 (+21 more)

### Community 105 - "discogsBuild.svelte.ts"
Cohesion: 0.14
Nodes (21): DgCandidate, discogsAuto(), DiscogsRules, isVinyl(), itemOf(), lower(), NO_RULES, parseRef() (+13 more)

### Community 106 - "ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs "
Cohesion: 0.11
Nodes (30): clamped(), clearLows(), end(), Lengths, moveEnd(), moveSong(), moveSongs(), setLows() (+22 more)

### Community 107 - "tests/answers.rs"
Cohesion: 0.13
Nodes (12): a_songs_parts_made_when_asked_then_kept(), C, covers_looked_up_once_gently_and_refused_for_good(), data(), H, put(), Seen, setup() (+4 more)

### Community 108 - "files.rs"
Cohesion: 0.10
Nodes (20): analysed(), analysed_failed(), decode_details(), details(), DETAILS_VERSION, fingerprint_file(), format_of(), MAX_ROWS (+12 more)

### Community 109 - "sync.golden.test.ts"
Cohesion: 0.13
Nodes (19): fakeCloud(), syncShared(), d1(), SharedCloudServer, asDir(), Call, Golden, J() (+11 more)

### Community 110 - "disk.rs"
Cohesion: 0.17
Nodes (15): cfg_path(), check(), colons_and_backslashes_only_matter_on_windows(), describe(), fail(), handle(), inside(), io_fail() (+7 more)

### Community 111 - "auto.svelte.ts"
Cohesion: 0.13
Nodes (27): AutoOptions, AutoResult, Beam, bpmFit(), Candidate, energyFit(), flowAt(), FLOWS (+19 more)

### Community 112 - "Welcome.svelte"
Cohesion: 0.07
Nodes (21): homePairLink(), aliases, busy, chooseHome(), collectionName, confirmText, connectHome(), container (+13 more)

### Community 113 - "Mixer"
Cohesion: 0.10
Nodes (6): Deck, H, Mixer, Pcm, Sources, TAIL

### Community 114 - ".song()"
Cohesion: 0.17
Nodes (8): Engine<H>, kbps(), origin(), parent_id(), repoint(), Songs, Songs<'a>, n()

### Community 115 - "project.rs"
Cohesion: 0.21
Nodes (21): analysis_here(), analysis_shared(), collection_shared(), COPY_FIELDS, dedup(), get(), Here, INFO_FIELDS (+13 more)

### Community 116 - "ADR 0182: Engine DJ's playlists written as Engine DJ writes them: its Collection, then each drive's "
Cohesion: 0.08
Nodes (23): 0182. Engine DJ's playlists written as Engine DJ writes them: its Collection, then each drive's copy, Alternatives considered, Consequences, Context, ADR 0182: Engine DJ's playlists written as Engine DJ writes them: its Collection, then each drive's , 0195. GLUE's playlists reach Engine DJ as a rekordbox XML that GLUE Home keeps, Alternatives considered, Consequences (+15 more)

### Community 117 - "src/discogs.rs"
Cohesion: 0.18
Nodes (12): AGAIN_MS, API, cached_of(), Engine<H>, file_of(), lacks(), NO_ART, PAGE (+4 more)

### Community 118 - "glue-engine/src/dupes.rs"
Cohesion: 0.17
Nodes (21): a_fingerprint_reads_as_the_website_writes_it(), build_groups(), certainty(), concerns(), copy_score(), decode(), FP_FRAME_SEC, group_key() (+13 more)

### Community 119 - "bridge.ts"
Cohesion: 0.08
Nodes (21): ADR-0083, Activity, API, askYesNo(), autostart(), bridge, onPairLink(), openFolder() (+13 more)

### Community 120 - "homemode.spec.ts"
Cohesion: 0.08
Nodes (21): ADR-0149, ADR-0155, errors, MUSIC, test, ADR-0141, ADR-0155, ADR-0193 (+13 more)

### Community 121 - "ref_node_path"
Cohesion: 0.08
Nodes (16): fixtures, ADR-0060, { channels, sr }, data, head, make, ADR-0147, out (+8 more)

### Community 122 - "player"
Cohesion: 0.14
Nodes (4): mediaError(), player, refusal(), toSink()

### Community 123 - "analyse()"
Cohesion: 0.17
Nodes (12): analyse(), analyse_demo(), Analysis, Compressed, decode_compressed(), decode_song(), ext_of(), Failure (+4 more)

### Community 124 - "dsd.rs"
Cohesion: 0.16
Nodes (22): a_dsf_file_is_analysed(), a_dsf_sine_comes_out_as_that_sine_at_88_2_khz(), BYTES1, channel_bytes(), decode(), Dsd, dsf_sine(), factor() (+14 more)

### Community 125 - "route.svelte.ts"
Cohesion: 0.08
Nodes (20): parse(), Route, router, trackTab, TrackTabs, address, city, date (+12 more)

### Community 126 - "serde_json"
Cohesion: 0.10
Nodes (4): HttpCloud, root(), run(), the_store_writes_what_the_website_writes()

### Community 127 - "src/room.rs"
Cohesion: 0.10
Nodes (10): API, enc(), Received, Closed, Nothing, Text, Room, Session (+2 more)

### Community 128 - "Pv"
Cohesion: 0.14
Nodes (13): HEAD, parse_apple_library(), Pv, Arr, Bool, Dict, Null, Num (+5 more)

### Community 129 - "traktor.rs"
Cohesion: 0.11
Nodes (10): channel(), HEAD, parse_rekordbox_xml(), get(), HEAD, MAJOR, nml_path(), parse_traktor_nml() (+2 more)

### Community 130 - "ADR 0189: Discogs playlists: vinyl and digital together, kept under Discogs"
Cohesion: 0.09
Nodes (25): ADR-0189, ADR-0190, ADR-0190, ADR-0189, ADR-0189, Discogs help article, ADR-0189, ADR-0190 (+17 more)

### Community 131 - "make-audio.ts"
Cohesion: 0.09
Nodes (22): DUPLICATE, encode(), entries, EXT, ff(), fileName(), FILES, hz() (+14 more)

### Community 132 - "DiscogsView.svelte"
Cohesion: 0.10
Nodes (21): addToDiscogsList(), discogsListPicker(), newDiscogsListWith(), openDiscogsList(), plural(), ADR-0189, choose(), chosen (+13 more)

### Community 133 - "interop.golden.test.ts"
Cohesion: 0.15
Nodes (23): be64(), beats(), cases(), cat(), cp1252, crate(), enc(), engineDrive() (+15 more)

### Community 134 - "ADR 0094: One shared collection in GLUE Cloud, the same on every device"
Cohesion: 0.08
Nodes (23): ADR-0094, ADR-0094, ADR-0097, ADR-0095, ADR-0094, ADR-0097, ADR-0094, ADR-0094 (+15 more)

### Community 135 - "flac.rs"
Cohesion: 0.20
Nodes (13): Bits, BLOCK, decode_flac(), fixed(), flac_header(), FlacInfo, FlacPcm, frame() (+5 more)

### Community 136 - "verify.rs"
Cohesion: 0.14
Nodes (11): bit_errors(), bytes_off(), Check, Engine<H>, fresh(), HEX, near(), same() (+3 more)

### Community 137 - "dock.svelte.ts"
Cohesion: 0.10
Nodes (22): ADR-0027, ADR-0054, ADR-0061, ADR-0054, ADR-0056, ADR-0061, ADR-0056, ADR-0054 (+14 more)

### Community 138 - "ADR 0040: Cloud sync of library data, merged collections, and edits that reach the owning device"
Cohesion: 0.08
Nodes (23): ADR-0040, ADR-0089, src_core_library_cloudEdits, src_core_library_mergeCollections, ADR-0042, ADR-0042, ADR-0092, ADR-0092 (+15 more)

### Community 139 - "discogsMatch.ts"
Cohesion: 0.10
Nodes (17): ADR-0188, close(), discogsMatcher(), DiscogsTrack, Songish, ADR-0187, ADR-0187, ADR-0187 (+9 more)

### Community 140 - "engine.svelte.ts"
Cohesion: 0.10
Nodes (18): DiscogsFile, cacheGate, Change, DiscogsState, DjDrive, DjXml, EngineState, ADR-0138 (+10 more)

### Community 141 - "sets.test.ts"
Cohesion: 0.13
Nodes (10): Knot, knotsOf(), TempoMap, tempoOf(), ADR-0199, clock(), timesOf(), tracklist() (+2 more)

### Community 142 - "String"
Cohesion: 0.20
Nodes (12): ber(), best_lists(), confirm(), Engine<H>, find_matches_for(), find_same_recordings(), Fingerprint, group_matches() (+4 more)

### Community 143 - "Engine"
Cohesion: 0.09
Nodes (5): Done, Engine, Feed, FULL_EVERY, JOBS

### Community 144 - "names.rs"
Cohesion: 0.22
Nodes (20): AND, bare(), BRACKETS, DASH, FEATURING, fold(), LIVE, lower() (+12 more)

### Community 145 - "parse_serato_database()"
Cohesion: 0.19
Nodes (16): build_serato_library(), get(), minutes(), parse_serato(), parse_serato_crate(), parse_serato_database(), serato_path(), SField (+8 more)

### Community 146 - "ws.rs"
Cohesion: 0.12
Nodes (10): a_cancelled_request_isnt_answered(), allowed(), answer(), answers_by_number_and_says_what_isnt_there(), client(), READERS, serve(), server() (+2 more)

### Community 147 - "src-tauri/src/engine.rs"
Cohesion: 0.17
Nodes (11): cfg(), chosen(), current(), ENGINE, engine_cmd(), folder(), GLUE_DRIVE, rpc() (+3 more)

### Community 149 - "fingerprints.ts"
Cohesion: 0.17
Nodes (14): homeAnalysis, HomeState, cacheDir(), decodeFingerprint(), decodePack(), encodeFingerprint(), encodePack(), packPath() (+6 more)

### Community 150 - "js.rs"
Cohesion: 0.10
Nodes (4): fixed_num(), grouped(), num_str(), to_fixed()

### Community 151 - "glue-sets/src/types.rs"
Cohesion: 0.12
Nodes (19): BassChoice, Auto, Both, In, Out, Fx, FxStyle, BassSwap (+11 more)

### Community 152 - "tidy.rs"
Cohesion: 0.22
Nodes (10): file_key(), FileEntry, get(), Linkable, LOOSE, match_tracks(), NUMBERED, s() (+2 more)

### Community 153 - "flac.ts"
Cohesion: 0.17
Nodes (13): Bits, BLOCK, decodeFlac(), fixed(), flacHeader(), FlacInfo, FlacPcm, frame() (+5 more)

### Community 154 - "sets"
Cohesion: 0.14
Nodes (4): PlanOptions, PlanSong, SetStyle, sets

### Community 155 - "Socket"
Cohesion: 0.13
Nodes (4): Socket, open(), Room, tcp()

### Community 156 - "merge3.rs"
Cohesion: 0.21
Nodes (15): arr(), Clash, Kind, Analysis, Collection, Other, Tracks, merge3() (+7 more)

### Community 157 - "ref_node_url"
Cohesion: 0.09
Nodes (10): files, FIX, OUT, errors, fixture(), libraryWithASong(), test, ADR-0126 (+2 more)

### Community 158 - "ADR 0197: Give every song a sound profile: loudness, busyness, timbre and loudness over time"
Cohesion: 0.11
Nodes (20): ADR-0198, ADR-0197, ADR-0198, ADR-0197, ADR-0197, Building a playlist, Flow, ADR-0197 (+12 more)

### Community 159 - "covers.golden.test.ts"
Cohesion: 0.19
Nodes (20): CoverQuery, lookupKey(), norm(), pick(), queryOf(), quote(), same(), sameArtist() (+12 more)

### Community 160 - "ADR 0192: Scrub the Prepare deck like vinyl: the track in an AudioWorklet platter, the player taking"
Cohesion: 0.10
Nodes (13): Prepare help article, Beat grid (help), Cues and loops (help), In your DJ apps (help), Scrubbing like vinyl (help), PROCESSOR, Msg, 0192. Scrub the Prepare deck like vinyl: the track in an AudioWorklet platter, the player taking over on release (+5 more)

### Community 161 - "glue-rtc/src/lib.rs"
Cohesion: 0.13
Nodes (12): CHUNK, Conn, frame(), Handler, HIGH_WATER, MAX_FILE, MAX_RANGE, put_keys() (+4 more)

### Community 162 - "downloads.svelte.ts"
Cohesion: 0.20
Nodes (18): PlanItem, PlanList, planLists(), PlanSong, planSongs(), safeName(), unique(), downloadBlob() (+10 more)

### Community 163 - "xml.rs"
Cohesion: 0.15
Nodes (9): is_space(), ATTR, decode_entities(), ENTITY, parse_int(), parse_xml(), reads_what_the_website_reads(), SP (+1 more)

### Community 164 - "ADR 0191: Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces mad"
Cohesion: 0.10
Nodes (20): ADR-0028, ADR-0191, GLUE website HTML shell (index.html), Google Fonts loaded by the shell: Archivo, Host Grotesk, Atkinson Hyperlegible Mono, Parts, ADR 0028: Themes: one token table, dark and light for each, 0191. Give every theme Hallmark's Console treatment: the colours kept, the type and surfaces made one system, Alternatives considered (+12 more)

### Community 165 - "Automatic playlists (feature)"
Cohesion: 0.11
Nodes (20): ADR-0029, ADR-0032, ADR-0032, ADR-0032, ADR-0032, ADR-0059, ADR-0059, ADR-0059 (+12 more)

### Community 166 - "Mixer"
Cohesion: 0.11
Nodes (13): cubicAt(), Limiter, Mixer, SetItem, 0199. A set is a playlist laid out on one beat clock, mixed by one engine for the preview and the file, Alternatives considered, Consequences, Context (+5 more)

### Community 167 - "js_keys()"
Cohesion: 0.22
Nodes (13): index_key(), js_gt(), js_keys(), locale_cmp(), num_str(), parse(), pretty(), quote() (+5 more)

### Community 168 - "ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address"
Cohesion: 0.10
Nodes (19): ADR-0051, ADR-0051, ADR-0051, ADR-0177, ADR-0177, ADR-0051, ADR-0177, ADR-0051 (+11 more)

### Community 169 - "dock.rs"
Cohesion: 0.22
Nodes (13): changed(), clear(), current(), DOCK, dock_add(), dock_clear(), dock_items(), dock_remove() (+5 more)

### Community 170 - "window.rs"
Cohesion: 0.19
Nodes (11): free_name(), LABEL, open(), Place, place_file(), popup(), read_place(), save_place() (+3 more)

### Community 171 - "SetLanes.svelte"
Cohesion: 0.12
Nodes (10): edited(), depth(), apply(), lowUp(), move(), rulerDown(), seekAt(), setBass() (+2 more)

### Community 172 - "SetPlan"
Cohesion: 0.20
Nodes (5): SetPlan, setExport, HomeSet, preview, Snap

### Community 173 - "DevicesSection.svelte"
Cohesion: 0.12
Nodes (16): ADR-0042, LIST_COLORS, ago(), copied, deviceMenu(), left, now, only (+8 more)

### Community 174 - "themes.svelte.ts"
Cohesion: 0.14
Nodes (10): CONSOLE, loadedFonts, loadFonts(), Mode, themeById(), themeCss(), ThemeDef, themes (+2 more)

### Community 175 - "lossy_golden.rs"
Cohesion: 0.17
Nodes (12): a_damaged_mp3_frame_keeps_the_time(), a_deadline_stops_the_analysis(), alac_is_the_same_as_flac(), fixture(), bytes_b64(), FILES, json(), lossy_files_match_the_browser() (+4 more)

### Community 176 - "backup.rs"
Cohesion: 0.22
Nodes (11): a_backup_holds_the_profile_and_says_what_it_is(), BACKUP_FORMAT, BACKUP_VERSION, build_backup(), crc32(), create_zip(), created_ms(), dos_time() (+3 more)

### Community 177 - "src-tauri/src/dupes.rs"
Cohesion: 0.19
Nodes (9): default_duplicates(), duplicates_dir(), free(), move_into(), moves_under_the_folder_name_and_path_and_numbers_clashes(), music_roots(), refuses_paths_that_leave_the_folder_and_folders(), run() (+1 more)

### Community 178 - "plan.ts"
Cohesion: 0.29
Nodes (19): ADR-0200, keyFit(), barAt(), barBefore(), barOf(), bassBars(), bassIns(), dropsOf() (+11 more)

### Community 179 - "capture.ts"
Cohesion: 0.13
Nodes (16): ADR-0153, ADR-0153, EDGE_ARGS, ADR-0153, End-to-end tests workflow (GitHub Actions), ADR-0153, clip(), cursor() (+8 more)

### Community 180 - "ADR 0147: GLUE Home analyses natively, in Rust"
Cohesion: 0.11
Nodes (17): ADR-0147, ADR-0147, ADR-0147, ADR-0147, ADR-0147, FORBIDDEN, FORBIDDEN_PACKAGES, reach() (+9 more)

### Community 181 - "graph_docs.py"
Cohesion: 0.17
Nodes (9): adr_files(), digest(), finish(), node_id(), link(), prepare(), rel(), stem_id() (+1 more)

### Community 182 - "Settings.svelte"
Cohesion: 0.16
Nodes (3): svelte, create3D(), Waterfall3D

### Community 183 - "ADR 0109: "Not analysed" means one thing everywhere; failures that pass are retried, never kept"
Cohesion: 0.13
Nodes (14): ADR-0109, counts(), Grade, stats, StatTrack, ADR-0109, ADR-0109, ADR-0109 (+6 more)

### Community 184 - "merge3.ts"
Cohesion: 0.15
Nodes (11): isObj(), kind(), mergeBoth(), Merged, mergeSequence(), mergeSets(), mergeValue(), same() (+3 more)

### Community 185 - "incoming.svelte.ts"
Cohesion: 0.18
Nodes (8): firstName(), IncomingFile, fnv(), incoming, plain(), TO_BE_SORTED, ADR-0133, onHomeDown()

### Community 188 - "automation.rs"
Cohesion: 0.25
Nodes (13): clamp(), controls_at(), Ctl, down(), FLAT, fx_of(), hand_over(), Side (+5 more)

### Community 189 - "smoke-local.ts"
Cohesion: 0.13
Nodes (13): both, got, homeLog, kicked, signalled, stop(), ws, claim() (+5 more)

### Community 190 - "ADR 0096: Move merged collections into the shared one, one computer at a time"
Cohesion: 0.11
Nodes (17): ADR-0102, ADR-0102, ADR-0102, ADR-0096, ADR-0096, ADR-0096, ADR-0102, ADR-0096 (+9 more)

### Community 191 - "fingerprint.rs"
Cohesion: 0.12
Nodes (10): BANDS, F_HI, F_LO, fingerprint(), FP_HOP, FP_N, FP_RATE, FP_SECONDS (+2 more)

### Community 192 - "enginePerf.ts"
Cohesion: 0.33
Nodes (10): beatData(), colour(), hex(), loops(), performance(), quickCues(), Reader, trackRate() (+2 more)

### Community 193 - "types"
Cohesion: 0.15
Nodes (4): CLUES, patterns(), scan_clues(), EXTINF

### Community 194 - "glue-audio/tests/golden.rs"
Cohesion: 0.24
Nodes (9): b64(), check(), check_files(), golden(), lossless_fixtures_match_javascript(), result_json(), root(), same() (+1 more)

### Community 195 - "repair.rs"
Cohesion: 0.35
Nodes (11): Counts, fold_computer(), FoldInput, FoldResult, get(), has_stand_in(), needs_fold(), obj() (+3 more)

### Community 196 - "web.rs"
Cohesion: 0.18
Nodes (9): allowed(), get(), get_with(), host_of(), HOSTS, IMAGE_HOSTS, MAX, sends() (+1 more)

### Community 197 - "ADR 0196: GLUE's playlists reach Engine DJ through a library of GLUE's own, shown as a drive"
Cohesion: 0.12
Nodes (13): ADR-0196, ADR-0196, ADR-0196, ADR 0010: Read-only import and file export before any write-back, GLUE's library shown as drive Z: (subst), ADR 0196: GLUE's playlists reach Engine DJ through a library of GLUE's own, shown as a drive, Songs: Engine DJ's own kept, others added by whole path, Windows only for now (no subst on macOS) (+5 more)

### Community 198 - "compilerOptions"
Cohesion: 0.12
Nodes (16): @tsconfig/svelte/tsconfig.json, compilerOptions, isolatedModules, lib, module, moduleResolution, noFallthroughCasesInSwitch, noImplicitOverride (+8 more)

### Community 199 - "zip.ts"
Cohesion: 0.21
Nodes (14): ADR-0193, ADR-0193, crc32(), CRC_TABLE, createZip(), dosTime(), enc, pipe() (+6 more)

### Community 200 - "automation.ts"
Cohesion: 0.17
Nodes (14): bassSwapAt(), clamp(), controlsAt(), Ctl, down(), FLAT, handOver(), SILENT (+6 more)

### Community 202 - "import_golden.rs"
Cohesion: 0.16
Nodes (5): set_source_sync(), iso(), libraries_come_in_as_on_the_website(), root(), run()

### Community 203 - "djinfo.rs"
Cohesion: 0.33
Nodes (10): app_info(), app_value(), each_sides_change_goes_to_the_other(), FIELDS, glue_and_engine_djs_forms(), glue_info(), info(), InfoMerge (+2 more)

### Community 204 - "ADR 0202: A set's length asked for, songs layered on 3 decks, and the timeline's gestures"
Cohesion: 0.15
Nodes (11): ADR-0202, Hand-over chip box on the timeline, Layer hand-over style (8-bar rise without bass, then bass swap), ADR 0202: A set's length asked for, songs layered on 3 decks, and the timeline's gestures, bassSwapAt(fx, len): the moved swap point, else the style's own, else none, Bass row in the hand-over box: Auto, Outgoing, Incoming, Both, ADR 0203: Whose bass plays in a hand-over: chosen, and where it changes hands, moved, SetItem.fx.bass: whose bass plays (auto, out, in, both) (+3 more)

### Community 205 - "perf.spec.ts"
Cohesion: 0.13
Nodes (12): afterPaint(), BUDGET, errors, Long, note(), over, results, SIZES (+4 more)

### Community 206 - "discogsBuild.ts"
Cohesion: 0.24
Nodes (12): rng(), BUILD_DEFAULTS, buildDiscogs(), BuildResult, Have, low(), passes(), profileOf() (+4 more)

### Community 207 - "dupeGroups.golden.test.ts"
Cohesion: 0.18
Nodes (13): bestLists(), graded(), input(), lossless(), lossy(), m(), OUT, song() (+5 more)

### Community 209 - "homeMode()"
Cohesion: 0.19
Nodes (16): fileLink(), folderHandle(), folderReachable(), homeLibraries(), homeLibraryDir(), homeMode(), homeReadsTags(), homeRoots() (+8 more)

### Community 210 - "PhoneSongs.svelte"
Cohesion: 0.15
Nodes (12): down(), follow(), grab(), held, more(), moving, off, picked (+4 more)

### Community 211 - "js"
Cohesion: 0.18
Nodes (7): ANALYSIS_VERSION, ENGINE, failed(), iso(), now_iso(), summarize(), VERDICT_VERSION

### Community 212 - "ADR 0186: Discogs covers, with the user's token"
Cohesion: 0.14
Nodes (12): ADR-0186, ADR-0186, Covers from Discogs (help), ADR-0186, ADR 0186: Discogs covers, with the user's token, Discogs requests paced 1.1 s apart, Discogs covers, Discogs personal access token (+4 more)

### Community 213 - "ADR 0150: GLUE Home's connections to other devices are Rust's"
Cohesion: 0.13
Nodes (12): ADR-0150, ADR-0150, ADR-0150, 0150. GLUE Home's connections to other devices are Rust's, Alternatives considered, Consequences, Context, ADR 0150: GLUE Home's connections to other devices are Rust's (+4 more)

### Community 214 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @crabnebula/tauri-plugin-drag, mediabunny, @mediabunny/mp3-encoder, sql.js, @tauri-apps/api, @tauri-apps/plugin-autostart, @tauri-apps/plugin-deep-link (+7 more)

### Community 215 - "sound.ts"
Cohesion: 0.27
Nodes (13): curveOf(), fromB64(), lufsOf(), r2(), r3(), SOUND_BANDS, soundProfile(), toB64() (+5 more)

### Community 216 - "ZipWriter"
Cohesion: 0.24
Nodes (3): u64(), ZipSink, ZipWriter

### Community 218 - "HomeSocket"
Cohesion: 0.16
Nodes (5): HomeSocket, ADR-0139, Waiting, FakeSocket, ADR-0139

### Community 219 - "ADR 0185: The cache of songs that left is tidied"
Cohesion: 0.16
Nodes (10): follow_moves, tidy_cache (GLUE Home service), 0185. The cache of songs that left is tidied, Alternatives considered, Consequences, Context, ADR 0185: The cache of songs that left is tidied, Encodings tried for the spectrogram cache (+2 more)

### Community 220 - "IceCache"
Cohesion: 0.26
Nodes (3): IceCache, kept_until_the_relay_ends_or_ten_minutes(), public_servers()

### Community 221 - "incoming.rs"
Cohesion: 0.23
Nodes (6): list(), move_to(), moves_without_overwriting(), safe_name(), with_number(), incoming_part()

### Community 222 - "TempoMap"
Cohesion: 0.32
Nodes (5): Knot, knots_of(), span(), tempo_of(), TempoMap

### Community 224 - "Playlists, tags and the builder (help article)"
Cohesion: 0.16
Nodes (14): DJ libraries (help article), Kept in step both ways with Engine DJ (paused), Libraries followed live, GLUE's playlists in Engine DJ, Main DJ library, The rekordbox file (GLUE.xml), Playlists, tags and the builder (help article), Insights (+6 more)

### Community 227 - "glue-audio.rs"
Cohesion: 0.22
Nodes (5): AUDIO, b64(), main(), one(), songs()

### Community 229 - "ADR 0133: A session per device with GLUE Home: opened at sign-in, kept alive, limited, and told what"
Cohesion: 0.15
Nodes (12): ADR-0133, ADR-0133, ADR-0133, ADR-0133, ADR-0133, ADR-0133, ADR-0133, 0133. A session per device with GLUE Home: opened at sign-in, kept alive, limited, and told what happens (+4 more)

### Community 230 - "analysis.rs"
Cohesion: 0.21
Nodes (3): ENGINE, read_song(), read_song_playing()

### Community 231 - "activity.rs"
Cohesion: 0.26
Nodes (6): Act, counts_calls_time_and_bytes(), note(), snapshot(), start(), STARTED

### Community 232 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, @playwright/test, svelte, svelte-check, @sveltejs/vite-plugin-svelte, @tauri-apps/cli, @tsconfig/svelte, @types/node (+5 more)

### Community 234 - "Profiles"
Cohesion: 0.17
Nodes (11): app_codes table (migration 0013), ADR-0018, GLUE Cloud app sign-in routes (/v1/auth/app-code, /v1/auth/app), src/lib/library.svelte, ADR 0018: Local profiles, no password; profiles own collections, Profiles with no password, 0114. The account's profiles are every device's; each device picks its own, Consequences (+3 more)

### Community 235 - "sound.rs"
Cohesion: 0.24
Nodes (7): B64, lufs_of(), r2(), r3(), SOUND_BANDS, sound_profile(), to_b64()

### Community 236 - "ADR 0179: Engine DJ's own playlists, and its songs' info, edited from GLUE"
Cohesion: 0.17
Nodes (11): ADR-0179, ADR-0179, ADR-0179, ADR-0179, ADR-0179, ADR-0179, 0179. Engine DJ's own playlists, and its songs' info, edited from GLUE, Alternatives considered (+3 more)

### Community 238 - "Downloads (feature, shipped M6)"
Cohesion: 0.17
Nodes (10): Downloading songs (help article), Songs left out, listed with the reason, Byte sources: file, incoming folder over local link, remote 4 MB ranges, DJ-app USB exports (rekordbox, Engine DJ databases) are a separate feature, Downloads (feature, shipped M6), Safe file names for Windows, FAT32 and exFAT, unique per folder, Download panel: progress, waiting state, cancel, report, remoteFiles.pull: fetching from another computer (+2 more)

### Community 239 - "ADR 0129: Refresh the code map's docs in every session that changes them, without the skill; browse "
Cohesion: 0.18
Nodes (9): ADR-0129, Code map view step in deploy, Latest threejs-visualisers step, GitHub Pages deployment, Test and deploy workflow, Interactive graph view on website, .graphifyignore: vault/log/ exclusion, scripts/graph-extract.md (+1 more)

### Community 240 - "cloud/package.json"
Cohesion: 0.18
Nodes (10): description, devDependencies, wrangler, name, private, scripts, deploy, dev (+2 more)

### Community 241 - "super"
Cohesion: 0.20
Nodes (5): Admit, Full, Ok, Refused, session_key()

### Community 242 - "anywhere.svelte.ts"
Cohesion: 0.22
Nodes (7): ADR-0115, anywhere, ADR-0108, ADR-0113, ADR-0115, ADR-0115, ADR 0115: Any browser on GLUE Home's computer takes its link from GLUE Home itself

### Community 243 - "ADR 0125: A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it ca"
Cohesion: 0.18
Nodes (10): ADR-0125, ADR-0125, ADR-0125, ADR-0125, ADR-0125, ADR-0125, 0125. A song dropped onto the page is placed by GLUE Home; the tab analyses only what just it can read, Consequences (+2 more)

### Community 244 - "ui/engine.ts"
Cohesion: 0.24
Nodes (9): HomeConfig, describe(), LibraryInfo, Speed, ADR-0136, ADR-0153, collectionKey(), shared() (+1 more)

### Community 245 - ".start()"
Cohesion: 0.27
Nodes (5): RateMeter, diskTarget(), notice(), SaveHandle, Target

### Community 246 - "ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer"
Cohesion: 0.20
Nodes (9): ADR-0127, Code map coverage and graphifyignore, 0127. Give coding sessions a map of the code: a graphify knowledge graph, built per computer, Alternatives considered, Consequences, Context, ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer, graphify developer tool (+1 more)

### Community 247 - "ADR 0104: GLUE Home is the library's engine; the website on its computer is its screen"
Cohesion: 0.20
Nodes (9): ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104, ADR-0104 (+1 more)

### Community 248 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, check, dev, home:dev, home:preview, home:ui, preview (+2 more)

### Community 249 - "energy.ts"
Cohesion: 0.33
Nodes (7): TIMBRE_LEN, fold(), mikEnergy(), rankIn(), SoundIn, soundSpace, SoundProfile

### Community 250 - "dragout.ts"
Cohesion: 0.29
Nodes (7): safeName(), MIME, mimeOf(), playlistM3u8(), ready, startPlaylistDrag(), startTrackDrag()

### Community 251 - "ADR 0139: A socket for the background loads from GLUE Home, and a list that stays put"
Cohesion: 0.20
Nodes (9): ADR-0139, ADR-0139, ADR-0139, ADR-0139, 0139. A socket for the background loads from GLUE Home, and a list that stays put, Alternatives considered, Consequences, Context (+1 more)

### Community 252 - ".send()"
Cohesion: 0.18
Nodes (6): sendToHome, dropped(), 0132. Connections to GLUE Home are bounded: abandoned set-ups let go, failures said, reconnects paced, Alternatives considered, Consequences, Context

### Community 253 - "platform/homeDisk.ts"
Cohesion: 0.20
Nodes (8): Entry, HomeDown, HomeRoots, join(), ADR-0051, ADR-0065, ADR-0135, ADR-0141

### Community 255 - "covers_golden.rs"
Cohesion: 0.33
Nodes (4): golden(), names_as_the_website_judges_them(), the_same_keys_kept_files_and_addresses(), the_same_names_and_picks()

### Community 256 - "control.rs"
Cohesion: 0.25
Nodes (3): check(), set_deadline(), TOO_LONG

### Community 257 - "ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules"
Cohesion: 0.22
Nodes (7): Code map: graphify knowledge graph, Workflow: Code map (graphify knowledge graph), graphify: knowledge graph extraction tool, ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules, graph.mjs fetch and publish, Branch graphify (one replaced commit), Claude Code session-start fetch and grep nudge hooks

### Community 258 - "jsmath.rs"
Cohesion: 0.42
Nodes (5): grid(), math_within_2_ulp_of_v8(), outputs(), v8(), where_it_differs()

### Community 259 - "graph.mjs"
Cohesion: 0.25
Nodes (8): FETCHED, gitDir, inOut(), KEEP, OUT, own, run(), scratch

### Community 260 - "Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan"
Cohesion: 0.22
Nodes (9): Android, CarPlay, Rust on Apple's devices, Sharing Rust with Swift and Kotlin, Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan, Tauri 2 on iOS and Android, TestFlight, Web views (+1 more)

### Community 261 - "glue-interop/tests/golden.rs"
Cohesion: 0.36
Nodes (3): root(), same(), the_libraries_read_as_the_website_reads_them()

### Community 263 - "ADR 0078: On a narrow screen, show the library as a phone app"
Cohesion: 0.25
Nodes (7): ADR-0078, ADR-0078, ADR-0078, ADR-0078, ADR-0078, ADR-0078, Browse (feature)

### Community 264 - "ADR 0103: GLUE Home analyses its computer's songs; the tab takes the results; Stop, Analyse now, and"
Cohesion: 0.25
Nodes (7): ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103, ADR-0103

### Community 265 - "tsconfig.test.json"
Cohesion: 0.25
Nodes (7): ./tsconfig.json, compilerOptions, allowImportingTsExtensions, noEmit, types, extends, include

### Community 266 - "EditInfo.svelte"
Cohesion: 0.32
Nodes (7): changed, close(), focus(), lists, save(), suggest(), values

### Community 267 - "room.test.ts"
Cohesion: 0.29
Nodes (3): FakeSocket, signedIn(), ADR-0037

### Community 268 - "Vision"
Cohesion: 0.25
Nodes (6): ADR 0010: Import/export before write-back, ADR 0011 (live export file), Vision, Speklone, Browser capabilities research, File System Access API, Chromium only

### Community 270 - "0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file"
Cohesion: 0.29
Nodes (6): ADR-0107, 0107. The shared sync looks only at the files that changed, and keeps its agreed copies file by file, Alternatives considered, Consequences, Context, ADR 0107: The shared sync looks only at the files that changed, and keeps its agreed copies file by 

### Community 271 - "glue-engine"
Cohesion: 0.48
Nodes (7): glue-audio, glue-engine, glue-home, glue-interop, glue-rtc, glue-sets, glue-store

### Community 272 - "download.test.ts"
Cohesion: 0.38
Nodes (3): fmtLeft(), secondsLeft(), read()

### Community 275 - "PerformanceData row: cues, loops and grid per song"
Cohesion: 0.43
Nodes (7): beatData blob format (grid markers), libdjinterop (reference for the blob encoders), loops blob format, Cue restore into F: (CUE-button cues and pad 1), Cues missing after a pen drive sync (2026-11-27), PerformanceData row: cues, loops and grid per song, quickCues blob format

### Community 277 - "default.json"
Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 279 - "0140. A song played pauses the analysis's reads, not only its new songs"
Cohesion: 0.33
Nodes (5): 0140. A song played pauses the analysis's reads, not only its new songs, Alternatives considered, Consequences, Context, ADR 0140: A song played pauses the analysis's reads, not only its new songs

### Community 280 - "Help: Devices, accounts and profiles"
Cohesion: 0.60
Nodes (5): Accounts (optional), Clash resolution box, GLUE Cloud, Profiles (artist aliases), Help: Devices, accounts and profiles

### Community 281 - "ADR 0163: One computer never clashes with itself"
Cohesion: 0.40
Nodes (3): A computer never clashes with itself, GLUE Home shows clashes in the tab, Tab sends only what it changed

### Community 283 - "Pri"
Cohesion: 0.40
Nodes (4): Paced, Pri, Analysis, Play

### Community 284 - "Song Page Feature"
Cohesion: 0.40
Nodes (5): Prepare Tab: Beat Grid and Cues, Song Verdict: Quality Assessment, Spectrogram Visualization, Song Page Feature, Stems Separation

### Community 285 - "Help: Getting started"
Cohesion: 0.40
Nodes (5): Tour: welcome, Help: Getting started, GLUE folder, GLUE Home (optional companion app), GLUE Home help article

### Community 286 - "0159. GLUE Home's first run, a GLUE folder always offered, and its window signed in by GLUE Home"
Cohesion: 0.40
Nodes (5): canPickFolders(), 0159. GLUE Home's first run, a GLUE folder always offered, and its window signed in by GLUE Home, Alternatives considered, Consequences, Context

### Community 287 - "0128. Build the code map on GitHub for every push, and use it by fixed rules"
Cohesion: 0.40
Nodes (4): 0128. Build the code map on GitHub for every push, and use it by fixed rules, Alternatives considered, Consequences, Context

### Community 288 - "0129. Refresh the code map's docs in every session that changes them, without the skill; browse it on the site"
Cohesion: 0.40
Nodes (4): 0129. Refresh the code map's docs in every session that changes them, without the skill; browse it on the site, Alternatives considered, Consequences, Context

### Community 289 - "0131. What rows on screen need from another computer is asked for until it's answered"
Cohesion: 0.40
Nodes (4): 0131. What rows on screen need from another computer is asked for until it's answered, Alternatives considered, Consequences, Context

### Community 290 - "0135. Analysis around network folders: their songs take turns, GLUE Home reads tags in batches, one "left" count"
Cohesion: 0.40
Nodes (4): 0135. Analysis around network folders: their songs take turns, GLUE Home reads tags in batches, one "left" count, Alternatives considered, Consequences, Context

### Community 291 - "0136. Analysis limits are the user's to set, with the speed shown and a suggestion from it"
Cohesion: 0.40
Nodes (4): 0136. Analysis limits are the user's to set, with the speed shown and a suggestion from it, Alternatives considered, Consequences, Context

### Community 292 - "0141. Songs played get their own port, and a file read looks up only its own folder"
Cohesion: 0.40
Nodes (4): 0141. Songs played get their own port, and a file read looks up only its own folder, Alternatives considered, Consequences, Context

### Community 293 - "0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it"
Cohesion: 0.40
Nodes (4): 0142. A row on screen always gets what it asked for: held by its song's id, and asked again when a cancel took it, Alternatives considered, Consequences, Context

### Community 294 - "0144. FLAC decoded by GLUE itself; a big song gets the time it needs; a song given up on says so"
Cohesion: 0.40
Nodes (4): 0144. FLAC decoded by GLUE itself; a big song gets the time it needs; a song given up on says so, Alternatives considered, Consequences, Context

### Community 295 - "0145. Judge "the same name" one way, in `core/library/names.ts`"
Cohesion: 0.40
Nodes (4): 0145. Judge "the same name" one way, in `core/library/names.ts`, Alternatives considered, Consequences, Context

### Community 296 - "0151. GLUE opens in GLUE Home's own window, showing the live site"
Cohesion: 0.40
Nodes (4): 0151. GLUE opens in GLUE Home's own window, showing the live site, Alternatives considered, Consequences, Context

### Community 297 - "0153. GLUE Home's library engine in Rust, tested end to end against the real one"
Cohesion: 0.40
Nodes (4): 0153. GLUE Home's library engine in Rust, tested end to end against the real one, Alternatives considered, Consequences, Context

### Community 298 - "0154. The analysis queue in GLUE Home's engine, in Rust"
Cohesion: 0.40
Nodes (4): 0154. The analysis queue in GLUE Home's engine, in Rust, Alternatives considered, Consequences, Context

### Community 299 - "0155. GLUE Home syncs the shared collections in Rust, held to the website's sync"
Cohesion: 0.40
Nodes (4): 0155. GLUE Home syncs the shared collections in Rust, held to the website's sync, Alternatives considered, Consequences, Context

### Community 300 - "0160. GLUE Home's service in its engine: the hidden page removed"
Cohesion: 0.40
Nodes (4): 0160. GLUE Home's service in its engine: the hidden page removed, Alternatives considered, Consequences, Context

### Community 301 - "0161. Never write a computer's own form into a shared collection; give a record without copies its writer's copy"
Cohesion: 0.40
Nodes (4): 0161. Never write a computer's own form into a shared collection; give a record without copies its writer's copy, Alternatives considered, Consequences, Context

### Community 302 - "0164. GLUE Home matches the duplicates' fingerprints"
Cohesion: 0.40
Nodes (4): 0164. GLUE Home matches the duplicates' fingerprints, Alternatives considered, Consequences, Context

### Community 303 - "0175. Back from the background, the room and the sessions are made again at once"
Cohesion: 0.40
Nodes (4): 0175. Back from the background, the room and the sessions are made again at once, Alternatives considered, Consequences, Context

### Community 304 - "0183. Keep Engine DJ's folders as Engine DJ keeps them"
Cohesion: 0.40
Nodes (4): 0183. Keep Engine DJ's folders as Engine DJ keeps them, Alternatives considered, Consequences, Context

### Community 305 - "0186. Discogs covers, with the user's token"
Cohesion: 0.40
Nodes (4): 0186. Discogs covers, with the user's token, Alternatives considered, Consequences, Context

### Community 306 - "0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page"
Cohesion: 0.40
Nodes (4): 0187. The Discogs collection: read by GLUE Home, kept in the profile, matched on the page, Alternatives considered, Consequences, Context

### Community 307 - "0188. Discogs records matched track by track, and by hand on the songs"
Cohesion: 0.40
Nodes (4): 0188. Discogs records matched track by track, and by hand on the songs, Alternatives considered, Consequences, Context

### Community 308 - "0197. Give every song a sound profile: loudness, busyness, timbre and loudness over time"
Cohesion: 0.40
Nodes (4): 0197. Give every song a sound profile: loudness, busyness, timbre and loudness over time, Alternatives considered, Consequences, Context

### Community 309 - "0200. Plan a set's hand-overs on phrases, in the set's style"
Cohesion: 0.40
Nodes (4): 0200. Plan a set's hand-overs on phrases, in the set's style, Alternatives considered, Consequences, Context

### Community 310 - "Downloads"
Cohesion: 0.40
Nodes (4): Downloads, Now, Open, What it does

### Community 311 - "The details' spectrogram: what it costs, and what would shrink it"
Cohesion: 0.40
Nodes (4): Encodings tried (average per song), The details' spectrogram: what it costs, and what would shrink it, The other way, not taken, What's stored

### Community 313 - "help/discogs.md"
Cohesion: 0.50
Nodes (3): Connecting Discogs, Covers, Your records

### Community 314 - "help/downloads.md"
Cohesion: 0.50
Nodes (3): For a USB drive, What to download, While it downloads

### Community 315 - "Help: Adding music"
Cohesion: 0.67
Nodes (3): tour: adding-music, Help: Adding music, TO BE SORTED: incoming folder for sent songs

## Knowledge Gaps
- **1354 isolated node(s):** `Linkable`, `ScanEntry`, `CollectionRef`, `ProfileRef`, `TrackStatus` (+1349 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2423 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **97 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CLAUDE.md: GLUE project rules` connect `ADR 0204: GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to ` to `ADR 0128: Build the code map on GitHub for every push, and use it by fixed rules`, `merge.ts`, `store/types.ts`, `guide.svelte.ts`, `sets.rs`, `lib`, `remoteFiles.svelte.ts`, `ADR 0051: GLUE Home is the computer's disk and engine; the website stays at its public address`, `capture.ts`, `ADR 0147: GLUE Home analyses natively, in Rust`, `graph_docs.py`, `crypto.ts`, `local.rs`, `Library`, `ADR 0150: GLUE Home's connections to other devices are Rust's`, `fakeHome.ts`, `ADR 0170: Engine DJ kept in step both ways: cues, loops and the beat grid`, `ADR 0129: Refresh the code map's docs in every session that changes them, without the skill; browse `, `ADR 0127: Give coding sessions a map of the code: a graphify knowledge graph, built per computer`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Why does `ADR 0204: GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to ` connect `ADR 0204: GLUE Home mixes the set whenever it runs: the website's mixer ported to Rust, streamed to ` to `local.rs`, `Phone app feature (remote and offline)`, `merge.ts`, `Sets: a playlist mixed, exported as one file`, `automation.ts`, `ADR 0201: A set shaped by hand on its timeline, heard live from a worker, with headroom where songs `, `SetPlan`, `sets.test.ts`, `sets.rs`, `lib`, `fakeHome.ts`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Why does `ADR 0195: GLUE's playlists reach Engine DJ as a rekordbox XML that GLUE Home keeps` connect `ADR 0194: GLUE doesn't write into Engine DJ (writes off unless switched on)` to `merge.ts`, `ADR 0196: GLUE's playlists reach Engine DJ through a library of GLUE's own, shown as a drive`, `rekordbox_out.rs`, `ADR 0182: Engine DJ's playlists written as Engine DJ writes them: its Collection, then each drive's `, `capture.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 57 inferred relationships involving `text()` (e.g. with `.answer()` and `.background_todo()`) actually correct?**
  _`text()` has 57 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Linkable`, `ScanEntry`, `CollectionRef` to the rest of the system?**
  _1354 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `glue-engine/src/sync.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.054229295608605954 - nodes in this community are weakly interconnected._
- **Should `collection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05308924485125858 - nodes in this community are weakly interconnected._