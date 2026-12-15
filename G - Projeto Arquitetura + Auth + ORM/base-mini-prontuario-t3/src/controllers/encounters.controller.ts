/**
 * Controller de Encounter.
 * Traduz HTTP <-> domínio: lê o req, chama o service, escreve o res.
 * A existência do paciente (404) é regra de negócio e mora no
 * service (encounters.service -> getPatientById), não aqui.
 */
import type { Request, Response } from "express";
import * as encountersService from "../services/encounters.service";

export async function listByPatient(request: Request, response: Response) {
  const encounters = await encountersService.listEncountersByPatient(Number(request.params.id));
  response.status(200).json(encounters);
}

export async function create(request: Request, response: Response) {
  if (!request.user) {
    throw new Error("requireAuth não preencheu request.user.");
  }
  const created = await encountersService.createEncounter(
    Number(request.params.id),
    request.user.id,
    request.body,
  );
  response.status(201).json(created);
}
