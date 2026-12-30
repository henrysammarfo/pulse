/**
* Error Enum: Error
*/
export declare const Error: {
    1: {
        message: string;
    };
    2: {
        message: string;
    };
    /**
     * A reaction went down.
     */
    3: {
        message: string;
    };
};
/**
 * Four reactions everyone shares: love, fire, clap and wow.
 */
export interface Board {
    clap: bigint;
    fire: bigint;
    love: bigint;
    wow: bigint;
}
