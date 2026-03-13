// Canopy I18n.List FFI -- Intl.ListFormat wrapper
//
// Imported in I18n/List.can via:
//   foreign import javascript "external/list.js" as ListFFI

var _cache = new Map();


/**
 * Create a reusable Intl.ListFormat instance.
 * Caches instances by locale, type, and style to avoid repeated construction.
 *
 * @canopy-type String -> String -> String -> ListFormatter
 * @name createFormatter
 */
var createFormatter = F3(function(locale, type, style)
{
    var cacheKey = locale + "|" + type + "|" + style;
    var cached = _cache.get(cacheKey);
    if (cached !== undefined) return cached;
    if (typeof Intl === 'undefined' || typeof Intl.ListFormat === 'undefined')
    {
        return { format: function(arr) { return arr.join(", "); } };
    }
    try
    {
        var result = new Intl.ListFormat(locale, {
            type: type,
            style: style
        });
        _cache.set(cacheKey, result);
        return result;
    }
    catch (e)
    {
        return { format: function(arr) { return arr.join(", "); } };
    }
});


/**
 * Format a list of strings using a ListFormat instance.
 *
 * @canopy-type ListFormatter -> List String -> String
 * @name formatList
 */
var formatList = F2(function(formatter, canopyList)
{
    var arr = [];
    while (canopyList.b)
    {
        arr.push(canopyList.a);
        canopyList = canopyList.b;
    }
    try { return formatter.format(arr); }
    catch (e) { return arr.join(", "); }
});
