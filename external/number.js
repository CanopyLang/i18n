// Canopy I18n.Number FFI -- Intl.NumberFormat wrapper
//
// Imported in I18n/Number.can via:
//   foreign import javascript "external/number.js" as NumberFFI

var _cache = new Map();


/**
 * Create a reusable Intl.NumberFormat instance.
 * Takes a locale string and an options object as a list of key-value pairs.
 * Caches instances by locale and options to avoid repeated construction.
 *
 * @canopy-type String -> List (String, String) -> NumberFormatter
 * @name createFormatter
 */
var createFormatter = F2(function(locale, optionsList)
{
    var options = {};
    while (optionsList.b)
    {
        var pair = optionsList.a;
        var key = pair.a;
        var val = pair.b;
        if (val === "true") { options[key] = true; }
        else if (val === "false") { options[key] = false; }
        else if (!isNaN(Number(val)) && val !== "") { options[key] = Number(val); }
        else { options[key] = val; }
        optionsList = optionsList.b;
    }
    var cacheKey = locale + "|" + JSON.stringify(options);
    var cached = _cache.get(cacheKey);
    if (cached !== undefined) return cached;
    if (typeof Intl === 'undefined' || typeof Intl.NumberFormat === 'undefined')
    {
        return { format: function(v) { return String(v); } };
    }
    try
    {
        var result = new Intl.NumberFormat(locale, options);
        _cache.set(cacheKey, result);
        return result;
    }
    catch (e)
    {
        return { format: function(v) { return String(v); } };
    }
});


/**
 * Format a float using a NumberFormat instance.
 *
 * @canopy-type NumberFormatter -> Float -> String
 * @name formatFloat
 */
var formatFloat = F2(function(formatter, value)
{
    try { return formatter.format(value); }
    catch (e) { return String(value); }
});


/**
 * Format an integer using a NumberFormat instance.
 *
 * @canopy-type NumberFormatter -> Int -> String
 * @name formatInt
 */
var formatInt = F2(function(formatter, value)
{
    try { return formatter.format(value); }
    catch (e) { return String(value); }
});
