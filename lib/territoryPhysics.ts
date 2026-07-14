import { TerritoryId } from "@/lib/territory";

export type WorldPoint = { x: number; y: number };

type CircleCollider = {
  kind: "circle";
  x: number;
  y: number;
  radius: number;
};

type RectCollider = {
  kind: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
};

export type TerritoryCollider = CircleCollider | RectCollider;

const colliders: Record<TerritoryId, TerritoryCollider[]> = {
  jardin: [
    { kind: "circle", x: 28, y: 48, radius: 9 },
    { kind: "circle", x: 68, y: 62, radius: 8 },
    { kind: "rect", x: 0, y: 0, width: 100, height: 23 },
  ],
  foret: [
    { kind: "rect", x: 65, y: 28, width: 25, height: 29 },
    { kind: "circle", x: 20, y: 58, radius: 8 },
    { kind: "rect", x: 0, y: 0, width: 100, height: 24 },
  ],
  fleuve: [
    { kind: "rect", x: 0, y: 44, width: 100, height: 19 },
    { kind: "circle", x: 64, y: 58, radius: 7 },
    { kind: "rect", x: 0, y: 0, width: 100, height: 23 },
  ],
  observatoire: [
    { kind: "circle", x: 66, y: 42, radius: 9 },
    { kind: "circle", x: 35, y: 58, radius: 11 },
    { kind: "rect", x: 0, y: 0, width: 100, height: 22 },
  ],
  sommets: [
    { kind: "circle", x: 69, y: 31, radius: 8 },
    { kind: "circle", x: 34, y: 67, radius: 6 },
    { kind: "rect", x: 0, y: 0, width: 100, height: 24 },
  ],
  temple: [
    { kind: "rect", x: 32, y: 20, width: 40, height: 33 },
    { kind: "circle", x: 30, y: 72, radius: 7 },
    { kind: "rect", x: 0, y: 0, width: 100, height: 22 },
  ],
  volcan: [
    { kind: "circle", x: 56, y: 32, radius: 12 },
    { kind: "circle", x: 27, y: 68, radius: 7 },
    { kind: "rect", x: 0, y: 0, width: 100, height: 22 },
  ],
  ciel: [
    { kind: "rect", x: 0, y: 0, width: 100, height: 24 },
    { kind: "circle", x: 50, y: 56, radius: 12 },
  ],
};

const walkBounds = { minX: 6, maxX: 94, minY: 27, maxY: 92 };

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function inside(point: WorldPoint, collider: TerritoryCollider, padding = 2.3) {
  if (collider.kind === "circle") {
    return Math.hypot(point.x - collider.x, point.y - collider.y) < collider.radius + padding;
  }
  return (
    point.x > collider.x - padding &&
    point.x < collider.x + collider.width + padding &&
    point.y > collider.y - padding &&
    point.y < collider.y + collider.height + padding
  );
}

export function isWalkable(territory: TerritoryId, point: WorldPoint) {
  const bounded =
    point.x >= walkBounds.minX &&
    point.x <= walkBounds.maxX &&
    point.y >= walkBounds.minY &&
    point.y <= walkBounds.maxY;
  return bounded && !colliders[territory].some((collider) => inside(point, collider));
}

export function resolveMovement(territory: TerritoryId, from: WorldPoint, target: WorldPoint): WorldPoint {
  const boundedTarget = {
    x: clamp(target.x, walkBounds.minX, walkBounds.maxX),
    y: clamp(target.y, walkBounds.minY, walkBounds.maxY),
  };

  const distance = Math.hypot(boundedTarget.x - from.x, boundedTarget.y - from.y);
  const steps = Math.max(1, Math.ceil(distance / 1.5));
  let current = { ...from };

  for (let step = 1; step <= steps; step += 1) {
    const candidate = {
      x: from.x + ((boundedTarget.x - from.x) * step) / steps,
      y: from.y + ((boundedTarget.y - from.y) * step) / steps,
    };
    if (isWalkable(territory, candidate)) {
      current = candidate;
      continue;
    }

    const slideX = { x: candidate.x, y: current.y };
    const slideY = { x: current.x, y: candidate.y };
    if (isWalkable(territory, slideX)) current = slideX;
    else if (isWalkable(territory, slideY)) current = slideY;
    else break;
  }

  return {
    x: Math.round(current.x * 10) / 10,
    y: Math.round(current.y * 10) / 10,
  };
}

export function nudgeMovement(territory: TerritoryId, from: WorldPoint, dx: number, dy: number) {
  return resolveMovement(territory, from, { x: from.x + dx, y: from.y + dy });
}

export function getTerritoryColliders(territory: TerritoryId) {
  return colliders[territory];
}
