import { glob } from 'tinyglobby'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

export interface Plugin {
	name: string
	labels?: string[]
	run?: () => Promise<void>
}

export async function loadPlugins(): Promise<Plugin[]> {
	const pluginDirs = [
		join(__dirname, '../../plugin'),
		join(process.cwd(), '.start-it-up/plugin'),
	]
	
	const plugins: Plugin[] = []
	
	for (const pluginDir of pluginDirs) {
		try {
			const files = await glob('**/plugin.ts', { cwd: pluginDir })
			
			for (const pluginPath of files) {
				const absolutePath = join(pluginDir, pluginPath)
				const pluginUrl = pathToFileURL(absolutePath).href
				const module = await import(pluginUrl)
				if (module.default) {
					plugins.push(module.default)
				}
			}
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
				console.error(`Error loading plugins from ${pluginDir}:`, error)
			}
		}
	}
	
	return plugins
}
