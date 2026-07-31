import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import wallpapersRouter from "./wallpapers";
import commentsRouter from "./comments";
import usersRouter from "./users";
import categoriesRouter from "./categories";
import searchRouter from "./search";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(wallpapersRouter);
router.use(commentsRouter);
router.use(usersRouter);
router.use(categoriesRouter);
router.use(searchRouter);
router.use(adminRouter);

export default router;
