import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

import path from "path";

import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const PROTO_PATH = path.join(`${__dirname}`, "jwt.proto");

//const jwt = require("jsonwebtoken")

const package_definition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});


const jwt_proto = grpc.loadPackageDefinition(package_definition).jwt;
const server = new grpc.Server();

// @ts-ignore
server.addService(jwt_proto.Auth.service, {
    authenticate: (call: any, callback: any) => {
        const userData = {
            email: call.request.email,
            password: call.request.password
        }

        const token = jwt.sign(userData, `${process.env.JWT_SECRET}`);
        callback(null, { token });
    },

    validate: (call: any, callback: any) => {
        const token = call.request.token;

        const decoded: any = jwt.verify(token, `${process.env.JWT_SECRET}`);

        callback(null, { email: decoded.email, password: decoded.password });
    }
});

server.bindAsync(`${process.env.PORT}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
        console.log(`Erro: ${err.message}`);
        return;
    }

    console.log(`Servidor gRPC rodando! Porta ${process.env.PORT}`);
});