require("dotenv").config({ path: "../.env" });

const postgresConfig = process.env.DATABASE_URL
    ? {
        use_env_variable: "DATABASE_URL",
        dialect: "postgres",
        logging: false
    }
    : {
        username: process.env.POSTGRES_USER,
        password: process.env.POSTGRES_PASSWORD,
        database: process.env.POSTGRES_DB,
        host: process.env.POSTGRES_HOST,
        port: Number(process.env.POSTGRES_PORT),
        dialect: "postgres",
        logging: false
    };

module.exports = {
    development: postgresConfig,
    production: postgresConfig
};
