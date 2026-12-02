import type { AppearancePatch } from './preferences'

const registryOrigin: unknown = import.meta.env.VITE_REGISTRY_ORIGIN
export const installOrigin =
  typeof registryOrigin === 'string' ? registryOrigin : 'http://127.0.0.1:5399'
export const registry = new URL('/r/effect-ui/0.1.0-effect-ui-preview.50/', installOrigin).href
const adapterInstallCommand =
  'bun add @ui-sdk/core@0.1.0-beta.20 ' + registry + 'ui-sdk-effect-3c13229.tgz'
export const fluidInstallCommand =
  adapterInstallCommand + ' &&\nbunx shadcn@4.23.0 add ' + registry + 'fluid.json --yes'
export const installCommand =
  adapterInstallCommand +
  ' &&\nbunx shadcn@4.23.0 add ' +
  ['fluid', 'charts', 'ramka'].map((family) => registry + family + '.json').join(' ') +
  ' --yes'

export function homeInstallPrompt(
  search: typeof AppearancePatch.Type,
  componentName?: string,
  family: 'fluid' | 'ramka' = 'fluid',
) {
  const absolute = (path: string) => new URL(path, installOrigin).href
  return [
    componentName === undefined
      ? 'Add Fluid Functionalism, Bklit charts and Ramka to my native Effect UI application.'
      : `Add ${componentName} from ${family === 'ramka' ? 'Ramka' : 'Fluid Functionalism'} to my native Effect UI application.`,
    '',
    'Use the verified Effect UI preview cohort. Keep one compatible frontend Effect runtime.',
    'Pin @effect/ui and @effect/ui-kit to 22128c656d2aa86ced33a2d28abe1e226de52bad; use Effect 4.1.6.',
    `Merge the dependencies, overrides and patchedDependencies from ${absolute('/install/package.json')} into the existing package.json.`,
    `Download ${absolute('/install/patches/ui-kit-22128c6-dialog-keyboard.patch')} to patches/ui-kit-22128c6-dialog-keyboard.patch, then run bun install.`,
    'Keep the existing project aliases in components.json. Review same-named source before overwriting.',
    '',
    'Install the editable component families:',
    componentName === undefined
      ? installCommand
      : family === 'fluid'
        ? fluidInstallCommand
        : `bunx shadcn@4.23.0 add ${registry}${family}.json --yes`,
    '',
    family === 'ramka'
      ? 'Use Tailwind CSS 4. Import the installed Ramka stylesheet once after Tailwind.'
      : 'Use Tailwind CSS 4. Import the installed Fluid, charts and Ramka stylesheets once after Tailwind.',
    'Render with a native Effect UI host. Keep accepted values in the parent, map child events explicitly and provide the documented browser Layers.',
    'Keep chart keys and IDs stable through data changes and Ramka maximization. Let native scoped mounts own listeners, animation and cleanup.',
    'Use the installed public APIs and README contracts; preserve keyboard focus, labels and reduced motion.',
    `Requested preferences: theme=${search.theme ?? 'system'}; accent=${search.accent ?? 'blue'}; heading font=${search.font ?? 'inter'}; shape=${search.shape ?? 'sharp'}; size=${search.size ?? 'default'}.`,
    '',
    `Install and compatibility instructions: ${absolute('/installation')}`,
  ].join('\n')
}
