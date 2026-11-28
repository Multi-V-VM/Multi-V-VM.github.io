---
title: Get started
description: Prepare the MVVM toolchain and try a local WebAssembly checkpoint-and-restore workflow.
---

# Make your first move

Start with a local checkpoint-and-restore experiment. Once this works on one host, use the [architecture guide](../architecture/index.md) to understand the additional requirements for migration between hosts.

## 1. Get the source

Clone the repository with its submodules:

```bash
git clone --recurse-submodules https://github.com/Multi-V-VM/MVVM.git
cd MVVM
```

For an existing checkout, initialize missing submodules with:

```bash
git submodule update --init --recursive
```

## 2. Prepare the runtime

MVVM uses a native toolchain and a modified WAMR compiler. Prepare the following before running the examples:

| Requirement | Purpose |
| --- | --- |
| CMake 3.22 or later and a C++23-capable compiler | Build the native MVVM executables. |
| LLVM development tools | Build the modified AOT compiler. |
| WASI SDK | Compile application code into a WASI WebAssembly module. |
| Native dependencies and initialized submodules | Provide runtime, serialization, logging, and platform libraries. |
| The project's modified `wamrc` | Add MVVM checkpoint instrumentation to the AOT module. |

Use the build workflow for your platform as the repository's build recipe:

- [Linux build workflow](https://github.com/Multi-V-VM/MVVM/blob/main/.github/workflows/build-ubuntu.yml)
- [macOS build workflow](https://github.com/Multi-V-VM/MVVM/blob/main/.github/workflows/build-macos.yml)
- [Windows build workflow](https://github.com/Multi-V-VM/MVVM/blob/main/.github/workflows/build-windows.yml)

Build dependencies, SDK paths, and optional backends vary by platform. Check the workflow and `CMakeLists.txt` in your checked-out revision. After installing its prerequisites and building the modified compiler, the native build follows this pattern:

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
```

You need `MVVM_checkpoint`, `MVVM_restore`, the project's `wamrc`, and a WASI module such as `app.wasm` for the next steps. The commands below assume the two MVVM executables and the module are in the current directory, and `wamrc` is on `PATH`.

!!! note "Use the project's compiler"
    A stock WAMR compiler does not necessarily provide MVVM's checkpoint flags. Build `wamrc` from the project's `lib/wasm-micro-runtime` submodule using the platform workflow.

## 3. Compile with checkpoint instrumentation

Given your `app.wasm` module, compile an AOT executable for the current host:

```bash
wamrc --opt-level=3 --disable-aux-stack-check \
  --enable-counter-loop-checkpoint \
  -o app.aot app.wasm
```

This example enables counter-based loop checkpoints. The workload must execute long enough to reach the selected checkpoint counter.

## 4. Save a checkpoint

```bash
./MVVM_checkpoint -t app.aot -c 100000
```

The `-t` argument selects the module and `-c` selects the instrumented counter threshold. Adjust the threshold for your workload. Pass application arguments with `-a` and environment variables with `-e` when needed.

For this file-based workflow, the runtime writes the checkpoint alongside the module as `app.bin`. Confirm that checkpointing has completed and that the file exists before restoring.

## 5. Restore execution

```bash
./MVVM_restore -t app.aot
```

The restore process reads `app.bin` and reconstructs execution using the matching module. Keep the module, checkpoint, and any required external files available to the process.

This is a local restoration example. For a different host architecture, compile the same module for that destination and provide a compatible runtime; do not reuse a native AOT binary built for another architecture.

## Useful options

| Option | Checkpoint tool behavior |
| --- | --- |
| `-t`, `--target` | Select the WebAssembly or AOT module. |
| `-c`, `--count` | Select the checkpoint counter. |
| `-a`, `--arg` | Supply application arguments. |
| `-e`, `--env` | Supply environment entries. |
| `-d`, `--dir` | Expose directories to the WASI environment. |
| `-f`, `--function` | Select a function index for checkpoint debugging. |
| `-x`, `--function_count` | Select a function invocation count. |

Use `-c` separately from function-based `-f` / `-x` selection. Options differ between the checkpoint and restore executables; inspect your build directly:

```bash
./MVVM_checkpoint --help
./MVVM_restore --help
```

## If something doesn't work

- **Unknown compiler option:** confirm that `wamrc` comes from MVVM's modified WAMR submodule.
- **No usable checkpoint:** confirm that the application reached the chosen checkpoint and finished writing `app.bin`.
- **Missing resources on restore:** check exposed directories, files, environment settings, and any network configuration.
- **Different destination architecture:** provide the matching host-specific AOT build and runtime features.

For help, [open an issue](https://github.com/Multi-V-VM/MVVM/issues) with your revision, platform, build configuration, command, and error output.
