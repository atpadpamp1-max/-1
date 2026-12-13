# Organic Chemistry Center • implementation record

Baseline: 11 chemistry tests passed on the existing project. Preserve the 11 original pages, dedication, history, offline build, language settings and calculation engine. The original ChemOlympiad-source.zip is kept separately.

- [x] Phase 1. Integrate a local graph editor, chemical validators, formats, functional groups, names, guarded predictions, calculation handoff and tests.
- [x] Phase 2. Add molecular 3D and stereochemistry exercises, verified electron movement models, searchable curriculum, biomolecules and tests.
- [x] Phase 3. Add named reaction and reagent references, analytical problems, reaction map, educational retrosynthesis and tests.
- [x] Phase 4. Review public IChO materials, add original assessment and mock exam tools, progress, tutoring and review, virtual practicals and tests.
- [x] Release. Verify original workflows, English and Arabic, local web server and standalone packaging. Record exact scope and outstanding work.

An entry is checked when the implemented scope has passed its tests. Scope notes below identify partial coverage.

1. Tested 20 structure-specific pathways with independent graph-to-equation atom and charge checks, graph valence, isomer handling, E/Z and chiral InChI round trips, MOL, fragment attachment, generated coordinates, history and transfer to stoichiometry. Editor uses OpenChemLib and InChI WASM locally. Naming and condensed representations are restricted to a dictionary and generated homologues. Resonance comparison checks necessary constraints only.
2. Passed the browser and unit checks for generated conformers, six R/S and E/Z challenges, five guided mechanisms with eight pair-movement steps, and 56 short lessons including seven biomolecular topics. Advanced lesson text and assessment prompts use English technical terminology. These are selected exercises, not a full textbook or a general mechanism solver.

3. Tested 174 RXNO-linked cards including variants, comparison of 20 reagent roles, 28 group nodes with 50 links, three fixed two-step routes, six simulated spectroscopy cases and five calculator panels. Detailed examples, selectivity, names and mechanisms only cover subsets. No arbitrary synthesis planning or experimental yield predictions.
4. Tested a 15-item original bank across five levels, five-question timed quizzes, progress, local lesson search and spaced review, and TLC, extraction and recovery models. The tutor is deterministic with no generative AI. The archive study is a sample. Full translation of technical material, free-response grading, full mock papers and universal prediction remain unsupported.

