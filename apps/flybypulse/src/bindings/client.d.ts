import { Board } from './types.js';
import { Result, AssembledTransaction, Client as ContractClient, ClientOptions as ContractClientOptions, MethodOptions, ExternalExecutableRef } from '@stellar/stellar-sdk/contract';
import { Address } from '@stellar/stellar-sdk';
export interface Client {
    /**
     * Whether the board is on a session right now.
     */
    away(options?: MethodOptions): Promise<AssembledTransaction<boolean>>;
    /**
     * Hands the board to a session. The hub refuses one that is away already.
     */
    open(args: {
        operator: number;
        engine_app: Uint8Array;
    }, options?: MethodOptions): Promise<AssembledTransaction<bigint>>;
    /**
     * The board on Stellar: the last committed one while it is on a session.
     */
    board(options?: MethodOptions): Promise<AssembledTransaction<Result<Board, Error>>>;
    /**
     * Asks the session to bring the board home.
     */
    close(options?: MethodOptions): Promise<AssembledTransaction<number>>;
    /**
     * Takes the board back from a session that did not answer `close`.
     */
    rollback(options?: MethodOptions): Promise<AssembledTransaction<Result<Board, Error>>>;
    /**
     * The rule Stellar holds a session to: no reaction ever goes down.
     */
    flyby_check(args: {
        key: Uint8Array;
        old: Uint8Array;
        new: Uint8Array;
    }, options?: MethodOptions): Promise<AssembledTransaction<Result<null, Error>>>;
    flyby_undelegate(args: {
        key: Uint8Array;
        state: Uint8Array;
    }, options?: MethodOptions): Promise<AssembledTransaction<Result<null, Error>>>;
}
export declare class Client extends ContractClient {
    readonly options: ContractClientOptions;
    constructor(options: ContractClientOptions);
    static deploy<T = Client>(args: {
        hub: string | Address;
        owner: string | Address;
    }, options: MethodOptions & Omit<ContractClientOptions, 'contractId'> & {
        salt?: Uint8Array;
        address?: string;
    } & ({
        wasmHash: Uint8Array | string;
        format?: "hex" | "base64";
        externalRef?: never;
    } | {
        externalRef: ExternalExecutableRef;
        wasmHash?: never;
        format?: never;
    })): Promise<AssembledTransaction<T>>;
    readonly fromJson: {
        away: (json: string) => AssembledTransaction<boolean>;
        open: (json: string) => AssembledTransaction<bigint>;
        board: (json: string) => AssembledTransaction<Result<Board, Error>>;
        close: (json: string) => AssembledTransaction<number>;
        rollback: (json: string) => AssembledTransaction<Result<Board, Error>>;
        flyby_check: (json: string) => AssembledTransaction<Result<null, Error>>;
        flyby_undelegate: (json: string) => AssembledTransaction<Result<null, Error>>;
    };
    /** @deprecated Use fromJson instead. */
    readonly fromJSON: {
        away: (json: string) => AssembledTransaction<boolean>;
        open: (json: string) => AssembledTransaction<bigint>;
        board: (json: string) => AssembledTransaction<Result<Board, Error>>;
        close: (json: string) => AssembledTransaction<number>;
        rollback: (json: string) => AssembledTransaction<Result<Board, Error>>;
        flyby_check: (json: string) => AssembledTransaction<Result<null, Error>>;
        flyby_undelegate: (json: string) => AssembledTransaction<Result<null, Error>>;
    };
}
