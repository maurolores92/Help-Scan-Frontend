/**
 * This is an advanced example for creating icon bundles for Iconify SVG Framework.
 *
 * It creates a bundle from:
 * - All SVG files in a directory.
 * - Custom JSON files.
 * - Iconify icon sets.
 * - SVG framework.
 *
 * This example uses Iconify Tools to import and clean up icons.
 * For Iconify Tools documentation visit https://docs.iconify.design/tools/tools2/
 */
import { promises as fs } from 'fs'
import { dirname } from 'path'

// Installation: npm install --save-dev @iconify/utils @iconify/json @iconify/types
import { getIcons, stringToIcon, minifyIconSet } from '@iconify/utils'
import type { IconifyJSON, IconifyMetaData } from '@iconify/types'

/* eslint-disable */
/**
 * Script configuration
 */
interface BundleScriptCustomSVGConfig {
  // Path to SVG files
  dir: string

  // True if icons should be treated as monotone: colors replaced with currentColor
  monotone: boolean

  // Icon set prefix
  prefix: string
}

interface BundleScriptCustomJSONConfig {
  // Path to JSON file
  filename: string

  // List of icons to import. If missing, all icons will be imported
  icons?: string[]
}

interface BundleScriptConfig {
  // Custom SVG to import and bundle
  svg?: BundleScriptCustomSVGConfig[]

  // Icons to bundled from @iconify/json packages
  icons?: string[]

  // List of JSON files to bundled
  // Entry can be a string, pointing to filename or a BundleScriptCustomJSONConfig object (see type above)
  // If entry is a string or object without 'icons' property, an entire JSON file will be bundled
  json?: (string | BundleScriptCustomJSONConfig)[]
}
/* eslint-enable */

// Lista exacta de íconos Tabler utilizados en frontend/src y backend/src.
// Si agregás un ícono nuevo en el código, añadilo acá y ejecutá `pnpm run build:icons`.
const USED_TABLER_ICONS: string[] = [
  'activity-heartbeat',
  'address-book',
  'adjustments-horizontal',
  'alert-circle',
  'alert-octagon',
  'alert-triangle',
  'align-justified',
  'arrow-down-left',
  'arrow-left',
  'arrow-up',
  'arrow-up-right',
  'arrows-exchange',
  'at',
  'award',
  'ban',
  'bell',
  'bell-check',
  'bell-off',
  'bell-ringing',
  'bell-x',
  'book',
  'box',
  'brand-apple',
  'brand-google',
  'brand-telegram',
  'brand-whatsapp',
  'brand-windows',
  'briefcase',
  'broadcast',
  'browser',
  'bug',
  'building',
  'building-bank',
  'building-community',
  'building-shield',
  'building-store',
  'calculator',
  'calendar',
  'calendar-event',
  'camera',
  'cash',
  'cash-banknote',
  'certificate',
  'chart-pie-2',
  'check',
  'checks',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'chevron-up',
  'circle',
  'circle-arrow-up-right-filled',
  'circle-check',
  'circle-check-filled',
  'circle-dot',
  'circle-x',
  'clipboard-check',
  'clipboard-list',
  'clock',
  'clock-bolt',
  'clock-exclamation',
  'clock-hour-4',
  'cloud-upload',
  'code',
  'coin',
  'copy',
  'cpu',
  'currency-dollar',
  'database',
  'device-analytics',
  'device-floppy',
  'device-laptop',
  'device-mobile',
  'device-mobile-message',
  'dots-vertical',
  'download',
  'edit',
  'eraser',
  'exchange',
  'external-link',
  'eye',
  'eye-off',
  'file',
  'file-certificate',
  'file-check',
  'file-description',
  'file-dollar',
  'file-download',
  'file-info',
  'file-invoice',
  'file-minus',
  'file-off',
  'file-plus',
  'file-search',
  'file-spreadsheet',
  'file-stack',
  'file-text',
  'file-type-csv',
  'file-type-pdf',
  'file-upload',
  'file-zip',
  'files',
  'filter-off',
  'flask',
  'folder-off',
  'folder-search',
  'forms',
  'gauge',
  'git-branch',
  'hand-click',
  'hand-finger',
  'help-circle',
  'help-hexagon',
  'hierarchy-2',
  'id',
  'id-badge-2',
  'info-circle',
  'key',
  'layout-dashboard',
  'layout-grid',
  'link',
  'link-off',
  'link-plus',
  'list-check',
  'list-details',
  'list-numbers',
  'loader-2',
  'lock',
  'login',
  'logout',
  'mail',
  'mail-check',
  'mail-cog',
  'mail-fast',
  'mail-off',
  'mail-opened',
  'map-pin',
  'menu-2',
  'message',
  'messages',
  'moon-stars',
  'network',
  'notes',
  'package',
  'paperclip',
  'pencil',
  'phone',
  'photo',
  'plug-connected',
  'plug-off',
  'plus',
  'presentation-analytics',
  'printer',
  'printer-off',
  'qrcode',
  'receipt',
  'receipt-tax',
  'refresh',
  'scan',
  'search',
  'send',
  'separator',
  'server',
  'server-bolt',
  'settings',
  'shield-check',
  'shield-exclamation',
  'shield-lock',
  'shield-off',
  'shopping-cart',
  'signature',
  'signature-off',
  'space',
  'sparkles',
  'star',
  'sun',
  'ticket',
  'timeline',
  'tool',
  'trash',
  'truck',
  'truck-delivery',
  'typography',
  'unlink',
  'upload',
  'user',
  'user-check',
  'user-edit',
  'user-exclamation',
  'user-plus',
  'users',
  'users-group',
  'wand',
  'webhook',
  'wifi',
  'wifi-off',
  'world',
  'world-search',
  'x'
]

const sources: BundleScriptConfig = {
  json: [
    {
      filename: require.resolve('@iconify/json/json/tabler.json'),
      icons: USED_TABLER_ICONS
    }
  ]
}

// Iconify component (this changes import statement in generated file)
// Available options: '@iconify/react' for React, '@iconify/vue' for Vue 3, '@iconify/vue2' for Vue 2, '@iconify/svelte' for Svelte
const component = '@iconify/react'

// Set to true to use require() instead of import
const commonJS = false

// File to save bundle to
const target = 'src/iconify-bundle/icons-bundle-react.js'

/**
 * Do stuff!
 */
;(async function () {
  let bundle = commonJS
    ? "const { addCollection } = require('" + component + "');\n\n"
    : "import { addCollection } from '" + component + "';\n\n"

  // Create directory for output if missing
  const dir = dirname(target)
  try {
    await fs.mkdir(dir, {
      recursive: true
    })
  } catch (err) {
    //
  }

  /**
   * Convert sources.icons to sources.json
   */
  if (sources.icons) {
    const sourcesJSON = sources.json ? sources.json : (sources.json = [])

    // Sort icons by prefix
    const organizedList = organizeIconsList(sources.icons)
    for (const prefix in organizedList) {
      const filename = require.resolve(`@iconify/json/json/${prefix}.json`)
      sourcesJSON.push({
        filename,
        icons: organizedList[prefix]
      })
    }
  }

  /**
   * Bundle JSON files
   */
  if (sources.json) {
    for (let i = 0; i < sources.json.length; i++) {
      const item = sources.json[i]

      // Load icon set
      const filename = typeof item === 'string' ? item : item.filename
      let content = JSON.parse(await fs.readFile(filename, 'utf8')) as IconifyJSON

      // Filter icons
      if (typeof item !== 'string' && item.icons?.length) {
        const filteredContent = getIcons(content, item.icons)
        if (!filteredContent) {
          throw new Error(`Cannot find required icons in ${filename}`)
        }
        content = filteredContent
      }

      // Remove metadata
      removeMetaData(content)

      // Change Tabler icons' stroke-width to 1.5px
      for (const key in content) {
        if (key === 'prefix' && content.prefix === 'tabler') {
          for (const key in content.icons) {
            content.icons[key].body = content.icons[key].body.replace(/stroke-width="2"/g, 'stroke-width="1.5"')
          }
        }
      }

      // Minify data and add to bundle
      minifyIconSet(content)
      bundle += 'addCollection(' + JSON.stringify(content) + ');\n'
      console.log(`Bundled icons from ${filename}`)
    }
  }

  // Save to file
  await fs.writeFile(target, bundle, 'utf8')

  console.log(`Saved ${target} (${bundle.length} bytes)`)
})().catch(err => {
  console.error(err)
})

/**
 * Remove metadata from icon set
 */
function removeMetaData(iconSet: IconifyJSON) {
  const props: (keyof IconifyMetaData)[] = ['info', 'chars', 'categories', 'themes', 'prefixes', 'suffixes']
  props.forEach(prop => {
    delete iconSet[prop]
  })
}

/**
 * Sort icon names by prefix
 */
function organizeIconsList(icons: string[]): Record<string, string[]> {
  const sorted: Record<string, string[]> = Object.create(null)
  icons.forEach(icon => {
    const item = stringToIcon(icon)
    if (!item) {
      return
    }

    const prefix = item.prefix
    const prefixList = sorted[prefix] ? sorted[prefix] : (sorted[prefix] = [])

    const name = item.name
    if (prefixList.indexOf(name) === -1) {
      prefixList.push(name)
    }
  })

  return sorted
}
