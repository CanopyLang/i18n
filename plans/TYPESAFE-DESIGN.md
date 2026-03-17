# Type-Safe i18n for Canopy — Design

## Problem Statement

The current `canopy/i18n` uses `Dict String (Dict String String)` for translations. This means:

- **No compile-time key checking** — typo in `t cfg (key "greting")` silently returns the key string
- **No parameter safety** — `tf cfg (key "welcome") [("nmae", StringValue "Alice")]` silently fails interpolation
- **No missing translation detection** — adding a key to English but forgetting German is invisible until runtime
- **All translations ship in one bundle** — the entire dictionary is loaded even if a page uses 3 keys
- **No IDE support** — no auto-completion for translation keys or parameters

## Design Goals

1. **Compile-time safety** — wrong key = compiler error, wrong parameter = compiler error, missing locale = compiler error
2. **Minimal bundles** — each page/component defines only the translations it needs; unused translations are dead-code-eliminated
3. **Great DX** — auto-completion, go-to-definition, refactor-rename all work naturally
4. **Full expressiveness** — complex grammar rules (plurals, gender, case) use native Canopy logic, not a DSL
5. **Composable** — small translation records combine into larger ones without boilerplate
6. **Code splitting compatible** — works with `lazy import` for route-based splitting
7. **Backward compatible** — the existing Dict-based API remains available for dynamic/runtime-loaded translations

## Research: Prior Art

### typesafe-i18n (TypeScript)
- Code generation from base locale produces TypeScript types
- Keys become typed object paths with auto-completion
- Parameters are parsed from template strings and enforced at compile time
- Namespace splitting for bundle optimization
- **Takeaway:** Code generation is powerful but adds build complexity. In Canopy, the type system is expressive enough to avoid codegen entirely.

### Elm i18n (Gizra approach)
- Translations represented as a union type: `type TranslationId = Greeting | Welcome { name : String }`
- `translate : Locale -> TranslationId -> String` with exhaustive pattern matching
- Compiler ensures all locales handle all variants
- **Takeaway:** Excellent safety but monolithic — one giant type with all translations. No tree-shaking, no splitting. Every component pulls in every translation.

### Haskell shakespeare-i18n / Yesod
- Typeclass `I18N` with associated data types for languages and messages
- Pattern matching on language constructors guarantees completeness
- Full Haskell logic available for complex grammar
- **Takeaway:** Typeclass approach is elegant but over-engineered for Canopy's module system. Records are simpler and achieve the same guarantees.

## Chosen Approach: `Translation a` with Record Types

The core insight: **translations are just records where each field is a string or a function returning a string**. The locale selection picks which record to use. The compiler enforces that all locales have the same shape.

### Core API

```canopy
module I18n.Typed exposing
    ( Translation
    , translation
    , withLocale
    , get
    , map
    , combine
    )


{-| A translation bundle parameterized by the user's record type.
Holds implementations for the current locale and a fallback locale.
-}
type Translation a
    = Translation
        { locale : Locale
        , current : a
        , fallback : a
        }


{-| Create a translation bundle from a locale resolver.
The resolver maps a Locale to the appropriate record.
The fallback is used when the current locale has no entry.

    homeTranslations : Locale -> Translation Home
    homeTranslations currentLocale =
        translation currentLocale
            { fallback = homeEn
            , resolve = \loc ->
                case toString loc of
                    "de" -> Just homeDe
                    "fr" -> Just homeFr
                    _    -> Nothing
            }

-}
translation : Locale -> { fallback : a, resolve : Locale -> Maybe a } -> Translation a
```

### Usage Pattern

**Step 1: Define a record type for your page/component**

```canopy
module Page.Home.I18n exposing (Translations, translations)

import I18n exposing (Locale, toString)
import I18n.Typed exposing (Translation, translation)
import I18n.Plural as Plural


type alias Translations =
    { greeting : String
    , welcome : String -> String
    , itemCount : Int -> String
    , addToCart : String
    }
```

Each field is either:
- `String` — static text
- `SomeType -> String` — parameterized text (type-safe interpolation)
- `SomeType -> Html msg` — parameterized markup (for rich text with formatting)

**Step 2: Implement per locale**

```canopy
en : Translations
en =
    { greeting = "Hello!"
    , welcome = \name -> "Welcome, " ++ name ++ "!"
    , itemCount = \count ->
        if count == 1 then
            "1 item"
        else
            String.fromInt count ++ " items"
    , addToCart = "Add to cart"
    }


de : Translations
de =
    { greeting = "Hallo!"
    , welcome = \name -> "Willkommen, " ++ name ++ "!"
    , itemCount = \count ->
        if count == 1 then
            "1 Artikel"
        else
            String.fromInt count ++ " Artikel"
    , addToCart = "In den Warenkorb"
    }


ar : Translations
ar =
    { greeting = "!مرحبا"
    , welcome = \name -> "!" ++ name ++ " ,أهلاً"
    , itemCount = \count ->
        case Plural.cardinal "ar" (toFloat count) of
            Plural.Zero  -> "لا عناصر"
            Plural.One   -> "عنصر واحد"
            Plural.Two   -> "عنصران"
            Plural.Few   -> String.fromInt count ++ " عناصر"
            Plural.Many  -> String.fromInt count ++ " عنصرًا"
            Plural.Other -> String.fromInt count ++ " عنصر"
    , addToCart = "أضف إلى السلة"
    }
```

This is the key advantage: **complex plural rules are just Canopy code**. Arabic has 6 plural forms — no DSL can express this as clearly as pattern matching. Russian grammatical cases, German compound nouns, Japanese counters — all expressible naturally.

**Step 3: Create the resolver**

```canopy
translations : Locale -> Translation Translations
translations currentLocale =
    translation currentLocale
        { fallback = en
        , resolve = \loc ->
            case toString loc of
                "de" -> Just de
                "ar" -> Just ar
                _    -> Nothing
        }
```

**Step 4: Use in views**

```canopy
module Page.Home exposing (view)

import Page.Home.I18n as I18n
import I18n.Typed exposing (get)


view : Translation I18n.Translations -> Html msg
view tr =
    div []
        [ h1 [] [ text (get .greeting tr) ]
        , p [] [ text (get (.welcome "Alice") tr) ]
        , span [] [ text (get (.itemCount 42) tr) ]
        , button [] [ text (get .addToCart tr) ]
        ]
```

The `get` function takes a record accessor and applies it to the current locale's record:

```canopy
get : (a -> b) -> Translation a -> b
get accessor (Translation { current }) =
    accessor current
```

### Why This Works

| Property | Dict-based (current) | Union type (Elm/Gizra) | Record-based (proposed) |
|---|---|---|---|
| Wrong key → compile error | No | Yes | **Yes** |
| Wrong params → compile error | No | Yes | **Yes** |
| Missing locale translation | Silent fallback | Yes (exhaustive match) | **Configurable** |
| Bundle size | Everything ships | Everything ships | **Only used keys ship** |
| Code splitting | Manual | Impossible | **Natural** |
| Auto-completion | No | Yes | **Yes** |
| Complex grammar | ICU DSL only | Pattern matching | **Full Canopy** |
| Translator-friendly | JSON files | Needs tooling | **Needs tooling** |
| No codegen needed | Yes | Yes | **Yes** |

### Bundle Size: How It Works

Because translations are records and Canopy has dead-code elimination:

```canopy
-- Page.Home only references .greeting, .welcome, .addToCart
-- If .itemCount is never accessed, it's eliminated from the bundle

-- With lazy import, each page's translations load with the page:
lazy import Page.Settings.I18n as SettingsI18n
```

Each page defines a small `Translations` record with only its keys. Pages loaded via `lazy import` bring their translations along — no upfront cost for translations the user may never see.

## Composing Translations

For shared translations (nav bar, footer, error messages), compose smaller records:

```canopy
type alias SharedTranslations =
    { nav : Nav.Translations
    , footer : Footer.Translations
    , errors : Errors.Translations
    }


type alias PageTranslations =
    { shared : SharedTranslations
    , page : Page.Home.I18n.Translations
    }
```

Or use a simpler flat approach — pass multiple `Translation` values to components:

```canopy
view : Translation Nav.Translations -> Translation Page.Translations -> Html msg
view navTr pageTr =
    div []
        [ Nav.view navTr
        , pageContent pageTr
        ]
```

## Integration with Existing APIs

The record-based approach **complements** (not replaces) the existing Dict-based API:

| Use Case | Approach |
|---|---|
| App-owned translations (known at compile time) | **Record-based** (`Translation a`) |
| CMS/backend-loaded translations (dynamic) | **Dict-based** (`Config` + `t`/`tf`) |
| ICU MessageFormat from external sources | **Dict-based** with `parseMessage`/`formatMessage` |
| Intl API formatting (Number, DateTime, List) | **Unchanged** — orthogonal to translation lookup |

## Html Interpolation

Record fields can return `Html msg`, not just `String`:

```canopy
type alias Translations msg =
    { terms : (List (Html.Attribute msg) -> List (Html msg) -> Html msg) -> Html msg
    }


en : Translations msg
en =
    { terms = \link ->
        span []
            [ text "I agree to the "
            , link [ href "/terms" ] [ text "terms of service" ]
            ]
    }
```

This solves the "translation with embedded links/bold/formatting" problem without HTML-in-translations or dangerouslySetInnerHTML.

## Plural Helpers

The `I18n.Plural` module already provides `cardinal` and `ordinal`. Add convenience helpers for the record pattern:

```canopy
module I18n.Typed.Plural exposing (withCount, withOrdinal)

import I18n.Plural as Plural


{-| Helper for building plural-aware translation functions.

    itemCount = withCount "en"
        { one = \n -> "1 item"
        , other = \n -> String.fromInt n ++ " items"
        }

-}
withCount : String -> { zero : Int -> String, one : Int -> String, two : Int -> String, few : Int -> String, many : Int -> String, other : Int -> String } -> Int -> String
```

This gives a structured way to handle plurals while still being a plain function in the record.

## Tooling Support (Future)

### Translation Extraction
A CLI tool that scans `.can` files for record type aliases used with `Translation` and extracts keys:

```
$ canopy-i18n extract --format json
{
  "Page.Home": {
    "greeting": "String",
    "welcome": "String -> String",
    "itemCount": "Int -> String",
    "addToCart": "String"
  }
}
```

### Translation Import
Generate Canopy source from JSON/PO files:

```
$ canopy-i18n import --locale de --file translations-de.json --module Page.Home.I18n
```

Generates:
```canopy
de : Translations
de =
    { greeting = "Hallo!"
    , welcome = \name -> "Willkommen, " ++ name ++ "!"
    , ...
    }
```

For parameterized translations, the JSON format uses `{0}`, `{1}` placeholders and the tool generates lambda functions.

### Translation Validation
Compiler plugin or CLI check that all locale records match the base type:

```
$ canopy-i18n check
✓ Page.Home.I18n: en, de, ar — all complete
✗ Page.Settings.I18n: de — missing field "privacyPolicy"
```

In practice, the Canopy compiler already does this — if `de` doesn't match `Translations`, it won't compile. The CLI tool is for CI/translator workflows.

## Migration Path

1. **v1.0 (current):** Dict-based API, ICU MessageFormat, Intl API — remains fully supported
2. **v1.1:** Add `I18n.Typed` module with `Translation a`, `get`, `translation`, `combine`
3. **v1.1:** Add `I18n.Typed.Plural` with convenience helpers
4. **v1.2:** Add Html interpolation support
5. **v2.0:** CLI tooling for extraction/import/validation
6. **v2.0:** Documentation and migration guide

The Dict-based API is never removed — it serves a different use case (dynamic translations).

## Summary

The `Translation a` approach gives Canopy developers:

- **Zero-cost type safety** — no runtime overhead, just record field access
- **Minimal bundles** — only used translations ship, code-split naturally
- **Full language power** — complex grammar is just Canopy code, not a DSL
- **Great DX** — auto-completion, compiler errors, refactor-rename
- **No codegen** — the type system does all the work
- **Composable** — small records compose into larger ones
- **Backward compatible** — existing Dict-based API untouched
