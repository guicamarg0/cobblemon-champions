/* Cobblemon Champions: sprites, icons and tier filter on top of the Pokemon Showdown client. AGPL-3.0. */
(function () {
	var ids = window.CobblemonSprites || [], index = {}, COLS = 32, base = 'cobblemon/sprites/';
	for (var i = 0; i < ids.length; i++) index[ids[i]] = i;
	var has = function (id) { return Object.prototype.hasOwnProperty.call(index, id); };

	// Battle sprites
	var getSpriteData = Dex.getSpriteData;
	Dex.getSpriteData = function (pokemon, isFront, options) {
		var data = getSpriteData.apply(this, arguments);
		var name = pokemon && pokemon.getSpeciesForme ? pokemon.getSpeciesForme() : pokemon;
		var species = Dex.species.get(name);
		if (!has(species.spriteid)) return data;
		var size = Math.round(Math.max(88, Math.min(150, 74 + 30 * Math.log2(1 + (species.heightm || 1)))));
		if (options && options.dynamax) size *= 1.5;
		data.w = data.h = size;
		data.y = 0;
		data.url = base + (isFront ? 'front/' : 'back/') + species.spriteid + '.webp';
		data.pixelated = false;
		return data;
	};

	// Small icons (40x30, drawn from a 2x sheet)
	var getPokemonIcon = Dex.getPokemonIcon;
	Dex.getPokemonIcon = function (pokemon) {
		var original = getPokemonIcon.apply(this, arguments);
		if (!pokemon || (typeof pokemon === 'string' && pokemon.slice(0, 8) === 'pokeball')) return original;
		var name = typeof pokemon === 'string' ? pokemon : pokemon.speciesForme || pokemon.species || '';
		if (pokemon.volatiles && pokemon.volatiles.formechange && !pokemon.volatiles.transform) name = pokemon.volatiles.formechange[1];
		var id = Dex.species.get(name).spriteid;
		if (!has(id)) return original;
		var n = index[id];
		return 'background:transparent url(' + base + 'icons.webp) no-repeat scroll -' + n % COLS * 40 + 'px -' + Math.floor(n / COLS) * 30 +
			'px / ' + COLS * 40 + 'px auto' + (pokemon.fainted ? ';opacity:.3;filter:grayscale(100%) brightness(.5)' : '');
	};

	// Teambuilder sprites
	var getTeambuilderSprite = Dex.getTeambuilderSprite;
	Dex.getTeambuilderSprite = function (pokemon, dex, xOffset, yOffset) {
		if (!pokemon) return '';
		var id = Dex.species.get(pokemon.species || pokemon).spriteid;
		if (!has(id)) return getTeambuilderSprite.apply(this, arguments);
		return 'background-image:url(' + base + 'front/' + id + '.webp);background-position:' + (26 + (xOffset || 0)) + 'px ' + (18 + (yOffset || 0)) +
			'px;background-repeat:no-repeat;background-size:68px';
	};

	// Square type labels
	var COLORS = { Normal: '#8f8a80', Fire: '#e2592a', Water: '#3478d4', Electric: '#d9a800', Grass: '#3f9440', Ice: '#3fa3b0', Fighting: '#b8302a', Poison: '#8f3fa8', Ground: '#a87832', Flying: '#6d86cf', Psychic: '#dc4a7c', Bug: '#7c8f1e', Rock: '#8d7a45', Ghost: '#5f4a8c', Dragon: '#4a44c4', Dark: '#4c403b', Steel: '#647f8c', Fairy: '#cf6bab', Stellar: '#3f7f9c' };
	var getTypeIcon = Dex.getTypeIcon;
	Dex.getTypeIcon = function (type, b) {
		var name = Dex.types.get(type).name;
		if (!COLORS[name]) return getTypeIcon.apply(this, arguments);
		return '<span class="cobble-type' + (b ? ' b' : '') + '" style="background:' + COLORS[name] + '">' + name.slice(0, 8) + '</span>';
	};

	// The teambuilder lists only what the tier allows
	window.CobblemonInit = function () {
		var newMegas = {}, newStones = [];
		for (var megaid in BattlePokedex) {
			var mega = Dex.species.get(megaid);
			if (mega.isNonstandard !== 'Future' || !mega.isMega) continue;
			var from = toID(typeof mega.battleOnly === 'string' ? mega.battleOnly : mega.baseSpecies);
			(newMegas[from] = newMegas[from] || []).push(mega.id);
		}
		for (var stoneid in BattleItems) {
			var stone = BattleItems[stoneid];
			if (stone.isNonstandard === 'Future' && stone.megaStone && stoneid !== 'zygardite') newStones.push(stoneid);
		}
		if (newMegas.floetteeternal) newMegas.floette = ['floetteeternal'].concat(newMegas.floetteeternal);
		var proto = BattlePokemonSearch.prototype, getBaseResults = proto.getBaseResults;
		proto.getBaseResults = function () {
			var results = getBaseResults.apply(this, arguments);
			if (!/cobblemon$/.test(this.format)) return results;
			// Add the Legends: Z-A Megas next to their base form: National Dex leaves them out
			var listed = {}, all = [];
			results.forEach(function (row) { if (row[0] === 'pokemon') listed[row[1]] = true; });
			results.forEach(function (row) {
				all.push(row);
				if (row[0] !== 'pokemon') return;
				(newMegas[row[1]] || []).forEach(function (id) { if (!listed[id]) all.push(['pokemon', id]); });
			});
			var rows = all.filter(function (row) {
				if (row[0] !== 'pokemon') return true;
				var species = Dex.species.get(row[1]), baseSpecies = Dex.species.get(species.baseSpecies);
				return baseSpecies.tags.indexOf('Restricted Legendary') < 0 && baseSpecies.id !== 'arceus';
			});
			return rows.filter(function (row, i) { return row[0] !== 'header' || (rows[i + 1] && rows[i + 1][0] !== 'header'); });
		};
		// They are legal here, so do not label them "Illegal" as National Dex does
		var getTier = proto.getTier;
		proto.getTier = function (species) {
			var tier = getTier.apply(this, arguments);
			return tier === 'Illegal' && /cobblemon$/.test(this.format) ? (species.isMega ? 'Mega' : 'Forme') : tier;
		};
		// Their Mega Stones, too
		var itemProto = BattleItemSearch.prototype, getItems = itemProto.getDefaultResults;
		itemProto.getDefaultResults = function () {
			var results = getItems.apply(this, arguments);
			if (!/cobblemon$/.test(this.format)) return results;
			var listed = {};
			results.forEach(function (row) { listed[row[1]] = true; });
			return results.concat([['header', 'Mega Stones (Legends: Z-A)']], newStones.filter(function (id) { return !listed[id]; }).map(function (id) { return ['item', id]; }));
		};
		// Our own server accepts names without a Showdown account
		if (Config.cobblemonGuestNames) {
			PS.user.unsupportedTestclientLogin = PS.user.usesTestclientPopup = false;
			PS.user.login = function (name) { this.registered = null; PS.send('/trn ' + name + ',0,'); this.update({ success: true }); };
			// No Showdown account is involved, so nothing is sent to the official login server
			PSLoginServer.query = PSLoginServer.rawQuery = function () { return Promise.resolve(null); };
		}
	};
})();
