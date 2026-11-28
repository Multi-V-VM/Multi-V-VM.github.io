---
title: Architecture
description: How MVVM captures application state and restores execution across heterogeneous hosts.
---

# New host. Same execution.

MVVM (Migratable Velocity Virtual Machine) builds on the WebAssembly Micro Runtime, or WAMR, to checkpoint and restore stateful workloads. Its central idea is to represent execution state independently of the source machine so that a compatible runtime can reconstruct it elsewhere.

## A portable execution layer

WebAssembly provides a common module format; WASI supplies the system interface. MVVM's modified compiler and runtime add the instrumentation and state handling needed for migration.

| Layer | Role in the system |
| --- | --- |
| Application | A WebAssembly module containing the workload's logic. |
| Execution context | Linear memory, stack frames, and the state needed to resume execution. |
| System interface | WASI context and operation handling for resources outside the module. |
| Runtime | WAMR execution with MVVM checkpoint and migration control. |
| Host | The CPU architecture, operating system, and available accelerators. |

The portable module and the compiled executable are different artifacts. An ahead-of-time (AOT) binary targets a host architecture. Moving between architectures requires compatible AOT builds of the same module and compatible runtime configurations on both hosts.

## Checkpoint and restore

### 1. Capture a stable execution point

The modified `wamrc` compiler inserts checkpoint instrumentation. The runtime can stop at an instrumented execution counter or function checkpoint and capture the state needed for restoration.

Pointers into linear memory are represented as offsets so that the target can reconstruct them without depending on the source process's addresses.

### 2. Transfer the serialized state

MVVM serializes execution environments, module state, and associated runtime context. The checkpoint tool supports a local file path and network offload options; additional transports depend on the selected build configuration.

In the local-file workflow, a target named `app.aot` writes its checkpoint to `app.bin`. The restore tool locates that file from the target module's basename.

### 3. Rebuild and resume

The target instantiates the matching module, restores memory and execution environments, reconstructs the required system context, and resumes from the saved stack. WASI operations need explicit recovery handling because their state may live outside WebAssembly memory.

See the [quickstart](../getting-started/index.md) for a local checkpoint-and-restore example.

## Edge-to-cloud architecture

![MVVM architecture: a source host captures WebAssembly execution state, transfers it through a gateway, and a target host recreates memory, WASI state, and stack frames.](../assets/images/architecture.png){ .architecture-figure loading=lazy }

The project architecture combines a WebAssembly runtime, migration control, and a gateway for external communication. The diagram also presents the hardware-assisted isolation and enclave components of the broader research design. Availability depends on the host, runtime build, and accelerator backend.

## Agent workflows

Stateful AI applications combine model execution with tools, application logic, and external resources. Preserving this context creates several directions for exploration:

- **Checkpoint and branch:** explore multiple execution paths from a saved state.
- **Adaptive placement:** move work between local and remote resources as capacity and latency requirements change.
- **Edge-cloud collaboration:** retain sensitive work locally while exploring offload for other computation.
- **Recovery:** restore a saved workspace when an execution path needs to be revisited.

These workflows motivate the project; their behavior and performance depend on the workload and enabled components. The website's interactive diagrams illustrate the architecture rather than run a connected MVVM instance.

## Working with external state

A migration plan must account for more than the module's memory:

- Make required files and directories available on the destination.
- Match runtime features and module builds between hosts.
- Configure networking and the gateway when the workload uses sockets.
- Check the relevant backend documentation before migrating accelerator workloads.

## Explore the implementation

- [Runtime and migration source](https://github.com/Multi-V-VM/MVVM/tree/main/src)
- [Modified WebAssembly Micro Runtime](https://github.com/Multi-V-VM/wasm-micro-runtime)
- [Project documentation](https://github.com/Multi-V-VM/MVVM/tree/main/doc)
- [Research and citation](../research/index.md)
