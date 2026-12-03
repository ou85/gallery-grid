import assert from "node:assert/strict";
import { test } from "node:test";
import { GalleryRotation } from "../components/image-deck.ts";
import { createTimeGridCells, moveTimeCard } from "../components/time-grid-layout.ts";

const photoSlots = Array.from({ length: 11 }, (_, index) => index);

test("Time Grid keeps one clock and eleven distinct photo slots through swaps", () => {
  assert.deepEqual(createTimeGridCells(11, () => 0.999), [...photoSlots, "time"]);
  let cells = createTimeGridCells(11, () => 0);
  for (let index = 0; index < 50; index++) {
    const previous = cells;
    cells = moveTimeCard(previous, (index % 11) / 11);

    assert.equal(cells.length, 12);
    assert.deepEqual(new Set(cells), new Set([...photoSlots, "time"]));
    assert.notEqual(cells.indexOf("time"), previous.indexOf("time"));
    assert.equal(cells.filter((cell, position) => cell !== previous[position]).length, 2);
  }
});

test("a time card without a photo to swap stays in place", () => {
  const cells = createTimeGridCells(0, () => 0);
  assert.deepEqual(cells, ["time"]);
  assert.equal(moveTimeCard(cells, 0.5), cells);
});

test("swapping a card changes position without restarting photo rotation or its cooldown", (t) => {
  t.mock.method(Math, "random", () => 0.99);
  const rotation = new GalleryRotation(Array.from({ length: 12 }, (_, id) => ({ id: String(id) })));
  rotation.resize(11, 0);
  rotation.advance(15_000);
  const transition = rotation.snapshot().pending;
  rotation.settle(transition, true, 16_000);

  const before = rotation.snapshot().frames;
  const cells = moveTimeCard(createTimeGridCells(11), 0.5);
  const photos = cells.filter((cell) => typeof cell === "number").map((slot) => before[slot]);
  assert.equal(new Set(photos).size, 11);
  assert.deepEqual(new Set(photos), new Set(before));
  assert.equal(rotation.advance(60_000), false);
  assert.deepEqual(rotation.snapshot().frames, before);
});
