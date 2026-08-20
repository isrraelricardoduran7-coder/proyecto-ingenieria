import { createApp } from 'vue'
import App from './App.vue'

// Plugins
import vuetify from './plugins/vuetify'
import pinia from './plugins/pinia'
import router from './router'

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import './styles/main.css'

const app = createApp(App)

app.use(vuetify)
app.use(pinia)
app.use(router)

app.mount('#app')
