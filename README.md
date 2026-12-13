# ChemOlympiad

ChemOlympiad is a bilingual, browser-based virtual lab and practice tool. It combines a finite reaction library with an exact equation balancer and independent numerical calculators. It starts in the Reaction Simulator with HCl and NaOH. Home and About contain the Arabic dedication.

## Run and deploy

**Open the site offline.** Open [dist/index.html](dist/index.html) in a current browser. This self-contained file includes the data, scientific references, fonts, images and scripts. Its ES module import map requires a modern browser. No account, network, secrets or external API is required. For more predictable persistence use the local web server.

**Run the modular source.** Install Node.js 22.15 or newer. In the project directory run the following command and open [the local server](http://127.0.0.1:4173/).

```sh
node server.mjs
```

The server listens only on loopback. Set PORT to change the port. Stop it with Ctrl+C. The project uses native browser modules and Node built-ins. No package install is needed for ordinary use, builds or scientific tests.

**Deploy.** Run `node scripts/build.mjs` and upload the contents of `dist` to the root or a subfolder of a static HTTPS host. Serve index.html as UTF-8 HTML. Hash navigation works without rewrite rules. A host that disallows inline scripts or data URLs should instead serve the modular source with index.html, style.css, ui, data, engine, assets and SOURCES.md and appropriate JavaScript MIME types. Keep the font license with redistributed assets. The development server is intended for local use. No public hosting is configured.

## Use the lab

1. Choose **Load example** or **Reset**. Select a reactant tile to search by English name, listed Arabic name or exact formula. **Add reactant** creates another entry. The periodic table adds elements directly. H, O, N and I use their diatomic forms when selected there. There is no fixed row limit. Repeated species are pooled for stoichiometry.
2. Use case-sensitive element symbols. Examples include `Ca(OH)2`, `CuSO4·5H2O`, `K4[Fe(CN)6]`, `[Fe(CN)6]^4-`, `Fe^3+` and `SO4^2-`. Unicode subscripts and superscript charges also work. Use the caret for unambiguous charge magnitude. The suffix `Fe3+` means iron(III) whereas `NH4+` is ammonium. Use `O2^−` for superoxide. Keep stoichiometric coefficients out of the reactant formula.
3. Choose state and units. Switching compatible units preserves the amount. Aqueous inputs use separate stock concentrations, normally 0.10 mol/L. The calcium hydroxide default is 0.010 mol/L. Volume inputs require a gas or a solution. Molarity inputs require solution volume. Ideal gases use the specified pressure in atm and temperature converted to kelvin.
4. Pick an oxidation number in the reactant editor to check an assignment. To explore a different state, change the species or charge too. The app does not change a product to force an assignment.
5. The analysis updates as you edit. **Predict Reaction** saves a successful calculation and scrolls to its analysis. The stoichiometry tab accepts measured product mass and shows individual calculations. Choose Beginner, Advanced or IChO in the top bar to change the explanation.
6. To check a proposed equation without a prediction, open Stoichiometry and expand **Supply my own products**. Separate formulas with a plus surrounded by spaces, as in `Fe^3+ + H2O`. This path only checks conservation and theoretical amounts. Product phases are not inferred from the equation. The Redox Laboratory has a separate two-half balancer. Supply skeletons with distinct oxidation and reduction directions.
7. The Thermodynamics and Electrochemistry pages are independent calculators with editable trial values. Their defaults are examples. Q must follow the balanced equation, with dimensionless activities and pure phases omitted.
8. Practice has 18 original problems covering nine topics. Submit a response before seeing the solution. Scores describe attempts, while the completed count uses distinct problems. Daily totals and areas for review are calculated from the local attempt log.
9. The language and theme, last 100 saved reactions, explanation level and practice log live in localStorage on the current browser origin. There is no synchronization. Clearing site data removes this history. File URL storage behavior varies by browser.

## Scientific architecture

| Module | Responsibility |
| --- | --- |
| data/elements.js | Generated element records from the included PubChem CSV and CIAAW abridged weights |
| data/species.js | Names and aliases, expected states, listed dissociations and spectator cancellation |
| data/rules.js | 66 reference models, 10 explicit no-reaction sets, redox couples, condition flags, explanations and classification criteria |
| engine/formula.js | Recursive parsing of grouped formulas, hydrates, ionic charges and phase suffixes |
| engine/balance.js | Fraction-free BigInt elimination in the element and charge matrix, primitive positive coefficients, independent balance verification and half-reaction combination |
| engine/oxidation.js | Restricted oxidation-number assignments, mixed and site-specific cases, electron accounting and checks |
| engine/stoich.js | Unit conversions, limiting extent, excess, particles, gas volumes and atom economy |
| engine/thermo.js | Standard formation sums, Gibbs energy, K, ideal weak equilibria, strong-acid pH, 1∶1 precipitation roots and Nernst equation |
| engine/predict.js | Order-independent matching, input and medium checks, competing subsets and qualified outcomes |
| engine/education.js | Twelve explanation sections and three depths |
| ui/ | HTML rendering, navigation, editor, diagrams, history, quantitative tools and training |

The reference library covers acid–base neutralization, precipitation, single and double displacement, redox, electrochemical couples, gas evolution, decomposition, disproportionation, comproportionation, complex formation, solvent ligand substitution, hydrolysis, synthesis, combustion, esterification, organic substitution, organic addition, organic elimination, polymerization and acid–base equilibrium. Categories overlap. Coverage can be as small as one formal example per class. Use Knowledge Base for the searchable list of cases and [SOURCES.md](SOURCES.md) for data citations.

## Interpretation and limits

- **NO REACTION EXPECTED** is reserved for supported null cases or an ion product at or below the listed Ksp. **INSUFFICIENT INFORMATION** indicates missing inputs, a validation error or incomplete conditions. **PREDICTION NOT VERIFIED** covers unsupported combinations, conflicting chemistry, unsupported conditions and user-supplied products. An exact balance is not experimental evidence.
- A formula provides composition. It cannot independently establish existence, structure, ionic stability, oxidation sites or reactivity. Monatomic charges and recognized ion variants receive extra checks. Structural isomers, radical chemistry and arbitrary complexes cannot be inferred. Formula length and nesting are bounded for parser safety. An underdetermined equation is rejected. Molar masses use neutral atomic weights and ignore electron mass. A reference isotope is used where there is no standard atomic weight.
- Each model describes a selected pathway. Possible subsets, acid-dependent changes and selected competing processes are flagged. There is no general multi-reaction, mechanistic, photochemical, electrolysis or catalyst solver. Specifying a catalyst with unknown effects disables predictive claims. Illumination and oxygen are qualitative. Gas reactants must be explicitly entered. Pressure changes ideal gas quantities, not the tabulated constants. The aqueous scope limits are educational guardrails, not universal phase boundaries.
- Assume additive volumes, dilute ideal solutions and the represented phases. Strong electrolytes are expanded using listed dissociations. Sulfuric acid uses a full-neutralization endpoint. Supporting counterions are omitted for net ionic input. An explicit pH describes a background medium and does not add buffer material or supply missing protons. Automatic final-pH estimates are limited to unbuffered supported cases at 25 °C. Weak ionization approximates unit water activity and neglects water autoionization. In those examples explicit water represents solvent already in the entered solution volume.
- Equilibrium yield is calculated only for supported dilute weak electrolytes with excess water and selected 1∶1 precipitates. For the other systems the app reports maximum stoichiometric yields. Solubility calculations ignore other equilibria. Conditional hydroxide precipitation has no numeric saturation check. Standard quantities refer to one net reaction as written, which can differ in scale from the molecular equation. Trial Q is user-supplied. The independent temperature calculators hold reference data constant.
- Formal organic, combustion and nitrogen fixation endpoints do not imply observable rates. Polymer counts refer to repeat units, not chains. The concentration-time curve, energy profile and trial equilibrium plot are illustrative. The titration is a separate ideal strong-acid/strong-base example. Structures show selected idealized molecular geometries. Technical symbols, element data and bibliography retain scientific notation or English source text in the Arabic interface.
- For theoretical learning only. No yield optimization, experimental methods or safety certification are provided. Never use a model output as permission to mix chemicals or handle hazardous materials.

## Verify and extend

```sh
node --test tests/*.test.js
node scripts/elements.mjs
node scripts/build.mjs
```

The tests check the full preset library, atom and charge sums, ionic balances, oxidation state totals, electron cancellation, mass inventories, independent numerical examples, unit conversions, failure outcomes and condition changes. The checks establish computational consistency within this model. They do not constitute independent experimental validation of every pathway.

The optional UI suite needs Playwright and Chrome. Use `npm install --no-save playwright` on a development machine, then `node tests/ui.mjs`. Set `OFFLINE=1` to test the built file, `SNAP=1` to save screenshots or `BROWSER=msedge` to use Edge. In PowerShell set environment variables using `$env:OFFLINE='1'`. The suite starts and stops a temporary loopback server.

To extend the library, add a cited record to data/species.js, define the permitted phases, conditions and reactant set in data/rules.js, include any special oxidation assignments and attach data only for the specified phases. Add positive and negative tests, update sources, run the suites and rebuild. The optional `node scripts/render.mjs` regenerates the decorative header with a CPU ray tracer.

## Organic expansion

Open dist/Organic.html to enter the Organic Chemistry Center or select Organic Chemistry in the main navigation. The standalone release runs locally. Deploy dist as a static directory. Rebuild using Node 20+ with node scripts/names.mjs followed by node scripts/build.mjs. Run node --test tests/*.test.js. For UI tests use Playwright with Chrome and run node tests/organic-ui.mjs and node tests/ui.mjs. Set OFFLINE=1 for the bundled version.

OpenChemLib processes molecular graphs locally. The carbon engine selects explicit substrate, partner and condition records and passes their equations to the shared balance and inventory engine. Electron movements are checked separately using mapped graphs. Named reaction cards are conceptual. The reference index is broader than the predictive library. See ORGANIC-CHECKLIST.md for coverage and limits. Student records are stored per browser and origin.

