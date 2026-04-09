import { Router } from 'express';
import { productService } from '../services/product.service.js';

const buildPageLink = (req, page) => {
    const url = new URL(`${req.protocol}://${req.get('host')}${req.baseUrl}${req.path}`);
    Object.entries(req.query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            url.searchParams.set(key, value);
        }
    });
    url.searchParams.set('page', String(page));
    return url.toString();
};

export const productsRouter = Router();

productsRouter.get('/', async (req, res) => {
    try {
        const { limit = 10, page = 1, sort, query } = req.query;
        const result = await productService.getPaginatedProducts({ limit, page, sort, query });

        return res.status(200).json({
            status: 'success',
            payload: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevLink: result.hasPrevPage ? buildPageLink(req, result.prevPage) : null,
            nextLink: result.hasNextPage ? buildPageLink(req, result.nextPage) : null
        });
    } catch (error) {
        return res.status(500).json({ status: 'error', error: error.message });
    }
});

productsRouter.get('/:pid', async (req, res) => {
    const product = await productService.getById(req.params.pid);
    if (!product) {
        return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
    }
    return res.status(200).json({ status: 'success', payload: product });
});

productsRouter.post('/', async (req, res) => {
    try {
        const created = await productService.create(req.body);
        return res.status(201).json({ status: 'success', payload: created });
    } catch (error) {
        return res.status(400).json({ status: 'error', error: error.message });
    }
});

productsRouter.put('/:pid', async (req, res) => {
    try {
        const updated = await productService.update(req.params.pid, req.body);
        if (!updated) {
            return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
        }
        return res.status(200).json({ status: 'success', payload: updated });
    } catch (error) {
        return res.status(400).json({ status: 'error', error: error.message });
    }
});

productsRouter.delete('/:pid', async (req, res) => {
    const deleted = await productService.remove(req.params.pid);
    if (!deleted) {
        return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
    }
    return res.status(200).json({ status: 'success', payload: { message: 'Producto eliminado' } });
});
