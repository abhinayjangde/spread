
import type { Loaders } from "./lib/loaders.js";

export interface JWTUser {
    id: string;
    email: string;
}
export interface GraphqlContext {
    user: JWTUser | null | undefined
    loaders: Loaders
}