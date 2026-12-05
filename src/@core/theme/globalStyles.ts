// ** MUI Imports
import { Theme } from '@mui/material/styles'

const GlobalStyles = (theme: Theme) => {
  return {
    '.demo-space-x > *': {
      marginTop: '1rem !important',
      marginRight: '1rem !important',
      'body[dir="rtl"] &': {
        marginRight: '0 !important',
        marginLeft: '1rem !important'
      }
    },
    '.demo-space-y > *:not(:last-of-type)': {
      marginBottom: '1rem'
    },
    '.MuiGrid-container.match-height .MuiCard-root': {
      height: '100%'
    },
    '.app-thin-scrollbar': {
      scrollbarWidth: 'thin',
      scrollbarColor:
        theme.palette.mode === 'light'
          ? 'rgba(93, 89, 108, 0.25) transparent'
          : 'rgba(207, 211, 236, 0.3) transparent',
      '&::-webkit-scrollbar': {
        width: 6,
        height: 6
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent'
      },
      '&::-webkit-scrollbar-thumb': {
        borderRadius: 6,
        backgroundColor:
          theme.palette.mode === 'light' ? 'rgba(93, 89, 108, 0.22)' : 'rgba(207, 211, 236, 0.28)'
      },
      '&::-webkit-scrollbar-thumb:hover': {
        backgroundColor:
          theme.palette.mode === 'light' ? 'rgba(93, 89, 108, 0.4)' : 'rgba(207, 211, 236, 0.45)'
      }
    },

    '#nprogress': {
      pointerEvents: 'none',
      '& .bar': {
        left: 0,
        top: 0,
        height: 3,
        width: '100%',
        zIndex: 2000,
        position: 'fixed',
        backgroundColor: theme.palette.primary.main
      }
    }
  }
}

export default GlobalStyles
