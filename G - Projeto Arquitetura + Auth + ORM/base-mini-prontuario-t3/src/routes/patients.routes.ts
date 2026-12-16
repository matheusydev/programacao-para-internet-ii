/**
 * Rotas de Patient — a camada que só ROTEIA.
 * Método + caminho + esteira de middlewares + controller. Nada mais.
 *
 * AUTH-7: todas as rotas exigem identidade; os três papéis podem
 * consultar pacientes, cadastrar pacientes e enviar fotos.
 */
import { Router } from "express";
import * as patientsController from "../controllers/patients.controller";
import { validate } from "../middlewares/validate";
import { uploadPhoto } from "../middlewares/upload";
import { createPatientSchema } from "../validation/patients.schemas";
import { requireAuth } from "../middlewares/auth";

export const patientsRouter = Router();

patientsRouter.use(requireAuth);
patientsRouter.get("/", patientsController.list);
patientsRouter.get("/:id", patientsController.getById);
patientsRouter.post("/", validate(createPatientSchema), patientsController.create);
patientsRouter.post("/:id/photo", uploadPhoto.single("photo"), patientsController.uploadPhoto);
