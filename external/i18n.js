// Canopy I18n FFI -- Browser locale detection
//
// Imported in I18n.can via:
//   foreign import javascript "external/i18n.js" as I18nFFI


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
