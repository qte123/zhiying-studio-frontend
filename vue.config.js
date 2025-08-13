// vue.config.js
const { defineConfig } = require('@vue/cli-service')
const MonacoEditorPlugin = require('monaco-editor-webpack-plugin')
const path = require('path')

module.exports = defineConfig({
  publicPath: './',
  transpileDependencies: ['monaco-editor', 'monaco-editor-vue3'],
  lintOnSave: false,
  productionSourceMap: false,
  devServer: {
    port: 8089,
    historyApiFallback: true
  },
  configureWebpack: {
    resolve: {
      alias: { '@': path.resolve(__dirname, 'src') }
    },
    plugins: [
      new MonacoEditorPlugin({ languages: ['python'] })
    ]
  }
})