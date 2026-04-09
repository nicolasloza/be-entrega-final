import { Router } from 'express';
import { productService } from '../services/product.service.js';
import { cartService } from '../services/cart.service.js';

const buildViewLink = (basePath, query, page) => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            params.set(key, String(value));
        }
    });
    params.set('page', String(page));
    return `${basePath}?${params.toString()}`;
};

export const viewsRouter = Router();

viewsRouter.get('/', (_req, res) => {
    return res.redirect('/products');
});

viewsRouter.get('/products', async (req, res) => {
    const { limit = 10, page = 1, sort = '', query = '', cid = '' } = req.query;

    const result = await productService.getPaginatedProducts({ limit, page, sort, query });

    return res.render('index', {
        title: 'Productos',
        products: result.docs,
        cartId: cid,
        filters: {
            limit,
            page: result.page,
            sort,
            query,
            isAsc: sort === 'asc',
            isDesc: sort === 'desc'
        },
        hasPrevPage: result.hasPrevPage,
        hasNextPage: result.hasNextPage,
        prevLink: result.hasPrevPage
            ? buildViewLink('/products', { limit, sort, query, cid }, result.prevPage)
            : null,
        nextLink: result.hasNextPage
            ? buildViewLink('/products', { limit, sort, query, cid }, result.nextPage)
            : null
    });
});

viewsRouter.get('/products/:pid', async (req, res) => {
    const product = await productService.getById(req.params.pid);
    if (!product) {
        return res.status(404).render('error', { title: 'No encontrado', message: 'Producto no encontrado' });
    }

    return res.render('productDetail', {
        title: product.title,
        product
    });
});

viewsRouter.get('/carts/:cid', async (req, res) => {
    const cart = await cartService.getCartById(req.params.cid, { populate: true });
    if (!cart) {
        return res.status(404).render('error', { title: 'No encontrado', message: 'Carrito no encontrado' });
    }

    return res.render('cart', {
        title: `Carrito ${req.params.cid}`,
        cart
    });
});
