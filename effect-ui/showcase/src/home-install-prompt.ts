import { adapterFile, effectVersion, preview } from '../../registry-cohort'
import type { AppearancePatch } from './preferences'
import { mapcnNamespace, mapcnRegistryPath } from '../../mapcn/catalog'
import type { MapcnItem } from './routes'

const registryOrigin: unknown = import.meta.env.VITE_REGISTRY_ORIGIN
export const installOrigin =
  typeof registryOrigin === 'string' ? registryOrigin : 'http://127.0.0.1:5399'
export const registry = new URL('/r/effect-ui/' + preview + '/', installOrigin).href
export const effectInstallPackage = registry + 'install/package.json'
const runtimeInstallCommand =
  'bun add --exact effect@' +
  effectVersion +
  ' @ui-sdk/core@0.1.0-beta.24 ' +
  registry +
  adapterFile
export const fluidInstallCommand =
  runtimeInstallCommand + ' &&\nbunx shadcn@4.23.0 add ' + registry + 'fluid.json --yes'
export const installCommand =
  runtimeInstallCommand +
  ' &&\nbunx shadcn@4.23.0 add ' +
  ['fluid', 'charts', 'ramka'].map((family) => registry + family + '.json').join(' ') +
  ' --yes'

export function homeInstallPrompt(
  search: typeof AppearancePatch.Type,
  componentName?: string,
  family: 'fluid' | 'ramka' = 'fluid',
  mapcnItem?: typeof MapcnItem.Type,
) {
  const absolute = (path: string) => new URL(path, installOrigin).href
  if (mapcnItem !== undefined) {
    const source = absolute(mapcnRegistryPath) + '/{name}.json'
    return [
      `Add ${componentName ?? mapcnItem} from Mapcn to my Effect ${effectVersion} app.`,
      `Merge the runtime pins from ${effectInstallPackage} into package.json.`,
      `Add ${mapcnNamespace} to registries in components.json with the URL ${source}.`,
      runtimeInstallCommand,
      `bunx shadcn@4.23.0 add ${registry}fluid.json --yes`,
      `bunx shadcn@4.23.0 add ${mapcnNamespace}/${mapcnItem} --yes`,
      'Import the installed Fluid and Mapcn styles after Tailwind. Bundle the MapLibre worker with Vite and pass its URL to the map.',
    ].join('\n')
  }
  return [
    componentName === undefined
      ? 'Add Fluid Functionalism, Bklit charts and Ramka to my native Effect UI application.'
      : `Add ${componentName} from ${family === 'ramka' ? 'Ramka' : 'Fluid Functionalism'} to my native Effect UI application.`,
    '',
    'Use the verified Effect UI preview cohort. Keep one compatible frontend Effect runtime.',
    `Pin effect to ${effectVersion}. Import Effect UI from effect/ui, effect/ui/html and effect/ui/kit.`,
    'Keep the existing project aliases in components.json. Review same-named source before overwriting.',
    '',
    'Install the editable component families:',
    componentName === undefined
      ? installCommand
      : family === 'fluid'
        ? fluidInstallCommand
        : `bun add --exact effect@${effectVersion} &&\nbunx shadcn@4.23.0 add ${registry}${family}.json --yes`,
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
