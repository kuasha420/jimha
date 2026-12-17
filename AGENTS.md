<!-- Added by AGYIS-HARNESS -->

<!-- SPDX-License-Identifier: MIT -->

> Inherits universal invariants PSL-INV-001 through PSL-INV-008 from the active global Agyis plugin rules.

## Explicit Project Command Dictionary

_Explicit CLI palettes yield 10x lower human intervention rates:_

```bash
# ◆ Project Verification & Native Toolchain
pnpm test                                      # Run complete project test suite
pnpm build                                     # Build project artifacts
pnpm lint                                      # Code quality & linting checks
pnpm dev                                       # Start local development server
pnpm check                                     # Verification & type check
pnpm format                                    # Code style & formatting
pnpm verify                                    # Execute project verification gates
pnpm test:diff                                 # Run fast tests for uncommitted changes
pnpm test:watch                                # Run tests in interactive watch mode
pnpm test:affected                             # Run tests affected by recent changes
pnpm test:full                                 # Run complete test verification suite
pnpm test:pkg                                  # Run targeted package test suite
pnpm test:rust                                 # Run Rust / Cargo test suite
pnpm clippy                                    # Run Cargo Clippy linter
pnpm tauri:build                               # Build Tauri desktop package & binaries
pnpm tauri:dev                                 # Launch Tauri desktop application in dev mode
pnpm preview                                   # Execute preview
pnpm check:watch                               # Execute check:watch
pnpm lint:fix                                  # Execute lint:fix
pnpm lint:diff                                 # Execute lint:diff
pnpm format:check                              # Execute format:check
pnpm format:diff                               # Execute format:diff
pnpm clippy:fix                                # Execute clippy:fix
pnpm audit:deps                                # Execute audit:deps
cargo build                                    # Build Rust native binaries

# ◆ Project Verification & Agyis Quality Gates
agyis test --diff                              # Run fast targeted tests for uncommitted changes
agyis test --full                              # Run complete project verification suite
agyis audit aff --tests                        # Audit architectural fitness, boundary & cycle compliance

# ◆ Environment Diagnostics, Auto-Healing & Hygiene
agyis doctor                                   # Audit 3-tier runtime matrix, hooks & DB port collisions
agyis status                                   # Print harness health, active hooks, horizon & telemetry
agyis clean [-f]                               # Clean stale checkpoints, dead worktrees & scratchpads

# ◆ Skills, Rules, Role Playbooks & Cockpit Routing
agyis skills                                   # List installed modular skills & stack triggers
agyis rules --lint                             # Lint workspace skills and rules for echoes
agyis agents                                   # List 9 built-in role-pinned playbooks (0 custom .md agents)
agyis agents prompt <role>                     # Print [AGYIS-ROLE: <role>] Turn-0 prompt for built-in self/research
agyis subagents --liveness                     # Inspect active subagents & heartbeat liveness
agyis cockpit status                           # Print flight deck status, runway tokens & git state
agyis cockpit route <workflow>                 # Display dynamic subagent router briefing & payload
agyis checkpoint status                        # Check pre-compaction state capture & horizon status
agyis summarize --checkpoint latest            # Summarize checkpoint & ranged trajectory steps
agyis crosstalk status                         # Check inbound crosstalk baton, active hops & surface
agyis crosstalk list                           # List Desktop & CLI peer conversations across projects

# ◆ Remote Operations & Empirical Telemetry
agyis remote exec <target> "<cmd>"             # Multiplexed SSH with login-shell promotion
agyis remote script <target> <file>            # Stdin script streaming (zero disk footprint)
agyis remote triage <target>                   # Compact (<2KB) multi-component health report
agyis sync                                     # Bi-directional telemetry synchronization
```

<!-- End AGYIS-HARNESS -->

---

## Jimha Project Context & Multi-Stack Standards

### Active Technology Stacks & Architectural Roles

- **Frontend / Desktop UI (`typescript` / `desktop_gui` / `frontend`)**: TypeScript 6, Svelte 5 Runes, Pixi.js v8, Vite 8, Vitest 5 (`happy-dom`) in `src/`.
- **Native Desktop Backend & Audio/Input (`rust` / `audio` / `desktop_gui`)**: Rust (Edition 2021), Tauri v2, `rodio`, `gilrs`, and Wayland/KWin kiosk integration in `src-tauri/`.
- **Systems, Packaging & Automation (`systems` / `shell`)**: Bash scripts in `scripts/`, Arch `PKGBUILD`, Flatpak (`org.purrfect.jimha.yml`), and XDG desktop/metainfo files.
- **Historical Archive**: The v1 Python prototype is archived in git ref `archive/python-prototype` (and removed from `main`) — **not** an active Python runtime stack.

### Full Multi-Stack Verification Commands

```bash
pnpm verify                                    # Full 7-tier gate (build, check, lint, clippy, cargo fmt, vitest, cargo test)
pnpm verify:diff                               # Fast diff gate (eslint diff, vitest related, cargo clippy)
pnpm test:diff                                 # Sub-second Vitest diff-targeted tests
pnpm test:rust                                 # Rust unit tests (cargo test --manifest-path src-tauri/Cargo.toml)
pnpm clippy                                    # Rust Clippy strict lints (-D warnings)
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
pnpm tauri:dev                                 # Launch Tauri desktop dev mode
pnpm tauri:build                               # Build Tauri desktop binary (--no-bundle)
agyis test && agyis test --diff                # Harness verification & completion-fence clearance
```

### Global Layer 1 Skills (Single-Source)

Do **not** copy global plugin skills into `.agents/skills/`. Use the globally loaded Layer 1 skills directly:

- `agyis-stack-typescript`, `agyis-test-node`, `modern-web-guidance`, `agyis-test-harmonize`
- `agyis-test-cargo`, `agyis-stack-systems`, `agyis-stack-shell`
- `display-ops`, `audio-ops`

### Sovereign & Child-Safety Domain Invariants

- Follow `docs/DAD_MODE_INVARIANTS.md` and `docs/ARCHITECTURE.md`: 100% air-gapped sovereign app (0 network sockets/telemetry), 25-bubble FIFO ceiling, 2.5s parent hold-to-exit gate, and strict Rust safety (`unsafe_code = "forbid"`, `unwrap_used = "deny"`).
