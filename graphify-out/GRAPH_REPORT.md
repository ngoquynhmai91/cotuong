# Graph Report - cotuong  (2026-12-20)

## Corpus Check
- Corpus is ~23,697 words - fits in a single context window. You may not need a graph.

## Summary
- 346 nodes · 573 edges · 12 communities (9 shown, 3 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.84)
- Token cost: 156,061 input · 0 output

## Community Hubs (Navigation)
- App UI & Game Flow
- HTML Shell & Tips
- AI Worker Search
- WASM Syscall Imports
- WASM Loading & Lazy Files
- Core Rules Engine
- Emscripten Run Lifecycle
- App Icons
- Process Exit Handling
- FS Sync Callback
- Directory Listing

## God Nodes (most connected - your core abstractions)
1. `render()` - 23 edges
2. `growMemViews()` - 18 edges
3. `index.html app shell` - 17 edges
4. `think()` - 14 edges
5. `assignWasmImports()` - 14 edges
6. `search()` - 12 edges
7. `aiMove()` - 11 edges
8. `stopAll()` - 10 edges
9. `setMode()` - 10 edges
10. `Pikafish engine (strongest open-source xiangqi engine)` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Install app button / iOS install tip` --semantically_similar_to--> `Install on iPhone (Safari) / Android (Chrome)`  [INFERRED] [semantically similar]
  index.html → README.md
- `Hint (Gợi ý) feature` --conceptually_related_to--> `5 engine strength levels with per-move comments and hints`  [INFERRED]
  index.html → README.md
- `Mode tabs (play, study, puzzles, analysis, setup, openings, piece moves)` --conceptually_related_to--> `Analysis board (continuous engine analysis)`  [INFERRED]
  index.html → README.md
- `Tactics tip (fork, pin, flying general, checkmate patterns)` --conceptually_related_to--> `Piece moves, common openings, checkmate puzzles`  [INFERRED]
  index.html → README.md
- `App icon 180px (Apple touch icon): cream Xiangqi piece with red 帥 (General) on dark red background` --conceptually_related_to--> `Co Tuong app icon design: red General (帥) Xiangqi piece, cream disc with red rings on maroon`  [INFERRED]
  icon-180.png → icon-512.png

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Pikafish WASM engine stack** — readme_pikafish_engine, readme_pikafish_wasm_build, readme_pikafish_wasm_patch, readme_wasm_post, readme_nnue_network [EXTRACTED 1.00]
- **Tips for playing better** — index_piece_values, index_opening_principles, index_tactics, index_move_notation, index_practice_habits [EXTRACTED 1.00]
- **Engine runtime: isolation, Pikafish, JS fallback** — readme_coop_coep_isolation, readme_pikafish_engine, readme_js_fallback_engine [INFERRED 0.85]

## Communities (12 total, 3 thin omitted)

### Community 1 - "App UI & Game Flow"
Cohesion: 0.10
Nodes (59): aiMove(), anaGo(), anaHTML(), anaMove(), anaPaint(), boot(), canStand(), checkPos() (+51 more)

### Community 2 - "HTML Shell & Tips"
Cohesion: 0.05
Nodes (41): index.html app shell, SVG xiangqi board (grid/marks/pcs/over layers), Chess clocks (clkTop/clkBot), Dock and side panel containers, Hint (Gợi ý) feature, Install app button / iOS install tip, Piece label toggle (Chữ Hán / Chữ Việt), Mode tabs (play, study, puzzles, analysis, setup, openings, piece moves) (+33 more)

### Community 3 - "AI Worker Search"
Cohesion: 0.08
Nodes (43): attacked(), bd, CODE, COL, D4, DG, fromTT(), gen() (+35 more)

### Community 4 - "WASM Syscall Imports"
Cohesion: 0.13
Nodes (21): assignWasmImports(), _clock_time_get(), doMsync(), _environ_get(), _environ_sizes_get(), establishStackSpace(), _fd_close(), _fd_read() (+13 more)

### Community 5 - "WASM Loading & Lazy Files"
Cohesion: 0.11
Nodes (15): abort(), assignWasmExports(), createLazyFile(), stream_ops, createWasm(), receiveInstance(), findWasmBinary(), forceLoadFile() (+7 more)

### Community 6 - "Core Rules Engine"
Cohesion: 0.24
Nodes (9): ab(), attacked(), best(), evalB(), gen(), order(), qs(), reason() (+1 more)

### Community 7 - "Emscripten Run Lifecycle"
Cohesion: 0.40
Nodes (5): callMain(), initRuntime(), postRun(), preRun(), run()

### Community 8 - "App Icons"
Cohesion: 0.50
Nodes (4): App icon 180px (Apple touch icon): cream Xiangqi piece with red 帥 (General) on dark red background, App icon 192px (PWA icon): cream Xiangqi piece with red 帥 (General) on dark red background, App icon 512px (PWA icon): cream Xiangqi piece with red 帥 (General) on dark red background, Co Tuong app icon design: red General (帥) Xiangqi piece, cream disc with red rings on maroon

### Community 10 - "FS Sync Callback"
Cohesion: 1.00
Nodes (3): syncfs(), doCallback(), done()

## Knowledge Gaps
- **9 isolated node(s):** `UCI protocol`, `Chess clocks (clkTop/clkBot)`, `Dock and side panel containers`, `Estimated piece values tip`, `Opening principles tip` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 178 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Pikafish engine (strongest open-source xiangqi engine)` connect `HTML Shell & Tips` to `Pikafish WASM Runtime FS`?**
  _High betweenness centrality (0.602) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `assignWasmImports()` (e.g. with `_clock_time_get()` and `_environ_get()`) actually correct?**
  _`assignWasmImports()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `UCI protocol`, `Chess clocks (clkTop/clkBot)`, `Dock and side panel containers` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Pikafish WASM Runtime FS` be split into smaller, more focused modules?**
  _Cohesion score 0.01639344262295082 - nodes in this community are weakly interconnected._
- **Why does `index.html app shell` connect `HTML Shell & Tips` to `App UI & Game Flow`, `Core Rules Engine`?**
  _High betweenness centrality (0.455) - this node is a cross-community bridge._
- **Should `App UI & Game Flow` be split into smaller, more focused modules?**
  _Cohesion score 0.09562841530054644 - nodes in this community are weakly interconnected._
- **Why does `JavaScript fallback engine` connect `HTML Shell & Tips` to `AI Worker Search`?**
  _High betweenness centrality (0.229) - this node is a cross-community bridge._