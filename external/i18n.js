// Canopy I18n FFI -- Browser locale detection and parse caching
//
// Imported in I18n.can via:
//   foreign import javascript "external/i18n.js" as I18nFFI

var _parseCache = new Map();
var _PARSE_CACHE_LIMIT = 500;


/**
 * Cache the result of parsing a MessageFormat template string.
 * The parse function is called at most once per unique template.
 * Evicts all entries when the cache exceeds the size limit to prevent
 * unbounded memory growth with dynamic translation keys.
 *
 * @canopy-type (String -> a) -> String -> a
 * @name cachedParse
 */
var cachedParse = F2(function(parseFn, template)
{
    var cached = _parseCache.get(template);
    if (cached !== undefined) return cached;
    var result = parseFn(template);
    if (_parseCache.size >= _PARSE_CACHE_LIMIT) { _parseCache.clear(); }
    _parseCache.set(template, result);
    return result;
});


/**
 * Detect the user's preferred locale from navigator.language.
 *
 * @canopy-type Task Never String
 * @name detectLocale
 */
var detectLocale = _Scheduler_binding(function(callback)
{
    var lang = (typeof navigator !== 'undefined' && navigator.language)
        ? navigator.language
        : "en";
    callback(_Scheduler_succeed(lang));
});


/**
 * Detect all preferred locales from navigator.languages.
 *
 * @canopy-type Task Never (List String)
 * @name detectLocales
 */
var detectLocales = _Scheduler_binding(function(callback)
{
    var langs = (typeof navigator !== 'undefined' && navigator.languages)
        ? Array.from(navigator.languages)
        : ["en"];
    var list = _List_Nil;
    for (var i = langs.length - 1; i >= 0; i--)
    {
        list = _List_Cons(langs[i], list);
    }
    callback(_Scheduler_succeed(list));
});
