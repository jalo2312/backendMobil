import { Router, Request, request, response } from 'express';
import { UserAdapter } from "../adapter/UserAdapter";
import { UserApplication } from "../../application/UserApplication";
import { UserController } from "../controller/UserController";
import { authenticateToken } from '../web/AuthMiddleware';

//Express
const router = Router();
//Inicializacion de capas 
const userAdapter = new UserAdapter();
const userApp = new UserApplication(userAdapter);
const userController = new UserController(userApp);
//Definicion de rutas o endpoints --> Url

//Login
router.post("/login",async(request,response)=>{
    await userController.login(request,response);
});

router.post("/users", async (request, response)=>{
    try {
        await userController.registerUser(request,response);
    } catch (error) {
        console.error(error);
        response.status(400).json({message:"Error en la creacion del usuario"});
    }
});

router.get("/users", authenticateToken, async(request,response)=>{
    try {
        await userController.allUsers(request,response);
    } catch (error) {
        console.error(error);
        response.status(400).json({message:"Error en usuarios"});
    }
});

router.get("/users/:id", authenticateToken, async(request,response)=>{
    try {
        await userController.searchUserById(request,response);
    } catch (error) {
        console.error(error);
        response.status(400).json({message:"Error en obtener usuario"});
    }
});

router.get("/users/email/:email",async(request,response)=>{
    try {
        await userController.searchUserByEmail(request,response);
    } catch (error) {
        console.error(error);
        response.status(400).json({message:"Error en obtener usuario"});
    }
});

router.put("/users/:id", authenticateToken, async(request,response)=>{
    try {
        await userController.updateUser(request,response);
    } catch (error) {
        console.error(error);
        response.status(400).json({message:"Error en obtener usuario"});
    }
});

router.delete("/users/:id", authenticateToken, async(request,response)=>{
    try {
        await userController.downUser(request,response);
    } catch (error) {
        console.error(error);
        response.status(400).json({message:"Error en obtener usuario"});
    }
});



export default router;

