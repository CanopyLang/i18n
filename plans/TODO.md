# canopy/i18n — TODO

## Status: v1.0.0 — Production-ready

Comprehensive i18n with ICU MessageFormat, Intl API (Number, DateTime, List, Plural), and bidirectional text.
Type-safe record-based translations via `I18n.Typed` — see [TYPESAFE-DESIGN.md](./TYPESAFE-DESIGN.md).

### v1.0.0 Changes

- **`I18n.Locale` module** — Extracted `Locale` type into its own module to break circular dependencies. Exposes `Locale`, `locale`, `toString`, `extractLang`.
- **`Locale` type safety** — All formatting modules (`Number`, `DateTime`, `List`, `Plural`, `Bidi`, `Typed`, `Typed.Plural`) now take `Locale` instead of raw `String` for locale parameters.
- **Nested case elimination** — Fixed nested `case` violations in `I18n.Bidi` (`resolveAlignment`, `resolveEdge` use tuple matching), `I18n.MessageFormat` (parser uses `Result.andThen` chains with extracted helpers), and `I18n.can` (`negotiateHelp` uses `matchPreferred` helper).
- **Dead code removal** — Removed unused `Value` type from `I18n.MessageFormat`, removed local `identity` function from `I18n.DateTime`, inlined trivial `dispatchCardinal`/`dispatchOrdinal` wrappers in `I18n.Typed.Plural`.
- **`firstMatch` helper** — Replaced triple-nested `Dict.get` chains in `formatPluralPart` and `formatSelectPart` with a clean `firstMatch` + `Maybe.map` pattern.
- **Opaque `Translation`** — `I18n.Typed` now exports `Translation` (opaque) instead of `Translation(..)`.
- **Test cleanup** — Deleted useless `typeConstructorTests` (list-length-of-hardcoded-list), strengthened weak assertions with `String.contains` of expected content instead of `String.length > 0`.
- **Backward compatibility** — `I18n` re-exports `Locale(..)`, `locale`, `toString` from `I18n.Locale`.

---

## Future Work

### v1.1 — Enhancements

- [ ] Html interpolation — record fields that return `Html msg` for translations with embedded links/formatting
- [ ] `Translation.map` — transform translation records
- [ ] `Translation.combine` — merge two translation records

### v1.x — Intl API Additions

- [ ] Intl.Segmenter — word/sentence/grapheme segmentation
- [ ] Intl.DisplayNames — language, region, script display names

### v2.0 — Tooling

- [ ] Translation extraction CLI — scan `.can` files for `Translation` record types, export keys as JSON
- [ ] Translation import CLI — generate Canopy locale modules from JSON/PO files
- [ ] Translation validation CLI — check all locale records match base type (CI integration)

### Backlog

- [ ] Translation file loading — async load .json/.po for Dict-based API (dynamic translations)
- [ ] Locale negotiation with quality weights
- [ ] SSR locale detection from Accept-Language header
