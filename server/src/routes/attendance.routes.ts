import { Router } from "express";
import {
  markAttendance,
  getClassAttendance,
  getStudentAttendance,
  getMyAttendanceRecords,
  getRoster,
} from "../controllers/attendance.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";

const router = Router();

router.use(authenticate);

router.post("/", authorize("principal", "teacher"), markAttendance);
router.get("/class/:classId", authorize("principal", "teacher"), getClassAttendance);
router.get(
  "/student/:studentId",
  authorize("principal", "teacher"),
  getStudentAttendance
);
router.get("/me", authorize("student"), getMyAttendanceRecords);
router.get("/roster/:classId", authorize("principal", "teacher"), getRoster);

export default router;