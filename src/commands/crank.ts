import { define } from 'gunshi'
import { loadPlugins } from '../plugin/loader.ts'

export const crank = define({
	name: 'crank',
	description: 'Load and execute all extensible plugins',
	async run() {
		const plugins = await loadPlugins()
		console.log(`Loaded ${plugins.length} plugins`)
		
		for (const plugin of plugins) {
			console.log(`Plugin: ${plugin.name}${plugin.labels ? ` (${plugin.labels.join(', ')})` : ''}`)
			if (plugin.run) {
				await plugin.run()
			}
		}
	},
})
