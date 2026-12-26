import { createStore } from "./store";
import { reason, told } from "./told";

/** The one line that tells what just happened, or why it did not. */
export const status = createStore("");
export const say = (text: string) => status.set(told(text));
export const failed = (error: unknown) => status.set(reason(error));
