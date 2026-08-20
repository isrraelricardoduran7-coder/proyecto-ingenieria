import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

const customDarkTheme = {
  dark: true,
  colors: {
    primary: '#0EA5E9',
    secondary: '#F59E0B',
    accent: '#14B8A6',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#F43F5E',
    info: '#38BDF8',
    background: '#0B1120',
    surface: '#111827',
    'surface-bright': '#1F2937',
    'surface-soft': '#172033',
    'on-primary': '#FFFFFF',
    'on-secondary': '#FFFFFF',
    'on-accent': '#FFFFFF',
    'on-success': '#FFFFFF',
    'on-warning': '#000000',
    'on-error': '#FFFFFF',
    'on-info': '#FFFFFF',
    'on-background': '#E2E8F0',
    'on-surface': '#E2E8F0',
  },
}

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'customDarkTheme',
    themes: {
      customDarkTheme,
    },
  },
  icons: {
    defaultSet: 'mdi',
  },
  defaults: {
    VBtn: {
      rounded: 'md',
      elevation: 0,
    },
    VCard: {
      rounded: 'md',
      elevation: 0,
    },
    VTextField: {
      rounded: 'md',
      variant: 'outlined',
      density: 'comfortable',
    },
    VSelect: {
      rounded: 'md',
      variant: 'outlined',
      density: 'comfortable',
    },
    VAutocomplete: {
      rounded: 'md',
      variant: 'outlined',
      density: 'comfortable',
    },
    VTextarea: {
      rounded: 'md',
      variant: 'outlined',
      density: 'comfortable',
    },
    VFileInput: {
      rounded: 'md',
      variant: 'outlined',
      density: 'comfortable',
    },
    VChip: {
      rounded: 'md',
    },
    VAlert: {
      rounded: 'md',
    },
    VNavigationDrawer: {
      elevation: 0,
    },
    VDataTable: {
      rounded: 'lg',
    },
  },
})

export default vuetify
