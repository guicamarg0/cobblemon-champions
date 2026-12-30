// Pokédex number of each region's first starter. Every region has 9 starter
// Pokémon in a row (3 lines x 3 stages), so regional forms and Megas count too.
const FIRST_STARTERS = [1, 152, 252, 387, 495, 650, 722, 810, 906];
const LIMITED_TAGS = ['Sub-Legendary', 'Mythical', 'Ultra Beast'];

// Mega Stones from Legends: Z-A. National Dex only accepts them when unbanned by name.
const NEW_MEGA_STONES = [
	'Absolite Z', 'Barbaracite', 'Baxcalibrite', 'Chandelurite', 'Chesnaughtite', 'Chimechite',
	'Clefablite', 'Crabominite', 'Darkranite', 'Delphoxite', 'Dragalgite', 'Dragoninite', 'Drampanite',
	'Eelektrossite', 'Emboarite', 'Excadrite', 'Falinksite', 'Feraligite', 'Floettite', 'Froslassite',
	'Garchompite Z', 'Glimmoranite', 'Golisopite', 'Golurkite', 'Greninjite', 'Hawluchanite',
	'Heatranite', 'Lucarionite Z', 'Magearnite', 'Malamarite', 'Meganiumite', 'Meowsticite',
	'Pyroarite', 'Raichunite X', 'Raichunite Y', 'Scolipite', 'Scovillainite', 'Scraftinite',
	'Skarmorite', 'Staraptite', 'Starminite', 'Tatsugirinite', 'Victreebelite', 'Zeraorite',
];

// One mechanic per player per battle. side.zMoveUsed is the simulator's own "no more
// Z-Moves" flag, so it doubles as our "already used a mechanic" marker.
function lockMechanics(side: Side) {
	side.zMoveUsed = true;
	for (const pokemon of side.pokemon) {
		pokemon.canMegaEvo = false;
		pokemon.canMegaEvoX = false;
		pokemon.canMegaEvoY = false;
		pokemon.canUltraBurst = null;
		pokemon.canTerastallize = null;
	}
}

export const Formats: import('../sim/dex-formats').FormatList = [
	{
		section: "Cobblemon Champions",
		column: 1,
	},
	{
		name: "[Gen 9] National Dex Cobblemon",
		desc: "National Dex, singles. Sem lendários de capa nem Arceus, no mínimo 1 inicial e no máximo 1 lendário/mítico/Ultra Beast. Cada jogador usa só uma mecânica por partida: Mega, Z-Move ou Terastal.",
		mod: 'gen9',
		// '+Future' has the Legends: Z-A Megas, which National Dex still leaves out
		ruleset: ['Standard NatDex', '+Future', '!OHKO Clause', '!Evasion Clause', '!Sleep Clause Mod'],
		unbanlist: ['Floette-Eternal', ...NEW_MEGA_STONES],
		banlist: ['Restricted Legendary', 'Zygarde-Mega', 'Arceus'],
		onBegin() {
			this.add('rule', 'Uma Mecânica por Partida: cada jogador só pode usar Mega, Z-Move ou Terastal uma vez');
		},
		onAfterMega(pokemon) {
			lockMechanics(pokemon.side);
		},
		onAfterTerastallization(pokemon) {
			lockMechanics(pokemon.side);
		},
		onUpdate(pokemon) {
			// Z-Moves have no "after" event; the simulator sets the flag and we lock the rest here
			if (pokemon.side.zMoveUsed) lockMechanics(pokemon.side);
		},
		onValidateTeam(team) {
			const problems: string[] = [];
			const allSpecies = team.map(set => this.dex.species.get(set.species));

			if (!allSpecies.some(s => FIRST_STARTERS.some(first => s.num >= first && s.num < first + 9))) {
				problems.push(`Seu time precisa ter pelo menos 1 Pokémon inicial (qualquer estágio de evolução).`);
			}

			const limited = allSpecies.filter(s => s.tags.some(tag => LIMITED_TAGS.includes(tag)));
			if (limited.length > 1) {
				problems.push(`Seu time pode ter no máximo 1 lendário, mítico ou Ultra Beast (você tem: ${limited.map(s => s.name).join(', ')}).`);
			}
			return problems;
		},
	},
];
