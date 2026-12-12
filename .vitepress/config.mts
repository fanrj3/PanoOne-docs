import { defineConfig, type DefaultTheme } from 'vitepress'
import { tokenize } from './search'

function navigation(en: boolean): DefaultTheme.Config {
  const base = en ? '/en' : ''
  const label = (zh: string, english: string) => en ? english : zh
  const page = (path: string, zh: string, english: string) => ({
    link: base + path, text: label(zh, english)
  })
  const guide = label('使用指南', 'User guide')
  const plugins = label('插件开发', 'Plugin development')
  const faq = page('/guide/faq', '常见问题', 'FAQ')

  return {
    langMenuLabel: label('切换语言', 'Change language'),
    nav: [
      { text: guide, link: base + '/', activeMatch: '^' + base + '/(?:$|guide/(?!faq))' },
      { text: plugins, link: base + '/plugins/architecture', activeMatch: '^' + base + '/plugins/' },
      faq
    ],
    socialLinks: [{
      icon: 'github', link: 'https://github.com/fanrj3/PanoOne',
      ariaLabel: label('PanoOne 主仓库', 'PanoOne on GitHub')
    }],
    sidebar: [
      {
        text: label('快速开始', 'Getting started'),
        items: [
          page('/', '第一个街景项目', 'Your first project'),
          page('/guide/install', '安装与更新', 'Installation and updates'),
          page('/guide/project', '项目与工作区', 'Projects and workspaces')
        ]
      },
      {
        text: guide,
        items: [
          page('/guide/collection', '元信息采集', 'Collect metadata'),
          page('/guide/processing', '元信息处理', 'Process metadata'),
          page('/guide/download', '影像下载', 'Download images'),
          page('/guide/marketplace', '插件市场', 'Plugin marketplace'),
          page('/guide/nodes', '局域网节点', 'LAN nodes'),
          page('/guide/agent', 'Agent 与 MCP', 'Agent and MCP'),
          page('/guide/settings', '偏好设置', 'Preferences'),
          faq
        ]
      },
      {
        text: plugins,
        items: [
          page('/plugins/architecture', '插件架构与能力', 'Plugin architecture'),
          page('/plugins/first', '第一个 Node.js 插件', 'Your first Node.js plugin'),
          page('/plugins/manifest', '插件清单与权限', 'Manifest and permissions'),
          page('/plugins/python', 'Python 数据源开发', 'Python data source'),
          page('/plugins/source', '接入外部数据源', 'External data sources'),
          page('/plugins/test', '测试与打包', 'Testing and packaging'),
          page('/plugins/publish', '发布与市场收录', 'Publishing a plugin')
        ]
      }
    ],
    outline: { level: [2, 3], label: label('本页目录', 'On this page') }
  }
}

const base = process.env.DOCS_BASE || '/'

export default defineConfig({
  base,
  title: 'PanoOne',
  cleanUrls: true,
  srcExclude: ['README.md', 'examples/**', 'tests/**'],
  head: [['link', { rel: 'icon', href: base + 'images/panoone.png' }]],
  markdown: { theme: { light: 'github-light', dark: 'github-dark' } },
  locales: {
    root: {
      label: '简体中文', lang: 'zh-CN', title: 'PanoOne 文档',
      description: 'PanoOne 桌面使用指南和插件开发文档。包含街景采集、影像下载、插件测试与发布示例。',
      themeConfig: {
        ...navigation(false),
        sidebarMenuLabel: '文档目录',
        returnToTopLabel: '返回顶部',
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        docFooter: { prev: '上一篇', next: '下一篇' },
        notFound: {
          title: '未找到页面', quote: '请检查地址，或搜索文档。',
          linkText: '返回快速开始', linkLabel: '返回 PanoOne 文档首页'
        }
      }
    },
    en: {
      label: 'English', lang: 'en', title: 'PanoOne Docs',
      description: 'PanoOne desktop and plugin development guides, from collecting street imagery to testing and publishing plugins.',
      themeConfig: navigation(true)
    }
  },
  themeConfig: {
    logo: '/images/panoone.png',
    siteTitle: 'PanoOne',
    i18nRouting: true,
    search: {
      provider: 'local',
      options: {
        miniSearch: { options: { tokenize }, searchOptions: { fuzzy: false, prefix: true } },
        locales: {
          root: {
            translations: {
              button: { buttonText: '搜索文档', buttonAriaLabel: '搜索 PanoOne 文档' },
              modal: {
                displayDetails: '切换摘要', resetButtonTitle: '清空', backButtonTitle: '返回',
                noResultsText: '未找到相关内容',
                footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
              }
            }
          },
          en: {
            translations: {
              button: { buttonText: 'Search docs', buttonAriaLabel: 'Search PanoOne docs' }
            }
          }
        }
      }
    }
  }
})
