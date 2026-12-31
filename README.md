# Gojo Moveset — Minecraft Bedrock Add-on

Gojo Moveset is a Minecraft Bedrock Edition add-on (behavior pack plus resource pack) that recreates Satoru Gojo's cursed-technique moveset using the @minecraft/server Script API. It gives players six ability items — Infinity, Lapse: Blue, Reversal: Red, Hollow Purple, Reverse Cursed Technique and Unlimited Void — triggered simply by using dye and item catalysts, with actionbar cooldown timers, mobile-optimized particles and proper item names in the en_US language file. Everything is packaged as one .mcaddon: place it on your world, run a single function, and play as the strongest sorcerer.

## Install

1. Obtain the packaged `GojoMoveset.mcaddon` file (behavior pack + resource pack).
2. Open the `.mcaddon` file on any device running Minecraft Bedrock 1.26 or newer. Minecraft will import both packs automatically.
3. Create or edit a world and activate the **Gojo Moveset** behavior pack; also activate the **Gojo Moveset Resources** pack so item names display correctly.
4. Enable the world and join it.

## Use

1. Get the kit: run `/function gojo_kit` or type `!gojo` in chat. The six catalyst items are added to your inventory (they are also visible in the creative menu with their custom names).
2. Hold a catalyst item and use it (right-click / tap-and-hold on mobile) to trigger its ability:
   - **Blue Dye — Infinity:** nullifies incoming damage for 10 seconds (cooldown 10s).
   - **Cyan Dye — Lapse: Blue:** pulls nearby entities toward you and dashes you forward (cooldown 5s).
   - **Red Dye — Reversal: Red:** repulsive blast that knocks enemies away and damages them (cooldown 5s).
   - **Purple Dye — Hollow Purple:** fires a forward beam of "imaginary mass" with explosion effects and heavy damage (cooldown 30s).
   - **Glistering Melon Slice — Reverse Cursed Technique:** heals you instantly and grants Regeneration and Absorption (cooldown 30s).
   - **Echo Shard — Unlimited Void:** domain expansion that paralyzes nearby entities with Darkness, Slowness, Weakness and Mining Fatigue (cooldown 60s).
3. Watch the actionbar: it shows the remaining seconds of the shortest active cooldown, plus the remaining Infinity duration.
4. Tune numbers if you like: cooldowns and effects are defined in the `ABILITIES` object and ability functions in `scripts/main.js`.

## Notes

- Item visuals use vanilla dye/item textures as placeholders; you can add custom PNG textures to the resource pack.
- Particle usage is deliberately sparse (a few manual spawn points per ability) to keep performance smooth on mobile devices.
- One `!gojo` chat shortcut and one `/function gojo_kit` give the same starter kit.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/f8621aab-6226-401c-a96c-1ba4a6adf8f9?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=f8621aab-6226-401c-a96c-1ba4a6adf8f9
