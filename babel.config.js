module.exports = {
  presets: [
    '@vue/cli-plugin-babel/preset'
  ],
  plugins: [
    // 让 Babel 能处理 static { } 语法
    '@babel/plugin-proposal-class-static-block'
  ]
}
