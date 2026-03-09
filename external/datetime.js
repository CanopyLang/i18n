// Canopy I18n.DateTime FFI -- Intl.DateTimeFormat and Intl.RelativeTimeFormat wrapper
//
// Imported in I18n/DateTime.can via:
//   foreign import javascript "external/datetime.js" as DateTimeFFI


/**
 * Create a reusable Intl.DateTimeFormat instance.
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
    try
    {
        return new Intl.DateTimeFormat(locale, options);
    }
    catch (e)
    {
        return new Intl.DateTimeFormat("en", {});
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
 *
 * @canopy-type String -> String -> String -> RelativeTimeFormatter
 * @name createRelativeFormatter
 */
var createRelativeFormatter = F3(function(locale, style, numeric)
{
    try
    {
        return new Intl.RelativeTimeFormat(locale, {
            style: style,
            numeric: numeric
        });
    }
    catch (e)
    {
        return new Intl.RelativeTimeFormat("en", {});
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
