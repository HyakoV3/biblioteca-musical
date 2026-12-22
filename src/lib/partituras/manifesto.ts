import dados from "./manifesto.json";
import type { ManifestoPartituras } from "./tipos";

/** Os pacotes de partituras que o app sabe baixar, um por tom (gerado por tools/montar-manifesto-partituras.py (repositório de pacotes)). Um tom que não está aqui não aparece em Ajustes. */
export const MANIFESTO = dados as ManifestoPartituras;
