import { describe, expect, it } from "vitest";
import type { ComposerAttachment } from "@get-bb/plugin-sdk/app";
import { imageAttachmentMentionNodes, isImageAttachment } from "./attachments";

function image(path: string, name: string): ComposerAttachment {
  return { type: "localImage", path, name } as ComposerAttachment;
}

describe("imageAttachmentMentionNodes", () => {
  it("builds an attachment mention per image in order", () => {
    expect(
      imageAttachmentMentionNodes([
        image("/tmp/a.png", "a.png"),
        image("/tmp/b.jpg", "b.jpg"),
      ]),
    ).toEqual([
      {
        type: "mention",
        attrs: {
          mention: { kind: "attachment", path: "/tmp/a.png", label: "a.png" },
          serializedText: "@a.png",
        },
      },
      {
        type: "mention",
        attrs: {
          mention: { kind: "attachment", path: "/tmp/b.jpg", label: "b.jpg" },
          serializedText: "@b.jpg",
        },
      },
    ]);
  });

  it("skips files that are not images and falls back to the path as label", () => {
    const pdf = {
      type: "localFile",
      path: "/tmp/spec.pdf",
      name: "spec.pdf",
    } as ComposerAttachment;
    expect(
      imageAttachmentMentionNodes([pdf, image("/tmp/c.png", "  ")]),
    ).toEqual([
      {
        type: "mention",
        attrs: {
          mention: {
            kind: "attachment",
            path: "/tmp/c.png",
            label: "/tmp/c.png",
          },
          serializedText: "@/tmp/c.png",
        },
      },
    ]);
    expect(isImageAttachment(pdf)).toBe(false);
  });
});
