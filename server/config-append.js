
// Cobblemon Champions: Render, 512 MB
exports.port = +(process.env.PORT || 8000);
exports.subprocesses = 0;
exports.repl = false;
exports.noipchecks = true; // behind the proxy everyone seems to share one IP
// Keep awake only between these hours (Brasilia time), e.g. KEEP_AWAKE=18-24. Empty = off.
if (process.env.KEEP_AWAKE && process.env.RENDER_EXTERNAL_URL && !global.keepAwakeTimer) {
	const [from, to] = process.env.KEEP_AWAKE.split('-').map(Number);
	global.keepAwakeTimer = setInterval(() => {
		const hour = (new Date().getUTCHours() + 21) % 24;
		if (hour >= from && hour < to) fetch(process.env.RENDER_EXTERNAL_URL).then(r => r.text()).catch(() => {});
	}, +(process.env.KEEP_AWAKE_MS || 10 * 60 * 1000));
	global.keepAwakeTimer.unref();
}
exports.noguestsecurity = true; // friends only: any free name can be used without a password
