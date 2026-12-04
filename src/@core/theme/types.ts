declare module '@mui/material/styles' {
  interface Palette {
    customColors: {
      darkRgb: string
      mainRgb: string
      lightRgb: string
      bodyBg: string
      trackBg: string
      avatarBg: string
      darkPaperBg: string
      lightPaperBg: string
      tableHeaderBg: string
    }
  }
  interface PaletteOptions {
    customColors?: {
      darkRgb?: string
      mainRgb?: string
      lightRgb?: string
      bodyBg?: string
      trackBg?: string
      avatarBg?: string
      darkPaperBg?: string
      lightPaperBg?: string
      tableHeaderBg?: string
    }
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    tonal: true
  }
}

declare module '@mui/material/ButtonGroup' {
  interface ButtonGroupPropsVariantOverrides {
    tonal: true
  }
}

export {}
