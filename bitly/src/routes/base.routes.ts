import { Router, Request, Response } from 'express';
import { shortenUrl } from '../url_shortener.js';
import { getAll, createData, getData } from '../db/prisma_client.js';

import { authenticate, validate } from '../server.js';

const baseRouter: Router = Router();

const urlBasePath = `localhost:${process.env.PORT}/urls`;

baseRouter.post('/login', authenticate, (req: Request, res: Response) => {
    const token = req.body.token;
    
    return res.status(200).json({
        token
    })
});

baseRouter.post('/urls', validate, (req: Request, res: Response) => {
    try {
        const originalUrl: string = req.body.original_url;    
        const expirationPeriod: string|null = req.body.expirationPeriod;
        const alias: string|null = req.body.alias;

        const token: any = req.headers.token;
        // Checar no BD se email e senha vindos do token estão corretos/existem

        // Verificar no BD se o alias já existe
        // se existir, retornar erro
        getData(`${urlBasePath}/${alias}`).then((data) => {
            if (!data) {
                
                const shortUrl = shortenUrl(originalUrl, alias);

                // Salvar no BD a URL encurtada com os dados recebidos
                createData({
                    original_url: originalUrl,
                    short_url: shortUrl,
                    alias: `${urlBasePath}/${alias}`,
                    expiration_period: expirationPeriod
                }).then((response) => {

                    return res.status(200).json({
                        message: `URL encurtada com sucesso!\n${response.short_url}`,
                        shortUrl
                    });

                })

            } else {
                return res.status(400).json({
                    message: "Alias já está em uso!"
                })
            }
        })
    
    } catch (error) {
        return res.status(400).json({
            message: "Erro ao encurtar a URL.",
            error
        })
    }
    
})

baseRouter.get('/urls/:short_url', (req: Request, res: Response) => {
    // Recuperar a URL original do BD a partir da shortUrl
    // Redirecionar para a URL original
    // Se não existir URL original, retornar erro 404

    let shortUrl = req.params.short_url;

    shortUrl = `${urlBasePath}/${shortUrl}`
    // console.log(`ShortUrl == ${shortUrl}`);

    if (!shortUrl) {
        return res.status(400).json({
            error: "Erro! URL não encontrada!"
        })
    } else {
        getData(shortUrl).then((data) => {
            console.log(`Dados: ${data}`);
            if (!data) {
                return res.status(400).json({
                    error: "Erro! Sem retorno do BD!"
                })
            }
    
            let originalUrl = data?.original_url
    
            if (!originalUrl?.startsWith("http://") && !originalUrl?.startsWith("https://")) {
                originalUrl = `https://${originalUrl}`;
            }
    
            return res.redirect(302, originalUrl); // Redirecionar para a URL original
        });
    }

    
});

// Get all
baseRouter.get('/urls', (req: Request, res: Response) => {
    getAll().then((data) => {
        return res.status(200).json(data);
    })
});

export { baseRouter }