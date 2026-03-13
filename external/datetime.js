// Canopy I18n.DateTime FFI -- Intl.DateTimeFormat and Intl.RelativeTimeFormat wrapper
//
// Imported in I18n/DateTime.can via:
//   foreign import javascript "external/datetime.js" as DateTimeFFI

var _fmtCache = new Map();
var _relCache = new Map();


/**
 * Create a reusable Intl.DateTimeFormat instance.
 * Caches instances by locale and options to avoid repeated construction.
 *
 * @canopy-type String -> List (String, String) -> DateTimeFormatter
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
        else { options[key] = val; }
        optionsList = optionsList.b;
    }
    var cacheKey = locale + "|" + JSON.stringify(options);
    var cached = _fmtCache.get(cacheKey);
    if (cached !== undefined) return cached;
    if (typeof Intl === 'undefined' || typeof Intl.DateTimeFormat === 'undefined')
    {
        return { format: function() { return ""; } };
    }
    try
    {
        var result = new Intl.DateTimeFormat(locale, options);
        _fmtCache.set(cacheKey, result);
        return result;
    }
    catch (e)
    {
        return { format: function() { return ""; } };
    }
});


/**
 * Format a Posix timestamp (milliseconds) using a DateTimeFormat instance.
 *
 * @canopy-type DateTimeFormatter -> Int -> String
 * @name formatMillis
 */
var formatMillis = F2(function(formatter, millis)
{
    try { return formatter.format(new Date(millis)); }
    catch (e) { return ""; }
});


/**
 * Create a reusable Intl.RelativeTimeFormat instance.
 * Caches instances by locale, style, and numeric to avoid repeated construction.
 *
 * @canopy-type String -> String -> String -> RelativeTimeFormatter
 * @name createRelativeFormatter
 */
var createRelativeFormatter = F3(function(locale, style, numeric)
{
    var cacheKey = locale + "|" + style + "|" + numeric;
    var cached = _relCache.get(cacheKey);
    if (cached !== undefined) return cached;
    if (typeof Intl === 'undefined' || typeof Intl.RelativeTimeFormat === 'undefined')
    {
        return { format: function() { return ""; } };
    }
    try
    {
        var result = new Intl.RelativeTimeFormat(locale, {
            style: style,
            numeric: numeric
        });
        _relCache.set(cacheKey, result);
        return result;
    }
    catch (e)
    {
        return { format: function() { return ""; } };
    }
});


/**
 * Format a relative time value.
 *
 * @canopy-type RelativeTimeFormatter -> Float -> String -> String
 * @name formatRelative
 */
var formatRelative = F3(function(formatter, value, unit)
{
    try { return formatter.format(value, unit); }
    catch (e) { return ""; }
});
