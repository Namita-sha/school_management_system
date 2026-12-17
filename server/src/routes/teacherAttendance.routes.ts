import { Router } from "express";
import {
  markTeacherAttendance,
  getTeacherRosterList,
  getTeacherAttendanceForDate,
  getTeacherAttendanceForTeacher,
  getMyTeacherAttendanceRecords,
} from "../controllers/teacherAttendance.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";

const router = Router();

router.use(authenticate);

router.get("/me", authorize("teacher"), getMyTeacherAttendanceRecords);
router.get("/roster", authorize("principal"), getTeacherRosterList);
router.get("/day", authorize("principal"), getTeacherAttendanceForDate);
router.get("/teacher/:teacherId", authorize("principal"), getTeacherAttendanceForTeacher);
router.post("/", authorize("principal"), markTeacherAttendance);

export default router;