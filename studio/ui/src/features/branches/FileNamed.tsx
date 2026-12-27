import type { Model } from "~/lib/model";
import { Id, Spec } from "~/ui/text";

const BRICK = /(?:^|\/)specs\/bricks\/(.+)\.md$/;
/** A spec by the name people know it by, any other file by its place. */
export function FileNamed({ path, m }: { path: string; m: Model }) {
  const id = BRICK.exec(path)?.[1];
  return (
    <>
      {id && m.bricks.has(id) && <Spec>{m.title(id)}</Spec>} <Id>{path}</Id>
    </>
  );
}
