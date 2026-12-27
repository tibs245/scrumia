import type { Model } from "~/lib/model";
import { Id, Spec } from "~/ui/text";

const BRICK = /(?:^|\/)specs\/bricks\/(.+)\.md$/;
export const titleAt = (m: Model, path: string) => {
  const id = BRICK.exec(path)?.[1];
  if (id) return m.bricks.get(id)?.title;
  const decision = /(?:^|\/)specs\/decisions\/(.+)\.md$/.exec(path)?.[1];
  return decision && m.data.decisions.find((d) => d.id === decision)?.title.replaceAll("`", "");
};
/** A spec by the name people know it by, any other file by its place. */
export function FileNamed({ path, m }: { path: string; m: Model }) {
  const id = BRICK.exec(path)?.[1];
  return (
    <>
      {id && m.bricks.has(id) && <Spec>{m.title(id)}</Spec>} <Id>{path}</Id>
    </>
  );
}
