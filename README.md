# canopy/i18n

Internationalization and localization for Canopy applications. Provides type-safe translation dictionaries, ICU MessageFormat parsing and interpolation, Intl API-backed formatting for numbers, dates, lists, and plurals, and bidirectional text support.

## Modules

| Module | Description |
|--------|-------------|
| **I18n** | Locale management, translation dictionaries, string lookup with fallback chains, ICU MessageFormat interpolation, browser locale detection, and locale negotiation |
| **I18n.Number** | Locale-aware number formatting via `Intl.NumberFormat`: decimal, currency, percentage, compact, unit, and custom options |
| **I18n.DateTime** | Locale-aware date/time formatting via `Intl.DateTimeFormat` and relative time formatting via `Intl.RelativeTimeFormat` |
| **I18n.List** | Locale-aware list formatting via `Intl.ListFormat`: conjunction ("A, B, and C"), disjunction ("A, B, or C") |
| **I18n.Plural** | Pluralization rules via `Intl.PluralRules`: determines the CLDR plural category (zero/one/two/few/many/other) for a number |
| **I18n.Bidi** | Bidirectional text support: RTL/LTR detection, layout helpers, HTML dir attributes |
| **I18n.MessageFormat** | ICU MessageFormat parser and formatter (internal, but exposed for advanced use) |

## Quick Start

```canopy
import I18n
import I18n.Number
import I18n.List

translations =
    I18n.fromList
        [ ( "en", [ ( "greeting", "Hello, {name}!" )
                   , ( "items", "{count, plural, one {# item} other {# items}}" ) ] )
        , ( "de", [ ( "greeting", "Hallo, {name}!" ) ] )
        ]

cfg = I18n.config (I18n.Locale "en") (I18n.Locale "en") translations

-- Simple lookup
I18n.t cfg (I18n.key "greeting")
-- "Hello, {name}!"

-- With interpolation
I18n.tf cfg (I18n.key "greeting") [ ( "name", I18n.StringValue "Alice" ) ]
-- "Hello, Alice!"

-- Plurals
I18n.tf cfg (I18n.key "items") [ ( "count", I18n.NumberValue 5 ) ]
-- "5 items"

-- Number formatting
I18n.Number.formatCurrency "en-US" (I18n.Number.currencyCode "USD") 42.99
-- "$42.99"

-- List formatting
I18n.List.formatAnd "en" [ "Alice", "Bob", "Charlie" ]
-- "Alice, Bob, and Charlie"
```

## Dependencies

- canopy/core
- canopy/html
- canopy/time
- canopy/json

## License

BSD-3-Clause
