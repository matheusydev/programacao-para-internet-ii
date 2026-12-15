/**
 * Service de Encounter.
 *
 * ARQ-2 feito: o SQL saiu daqui e foi para
 * repositories/sqlite-encounters.repository.ts. Este service conhece
 * apenas a INTERFACE EncountersRepository (import type) — quem
 * escolhe a implementação é a montagem em src/app.ts.
 *
 * AUTH-8: cada atendimento registra quem o criou. Esse dado interno
 * permite à trilha de MedicationRequest conferir a autoria antes de
 * aceitar uma prescrição.
 */
import { NotFoundError } from "../errors/HttpError";
import type { Encounter, EncountersRepository } from "../repositories/encounters.repository";
import { getPatientById } from "./patients.service";
import type { CreateEncounterInput } from "../validation/encounters.schemas";

let repository: EncountersRepository | undefined;

/** Chamado uma única vez, na montagem (app.ts). */
export function configureEncountersRepository(repo: EncountersRepository) {
  repository = repo;
}

function repo(): EncountersRepository {
  if (!repository) {
    // Esquecer a montagem é bug de programação, não do cliente: 500.
    throw new Error("EncountersRepository não configurado (veja src/app.ts).");
  }
  return repository;
}

export async function listEncountersByPatient(patientId: number) {
  await getPatientById(patientId); // 404 se o paciente não existe
  const encounters = await repo().findByPatientId(patientId);
  return encounters.map(toPublicEncounter);
}

function toPublicEncounter(encounter: Encounter) {
  return {
    id: encounter.id,
    patientId: encounter.patientId,
    startedAt: encounter.startedAt,
    chiefComplaint: encounter.chiefComplaint,
    notes: encounter.notes,
  };
}

export async function getEncounterById(id: number) {
  const encounter = await repo().findById(id);
  if (!encounter) {
    throw new NotFoundError("Atendimento não encontrado.");
  }
  return encounter;
}

export async function createEncounter(patientId: number, professionalId: number, input: CreateEncounterInput) {
  await getPatientById(patientId); // 404 se o paciente não existe

  // O paciente vem da URL e o resto do corpo: aqui os dois viram um
  // único NewEncounter. A ausência de conduta é normalizada para null.
  const created = await repo().create({
    patientId,
    professionalId,
    startedAt: input.startedAt,
    chiefComplaint: input.chiefComplaint,
    notes: input.notes ?? null,
  });
  return toPublicEncounter(created);
}
