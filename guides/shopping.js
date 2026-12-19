const checks = [...document.querySelectorAll('input[type=checkbox]')]
const storageKey = 'uno.supplies.' + document.body.dataset.project + '.'
const noStorage = () => document.querySelector('#storage').textContent = 'Checks last until you leave this page'
function showCount() {
  const ready = checks.filter(item => item.checked).length
  document.querySelector('output').textContent = ready + ' of ' + checks.length + ' ready'
}
for (const item of checks) {
  const key = storageKey + item.id
  try {item.checked = localStorage.getItem(key) === 'yes'} catch {noStorage()}
  item.addEventListener('change', () => {
    try {localStorage.setItem(key, item.checked ? 'yes' : 'no')} catch {noStorage()}
    showCount()
  })
}
showCount()
