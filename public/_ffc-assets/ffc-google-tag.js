/* Loads the charity's Google tag only when the visitor has accepted analytics. */
(function () {
  var me = document.currentScript, tag = me.getAttribute('data-tag'), on = false
  function allowed() {
    var m = document.cookie.match(/(?:^|;\s*)cookie-consent=([^;]+)/)
    try { return m && JSON.parse(decodeURIComponent(m[1])).analytics === true } catch (e) { return false }
  }
  function start() {
    if (on || !allowed()) return
    on = true
    window.dataLayer = window.dataLayer || []
    function gtag() { window.dataLayer.push(arguments) }
    gtag('consent', 'default', { ad_personalization: 'denied', ad_storage: 'denied', ad_user_data: 'denied', analytics_storage: 'granted' })
    gtag('set', 'linker', { domains: [me.getAttribute('data-domain')] })
    gtag('js', new Date())
    gtag('config', tag)
    var s = document.createElement('script')
    s.async = true
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + tag
    document.head.appendChild(s)
  }
  start()
  document.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-ffc-consent')) setTimeout(start, 0)
  })
})()
