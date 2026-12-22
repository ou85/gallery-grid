import assert from "node:assert/strict";
import { test } from "node:test";
import { galleryThumbnailSrcSet, galleryThumbnailUrl } from "../lib/cloudinary-image-url.ts";

test("responsive gallery candidates preserve the original path and transformations", () => {
  const url = "https://res.cloudinary.com/demo/image/upload/v123/folder/photo.jpg";
  assert.equal(
    galleryThumbnailSrcSet(url),
    [300, 600, 900, 1200].map((width) =>
      `https://res.cloudinary.com/demo/image/upload/c_scale,w_${width}/q_auto:best/f_auto/v123/folder/photo.jpg ${width}w`
    ).join(", "),
  );
  assert.equal(galleryThumbnailSrcSet("https://example.com/image/upload/photo.jpg"), undefined);
  assert.equal(galleryThumbnailSrcSet("https://res.cloudinary.com/demo/image/fetch/photo.jpg"), undefined);
  assert.equal(galleryThumbnailUrl(url), "https://res.cloudinary.com/demo/image/upload/c_scale,w_300/q_auto/f_auto/v123/folder/photo.jpg");
});
