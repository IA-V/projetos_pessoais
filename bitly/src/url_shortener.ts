import crypto from 'crypto';

const shortenUrl = (originalUrl: string, alias: string | null): string => {
    const shortHash = crypto.randomBytes(5).toString("hex");
    // const shortHash = urlHash.slice(0, 6);

    return `localhost:${process.env.PORT}/urls/${shortHash}`; // TODO - bitly url must be dynamic (localhost or production)
    
}

export { shortenUrl };