import { Router, type IRouter } from "express";
import healthRouter from "./health";
import animeRouter from "./anime";
import mangaRouter from "./manga";
import searchRouter from "./search";
import bookmarksRouter from "./bookmarks";
import homepageRouter from "./homepage";
import imageProxyRouter from "./imageProxy";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/anime", animeRouter);
router.use("/manga", mangaRouter);
router.use("/search", searchRouter);
router.use("/bookmarks", bookmarksRouter);
router.use("/homepage", homepageRouter);
router.use("/image-proxy", imageProxyRouter);

export default router;
