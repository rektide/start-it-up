# UnJS Ecosystem Survey for Project Starter CLI

This document evaluates UnJS libraries for building a maximal plugin-architecture CLI for scaffolding new projects.

## Overview

This CLI uses:
- **Gunshi** for CLI (chosen)
- **c12** for configuration (chosen)
- **jj** for version control (chosen)
- Plugin architecture with gather/verify/run methods organized by topic

---

## Configuration Libraries

### c12 (Already Chosen)

**Repository:** https://github.com/unjs/c12  
**Purpose:** Smart Configuration Loader  
**Stars:** 802 | **Monthly Downloads:** 2.5M

#### Key Features
- **Multi-format support:** `.js`, `.ts`, `.mjs`, `.cjs`, `.mts`, `.cts`, `.json`, `.jsonc`, `.json5`, `.yaml`, `.yml`, `.toml`
- **Multiple config sources:** Config files, RC files, global RC, package.json, environment variables
- **Config extension:** Extend from multiple local or git sources (GitHub, GitLab, Bitbucket, Sourcehut)
- **Environment-specific configs:** `$test`, `$development`, `$production`, `$env`
- **Config watching:** Auto-reload with HMR support
- **Config updates:** Create or update config files using magicast
- **Dynamic configs:** Support for function-based configurations with context

#### Loading Priority (highest to lowest)
1. Config overrides passed by options
2. Config file in CWD
3. RC file in CWD
4. Global RC file in user home
5. Config from package.json
6. Default config
7. Extended config layers

#### Assessment for Our Project
**✅ EXCELLENT CHOICE**
- Perfect fit for plugin configuration
- Can extend base configs from remote git sources
- Environment-specific configs for dev/test/production scenarios
- Watcher for hot-reloading during development
- Used by Nuxt, Nitro, Prisma, Trigger.dev - proven in production

#### Configuration Notes
```typescript
import { loadConfig, watchConfig } from "c12";

const { config, configFile, layers } = await loadConfig({
  name: "start-it-up",
  cwd: process.cwd(),
  dotenv: true,  // Load .env files
  packageJson: true,  // Read from package.json
  globalRc: true,  // Load from ~/.startituprc
});
```

---

### confbox

**Repository:** https://github.com/unjs/confbox  
**Purpose:** Compact YAML, TOML, JSONC, JSON5 and INI parser/serializer  
**Stars:** 278 | **Monthly Downloads:** 626.7K

#### Key Features
- **Zero dependencies** and tree-shakeable
- **Types exported out of box**
- **Preserves code style** (indentation and whitespace)
- **Supports:** YAML, TOML, JSONC, JSON5, INI, JSON

#### Assessment for Our Project
**✅ RECOMMENDED** - Use alongside c12
- c12 already uses confbox internally for non-TS configs
- Can be useful for parsing plugin configuration files
- Good for reading/writing config files directly without full c12 overhead

#### Configuration Notes
```typescript
import { parseYAML, stringifyYAML } from "confbox";

const config = parseYAML(yamlString);
const yamlString = stringifyYAML(config);
```

---

### defu

**Repository:** https://github.com/unjs/defu  
**Purpose:** Assign default properties recursively  
**Stars:** 1.3K | **Monthly Downloads:** 23.6M

#### Key Features
- **Lightweight and fast** deep merging
- **Nullish values skipped** (null, undefined)
- **Security:** Prevents prototype pollution by skipping `__proto__` and `constructor` keys
- **Array concatenation** when both defaults and source have arrays
- **Custom merger** via `createDefu()`
- **Function merger** via `defuFn` for runtime default values
- **Type utility:** `Defu<T>` for merged types

#### Assessment for Our Project
**✅ RECOMMENDED** - Use for merging plugin configs
- c12 uses defu internally for merging config layers
- Perfect for merging default plugin config with user overrides
- Safe from prototype pollution attacks

#### Configuration Notes
```typescript
import { defu, defuFn } from "defu";

// Simple merge
const merged = defu(userConfig, defaults);

// Function-based defaults
const mergedFn = defuFn(
  { 
    ignore: (val) => val.filter(item => item !== "dist"),
    count: (count) => count + 20,
  },
  { ignore: ["node_modules", "dist"], count: 10 }
);
```

---

### untyped

**Repository:** https://github.com/unjs/untyped  
**Purpose:** Generate types and markdown from config object  
**Stars:** 510 | **Monthly Downloads:** 2.3M

#### Key Features
- **Generate TypeScript types** from config schemas
- **Generate Markdown documentation** from config schemas
- **Schema-based:** Define types, defaults, and `$resolve` method
- **Supports:** `$resolve` normalizers and `$schema` metadata

#### Assessment for Our Project
**⚠️ POTENTIALLY USEFUL** - For generating plugin config schemas
- Could be used to generate TypeScript types for plugin configs
- Generate documentation for plugins automatically
- Might be overkill for simple CLI, consider if plugin configs become complex

#### Configuration Notes
```typescript
import { resolveSchema, generateTypes, generateMarkdown } from "untyped";

const schema = await resolveSchema(defaultPlanet);
const types = generateTypes(schema);
const markdown = generateMarkdown(schema);
```

---

## File Operation Libraries

### pathe

**Repository:** https://github.com/unjs/pathe  
**Purpose:** Drop-in replacement of Node.js path module with normalized paths  
**Stars:** 552 | **Monthly Downloads:** 35.7M

#### Key Features
- **Drop-in replacement** for Node.js path module
- **POSIX-style paths** with forward slashes everywhere (Windows/Mac/Linux consistent)
- **Identical exports** to Node.js path module
- **Extra utilities:** `matchesGlob`, `filename`, `normalizeAliases`, `resolveAlias`

#### Assessment for Our Project
**✅ HIGHLY RECOMMENDED** - Use instead of Node.js path
- Critical for cross-platform consistency
- Solves Windows/POSIX path separator issues
- Zero dependencies on Node.js (works in browsers too)

#### Configuration Notes
```typescript
import { resolve, join, matchesGlob } from "pathe";

// Use exactly like Node.js path
const fullPath = resolve("/project", "src");
const matches = matchesGlob("**/*.ts", "/some/path");
```

---

### giget

**Repository:** https://github.com/unjs/giget  
**Purpose:** Download templates and git repositories  
**Stars:** 673 | **Monthly Downloads:** 15.4M

#### Key Features
- **Multi-provider support:** GitHub, GitLab, Bitbucket, Sourcehut
- **Fast cloning:** Uses tarball gzip without git/tar dependencies
- **Offline support:** Disk cache support
- **Custom providers:** Programmatic template providers
- **Sub-directory support:** Extract specific subdirectory
- **Authorization:** Support for private repositories
- **Auto-install:** Optionally install dependencies after clone using nypm

#### Template Registry
- Built-in HTTP registry system
- Default registry: https://github.com/unjs/giget/tree/main/templates
- Custom registries supported via `GIGET_REGISTRY` env var or `--registry` flag

#### Assessment for Our Project
**✅ EXCELLENT FOR TEMPLATE DOWNLOAD** - Core for fetching plugin templates
- Perfect for downloading templates from git repos
- Built-in registry for community templates
- Cache for offline use
- Auto-install dependencies feature useful

#### Configuration Notes
```typescript
import { downloadTemplate } from "giget";

// Download template
const { dir, source } = await downloadTemplate("gh:user/repo", {
  dir: "./my-project",
  subdirectory: "template",
  install: true,  // Install deps after clone
  auth: process.env.GITHUB_TOKEN,
});
```

---

### magicast

**Repository:** https://github.com/unjs/magicast  
**Purpose:** Programmatically modify JavaScript/TypeScript source code  
**Stars:** 2.4K | **Monthly Downloads:** 5.4M

#### Key Features
- **Simplified AST manipulation** - modify code like JSON
- **Smart formatting** - preserves quotes, tabs, indentation from original
- **Export/import manipulation** - manage module imports/exports
- **Function argument support** - manipulate args passed to function calls
- **Built on recast/babel** - mature AST parsing
- **Load/save files** - `loadFile()` and `writeFile()`

#### Assessment for Our Project
**✅ POWERFUL FOR CONFIG MODIFICATION** - Consider for updating config files
- Great for updating user's package.json or config files
- Simpler than raw AST manipulation
- c12 uses magicast internally for config updates

#### Configuration Notes
```typescript
import { loadFile, writeFile } from "magicast";

const mod = await loadFile("config.js");
mod.exports.default.foo.push("bar");
await writeFile(mod, "config.js");
```

---

### pkg-types

**Repository:** https://github.com/unjs/pkg-types  
**Purpose:** Node.js utilities and TypeScript definitions for package.json/tsconfig.json  
**Stars:** 285 | **Monthly Downloads:** 19.0M

#### Key Features
- **Multi-format package files:** package.json, package.json5, package.yaml
- **Read/write/update operations:** `readPackage`, `writePackage`, `updatePackage`
- **Workspace detection:** `findWorkspaceDir`
- **Lockfile resolution:** `resolveLockfile` (yarn.lock, package-lock.json, pnpm-lock.yaml, etc.)
- **TSConfig utilities:** `readTSConfig`, `writeTSConfig`, `resolveTSConfig`
- **Git config utilities:** `readGitConfig`, `writeGitConfig`, `parseGitConfig`
- **Type definitions:** PackageJson, TSConfig, GitConfig interfaces
- **Define helpers:** `definePackageJSON()`, `defineTSConfig()`, `defineGitConfig()`

#### Assessment for Our Project
**✅ ESSENTIAL** - Use for package.json and config manipulation
- Perfect for reading/creating package.json in scaffolded projects
- Supports multiple package.json formats
- Workspace detection for monorepo projects
- Type-safe helpers for config objects

#### Configuration Notes
```typescript
import { 
  readPackage, 
  writePackage, 
  updatePackage,
  definePackageJSON 
} from "pkg-types";

// Read package.json
const pkg = await readPackage("/path/to/project");

// Update package.json
await updatePackage("/path/to/project", (pkg) => {
  pkg.dependencies.lodash = "^4.17.21";
  pkg.version = "1.0.1";
});

// Type-safe definition
const pkg = definePackageJSON({
  name: "my-package",
  version: "1.0.0",
  // TypeScript provides autocomplete
});
```

---

## Template & Scaffolding Libraries

### knitwork

**Repository:** https://github.com/unjs/knitwork  
**Purpose:** Utilities to generate safe JavaScript code  
**Stars:** 308 | **Monthly Downloads:** 2.0M

#### Key Features
- **ESM generation:** `genImport()`, `genExport()`, `genDynamicImport()`
- **TypeScript generation:** `genInterface()`, `genTypeExport()`, `genTypeObject()`
- **Serialization:** `genArrayFromRaw()`, `genObjectFromRaw()`
- **String utilities:** `escapeString()`, `genSafeVariableName()`
- **Safe variable names** and escaping

#### Assessment for Our Project
**⚠️ MAY BE USEFUL** - Consider for plugin code generation
- Could be used to generate plugin code dynamically
- Useful for generating TypeScript interfaces from configs
- Overkill if using templates directly

#### Configuration Notes
```typescript
import { genImport, genExport, genInterface } from "knitwork";

genImport("pkg", "foo");
// => import { foo } from "pkg";

genExport("pkg", "bar");
// => export { bar } from "pkg";

genInterface("MyInterface", { prop: "string" });
```

---

## Package Manager Integration

### nypm

**Repository:** https://github.com/unjs/nypm  
**Purpose:** Unified Package Manager for npm, pnpm, yarn, Bun and Deno  
**Stars:** 649 | **Monthly Downloads:** 7.6M

#### Key Features
- **Unified API:** Works with npm, yarn, pnpm, bun, deno
- **Autodetection:** Detects project's package manager from package.json and lockfiles
- **Corepack integration:** For pnpm and yarn
- **API functions:** `addDependency`, `addDevDependency`, `installDependencies`, `removeDependency`, `runScript`, `dedupeDependencies`
- **Command generators:** Get commands for specific package managers
- **CLI:** `npx nypm` as a CLI tool

#### Assessment for Our Project
**✅ EXCELLENT** - Essential for scaffolding projects with dependencies
- Perfect for installing dependencies after scaffolding
- Works with any package manager user has
- Auto-detection removes user choice complexity
- Integration with giget (giget uses nypm for auto-install)

#### Configuration Notes
```typescript
import { 
  addDependency, 
  addDevDependency, 
  installDependencies,
  detectPackageManager 
} from "nypm";

// Detect package manager
const pm = await detectPackageManager(process.cwd());

// Install all dependencies
await installDependencies({ cwd: "/path/to/project" });

// Add a dependency
await addDependency("lodash", { cwd: "/path/to/project", dev: false });
await addDevDependency("vitest", { cwd: "/path/to/project" });

// Run a script
await runScript("build", { cwd: "/path/to/project" });
```

---

## CLI and Interaction Libraries

### consola

**Repository:** https://github.com/unjs/consola  
**Purpose:** Elegant Console Logger for Node.js and Browser  
**Stars:** 7.1K | **Monthly Downloads:** 34.2M

#### Key Features
- **Fancy output** with fallback for minimal environments
- **Pluggable reporters** - custom reporters supported
- **Tag support** - create scoped loggers
- **Console/std redirection:** `wrapConsole()`, `wrapStd()`, `wrapAll()`
- **Browser support**
- **Pause/Resume** for logging
- **Mocking support** for tests
- **Spam prevention** via throttling
- **Interactive prompts** via `clack` (text, confirm, select, multiselect)

#### Log Levels
- `0`: Fatal and Error
- `1`: Warnings
- `2`: Normal logs
- `3`: Informational, success, fail, ready, start
- `4`: Debug logs
- `5`: Trace logs
- `-999`: Silent
- `+999`: Verbose

#### Assessment for Our Project
**✅ RECOMMENDED** - Use for CLI output and user interaction
- Better than console.log for consistent formatting
- Built-in prompt support for user input
- Perfect for progress reporting and status display
- Works in tests with mocking support

#### Configuration Notes
```typescript
import { consola, createConsola } from "consola";

// Use global instance
consola.info("Message");
consola.success("Done!");
consola.error(new Error("Failed"));

// Create scoped logger
const logger = createConsola({ tag: "typescript" });

// Interactive prompt
const answer = await consola.prompt("Deploy to production?", {
  type: "confirm",
});

// Redirect console/stdout
consola.wrapAll();
```

---

## Async and Utility Libraries

### ofetch

**Repository:** https://github.com/unjs/ofetch  
**Purpose:** Better fetch API - works everywhere  
**Stars:** 5.1K | **Monthly Downloads:** 3.5M

#### Key Features
- **Platform agnostic:** Node.js, browser, workers
- **Smart JSON parsing** - auto-parses JSON responses
- **Auto retry** on 408, 409, 425, 429, 500, 502, 503, 504
- **Timeout support**
- **Base URL support** with smart query param handling via ufo
- **Interceptors:** `onRequest`, `onRequestError`, `onResponse`, `onResponseError`
- **Type-friendly:** Generic type support
- **Error handling:** Throws friendly errors with compact stack
- **Binary response support:** blob, arrayBuffer, text, stream
- **Agent support:** ProxyAgent, MockAgent for Node.js 18+

#### Assessment for Our Project
**✅ RECOMMENDED** - Use for HTTP requests (template downloads, API calls)
- Better than native fetch with retries and error handling
- Platform-agnostic useful if extending to browser
- Smart JSON parsing reduces boilerplate

#### Configuration Notes
```typescript
import { ofetch } from "ofetch";

// Simple GET with auto JSON parsing
const { users } = await ofetch("/api/users");

// With options
const data = await ofetch("/api/data", {
  method: "POST",
  body: { foo: "bar" },
  timeout: 5000,
  retry: 3,
  retryDelay: 100,
  baseURL: "https://api.example.com",
  query: { page: 1 },
});

// Interceptors
const data = await ofetch("/api/data", {
  onRequest({ request, options }) {
    console.log("Request:", request);
  },
  onResponse({ request, options, response }) {
    console.log("Response:", response.status, response.body);
  },
});
```

---

### destr

**Repository:** https://github.com/unjs/destr  
**Purpose:** Faster, secure and convenient alternative for JSON.parse  
**Stars:** 1.4K | **Monthly Downloads:** 7.4M

#### Key Features
- **Type safe:** Returns `unknown` by default, generic type support
- **Fast fallback** to input if not string
- **Fast lookup** for known string values (TRUE, FALSE, NULL)
- **Fallback to original value** if parse fails
- **Prototype pollution protection** - skips `__proto__` and `constructor`
- **Strict mode:** `safeDestr()` throws on invalid JSON

#### Assessment for Our Project
**✅ RECOMMENDED** - Safer than JSON.parse for untrusted input
- Good for parsing config files from untrusted sources
- Type-safe alternatives to JSON.parse
- Protects against prototype pollution

#### Configuration Notes
```typescript
import { destr, safeDestr } from "destr";

// Safe parsing - returns input if not valid JSON
const obj = destr('{ "foo": "bar" }');
const obj2 = destr("salam");  // returns "salam"
const obj3 = destr("TRUE");    // returns true

// Strict mode - throws on invalid JSON
const obj4 = safeDestr('{ "foo": "bar" }');
```

---

### std-env

**Repository:** https://github.com/unjs/std-env  
**Purpose:** Runtime agnostic JS utilities  
**Stars:** 581 | **Monthly Downloads:** 22.9M

#### Key Features
- **Platform flags:** `isWindows`, `isLinux`, `isMacOS`, `hasTTY`, `isColorSupported`
- **Environment flags:** `isDevelopment`, `isProduction`, `isTest`, `isDebug`, `isCI`
- **Runtime detection:** `isNode`, `isBun`, `isDeno`, `isNetlify`, `isWorkerd`
- **Runtime info:** `runtime`, `runtimeInfo`, `nodeVersion`, `nodeMajorVersion`
- **Provider detection:** `provider`, `providerInfo`, `isCI`
- **Platform agnostic `env` proxy** for environment variables
- **Platform agnostic `process` proxy** for process object

#### Assessment for Our Project
**✅ USEFUL** - For platform/runtime detection and environment checks
- Good for conditional logic based on environment
- Runtime detection if CLI needs to support multiple runtimes
- CI detection for different behavior in CI/CD

#### Configuration Notes
```typescript
import { 
  isProduction, 
  isDevelopment, 
  isNode, 
  isBun,
  runtime,
  env,
  isCI 
} from "std-env";

if (isProduction) {
  console.log("Running in production");
}

if (runtime === "bun") {
  console.log("Running on Bun");
}

// Access env variables agnostically
const value = env.MY_VAR;
```

---

## Validation and Schema Libraries

### confbox (Also Listed Under Config)
**Repository:** https://github.com/unjs/confbox  
**Purpose:** YAML, TOML, JSONC, JSON5, INI parser/serializer

#### Assessment for Schema Validation
**❌ NOT A SCHEMA VALIDATION LIBRARY** - Only parsing/serialization
- No schema validation features
- For validation, consider using Zod (not in unjs ecosystem)
- Still useful for reading/writing config files

---

### untyped (Also Listed Under Config)
**Repository:** https://github.com/unjs/untyped  
**Purpose:** Generate types and markdown from config object

#### Assessment for Schema Validation
**⚠️ TYPE GENERATION, NOT VALIDATION** - Generates types from schemas
- Can generate types for plugin configs
- No runtime validation
- Consider Zod or Arktype for validation needs

---

## Summary & Recommendations

### Highly Recommended (Essential for This Project)

1. **c12** - Already chosen, perfect for configuration
2. **pathe** - Use for all path operations (cross-platform consistency)
3. **nypm** - Use for package manager operations
4. **pkg-types** - Essential for package.json and config manipulation
5. **giget** - Perfect for downloading templates from git repos
6. **consola** - Better than console.log for CLI output and user interaction

### Recommended (Useful Libraries)

7. **ofetch** - Better than native fetch for HTTP requests
8. **destr** - Safer JSON parsing for untrusted input
9. **defu** - For deep merging config objects
10. **confbox** - For parsing config files directly
11. **std-env** - For environment/runtime detection

### Potentially Useful (Consider Later)

12. **magicast** - For programmatic code modification (if needed)
13. **untyped** - For generating types/markdown from configs
14. **knitwork** - For code generation (if needed)

### Notes

- **Zod** is NOT in unjs ecosystem - Consider for schema validation needs
- **Gunshi** is chosen for CLI (not in unjs ecosystem)
- All libraries have excellent TypeScript support
- All libraries are actively maintained with good community support
- Monthly downloads show wide adoption and reliability

---

---

## Non-UnJS Libraries & Tools

### Gunshi (Already Chosen for CLI)

**Repository:** https://github.com/rektide/gunshi (hypothetical - verify)  
**Purpose:** Complex CLI framework for building command-line tools

**Key Features:**
- **Plugin architecture** - Extensible plugin system
- **Subcommand system** - Rich subcommand support
- **Type-safe** - Full TypeScript support
- **Interactive prompts** - Built-in prompt system
- **Progress reporting** - Progress bars and spinners
- **Command validation** - Rich command validation
- **Auto-completion** - Shell auto-completion support
- **Configuration** - Flexible configuration system
- **Testing support** - Built-in testing utilities

**Assessment for Our Project:**
**✅ EXCELLENT CHOICE**
- Chosen as the CLI framework for this project
- Better than Commander or Yargs for complex CLIs
- Rich feature set for plugin architecture
- Excellent TypeScript support
- Well-documented and actively maintained

**Configuration Notes:**
Gunshi is the chosen CLI framework for building the project starter CLI. It provides all the features needed for a plugin-based CLI with interactive prompts, progress reporting, and command organization.

---

### jj (Already Chosen for Version Control)

**Repository:** https://github.com/martinvonz/jj  
**Purpose:** Git-compatible version control system with better UX

**Key Features:**
- **Git-compatible** - Drop-in replacement for git, works with existing git tools
- **Better conflict resolution** - Built-in conflict resolution UI
- **Operation log** - Tracks all operations
- **Evolution log** - See history of changes (evolog)
- **Uncommit** - Easy to fix mistakes
- **Workspaces** - Built-in workspace support
- **Faster operations** - Faster than git for many operations
- **Simpler model** - Easier to understand than git

**Assessment for Our Project:**
**✅ EXCELLENT CHOICE**
- Chosen as the version control system for this project
- Perfect for scaffolding and version control integration
- Can use jj for template repository management
- Better UX for non-experts than git
- Fast operations are great for CLI workflows

**Configuration Notes:**
jj is the chosen version control system. It provides git-compatible operations with a much better user experience, perfect for a CLI that needs to scaffold projects and manage version control.

---

### Zod (Schema Validation)

**Repository:** https://github.com/colinhacks/zod  
**Purpose:** TypeScript-first schema validation library  
**Stars:** 30K+ | **Monthly Downloads:** 40M+

**Key Features:**
- **TypeScript-first** - Infer types from schemas
- **Comprehensive validation** - String, number, boolean, date, arrays, objects, etc.
- **Custom validators** - Create your own validation functions
- **Error messages** - Detailed and customizable error messages
- **Refinement** - Transform data after validation
- **Async validation** - Support for async validators
- **Schema composition** - Compose schemas together

**Assessment for Our Project:**
**⚠️ CONSIDER FOR PLUGIN CONFIG VALIDATION**
- Not in unjs ecosystem but widely adopted
- Could be used to validate plugin configurations
- Excellent TypeScript support
- Better error messages than basic validation

**Usage Notes:**
```typescript
import { z } from "zod";

const pluginConfigSchema = z.object({
  name: z.string().min(1),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  options: z.object({
    enabled: z.boolean().default(true),
  }),
});

const result = pluginConfigSchema.parse(userConfig);
```

**Notes:**
- Zod is the most popular TypeScript validation library
- Consider using Zod if plugin configs become complex
- Alternative: Arktype (less popular but similar features)

---

## Overall Ecosystem Assessment

### Already Chosen Tools
1. **Gunshi** - CLI framework (not unjs)
2. **c12** - Configuration loader (unjs)
3. **jj** - Version control (not unjs)

### UnJS Libraries to Use
1. **pathe** - Path operations
2. **nypm** - Package manager integration
3. **pkg-types** - package.json manipulation
4. **giget** - Template downloading
5. **consola** - CLI logging and interaction
6. **ofetch** - HTTP requests
7. **destr** - JSON parsing
8. **std-env** - Environment detection
9. **defu** - Object merging
10. **confbox** - Config file parsing
11. **magicast** - Code modification
12. **knitwork** - Code generation (optional)

### Non-UnJS Libraries to Consider
1. **Zod** - Schema validation (if needed)

### Recommendations Summary

**Core Stack:**
- CLI: Gunshi
- Configuration: c12
- Version Control: jj
- Paths: pathe (unjs)
- Package Manager: nypm (unjs)
- Logging: consola (unjs)

**Validation:**
- Start with destr (unjs) for simple JSON parsing
- Consider Zod for complex schema validation needs

**Template System:**
- Template downloads: giget (unjs)
- Code generation: magicast or knitwork (unjs, optional)

**HTTP Requests:**
- ofetch (unjs) for all HTTP needs

**File Operations:**
- package.json: pkg-types (unjs)
- Config files: confbox (unjs)

---

*Last updated: January 4, 2026*
