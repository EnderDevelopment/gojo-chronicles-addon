import { world, system, ItemStack } from "@minecraft/server";

// Ability definitions: key -> { item, cooldown (ticks), name }
const ABILITIES = {
  infinity: { item: "minecraft:blue_dye", cooldown: 200, name: "Infinity" },
  lapse: { item: "minecraft:cyan_dye", cooldown: 100, name: "Lapse: Blue" },
  reversal: { item: "minecraft:red_dye", cooldown: 100, name: "Reversal: Red" },
  purple: { item: "minecraft:purple_dye", cooldown: 600, name: "Hollow Purple" },
  rct: { item: "minecraft:glistering_melon_slice", cooldown: 600, name: "Reverse Cursed Technique" },
  void: { item: "minecraft:echo_shard", cooldown: 1200, name: "Unlimited Void" }
};

/** @type {Map<string, {ability: string, readyTick: number}>} */
const cooldowns = new Map();
/** @type {Map<string, number>} player id -> infinity end tick */
const infinityActive = new Map();
/** @type {Map<string, number>} player id -> void end tick */
const voidActive = new Map();

const now = () => system.currentTick;

function keyOf(player, ability) {
  return `${player.id}:${ability}`;
}

function getCooldown(player, ability) {
  const entry = cooldowns.get(keyOf(player, ability));
  if (!entry) return 0;
  const remaining = entry.readyTick - now();
  return remaining > 0 ? remaining : 0;
}

function setCooldown(player, ability, ticks) {
  cooldowns.set(keyOf(player, ability), { ability, readyTick: now() + ticks });
}

function actionbar(player, text) {
  player.onScreenDisplay.setActionBar(text);
}

function particles(player, name, positions) {
  // Mobile-optimized: few, small, manual spawns instead of dense client effects.
  const dim = player.dimension;
  for (const p of positions) {
    try {
      dim.spawnParticle(name, p);
    } catch { /* particle may not exist on this platform */ }
  }
}

function around(center, radius, count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    list.push({
      x: center.x + Math.cos(a) * radius,
      y: center.y + 1,
      z: center.z + Math.sin(a) * radius
    });
  }
  return list;
}

function knockPlayersAway(center, dimension, radius, power, sourceId) {
  for (const e of dimension.getEntities({ location: center, maxDistance: radius })) {
    if (e.id === sourceId) continue;
    try {
      const dir = {
        x: e.location.x - center.x,
        y: 0.4,
        z: e.location.z - center.z
      };
      const len = Math.hypot(dir.x, dir.z) || 1;
      e.applyKnockback(dir.x / len, dir.z / len, power, 0.4);
    } catch { /* entity may have left */ }
  }
}

// --- Ability implementations ---

function useInfinity(player) {
  infinityActive.set(player.id, now() + 200);
  setCooldown(player, "infinity", 200);
  actionbar(player, "§bInfinity§r activated! Attacks are nullified for 10s.");
  particles(player, "minecraft:knockback_roar_particle", around(player.location, 1.5, 6));
}

function useLapse(player) {
  setCooldown(player, "lapse", 100);
  const view = player.getVelocity();
  // Pull nearby entities toward the player (Blue attracts).
  const dim = player.dimension;
  let pulled = 0;
  for (const e of dim.getEntities({ location: player.location, maxDistance: 8 })) {
    if (e.id === player.id) continue;
    try {
      const dir = {
        x: player.location.x - e.location.x,
        z: player.location.z - e.location.z
      };
      const len = Math.hypot(dir.x, dir.z) || 1;
      e.applyKnockback(dir.x / len, dir.z / len, -2.2, 0.3);
      pulled++;
    } catch { /* gone */ }
  }
  // Blue also launches the caster forward (mobile-friendly dash).
  const yaw = player.rotation.y * (Math.PI / 180);
  player.applyKnockback(Math.sin(-yaw), Math.cos(-yaw), 3, 0.2);
  actionbar(player, "§1Lapse: Blue§r — pulled " + pulled + " targets and dashed forward!");
  particles(player, "minecraft:sparkler_emitter", around(player.location, 2, 5));
}

function useReversal(player) {
  setCooldown(player, "reversal", 100);
  const center = player.location;
  particles(player, "minecraft:huge_explosion_emitter", [center]);
  knockPlayersAway(center, player.dimension, 6, 3.2, player.id);
  for (const e of player.dimension.getEntities({ location: center, maxDistance: 6 })) {
    if (e.id === player.id || e.typeId !== "minecraft:item") continue;
    try { e.applyDamage(8); } catch { /* gone */ }
  }
  actionbar(player, "§cReversal: Red§r — repulsive blast!");
}

function useHollowPurple(player) {
  setCooldown(player, "purple", 600);
  const yaw = player.rotation.y * (Math.PI / 180);
  const steps = 8;
  const positions = [];
  for (let i = 1; i <= steps; i++) {
    positions.push({
      x: player.location.x - Math.sin(yaw) * i * 1.5,
      y: player.location.y + 1,
      z: player.location.z + Math.cos(yaw) * i * 1.5
    });
  }
  particles(player, "minecraft:huge_explosion_emitter", [positions[positions.length - 1]]);
  particles(player, "minecraft:sonic_explosion", positions.filter((_, i) => i % 2 === 0));
  const end = positions[positions.length - 1];
  for (const e of player.dimension.getEntities({ location: end, maxDistance: 4 })) {
    if (e.id === player.id) continue;
    try { e.applyDamage(20, { cause: "entityAttack", damagingEntity: player }); } catch { /* gone */ }
  }
  // Reversal + Lapse combine: push then pull to rip through the path.
  knockPlayersAway(end, player.dimension, 5, 2.5, player.id);
  actionbar(player, "§dHollow Purple§r — imaginary mass unleashed!");
}

function useRCT(player) {
  setCooldown(player, "rct", 600);
  player.addEffect("regeneration", 100, { amplifier: 2 });
  player.addEffect("absorption", 100, { amplifier: 1 });
  player.playSound("random.orb");
  particles(player, "minecraft:heart_particle", around(player.location, 0.8, 4));
  actionbar(player, "§aReverse Cursed Technique§r — healing output positive!");
}

function useUnlimitedVoid(player) {
  setCooldown(player, "void", 1200);
  voidActive.set(player.id, now() + 100);
  const center = player.location;
  particles(player, "minecraft:sonic_explosion", [center]);
  particles(player, "minecraft:end_chest", around(center, 2.5, 5));
  for (const e of player.dimension.getEntities({ location: center, maxDistance: 10 })) {
    if (e.id === player.id) continue;
    try {
      e.addEffect("slowness", 100, { amplifier: 5 });
      e.addEffect("weakness", 100, { amplifier: 3 });
      e.addEffect("darkness", 100, { amplifier: 0 });
      e.addEffect("mining_fatigue", 100, { amplifier: 4 });
    } catch { /* gone */ }
  }
  actionbar(player, "§5Unlimited Void§r — domain expansion: 10s of paralysis!");
}

const HANDLERS = {
  infinity: useInfinity,
  lapse: useLapse,
  reversal: useReversal,
  purple: useHollowPurple,
  rct: useRCT,
  void: useUnlimitedVoid
};

// --- Events ---

world.afterEvents.itemUse.subscribe((ev) => {
  const player = ev.source;
  if (!player || player.typeId !== "minecraft:player") return;
  const itemId = ev.itemStack.typeId;
  for (const [key, ability] of Object.entries(ABILITIES)) {
    if (ability.item !== itemId) continue;
    const remaining = getCooldown(player, key);
    if (remaining > 0) {
      actionbar(player, `§c${ability.name}§r on cooldown: §e${Math.ceil(remaining / 20)}s`);
      return;
    }
    HANDLERS[key](player);
    return;
  }
});

// Cooldown / duration ticker with actionbar timers.
system.runInterval(() => {
  const tick = now();
  for (const player of world.getPlayers()) {
    // Infinity countdown
    const infEnd = infinityActive.get(player.id);
    if (infEnd !== undefined) {
      if (tick >= infEnd) {
        infinityActive.delete(player.id);
      }
    }
    // Show the shortest active cooldown in the actionbar.
    let bestName = null;
    let bestTicks = Number.MAX_SAFE_INTEGER;
    for (const [key, ability] of Object.entries(ABILITIES)) {
      const entry = cooldowns.get(keyOf(player, key));
      if (!entry) continue;
      const remaining = entry.readyTick - tick;
      if (remaining > 0 && remaining < bestTicks) {
        bestTicks = remaining;
        bestName = ability.name;
      }
    }
    if (bestName) {
      const inf = infinityActive.get(player.id);
      const infLeft = inf !== undefined ? inf - tick : 0;
      const extra = infLeft > 0 ? ` §7| Infinity: ${Math.ceil(infLeft / 20)}s` : "";
      actionbar(player, `§b${bestName}§r cooldown: §e${Math.ceil(bestTicks / 20)}s${extra}`);
    }
  }
  // Periodic cleanup of expired cooldown entries.
  for (const [key, entry] of cooldowns) {
    if (tick >= entry.readyTick) cooldowns.delete(key);
  }
}, 10);

// Infinity: nullify damage to players with the barrier up.
world.afterEvents.entityHurt.subscribe((ev) => {
  const hurt = ev.hurtEntity;
  if (hurt.typeId !== "minecraft:player") return;
  const end = infinityActive.get(hurt.id);
  if (end === undefined) return;
  if (now() < end) {
    hurt.addEffect("instant_health", 1, { amplifier: 3, showParticles: false });
    particles(hurt, "minecraft:knockback_roar_particle", [hurt.location]);
  }
});

world.beforeEvents.chatSend.subscribe((ev) => {
  if (ev.message.trim() === "!gojo") {
    ev.cancel = true;
    system.run(() => {
      ev.sender.runCommand("function gojo_kit");
      actionbar(ev.sender, "Gojo kit granted.");
    });
  }
});
