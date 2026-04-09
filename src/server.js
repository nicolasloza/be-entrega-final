import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { engine } from 'express-handlebars';
import { env } from './config/env.js';
import { connectMongo } from './config/db.js';
import { productsRouter } from './routes/products.routes.js';
import { cartsRouter } from './routes/carts.routes.js';
import { viewsRouter } from './routes/views.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

app.use((err, _req, res, _next) => {
    console.error(err);
    return res.status(500).json({ status: 'error', error: 'Error interno del servidor' });
});

const bootstrap = async () => {
    await connectMongo();
    app.listen(env.PORT, () => {
        console.log(`Servidor corriendo en puerto ${env.PORT}`);
    });
};

bootstrap();
