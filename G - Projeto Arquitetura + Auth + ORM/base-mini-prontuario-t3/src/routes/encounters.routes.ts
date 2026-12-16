/**
 * Rotas de Encounter, aninhadas em /api/patients/:id/encounters.
 *
 * `mergeParams: true` é o detalhe que ninguém esquece duas vezes:
 * sem ele, o `:id` do router pai não chega em `req.params` aqui.
 */
import { Router } from "express";
import * as encountersController from "../controllers/encounters.controller";
import { validate } from "../middlewares/validate";
import { createEncounterSchema } from "../validation/encounters.schemas";
import { requireAuth, requireRole } from "../middlewares/auth";

export const encountersRouter = Router({ mergeParams: true });

encountersRouter.use(requireAuth);
encountersRouter.get("/", encountersController.listByPatient);
encountersRouter.post(
  "/",
  requireRole("admin", "profissional"),
  validate(createEncounterSchema),
  encountersController.create,
);
