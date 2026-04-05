import { Router, type IRouter } from "express";
import healthRouter from "./health";
import storageRouter from "./storage";
import dreamsRouter from "./dreams";
import reportsRouter from "./reports";
import repositoryRouter from "./repository";
import usersRouter from "./users";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(dreamsRouter);
router.use(reportsRouter);
router.use(repositoryRouter);
router.use(usersRouter);

export default router;
