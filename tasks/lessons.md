# Lessons Learned

## Canopy 0.19.1: Tuple pattern matching in case expressions generates broken JS

**Problem:** `case (x, y) of (A, B) -> ...` compiles without error but generates JavaScript with undefined variable references (`_v0 is not defined` at runtime).

**Fix:** Never use tuple matching in `case` expressions in Canopy. Instead, use:
- Named helper functions for each outer branch (preferred for CLAUDE.md compliance too)
- `case outer of ... -> helperFunction inner` dispatch pattern

**Example:**
```canopy
-- BROKEN at runtime:
case ( dir, alignment ) of
    ( LeftToRight, InlineStart ) -> "left"
    ( RightToLeft, InlineStart ) -> "right"

-- CORRECT:
case alignment of
    InlineStart -> resolveInlineStart dir
    InlineEnd -> resolveInlineEnd dir
```

## Canopy: Cannot re-export types from other modules

**Problem:** A module cannot re-export a type defined in another module via its `exposing` list. `module Foo exposing (Bar(..))` only works if `Bar` is defined in `Foo`, not imported.

**Fix:** Consumers must import the type from its defining module directly. E.g., `import I18n.Locale exposing (Locale(..))` instead of `import I18n exposing (Locale(..))`.
