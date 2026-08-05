import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

import { Request, Response, NextFunction } from "express";

import path from "path";

const PROTO_PATH = path.join(__dirname, "../../..", "jwt.proto");

const package_definition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});

const jwt_proto = grpc.loadPackageDefinition(package_definition).jwt;

// @ts-ignore
const client = new jwt_proto.Auth(`${process.env.AUTH_SERVICE}:${process.env.AUTH_PORT}`, grpc.credentials.createInsecure());

const authenticate = (req: Request, res: Response, next: NextFunction) => {
        try {
            const email: string = req.body.email;
            const password: string = req.body.password;
    
            client.authenticate({email, password}, (err: any, response: any) => {
                if (err) {
                    console.log(`Erro: ${err}`);
                    return;
                }
        
                // console.log(`RESPOSTA DO SERVIDOR: ${response.token}`);
                req.body.token = response.token;
                next();
            })
        } catch (err) {
            console.log(`Erro gRPC Client: ${err}`);
        }
    }

const validate = (req: Request, res: Response, next: NextFunction) => { // Método a ser usado como middleware da rota do Express
        const token = req.headers.token;
        if (!token) {
            return res.status(401).json({ error: "Token não encontrado!" });
        }

        client.validate({token}, (err: any, response: any) => {
            if (err) {
                return res.status(401).json({ error: err.message });
            }
 
            req.body.email = response.email;
            req.body.password = response.password;

            // console.log(`RESPOSTA DO SERVIDOR: email = ${response.email}, senha = ${response.password}`);
            next();
        })
    }

export { authenticate, validate };