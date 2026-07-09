import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const adapter = new PrismaPg({
    connectionString: process.env.DB_URL
});

const client = new PrismaClient({
    adapter
});

async function getAll() {
    return await client.user.findMany();
}

async function createData(newData: any) {
    const ret = await client.user.create({
        data: {
            short_url: newData.short_url,
            original_url: newData.original_url,
            alias: newData.alias,
            expiration_period: newData.expiration_period
        }
    });

    return ret
}

async function getData(short_url: string) {
    return await client.user.findFirst({
        where: {
            OR: [
                { short_url },
                { alias: short_url }

            ]
        }
    })
}

export { getAll, createData, getData }
