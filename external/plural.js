// Canopy I18n.Plural FFI -- Intl.PluralRules wrapper
//
// Imported in I18n/Plural.can via:
//   foreign import javascript "external/plural.js" as PluralFFI

var _cache = new Map();


/**
 * Create a reusable Intl.PluralRules instance.
 * Caches instances by locale and type to avoid repeated construction.
 *
 * @canopy-type String -> String -> PluralRules
 * @name createRules
 */
var createRules = F2(function(locale, type)
{
    var cacheKey = locale + "|" + type;
    var cached = _cache.get(cacheKey);
    if (cached !== undefined) return cached;
    if (typeof Intl === 'undefined' || typeof Intl.PluralRules === 'undefined')
    {
        return { select: function() { return "other"; } };
    }
    try
    {
        var result = new Intl.PluralRules(locale, { type: type });
        _cache.set(cacheKey, result);
        return result;
    }
    catch (e)
    {
        return { select: function() { return "other"; } };
    }
});


/**
 * Select the plural category for a number.
 * Returns one of: "zero", "one", "two", "few", "many", "other".
 *
 * @canopy-type PluralRules -> Float -> String
 * @name selectCategory
 */
var selectCategory = F2(function(rules, number)
{
    try { return rules.select(number); }
    catch (e) { return "other"; }
});
