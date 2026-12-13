import { Router } from "express";
import {
  createSubject,
  getSubjects,
  updateSubject,
  deactivateSubject,
} from "../controllers/subject.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";

const router = Router();

router.use(authenticate);

router.get("/", authorize("principal", "teacher"), getSubjects);
router.post("/", authorize("principal"), createSubject);
router.put("/:id", authorize("principal"), updateSubject);
router.delete("/:id", authorize("principal"), deactivateSubject);

export default router;
