#!/usr/bin/env node

import { cli, define } from 'gunshi'
import { crank } from './commands/crank.ts'

await cli(process.argv.slice(2), crank, {
	name: 'start-it-up',
	version: '1.0.0',
	description: 'Project starter CLI with extensible plugin architecture',
})
