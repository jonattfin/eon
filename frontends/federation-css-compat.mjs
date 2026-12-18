const cssMarker = /(["'`])__v__css__.*?\1/g

export function federationCssCompat() {
  return {
    name: 'federation-css-compat',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const cssFiles = Object.values(bundle)
        .filter(output => output.type === 'asset' && output.fileName.endsWith('.css'))
        .map(output => output.fileName.replace(/^assets\//, ''))

      for (const output of Object.values(bundle)) {
        if (output.type === 'chunk' && output.code.includes('__v__css__')) {
          output.code = output.code.replace(cssMarker, JSON.stringify(cssFiles))
        }
      }
    },
  }
}
