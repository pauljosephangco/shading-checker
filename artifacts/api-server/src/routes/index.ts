import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import adminRouter from "./admin";
import studentsRouter from "./students";
import examsRouter from "./exams";
import resultsRouter from "./results";
import dashboardRouter from "./dashboard";
import chatRouter from "./chat";
import tosRouter from "./tos";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/admin", adminRouter);
router.use("/students", studentsRouter);
router.use("/exams", examsRouter);
router.use("/results", resultsRouter);
router.use("/dashboard", dashboardRouter);
router.use("/chat", chatRouter);
router.use("/tos", tosRouter);
router.use("/notifications", notificationsRouter);

export default router;
