# Pretty State Machine Diagrams — prototype 0.2

This is a second, independently prepared contribution, not an approved complete implementation. The unchanged original project specification is `assignment.md`; the human explicitly authorized a prototype. The original planning-only wording refers to its previous state, not to new authorization. No team roles or official contracts have been decided.

## Run (Windows PowerShell)

Requires Python 3.10+ (local HTTP server) and Node.js 22+ (tests; no npm dependencies).

```powershell
node --test tests/core.test.mjs
py -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in your browser. Stop the server with Ctrl+C.

## Inputs

- **PA example**: experimental adapter for the explicitly documented prefix and unguarded alternative examples; only identifiers `i` followed by digits, dot, parentheses, `alt` and `C` are accepted. `C` needs an explicit externally supplied continuation (ordinary state in this prototype). The source and every nonterminal inferred state have no generated display names. Supply an `interactions` object with an explicit entry for each interaction (trigger/guard/effect optional raw strings; an empty object means no visible label). Missing metadata is diagnosed. The preview positions nodes by a simple depth-based provisional layout, not a routing optimizer or official interface.
- **Orthogonal fixture**: explicit, manually prepared model and global-coordinate layout demonstrating composite and nested states, region separation with label gaps, ordinary and unnamed states, behavior display lines, choices, transitions, final and self-loop. Not derived from PA. First region unnamed avoids the open first-region label rule.
- **Symbol fixture**: independent symbol inventory for initial, final, terminate, choice, junction, shallow/deep history, fork/join, entry/exit points and tentative submachine notation. The inventory is not a legal connected machine or a test of their PA mapping. Submachine notation is flagged as provisional.
- **SMD Model + Layout JSON**: paste/edit the JSON loaded by a fixture, then Generate. The schema is a prototype only, as described below. Export SVG saves the current rendered diagram.

## Provisional JSON contract

`{model:{vertices:[{id,kind,name?,region?,behaviors?,submachine?}],regions:[{id,parent?,name?}],transitions:[{id,source,target,label?}]},layout:{width,height,vertices:{[id]:{x,y,width,height,nameAnchor?}},regions:{[id]:{x,y,width,height,separator?}},transitions:{[id]:{path,labelX?,labelY?}}}}`.

`kind`: simple/composite/submachine/final/initial/choice/junction/shallowH/deepH/fork/join/entryP/exitP/terminate. A region's parent is the containing composite; a vertex's `region` identifies its parent region. `behaviors` are explicitly supplied display lines, not evaluated code. Region separator uses x1,y1,x2,y2; named separators require gapStart/gapEnd distances from the first endpoint and labelX/labelY. A transition path is supplied as SVG path data; label is `{trigger?,guard?,effect?}`. Layout must provide correct symbol boundaries, paths, and adequate canvas and text spacing. Geometry checks are deliberately partial. No official cross-group contract is asserted.

## Source and tests

`src/pa.mjs`: limited lexer/parser/AST/builder/temporary layout. `src/renderer.mjs`: SVG string generation, explicit hierarchy and symbol drawing, basic validation and escaping. `src/examples.mjs`: illustrative fixtures. `src/main.mjs`: browser input and export. `tests/core.test.mjs`: 16 automated tests (Node built-in test runner). `checks.json`: groupctl 0.3.3 checks-file argument list, no shell.

## Known limitations / next work

- R01/R02 are partial: no full grammar or official semantics for par, >>, names, strict, guards on alt, pseudo, refs, behaviors, 0/◉/©; unknown input is rejected. No upstream adapter or actual approved layout yet. The preview does not map C to final.
- R03–R11: explicit fixture rendering covers representative structures and symbol types, not exhaustive UML conformance, connectivity/ownership checks, full text metrics/collision detection, internal-transition semantics, named pseudostates, first-region labels or verified submachine notation. External layout must provide valid paths, bounds and text spacing. The supplied examples are display fixtures, not complete model-validity proofs.
- R12/R13/R15: static SVG, no editing, optional export, basic temporary layout. Long labels and dense graphs can overlap; no advanced layout. R14/R17: partial diagnostics and automated tests; comprehensive visual/E2E acceptance still needed.
- O01–O18 remain open unless formally clarified. Do not use this prototype as a final group submission. Review the original spec and coordinate with upstream groups before replacing interfaces.

## v0.2 changes (draft contribution)

- `src/syntax.mjs`: separate **syntax-only** AST inspection, retaining grouping, quoted name lexemes, source spans, homogeneous `par`/`alt`/`>>`, `strict`, `seq`, explicit pseudostates, references, raise, entry/exit/do and the four distinct terminal tokens. Lexical conventions are provisional (i-number interaction IDs, simple reference IDs, quoted names with limited escapes). Guarded alternatives, defer/invariant attributes, AD/SD constructs and unknown condition grammar remain unsupported. Syntax inspection does not build an SMD or assert approved semantics. The original PA diagram mode is unchanged.
- `src/geometry.mjs`: global-coordinate containment, sibling-region overlap, canvas and boundary-owner diagnostics. Optional `boundaryOwner` is a composite/submachine vertex ID on an entry/exit point; its center is checked against the rectangular owner bounds (approximation, not rounded-corner intersection). Warnings do not repair or optimize layout.
- Optional `internalTransitions` on ordinary/composite/submachine vertices: array of explicit label objects (`trigger`, `guard`, `effect`), rendered as compartment lines rather than external edges. Existing `behaviors` strings remain supported. No PA behavior mapping is implied.
- Boundary fixture and fork/join fixture illustrate connected cross-boundary and orthogonal structures using explicit model/layout data, not a full UML legality proof.
- 16 Node tests passed on Node 22.16.0. Chromium DOM smoke test passed using inline HTML/CSS and data-URL modules: original PA example, 4 model fixtures, AST inspection, malformed AST input and SVG export. HTTP navigation was blocked by the execution environment; run the documented local server to verify real deployment. No complete visual regression suite or real GitHub upload has been performed.

These are backwards-compatible optional extensions to the provisional v0.1 JSON interface; O01–O18 remain open. The group should review the new AST representation and geometry fields before adopting them as a common contract. Do not run FINAL for this draft.
