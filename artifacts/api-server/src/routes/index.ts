import { Router, type IRouter } from "express";
import healthRouter from "./health";
import storageRouter from "./storage";
import dreamsRouter from "./dreams";
import reportsRouter from "./reports";
import repositoryRouter from "./repository";
import usersRouter from "./users";
import billingRouter from "./billing";
import transcribeRouter from "./transcribe";
import extrasRouter from "./extras";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(dreamsRouter);
router.use(reportsRouter);
router.use(repositoryRouter);
router.use(usersRouter);
router.use(billingRouter);
router.use(transcribeRouter);
router.use(extrasRouter);

export default router;
