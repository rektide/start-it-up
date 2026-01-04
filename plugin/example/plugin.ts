import type { Plugin } from '../../src/plugin/loader.js'

const examplePlugin: Plugin = {
	name: 'example',
	labels: ['demo', 'example'],
	async run() {
		console.log('Example plugin running!')
	},
}

export default examplePlugin
