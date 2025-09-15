import { UserApplication } from "../../application/UserApplication";
import { User } from "../../domain/User";
import { Request, Response } from "express";

const regex={
  name:/^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/,
  email:/^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/,
  phone:/^\d{7,15}$/,
  password:/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,25}$/
}

const respuesta = (response: Response, estado: number, message: string)=>
   response.status(estado).json({message});


export class UserController {
  private app: UserApplication;
  constructor(app: UserApplication) {
    this.app = app;
  }

  async login(req: Request, res: Response): Promise<string | Response>{
    try {
      const { email, password } = req.body;
      if (!email || !password)
        return res.status(400).json({ message: "Email y contraseña son requeridos" });
 
      // Validación de email
      if (!regex.email.test(email))
        return res.status(400).json({ message: "Correo electrónico no válido" });
 
      // Validación de contraseña
      if (!regex.password.test(password))
        return res.status(400).json({
          message:
            "La contraseña debe tener al menos 6 caracteres y máximo 25, incluyendo al menos una letra y un número",
        });
 
      const token = await this.app.login(email, password);
      return res.status(200).json({ token });
     
    } catch (error) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }
 
   
  }

  async registerUser(request: Request, response: Response): Promise<Response> {
    const { name, email, phone, password } = request.body;
    try {
      //Validaciones con express regulares o regex
      if (!regex.name.test(name.trim())) 
        return respuesta(response, 400 ,"Nombre invalido");
      
      if (!regex.email.test(email))
        return respuesta(response, 400 ,"Correo electrónico no válido");

      if (!regex.phone.test(phone))
        return respuesta(response, 400 ,"Número de teléfono no válido");

      if (!regex.password.test(password))
        return respuesta(response, 400 ,"La contraseña debe tener al menos 6 caracteres y máximo 25, incluyendo al menos una letra y un número");

      const status = 1;
      const user: Omit<User, "id"> = { name, email, password, phone, status };
      const userId = await this.app.createUser(user);
      return respuesta(response, 201 ,"Usuario registrado correctamente " + userId);
    } catch (error) {
      if (error instanceof Error) {
        return respuesta(response, 500 ,"Error en servidor");
      }
    }
    return respuesta(response, 400 ,"Error en la peticion");
  }

  async searchUserById( request: Request,response: Response): Promise<Response> {
    try {
      const userId = parseInt(request.params.id);
      if (isNaN(userId))
        return respuesta(response, 400 ,"Error en la parametro");
      const user = await this.app.getUserById(userId);
      if (!user) {
        return respuesta(response, 404 ,"Usuario no existe");
      }
      return response.status(200).json(user);
    } catch (error) {
      if (error instanceof Error) {
        return respuesta(response, 500 ,"Error en servidor");
      }
    }
    return respuesta(response, 400 ,"Error en la peticion");
  }

  async searchUserByEmail(request: Request,response: Response): Promise<Response> {
    try {
      const { email } = request.params;
      if (!regex.email.test(email))
        return respuesta(response, 400 ,"Correo electrónico no válido");
      const user = await this.app.getUserByEmail(email);
      if (!user) {
        return respuesta(response, 404 ,"Usuario no existe");
      }
      return response.status(200).json(user);
    } catch (error) {
      if (error instanceof Error) {
        return respuesta(response, 500 ,"Error en servidor");
      }
    }
    return respuesta(response, 400 ,"Error en la peticion");
  }

  async allUsers(request: Request, response: Response): Promise<Response> {
    try {
      const users = await this.app.getAllUsers();
      return response.status(200).json(users);
    } catch (error) {
      if (error instanceof Error) {
        return respuesta(response, 500 ,"Error en servidor");
      }
    }
    return respuesta(response, 400 ,"Error en la peticion");
  }

  async downUser(request: Request, response: Response): Promise<Response> {
    try {
      const userId = parseInt(request.params.id);
      if (isNaN(userId))
        return respuesta(response, 400 ,"error en parametro");
      const user = await this.app.deleteUser(userId);
      if (!user) {
        return respuesta(response, 404 ,"Usuario no existe");
      }
      return response.status(200).json(user);
    } catch (error) {
      if (error instanceof Error) {
        return respuesta(response, 500 ,"Error en servidor");
      }
    }
    return respuesta(response, 400 ,"Error en la peticion");
  }

  async updateUser(request: Request, response: Response): Promise<Response> {
    try {
      const userId = parseInt(request.params.id);
      if (isNaN(userId))
        return respuesta(response, 400 ,"error en parametro");

      let { name, email, phone, password, status } = request.body;
      
      // Convertir phone a string si es número
      if (phone !== undefined && typeof phone === 'number') {
        phone = phone.toString();
      }
      
      // Validaciones antes de actualizar
      if (name && !regex.name.test(name.trim()))
        return respuesta(response, 400 ,"El nombre debe tener al menos 3 caracteres y solo contener letras");

      if (email && !regex.email.test(email.trim()))
        return respuesta(response, 400 ,"Correo electrónico no válido");

      if (phone && !regex.phone.test(phone.toString().trim()))
        return respuesta(response, 400 ,"Número de teléfono no válido");

      if (
        password && !regex.password.test(password.trim())
      )
        return respuesta(response, 400 ,"La contraseña debe tener al menos 6 caracteres y máximo 25, incluyendo al menos una letra y un número");

      status = 1;

      // Convertir phone de vuelta a número para la base de datos
      const phoneNumber = phone ? parseInt(phone) : undefined;

      const updated = await this.app.updateUser(userId, {name,email,password,phone: phoneNumber,status});
      if (!updated)
        return respuesta(response, 404 ,"Usuario no encontrado o sin cambios");
      
      return respuesta(response, 200 ,"Usuario actualizado correctamente");
    } catch (error) {
      if (error instanceof Error) {
        return respuesta(response, 500 ,"Error en servidor: " + error.message);
      }
    }
    return respuesta(response, 400 ,"Error en la peticion");
  }
}
