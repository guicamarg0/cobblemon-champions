# Cobblemon Champions client

Red, white and blocky layer over the official Pokémon Showdown client, for the tier
`[Gen 9] National Dex Cobblemon`.

- `cobblemon/` theme, sprite hooks and tier filter
- `sprites/` 1,300+ Pokémon and formes rendered from the Cobblemon, Mega Showdown and AllTheMons models (front, back, icon sheet)
- `server/custom-formats.ts` the tier rules, goes in the server's `config/`
- `test-mechanics.cjs` checks the one-mechanic-per-battle rule: `node test-mechanics.cjs build/server`
- `tools/` renderer: `node plan.cjs && node plan-addon.cjs && node batch.mjs`
- `install.mjs` applies everything to a built client: `node install.mjs <client>/play.pokemonshowdown.com`

Builds: `bash build-server.sh` and `bash build-client.sh` (output in `build/server` and `build/site`).

The client signs in without a Showdown account, so the server needs `exports.noguestsecurity = true`.
Anyone can then use any free name: fine among friends, not for a public server.

## Credits and licenses

- Pokémon Showdown client: AGPL-3.0. The code here follows the same license; changes must stay public.
- Full sprite credits, by artist, including Mega Showdown and AllTheMons: `sprites/CREDITS.md`
- Pokémon models and textures: the Cobblemon team, https://gitlab.com/cable-mc/cobblemon-assets,
  CC BY-NC 3.0. **Modified**: rendered from 3D models to 2D images. No commercial use.
- Fan project, not affiliated with Cobblemon, Smogon, Nintendo, Game Freak or The Pokémon Company.
