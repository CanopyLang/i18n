// Canopy I18n.Plural FFI -- Intl.PluralRules wrapper
//
// Imported in I18n/Plural.can via:
//   foreign import javascript "external/plural.js" as PluralFFI


/**
 * Create a reusable Intl.PluralRules instance.
 *
 * @canopy-type String -> String -> PluralRules
 * @name createRules
 */
var createRules = F2(function(locale, type)
{
    try
    {
        return new Intl.PluralRules(locale, { type: type });
    }
    catch (e)
    {
        return new Intl.PluralRules("en", { type: "cardinal" });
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
