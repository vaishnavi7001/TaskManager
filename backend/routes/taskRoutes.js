const express = require("express");
const { protect, adminOnly } = require("../middlewares/authMiddleware");
const { getDashboardData, getUserDashboardData, getTasks, getTasksById, createTask, updateTask, deleteTask, updateTaskStatus, updateTaskChecklist } = require("../controllers/taskController");

const router = express.Router();

router.get("/dashboard-data", protect, getDashboardData);
router.get("/user-dashboard-data", protect,getUserDashboardData);
router.get("/",protect,getTasks);//get all tasks (admin:all,User:assigned)
router.get("/:id",protect,getTasksById);//get task by id
router.post("/",protect,adminOnly,createTask);// craete a task adminonly
router.put("/:id",protect,updateTask);
router.delete("/:id",protect,adminOnly,deleteTask);
router.put("/:id/status",protect,updateTaskStatus);
router.put("/:id/todo", protect, updateTaskChecklist);

module.exports = router;