// Canopy I18n.List FFI -- Intl.ListFormat wrapper
//
// Imported in I18n/List.can via:
//   foreign import javascript "external/list.js" as ListFFI


/**
 * Create a reusable Intl.ListFormat instance.
 *
 * @canopy-type String -> String -> String -> ListFormatter
 * @name createFormatter
 */
var createFormatter = F3(function(locale, type, style)
{
    try
    {
        return new Intl.ListFormat(locale, {
            type: type,
            style: style
        });
    }
    catch (e)
    {
        return new Intl.ListFormat("en", {});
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
