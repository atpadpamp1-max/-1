import * as OCLNamespace from 'openchemlib';

/**
 * Return code from the underlying C API.
 *
 *  -  `0` — OK.
 *  -  `1` — Warning (the result is still usable; check `message`/`log`).
 *  - `-1` — Error (the result is empty or invalid).
 */
export type InchiReturnCode = -1 | 0 | 1;
/**
 * Result of `inchiFromMolfile`.
 */
export interface InchiFromMolfileResult {
	/** Return code from the C API. */
	returnCode: InchiReturnCode;
	/** The InChI string (empty on error). */
	inchi: string;
	/** The AuxInfo string (empty on error). */
	auxinfo: string;
	/** Human-readable message (warnings/errors). */
	message: string;
	/** Detailed log from the C API (warnings/errors). */
	log: string;
}
/**
 * Result of `inchikeyFromInchi`.
 */
export interface InchikeyFromInchiResult {
	/** Return code from the C API. */
	returnCode: InchiReturnCode;
	/** The 27-character InChIKey (empty on error). */
	inchikey: string;
	/** Human-readable message (errors). */
	message: string;
}
/**
 * Result of `molfileFromInchi` or `molfileFromAuxinfo`.
 */
export interface MolfileFromInchiResult {
	/** Return code from the C API. */
	returnCode: InchiReturnCode;
	/** The reconstructed Molfile (empty on error). */
	molfile: string;
	/** Human-readable message (warnings/errors). */
	message: string;
	/** Detailed log from the C API (warnings/errors). */
	log: string;
}
/**
 * Options for `inchiFromMolfile`.
 * @see https://www.inchi-trust.org/download/104/InChI_TechMan.pdf
 */
export interface InchiFromMolfileOptions {
	/**
	 * Raw InChI option string passed verbatim to the C API. Each option
	 * begins with `-` on Linux/macOS, e.g. `'-AuxNone'`, `'-DoNotAddH'`,
	 * `'-FixedH'`, `'-RecMet'`, `'-SLUUD'`. Pass multiple options as a
	 * single space-separated string: `'-AuxNone -DoNotAddH'`.
	 * @default ''
	 */
	options?: string;
}
/**
 * Options for `molfileFromInchi`.
 */
export interface MolfileFromInchiOptions {
	/**
	 * Raw option string passed verbatim to the C API (`GetStructFromINCHIEx`).
	 * Example: `'-OutputSDF'`.
	 * @default ''
	 */
	options?: string;
}
/**
 * 0D stereo type, mirroring `inchi_StereoType0D` in the C API.
 *
 *  - `0` — None.
 *  - `1` — Double bond / cumulene (stereogenic >A=B< or >A=C=…=B<).
 *  - `2` — Tetrahedral.
 *  - `3` — Allene.
 */
export type StereoType = 0 | 1 | 2 | 3;
/**
 * 0D stereo parity, mirroring `inchi_StereoParity0D` in the C API.
 *
 *  - `0` — None.
 *  - `1` — Odd (`'o'`).
 *  - `2` — Even (`'e'`).
 *  - `3` — Unknown (`'u'`).
 *  - `4` — Undefined (`'?'`).
 *
 * For stereobonds with metal disconnection, the value may pack two
 * parities: `connected | (disconnected << 3)`.
 */
export type StereoParity = number;
/**
 * One bond from the perspective of a single atom in `StructureAtom`.
 * Bonds appear in the adjacency list of one or both endpoints; do not
 * double-count when iterating bonds.
 */
export interface StructureBond {
	/** 0-indexed neighbour atom. */
	to: number;
	/**
	 * Bond order: `1` single, `2` double, `3` triple, `4` aromatic,
	 * `5`–`8` various alternating / tautomeric variants.
	 */
	type: number;
	/**
	 * 2D wedge encoding from the InChI parser. Negative values mean the
	 * pointed end is at the opposite atom. `0` when no 2D wedge was set.
	 */
	stereo: number;
}
/**
 * One atom from the parsed InChI structure.
 */
export interface StructureAtom {
	/** Element symbol, e.g. `"C"`, `"Si"`. */
	element: string;
	/** Formal charge. */
	charge: number;
	/** Radical indicator (`0` none, `1` singlet, `2` doublet, `3` triplet). */
	radical: number;
	/**
	 * `0` for natural abundance; otherwise isotopic mass or
	 * `ISOTOPIC_SHIFT_FLAG + mass - <average atomic mass>` per the C API.
	 */
	isotopicMass: number;
	/**
	 * Implicit hydrogen counts `[auto, 1H, 2H, 3H]`. `auto[0] === -1`
	 * means the InChI library adds implicit Hs based on valence.
	 */
	implicitH: [
		number,
		number,
		number,
		number
	];
	/** Adjacency list — bonds incident on this atom. */
	bonds: StructureBond[];
}
/**
 * One 0D stereo descriptor (tetrahedral centre, stereobond, or allene).
 */
export interface StructureStereo {
	/**
	 * Central atom (0-indexed) for tetrahedral / allene centres. `-1`
	 * for stereobonds (where the geometry is on the two end-atoms).
	 */
	centralAtom: number;
	/**
	 * Four atom indices defining the stereo arrangement. `-1` denotes
	 * `No_Neighbor` (implicit H slot for a 3-neighbour tetrahedral
	 * centre, or non-existent endpoint for bonds).
	 */
	neighbors: [
		number,
		number,
		number,
		number
	];
	/** See {@link StereoType}. */
	type: StereoType;
	/** See {@link StereoParity}. */
	parity: StereoParity;
}
/**
 * Result of `structureFromInchi`.
 */
export interface StructureFromInchiResult {
	/** Return code from the C API. */
	returnCode: InchiReturnCode;
	/** Human-readable message (warnings/errors). */
	message: string;
	/** Detailed log from the C API. */
	log: string;
	/** Atoms with adjacency lists. */
	atoms: StructureAtom[];
	/** 0D stereo descriptors (empty if the InChI carried no stereo layer). */
	stereo: StructureStereo[];
}
/**
 * Options for `structureFromInchi`.
 */
export interface StructureFromInchiOptions {
	/**
	 * Raw option string passed verbatim to `GetStructFromINCHIEx`.
	 * @default ''
	 */
	options?: string;
}
/**
 * Options for `molfileFromAuxinfo`.
 */
export interface MolfileFromAuxinfoOptions {
	/**
	 * Do not add explicit hydrogens to the reconstructed structure.
	 * @default false
	 */
	doNotAddH?: boolean;
	/**
	 * Differentiate "unknown" from "undefined" stereo when interpreting
	 * the AuxInfo. Mirrors the C API `bDiffUnkUndfStereo` flag.
	 * @default false
	 */
	diffUnkUndfStereo?: boolean;
}
/**
 * Converts an MDL Molfile (V2000 or V3000) to its InChI string.
 *
 * Wraps the C API entry point `MakeINCHIFromMolfileText` from the
 * official IUPAC InChI library.
 * @param molfile - The full Molfile content (multiline string).
 * @param options - InChI option string and other settings.
 * @returns The InChI string, the AuxInfo string, and any messages.
 */
export declare function inchiFromMolfile(molfile: string, options?: InchiFromMolfileOptions): Promise<InchiFromMolfileResult>;
/**
 * Computes the 27-character InChIKey for an InChI string.
 *
 * Wraps the C API entry point `GetINCHIKeyFromINCHI`.
 * @param inchi - The full InChI string (e.g. `'InChI=1S/H2O/h1H2'`).
 * @returns The InChIKey and any error message.
 */
export declare function inchikeyFromInchi(inchi: string): Promise<InchikeyFromInchiResult>;
/**
 * Reconstructs an MDL Molfile from an InChI string.
 *
 * Wraps the C API entry point `GetStructFromINCHIEx` followed by
 * `GetINCHIEx` with `-OutputSDF` to materialize the structure as a
 * Molfile.
 * @param inchi - The full InChI string.
 * @param options - Optional InChI option string passed verbatim.
 * @returns The reconstructed Molfile and any messages.
 */
export declare function molfileFromInchi(inchi: string, options?: MolfileFromInchiOptions): Promise<MolfileFromInchiResult>;
/**
 * Reconstructs an MDL Molfile from an InChI AuxInfo string.
 *
 * Wraps the C API entry point `Get_inchi_Input_FromAuxInfo` followed
 * by `GetINCHI` with `-OutputSDF` to materialize the structure as a
 * Molfile. The MDL chiral flag from the AuxInfo is preserved.
 * @param auxinfo - The full AuxInfo string (typically returned by
 *   `inchiFromMolfile`).
 * @param options - Hydrogen and stereo interpretation options.
 * @returns The reconstructed Molfile and any messages.
 */
export declare function molfileFromAuxinfo(auxinfo: string, options?: MolfileFromAuxinfoOptions): Promise<MolfileFromInchiResult>;
export type OCL = typeof OCLNamespace;
export type Molecule = OCLNamespace.Molecule;
/**
 * Result of `oclMoleculeFromInchi`.
 */
export interface OclMoleculeFromInchiResult {
	/**
	 * The OCL `Molecule` (with 2D coords and wedge bonds), or `null` when
	 * the InChI could not be parsed (`returnCode === -1`).
	 */
	molecule: Molecule | null;
	/** Return code from the underlying C API (`-1` error, `0` ok, `1` warning). */
	returnCode: -1 | 0 | 1;
	/** Human-readable message (warnings/errors). */
	message: string;
	/** Detailed log from the C API. */
	log: string;
}
/**
 * Parses an InChI string into an `openchemlib` `Molecule` with 2D
 * coordinates, wedge bonds, and tetrahedral parities materialised from
 * the InChI 0D stereo layer.
 *
 * `openchemlib` is **not** a runtime dependency of `inchi-js` — the
 * caller passes their own `OCL` namespace so the same `Molecule` build
 * (regular, debug, …) is used end-to-end and only one copy ends up in
 * the consumer's bundle. Use {@link oclMoleculeFromStructure}
 * synchronously if you already hold a parsed structure.
 * @param inchi - The full InChI string.
 * @param OCL - The `openchemlib` module (e.g. `import * as OCL from 'openchemlib'`).
 * @param options - Optional InChI option string passed to `structureFromInchi`.
 * @returns The OCL `Molecule` (or `null` on error) plus the C API status.
 */
export declare function oclMoleculeFromInchi(inchi: string, OCL: OCL, options?: StructureFromInchiOptions): Promise<OclMoleculeFromInchiResult>;
/**
 * Builds an `openchemlib` `Molecule` from the raw structure that
 * {@link structureFromInchi} extracts from the IUPAC InChI library,
 * applies the parsed 0D tetrahedral stereo as OCL atom parities,
 * invents 2D coordinates, and materialises wedge bonds.
 *
 * Plain explicit Hs returned by the InChI library are deliberately
 * skipped — OCL manages them as implicit Hs and `inventCoordinates()`
 * would strip them anyway. The parity translation maps any skipped H
 * (or any InChI `No_Neighbor` / centralAtom-as-sentinel slot) to a
 * pseudo-index above every real atom, which matches OCL's "implicit H
 * goes to the back" convention.
 * @param structure - The parsed structure from `structureFromInchi`.
 * @param OCL - The `openchemlib` module (e.g. `import * as OCL from 'openchemlib'`).
 * @returns A ready-to-render OCL `Molecule` with 2D coords and wedge bonds.
 */
export declare function oclMoleculeFromStructure(structure: StructureFromInchiResult, OCL: OCL): Molecule;
/**
 * Parses an InChI string into its raw atom, bond, and 0D stereo data.
 *
 * Unlike `molfileFromInchi`, which delegates to the IUPAC
 * `-OutputSDF` writer (and silently drops every parity and the chiral
 * flag), this function exposes the fields populated by
 * `GetStructFromINCHIEx` so the caller can build a molecule with
 * correct stereochemistry, invent 2D coordinates, and render it.
 * @param inchi - The full InChI string.
 * @param options - Optional InChI option string passed verbatim.
 * @returns Atoms with adjacency lists, plus 0D stereo descriptors.
 */
export declare function structureFromInchi(inchi: string, options?: StructureFromInchiOptions): Promise<StructureFromInchiResult>;
/**
 * Version of the IUPAC InChI C library that the embedded WASM was
 * compiled from. Extracted at WASM-build time from
 * `vendor/inchi/INCHI-1-SRC/INCHI_BASE/src/bcf_s.h` (`CURRENT_VER`) by
 * `build/build-wasm.sh`. Do not edit by hand.
 */
export declare const INCHI_C_VERSION = "1.07.5";

export {};
