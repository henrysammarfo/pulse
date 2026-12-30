// Generated from flybypulse.rv32a - FlybyApp interface v0.1.0
// Generated from flybypulse.rv32a - Pulse interface v0.1.0
// DO NOT EDIT. Re-run codegen to update.

import * as __gh_protocol from "@thruputchain/protocol";
import * as __gh_protocol_utils from "@thruputchain/protocol/utils";
import * as __gh_contract_spec from "@thruputchain/contract-spec";
import * as __gh_client_contract from "@thruputchain/client/contract";

const __gh_s = __gh_contract_spec.contractSpecString;

const __gh_entrypoints = {
  FlybyApp: {
    v0_1: {
      flybyReceive: __gh_protocol.contractEntrypointID(__gh_protocol_utils.fromHex("cfeea54a3b0857b7")),
      flybyRelease: __gh_protocol.contractEntrypointID(__gh_protocol_utils.fromHex("309a240177029fe7")),
    },
  },
  Pulse: {
    v0_1: {
      board: __gh_protocol.contractEntrypointID(__gh_protocol_utils.fromHex("8a90721f7ce6e717")),
      here: __gh_protocol.contractEntrypointID(__gh_protocol_utils.fromHex("4bf6fb0923cc08e6")),
      initialize: __gh_protocol.contractEntrypointID(__gh_protocol_utils.fromHex("6dce7ae48831552f")),
      react: __gh_protocol.contractEntrypointID(__gh_protocol_utils.fromHex("6c9f9903c0872fe7")),
      save: __gh_protocol.contractEntrypointID(__gh_protocol_utils.fromHex("8330e42ff00686d3")),
    },
  },
} as const;

export namespace flyby_engine {

  export namespace v0_1 {

    export type StellarAddress =
      { case: "Account"; value: readonly [__gh_client_contract.FixedBytes<32>] }
      | { case: "Contract"; value: readonly [__gh_client_contract.FixedBytes<32>] };
  }
}

export namespace flybypulse {

  export namespace v0_1 {

    export interface Config { "port": __gh_protocol.ContractAddress; "home": __gh_codegen.flyby_engine$v0_1$StellarAddress; }

    export type PulseError = 1n | 2n | 3n | 4n | 5n | 6n;

    export interface ReactEvent extends __gh_client_contract.DecodedContractEvent<
      "ReactEvent",
      { "delegation": bigint },
      { "kind": bigint; "love": bigint; "fire": bigint; "clap": bigint; "wow": bigint }
    > {}

    export interface ReactEventFilter {
      "delegation"?: __gh_client_contract.ContractEventFilterValue<bigint>;
    }

    export interface SaveEvent extends __gh_client_contract.DecodedContractEvent<
      "SaveEvent",
      { "delegation": bigint },
      { "total": bigint }
    > {}

    export interface SaveEventFilter {
      "delegation"?: __gh_client_contract.ContractEventFilterValue<bigint>;
    }

    export namespace record {

      export interface Board { "love": bigint; "fire": bigint; "clap": bigint; "wow": bigint; }
    }
  }
}

export namespace FlybyApp {

  export namespace v0_1 {

    export interface FlybyReceiveArgs {
      delegation: bigint;
      app: __gh_codegen.flyby_engine$v0_1$StellarAddress;
      key: globalThis.Uint8Array;
      state: globalThis.Uint8Array;
      data: globalThis.Uint8Array;
    }
    export type FlybyReceiveResult = void;

    export interface FlybyReleaseArgs {
      delegation: bigint;
    }
    export type FlybyReleaseResult = void;

    export type DeclaredException = never;
    export type Exception = __gh_client_contract.ContractException<DeclaredException>;
  }
}

export namespace Pulse {

  export namespace v0_1 {

    export interface BoardArgs {
      delegation: bigint;
    }
    export type BoardResult = __gh_codegen.flybypulse$v0_1$record$Board | null;

    export type HereArgs = void;
    export type HereResult = bigint | null;

    export interface InitializeArgs {
      config: __gh_codegen.flybypulse$v0_1$Config;
    }
    export type InitializeResult = void;

    export interface ReactArgs {
      delegation: bigint;
      kind: bigint;
    }
    export type ReactResult = void;

    export interface SaveArgs {
      delegation: bigint;
    }
    export type SaveResult = void;

    export type DeclaredException =
      {
        kind: "declared";
        name: "PulseError";
        selector: 0x79a661f4d4d9bab0n;
        value: __gh_codegen.flybypulse$v0_1$PulseError;
      };
    export type Exception = __gh_client_contract.ContractException<DeclaredException>;
  }
}

export const spec: __gh_client_contract.ContractSpec = {
  interfaces: [
    {
      name: __gh_s("FlybyApp"),
      vers: __gh_s("0.1.0"),
      throws: [
      ],
      methods: [
        {
          name: __gh_s("flyby_receive"),
          args: [
            { name: __gh_s("delegation"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
            { name: __gh_s("app"), ty: { v: __gh_contract_spec.ContractTypeKind.Named, named: { name: { crate_name: __gh_s("flyby-engine"), major: __gh_s("0.1"), module_path: __gh_s("flyby_engine"), declared: __gh_s("StellarAddress") }, args: [] } } },
            { name: __gh_s("key"), ty: { v: __gh_contract_spec.ContractTypeKind.Vector, vector: { element: { v: __gh_contract_spec.ContractTypeKind.U8 }, max_len: 128n } } },
            { name: __gh_s("state"), ty: { v: __gh_contract_spec.ContractTypeKind.Vector, vector: { element: { v: __gh_contract_spec.ContractTypeKind.U8 }, max_len: 4096n } } },
            { name: __gh_s("data"), ty: { v: __gh_contract_spec.ContractTypeKind.Vector, vector: { element: { v: __gh_contract_spec.ContractTypeKind.U8 }, max_len: 768n } } },
          ],
          return_type: { v: __gh_contract_spec.ContractTypeKind.Void },
          effect: __gh_client_contract.ContractMethodEffect.EffectStateChanging,
        },
        {
          name: __gh_s("flyby_release"),
          args: [
            { name: __gh_s("delegation"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
          ],
          return_type: { v: __gh_contract_spec.ContractTypeKind.Void },
          effect: __gh_client_contract.ContractMethodEffect.EffectStateChanging,
        },
      ],
    },
    {
      name: __gh_s("Pulse"),
      vers: __gh_s("0.1.0"),
      throws: [
        { selector: 0x79a661f4d4d9bab0n, ty: { v: __gh_contract_spec.ContractTypeKind.Named, named: { name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse"), declared: __gh_s("PulseError") }, args: [] } } },
      ],
      methods: [
        {
          name: __gh_s("board"),
          args: [
            { name: __gh_s("delegation"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
          ],
          return_type: { v: __gh_contract_spec.ContractTypeKind.Option, option_inner: { v: __gh_contract_spec.ContractTypeKind.Named, named: { name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse::record"), declared: __gh_s("Board") }, args: [] } } },
          effect: null,
        },
        {
          name: __gh_s("here"),
          args: [
          ],
          return_type: { v: __gh_contract_spec.ContractTypeKind.Option, option_inner: { v: __gh_contract_spec.ContractTypeKind.U64 } },
          effect: null,
        },
        {
          name: __gh_s("initialize"),
          args: [
            { name: __gh_s("config"), ty: { v: __gh_contract_spec.ContractTypeKind.Named, named: { name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse"), declared: __gh_s("Config") }, args: [] } } },
          ],
          return_type: { v: __gh_contract_spec.ContractTypeKind.Void },
          effect: null,
        },
        {
          name: __gh_s("react"),
          args: [
            { name: __gh_s("delegation"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
            { name: __gh_s("kind"), ty: { v: __gh_contract_spec.ContractTypeKind.U32 } },
          ],
          return_type: { v: __gh_contract_spec.ContractTypeKind.Void },
          effect: null,
        },
        {
          name: __gh_s("save"),
          args: [
            { name: __gh_s("delegation"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
          ],
          return_type: { v: __gh_contract_spec.ContractTypeKind.Void },
          effect: null,
        },
      ],
    },
  ],
  type_defs: [
    {
      v: __gh_contract_spec.ContractTypeDefKind.TypeDefUnion,
      union_def: {
        name: { crate_name: __gh_s("flyby-engine"), major: __gh_s("0.1"), module_path: __gh_s("flyby_engine"), declared: __gh_s("StellarAddress") },
        type_params: [],
        cases: [
          {
            name: __gh_s("Account"),
            discriminant: 0n,
            case_type: { v: __gh_contract_spec.ContractUnionCaseKind.UnionCaseTuple, tuple: [{ v: __gh_contract_spec.ContractTypeKind.Array, array: { element: { v: __gh_contract_spec.ContractTypeKind.U8 }, len: 32n } }] },
          },
          {
            name: __gh_s("Contract"),
            discriminant: 1n,
            case_type: { v: __gh_contract_spec.ContractUnionCaseKind.UnionCaseTuple, tuple: [{ v: __gh_contract_spec.ContractTypeKind.Array, array: { element: { v: __gh_contract_spec.ContractTypeKind.U8 }, len: 32n } }] },
          },
        ],
      },
    },
    {
      v: __gh_contract_spec.ContractTypeDefKind.TypeDefStruct,
      struct_def: {
        name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse"), declared: __gh_s("Config") },
        type_params: [],
        fields: [
          { name: __gh_s("port"), ty: { v: __gh_contract_spec.ContractTypeKind.Address } },
          { name: __gh_s("home"), ty: { v: __gh_contract_spec.ContractTypeKind.Named, named: { name: { crate_name: __gh_s("flyby-engine"), major: __gh_s("0.1"), module_path: __gh_s("flyby_engine"), declared: __gh_s("StellarAddress") }, args: [] } } },
        ],
      },
    },
    {
      v: __gh_contract_spec.ContractTypeDefKind.TypeDefEnum,
      enum_def: {
        name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse"), declared: __gh_s("PulseError") },
        variants: [
          { name: __gh_s("AlreadyInitialized"), value: 1n },
          { name: __gh_s("Stranger"), value: 2n },
          { name: __gh_s("NotAllowed"), value: 3n },
          { name: __gh_s("NotHere"), value: 4n },
          { name: __gh_s("BadState"), value: 5n },
          { name: __gh_s("NoSuchReaction"), value: 6n },
        ],
      },
    },
    {
      v: __gh_contract_spec.ContractTypeDefKind.TypeDefStruct,
      struct_def: {
        name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse::record"), declared: __gh_s("Board") },
        type_params: [],
        fields: [
          { name: __gh_s("love"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
          { name: __gh_s("fire"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
          { name: __gh_s("clap"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
          { name: __gh_s("wow"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
        ],
      },
    },
  ],
  events: [
    {
      name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse"), declared: __gh_s("ReactEvent") },
      signature: __gh_protocol.topic(__gh_protocol_utils.fromHex("da34a613e4b880b67cbfe7ad5b1413865fd4c1232fee14d975a13e51b2e020f1")),
      topics: [
        { name: __gh_s("delegation"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
      ],
      fields: [
        { name: __gh_s("kind"), ty: { v: __gh_contract_spec.ContractTypeKind.U32 } },
        { name: __gh_s("love"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
        { name: __gh_s("fire"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
        { name: __gh_s("clap"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
        { name: __gh_s("wow"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
      ],
    },
    {
      name: { crate_name: __gh_s("flybypulse"), major: __gh_s("0.1"), module_path: __gh_s("flybypulse"), declared: __gh_s("SaveEvent") },
      signature: __gh_protocol.topic(__gh_protocol_utils.fromHex("41a842666c4e879f027094f1e4f5705fbdcfb296b624260ed35b333365d4561a")),
      topics: [
        { name: __gh_s("delegation"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
      ],
      fields: [
        { name: __gh_s("total"), ty: { v: __gh_contract_spec.ContractTypeKind.U64 } },
      ],
    },
  ],
};

const __gh_codecs = __gh_client_contract.createContractCodecContext(spec.type_defs);

export const FlybyApp = {
  v0_1: {
    /** Declared effect: stateChanging. Author declaration; not compiler/runtime enforced. */
    flybyReceive: __gh_client_contract.defineContractMethod<
      FlybyApp.v0_1.FlybyReceiveArgs,
      FlybyApp.v0_1.FlybyReceiveResult,
      FlybyApp.v0_1.DeclaredException
    >({
      interfaceName: "FlybyApp",
      interfaceVersion: "0.1.0",
      abiName: "flyby_receive",
      publicName: "flybyReceive",
      entrypoint: __gh_entrypoints.FlybyApp.v0_1.flybyReceive,
      effect: spec.interfaces[0]!.methods[0]!.effect,
      args: [
        {
          abiName: "delegation",
          publicName: "delegation",
          type: spec.interfaces[0]!.methods[0]!.args[0]!.ty,
        },
        {
          abiName: "app",
          publicName: "app",
          type: spec.interfaces[0]!.methods[0]!.args[1]!.ty,
        },
        {
          abiName: "key",
          publicName: "key",
          type: spec.interfaces[0]!.methods[0]!.args[2]!.ty,
        },
        {
          abiName: "state",
          publicName: "state",
          type: spec.interfaces[0]!.methods[0]!.args[3]!.ty,
        },
        {
          abiName: "data",
          publicName: "data",
          type: spec.interfaces[0]!.methods[0]!.args[4]!.ty,
        },
      ],
      returnType: spec.interfaces[0]!.methods[0]!.return_type,
      throws: [
      ],
      codecs: __gh_codecs,
    }),
    /** Declared effect: stateChanging. Author declaration; not compiler/runtime enforced. */
    flybyRelease: __gh_client_contract.defineContractMethod<
      FlybyApp.v0_1.FlybyReleaseArgs,
      FlybyApp.v0_1.FlybyReleaseResult,
      FlybyApp.v0_1.DeclaredException
    >({
      interfaceName: "FlybyApp",
      interfaceVersion: "0.1.0",
      abiName: "flyby_release",
      publicName: "flybyRelease",
      entrypoint: __gh_entrypoints.FlybyApp.v0_1.flybyRelease,
      effect: spec.interfaces[0]!.methods[1]!.effect,
      args: [
        {
          abiName: "delegation",
          publicName: "delegation",
          type: spec.interfaces[0]!.methods[1]!.args[0]!.ty,
        },
      ],
      returnType: spec.interfaces[0]!.methods[1]!.return_type,
      throws: [
      ],
      codecs: __gh_codecs,
    }),
  },
} as const;

export const Pulse = {
  v0_1: {
    board: __gh_client_contract.defineContractMethod<
      Pulse.v0_1.BoardArgs,
      Pulse.v0_1.BoardResult,
      Pulse.v0_1.DeclaredException
    >({
      interfaceName: "Pulse",
      interfaceVersion: "0.1.0",
      abiName: "board",
      publicName: "board",
      entrypoint: __gh_entrypoints.Pulse.v0_1.board,
      effect: spec.interfaces[1]!.methods[0]!.effect,
      args: [
        {
          abiName: "delegation",
          publicName: "delegation",
          type: spec.interfaces[1]!.methods[0]!.args[0]!.ty,
        },
      ],
      returnType: spec.interfaces[1]!.methods[0]!.return_type,
      throws: [
        {
          selector: 0x79a661f4d4d9bab0n,
          name: "PulseError",
          type: spec.interfaces[1]!.throws[0]!.ty,
        },
      ],
      codecs: __gh_codecs,
    }),
    here: __gh_client_contract.defineContractMethod<
      Pulse.v0_1.HereArgs,
      Pulse.v0_1.HereResult,
      Pulse.v0_1.DeclaredException
    >({
      interfaceName: "Pulse",
      interfaceVersion: "0.1.0",
      abiName: "here",
      publicName: "here",
      entrypoint: __gh_entrypoints.Pulse.v0_1.here,
      effect: spec.interfaces[1]!.methods[1]!.effect,
      args: [
      ],
      returnType: spec.interfaces[1]!.methods[1]!.return_type,
      throws: [
        {
          selector: 0x79a661f4d4d9bab0n,
          name: "PulseError",
          type: spec.interfaces[1]!.throws[0]!.ty,
        },
      ],
      codecs: __gh_codecs,
    }),
    initialize: __gh_client_contract.defineContractMethod<
      Pulse.v0_1.InitializeArgs,
      Pulse.v0_1.InitializeResult,
      Pulse.v0_1.DeclaredException
    >({
      interfaceName: "Pulse",
      interfaceVersion: "0.1.0",
      abiName: "initialize",
      publicName: "initialize",
      entrypoint: __gh_entrypoints.Pulse.v0_1.initialize,
      effect: spec.interfaces[1]!.methods[2]!.effect,
      args: [
        {
          abiName: "config",
          publicName: "config",
          type: spec.interfaces[1]!.methods[2]!.args[0]!.ty,
        },
      ],
      returnType: spec.interfaces[1]!.methods[2]!.return_type,
      throws: [
        {
          selector: 0x79a661f4d4d9bab0n,
          name: "PulseError",
          type: spec.interfaces[1]!.throws[0]!.ty,
        },
      ],
      codecs: __gh_codecs,
    }),
    react: __gh_client_contract.defineContractMethod<
      Pulse.v0_1.ReactArgs,
      Pulse.v0_1.ReactResult,
      Pulse.v0_1.DeclaredException
    >({
      interfaceName: "Pulse",
      interfaceVersion: "0.1.0",
      abiName: "react",
      publicName: "react",
      entrypoint: __gh_entrypoints.Pulse.v0_1.react,
      effect: spec.interfaces[1]!.methods[3]!.effect,
      args: [
        {
          abiName: "delegation",
          publicName: "delegation",
          type: spec.interfaces[1]!.methods[3]!.args[0]!.ty,
        },
        {
          abiName: "kind",
          publicName: "kind",
          type: spec.interfaces[1]!.methods[3]!.args[1]!.ty,
        },
      ],
      returnType: spec.interfaces[1]!.methods[3]!.return_type,
      throws: [
        {
          selector: 0x79a661f4d4d9bab0n,
          name: "PulseError",
          type: spec.interfaces[1]!.throws[0]!.ty,
        },
      ],
      codecs: __gh_codecs,
    }),
    save: __gh_client_contract.defineContractMethod<
      Pulse.v0_1.SaveArgs,
      Pulse.v0_1.SaveResult,
      Pulse.v0_1.DeclaredException
    >({
      interfaceName: "Pulse",
      interfaceVersion: "0.1.0",
      abiName: "save",
      publicName: "save",
      entrypoint: __gh_entrypoints.Pulse.v0_1.save,
      effect: spec.interfaces[1]!.methods[4]!.effect,
      args: [
        {
          abiName: "delegation",
          publicName: "delegation",
          type: spec.interfaces[1]!.methods[4]!.args[0]!.ty,
        },
      ],
      returnType: spec.interfaces[1]!.methods[4]!.return_type,
      throws: [
        {
          selector: 0x79a661f4d4d9bab0n,
          name: "PulseError",
          type: spec.interfaces[1]!.throws[0]!.ty,
        },
      ],
      codecs: __gh_codecs,
    }),
  },
} as const;

export const flybypulse = {
  v0_1: {
    PulseError: {
      "AlreadyInitialized": 1n,
      "Stranger": 2n,
      "NotAllowed": 3n,
      "NotHere": 4n,
      "BadState": 5n,
      "NoSuchReaction": 6n,
    },
    ReactEvent: __gh_client_contract.defineContractEvent<
      "ReactEvent",
      flybypulse.v0_1.ReactEvent["topics"],
      flybypulse.v0_1.ReactEvent["fields"],
      flybypulse.v0_1.ReactEventFilter
    >({
      name: "ReactEvent",
      signature: spec.events[0]!.signature,
      topics: [
        {
          name: "delegation",
          type: spec.events[0]!.topics[0]!.ty,
          representation: "u64",
        },
      ],
      fields: [
        { name: "kind", type: spec.events[0]!.fields[0]!.ty },
        { name: "love", type: spec.events[0]!.fields[1]!.ty },
        { name: "fire", type: spec.events[0]!.fields[2]!.ty },
        { name: "clap", type: spec.events[0]!.fields[3]!.ty },
        { name: "wow", type: spec.events[0]!.fields[4]!.ty },
      ],
      codecs: __gh_codecs,
    }),
    SaveEvent: __gh_client_contract.defineContractEvent<
      "SaveEvent",
      flybypulse.v0_1.SaveEvent["topics"],
      flybypulse.v0_1.SaveEvent["fields"],
      flybypulse.v0_1.SaveEventFilter
    >({
      name: "SaveEvent",
      signature: spec.events[1]!.signature,
      topics: [
        {
          name: "delegation",
          type: spec.events[1]!.topics[0]!.ty,
          representation: "u64",
        },
      ],
      fields: [
        { name: "total", type: spec.events[1]!.fields[0]!.ty },
      ],
      codecs: __gh_codecs,
    }),
  },
} as const;

export type FlybyAppEvent = flybypulse.v0_1.ReactEvent | flybypulse.v0_1.SaveEvent;

export function decodeEvent(__gh_event: { topics: globalThis.Uint8Array[]; data: globalThis.Uint8Array }): FlybyAppEvent | null {
  return flybypulse.v0_1.ReactEvent.decode(__gh_event) ?? flybypulse.v0_1.SaveEvent.decode(__gh_event);
}

// The types the namespaces above refer to, under names no declaration can capture.
export namespace __gh_codegen {
  export type flyby_engine$v0_1$StellarAddress = flyby_engine.v0_1.StellarAddress;
  export type flybypulse$v0_1$Config = flybypulse.v0_1.Config;
  export type flybypulse$v0_1$PulseError = flybypulse.v0_1.PulseError;
  export type flybypulse$v0_1$record$Board = flybypulse.v0_1.record.Board;
}
