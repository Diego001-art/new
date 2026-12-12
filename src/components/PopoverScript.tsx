/**
 * Крошечный inline-скрипт для <details data-popover> (виджет связи, «Написать» в нижней панели):
 * aria-expanded на summary, закрытие по Esc (фокус возвращается на кнопку), по клику вне и по ссылке внутри.
 * Без JS те же <details> открываются и закрываются нативно. Атрибут data-keep: статический экспорт не вырезает этот скрипт.
 */
const CODE = `(function(){var S='details[data-popover]';
function sum(d){return d.querySelector('summary')}
function shut(d){d.open=false;sync(d)}
function sync(d){var s=sum(d);if(s)s.setAttribute('aria-expanded',d.open?'true':'false')}
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.matches&&d.matches(S))sync(d)},true);
document.addEventListener('click',function(e){document.querySelectorAll(S+'[open]').forEach(function(d){
if(!d.contains(e.target)||(e.target.closest&&e.target.closest('.panel a,a[href]')&&!e.target.closest('summary')))shut(d)})});
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;document.querySelectorAll(S+'[open]').forEach(function(d){shut(d);var s=sum(d);if(s)s.focus()})});
})();`

export function PopoverScript() {
  return <script data-keep="" dangerouslySetInnerHTML={{ __html: CODE }} />
}
